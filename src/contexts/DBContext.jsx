import { createContext, useContext, useState } from "react";
import { supabase } from "../database/supabase";

const DBContext = createContext();

export const DBProvider = ({ children }) => {
  const pageSize = 10;

  const [lista, setLista] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [formAbierto, setFormAbierto] = useState(false);
  const [objetoEditando, setObjetoEditando] = useState(null);
  const [modoEdicion, setModoEdicion] = useState(false);

  const [errorFormAbierto, setErrorFormAbierto] = useState(false);
  const [textoErrorFormAbierto, setTextoErrorFormAbierto] = useState("");

  // ---------------------------------------------------------------------
  // ACTUALIZAR OBJETO (GENÉRICO, SIN RELACIONES)
  // ---------------------------------------------------------------------
  const actualizarObjeto = async (formValues, tabla) => {
    try {
      setIsLoading(true);

      if (!objetoEditando?.id) {
        throw new Error("No hay un objeto seleccionado para editar.");
      }

      // 🚫 Evitar enviar el ID al update
      const { id, ...valoresSinId } = formValues;
      const { error } = await supabase
        .from(tabla)
        .update(valoresSinId) // <-- acá solo van los campos editables
        .eq("id", objetoEditando.id);

      if (error) throw error;

      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);

      await listarDB(page, tabla);
    } catch (e) {
      console.error("Error actualizarObjeto:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------------------------------------------------------------
  // LISTAR
  // ---------------------------------------------------------------------
  const listarDB = async (pagina, tabla, filtro = null, rpcName = null) => {
    try {
      setIsLoading(true);

      // 🚀 Si usa RPC (tablas complejas)
      if (rpcName) {
        const { data, error } = await supabase.rpc(rpcName, {
          p_page: pagina,
          p_limit: pageSize,
        });

        if (error) throw error;

        setLista(data.items || []);
        console.log(data.items);
        setTotalCount(data.total || 0);
        return;
      }

      // 🚀 Listado simple (tablas normales)
      const from = (pagina - 1) * pageSize;
      const to = from + pageSize - 1;

      const { data, error, count } = await supabase
        .from(tabla)
        .select("*", { count: "exact" })
        .order("nombre", { ascending: true })
        .range(from, to);

      if (error) throw error;

      setLista(data);
      setTotalCount(count);
    } catch (e) {
      console.error("Error listarDB:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------------------------------------------------------------
  // EDITAR (ABRIR FORM)
  // ---------------------------------------------------------------------
  const editarObjetoDB = (obj, tabla) => {
    setModoEdicion(true);
    setObjetoEditando(obj);
    setFormAbierto(true);
  };

  // ---------------------------------------------------------------------
  // AGREGAR
  // ---------------------------------------------------------------------
  const agregarListaDB = async (formValues, tabla, rpcName = null) => {
    try {
      setIsLoading(true);

      // Si viene de un OPCIONAL, usar RPC especial
      if (tabla === "elementos") {
        const { nombre, precio, atributos } = formValues;

        const { error } = await supabase.rpc("insertar_opcional", {
          nombre_param: nombre,
          precio_param: precio ? Number(precio) : null,
          atributos_param: atributos || [],
        });

        if (error) throw error;

        setFormAbierto(false);
        listarDB(page, tabla, null, "traerelementosconatributos");
        return;
      } else if (tabla === "propiedades") {
        let { nombre, valores_posibles } = formValues;
        if (!valores_posibles) valores_posibles = "Personalizado";
        const datosInsertar = { nombre, valores_posibles };
        const { error } = await supabase.from(tabla).insert(datosInsertar);
        if (error) throw error;
        setFormAbierto(false);
        listarDB(page, tabla);
        return;
      }

      // Inserción normal
      const { error } = await supabase.from(tabla).insert(formValues);
      if (error) throw error;

      setFormAbierto(false);
      listarDB(page, tabla);
    } catch (e) {
      console.error("Error agregarListaDB:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------------------------------------------------------------
  // ACTUALIZAR
  // ---------------------------------------------------------------------
  const actualizarObjetoDB = async (formValues, tabla) => {
    try {
      setIsLoading(true);

      // OPCIONALES: RPC ESPECIAL
      if (tabla === "elementos") {
        const { id } = objetoEditando;
        const { nombre, precio, atributos } = formValues;

        const { error } = await supabase.rpc("actualizar_opcional", {
          p_id: id,
          p_nombre: nombre,
          p_precio: precio ? Number(precio) : null,
          p_atributos: atributos || [],
        });

        if (error) throw error;

        setFormAbierto(false);
        listarDB(1, tabla, null, "traerelementosconatributos");
        return;
      }

      // Normal
      const { error } = await supabase.from(tabla).update(formValues).eq("id", objetoEditando.id);

      if (error) throw error;

      setFormAbierto(false);
      listarDB(page, tabla);
    } catch (e) {
      console.error("Error actualizarObjetoDB:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
    } finally {
      setIsLoading(false);
    }
  };

  // ---------------------------------------------------------------------
  // ELIMINAR
  // ---------------------------------------------------------------------
  const eliminarListaDB = async (id, tabla, rpcName = null) => {
    try {
      const { error } = await supabase.from(tabla).delete().eq("id", id);
      if (error) throw error;

      listarDB(page, tabla, null, rpcName);
    } catch (e) {
      console.error("Error eliminar:", e);
    }
  };

  // ---------------------------------------------------------------------
  // TRAER TABLA COMPLETA
  // (para atributos)
  // ---------------------------------------------------------------------
  const traerDatosTabla = async (tabla) => {
    const { data, error } = await supabase.from(tabla).select("*");
    if (error) {
      console.error(error);
      return [];
    }
    return data;
  };

  return (
    <DBContext.Provider
      value={{
        lista,
        isLoading,
        page,
        setPage,
        totalCount,
        formAbierto,
        setFormAbierto,
        objetoEditando,
        setObjetoEditando,
        modoEdicion,
        setModoEdicion,
        errorFormAbierto,
        setErrorFormAbierto,
        textoErrorFormAbierto,
        setTextoErrorFormAbierto,

        listarDB,
        agregarListaDB,
        actualizarObjetoDB,
        actualizarObjeto,
        eliminarListaDB,
        editarObjetoDB,

        traerDatosTabla,
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
