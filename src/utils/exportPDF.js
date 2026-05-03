import html2canvas from "html2canvas";
import jsPDF from "jspdf";

/**
 * Exporta un presupuesto a PDF para cliente
 *
 * Utiliza html2canvas para capturar el contenido HTML y jsPDF para generar el PDF.
 * Maneja automáticamente múltiples páginas si el contenido excede una página A4.
 *
 * @param {Object} presupuesto - Datos del presupuesto { id, clientes: { nombre } }
 * @param {Array} productos - Lista de productos del presupuesto
 * @param {Array} opcionales - Lista de opcionales asociados
 * @param {Object} condiciones - Objeto con { condicionesPago, condicionesEntrega }
 * @param {string} nombreArchivo - Nombre del archivo a descargar (opcional)
 * @returns {Promise<void>}
 */
export const exportPDFCliente = async (
  presupuesto,
  productos,
  opcionales,
  condiciones,
  nombreArchivo = null
) => {
  try {
    const elemento = document.getElementById("pdf-content-cliente");

    if (!elemento) {
      console.error("Elemento PDF no encontrado con id 'pdf-content-cliente'");
      throw new Error("Elemento PDF no encontrado");
    }

    // Configuración de captura con html2canvas
    const canvas = await html2canvas(elemento, {
      scale: 2, // Escala de resolución (2 = doble resolución)
      useCORS: true, // Permitir imágenes CORS
      allowTaint: true, // Permitir imágenes tainted
      backgroundColor: "#ffffff", // Fondo blanco
      logging: false, // Desactivar logs
    });

    const imgData = canvas.toDataURL("image/png");

    // Crear PDF en formato A4 vertical
    const pdf = new jsPDF("p", "mm", "a4");
    const imgWidth = 210; // Ancho A4 en mm
    const pageHeight = 297; // Alto A4 en mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    // Calcular cuántas páginas se necesitan
    const totalPages = Math.ceil(imgHeight / pageHeight);

    // Agregar imagen(es) en múltiples páginas si es necesario
    let posY = 0;
    for (let i = 0; i < totalPages; i++) {
      if (i > 0) {
        pdf.addPage(); // Añadir nueva página a partir de la segunda
      }

      // Dibujar la imagen desplazada según el índice de página
      pdf.addImage(imgData, "PNG", 0, -posY, imgWidth, imgHeight);
      posY += pageHeight;
    }

    // Generar nombre del archivo
    const timestamp = new Date().getTime();
    const clienteName = presupuesto?.clientes?.nombre || "cliente";
    const presupuestoId = presupuesto?.id || "documento";

    const filename =
      nombreArchivo || `presupuesto_${clienteName}_${presupuestoId}_${timestamp}.pdf`;

    // Descargar el PDF
    pdf.save(filename);
  } catch (error) {
    console.error("Error al generar PDF:", error);
    throw new Error(`Error al generar PDF: ${error.message}`);
  }
};
