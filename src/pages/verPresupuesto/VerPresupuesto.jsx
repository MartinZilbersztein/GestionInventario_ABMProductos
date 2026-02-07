import { useEffect, useMemo, useState } from "react";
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

const IVA = 0.21;

const VerPresupuesto = () => {
  const { id } = useParams();
  const pageSize = 10;
  const { iconColor } = useTheme();

  const tabla = "pedidoxproductos";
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
    editarObjetoDB,
    objetoEditando,
    setObjetoEditando,
    modoEdicion,
    setModoEdicion,
    eliminarListaDB,
    formAbierto,
    setFormAbierto
  } = useDB();
  
  // =====================================================
  // CARGA INICIAL
  // =====================================================
  useEffect(() => {
    if (!id) return;
    
    const cargarTodo = async () => {
      limpiarLista();

      const pres = await traerPresupuestoPorId(id);
      setPresupuesto(pres);

      await listarDB(1, null, null, "listar_productos_por_pedido", {
        type: "array_with_total_count",
        extraParams: { p_pedido_id: Number(id) },
      });

      const productosDisponibles = await traerDatosTabla("productos");
      setProductos(productosDisponibles);
    };

    cargarTodo();
  }, [id]);

  // =====================================================
  // RESUMEN
  // =====================================================
  const resumen = useMemo(() => {
    const cantidad = lista.length;

    const subtotal = lista.reduce((acc, p) => {
      const precioBase = Number(p.preciounitario ?? 0);
      return acc + precioBase;
    }, 0);

    const total = subtotal * (1 + IVA);
    return { cantidad, subtotal, total };
  }, [lista]);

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

  const handleAgregarProducto = async (payload) => {
    const { producto_id, cantidad, preciounitario } = payload;

    await agregarProductoAlPresupuesto(Number(id), Number(producto_id), Number(cantidad), Number(preciounitario), {}, []);

    await listarDB(1, null, null, "listar_productos_por_pedido", {
      type: "array_with_total_count",
      extraParams: { p_pedido_id: Number(id) },
    });
  };

  const handleEditarProducto = async (payload) => {
    eliminarListaDB(objetoEditando?.pxp_id || "", tabla, "listar_productos_por_pedido", {
      type: "array_with_total_count",
      extraParams: { p_pedido_id: Number(id) },
    });
    await handleAgregarProducto(payload);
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
                <span className="resumen-value">${resumen.subtotal.toLocaleString("es-AR")}</span>
              </div>

              <div className="resumen-col total">
                <span className="resumen-label">Total con IVA</span>
                <span className="resumen-value">${resumen.total.toLocaleString("es-AR")}</span>
              </div>
            </div>

            {/* ================= ACCIONES ================= */}
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => {setFormAbierto(true), setModoEdicion(false)}}>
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
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((p, i) => (
                      <tr key={i}>
                        <td>{p.codigo}</td>
                        <td>{p.tipo_nombre}</td>
                        <td>{p.nombre}</td>
                        <td>${Number(p.preciounitario).toFixed(2)}</td>
                        <td>{p.cantidad}</td>
                        <td>${Number(p.subtotal).toFixed(2)}</td>
                        <td className="col-editar">
                          <FaEdit size={18} color={iconColor} onClick={() => {editarObjetoDB(p)}} />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt size={18} color="#b91c1c" onClick={() => eliminarListaDB(p.pxp_id, tabla, "listar_productos_por_pedido", {
                            type: "array_with_total_count",
                            extraParams: { p_pedido_id: Number(id) },
                          })} />
                        </td>
                      </tr>
                    ))}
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
        isOpen={formAbierto}
        onClose={() => {
          setFormAbierto(false);
          setObjetoEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
        }}
        title={modoEdicion ? "Editar producto en presupuesto" : "Agregar producto al presupuesto"}
        fields={fieldsAgregarProducto}
        onSubmit={modoEdicion ? handleEditarProducto : handleAgregarProducto}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
      />
    </div>
  );
};

export default VerPresupuesto;
