import { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import { useTheme } from "../../contexts/ThemeContext";

const Clientes = () => {
  const pageSize = 10;
  const tabla = "clientes";
  const { iconColor } = useTheme();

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
  } = useDB();

  useEffect(() => {
    listarDB(page, tabla);
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar cliente" : "Nuevo cliente"}
        fields={[
          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: objetoEditando?.nombre || "",
          },
          {
            name: "contacto",
            label: "Contacto",
            required: true,
            defaultValue: objetoEditando?.contacto || "",
          },
          {
            name: "localidad",
            label: "Localidad",
            required: true,
            defaultValue: objetoEditando?.localidad || "",
          },
          {
            name: "persona_contacto",
            label: "Persona de contacto",
            required: true,
            defaultValue: objetoEditando?.persona_contacto || "",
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
        <Header title="Clientes" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir cliente
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-clientes">
              {isLoading ? (
                <p>Cargando clientes...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Empresa</th>
                      <th>Localidad</th>
                      <th>Contacto</th>
                      <th>Persona de contacto</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.nombre}</td>
                        <td>{c.localidad}</td>
                        <td>{c.contacto}</td>
                        <td>{c.persona_contacto}</td>
                        <td className="col-editar">
                          <FaEdit size={19} color={iconColor} onClick={() => editarObjetoDB(c)} />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt
                            size={19}
                            color="#b91c1c"
                            onClick={() => eliminarListaDB(c.id, tabla)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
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
export default Clientes;
