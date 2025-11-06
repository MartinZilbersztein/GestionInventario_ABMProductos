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
        // Llamada a RPC
        const { data: rpcData, error: rpcError } = await supabase.rpc(rpcName);
        if (rpcError) throw rpcError;

        data = rpcData;
        count = rpcData.length;
      } else {
        // Consulta normal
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
      console.error(`Error al obtener ${nombreTabla}:`, err);
    }

    setIsLoading(false);
  };

  const eliminarListaDB = async (id, nombreTabla) => {
    console.log(id);
    const { data, error } = await supabase.from(nombreTabla).delete().eq("id", id).select();
    if (error) {
      console.error(`Error al eliminar ${nombreTabla}:`, error);
    } else {
      console.log(data);
      listarDB(page, nombreTabla); // Refrescar la lista después de eliminar
    }
  };
  const agregarListaDB = async (objeto, nombreTabla, otraFuncionEjecutar = null) => {
    console.log(objeto);
    const { data, error } = await supabase.from(nombreTabla).insert([objeto]).select();
    if (error) {
      console.error("Error al agregar cliente:", error);
    } else {
      console.log(data);
      listarDB(page, nombreTabla); // Refrescar la lista después de agregar
    }
    if (otraFuncionEjecutar)
    {
      
    }
  };
  const editarObjetoDB = async (c) => {
    setObjetoEditando(c);
    setModoEdicion(true);
    setFormAbierto(true);
  };
  const actualizarObjetoDB = async (objeto, nombreTabla) => {
    console.log("la tabla es " + nombreTabla);
    const { error } = await supabase.from(nombreTabla).update(objeto).eq("id", objeto.id);

    if (error) {
      console.error("Error al actualizar cliente:", error);
    } else {
      listarDB(page, nombreTabla);
    }
    setFormAbierto(false);
    setObjetoEditando(null);
    setModoEdicion(false);
  };
  const traerDatosTabla = async (nombreTabla) =>{
       const { data: tableData, error } = await supabase
  .from(nombreTabla)
  .select('*')
  .order('id', { ascending: true });

if (error) throw error;

console.log(tableData);
return tableData; 
  }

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
        setPage,
        setIsLoading,
        setFormAbierto,
        setObjetoEditando,
        setModoEdicion,
        setErrorFormAbierto,
        setTextoErrorFormAbierto,
        eliminarListaDB,
        editarObjetoDB,
        actualizarObjetoDB,
        agregarListaDB,
        traerDatosTabla
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
