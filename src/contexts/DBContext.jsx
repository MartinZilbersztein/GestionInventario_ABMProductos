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
  const pageSize = 10;

  const listarDB = async (pageNumber = 1, nombreTabla, atributoOrdenar = "id") => {
    setIsLoading(true);
    console.log(nombreTabla);
    const from = (pageNumber - 1) * pageSize;
    const to = from + pageSize - 1;

    const { data, error, count } = await supabase
      .from(nombreTabla)
      .select("*", { count: "exact" })
      .range(from, to)
      .order(atributoOrdenar, { ascending: true });

    if (error) {
      console.error(`Error al obtener ${nombreTabla}:`, error);
    } else {
      setLista(data);
      console.log(data);
      setTotalCount(count);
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
  const agregarListaDB = async (objeto, nombreTabla) => {
    console.log(objeto);
    const { data, error } = await supabase.from(nombreTabla).insert([objeto]).select();
    if (error) {
      console.error("Error al agregar cliente:", error);
    } else {
      console.log(data);
      listarDB(page, nombreTabla); // Refrescar la lista después de agregar
    }
  };
  const editarObjetoDB = async (c) => {
    setObjetoEditando(c);
    setModoEdicion(true);
    setFormAbierto(true);
  };
  const actualizarObjetoDB = async (objeto, nombreTabla) => {
    console.log(objeto);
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
        listarDB,
        setPage,
        setIsLoading,
        setFormAbierto,
        setObjetoEditando,
        setModoEdicion,
        setErrorFormAbierto,
        eliminarListaDB,
        editarObjetoDB,
        actualizarObjetoDB,
        agregarListaDB,
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
