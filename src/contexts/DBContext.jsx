import { createContext, useContext, useState } from "react";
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

  // ============================================
  // � RELACIONES
  // ============================================
  const relacionesDB = {
    elementos: {
      campoRelacion: "atributos",
      tablaIntermedia: "elementosxpropiedades",
      fkOrigen: "id_elemento",
      fkDestino: "id_propiedad",
    },
    tiposproducto: {
      campoRelacion: "atributos", // relación principal
      tablaIntermedia: "tiposproductoxpropiedades",
      fkOrigen: "id_tipoproducto",
      fkDestino: "id_propiedad",
      campoRelacionOpcionales: "opcionales", // 🔹 NUEVO
      tablaIntermediaOpcionales: "tiposproductoxelementos",
      fkDestinoOpcionales: "id_elemento",
    },
  };
  // ============================================
  // �📄 LISTAR (Tablas o RPC)
  // ============================================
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
        // ✅ Llamada a RPC
        const { data: rpcData, error: rpcError } = await supabase.rpc(rpcName);
        if (rpcError) throw rpcError;

        // 🔁 Map sobre propiedades
        data = rpcData.map((c) => ({
          ...c,
          propiedades: c.propiedades
            ? c.propiedades.map((p) => ({
                ...p,
                nombreFormateado: p.nombre?.toUpperCase?.(),
              }))
            : [],
        }));

        count = data.length;
        console.log(`✅ Datos obtenidos desde RPC '${rpcName}':`, data);
      } else {
        // ✅ Consulta normal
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

      setLista(data);
      setTotalCount(count);
    } catch (err) {
      console.error(`❌ Error al obtener ${nombreTabla || rpcName}:`, err);
    }

    setIsLoading(false);
  };

  // ============================================
  // ❌ ELIMINAR
  // ============================================
  // // eliminarListaDB en DBContext.jsx (reemplazar la existente)
  const eliminarListaDB = async (id, nombreTabla, rpcName = null, options = {}) => {
    // options = { onPopup: (msg) => void, onRefresh: () => void }
    const { onPopup, onRefresh } = options || {};
    try {
      console.log("🗑️ Eliminando registro:", id);

      const { error } = await supabase.from(nombreTabla).delete().eq("id", id);
      if (error) throw error;

      console.log("✅ Registro eliminado correctamente");

      // refrescar
      if (onRefresh) await onRefresh();
      else await listarDB(page, nombreTabla, "*", rpcName);
    } catch (error) {
      console.error("Error al eliminar:", error);

      // si es FK (23503) avisamos con el callback onPopup si está definido
      if (error.code === "23503" || (error.message && error.message.includes("foreign key"))) {
        if (onPopup) {
          onPopup("No se puede eliminar porque este registro está siendo usado por otro elemento.");
        } else {
          // fallback: el comportamiento anterior (no tocar textoErrorFormAbierto para forms)
          setTextoErrorFormAbierto(
            "No se puede eliminar este elemento porque está siendo usado por otro registro."
          );
          setErrorFormAbierto(true);
        }
        return;
      }

      // otros errores
      if (onPopup) {
        onPopup("Ocurrió un error al eliminar. Revisa la consola.");
      } else {
        setTextoErrorFormAbierto("Ocurrió un error al eliminar.");
        setErrorFormAbierto(true);
      }
    }
  };

  // ============================================
  // ➕ AGREGAR
  // ============================================
  const agregarListaDB = async (objeto, nombreTabla, rpcName = null) => {
    try {
      console.log("➕ Insertando en:", nombreTabla, objeto);

      // Sanitizar: convertir strings vacíos en null
      const limpio = Object.fromEntries(
        Object.entries(objeto).map(([k, v]) => [k, v === "" ? null : v])
      );

      const relacion = relacionesDB[nombreTabla];
      const campoRelacion = relacion?.campoRelacion;

      const datosPrincipales = { ...limpio };
      let valoresRelacionados = [];

      if (campoRelacion && Array.isArray(limpio[campoRelacion])) {
        valoresRelacionados = limpio[campoRelacion];
        delete datosPrincipales[campoRelacion];
      }

      // Insertar registro principal
      const { data: inserted, error: insertError } = await supabase
        .from(nombreTabla)
        .insert([datosPrincipales])
        .select();

      if (insertError) throw insertError;

      const nuevo = inserted?.[0];
      console.log("✅ Registro creado:", nuevo);

      // Insertar relaciones si existen
      if (relacion && nuevo?.id && valoresRelacionados.length > 0) {
        const relacionesAInsertar = valoresRelacionados.map((valorDestino) => ({
          [relacion.fkOrigen]: nuevo.id,
          [relacion.fkDestino]: valorDestino,
        }));

        const { error: relError } = await supabase
          .from(relacion.tablaIntermedia)
          .insert(relacionesAInsertar);

        if (relError) throw relError;
        console.log("🔗 Relaciones creadas:", relacionesAInsertar);
      }

      await listarDB(page, nombreTabla, "*", rpcName);
    } catch (error) {
      console.error("❌ Error al agregar (con relaciones):", error);
    }
  };

  // ============================================
  // ✏️ EDITAR
  // ============================================
  // ============================================
  // ✏️ EDITAR (actualizada)
  // ============================================
  const editarObjetoDB = async (c, nombreTabla) => {
    try {
      const relacion = relacionesDB[nombreTabla];

      // 🚨 Si no hay relación o el registro no tiene ID, abrimos el formulario sin buscar relaciones
      if (!relacion || !c?.id) {
        console.warn("⚠️ Sin relación o sin ID, abriendo objeto directamente:", c);
        setObjetoEditando(c);
        setModoEdicion(true);
        setFormAbierto(true);
        return;
      }

      const objetoEdit = { ...c };

      // ✅ Traer IDs de atributos (propiedades)
      const { data: relAtribs, error: errAtribs } = await supabase
        .from(relacion.tablaIntermedia)
        .select(relacion.fkDestino)
        .eq(relacion.fkOrigen, c.id);

      if (errAtribs) throw errAtribs;

      objetoEdit[relacion.campoRelacion] = Array.isArray(relAtribs)
        ? relAtribs.map((r) => r[relacion.fkDestino])
        : [];

      // ✅ Si tiene relación opcional (elementos), traer también
      if (relacion.campoRelacionOpcionales) {
        const { data: relOpc, error: errOpc } = await supabase
          .from(relacion.tablaIntermediaOpcionales)
          .select(relacion.fkDestinoOpcionales)
          .eq(relacion.fkOrigen, c.id);

        if (errOpc) throw errOpc;

        objetoEdit[relacion.campoRelacionOpcionales] = Array.isArray(relOpc)
          ? relOpc.map((r) => r[relacion.fkDestinoOpcionales])
          : [];
      }

      console.log("📝 Objeto preparado para edición:", objetoEdit);

      // Abrimos el formulario ya con los arrays de IDs cargados
      setObjetoEditando(objetoEdit);
      setModoEdicion(true);
      setFormAbierto(true);
    } catch (err) {
      console.error("❌ Error al preparar edición:", err);
      // fallback para no romper el flujo
      setObjetoEditando(c);
      setModoEdicion(true);
      setFormAbierto(true);
    }
  };

  // ============================================
  // 🔄 ACTUALIZAR
  // ============================================

  const actualizarObjetoDB = async (objeto, nombreTabla, rpcName = null) => {
    try {
      if (!objeto.id) {
        throw new Error("El objeto no tiene ID definido para actualizar.");
      }

      const relacion = relacionesDB[nombreTabla];
      const campoRelacion = relacion?.campoRelacion;

      // 1️⃣ Actualizar columnas simples (sin relaciones)
      const datosLimpios = { ...objeto };
      if (campoRelacion) delete datosLimpios[campoRelacion];

      const { error: updateError } = await supabase
        .from(nombreTabla)
        .update(datosLimpios)
        .eq("id", objeto.id);

      if (updateError) throw updateError;

      // 2️⃣ Actualizar tabla intermedia si existe relación
      if (relacion) {
        const nuevosValores = objeto[campoRelacion] ?? [];

        // Borrar las relaciones existentes
        const { error: delError } = await supabase
          .from(relacion.tablaIntermedia)
          .delete()
          .eq(relacion.fkOrigen, objeto.id);

        if (delError) throw delError;

        // Insertar las nuevas
        if (nuevosValores.length > 0) {
          const filas = nuevosValores.map((idRelacionado) => ({
            [relacion.fkOrigen]: objeto.id,
            [relacion.fkDestino]: idRelacionado,
          }));

          const { error: insError } = await supabase.from(relacion.tablaIntermedia).insert(filas);

          if (insError) throw insError;
        }
      }

      // 3️⃣ Refrescar la lista desde el RPC correcto
      await listarDB(page, nombreTabla, "*", rpcName);

      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);
    } catch (err) {
      console.error("❌ Error al actualizar:", err);
    }
  };
  // 🚀 Nuevo método para insertar/editar tipo de producto con relaciones
  const actualizarTipoProducto = async (objeto, tabla) => {
    try {
      const { id, nombre, atributos, opcionales } = objeto;

      const { error } = await supabase.rpc("insertar_tiposproducto_con_relaciones", {
        _id: id || null,
        _nombre: nombre,
        _atributos: atributos || [],
        _opcionales: opcionales || [],
      });

      if (error) throw error;

      // Refrescamos la lista
      await listarDB(page, tabla, null, "listar_tiposproducto_con_elementos");
    } catch (err) {
      console.error("Error en insertTipoProducto:", err);
      setErrorFormAbierto(true);
      setTextoErrorFormAbierto("Error al guardar los cambios.");
    }
  };

  const handleShowPopup = (msg) => {
    setPopupMessage(msg);
    setShowPopup(true);
  };

  // ============================================
  // 📊 TRAER DATOS
  // ============================================
  const traerDatosTabla = async (nombreTabla) => {
    const { data, error } = await supabase
      .from(nombreTabla)
      .select("*")
      .order("id", { ascending: true });

    if (error) throw error;
    return data;
  };

  // ============================================
  // 🔁 CONTEXTO
  // ============================================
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
        actualizarTipoProducto,
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
