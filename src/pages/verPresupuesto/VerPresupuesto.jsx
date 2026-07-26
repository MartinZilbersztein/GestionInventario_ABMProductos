import { Fragment, useEffect, useMemo, useState } from "react";
import "../clientes/Clientes.css";
import "./VerPresupuesto.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import Form from "../../components/common/Form";
import SelectSingleAtributo from "../../components/common/SelectSingleAtributo";
import CondicionesModal from "../../components/common/CondicionesModal";
import PresupuestoPDFCliente from "../../assets/PresupuestoPDFCliente";
import { useDB } from "../../contexts/DBContext.jsx";
import { useParams } from "react-router-dom";
import { FaEdit, FaTrashAlt, FaPlus } from "react-icons/fa";
import { useTheme } from "../../contexts/ThemeContext";
import { supabase } from "../../database/supabase.js";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { exportPDFCliente } from "../../utils/exportPDF";

const IVA = 0.21;

const VerPresupuesto = () => {
  const { id } = useParams();
  const pageSize = 10;
  const { iconColor } = useTheme();

  const [presupuesto, setPresupuesto] = useState(null);
  const [errorFormAbierto, setErrorFormAbierto] = useState(false);
  const [textoErrorFormAbierto, setTextoErrorFormAbierto] = useState("");
  const [productos, setProductos] = useState([]);
  const [listaCompleta, setListaCompleta] = useState([]);
  const [modalCondicionesAbierto, setModalCondicionesAbierto] = useState(false);
  const [condicionesPDFActuales, setCondicionesPDFActuales] = useState({
    condicionesPago: "",
    condicionesEntrega: "",
  });

  const {
    lista,
    isLoading,
    page,
    setPage,
    totalCount,
    listarDB,
    traerPresupuestoPorId,
    limpiarLista,
    traerDatosTabla,
    agregarProductoAlPresupuesto,
    editarProductoEnPresupuesto,
    editarObjetoDB,
    objetoEditando,
    setObjetoEditando,
    modoEdicion,
    setModoEdicion,
    traerElementosConPropiedades,
    traerPropiedadesDeProducto,
    traerOpcionalesDeProducto,
    traerOpcionalesDeProductoEnPedido,
  } = useDB();

  const [opcionales, setOpcionales] = useState([]);
  const [listaOrganizada, setListaOrganizada] = useState({});
  const [productosConOpcionales, setProductosConOpcionales] = useState([]);
  const [sinOpcionalesParaProducto, setSinOpcionalesParaProducto] = useState(false);

  const productosPagina = useMemo(() => {
    return [...listaCompleta];
  }, [listaCompleta]);

  const exportPDF = async () => {
    const input = document.getElementById("pdf-content");

    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save(`presupuesto_${presupuesto.id}.pdf`);
  };

  const handleExportarPDFCliente = () => {
    setModalCondicionesAbierto(true);
  };

  const cargarDatosPdf = async () => {
    const [productosPedidoResp, opcionalesPedidoResp] = await Promise.all([
      supabase.rpc("listar_productos_por_pedido", {
        p_page: 1,
        p_limit: 5000,
        p_pedido_id: Number(id),
      }),
      supabase.rpc("obtener_elementos_de_pedido", {
        p_id: Number(id),
      }),
    ]);

    const productosPdf = Array.isArray(productosPedidoResp?.data) ? productosPedidoResp.data : [];
    const opcionalesPdf = Array.isArray(opcionalesPedidoResp?.data)
      ? opcionalesPedidoResp.data
      : [];
    const productosOrdenados = [...productosPdf].sort((a, b) => {
      const nombreA = (a.tipo_nombre ?? a.nombre ?? "").toLowerCase();
      const nombreB = (b.tipo_nombre ?? b.nombre ?? "").toLowerCase();

      const aEsTrabajo = nombreA === "trabajo de obra";
      const bEsTrabajo = nombreB === "trabajo de obra";

      if (aEsTrabajo && !bEsTrabajo) return 1;
      if (!aEsTrabajo && bEsTrabajo) return -1;

      return 0;
    });

    return {
      productosPdf,
      opcionalesPdf,
    };
  };

  const handleModalCondicionesSubmit = async ({ condicionesPago, condicionesEntrega }) => {
    try {
      setModalCondicionesAbierto(false);
      setCondicionesPDFActuales({ condicionesPago, condicionesEntrega });

      const { productosPdf, opcionalesPdf } = await cargarDatosPdf();

      await exportPDFCliente(
        presupuesto,
        productosPdf,
        opcionalesPdf,
        { condicionesPago, condicionesEntrega },
        `presupuesto_cliente_${presupuesto?.id || "documento"}.pdf`
      );
    } catch (error) {
      console.error("Error al generar PDF:", error);
      setTextoErrorFormAbierto("Error al generar el PDF");
      setErrorFormAbierto(true);
    }
  };

  useEffect(() => {
    if (!productosPagina || productosPagina.length === 0) {
      setListaOrganizada({});
      return;
    }

    const listaActual = productosPagina.map((item) => ({ ...item }));
    setListaOrganizada(obtenerOpcionalesDeLista(organizarListaPorIDs(listaActual)));
  }, [productosPagina, opcionales]);

  // Solicitar otra vez los datos de la bd para actualizarlos en la tabla
  async function refrescar(pagina = page) {
    await listarDB(pagina, null, null, "listar_productos_por_pedido", {
      type: "array_with_total_count",
      extraParams: { p_pedido_id: Number(id) },
    });

    const { data: productosPedidoCompleto } = await supabase.rpc("listar_productos_por_pedido", {
      p_page: 1,
      p_limit: 10000,
      p_pedido_id: Number(id),
    });
    console.log("PRODUCTOS COMPLETOS:", productosPedidoCompleto);
    const listaNormalizada = Array.isArray(productosPedidoCompleto)
      ? [...productosPedidoCompleto]
      : [];
    const listaOrdenada = listaNormalizada.sort((a, b) => {
      const aEsTrabajo =
        a.tipo_nombre?.toLowerCase() === "trabajo de obra" ||
        a.nombre?.toLowerCase() === "trabajo de obra";

      const bEsTrabajo =
        b.tipo_nombre?.toLowerCase() === "trabajo de obra" ||
        b.nombre?.toLowerCase() === "trabajo de obra";

      if (aEsTrabajo && !bEsTrabajo) return 1;
      if (!aEsTrabajo && bEsTrabajo) return -1;

      return 0;
    });
    const productosUnicos = [...new Map(listaOrdenada.map((p) => [p.pxp_id, p])).values()];
    console.log(
      "ORDEN FINAL TABLA:",
      productosUnicos.map((p) => p.tipo_nombre || p.nombre)
    );
    setListaCompleta(productosUnicos);
    const opcData =
      (
        await supabase.rpc("obtener_elementos_de_pedido", {
          p_id: id,
        })
      ).data || [];
    setOpcionales(opcData);

    // productos_con_opcionales es una view
    const { data: productos_con_opcionales } = await supabase
      .from("productos_con_opcionales")
      .select("*");

    setProductosConOpcionales(
      Array.from(new Set((productos_con_opcionales || []).map((el) => el.id)))
    );
  }

  // =====================================================
  // CARGA INICIAL
  // =====================================================
  useEffect(() => {
    if (!id) return;

    const cargarTodo = async () => {
      limpiarLista();

      const pres = await traerPresupuestoPorId(id);
      setPresupuesto(pres);

      await refrescar(1);

      const productosDisponibles = await traerDatosTabla("productos");
      setProductos(productosDisponibles);
    };

    cargarTodo();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    refrescar(page);
  }, [id, page]);

  // =====================================================
  // RESUMEN
  // =====================================================
  const resumen = useMemo(() => {
    const cantidad = new Set(listaCompleta.map((r) => r.pxp_id)).size;

    let subtotal = [
      ...new Map(listaCompleta.map((p) => [p.pxp_id, p])).values(),
      ...opcionales,
    ].reduce((acc, p) => {
      const precioBase = Number(p.subtotal ?? p.precio ?? p.preciounitario ?? 0);
      return acc + precioBase;
    }, 0);

    const total = subtotal * (1 + IVA);
    return { cantidad, subtotal, total };
  }, [listaCompleta, opcionales]);

  const [formAbierto, setFormAbierto] = useState(null);

  const [fieldsAgregarProductoOpcional, setFieldsAgregarProductoOpcional] = useState([]);
  const [fieldsAgregarProductoOpcional2, setFieldsAgregarProductoOpcional2] = useState([]);
  const totalPages = Math.ceil(totalCount / pageSize);

  // =====================================================
  // FORM CONFIG (🔥 CORREGIDO)
  // =====================================================
  const fieldsAgregarProducto = [
    {
      name: "producto_id",
      label: "Producto",
      required: true,
      noLabel: true, // ⬅️ el Form NO renderiza label
      defaultValue: objetoEditando?.id || "",
      customRender: ({ value, onChange }) => (
        <SelectSingleAtributo
          label="Producto" // ⬅️ el label se renderiza acá
          atributos={productos}
          value={value}
          onChange={onChange}
        />
      ),
    },
    {
      name: "descripcion",
      label: "Descripción (opcional)",
      type: "text",
      defaultValue: objetoEditando?.descripcion || "",
      required: false,
    },
    {
      name: "cantidad",
      label: "Cantidad",
      type: "number",
      defaultValue: objetoEditando?.cantidad || "",
      required: true,
    },
    {
      name: "preciounitario",
      label: "Precio unitario",
      type: "number",
      required: true,
      defaultValue: objetoEditando?.preciounitario || "",
    },
  ];

  const [productoForm, setProductoForm] = useState(null);
  const [fieldsAgregarProducto2, setFieldsAgregarProducto2] = useState([]);
  const [fieldsAgregarProductoOpcionalesStep, setFieldsAgregarProductoOpcionalesStep] = useState(
    []
  );
  const [opcionalesDisponibles, setOpcionalesDisponibles] = useState([]);
  const [atributosOpcionales, setAtributosOpcionales] = useState({}); // { [id_opcional]: [atributos] }

  const [data, setData] = useState(null);
  const [dataOpcional, setDataOpcional] = useState(null);

  const [initialFormValues, setInitialFormValues] = useState({});

  async function añadirOpcionalForm(producto) {
    const { data: resp } = await supabase.rpc("obtener_elementos", {
      p_id: producto.id,
    });

    setDataOpcional(resp);
    setProductoForm(producto);

    setFieldsAgregarProductoOpcional([
      {
        name: "elemento_id",
        label: "Opcional",
        required: true,
        noLabel: true, // ⬅️ el Form NO renderiza label
        customRender: ({ value, onChange }) => (
          <SelectSingleAtributo
            label="Opcional" // ⬅️ el label se renderiza acá
            atributos={resp.map((el) => ({ id: el.id, nombre: el.nombre }))}
            value={value}
            onChange={onChange}
          />
        ),
      },
    ]);
  }

  async function openEditarOpcional(producto, elemento) {
    const { data: resp } = await supabase.rpc("obtener_elementos", {
      p_id: producto.id,
    });

    console.log("openEditarOpcional: producto", producto);
    console.log("openEditarOpcional: elemento", elemento);
    console.log("openEditarOpcional: elementos disponibles", resp);

    setSinOpcionalesParaProducto(false);
    setDataOpcional(resp);
    setProductoForm({
      ...producto,
      ...elemento,
      old_elemento_id: elemento.id,
      modoEdicion: true,
    });

    setFieldsAgregarProductoOpcional([
      {
        name: "elemento_id",
        label: "Opcional",
        required: true,
        noLabel: true, // ⬅️ el Form NO renderiza label
        defaultValue: elemento?.id || "",
        customRender: ({ value, onChange }) => (
          <SelectSingleAtributo
            label="Opcional" // ⬅️ el label se renderiza acá
            atributos={resp.map((el) => ({ id: el.id, nombre: el.nombre }))}
            value={value}
            onChange={onChange}
          />
        ),
      },
    ]);
  }

  async function openAgregarOpcional2(payload) {
    setProductoForm({ ...productoForm, modoEdicion: modoEdicion });
    if (dataOpcional.filter((d) => d.id == payload.elemento_id)[0].esBooleano) {
      setProductoForm({ ...productoForm, ...payload, esBooleanoRoute: true });
      return;
    }

    const { data: resp } = await supabase.rpc("obtener_propiedades_de_elemento", {
      e_id: payload.elemento_id,
    });

    if (!resp || resp.length == 0) {
      setProductoForm({ ...productoForm, ...payload, esBooleanoRoute: true });
      return;
    }

    const propiedadesExistentes = productoForm?.modoEdicion
      ? (
          await supabase
            .from("pedidosxpropiedades")
            .select("id_propiedad, valor")
            .eq("id_pedidoxproducto", productoForm.pxp_id)
            .eq("id_elemento", productoForm.old_elemento_id || payload.elemento_id)
        ).data || []
      : [];

    const valoresExistentesPorId = new Map(
      propiedadesExistentes.map((item) => [String(item.id_propiedad), item.valor])
    );

    console.log("openAgregarOpcional2: modoEdicion", modoEdicion);
    console.log("openAgregarOpcional2: productoForm", productoForm);
    console.log("openAgregarOpcional2: payload", payload);
    console.log("openAgregarOpcional2: propiedades del elemento", resp);
    console.log(
      "openAgregarOpcional2: valores existentes para este opcional",
      Object.fromEntries(valoresExistentesPorId)
    );

    setProductoForm({ ...productoForm, ...payload });

    setFieldsAgregarProductoOpcional2(
      resp
        .filter((p) => p.id !== "precio" && p.nombre?.toLowerCase() !== "precio")
        .map((propiedad) => ({
          name: propiedad.id,
          required: true,
          noLabel: !propiedad.valores_posibles.includes("Personalizado"),
          label: propiedad.nombre,
          defaultValue: valoresExistentesPorId.get(String(propiedad.id)) ?? propiedad.valor ?? "",
          customRender: propiedad.valores_posibles.includes("Personalizado")
            ? null
            : ({ value, onChange }) => (
                <SelectSingleAtributo
                  label={propiedad.nombre}
                  atributos={propiedad.valores_posibles.map((n) => ({ nombre: n, id: n }))}
                  value={value}
                  onChange={onChange}
                />
              ),
        }))
    );
  }

  useEffect(() => {
    if (productoForm && productoForm.esBooleanoRoute) handleAgregarOpcional({}, true);
  }, [productoForm]);

  async function verificarOpcionalSinProps() {
    return (
      (
        await supabase
          .from("elementosxpropiedades")
          .select("*")
          .eq("id_elemento", productoForm.elemento_id || -1)
      ).data == []
    );
  }

  useEffect(() => {
    if (!productoForm) return;
    async function a() {
      // Si el opcional NO tiene propiedades posibles el form se bugea, con esto lo evitamos
      if (await verificarOpcionalSinProps()) {
        handleAgregarOpcional({}, true);
        return;
      }

      if (
        fieldsAgregarProductoOpcional2.length == 0 ||
        !productoForm ||
        !("elemento_id" in productoForm)
      )
        return;
      setFormAbierto("opc_prop");
    }

    a();
  }, [fieldsAgregarProductoOpcional2, productoForm, modoEdicion, objetoEditando]);

  async function handleAgregarOpcional(propiedades, esBooleano = false) {
    if (productoForm.modoEdicion) {
      await supabase
        .from("pedidosxelementos")
        .update({
          id_elemento: productoForm.elemento_id || productoForm.old_elemento_id,
        })
        .eq("id_elemento", productoForm.old_elemento_id)
        .eq("id_pedidoxproducto", productoForm.pxp_id);

      if (propiedades)
        await supabase
          .from("pedidosxpropiedades")
          .delete()
          .eq("id_elemento", productoForm.old_elemento_id)
          .eq("id_pedidoxproducto", productoForm.pxp_id);
    } else {
      await supabase.from("pedidosxelementos").insert({
        id_elemento: productoForm.elemento_id,
        id_pedidoxproducto: productoForm.pxp_id,
      });
    }

    if (!esBooleano) {
      for (const id_propiedad of Object.keys(propiedades)) {
        await supabase.from("pedidosxpropiedades").insert({
          id_elemento: productoForm.elemento_id,
          id_pedidoxproducto: productoForm.pxp_id,
          id_propiedad: id_propiedad,
          valor: propiedades[id_propiedad],
        });
      }
    }

    await refrescar(page);
    setFormAbierto(null);
    setProductoForm(null);
    setFieldsAgregarProductoOpcional([]);
    setDataOpcional(null);
    setSinOpcionalesParaProducto(false);
  }

  useEffect(() => {
    if (fieldsAgregarProductoOpcional.length == 0 || !dataOpcional || !productoForm) return;
    setFormAbierto("opc");
  }, [fieldsAgregarProductoOpcional, dataOpcional, productoForm]);

  async function openEditarProducto2(payload) {
    setFormAbierto(null);

    const { data: resp } = await supabase
      .from("pedidosxpropiedades")
      .select("*")
      .eq("id_pedidoxproducto", objetoEditando.pxp_id);

    const props = await traerPropiedadesDeProducto(payload.producto_id);
    const propsValidas = (props || []).filter(
      (el) => (el.id ?? el.id_propiedad ?? el.prop_id) !== null
    );

    setData(
      propsValidas.map((el) => {
        const propId = el.id ?? el.id_propiedad ?? el.prop_id;
        const match = resp.find((a) => Number(a.id_propiedad) === Number(propId));

        return {
          ...el,
          id: propId,
          id_propiedad: propId,
          valor: match?.valor ?? "",
          valores_posibles: Array.isArray(el.valores_posibles)
            ? el.valores_posibles
            : Array.isArray(el.valores)
              ? el.valores
              : [],
        };
      })
    );

    setProductoForm(payload);

    // Verificar si hay propiedades para este producto
    const propiedadesData = await traerPropiedadesDeProducto(payload.producto_id);
    const hasPropiedades = Array.isArray(propiedadesData) && propiedadesData.length > 0;

    if (!hasPropiedades) {
      // Si no hay propiedades, saltar directamente al guardado
      await handleEditarProducto({}, payload);
      return;
    }

    // Si hay propiedades, preparar el form (el useEffect abrirá "prod_prop")
  }

  async function openAgregarProducto2(payload) {
    setFormAbierto(null);

    const atributosData = await traerPropiedadesDeProducto(payload.producto_id);
    const opcionalesProd = await traerOpcionalesDeProducto(payload.producto_id);

    const hasAtributos = Array.isArray(atributosData) && atributosData.length > 0;
    const hasOpcionales = Array.isArray(opcionalesProd) && opcionalesProd.length > 0;

    console.log("atributos: " + (hasAtributos ? "lol" : "null"));
    console.log("opcionales: " + (hasOpcionales ? "lol" : "null"));

    const atributosNormalizados = (atributosData || []).map((propiedad) => {
      const propId = propiedad.id ?? propiedad.id_propiedad ?? propiedad.prop_id;
      const propNombre = propiedad.nombre ?? propiedad.prop_nombre ?? propiedad.propiedad_nombre;
      const valoresPosibles = Array.isArray(propiedad.valores_posibles)
        ? propiedad.valores_posibles
        : Array.isArray(propiedad.valores)
          ? propiedad.valores
          : [];

      return {
        ...propiedad,
        id: propId,
        id_propiedad: propId,
        nombre: propNombre,
        prop_nombre: propNombre,
        valores_posibles: valoresPosibles,
        valor: propiedad.valor ?? "",
      };
    });

    setData(atributosNormalizados);
    setProductoForm(payload);
    setOpcionalesDisponibles(opcionalesProd);
    setSinOpcionalesParaProducto(!hasOpcionales);

    if (!hasAtributos && !hasOpcionales) {
      try {
        const productoIdNum = parseInt(payload.producto_id, 10) || 0;
        const cantidadNum = parseInt(payload.cantidad, 10) || 0;
        const precioNum = parseFloat(payload.preciounitario) || 0;
        const pxp = await agregarProductoAlPresupuesto(
          Number(id),
          productoIdNum,
          cantidadNum,
          precioNum,
          {},
          []
        );
        setProductoForm((prev) => ({
          ...prev,
          pxp_id: pxp?.pedidoXProductoId || pxp?.pedidoXProductoId || null,
        }));

        await refrescar(page);
        setFormAbierto(null);
        setProductoForm(null);
      } catch (err) {
        console.error("Error al guardar producto sin atributos ni opcionales:", err);
      }
      return;
    }

    if (!hasAtributos && hasOpcionales) {
      try {
        const productoIdNum = parseInt(payload.producto_id, 10) || 0;
        const cantidadNum = parseInt(payload.cantidad, 10) || 0;
        const precioNum = parseFloat(payload.preciounitario) || 0;

        const pxp = await agregarProductoAlPresupuesto(
          Number(id),
          productoIdNum,
          cantidadNum,
          precioNum,
          {},
          []
        );

        // 🔥 AGREGAR ESTO
        await listarDB(page, null, null, "listar_productos_por_pedido", {
          type: "array_with_total_count",
          extraParams: { p_pedido_id: Number(id) },
        });

        setProductoForm((prev) => ({
          ...prev,
          pxp_id: pxp?.pedidoXProductoId || null,
        }));

        setFormAbierto("prod_opcionales");
      } catch (err) {
        console.error(err);
      }

      return;
    }
    // Si hay atributos, abrimos el paso de propiedades; el efecto de datos abrirá el form.
  }

  useEffect(() => {
    if (!data) return;

    setFieldsAgregarProducto2(
      data.map((propiedad) => {
        const propId = propiedad.id ?? propiedad.id_propiedad ?? propiedad.prop_id;
        const valoresPosibles = Array.isArray(propiedad.valores_posibles)
          ? propiedad.valores_posibles
          : [];
        const esPersonalizado = valoresPosibles.includes("Personalizado");

        return {
          name: propId,
          required: true,
          noLabel: !esPersonalizado,
          label: propiedad.nombre || propiedad.prop_nombre || "Atributo",
          defaultValue: propiedad.valor || "",
          customRender:
            esPersonalizado && valoresPosibles.length === 1
              ? null
              : ({ value, onChange }) => (
                  <SelectSingleAtributo
                    label={propiedad.nombre || propiedad.prop_nombre || "Atributo"}
                    atributos={valoresPosibles
                      .filter((n) => n !== "Personalizado")
                      .map((n) => ({ nombre: n, id: n }))}
                    value={value}
                    onChange={onChange}
                    custom={esPersonalizado}
                  />
                ),
        };
      })
    );
  }, [data]);

  // Cuando se termina el paso de atributos, abrir el paso de opcionales si hay
  useEffect(() => {
    if (
      data &&
      data.length > 0 &&
      fieldsAgregarProducto2.length === data.length &&
      formAbierto != "prod_prop"
    ) {
      console.log("atributos en form: " + (data.length > 0 ? "lol" : "null"));
      setFormAbierto("prod_prop");
    }
  }, [fieldsAgregarProducto2]);

  // Cuando se cierra el paso de atributos, preparar el paso de opcionales
  const obtenerAtributosDeOpcional = async (opcionalId) => {
    if (typeof traerElementosConPropiedades === "function") {
      const props = await traerElementosConPropiedades(opcionalId);
      if (Array.isArray(props)) {
        return props.map((p) => ({
          id: p.id_propiedad ?? p.id ?? p.id_propiedad,
          nombre: p.nombre ?? p.propiedad_nombre ?? "",
          valores_posibles: p.valores_posibles ?? p.valores ?? [],
        }));
      }
    }

    const { data: props } = await supabase
      .from("elementosxpropiedades")
      .select("id_propiedad, propiedades:propiedades(nombre, valores_posibles)")
      .eq("id_elemento", opcionalId);

    return (props || []).map((p) => ({
      id: p.id_propiedad,
      nombre: p.propiedades?.nombre,
      valores_posibles: p.propiedades?.valores_posibles || [],
    }));
  };

  const armarCamposOpcionales = (opcionales) =>
    (opcionales || []).map((opc) => ({
      name: `opc_${opc.id}_enabled`,
      label: `Añadir ${opc.nombre}`,
      type: "checkbox",
      defaultValue: false,
    }));

  useEffect(() => {
    // Cuando se abre el paso de opcionales, obtener atributos de cada opcional
    async function fetchAtributos() {
      if (
        (formAbierto === "prod_prop" || formAbierto === "prod_opcionales") &&
        opcionalesDisponibles
      ) {
        const atributosObj = {};

        for (const opc of opcionalesDisponibles) {
          atributosObj[opc.id] = await obtenerAtributosDeOpcional(opc.id);
        }

        setAtributosOpcionales(atributosObj);
        setFieldsAgregarProductoOpcionalesStep(armarCamposOpcionales(opcionalesDisponibles));
      }
    }

    fetchAtributos();
  }, [formAbierto, opcionalesDisponibles]);

  // Ya no hay paso adicional de inputs: el formulario único de"prod_opcionales" cubre precio y atributos

  // Nuevo paso: guardar producto y luego los opcionales seleccionados
  const handleAgregarProducto = async (propiedades) => {
    const { producto_id, cantidad, preciounitario, descripcion } = productoForm;
    const productoIdNum = parseInt(producto_id, 10) || 0;
    const cantidadNum = parseInt(cantidad, 10) || 0;
    const precioNum =
      typeof preciounitario === "string" ? parseFloat(preciounitario) || 0 : preciounitario || 0;
    // Guardar producto principal
    const pxp = await agregarProductoAlPresupuesto(
      Number(id),
      productoIdNum,
      cantidadNum,
      descripcion,
      precioNum,
      propiedades,
      []
    );
    const hasOpcionales = opcionalesDisponibles?.length > 0;

    console.log("opcionales en guardado: " + (hasOpcionales ? "lol" : "null"));

    setProductoForm((prev) => ({ ...prev, pxp_id: pxp?.pedidoXProductoId ?? pxp?.pxp_id ?? null }));

    if (hasOpcionales) {
      setSinOpcionalesParaProducto(false);
      setFormAbierto("prod_opcionales");
    } else {
      setSinOpcionalesParaProducto(false);
      await refrescar(page);
      setFormAbierto(null);
      setProductoForm(null);
    }
  };

  const handleAgregarOpcionalesStep = async (formOpc) => {
    const pxp_id = productoForm?.pxp_id;
    if (!pxp_id) {
      console.warn("[VerPresupuesto] No se encontró pxp_id al guardar opcionales");
      return;
    }

    const { data: actuales } = await supabase
      .from("pedidosxelementos")
      .select("id_elemento")
      .eq("id_pedidoxproducto", pxp_id);

    const actualesIds = (actuales || []).map((a) => a.id_elemento);

    const seleccionados = opcionalesDisponibles.filter((opc) => formOpc[`opc_${opc.id}_enabled`]);

    for (const opc of seleccionados) {
      if (!actualesIds.includes(opc.id)) {
        await supabase.from("pedidosxelementos").insert({
          id_elemento: opc.id,
          id_pedidoxproducto: pxp_id,
        });
      }

      await supabase
        .from("pedidosxpropiedades")
        .delete()
        .eq("id_elemento", opc.id)
        .eq("id_pedidoxproducto", pxp_id);

      if (atributosOpcionales[opc.id]) {
        for (const attr of atributosOpcionales[opc.id]) {
          const valor = formOpc[`opc_${opc.id}_attr_${attr.id}`];
          if (valor !== undefined && valor !== "") {
            try {
              const insertData = {
                id_elemento: opc.id,
                id_pedidoxproducto: pxp_id,
                id_propiedad: attr.id,
                valor: valor,
              };
              console.log("Insertando propiedad:", insertData);
              await supabase.from("pedidosxpropiedades").insert(insertData);
            } catch (err) {
              console.error("Error insertando propiedad:", err, {
                id_elemento: opc.id,
                id_pedidoxproducto: pxp_id,
                id_propiedad: attr.id,
                valor: valor,
              });
            }
          }
        }
      }
    }

    const seleccionadosIds = seleccionados.map((o) => o.id);
    for (const actual of actuales || []) {
      if (!seleccionadosIds.includes(actual.id_elemento)) {
        await supabase.rpc("eliminar_opcional_de_presupuesto", {
          pxp_id,
          e_id: actual.id_elemento,
        });
      }
    }

    await refrescar(page);
    setFormAbierto(null);
    setFieldsAgregarProductoOpcionalesStep([]);
    setOpcionalesDisponibles([]);
    setAtributosOpcionales({});
  };

  const handleEditarProducto = async (propiedades, overrideProducto = null) => {
    const base = overrideProducto || productoForm;

    if (!base) {
      console.error("productoForm es null");
      return;
    }

    const { cantidad, preciounitario, descripcion } = base;

    await editarProductoEnPresupuesto(
      Number(objetoEditando.pxp_id),
      Number(cantidad),
      Number(preciounitario),
      propiedades,
      descripcion
    );
    await refrescar(page);
    setFormAbierto(null);
    setProductoForm(null);
    setObjetoEditando(null);
    setModoEdicion(false);
    setFieldsAgregarProducto2([]);
    setData(null);
    setErrorFormAbierto(false);
  };

  const handleEliminarProducto = async (p) => {
    await supabase.rpc("eliminar_pxp", {
      pxp_id: p.pxp_id,
    });

    await refrescar(page);
  };

  const handleEliminarOpcional = async (o) => {
    await supabase.rpc("eliminar_opcional_de_presupuesto", {
      pxp_id: o.pxp_id,
      e_id: o.id,
    });

    await refrescar(page);
  };

  const organizarListaElementosPorIDs = (l) =>
    l.reduce((acc, { id, ...obj }) => {
      acc[id] ??= [];
      acc[id].push({ id, ...obj });
      return acc;
    }, {});

  const organizarListaPorIDs = (l) =>
    l.reduce((acc, { pxp_id, elementos, ...obj }) => {
      acc[pxp_id] ??= [];
      acc[pxp_id].push({ ...obj, pxp_id });
      return acc;
    }, {});

  function listaDePropiedades(producto) {
    console.log("listaDePropiedades recibe:", producto);

    if (!Array.isArray(producto)) {
      console.log("PRODUCTO INVALIDO:", producto);
      return "";
    }

    const lineas = [];
    const vistos = new Set();

    for (const p of producto) {
      if (!p.prop_nombre || !p.valor) continue;

      const clave = `${p.prop_nombre}-${p.valor}`;

      if (vistos.has(clave)) continue;

      vistos.add(clave);
      lineas.push(`${p.prop_nombre}: ${p.valor}`);
    }

    return lineas.join(", ");
  }

  const formatearPrecio = (valor) => {
    if (valor === undefined || valor === null || valor === "") return "-";
    return `$${Number(valor).toFixed(2)}`;
  };

  const obtenerOpcionalesDeLista = (l) => {
    for (const pxp_id of Object.keys(l)) {
      l[pxp_id].elementos = organizarListaElementosPorIDs(
        opcionales.filter((o) => o.pxp_id == pxp_id)
      );
    }

    return l;
  };

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div className="clientes-page">
      <Sidebar />

      <main className="app-main">
        <Header title={`Presupuesto Nº ${presupuesto?.id ?? ""}`} />
        <div className="color-line-productos"></div>

        <section className="clientes-section">
          <div className="clientes-container">
            {/* ================= RESUMEN ================= */}
            <div className="presupuesto-resumen">
              <div className="resumen-col">
                <span className="resumen-label">Cliente</span>
                <span className="resumen-value">{presupuesto?.clientes?.nombre || "—"}</span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Fecha</span>
                <span className="resumen-value">
                  {presupuesto?.fecha
                    ? new Date(presupuesto.fecha).toLocaleDateString("es-AR")
                    : "—"}
                </span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Productos</span>
                <span className="resumen-value">{resumen.cantidad}</span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Total sin IVA</span>
                <span className="resumen-value">
                  ${resumen.subtotal.toFixed(2).toLocaleString("es-AR")}
                </span>
              </div>

              <div className="resumen-col total">
                <span className="resumen-label">Total con IVA (21%)</span>
                <span className="resumen-value">
                  ${resumen.total.toFixed(2).toLocaleString("es-AR")}
                </span>
              </div>
            </div>

            {/* ================= ACCIONES ================= */}
            <div className="clientes-header">
              <div className="clientes-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    (setFormAbierto("prod"), setModoEdicion(false));
                  }}
                >
                  <FaPlus style={{ marginRight: "8px" }} />
                  Añadir producto
                </button>
                <button onClick={handleExportarPDFCliente}>Exportar PDF cliente</button>
              </div>
            </div>

            {/* ================= TABLA ================= */}
            <div className="tabla-estatica tabla-presupuesto">
              {isLoading ? (
                <p>Cargando productos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Tipo</th>
                      <th>Nombre</th>
                      <th>Precio</th>
                      <th>Cantidad</th>
                      <th>Subtotal</th>
                      <th>Propiedades</th>
                      <th className="col-añadir">Opcionales</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productosPagina.map((p, i) => {
                      return (
                        <Fragment key={i}>
                          <tr>
                            <td>{p.codigo}</td>
                            <td>{p.tipo_nombre}</td>
                            <td>{p.nombre}</td>
                            <td>${Number(p.preciounitario).toFixed(2)}</td>
                            <td>{p.cantidad}</td>
                            <td>${Number(p.subtotal).toFixed(2)}</td>
                            <td>{listaDePropiedades(listaOrganizada[p.pxp_id]?.propiedades)}</td>
                            <td className="col-verMas">
                              <FaPlus
                                size={18}
                                style={{ cursor: "pointer" }}
                                onClick={async () => {
                                  setProductoForm({ ...p, pxp_id: p.pxp_id });

                                  const { data: prodWithOpc } = await supabase
                                    .from("productos")
                                    .select(
                                      `id_tipo, tiposproducto:tiposproducto ( tiposproductoxelementos (elementos (id,nombre,precio)) )`
                                    )
                                    .eq("id", p.producto_id)
                                    .single();

                                  let opcionalesProd = (
                                    prodWithOpc?.tiposproducto?.tiposproductoxelementos?.map(
                                      (rel) => rel.elementos
                                    ) || []
                                  ).filter(Boolean);

                                  if (!opcionalesProd || opcionalesProd.length === 0) {
                                    return;
                                  }

                                  setSinOpcionalesParaProducto(false);
                                  setOpcionalesDisponibles(opcionalesProd || []);

                                  const atributosObj = {};
                                  for (const opc of opcionalesProd || []) {
                                    atributosObj[opc.id] = await obtenerAtributosDeOpcional(opc.id);
                                  }
                                  setAtributosOpcionales(atributosObj);

                                  const { data: opcIncluidos } = await supabase
                                    .from("pedidosxelementos")
                                    .select("id_elemento")
                                    .eq("id_pedidoxproducto", p.pxp_id);

                                  const { data: propsIncluidos } = await supabase
                                    .from("pedidosxpropiedades")
                                    .select("id_elemento, id_propiedad, valor")
                                    .eq("id_pedidoxproducto", p.pxp_id)
                                    .not("id_elemento", "is", null);

                                  const initial = {};
                                  const presentes = new Set(
                                    (opcIncluidos || []).map((o) => o.id_elemento)
                                  );

                                  for (const opc of opcionalesProd || []) {
                                    initial[`opc_${opc.id}_enabled`] = presentes.has(opc.id);

                                    for (const attr of atributosObj[opc.id] || []) {
                                      const val = propsIncluidos?.find(
                                        (pr) =>
                                          pr.id_elemento === opc.id && pr.id_propiedad === attr.id
                                      );
                                      initial[`opc_${opc.id}_attr_${attr.id}`] = val
                                        ? val.valor
                                        : "";
                                    }
                                  }

                                  setFieldsAgregarProductoOpcionalesStep(
                                    (opcionalesProd || []).map((opc) => ({
                                      name: `opc_${opc.id}_enabled`,
                                      label: mostrarTodos
                                        ? `Añadir ${opc.nombre} (opcional global)`
                                        : `Añadir ${opc.nombre}`,
                                      type: "checkbox",
                                      defaultValue: initial[`opc_${opc.id}_enabled`],
                                    }))
                                  );

                                  setInitialFormValues(initial);
                                  setFormAbierto("prod_opcionales");
                                }}
                              />
                            </td>
                            <td className="col-editar">
                              <FaEdit
                                size={18}
                                color={iconColor}
                                onClick={() => {
                                  editarObjetoDB(p);
                                  setFormAbierto("prod");
                                }}
                              />
                            </td>
                            <td className="col-eliminar">
                              <FaTrashAlt
                                size={18}
                                color="#b91c1c"
                                onClick={() => handleEliminarProducto(p)}
                              />
                            </td>
                          </tr>
                          {Object.keys(listaOrganizada[p.pxp_id]?.elementos || {}).map(
                            (e_id, i) => {
                              let o = listaOrganizada[p.pxp_id].elementos[e_id][0];

                              return (
                                <tr key={i}>
                                  <td>╚</td>
                                  <td>Producto opcional</td>
                                  <td>{o.nombre}</td>
                                  <td>{formatearPrecio(o.precio ?? o.preciounitario)}</td>
                                  <td>1</td>
                                  <td>{formatearPrecio(o.precio ?? o.preciounitario)}</td>
                                  <td>
                                    {listaDePropiedades(listaOrganizada[p.pxp_id].elementos[e_id])}
                                  </td>
                                  <td className="col-editar">
                                    <FaEdit
                                      size={18}
                                      color={iconColor}
                                      onClick={() => {
                                        editarObjetoDB(p);
                                        openEditarOpcional(p, o);
                                      }}
                                    />
                                  </td>
                                  <td className="col-eliminar">
                                    <FaTrashAlt
                                      size={18}
                                      color="#b91c1c"
                                      onClick={async () => await handleEliminarOpcional(o)}
                                    />
                                  </td>
                                  <td></td>
                                </tr>
                              );
                            }
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* ================= FORM ================= */}
      <Form
        isOpen={formAbierto == "prod"}
        onClose={() => {
          setObjetoEditando(null);
          setFormAbierto(null);
          setErrorFormAbierto(false);
          setProductoForm({ ...productoForm, modoEdicion: modoEdicion });
          setModoEdicion(false);
        }}
        optional={modoEdicion}
        title={modoEdicion ? "Editar producto en presupuesto" : "Agregar producto al presupuesto"}
        fields={fieldsAgregarProducto}
        onSubmit={modoEdicion ? openEditarProducto2 : openAgregarProducto2}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        botonTexto="Siguiente"
      />

      {/* ================= FORM: ATRIBUTOS ================= */}
      <Form
        isOpen={formAbierto == "prod_prop"}
        onClose={() => {
          setFormAbierto(null);
          setProductoForm(null);
          setObjetoEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
          setFieldsAgregarProducto2([]);
          setData(null);
        }}
        final={!opcionalesDisponibles}
        optional={modoEdicion}
        title={modoEdicion ? "Editar producto en presupuesto" : "Agregar producto al presupuesto"}
        fields={fieldsAgregarProducto2}
        onSubmit={modoEdicion ? handleEditarProducto : handleAgregarProducto}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        botonTexto={opcionalesDisponibles ? "Siguiente" : "Guardar"}
      />

      <Form
        isOpen={formAbierto == "prod_opcionales" && opcionalesDisponibles.length > 0}
        onClose={() => {
          setFormAbierto(null);
          setProductoForm(null);
          setObjetoEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
          setFieldsAgregarProductoOpcionalesStep([]);
          setOpcionalesDisponibles([]);
          setAtributosOpcionales({});
          setInitialFormValues({});
          setSinOpcionalesParaProducto(false);
        }}
        final={true}
        optional={true}
        title={
          sinOpcionalesParaProducto
            ? "Sin opcionales disponibles"
            : "Seleccionar opcionales para el producto"
        }
        fields={fieldsAgregarProductoOpcionalesStep}
        onSubmit={handleAgregarOpcionalesStep}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        botonTexto={sinOpcionalesParaProducto ? "Cerrar" : "Guardar"}
        extraRender={({ formValues, handleChange }) => (
          <div style={{ paddingBottom: 4 }}>
            {sinOpcionalesParaProducto ? (
              <div
                style={{
                  padding: 16,
                  border: "1px solid #ddd",
                  borderRadius: 8,
                  background: "#fafafa",
                }}
              >
                <p>Este producto no tiene opcionales disponibles actualmente.</p>
              </div>
            ) : (
              (opcionalesDisponibles || []).map((opc) => {
                const checked = !!formValues[`opc_${opc.id}_enabled`];
                return (
                  <div
                    key={opc.id}
                    style={{
                      margin: "6px 0",
                      padding: "8px",
                      border: "1px solid #e5e7eb",
                      borderRadius: 6,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <strong style={{ fontSize: 14 }}>{opc.nombre}</strong>
                      <span style={{ fontSize: 12, color: checked ? "#047857" : "#6b7280" }}>
                        {checked ? "Seleccionado" : "No seleccionado"}
                      </span>
                    </div>

                    {checked && (
                      <div style={{ marginTop: 6 }}>
                        {Array.isArray(atributosOpcionales[opc.id]) &&
                          atributosOpcionales[opc.id].length > 0 && (
                            <div style={{ marginTop: 8 }}>
                              {atributosOpcionales[opc.id].map((attr) => {
                                const personalizado =
                                  attr.valores_posibles.includes("Personalizado");
                                return (
                                  <div
                                    key={attr.id}
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 6,
                                      marginBottom: 4,
                                    }}
                                  >
                                    <label style={{ minWidth: 90 }}>{attr.nombre}:</label>
                                    {personalizado ? (
                                      <input
                                        type="number"
                                        value={formValues[`opc_${opc.id}_attr_${attr.id}`] ?? ""}
                                        onChange={(e) =>
                                          handleChange(
                                            `opc_${opc.id}_attr_${attr.id}`,
                                            e.target.value
                                          )
                                        }
                                        min="0"
                                        style={{
                                          flex: 1,
                                          padding: 6,
                                          borderRadius: 4,
                                          border: "1px solid #cbd5e1",
                                        }}
                                      />
                                    ) : (
                                      <select
                                        value={formValues[`opc_${opc.id}_attr_${attr.id}`] ?? ""}
                                        onChange={(e) =>
                                          handleChange(
                                            `opc_${opc.id}_attr_${attr.id}`,
                                            e.target.value
                                          )
                                        }
                                        style={{
                                          flex: 1,
                                          padding: 6,
                                          borderRadius: 4,
                                          border: "1px solid #cbd5e1",
                                        }}
                                      >
                                        <option value="">Seleccionar</option>
                                        {attr.valores_posibles.map((val) => (
                                          <option key={val} value={val}>
                                            {val}
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      />

      {/* ================= FORM ================= */}
      <Form
        isOpen={formAbierto == "opc"}
        optional={modoEdicion}
        onClose={() => {
          setObjetoEditando(null);
          setFormAbierto(null);
          setErrorFormAbierto(false);
          setFieldsAgregarProductoOpcional([]);
          setDataOpcional(null);
          setProductoForm({ ...productoForm, modoEdicion: modoEdicion });
          setModoEdicion(false);
        }}
        title={modoEdicion ? "Editar producto opcional" : "Agregar producto opcional"}
        fields={fieldsAgregarProductoOpcional}
        onSubmit={openAgregarOpcional2}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        botonTexto="Siguiente"
      />

      {/* ================= FORM ================= */}
      <Form
        isOpen={formAbierto == "opc_prop"}
        onClose={() => {
          setObjetoEditando(null);
          setFormAbierto(null);
          setErrorFormAbierto(false);
          setModoEdicion(false);
          setFieldsAgregarProductoOpcional2([]);
        }}
        optional={modoEdicion}
        title={modoEdicion ? "Editar producto opcional" : "Agregar producto opcional"}
        fields={fieldsAgregarProductoOpcional2}
        onSubmit={handleAgregarOpcional}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        final={true}
        botonTexto="Siguiente"
      />

      {/* ================= MODAL: CONDICIONES ================= */}
      <CondicionesModal
        isOpen={modalCondicionesAbierto}
        onClose={() => setModalCondicionesAbierto(false)}
        onSubmit={handleModalCondicionesSubmit}
      />

      {/* ================= COMPONENTE PDF OCULTO ================= */}
      <div style={{ position: "absolute", left: "-9999px", top: "-9999px" }}>
        <PresupuestoPDFCliente
          presupuesto={presupuesto}
          productos={listaCompleta}
          opcionales={opcionales}
          condicionesPago={condicionesPDFActuales.condicionesPago}
          condicionesEntrega={condicionesPDFActuales.condicionesEntrega}
        />
      </div>
    </div>
  );
};

export default VerPresupuesto;
