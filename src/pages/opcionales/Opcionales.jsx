import React, { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import SelectMultipleAtributos from "../../components/common/SelectMultipleAtributos";
import ErrorPopup from "../../components/common/ErrorPopup";
import { useTheme } from "../../contexts/ThemeContext";

const Opcionales = () => {
  const pageSize = 10;
  const tabla = "elementos";
  const [atributos, setAtributos] = useState([]);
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
    eliminarListaDB,
    agregarListaDB,
    editarObjetoDB,
    actualizarObjetoDB,
    traerDatosTabla,
  } = useDB();

  useEffect(() => {
    const cargarAtributos = async () => {
      const datos = await traerDatosTabla("propiedades");
      setAtributos(Array.isArray(datos) ? datos : []);
    };
    cargarAtributos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    listarDB(page, tabla, null, "traerelementosconatributos");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  const getIdFromRow = (c) => c?.id ?? c?.id_elemento ?? c?.id_elem ?? null;

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar opcional" : "Nuevo opcional"}
        fields={[
          {
            name: "nombre",
            label: "Nombre",
            required: true,
            defaultValue: objetoEditando?.nombre || "",
          },
          {
            name: "descripcion",
            label: "Descripcion",
            required: true,
            defaultValue: objetoEditando?.descripcion || "",
          },
          {
            name: "sinAtributos",
            label: "Sin atributos",
            noLabel: true,
            type: "checkbox",
            customRender: ({ value, onChange }) => (
              <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input
                  type="checkbox"
                  checked={!!value}
                  onChange={(e) => onChange(e.target.checked)}
                />
                <span>Sin atributos</span>
              </label>
            ),
          },
          {
            name: "atributos",
            label: "Atributos",
            // customRender recibe now { value, onChange, allValues }
            customRender: ({ value, onChange, allValues }) => (
              <SelectMultipleAtributos
                label="Atributos"
                atributos={atributos}
                value={value || []}
                disabled={!!allValues?.sinAtributos}
                onChange={onChange}
              />
            ),
            // defaultValue will be read by Form.buildInitial from objetoEditando
            defaultValue: Array.isArray(objetoEditando?.propiedades)
              ? objetoEditando.propiedades.map((p) => (typeof p === "object" ? p.id : p))
              : [],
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
        rpcName={"traerelementosconatributos"}
      />

      {errorFormAbierto && (
        <ErrorPopup message={textoErrorFormAbierto} onClose={() => setErrorFormAbierto(false)} />
      )}

      <Sidebar />
      <main className="app-main">
        <Header title="Opcionales" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir opcional
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-atributos">
              {isLoading ? (
                <p>Cargando opcionales...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Descripción</th>
                      <th>Atributos</th>
                      <th>Descripción</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.nombre}</td>
                        <td>{c.descripcion || "-"}</td>
                        <td>
                          {Array.isArray(c.propiedades) && c.propiedades.length > 0
                            ? c.propiedades.map((a) => a.nombre).join(", ")
                            : "-"}
                        </td>
                        <td>{c.descripcion || "-"}</td>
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
                              eliminarListaDB(getIdFromRow(c), tabla, "traerelementosconatributos")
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

export default Opcionales;
