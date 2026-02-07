import React, { useEffect } from "react";
import "../clientes/Clientes.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { useDB } from "../../contexts/DBContext";

const Clientes = () => {
  const {
    page,
    setPage,
    totalCount,
    lista,
    listarDB,
  } = useDB();
  
  const pageSize = 10;
  const totalPages = Math.ceil(totalCount / pageSize);
  const tabla = "usuarios";
  
  useEffect(() => {
    listarDB(page, tabla);
  }, [page]);

  return (
    <div className="clientes-page">
      <Sidebar />
      <main className="app-main">
        <Header title="Usuarios" />
        <div className="color-line-productos"></div>
        <section className="clientes-section">
          <div className="clientes-container">

            <div className="tabla-estatica tabla-productos">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((u, i) => (
                      <tr key={i}>
                        <td>{u.id}</td>
                        <td>{u.nombre}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
