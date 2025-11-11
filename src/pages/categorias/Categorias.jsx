import { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { FaEdit, FaTrashAlt } from "react-icons/fa";
import Form from "../../components/common/Form";
import { useDB } from "../../contexts/DBContext";

const Categorias = () => {
  const pageSize = 10;
  const tabla = "tiposproducto";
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
    listarDB(1, tabla, "*", "listar_tiposproducto_con_elementos");
    console.log(lista);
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
            defaultValue: objetoEditando?.nombre_tipoproducto || "",
          },
          {
            name: "campos",
            label: "Campos",
            required: true,
            defaultValue: objetoEditando?.elementos_asociados || "",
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
        <Header title="Categorías" />
        <div className="color-line-clientes"></div>
        <section className="clientes-section">
          <div className="clientes-container">
            <div className="clientes-header">
              <div className="clientes-actions">
                <button className="btn btn-primary" onClick={() => setFormAbierto(true)}>
                  Añadir categoría
                </button>
                <button className="btn btn-secondary">Filtros</button>
              </div>
            </div>

            <div className="tabla-estatica tabla-categorias">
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
                        {/* 1️⃣ Nombre */}
                        <td>{c.nombre}</td>

                        {/* 2️⃣ Atributos / Propiedades */}
                        <td>
                          {Array.isArray(c.propiedades) && c.propiedades.length > 0
                            ? c.propiedades
                                .map((p) =>
                                  p.nombre
                                    ? p.nombre.charAt(0).toUpperCase() +
                                      p.nombre.slice(1).toLowerCase()
                                    : ""
                                )
                                .join(", ")
                            : "N/A"}
                        </td>

                        {/* 3️⃣ Opcionales posibles / Elementos compatibles */}
                        <td>
                          {Array.isArray(c.elementos) && c.elementos.length > 0
                            ? c.elementos
                                .map((e) => e.charAt(0).toUpperCase() + e.slice(1).toLowerCase())
                                .join(", ")
                            : "N/A"}{" "}
                        </td>
                        {/* 4️⃣ Editar */}
                        <td className="col-editar">
                          <FaEdit size={19} color="black" onClick={() => editarObjetoDB(c)} />
                        </td>

                        {/* 5️⃣ Eliminar */}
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
export default Categorias;
