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
  const nuevoObjetoDB = () => {
    setObjetoEditando(null);
    setModoEdicion(false);
    setFormAbierto(true);
  };

  const normalizarIdsArray = (arr) => {
    if (!Array.isArray(arr)) return [];

    return arr
      .map((v) => {
        if (v == null) return null;
        if (typeof v === "number") return v;
        if (typeof v === "string" && v.trim() !== "") return Number(v);
        if (typeof v === "object" && v !== null)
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
        return null;
      })
      .filter((v) => Number.isFinite(v));
  };

  const actualizarObjeto = async (formValues, tabla) => {
    try {
      setIsLoading(true);

      if (!objetoEditando?.id) {
        throw new Error("No hay un objeto seleccionado para editar.");
      }

      const { id, ...valoresSinId } = formValues;
      const { error } = await supabase
        .from(tabla)
        .update(valoresSinId)
        .eq("id", objetoEditando.old_id);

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
  const limpiarLista = () => {
    setLista([]);
    setTotalCount(0);
    setPage(1);
  };

  const listarDB = async (pagina, tabla, filtro = null, rpcName = null, rpcConfig = null) => {
    try {
      setIsLoading(true);

      // Si usamos RPC

      if (rpcName) {
        const { data, error } = await supabase.rpc(rpcName, {
          p_page: pagina,
          p_limit: pageSize,
          ...(rpcConfig?.extraParams || {}),
        });

        if (error) throw error;
        if (rpcConfig?.type === "array_with_total_count") {
          const datosOrdenados = [...(data ?? [])].sort((a, b) => {
            const nombreA = (a.nombre ?? "").toLowerCase();
            const nombreB = (b.nombre ?? "").toLowerCase();

            const aEsTrabajo = nombreA.includes("trabajo de obra");
            const bEsTrabajo = nombreB.includes("trabajo de obra");

            if (aEsTrabajo && !bEsTrabajo) return 1;
            if (!aEsTrabajo && bEsTrabajo) return -1;

            return 0;
          });

          setLista(datosOrdenados);
          setTotalCount(data?.[0]?.total_count ?? 0);
          return;
        }
        if (rpcConfig?.type === "plain_array") {
          setLista(data ?? []);
          setTotalCount(data?.length ?? 0);
          return;
        }

        // Casos generales de RPC
        let items = [];
        let total = 0;

        if (data == null) {
          items = [];
          total = 0;
        } else if (Array.isArray(data)) {
          if (data.length === 1 && typeof data[0] === "object") {
            const first = data[0];
            if (first[rpcName] && Array.isArray(first[rpcName])) {
              items = first[rpcName];
              total = items.length;
            } else if (first.items && Array.isArray(first.items)) {
              items = first.items;
              total = first.total || items.length;
            } else {
              items = data;
              total = data.length;
            }
          } else {
            items = data;
            total = data.length;
          }
        } else if (typeof data === "object") {
          items = data.items && Array.isArray(data.items) ? data.items : [data];
          total = data.total || items.length;
        }

        setLista(items);
        setTotalCount(total);
        return;
      }

      // Listado normal (tablas simples)
      const from = (pagina - 1) * pageSize;
      const to = from + pageSize - 1;

      // --- CORRECCIÓN: definir columna de orden según tabla ---
      let columnaOrden = "nombre"; // default
      if (tabla === "pedidos") columnaOrden = "id"; // o "fecha", según prefieras

      const { data, error, count } = await supabase
        .from(tabla)
        .select("*", { count: "exact" })
        .order(columnaOrden, { ascending: true })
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
  const editarObjetoDB = (obj, tabla, form = true) => {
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
    normalizado.old_id =
      obj.id ??
      obj.id_tipo ??
      obj.id_tipoproducto ??
      obj.id_categoria ??
      obj.id_elemento ??
      obj.id_producto ??
      null;

    // --- CORRECCIÓN PARA SELECT CLIENTE ---
    normalizado.id_cliente = obj.id_cliente ?? obj.idCliente ?? obj.idcliente ?? null;
    // --- NORMALIZAR FECHA PARA INPUT type="date" ---
    if (normalizado.fecha) {
      // si viene como ISO con hora → YYYY-MM-DD
      normalizado.fecha = String(normalizado.fecha).split("T")[0];
    }

    setModoEdicion(true);
    setObjetoEditando(normalizado);
    if (form) setFormAbierto(true);
  };

  // ---------------------------------------------------------------------
  // AGREGAR
  // ---------------------------------------------------------------------
  const agregarListaDB = async (formValues, tabla, rpcName = null) => {
    try {
      setIsLoading(true);

      if (tabla === "pedidos") {
        const { idcliente, idCliente, ...resto } = formValues;

        const datosInsertar = {
          ...resto,
          id_cliente: idcliente ?? idCliente ?? formValues.id_cliente,
        };

        const { data, error } = await supabase
          .from(tabla)
          .insert(datosInsertar) // ✅ ACÁ
          .select()
          .single();

        if (error) throw error;

        return data;
      }

      if (tabla === "elementos") {
        const { nombre, descripcion, atributos } = formValues;
        const { error } = await supabase.rpc("insertar_opcional", {
          p_nombre: nombre,
          p_descripcion: descripcion,
          p_atributos: atributos || [],
        });
        if (error) throw error;

        setFormAbierto(false);
        listarDB(page, tabla, null, "traerelementosconatributos");
        return;
      }

      const { error } = await supabase.from(tabla).insert(formValues);
      if (error) throw error;

      setFormAbierto(false);

      if (tabla === "productos") {
        listarDB(page, null, null, "listar_productos_con_tipo");
      } else {
        listarDB(page, tabla);
      }
    } catch (e) {
      console.error("Error agregarListaDB:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
      throw e;
    } finally {
      setIsLoading(false);
    }
  };
  const handleAgregarPresupuesto = async (formValues) => {
    const nuevo = await agregarListaDB(formValues, "pedidos");
    return nuevo; // 👈 solo devuelve el objeto creado
  };

  // ---------------------------------------------------------------------
  // ACTUALIZAR (COMPLEX) - elementos (opcionales) y tablas simples
  // ---------------------------------------------------------------------
  const actualizarObjetoDB = async (formValues, tabla) => {
    try {
      setIsLoading(true);

      if (tabla === "elementos") {
        const { id } = objetoEditando;
        const { nombre, atributos } = formValues;

        const pAtributos = normalizarIdsArray(atributos || []);

        const { error } = await supabase.rpc("actualizar_opcional", {
          p_id: id,
          p_nombre: nombre,
          p_atributos: pAtributos,
        });

        if (error) throw error;

        setFormAbierto(false);
        listarDB(1, tabla, null, "traerelementosconatributos");
        return;
      }

      let valoresActualizar = { ...formValues };

      // MAPEAR idcliente → id_cliente para pedidos
      if (tabla === "pedidos") {
        valoresActualizar.id_cliente =
          formValues.idcliente ?? formValues.idCliente ?? formValues.id_cliente;
        delete valoresActualizar.idcliente;
        delete valoresActualizar.idCliente;
      }

      const old_id = valoresActualizar.old_id;
      delete valoresActualizar.old_id;

      const { error } = await supabase
        .from(tabla)
        .update(valoresActualizar)
        .eq("id", old_id || valoresActualizar.id);
      if (error) throw error;

      setFormAbierto(false);

      if (tabla === "pedidos") {
        listarDB(page, null, null, "listar_pedidos_con_cliente", {
          type: "array_with_total_count",
        });
      } else if (tabla === "productos") {
        listarDB(page, null, null, "listar_productos_con_tipo");
      } else {
        listarDB(page, tabla);
      }
    } catch (e) {
      console.error("Error actualizarObjetoDB:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
      throw e;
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

      const {
        id: payloadId,
        nombre,
        atributos = [],
        opcionales = [],
        old_id: old_id,
      } = payload || {};

      // 1) Si payloadId existe -> update tiposproducto, si no -> insert y obtener id
      let tipoId = payloadId || old_id || null;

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
  const eliminarListaDB = async (id, tabla, rpcName = null, rpcConfig = null) => {
    try {
      const { error } = await supabase.from(tabla).delete().eq("id", id);
      if (error) throw error;

      if (rpcName) {
        listarDB(page, null, null, rpcName, rpcConfig || {});
      } else {
        listarDB(page, tabla);
      }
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
  const traerPresupuestoPorId = async (id) => {
    const { data, error } = await supabase
      .from("pedidos")
      .select(
        `
      id,
      fecha,
      id_cliente,
      clientes (
        nombre,
        localidad,
        contacto,
        persona_contacto
      )
    `
      )
      .eq("id", id)
      .single();

    if (error) throw error;

    return data;
  };

  // Buscar producto por código y traer sus propiedades y elementos
  const traerProductoPorCodigo = async (codigo) => {
    try {
      const { data, error } = await supabase
        .from("productos")
        .select(
          `
          id,
          codigo,
          nombre,
          id_tipo,
          tiposproducto (id, nombre),
          tiposproductoxpropiedades (
            id_propiedad,
            propiedades (id, nombre, precio)
          ),
          tiposproductoxelementos (
            id_elemento,
            elementos (id, nombre, precio)
          )
        `
        )
        .eq("codigo", codigo)
        .single();

      if (error) throw error;

      // Normalizar estructura para que sea fácil de usar
      const propiedades = data.tiposproductoxpropiedades?.map((rel) => rel.propiedades) || [];
      const elementos = data.tiposproductoxelementos?.map((rel) => rel.elementos) || [];

      return {
        ...data,
        propiedades,
        elementos,
      };
    } catch (e) {
      console.error("Error traerProductoPorCodigo:", e);
      return null;
    }
  };

  const traerProductoPorId = async (productoId) => {
    try {
      const { data, error } = await supabase
        .from("productos")
        .select(
          `
          id,
          codigo,
          nombre,
          id_tipo,
          tiposproducto (id, nombre),
          tiposproductoxpropiedades (
            id_propiedad,
            propiedades (id, nombre, precio)
          ),
          tiposproductoxelementos (
            id_elemento,
            elementos (id, nombre, precio)
          )
        `
        )
        .eq("id", productoId)
        .single();

      if (error) throw error;

      // Normalizar estructura para que sea fácil de usar
      const propiedades = data.tiposproductoxpropiedades?.map((rel) => rel.propiedades) || [];
      const elementos = data.tiposproductoxelementos?.map((rel) => rel.elementos) || [];

      return {
        ...data,
        propiedades,
        elementos,
      };
    } catch (e) {
      console.error("Error traerProductoPorId:", e);
      return null;
    }
  };

  const normalizarValoresPosibles = (valores) => {
    if (Array.isArray(valores)) {
      return valores
        .filter((valor) => valor !== null && valor !== undefined && valor !== "")
        .map((valor) => String(valor));
    }

    if (typeof valores === "string") {
      return valores
        .split(",")
        .map((valor) => valor.trim())
        .filter(Boolean);
    }

    return [];
  };

  const traerPropiedadesDeProducto = async (productoId) => {
    try {
      const { data, error } = await supabase.rpc("obtener_propiedades", {
        p_id: Number(productoId),
      });

      let propiedades = Array.isArray(data) ? data.filter(Boolean) : [];

      if (
        propiedades.length === 0 ||
        propiedades.every((item) => !item?.nombre && !item?.prop_nombre)
      ) {
        const { data: producto, error: errProducto } = await supabase
          .from("productos")
          .select("id_tipo")
          .eq("id", Number(productoId))
          .single();

        if (errProducto) throw errProducto;

        const { data: relaciones, error: errRel } = await supabase
          .from("tiposproductoxpropiedades")
          .select("id_propiedad, propiedades (id, nombre, valores_posibles, precio)")
          .eq("id_tipo", producto?.id_tipo);

        if (errRel) throw errRel;

        propiedades = (relaciones || []).map((rel) => ({
          id: rel?.id_propiedad ?? rel?.propiedades?.id,
          id_propiedad: rel?.id_propiedad ?? rel?.propiedades?.id,
          nombre: rel?.propiedades?.nombre ?? rel?.nombre,
          prop_nombre: rel?.propiedades?.nombre ?? rel?.nombre,
          valores_posibles: normalizarValoresPosibles(rel?.propiedades?.valores_posibles),
          precio: rel?.propiedades?.precio,
        }));
      }

      if (!Array.isArray(propiedades)) return [];
      if (propiedades.length > 0 && propiedades[0].nombre === null) return [];

      const vistos = new Map();
      const propiedadesUnicas = propiedades
        .map((item) => ({
          ...item,
          id: item?.id ?? item?.id_propiedad ?? item?.prop_id,
          id_propiedad: item?.id_propiedad ?? item?.id ?? item?.prop_id,
          nombre: item?.nombre ?? item?.prop_nombre ?? item?.propiedad_nombre,
          prop_nombre: item?.prop_nombre ?? item?.nombre ?? item?.propiedad_nombre,
          valores_posibles: normalizarValoresPosibles(
            item?.valores_posibles ?? item?.valores ?? item?.propiedades?.valores_posibles
          ),
        }))
        .filter((item) => item?.id || item?.nombre)
        .filter((item) => {
          const idPropiedad = item?.id ?? item?.id_propiedad ?? item?.prop_id;
          const clave = idPropiedad
            ? `id:${idPropiedad}`
            : `name:${String(item?.nombre ?? item?.prop_nombre ?? "")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .replace(/\s+/g, " ")}`;

          if (vistos.has(clave)) return false;
          vistos.set(clave, true);
          return true;
        });

      return propiedadesUnicas;
    } catch (e) {
      console.error("Error traerPropiedadesDeProducto:", e);
      return [];
    }
  };

  const traerOpcionalesDeProducto = async (productoId) => {
    try {
      const { data, error } = await supabase.rpc("obtener_elementos", {
        p_id: Number(productoId),
      });
      if (error) throw error;
      // Si el array tiene elementos y el primero tiene nombre null, no hay nada disponible
      return Array.isArray(data) ? (data[0].nombre === null ? [] : data.filter(Boolean)) : [];
    } catch (e) {
      console.error("Error traerOpcionalesDeProducto:", e);
      return null;
    }
  };

  // Guardar producto en pedido con sus propiedades y elementos
  const agregarProductoAlPresupuesto = async (
    pedidoId,
    productoId,
    cantidad,
    descripcion,
    preciounitario,
    propiedadesValores = {},
    elementosSeleccionados = []
  ) => {
    try {
      setIsLoading(true);

      // 1. Insertar en pedidosxproductos
      const pedidoIdNum = Number(pedidoId);
      const productoIdNum = parseInt(productoId, 10) || 0;
      const cantidadNum = parseInt(cantidad, 10) || 0;
      const preciounitarioNum = parseFloat(preciounitario) || 0;
      const { data: pedidoXProducto, error: errInsertProdRelacion } = await supabase
        .from("pedidoxproductos")
        .insert({
          id_pedido: pedidoIdNum,
          id_producto: productoIdNum,
          cantidad: cantidadNum,
          preciounitario: preciounitarioNum,
          subtotal: cantidadNum * preciounitarioNum,
          descripcion: descripcion,
        })
        .select("id")
        .single();

      if (errInsertProdRelacion) throw errInsertProdRelacion;
      if (!descripcion) {
        const { data, error } = await supabase.rpc("implementar_descripcion", {
          p_id_pedidoxproducto: pedidoXProducto.id,
          p_id_producto: productoIdNum,
        });
      }

      const pedidoXProductoId = pedidoXProducto.id;

      // 2. Insertar propiedades en pedidosxpropiedades
      if (Object.keys(propiedadesValores).length > 0) {
        const filasPropiedades = Object.entries(propiedadesValores).map(([idPropiedad, valor]) => ({
          id_pedidoxproducto: pedidoXProductoId,
          id_propiedad: Number(idPropiedad),
          valor,
        }));

        const { error: errInsertProp } = await supabase
          .from("pedidosxpropiedades")
          .insert(filasPropiedades);

        if (errInsertProp) throw errInsertProp;
      }

      // Refrescar la lista de productos del presupuesto
      return { success: true, pedidoXProductoId };
    } catch (e) {
      console.error("Error agregarProductoAlPresupuesto:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const editarProductoEnPresupuesto = async (
    pxpId,
    cantidad,
    preciounitario,
    propiedadesValores = {},
    descripcion
  ) => {
    try {
      setIsLoading(true);

      // 1. Insertar en pedidosxproductos
      const { error: errInsertProdRelacion } = await supabase
        .from("pedidoxproductos")
        .update({
          cantidad,
          preciounitario,
          subtotal: cantidad * preciounitario,
          descripcion: descripcion,
        })
        .eq("id", pxpId);

      if (errInsertProdRelacion) throw errInsertProdRelacion;

      // 2. Insertar propiedades en pedidosxpropiedades
      if (Object.keys(propiedadesValores).length > 0) {
        const filasPropiedades = Object.entries(propiedadesValores).map(([idPropiedad, valor]) => ({
          id_pedidoxproducto: pxpId,
          id_propiedad: Number(idPropiedad),
          valor,
        }));

        await supabase
          .from("pedidosxpropiedades")
          .delete()
          .eq("id_pedidoxproducto", pxpId)
          .is("id_elemento", null);

        const { error: errInsertProp } = await supabase
          .from("pedidosxpropiedades")
          .insert(filasPropiedades);

        if (errInsertProp) throw errInsertProp;
      }

      // Refrescar la lista de productos del presupuesto
      return { success: true, pxpId };
    } catch (e) {
      console.error("Error editarProductoEnPresupuesto:", e);
      setTextoErrorFormAbierto(e.message);
      setErrorFormAbierto(true);
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const traerValorTabla = async (tabla, nombre) => {
    const { data, error } = await supabase.from(tabla).select("*").eq("nombre", nombre).single();
    if (error) {
      console.error(error);
      return null;
    }
    if (!data) return 0;
    else return data;
  };
  const traerElementoConPropiedades = async (elementoId) => {
    const { data, error } = await supabase
      .from("elementos")
      .select(
        `
      id,
      nombre,
      elementosxpropiedades (
        propiedades (
          nombre
        )
      )
    `
      )
      .eq("id", elementoId)
      .single();

    if (error) {
      console.error(error);
      return null;
    }

    if (!data) return null;

    // Formatear resultado
    const propiedades = data.elementosxpropiedades.map((exp) => exp.propiedades.nombre);

    return {
      id: data.id,
      nombre: data.nombre,
      propiedades,
    };
  };

  const traerOpcionalesDeProductoEnPedido = async (id_pedidoxproducto) => {
    console.log("ENTRÉ A TRAER OPCIONALES", id_pedidoxproducto);

    try {
      const { data, error } = await supabase
        .from("pedidosxelementos")
        .select(
          `
        id_elemento,
        id_pedidoxproducto,

        elementos (
          id,
          nombre,
          descripcion,
          precio,
          esBooleano
        ),

        pedidosxpropiedades (
          id_propiedad,
          id_elemento,
          valor,
          propiedades (
            id,
            nombre
          )
        )
      `
        )
        .eq("id_pedidoxproducto", id_pedidoxproducto);

      if (error) throw error;

      const opcionales = [];

      data.forEach((item) => {
        const elemento = Array.isArray(item.elementos) ? item.elementos[0] : item.elementos;

        if (!elemento) return;

        const propiedades = item.pedidosxpropiedades || [];

        if (propiedades.length === 0) {
          opcionales.push({
            id: elemento.id,
            nombre: elemento.nombre,
            descripcion: elemento.descripcion || "",
            preciounitario: elemento.precio ?? 0,
            precio: elemento.precio ?? 0,
            pxp_id: item.id_pedidoxproducto,
          });
        }

        propiedades.forEach((prop) => {
          opcionales.push({
            id: elemento.id,
            nombre: elemento.nombre,
            descripcion: elemento.descripcion || "",

            prop_nombre: prop.propiedades?.nombre || "",
            valor: prop.valor || "",

            preciounitario: elemento.precio ?? 0,
            precio: elemento.precio ?? 0,

            pxp_id: item.id_pedidoxproducto,
          });
        });
      });

      console.log("OPCIONALES QUE SALEN DE LA FUNCIÓN:", opcionales);

      return opcionales;
    } catch (error) {
      console.error(error);
      return [];
    }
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
        nuevoObjetoDB,
        handleAgregarPresupuesto,
        traerPresupuestoPorId,
        traerProductoPorCodigo,
        traerProductoPorId,
        agregarProductoAlPresupuesto,
        editarProductoEnPresupuesto,
        limpiarLista,
        traerValorTabla,
        traerElementoConPropiedades,
        traerPropiedadesDeProducto,
        traerOpcionalesDeProducto,
        traerOpcionalesDeProductoEnPedido,
      }}
    >
      {children}
    </DBContext.Provider>
  );
};

export const useDB = () => useContext(DBContext);
