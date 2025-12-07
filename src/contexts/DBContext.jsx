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

      const { id, ...valoresSinId } = formValues;
      const { error } = await supabase.from(tabla).update(valoresSinId).eq("id", objetoEditando.id);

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
  // LISTAR (GENÉRICO, SOPORTA RPCs QUE RETORNAN VARIOS FORMATOS)
  // ---------------------------------------------------------------------
  const listarDB = async (pagina, tabla, filtro = null, rpcName = null) => {
    try {
      setIsLoading(true);

      // Si usamos RPC (tablas "complejas")
      if (rpcName) {
        const { data, error } = await supabase.rpc(rpcName, {
          p_page: pagina,
          p_limit: pageSize,
        });

        if (error) throw error;

        // Manejar distintos formatos que pueda devolver el RPC:
        // 1) objeto { items: [...], total: N }
        // 2) array [{ <rpcName>: [...] }] (alguna configuracion vieja)
        // 3) array plano de registros
        let items = [];
        let total = 0;

        if (data == null) {
          items = [];
          total = 0;
        } else if (Array.isArray(data)) {
          // Caso: data = [{ traerelementosconatributos: [...] }] o data = [rows...]
          if (data.length === 1 && typeof data[0] === "object") {
            const first = data[0];
            // si el primer objeto tiene la clave rpcName (PostgREST a veces lo devuelve así)
            if (first[rpcName] && Array.isArray(first[rpcName])) {
              items = first[rpcName];
              total = items.length;
            } else if (first.items && Array.isArray(first.items)) {
              items = first.items;
              total = first.total || items.length;
            } else {
              // Asumimos array plano de registros
              items = data;
              total = data.length;
            }
          } else {
            items = data;
            total = data.length;
          }
        } else if (typeof data === "object") {
          // data puede ser { items: [...], total: N } o similar
          if (data.items && Array.isArray(data.items)) {
            items = data.items;
            total = data.total || items.length;
          } else {
            // data es un objeto simple -> convertir a array si corresponde
            items = Array.isArray(data) ? data : [data];
            total = items.length;
          }
        } else {
          items = [];
          total = 0;
        }

        setLista(items);
        setTotalCount(total);
        return;
      }

      // Listado normal (tablas simples)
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
  // ---------------------------------------------------------------------
  // EDITAR (ABRIR FORM) - NORMALIZACIÓN UNIVERSAL
  // ---------------------------------------------------------------------
  const editarObjetoDB = (obj, tabla) => {
    const normalizado = { ...obj };

    // --- función auxiliar universal ---
    const normalizarArray = (arr) => {
      if (!Array.isArray(arr)) return [];

      return arr.map((v) => {
        if (typeof v === "number") return v;
        if (typeof v === "string") return Number(v);

        if (typeof v === "object" && v !== null) {
          return Number(
            v.id ??
              v.value ??
              v.id_propiedad ??
              v.id_elemento ??
              v.id_opcional ??
              v.id_atributo ??
              v.opcion ??
              v.opcional ??
              v.attr ??
              v.element ??
              v
          );
        }

        return Number(v);
      });
    };

    // --- ATRIBUTOS (muchos posibles nombres) ---
    normalizado.atributos = normalizarArray(
      obj.atributos ?? obj.propiedades ?? obj.attrs ?? obj.features ?? obj.characteristics ?? []
    );

    // --- OPCIONALES (todos los nombres posibles que vimos en RPCs) ---
    normalizado.opcionales = normalizarArray(
      obj.opcionales ??
        obj.elementos ??
        obj.items_opcionales ??
        obj.opciones ??
        obj.extra ??
        obj.extras ??
        []
    );

    // --- ID universal ---
    normalizado.id =
      obj.id ??
      obj.id_tipo ??
      obj.id_tipoproducto ??
      obj.id_categoria ??
      obj.id_elemento ??
      obj.id_producto ??
      null;

    setModoEdicion(true);
    setObjetoEditando(normalizado);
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
          p_nombre: nombre,
          p_precio: precio ? Number(precio) : null,
          p_atributos: atributos || [],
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

      if (tabla === "productos") listarDB(page, null, null, "listarproductoscontipo");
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
  // ACTUALIZAR (COMPLEX) - elementos (opcionales) y tablas simples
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
  // ACTUALIZAR TIPO DE PRODUCTO (INSERT / UPDATE + RELACIONES)
  // ---------------------------------------------------------------------
  const actualizarTipoProducto = async (
    payload /* { id?, nombre, atributos:[], opcionales:[] } */
  ) => {
    try {
      setIsLoading(true);

      const { id: payloadId, nombre, atributos = [], opcionales = [] } = payload || {};

      // 1) Si payloadId existe -> update tiposproducto, si no -> insert y obtener id
      let tipoId = payloadId || null;

      if (!tipoId) {
        // Insertar nuevo
        const { data: insertData, error: insertError } = await supabase
          .from("tiposproducto")
          .insert({ nombre })
          .select("id")
          .single();

        if (insertError) throw insertError;
        tipoId = insertData.id;
      } else {
        // Actualizar nombre
        const { error: updErr } = await supabase
          .from("tiposproducto")
          .update({ nombre })
          .eq("id", tipoId);

        if (updErr) throw updErr;
      }

      // 2) Actualizar relaciones: tiposproductoxpropiedades
      const { error: delPropError } = await supabase
        .from("tiposproductoxpropiedades")
        .delete()
        .eq("id_tipoproducto", tipoId);

      if (delPropError) throw delPropError;

      if (Array.isArray(atributos) && atributos.length > 0) {
        const filasProp = atributos.map((idProp) => ({
          id_tipoproducto: tipoId,
          id_propiedad: idProp,
        }));
        const { error: insPropError } = await supabase
          .from("tiposproductoxpropiedades")
          .insert(filasProp);
        if (insPropError) throw insPropError;
      }

      // 3) Actualizar relaciones: tiposproductoxelementos
      const { error: delElemError } = await supabase
        .from("tiposproductoxelementos")
        .delete()
        .eq("id_tipoproducto", tipoId);

      if (delElemError) throw delElemError;

      if (Array.isArray(opcionales) && opcionales.length > 0) {
        const filasElem = opcionales.map((idElem) => ({
          id_tipoproducto: tipoId,
          id_elemento: idElem,
        }));
        const { error: insElemError } = await supabase
          .from("tiposproductoxelementos")
          .insert(filasElem);
        if (insElemError) throw insElemError;
      }

      // 4) Refrescar listado (usar RPC ya que la tabla de tiposproducto se lista con relaciones)
      listarDB(page, null, null, "listar_tiposproducto_con_elementos");

      setFormAbierto(false);
      setObjetoEditando(null);
      setModoEdicion(false);
    } catch (e) {
      console.error("Error actualizarTipoProducto:", e);
      setTextoErrorFormAbierto(e.message || String(e));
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
  // TRAER TABLA COMPLETA (para selects)
  // ---------------------------------------------------------------------
  const traerDatosTabla = async (tabla) => {
    const { data, error } = await supabase
      .from(tabla)
      .select("*")
      .order("nombre", { ascending: true });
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
        actualizarTipoProducto,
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
