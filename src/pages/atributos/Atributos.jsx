import { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";

const Atributos = () => {
  const pageSize = 10;
  const tabla = "propiedades";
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
    textoErrorFormAbierto,
    setTextoErrorFormAbierto,
    listarDB,
    eliminarListaDB,
    agregarListaDB,
    editarObjetoDB,
    actualizarObjetoDB,
  } = useDB();

  useEffect(() => {
    listarDB(page, tabla);
  }, [page]);

  // Normaliza una palabra/label: trim, lowercase, espacios -> _
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar atributo" : "Nuevo atributo"}
        fields={[
          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: objetoEditando?.nombre || "",
          },
          {
            name: "atributos",
            label: "Atributos",
            required: false,
            defaultValue: objetoEditando?.atributos
              ? objetoEditando.atributos.replace(/_/g, " ")
              : "",
          },

          {
            name: "valores_posibles",
            label: "Valores posibles",
            required: false,
            defaultValue: objetoEditando?.valores_posibles
              ? Object.values(objetoEditando.valores_posibles)
                  .map((arr) => arr.join(","))
                  .join(" - ")
              : "",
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
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
      />

      <Sidebar />
      <main className="app-main">
        <Header title="Atributos" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir atributo
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-propiedades">
              {isLoading ? (
                <p>Cargando atributos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Valores posibles</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.nombre}</td>

                        {/* Mostrar los atributos con formato legible */}
                        <td>
                          {!c.atributos || c.atributos.length === 0
                            ? "N/A"
                            : typeof c.atributos === "string"
                            ? c.atributos
                                .split("-")
                                .map((attr) =>
                                  attr
                                    .trim()
                                    .replace(/_/g, " ")
                                    .replace(/\b\w/g, (l) => l.toUpperCase())
                                )
                                .join(", ")
                            : Array.isArray(c.atributos)
                            ? c.atributos
                                .map((attr) =>
                                  attr.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())
                                )
                                .join(", ")
                            : String(c.atributos)}
                        </td>

                        {/* Mostrar los valores posibles con nombres legibles */}
                        <td>
                          {!c.valores_posibles || Object.keys(c.valores_posibles).length === 0
                            ? "N/A"
                            : typeof c.atributos === "string"
                            ? Object.entries(c.valores_posibles).map(([key, values]) => (
                                <div key={key}>
                                  <strong>
                                    {key
                                      .replace(/_/g, " ")
                                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                                    :
                                  </strong>{" "}
                                  {Array.isArray(values) && values.length === 0
                                    ? "N/A"
                                    : Array.isArray(values)
                                    ? values.join(", ")
                                    : JSON.stringify(values)}
                                </div>
                              ))
                            : "N/A"}
                        </td>

                        <td>${c.precio}</td>

                        <td className="col-editar">
                          <FaEdit size={19} color="black" onClick={() => editarObjetoDB(c)} />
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
export default Atributos;
