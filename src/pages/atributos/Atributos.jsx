// src/pages/atributos/Atributos.jsx
import React, { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import ErrorPopup from "../../components/common/ErrorPopup";
import { useTheme } from "../../contexts/ThemeContext";

const Atributos = () => {
  const pageSize = 10;
  const tabla = "propiedades";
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
    textoErrorFormAbierto,
    setTextoErrorFormAbierto,
    listarDB,
    agregarListaDB,
    editarObjetoDB,
    actualizarObjeto,
    eliminarListaDB,
    popupMessage,
    showPopup,
    setShowPopup,
    handleShowPopup,
  } = useDB();

  useEffect(() => {
    listarDB(page, tabla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const castearFormAtributos = (formData) => {
    // --- nombre ---
    const rawNombre = typeof formData.nombre === "string" ? formData.nombre.trim() : "";

    if (!rawNombre) return null;

    const capitalize = (word) =>
      word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : "";

    const nombre = capitalize(rawNombre);

    // --- valores posibles ---
    let valores = null;
    const rawValores = formData.valores_posibles;

    if (Array.isArray(rawValores)) {
      // viene ya como array (edición)
      valores = rawValores
        .map((v) => String(v).trim())
        .filter(Boolean)
        .map(capitalize);
    } else if (typeof rawValores === "string" && rawValores.trim() !== "") {
      // viene como string (alta)
      valores = rawValores
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
        .map(capitalize);
    }

    return {
      nombre,
      valores_posibles: valores,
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
            placeholder: "Personalizado",
            required: false,
            defaultValue: (() => {
              const v = objetoEditando?.valores_posibles;
              if (!v) return "";
              let arr;
              try {
                arr = typeof v === "string" ? JSON.parse(v) : v;
              } catch {
                arr = [];
              }
              return Array.isArray(arr) ? arr.join(", ") : "";
            })(),
          },
        ]}
        onSubmit={(payload) =>
          modoEdicion ? actualizarObjeto(payload, tabla) : agregarListaDB(payload, tabla)
        }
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
                        <td>
                          {(() => {
                            let v = c.valores_posibles;
                            if (typeof v === "string") {
                              try {
                                v = JSON.parse(v);
                              } catch {}
                            }
                            if (!Array.isArray(v) || v.length === 0) return "Personalizado";
                            return v
                              .map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase())
                              .join(", ");
                          })()}
                        </td>

                        <td className="col-editar">
                          <FaEdit
                            size={19}
                            color={iconColor}
                            onClick={() => editarObjetoDB(c, tabla)}
                          />
                        </td>

                        <td className="col-eliminar">
                          <FaTrashAlt
                            size={19}
                            color="#b91c1c"
                            onClick={() =>
                              eliminarListaDB(c.id, tabla, null, {
                                onPopup: handleShowPopup,
                                onRefresh: () => listarDB(page, tabla),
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
