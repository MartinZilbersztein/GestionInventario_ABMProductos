import { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import SelectMultipleAtributos from "../../components/common/SelectMultipleAtributos";
import ErrorPopup from "../../components/common/ErrorPopup";

const Opcionales = () => {
  const pageSize = 10;
  const tabla = "elementos";
  const [atributos, setAtributos] = useState([]);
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
  }, []);
  useEffect(() => {
    listarDB(page, tabla, null, "listar_tiposproducto_con_elementos");
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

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
            name: "atributos",
            label: "Atributos",
            customRender: ({ value, onChange }) => (
              <SelectMultipleAtributos
                label="Atributos"
                atributos={atributos}
                value={value || []}
                onChange={onChange}
              />
            ),
            defaultValue: Array.isArray(objetoEditando?.propiedades)
              ? objetoEditando.propiedades.map((p) => (typeof p === "object" ? p.id : p))
              : Array.isArray(objetoEditando?.atributos)
              ? objetoEditando.atributos
              : [],
          },

          {
            name: "precio",
            label: "Precio",
            type: "number",
            required: false,
            defaultValue: objetoEditando?.precio || "",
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
                <p>Cargando atributos...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Atributos</th>
                      <th>Precio</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.nombre}</td>
                        {/* Mostrar los atributos con formato legible */}
                        {Array.isArray(c.atributos_posibles) && c.atributos_posibles.length > 0
                          ? c.atributos_posibles.map((a) => a.nombre).join(", ")
                          : "Sin atributos"}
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
                              eliminarListaDB(c.id, tabla, "traerelementosconatributos")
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
