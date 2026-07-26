import { construirDescripcionProducto } from "../utils/pdfHelpers";
import headerPDF from "./../../public/headerCompleto.png";

const PresupuestoPDF = ({ presupuesto, lista }) => {
  return (
    <div id="pdf-content" style={{ padding: 20, width: 800 }}>
      {/* Carátula */}
      <img src={headerPDF} style={{ width: "100%", marginBottom: 20 }} />

      {/* Datos */}
      <h2>Presupuesto #{presupuesto.id}</h2>
      <h2 style={{ fontSize: "18px" }}>Presupuesto #{presupuesto.id}</h2>

      <p style={{ fontSize: "12px" }}>Cliente: {presupuesto.clientes?.nombre}</p>
      <p>Cliente: {presupuesto.clientes?.nombre}</p>

      {/* Tabla */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "12px",
        }}
      >
        <thead>
          <tr>
            <th>Producto</th>
            <th>Descripción</th>
            <th>Precio Unitario</th>
            <th>Total</th>
          </tr>
        </thead>

        <tbody>
          {lista.map((p) => (
            <tr key={p.pxp_id}>
              <td>{p.nombre}</td>
              <td>{construirDescripcionProducto(p, lista)}</td>
              <td>${p.preciounitario}</td>
              <td>${p.subtotal}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Condiciones */}
      <div style={{ marginTop: 20 }}>
        <p>Condiciones de pago: ...</p>
        <p>Tiempo de entrega: ...</p>
      </div>
    </div>
  );
};
