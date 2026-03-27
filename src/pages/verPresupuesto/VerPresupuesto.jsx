import { Fragment, useEffect, useMemo, useState } from "react";
import "../clientes/Clientes.css";
import "./VerPresupuesto.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import Form from "../../components/common/Form";
import SelectSingleAtributo from "../../components/common/SelectSingleAtributo";
import { useDB } from "../../contexts/DBContext.jsx";
import { useParams } from "react-router-dom";
import { FaEdit, FaTrashAlt, FaPlus } from "react-icons/fa";
import { useTheme } from "../../contexts/ThemeContext";
import { supabase } from "../../database/supabase.js";

const IVA = 0.21;

const VerPresupuesto = () => {
  const { id } = useParams();
  const pageSize = 10;
  const { iconColor } = useTheme();

  const [presupuesto, setPresupuesto] = useState(null);
  const [errorFormAbierto, setErrorFormAbierto] = useState(false);
  const [textoErrorFormAbierto, setTextoErrorFormAbierto] = useState("");
  const [productos, setProductos] = useState([]);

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
  } = useDB();

  const [opcionales, setOpcionales] = useState([]);
  const [listaOrganizada, setListaOrganizada] = useState({});
  const [productosConOpcionales, setProductosConOpcionales] = useState([]);

  useEffect(() => {
    if(!lista) return;

    setListaOrganizada(obtenerOpcionalesDeLista(organizarListaPorIDs(lista)));
  }, [lista, opcionales]);

  // Solicitar otra vez los datos de la bd para actualizarlos en la tabla
  async function refrescar(){
    await listarDB(1, null, null, "listar_productos_por_pedido", {
      type: "array_with_total_count",
      extraParams: { p_pedido_id: Number(id) },
    });

    setOpcionales((await supabase.rpc("obtener_elementos_de_pedido", {
      p_id: id
    })).data);

    // productos_con_opcionales es una view
    const { data: productos_con_opcionales } = await supabase.from("productos_con_opcionales").select("*");

    setProductosConOpcionales(Array.from(new Set(productos_con_opcionales.map(el => el.id))));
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

      await refrescar();

      const productosDisponibles = await traerDatosTabla("productos");
      setProductos(productosDisponibles);
    };

    cargarTodo();
  }, [id]);

  // =====================================================
  // RESUMEN
  // =====================================================
  const resumen = useMemo(() => {
    const cantidad = new Set(lista.map(r => r.pxp_id)).size;

    let subtotal = [...new Map(lista.map(p => [p.pxp_id, p])).values(), ...opcionales].reduce((acc, p) => {
      const precioBase = Number(p.subtotal ?? p.preciounitario ?? 0);
      return acc + precioBase;
    }, 0);

    const total = subtotal * (1 + IVA);
    return { cantidad, subtotal, total };
  }, [lista, opcionales]);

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

  const [data, setData] = useState(null);
  const [dataOpcional, setDataOpcional] = useState(null);

  async function añadirOpcionalForm(producto){
    const { data: resp } = await supabase.rpc("obtener_elementos", {
      p_id: producto.id
    });

    setDataOpcional(resp);
    setProductoForm(producto);

    setFieldsAgregarProductoOpcional([
      {
        name: "elemento_id",
        label: "Opcional",
        required: true,
        noLabel: true, // ⬅️ el Form NO renderiza label
        // defaultValue: objetoEditando?.id || "",
        customRender: ({ value, onChange }) => (
          <SelectSingleAtributo
            label="Opcional" // ⬅️ el label se renderiza acá
            atributos={resp.map(el => ({ id: el.id, nombre: el.nombre }))}
            value={value}
            onChange={onChange}
          />
        ),
      },
      {
        name: "preciounitario",
        label: "Precio unitario",
        type: "number",
        required: true,
        // defaultValue: objetoEditando?.preciounitario || "",
      },
    ]);
  }

  async function openEditarOpcional(producto, elemento){
    const { data: resp } = await supabase.rpc("obtener_elementos", {
      p_id: producto.id
    });

    setDataOpcional(resp);
    setProductoForm({ ...producto, ...elemento, old_elemento_id: elemento.id });
    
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
            atributos={resp.map(el => ({ id: el.id, nombre: el.nombre }))}
            value={value}
            onChange={onChange}
          />
        ),
      },
      {
        name: "preciounitario",
        label: "Precio unitario",
        type: "number",
        required: true,
        defaultValue: elemento?.preciounitario || "",
      },
    ]);
  }

  async function openAgregarOpcional2(payload){
    setProductoForm({...productoForm, modoEdicion: modoEdicion});
    if(dataOpcional.filter(d => d.id == payload.elemento_id)[0].esBooleano){
      setProductoForm({...productoForm, ...payload, esBooleanoRoute: true});
      return;
    }
    
    const { data: resp } = await supabase.rpc("obtener_propiedades_de_elemento", {
      e_id: payload.elemento_id
    });
    
    if(!resp || resp.length == 0){
      setProductoForm({...productoForm, ...payload, esBooleanoRoute: true});
      return;
    }

    setProductoForm({...productoForm, ...payload});

    setFieldsAgregarProductoOpcional2(
      resp.map(propiedad => ({
          name: propiedad.id,
          required: true,
          noLabel: !propiedad.valores_posibles.includes("Personalizado"),
          label: propiedad.nombre,
          defaultValue: propiedad.valor || "",
          customRender: propiedad.valores_posibles.includes("Personalizado") ? null : ({ value, onChange }) => (
            <SelectSingleAtributo
              label={propiedad.nombre}
              atributos={propiedad.valores_posibles.map(n => ({nombre: n, id: n}))}
              value={value}
              onChange={onChange}
            />
          ),
        }))
    )
  }

  useEffect(() => {
    if(productoForm && productoForm.esBooleanoRoute) handleAgregarOpcional({}, true);
  }, [productoForm]);

  async function verificarOpcionalSinProps(){
    return (await supabase
    .from("elementosxpropiedades")
    .select("*")
    .eq("id_elemento", productoForm.elemento_id || -1))
    .data == [];
  }
  
  useEffect(() => {
    if(!productoForm) return;
    async function a(){
      // Si el opcional NO tiene propiedades posibles el form se bugea, con esto lo evitamos
      if(await verificarOpcionalSinProps()){
        handleAgregarOpcional({}, true);
        return;
      }
      
      if(fieldsAgregarProductoOpcional2.length == 0 || !productoForm || !("elemento_id" in productoForm)) return;
      setFormAbierto("opc_prop");
    }

    a();
  }, [fieldsAgregarProductoOpcional2, productoForm, modoEdicion, objetoEditando]);

  async function handleAgregarOpcional(propiedades, esBooleano=false){
    if(productoForm.modoEdicion){
      await supabase.from("pedidosxelementos").update({
        id_elemento: productoForm.elemento_id || productoForm.old_elemento_id,
        preciounitario: productoForm.preciounitario,
      })
      .eq("id_elemento", productoForm.old_elemento_id)
      .eq("id_pedidoxproducto", productoForm.pxp_id);

      if(propiedades)
        await supabase.from("pedidosxpropiedades")
        .delete()
        .eq("id_elemento", productoForm.old_elemento_id)
        .eq("id_pedidoxproducto", productoForm.pxp_id);
    } else {
      await supabase.from("pedidosxelementos").insert({
        id_elemento: productoForm.elemento_id,
        id_pedidoxproducto: productoForm.pxp_id,
        preciounitario: productoForm.preciounitario,
      });
    }

    if(!esBooleano){
      for(const id_propiedad of Object.keys(propiedades)){
        await supabase.from("pedidosxpropiedades").insert({
          id_elemento: productoForm.elemento_id,
          id_pedidoxproducto: productoForm.pxp_id,
          id_propiedad: id_propiedad,
          valor: propiedades[id_propiedad]
        });
      }
    }

    location.reload();
    await refrescar();
  }
  
  useEffect(() => {
    if(fieldsAgregarProductoOpcional.length == 0 || !dataOpcional || !productoForm) return;
    setFormAbierto("opc");
  }, [fieldsAgregarProductoOpcional, dataOpcional, productoForm]);

  async function openEditarProducto2(payload){
    setFormAbierto(null);

    const { data: resp } = await supabase.from("pedidosxpropiedades").select("*").eq("id_pedidoxproducto", objetoEditando.pxp_id);
    
    setData((await supabase.rpc("obtener_propiedades", {
      p_id: payload.producto_id
    })).data.map(el => ({
      ...el,
      valor: resp.filter(a => a.id_propiedad == el.id)[0].valor
    })));
    
    setProductoForm(payload);
  }

  async function openAgregarProducto2(payload){
    setFormAbierto(null);
    
    setData((await supabase.rpc("obtener_propiedades", {
      p_id: payload.producto_id
    })).data);
    
    setProductoForm(payload);
  }
  
  useEffect(() => {
    if(!data) return;
    
    setFieldsAgregarProducto2(
      data.map(propiedad => (
        {
          name: propiedad.id,
          required: true,
          noLabel: !propiedad.valores_posibles.includes("Personalizado"),
          label: propiedad.nombre,
          defaultValue: propiedad.valor || "",
          customRender: propiedad.valores_posibles.includes("Personalizado") && propiedad.valores_posibles.length == 1 ? null : ({ value, onChange }) => (
            <SelectSingleAtributo
            label={propiedad.nombre}
            atributos={propiedad.valores_posibles.filter(n => n != "Personalizado").map(n => ({nombre: n, id: n}))}
            value={value}
            onChange={onChange}
            custom={propiedad.valores_posibles.includes("Personalizado")}
            />
          ),
        }
      ))
    );
  }, [data]);

  useEffect(() => {
    if(data && fieldsAgregarProducto2.length === data.length && formAbierto != "prod_prop") setFormAbierto("prod_prop");
  }, [fieldsAgregarProducto2]);

  const handleAgregarProducto = async (propiedades) => {
    const { producto_id, cantidad, preciounitario } = productoForm;
    
    await agregarProductoAlPresupuesto(Number(id), Number(producto_id), Number(cantidad), Number(preciounitario), propiedades, []);
    await refrescar();
  };
  
  const handleEditarProducto = async (propiedades) => {
    const { cantidad, preciounitario } = productoForm;

    await editarProductoEnPresupuesto(Number(objetoEditando.pxp_id), Number(cantidad), Number(preciounitario), propiedades);
    await refrescar();
  };

  const handleEliminarProducto = async (p) => {
    await supabase.rpc("eliminar_pxp", {
      pxp_id: p.pxp_id
    });

    await refrescar();
  };

  const handleEliminarOpcional = async (o) => {
    await supabase.rpc("eliminar_opcional_de_presupuesto", {
      pxp_id: o.pxp_id,
      e_id: o.id
    });

    await refrescar();
  };

  const organizarListaElementosPorIDs = l =>
    l.reduce((acc, {id, ...obj}) => {
      acc[id] ??= [];
      acc[id].push({id, ...obj});
      return acc;
    }, {});

  const organizarListaPorIDs = l =>
    l.reduce((acc, {pxp_id, elementos, ...obj}) => {
      acc[pxp_id] ??= [];
      acc[pxp_id].push({...obj, pxp_id});
      return acc;
    }, {});

  function listaDePropiedades(producto){
    let str = "";

    for(const p of producto){
      if(!p.prop_nombre) continue; // El producto no tiene propiedades
      str += p.prop_nombre +  ": " + p.valor + "\n";
    }

    return str || "N/A";
  }
  
  const obtenerOpcionalesDeLista = l => {
    for(const pxp_id of Object.keys(l)){
      l[pxp_id].elementos = organizarListaElementosPorIDs(opcionales.filter(o => o.pxp_id == pxp_id));
    }

    return l;
  }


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
                <span className="resumen-value">${resumen.subtotal.toFixed(2).toLocaleString("es-AR")}</span>
              </div>

              <div className="resumen-col total">
                <span className="resumen-label">Total con IVA (21%)</span>
                <span className="resumen-value">${resumen.total.toFixed(2).toLocaleString("es-AR")}</span>
              </div>
            </div>

            {/* ================= ACCIONES ================= */}
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => {setFormAbierto("prod"), setModoEdicion(false)}}>
                  <FaPlus style={{ marginRight: "8px" }} />
                  Añadir producto
                </button>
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
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                      <th className="col-añadir">Opcional</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(listaOrganizada).map((id, i) => {
                      let p = listaOrganizada[id][0];

                      return <Fragment key={i}><tr>
                        <td>{p.codigo}</td>
                        <td>{p.tipo_nombre}</td>
                        <td>{p.nombre}</td>
                        <td>${Number(p.preciounitario).toFixed(2)}</td>
                        <td>{p.cantidad}</td>
                        <td>${Number(p.subtotal).toFixed(2)}</td>
                        <td>{listaDePropiedades(listaOrganizada[id])}</td>
                        <td className="col-editar">
                          <FaEdit size={18} color={iconColor} onClick={() => {editarObjetoDB(p); setFormAbierto("prod");}} />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt size={18} color="#b91c1c" onClick={() => handleEliminarProducto(p) } />
                        </td>
                        <td className="col-añadir col-editar"> {/* Le puse col-editar para que quede centrado */}
                          {productosConOpcionales.includes(p.id) && <FaPlus size={18} color="#63dc97" onClick={async() => await añadirOpcionalForm(p)} />}
                        </td>
                      </tr>
                      {
                        Object.keys(listaOrganizada[id].elementos).map((e_id, i) => {
                          let o = listaOrganizada[id].elementos[e_id][0];

                          return <tr key={i}>
                            <td>╚</td>
                            <td>Producto opcional</td>
                            <td>{o.nombre}</td>
                            <td>${Number(o.preciounitario).toFixed(2)}</td>
                            <td>1</td>
                            <td>${Number(o.preciounitario).toFixed(2)}</td>
                            <td>{listaDePropiedades(listaOrganizada[id].elementos[e_id])}</td>
                            <td className="col-editar">
                              <FaEdit size={18} color={iconColor} onClick={() => { editarObjetoDB(p); openEditarOpcional(p, o); }} />
                            </td>
                            <td className="col-eliminar">
                              <FaTrashAlt size={18} color="#b91c1c" onClick={async() => await handleEliminarOpcional(o) } />
                            </td>
                            <td></td>
                          </tr>
                        })
                      }
                      </Fragment>
                    })

                    }
                  </tbody>
                </table>
              )}
            </div>

            {/* ================= PAGINACIÓN ================= */}
            <div className="clientes-pagination">
              <button disabled={page === 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
                Anterior
              </button>

              <span>
                Página {page} de {totalPages || 1}
              </span>

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
              >
                Siguiente
              </button>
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
          setProductoForm({...productoForm, modoEdicion: modoEdicion});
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

      {/* ================= FORM ================= */}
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
        final={true}
        optional={modoEdicion}
        title={modoEdicion ? "Editar producto en presupuesto" : "Agregar producto al presupuesto"}
        fields={fieldsAgregarProducto2}
        onSubmit={modoEdicion ? handleEditarProducto : handleAgregarProducto}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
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
          setProductoForm({...productoForm, modoEdicion: modoEdicion});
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
        opcional={modoEdicion}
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
    </div>
  );
};

export default VerPresupuesto;
