import { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import ErrorPopup from "../../components/common/ErrorPopup";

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
    popupMessage,
    showPopup,
    setShowPopup,
    handleShowPopup,
  } = useDB();

  useEffect(() => {
    listarDB(page, tabla);
  }, [page]);

  // Normaliza una palabra/label: trim, lowercase, espacios -> _
  const totalPages = Math.ceil(totalCount / pageSize);
  const castearFormAtributos = (formData) => {
    const rawNombre = (formData.nombre || "").trim();
    const rawValores = (formData.valores_posibles || "").trim();

    if (!rawNombre) return null;

    let valoresArray = null;

    if (rawValores.length > 0) {
      valoresArray = rawValores
        .split(",") // separar por coma
        .map((v) => v.trim())
        .filter((v) => v !== "");
    }

    return {
      nombre: rawNombre,
      valores_posibles: valoresArray || null,
      id: objetoEditando ? objetoEditando.id : undefined,
    };
  };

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
            name: "valores_posibles",
            label: "Valores posibles",
            required: false,
            defaultValue: (() => {
              const v = objetoEditando?.valores_posibles;
              if (!v) return "";

              // Si viene como string (JSONB), intentar parsearlo
              let arr;
              try {
                arr = typeof v === "string" ? JSON.parse(v) : v;
              } catch {
                arr = [];
              }

              // Si al final es array, devolverlo como texto separado por comas
              return Array.isArray(arr) ? arr.join(", ") : "";
            })(),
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
        preSubmit={castearFormAtributos}
        objetoEditando={objetoEditando}
        textoErrorFormAbierto={textoErrorFormAbierto}
        setTextoErrorFormAbierto={setTextoErrorFormAbierto}
      />

      {showPopup && <ErrorPopup message={popupMessage} onClose={() => setShowPopup(false)} />}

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
                        {/* Mostrar los valores posibles con nombres legibles */}
                        <td>
                          {(() => {
                            let v = c.valores_posibles;

                            // Intentar parsear si es string JSON
                            if (typeof v === "string") {
                              try {
                                v = JSON.parse(v);
                              } catch {}
                            }

                            // Mostrar "Personalizado" si no hay valores válidos
                            if (!Array.isArray(v) || v.length === 0) return "Personalizado";

                            // Mostrar valores formateados
                            return v
                              .map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase())
                              .join(", ");
                          })()}
                        </td>

                        <td className="col-editar">
                          <FaEdit
                            size={19}
                            color="black"
                            onClick={() => {
                              editarObjetoDB(c, tabla);
                            }}
                          />
                        </td>
                        <td className="col-eliminar">
                          <FaTrashAlt
                            size={19}
                            color="#b91c1c"
                            onClick={() =>
                              eliminarListaDB(c.id, tabla, null, {
                                onPopup: handleShowPopup,
                                onRefresh: () => listarDB(page, tabla), // opcional: fuerza refrescar
                              })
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
