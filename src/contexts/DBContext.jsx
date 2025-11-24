import React, { createContext, useContext, useState } from "react";
import { supabase } from "../database/supabase";

const DBContext = createContext();

export const DBProvider = ({ children }) => {
  const [lista, setLista] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [formAbierto, setFormAbierto] = useState(false);
  const [objetoEditando, setObjetoEditando] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [errorFormAbierto, setErrorFormAbierto] = useState(false);
  const [textoErrorFormAbierto, setTextoErrorFormAbierto] = useState("");
  const [popupMessage, setPopupMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const pageSize = 10;

  // relaciones (configuradas según tu schema)
  const relacionesDB = {
    elementos: {
      campoRelacion: "atributos",
      tablaIntermedia: "elementosxpropiedades",
      fkOrigen: "id_elemento",
      fkDestino: "id_propiedad",
    },
    tiposproducto: {
      campoRelacion: "atributos", // para propiedades
      tablaIntermedia: "tiposproductoxpropiedades",
      fkOrigen: "id_tipoproducto",
      fkDestino: "id_propiedad",
      // opcionales (elementos)
      campoRelacionOpcionales: "opcionales",
      tablaIntermediaOpcionales: "tiposproductoxelementos",
      fkOrigenOpcionales: "id_tipoproducto",
      fkDestinoOpcionales: "id_elemento",
    },
  };

  // listarDB (soporta rpc)
  const listarDB = async (
    pageNumber = 1,
    nombreTabla,
    camposSeleccionar = "*",
    rpcName = null,
    atributoOrdenar = "id"
  ) => {
    setIsLoading(true);
    try {
      let data = [];
      let count = 0;
      if (rpcName) {
        // Si tu RPC necesita parámetros, adaptalo; ahora lo llamamos sin params
        const { data: rpcData, error: rpcError } = await supabase.rpc(rpcName);
        if (rpcError) throw rpcError;
        data = rpcData;
        count = Array.isArray(data) ? data.length : 0;
      } else {
        const from = (pageNumber - 1) * pageSize;
        const to = from + pageSize - 1;
        const {
          data: tableData,
          error,
          count: tableCount,
        } = await supabase
          .from(nombreTabla)
          .select(camposSeleccionar, { count: "exact" })
          .range(from, to)
          .order(atributoOrdenar, { ascending: true });
        if (error) throw error;
        data = tableData;
        count = tableCount;
      }
      setLista(data || []);
      setTotalCount(Number(count) || 0);
    } catch (err) {
      console.error(`❌ Error al obtener ${nombreTabla || rpcName}:`, err);
      setLista([]);
      setTotalCount(0);
    }
    setIsLoading(false);
  };

  // eliminar
  const eliminarListaDB = async (id, nombreTabla, rpcName = null, options = {}) => {
    const { onPopup, onRefresh } = options || {};
    try {
      if (id === undefined || id === null) throw new Error("ID indefinido al eliminar.");
      const { error } = await supabase.from(nombreTabla).delete().eq("id", id);
      if (error) throw error;
      // refrescar
      if (onRefresh) await onRefresh();
      else await listarDB(page, nombreTabla, "*", rpcName);
    } catch (error) {
      console.error("Error al eliminar:", error);
      if (error.code === "23503" || (error.message && error.message.includes("foreign key"))) {
        if (onPopup) {
          onPopup("No se puede eliminar porque este registro está siendo usado por otro elemento.");
        } else {
          setTextoErrorFormAbierto(
            "No se puede eliminar este elemento porque está siendo usado por otro registro."
          );
          setErrorFormAbierto(true);
        }
        return;
      }
      if (onPopup) onPopup("Ocurrió un error al eliminar. Revisa la consola.");
      else {
        setTextoErrorFormAbierto("Ocurrió un error al eliminar.");
        setErrorFormAbierto(true);
      }
    }
  };

  const agregarListaDB = async (objeto, nombreTabla, rpcName = null) => {
    try {
      console.log("➕ Insertando en:", nombreTabla, objeto);

      // Sanitizar correctamente sin tocar id
      const datosPrincipales = {};
      const relacion = relacionesDB[nombreTabla];
      let valoresRelacionados = [];

      for (const [k, v] of Object.entries(objeto)) {
        if (k === "id") continue; // ← CLAVE: nunca incluir id
        if (relacion?.campoRelacion === k && Array.isArray(v)) {
          valoresRelacionados = v;
          continue;
        }
        datosPrincipales[k] = v === "" ? null : v;
      }

      const { data: inserted, error: insertError } = await supabase
        .from(nombreTabla)
        .insert([datosPrincipales])
        .select();

      if (insertError) throw insertError;

      const nuevo = inserted?.[0];
      console.log("✅ Registro creado:", nuevo);

      // Relaciones
      if (relacion && nuevo?.id && valoresRelacionados.length > 0) {
        const filas = valoresRelacionados.map((vd) => ({
          [relacion.fkOrigen]: nuevo.id,
          [relacion.fkDestino]: vd,
        }));
        const { error: relError } = await supabase.from(relacion.tablaIntermedia).insert(filas);
        if (relError) throw relError;
        console.log("🔗 Relaciones creadas:", filas);
      }

      await listarDB(page, nombreTabla, "*", rpcName);
    } catch (error) {
      console.error("❌ Error al agregar (con relaciones):", error);
      setErrorFormAbierto(true);
      setTextoErrorFormAbierto("Error al agregar. Revisa la consola.");
    }
  };
  // editarObjetoDB -> trae ids de tablas intermedias y abre form con arrays precargados
  const editarObjetoDB = async (c, nombreTabla) => {
    try {
      // normalizar id (varios posibles nombres)
      const id = c.id ?? c.id_tipoproducto ?? c.id_producto ?? c.id_elemento;
      if (!id) {
        console.warn("Sin id, abriendo objeto tal cual:", c);
        setObjetoEditando(c);
        setModoEdicion(true);
        setFormAbierto(true);
        return;
      }

      const relacion = relacionesDB[nombreTabla];
      if (!relacion) {
        setObjetoEditando({ ...c, id });
        setModoEdicion(true);
        setFormAbierto(true);
        return;
      }

      // traer atributos (propiedades) desde la tabla intermedia
      const { data: relRows, error: relError } = await supabase
        .from(relacion.tablaIntermedia)
        .select(relacion.fkDestino)
        .eq(relacion.fkOrigen, id);
      if (relError) throw relError;

      const idsAtrib = Array.isArray(relRows) ? relRows.map((r) => r[relacion.fkDestino]) : [];

      const objetoEdit = { ...c, id, [relacion.campoRelacion]: idsAtrib };

      // si existen opcionales configurados, traerlos
      if (relacion.tablaIntermediaOpcionales) {
        const { data: relOpc, error: errOpc } = await supabase
          .from(relacion.tablaIntermediaOpcionales)
          .select(relacion.fkDestinoOpcionales)
          .eq(relacion.fkOrigenOpcionales, id);
        if (errOpc) throw errOpc;

        objetoEdit[relacion.campoRelacionOpcionales] = Array.isArray(relOpc)
          ? relOpc.map((r) => r[relacion.fkDestinoOpcionales])
          : [];
      }

      console.log("📝 Objeto preparado para edición:", objetoEdit);
      setObjetoEditando(objetoEdit);
      setModoEdicion(true);
      setFormAbierto(true);
    } catch (err) {
      console.error("Error al preparar edición:", err);
      setObjetoEditando(c);
      setModoEdicion(true);
      setFormAbierto(true);
    }
  };

  // actualizar (genérico para tablas sin RPC)
  const actualizarObjetoDB = async (objeto, nombreTabla, rpcName = null) => {
    try {
      const id = objeto.id ?? objeto.id_tipoproducto ?? objeto.id_elemento;
      if (!id) throw new Error("El objeto no tiene ID definido para actualizar.");

      const relacion = relacionesDB[nombreTabla];

      // Sanitizar solo campos válidos, sin id
      const datosLimpios = {};
      for (const [k, v] of Object.entries(objeto)) {
        if (k === "id") continue;
        if (relacion?.campoRelacion === k) continue;
        datosLimpios[k] = v === "" ? null : v;
      }

      const { error: updateError } = await supabase
        .from(nombreTabla)
        .update(datosLimpios)
        .eq("id", id);

      if (error) throw error;

      // Actualizar relaciones
      if (relacion?.campoRelacion) {
        const nuevosValores = objeto[relacion.campoRelacion] ?? [];

        await supabase.from(relacion.tablaIntermedia).delete().eq(relacion.fkOrigen, id);

        if (nuevosValores.length > 0) {
          const filas = nuevosValores.map((idRelacionado) => ({
            [relacion.fkOrigen]: id,
            [relacion.fkDestino]: idRelacionado,
          }));

          const { error: insError } = await supabase.from(relacion.tablaIntermedia).insert(filas);
          if (insError) throw insError;
        }
      }

      await listarDB(page, nombreTabla, "*", rpcName);

      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);
    } catch (err) {
      console.error("❌ Error al actualizar:", err);
      setErrorFormAbierto(true);
      setTextoErrorFormAbierto("Error al actualizar. Revisa la consola.");
    }
  };

  // actualizarTipoProducto -> llama al RPC que inserta/actualiza y maneja relaciones
  const actualizarTipoProducto = async (objeto, tabla) => {
    try {
      const id = objeto.id ?? objeto.id_tipoproducto ?? null;
      const nombre = objeto.nombre ?? objeto.nombre_tipoproducto ?? null;
      // Normaliza a number si vienen como strings
      const atributos = Array.isArray(objeto.atributos)
        ? objeto.atributos.map((x) => (x === null ? null : Number(x)))
        : [];
      const opcionales = Array.isArray(objeto.opcionales)
        ? objeto.opcionales.map((x) => (x === null ? null : Number(x)))
        : [];

      const { error } = await supabase.rpc("insertar_tiposproducto_con_relaciones", {
        _id: id,
        _nombre: nombre,
        _atributos: atributos,
        _opcionales: opcionales,
      });

      if (error) throw error;

      await listarDB(page, tabla, null, "listar_tiposproducto_con_elementos");
      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);
    } catch (err) {
      console.error("Error en insertTipoProducto:", err);
      setErrorFormAbierto(true);
      setTextoErrorFormAbierto("Error al guardar los cambios. Revisa la consola.");
    }
  };

  const handleShowPopup = (msg) => {
    setPopupMessage(msg);
    setShowPopup(true);
  };

  const traerDatosTabla = async (nombreTabla) => {
    const { data, error } = await supabase
      .from(nombreTabla)
      .select("*")
      .order("id", { ascending: true });
    if (error) throw error;
    return data;
  };

  return (
    <DBContext.Provider
      value={{
        lista,
        isLoading,
        page,
        totalCount,
        formAbierto,
        objetoEditando,
        modoEdicion,
        errorFormAbierto,
        textoErrorFormAbierto,
        popupMessage,
        showPopup,
        setShowPopup,
        listarDB,
        eliminarListaDB,
        agregarListaDB,
        editarObjetoDB,
        actualizarObjetoDB,
        actualizarObjeto,
        traerDatosTabla,
        setPage,
        setIsLoading,
        setFormAbierto,
        setObjetoEditando,
        setModoEdicion,
        setErrorFormAbierto,
        setTextoErrorFormAbierto,
        setPopupMessage,
        handleShowPopup,
        actualizarAtributosRelacionados,
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
