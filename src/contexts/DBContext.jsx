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


const actualizarObjeto = async (objeto, nombreTabla) =>{
  try {
    const datosLimpios = { ...objeto };
    const objetoId = objeto.id;
    delete(datosLimpios.id);
    console.log(datosLimpios);
    // eliminar arrays y cualquier campo no simple
    
    const { error } = await supabase
      .from(nombreTabla)
      .update(datosLimpios)
      .eq("id", objetoId);

    if (error) throw error;

  } catch (err) {
    console.error("❌ Error en actualizarObjetoDB:", err);
  }
  await listarDB(page, nombreTabla);
}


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
 const agregarListaDB = async (formData, tabla) => {
  try {
    setIsLoading(true);

    // Esto ya viene casteado por preSubmit
    const data = formData;

    const res = await fetch(`${API_URL}/${tabla}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(errorText || "Error al agregar");
    }

    handleShowPopup("Atributo agregado correctamente");
    listarDB(page, tabla);
    setFormAbierto(false);

  } catch (error) {
    console.error("Error al agregar:", error);
    handleShowPopup("Error al agregar atributo");
  } finally {
    setIsLoading(false);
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

const actualizarObjetoDB = async (objeto, nombreTabla) => {
  try {
    const datosLimpios = { ...objeto };

    // eliminar arrays y cualquier campo no simple
    Object.keys(datosLimpios).forEach((k) => {
      if (Array.isArray(datosLimpios[k])) {
        delete datosLimpios[k];
      }
    });

    const { error } = await supabase
      .from(nombreTabla)
      .update(datosLimpios)
      .eq("id", objeto.id);

    if (error) throw error;

  } catch (err) {
    console.error("❌ Error en actualizarObjetoDB:", err);
  }
};

const actualizarAtributosRelacionados = async ({
  idOrigen,
  nuevosValores,
  tablaIntermedia,
  fkOrigen,
  fkDestino
}) => {
  try {
    // Borrar relaciones previas
    await supabase.from(tablaIntermedia).delete().eq(fkOrigen, idOrigen);

    // Insertar nuevas relaciones
    if (nuevosValores.length > 0) {
      const filas = nuevosValores.map((idRel) => ({
        [fkOrigen]: idOrigen,
        [fkDestino]: idRel,
      }));

      const { error } = await supabase
        .from(tablaIntermedia)
        .insert(filas);

      if (error) throw error;
    }

  } catch (err) {
    console.error("❌ Error en actualizarAtributosRelacionados:", err);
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
