import { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext.jsx";
import SelectSingleAtributo from "../../components/common/SelectSingleAtributo.jsx";
import { useParams } from "react-router-dom";

const VerPresupuesto = () => {
  const pageSize = 10;
  const tabla = "productos";
  const { id } = useParams();
  const [presupuesto, setPresupuesto] = useState(null);

  const {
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
    listarDB,
    eliminarListaDB,
    agregarListaDB,
    editarObjetoDB,
    actualizarObjetoDB,
    traerDatosTabla,
    traerPresupuestoPorId,
  } = useDB();

  useEffect(() => {
    if (!id) return;

    const cargarPresupuesto = async () => {
      try {
        const data = await traerPresupuestoPorId(id);
        setPresupuesto(data);
      } catch (e) {
        console.error("Error al cargar presupuesto:", e);
      }
    };

    cargarPresupuesto();
  }, [id]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar producto" : "Nuevo producto"}
        fields={[
          {
            name: "codigo",
            label: "Código",
            required: true,
            defaultValue: objetoEditando?.codigo || "",
          },
          {
            name: "id_tipo",
            label: "Tipo",
            required: true,
            customRender: ({ value, onChange }) => (
              <SelectSingleAtributo
                label="Tipo"
                atributos={tiposproducto ?? []}
                value={value ?? null}
                onChange={onChange}
              />
            ),
            defaultValue: objetoEditando?.id_tipo ?? null,
          },

          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: objetoEditando?.nombre || "",
          },
          {
            name: "descripcion",
            label: "Descripción",
            required: false,
            defaultValue: objetoEditando?.descripcion || "",
          },
          {
            name: "precio",
            label: "Precio",
            type: "number",
            required: true,
            defaultValue: objetoEditando?.precio || "0",
          },
        ]}
        onSubmit={modoEdicion ? actualizarObjetoDB : agregarListaDB}
        onClose={() => {
          setFormAbierto(false);
          setObjetoEditando(null);
          setModoEdicion(false);
          setErrorFormAbierto(false);
        }}
        errorFormAbierto={errorFormAbierto}
        setErrorFormAbierto={setErrorFormAbierto}
        nombreTabla={tabla}
        modoEdicion={modoEdicion}
        objetoEditando={objetoEditando}
      />

      <Sidebar />
      <main className="app-main">
        <Header title="Productos" />
        <div className="color-line-productos"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir producto
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-productos">
              {isLoading ? (
                <p>Cargando productos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Tipo</th>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      <th>Precio</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.codigo}</td>
                        <td>{c.tipo_nombre}</td>
                        <td>{c.nombre}</td>
                        <td>
                          {c.descripcion
                            ? c.descripcion.length > 100
                              ? c.descripcion.substring(0, 100) + "..."
                              : c.descripcion
                            : "—"}
                        </td>
                        <td>${c.precio}</td>
                        <td className="col-editar">
                          <FaEdit
                            size={19}
                            color="black"
                            onClick={() => editarObjetoDB(c, tabla)}
                          />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt
                            size={19}
                            color="#b91c1c"
                            onClick={() =>
                              eliminarListaDB(c.id, tabla, "listar_productos_con_tipo")
                            }
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}{" "}
            </div>

            <div className="clientes-pagination">
              <button
                className={page === 1 ? "disabled" : "enabled"}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                Anterior
              </button>

              <span>
                Página {page} de {totalPages || 1}
              </span>

              <button
                className={page === totalPages ? "disabled" : "enabled"}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
              >
                Siguiente
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
export default VerPresupuesto;
