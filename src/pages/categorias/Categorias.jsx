import { useEffect, useState } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";
import SelectMultipleAtributos from "../../components/common/SelectMultipleAtributos";
import ErrorPopup from "../../components/common/ErrorPopup";

const Categorias = () => {
  const pageSize = 10;
  const tabla = "tiposproducto";

  const [atributos, setAtributos] = useState([]);
  const [opcionales, setOpcionales] = useState([]);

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
    editarObjetoDB,
    traerDatosTabla,
    actualizarTipoProducto
  } = useDB();

  // Cargar atributos (propiedades) y opcionales (elementos)
  useEffect(() => {
    const cargarDatos = async () => {
      const datosAtributos = await traerDatosTabla("propiedades");
      const datosOpcionales = await traerDatosTabla("elementos");
      setAtributos(Array.isArray(datosAtributos) ? datosAtributos : []);
      setOpcionales(Array.isArray(datosOpcionales) ? datosOpcionales : []);
    };
    cargarDatos();
  }, []);

  // Cargar lista principal de categorías con sus relaciones
  useEffect(() => {
    listarDB(page, tabla, null, "listar_tiposproducto_con_elementos");
  }, [page]);

  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div className="clientes-page">
      <Form
        isOpen={formAbierto}
        title={modoEdicion ? "Editar categoría" : "Nueva categoría"}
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
              ? objetoEditando.propiedades.map((p) =>
                  typeof p === "object" ? p.id : p
                )
              : [],
          },
          {
            name: "opcionales",
            label: "Opcionales",
            customRender: ({ value, onChange }) => (
              <SelectMultipleAtributos
                label="Opcionales"
                atributos={opcionales}
                value={value || []}
                onChange={onChange}
              />
            ),
            defaultValue: Array.isArray(objetoEditando?.elementos)
              ? objetoEditando.elementos.map((e) =>
                  typeof e === "object" ? e.id : e
                )
              : [],
          },
        ]}
        onSubmit={actualizarTipoProducto}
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
        rpcName={"listar_tiposproducto_con_elementos"}
      />

      {errorFormAbierto && (
        <ErrorPopup
          message={textoErrorFormAbierto}
          onClose={() => setErrorFormAbierto(false)}
        />
      )}

      <Sidebar />
      <main className="app-main">
        <Header title="Categorías" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button
                  className="btn btn-primary"
                  onClick={() => setFormAbierto(true)}
                >
                  Añadir categoría
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-atributos">
              {isLoading ? (
                <p>Cargando categorías...</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Atributos</th>
                      <th>Opcionales</th>
                      <th className="col-editar">Editar</th>
                      <th className="col-eliminar">Eliminar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((c, i) => (
                      <tr key={i}>
                        <td>{c.nombre}</td>
                        <td>
                          {Array.isArray(c.propiedades) &&
                          c.propiedades.length > 0
                            ? c.propiedades
                                .map(
                                  (a) =>
                                    a.nombre.charAt(0).toUpperCase() +
                                    a.nombre.slice(1)
                                )
                                .join(", ")
                            : "-"}
                        </td>
                        <td>
                          {Array.isArray(c.elementos) &&
                          c.elementos.length > 0
                            ? c.elementos
                                .map(
                                  (e) =>
                                    e.charAt(0).toUpperCase() +
                                    e.slice(1)
                                )
                                .join(", ")
                            : "-"}
                        </td>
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
                              eliminarListaDB(
                                c.id,
                                tabla,
                                "listar_tiposproducto_con_elementos"
                              )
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

export default Categorias;
