import { useState, useEffect, useMemo } from "react";
import "../clientes/Clientes.css";
import "./VerPresupuesto.css";
import Sidebar from "../../components/common/Sidebar";
import Header from "../../components/common/Header";
import { useDB } from "../../contexts/DBContext.jsx";
import { useParams } from "react-router-dom";

const IVA = 0.21;

const VerPresupuesto = () => {
  const { id } = useParams();
  const pageSize = 10;

  const [presupuesto, setPresupuesto] = useState(null);

  const { lista, isLoading, page, setPage, totalCount, listarDB, traerPresupuestoPorId } = useDB();

  // ------------------------------------------------------------------
  // CARGA INICIAL
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!id) return;

    const cargarTodo = async () => {
      try {
        const pres = await traerPresupuestoPorId(id);
        setPresupuesto(pres);

        await listarDB(page, null, null, "listar_productos_por_pedido", {
          type: "array_with_total_count",
          extraParams: { p_pedido_id: Number(id) },
        });
      } catch (e) {
        console.error("Error al cargar presupuesto:", e);
      }
    };

    cargarTodo();
  }, [id, page]);

  // ------------------------------------------------------------------
  // CÁLCULOS
  // ------------------------------------------------------------------
  const resumen = useMemo(() => {
    const cantidad = lista.length;

    const subtotal = lista.reduce((acc, p) => {
      const precioBase = Number(p.precio ?? 0);

      const atributosExtra = (p.atributos ?? []).reduce((a, at) => a + Number(at.precio ?? 0), 0);

      const opcionalesExtra = (p.opcionales ?? []).reduce((a, op) => a + Number(op.precio ?? 0), 0);

      return acc + precioBase + atributosExtra + opcionalesExtra;
    }, 0);

    const total = subtotal * (1 + IVA);

    return { cantidad, subtotal, total };
  }, [lista]);

  const totalPages = Math.ceil(totalCount / pageSize);

  // ------------------------------------------------------------------
  // RENDER
  // ------------------------------------------------------------------
  return (
    <div className="clientes-page">
      <Sidebar />

      <main className="app-main">
        <Header title={`Presupuesto Nº ${presupuesto?.id ?? ""}`} />
        <div className="color-line-productos"></div>

        <section className="clientes-section">
          <div className="clientes-container">
            {/* ================= RESUMEN ================= */}
            <div className="presupuesto-resumen">
              <div className="resumen-col">
                <span className="resumen-label">Cliente</span>
                <span className="resumen-value">{presupuesto?.clientes?.nombre || "—"}</span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Contacto</span>
                <span className="resumen-value">{presupuesto?.clientes?.contacto || "—"}</span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Fecha</span>
                <span className="resumen-value">
                  {presupuesto?.fecha
                    ? new Date(presupuesto.fecha).toLocaleDateString("es-AR")
                    : "—"}
                </span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Productos</span>
                <span className="resumen-value">{resumen.cantidad}</span>
              </div>

              <div className="resumen-col">
                <span className="resumen-label">Total sin IVA</span>
                <span className="resumen-value">${resumen.subtotal.toLocaleString("es-AR")}</span>
              </div>

              <div className="resumen-col total">
                <span className="resumen-label">Total con IVA</span>
                <span className="resumen-value">${resumen.total.toLocaleString("es-AR")}</span>
              </div>
            </div>

            {/* ================= TABLA ================= */}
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
                      <th>Atributos</th>
                      <th>Opcionales</th>
                      <th>Precio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((p, i) => (
                      <tr key={i}>
                        <td>{p.codigo}</td>
                        <td>{p.tipo_nombre}</td>
                        <td>{p.nombre}</td>

                        <td>
                          {(p.atributos ?? []).length === 0
                            ? "—"
                            : p.atributos.map((a, j) => (
                                <div key={j}>
                                  {a.nombre} (+${a.precio})
                                </div>
                              ))}
                        </td>

                        <td>
                          {(p.opcionales ?? []).length === 0
                            ? "—"
                            : p.opcionales.map((o, j) => (
                                <div key={j}>
                                  {o.nombre} (+${o.precio})
                                </div>
                              ))}
                        </td>

                        <td>${Number(p.precio).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* ================= PAGINACIÓN ================= */}
            <div className="clientes-pagination">
              <button disabled={page === 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
                Anterior
              </button>

              <span>
                Página {page} de {totalPages || 1}
              </span>

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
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
