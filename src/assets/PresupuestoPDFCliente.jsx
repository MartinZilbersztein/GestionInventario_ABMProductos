import {
  construirDescripcionProducto,
  agruparProductosPorId,
  calcularSubtotal,
  calcularTotalConIVA,
  deduplicarOpcionales,
} from "../utils/pdfHelpers";
import "./PresupuestoPDFCliente.css";

const PresupuestoPDFCliente = ({
  presupuesto,
  productos,
  opcionales,
  condicionesPago,
  condicionesEntrega,
  imagenBanner = null,
}) => {
  const IVA = 0.21;

  // Agrupar productos únicos
  const productosUnicos = agruparProductosPorId(productos);

  // Deduplicar opcionales para evitar duplicados de JOINs
  const opcionalesDedup = deduplicarOpcionales(opcionales);

  // Calcular totales
  const subtotal = calcularSubtotal(productos, opcionalesDedup);
  const ivaAmount = subtotal * IVA;
  const total = subtotal + ivaAmount;

  // Formato de fecha - ACTUAL de exportación, no la del presupuesto
  const formatearFechaActual = () => {
    return new Date().toLocaleDateString("es-AR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Formato de precio
  const formatearPrecio = (valor) => {
    if (!valor) return "$0.00";
    return `$${Number(valor)
      .toFixed(2)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
  };

  return (
    <div id="pdf-content-cliente" className="pdf-cliente-container">
      {/* ============ CARÁTULA - ALTURA REDUCIDA ~120px ============ */}
      <div className="pdf-caratula-reducida">
        {imagenBanner ? (
          <img
            src={imagenBanner}
            alt="Banner"
            className="banner-image"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        ) : null}
        <svg
          width="100%"
          height="120"
          xmlns="http://www.w3.org/2000/svg"
          className="banner-placeholder"
        >
          <rect width="100%" height="120" fill="#3b82f6" />
          <text
            x="50%"
            y="60"
            fontSize="32"
            fontWeight="bold"
            fill="white"
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="Arial, sans-serif"
          >
            PRESUPUESTO
          </text>
        </svg>
      </div>

      {/* ============ ENCABEZADO - SOLO CLIENTE Y FECHA ACTUAL ============ */}
      <div className="pdf-header-simple">
        <h1 className="titulo-cliente">{presupuesto?.clientes?.nombre || "—"}</h1>
        <p className="fecha-exportacion">{formatearFechaActual()}</p>
      </div>

      {/* ============ TABLA DE PRODUCTOS ============ */}
      <div className="pdf-table-container">
        <table className="pdf-table">
          <thead>
            <tr>
              <th className="col-nombre">Descripción</th>
              <th className="col-precio">Precio Unitario</th>
              <th className="col-cantidad">Cantidad</th>
              <th className="col-total">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {/* Productos principales */}
            {productosUnicos.map((producto, idx) => (
              <tr key={`producto-${idx}`} className="fila-producto">
                <td className="col-nombre">
                  <div className="producto-nombre">{producto.nombre}</div>
                  <div className="producto-descripcion">
                    {construirDescripcionProducto(producto, productos)}
                  </div>
                </td>
                <td className="col-precio texto-derecha">
                  {formatearPrecio(producto.preciounitario)}
                </td>
                <td className="col-cantidad texto-derecha">{producto.cantidad}</td>
                <td className="col-total texto-derecha">{formatearPrecio(producto.subtotal)}</td>
              </tr>
            ))}

            {/* Opcionales - DEDUPLICADOS */}
            {opcionalesDedup && opcionalesDedup.length > 0 && (
              <>
                {opcionalesDedup.map((opcional, idx) => (
                  <tr key={`opcional-${idx}`} className="fila-opcional">
                    <td className="col-nombre">
                      <div className="opcional-nombre">
                        • {opcional.nombre || opcional.elemento_nombre || "—"}
                      </div>
                    </td>
                    <td className="col-precio texto-derecha">
                      {formatearPrecio(opcional.preciounitario || opcional.precio)}
                    </td>
                    <td className="col-cantidad texto-derecha">1</td>
                    <td className="col-total texto-derecha">
                      {formatearPrecio(opcional.subtotal || opcional.precio)}
                    </td>
                  </tr>
                ))}
              </>
            )}
          </tbody>
        </table>
      </div>

      {/* ============ RESUMEN DE VALORES ============ */}
      <div className="pdf-resumen">
        <div className="resumen-fila">
          <span className="resumen-label">Subtotal:</span>
          <span className="resumen-valor">{formatearPrecio(subtotal)}</span>
        </div>
        <div className="resumen-fila">
          <span className="resumen-label">IVA (21%):</span>
          <span className="resumen-valor">{formatearPrecio(ivaAmount)}</span>
        </div>
        <div className="resumen-fila total">
          <span className="resumen-label">TOTAL:</span>
          <span className="resumen-valor">{formatearPrecio(total)}</span>
        </div>
      </div>

      {/* ============ CONDICIONES ============ */}
      <div className="pdf-condiciones">
        {condicionesPago && (
          <div className="condiciones-bloque">
            <h3>Condiciones de Pago</h3>
            <p>{condicionesPago}</p>
          </div>
        )}

        {condicionesEntrega && (
          <div className="condiciones-bloque">
            <h3>Condiciones de Entrega</h3>
            <p>{condicionesEntrega}</p>
          </div>
        )}
      </div>

      {/* ============ FOOTER ============ */}
      <div className="pdf-footer">
        <p>Gracias por su confianza</p>
      </div>
    </div>
  );
};

export default PresupuestoPDFCliente;
