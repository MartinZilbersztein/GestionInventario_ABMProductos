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
  const pageSize = 10;

  // ============================================
  // 📄 LISTAR (Tablas o RPC)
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
  const eliminarListaDB = async (id, nombreTabla, rpcName = null) => {
    try {
      console.log("🗑️ Eliminando registro:", id);

      const { error } = await supabase.from(nombreTabla).delete().eq("id", id);
      if (error) throw error;

      console.log("✅ Registro eliminado correctamente");
      await listarDB(page, nombreTabla, "*", rpcName);
    } catch (error) {
      console.error(`❌ Error al eliminar en ${nombreTabla}:`, error);
    }
  };

  // ============================================
  // 🔗 RELACIONES
  // ============================================
  const relacionesDB = {
    elementos: {
      campoRelacion: "atributos",
      tablaIntermedia: "elementosxpropiedades",
      fkOrigen: "id_elemento",
      fkDestino: "id_propiedad",
    },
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
  const editarObjetoDB = async (c) => {
    setObjetoEditando(c);
    setModoEdicion(true);
    setFormAbierto(true);
  };

  // ============================================
  // 🔄 ACTUALIZAR
  // ============================================
  const actualizarObjetoDB = async (objeto, nombreTabla, rpcName = null) => {
    try {
      console.log("🛠️ Actualizando en tabla:", nombreTabla);

      const { error } = await supabase.from(nombreTabla).update(objeto).eq("id", objeto.id);
      if (error) throw error;

      await listarDB(page, nombreTabla, "*", rpcName);
      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);
    } catch (error) {
      console.error("❌ Error al actualizar:", error);
    }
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
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
