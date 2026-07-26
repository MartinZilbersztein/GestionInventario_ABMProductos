import { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt, FaPlus } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext.jsx";
import SelectSingleAtributo from "../../components/common/SelectSingleAtributo.jsx";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";

const Presupuestos = () => {
  const pageSize = 10;
  const tabla = "pedidos";
  const { iconColor } = useTheme();

  const navigate = useNavigate();
  const [clientes, setClientes] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState({
    abierto: false,
    id: null,
    tabla: null,
    rpcName: null,
  });

  const [textoErrorFormAbierto, setTextoErrorFormAbierto] = useState("");

  const {
    lista,
    isLoading,
    page,
    setPage,
    totalCount,
    formAbierto,
    setFormAbierto,
    objetoEditando,
    modoEdicion,
    errorFormAbierto,
    setErrorFormAbierto,
    listarDB,
    eliminarListaDB,
    editarObjetoDB,
    actualizarObjetoDB,
    traerDatosTabla,
    nuevoObjetoDB,
    handleAgregarPresupuesto,
  } = useDB();

  useEffect(() => {
    setPage(1);

    const cargarInicial = async () => {
      await listarDB(1, null, null, "listar_pedidos_con_cliente", {
        type: "array_with_total_count",
      });

      const data = await traerDatosTabla("clientes");
      setClientes(data);
    };

    cargarInicial();
  }, []);
  useEffect(() => {
    const cargar = async () => {
      await listarDB(page, null, null, "listar_pedidos_con_cliente", {
        type: "array_with_total_count",
      });
    };

    cargar();
  }, [page]);
  useEffect(() => {
    const cargarClientes = async () => {
      const data = await traerDatosTabla("clientes");
      setClientes(data);
    };

    cargarClientes();
  }, []);
  useEffect(() => {
    console.log("CAMBIO PAGE:", page);
  }, [page]);

  useEffect(() => {
    console.log("DATOS:", lista);
    console.log("TOTAL:", totalCount);
  }, [lista, totalCount]);

  const pedirConfirmDelete = (id, tabla, rpcName = null) => {
    setConfirmDelete({ abierto: true, id, tabla, rpcName });
  };
  const confirmarDelete = async () => {
    if (confirmDelete.id) {
      await eliminarListaDB(confirmDelete.id, confirmDelete.tabla, confirmDelete.rpcName);
      setConfirmDelete({ abierto: false, id: null, tabla: null, rpcName: null });
    }
  };
  const cancelarDelete = () => {
    setConfirmDelete({ abierto: false, id: null, tabla: null, rpcName: null });
  };
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      {confirmDelete.abierto && (
        <div className="modal-backdrop">
          <div className="modal-confirm">
            <p>¿Eliminar este presupuesto?</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={cancelarDelete}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={confirmarDelete}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar presupuesto" : "Nuevo presupuesto"}
        fields={[
          {
            name: "id",
            label: "N° Presupuesto",
            type: "number",
            required: false,
            defaultValue: objetoEditando?.id || "",
          },
          {
            name: "idcliente",
            label: "Cliente",
            required: true,
            customRender: ({ value, onChange }) => (
              <SelectSingleAtributo
                label="Cliente"
                atributos={clientes}
                value={value ?? null}
                onChange={onChange}
              />
            ),
            defaultValue: objetoEditando?.id_cliente ?? null,
          },
          {
            name: "fecha",
            label: "Fecha",
            type: "date",
            required: true,
            defaultValue: objetoEditando?.fecha ? objetoEditando.fecha.split("T")[0] : "",
          },
        ]}
        onSubmit={async (values) => {
          if (modoEdicion) {
            await actualizarObjetoDB(values, tabla);
          } else {
            const nuevo = await handleAgregarPresupuesto(values);
            if (nuevo?.id) {
              navigate(`/presupuestos/${nuevo.id}`);
            }
          }
        }}
        onClose={() => {
          setFormAbierto(false);
          setErrorFormAbierto(false);
        }}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        nombreTabla={tabla}
        modoEdicion={modoEdicion}
        objetoEditando={objetoEditando}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
        textoErrorFormAbierto={textoErrorFormAbierto}
      />

      <Sidebar />
      <main className="app-main">
        <Header title="Presupuestos" />
        <div className="color-line-productos"></div>

        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={nuevoObjetoDB}>
                  Añadir presupuesto
                </button>
              </div>
            </div>

            <div className="tabla-estatica tabla-presupuestos">
              {isLoading ? (
                <p>Cargando presupuestos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Localidad</th>
                      <th>Contacto</th>
                      <th>Fecha</th>
                      <th>Ver más</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((p) => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td>{p.cliente_nombre}</td>
                        <td>{p.localidad}</td>
                        <td>{p.contacto}</td>
                        <td>{new Date(p.fecha).toLocaleDateString("es-AR")}</td>
                        <td className="col-verMas">
                          <FaPlus
                            size={18}
                            style={{ cursor: "pointer" }}
                            onClick={() => navigate(`/presupuestos/${p.id}`)}
                          />
                        </td>
                        <td className="col-editar">
                          <FaEdit
                            color={iconColor}
                            size={18}
                            onClick={() => editarObjetoDB(p, tabla)}
                          />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt
                            size={18}
                            color="#b91c1c"
                            onClick={() =>
                              pedirConfirmDelete(p.id, tabla, "listar_pedidos_con_cliente")
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="clientes-pagination">
              <div className="clientes-pagination">
                <button
                  className={page <= 1 ? "disabled" : "enabled"}
                  onClick={() => setPage((p) => Math.max(Number(p) - 1, 1))}
                  disabled={page <= 1}
                >
                  Anterior
                </button>

                <span>
                  Página {Math.max(page, 1)} de {Math.max(totalPages, 1)}
                </span>

                <button
                  className={page >= totalPages ? "disabled" : "enabled"}
                  onClick={() => setPage((p) => Math.min(Number(p) + 1, Math.max(totalPages, 1)))}
                  disabled={page >= totalPages}
                >
                  Siguiente
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Presupuestos;
