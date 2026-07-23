import html2canvas from "html2canvas";
import jsPDF from "jspdf";

/**
 * Exporta un presupuesto a PDF para cliente
 *
 * - Soporta múltiples páginas reales
 * - Evita superposición entre páginas
 * - Mantiene márgenes consistentes
 * - Genera cortes limpios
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

    // Esperar render final
    await new Promise((resolve) => setTimeout(resolve, 300));

    const canvas = await html2canvas(elemento, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      windowWidth: elemento.scrollWidth,
      windowHeight: elemento.scrollHeight,
    });

    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = 210;
    const pdfHeight = 297;

    const margin = 10;

    const usableWidth = pdfWidth - margin * 2;
    const usableHeight = pdfHeight - margin * 2;

    const imgWidth = usableWidth;

    // Conversión proporcional
    const pageHeightPx = Math.floor((canvas.width * usableHeight) / usableWidth);
    const contRect = elemento.getBoundingClientRect();

    const bloques = Array.from(elemento.querySelectorAll(".fila-producto")).map((fila) => {
      const rect = fila.getBoundingClientRect();

      return {
        top: (rect.top - contRect.top) * 2,
        bottom: (rect.bottom - contRect.top) * 2,
      };
    });

    let renderedHeight = 0;
    let pageIndex = 0;

    while (renderedHeight < canvas.height) {
      let corte = renderedHeight + pageHeightPx;

      // Buscar el primer producto que sería partido
      const siguienteBloque = bloques.find(
        (b) => b.top > renderedHeight && b.top < corte && b.bottom > corte
      );

      if (siguienteBloque) {
        corte = siguienteBloque.top;
      }

      // Evitar páginas vacías
      if (corte <= renderedHeight + 20) {
        corte = Math.min(renderedHeight + pageHeightPx, canvas.height);
      }

      const pageCanvasHeight = Math.min(corte - renderedHeight, canvas.height - renderedHeight);

      const pageCanvas = document.createElement("canvas");
      pageCanvas.width = canvas.width;
      pageCanvas.height = pageCanvasHeight;

      const ctx = pageCanvas.getContext("2d");

      ctx.drawImage(
        canvas,
        0,
        renderedHeight,
        canvas.width,
        pageCanvasHeight,
        0,
        0,
        canvas.width,
        pageCanvasHeight
      );

      if (pageIndex > 0) pdf.addPage();

      pdf.addImage(
        pageCanvas.toDataURL("image/png"),
        "PNG",
        margin,
        margin,
        imgWidth,
        (pageCanvas.height * imgWidth) / pageCanvas.width
      );

      renderedHeight += pageCanvasHeight;
      pageIndex++;
    }

    const clienteName = presupuesto?.clientes?.nombre
      ? presupuesto.clientes.nombre.replace(/\s+/g, "_")
      : "cliente";

    const fecha = new Date().toISOString().split("T")[0];

    const filename = nombreArchivo || `presupuesto_${clienteName}_${fecha}.pdf`;

    pdf.save(filename);
  } catch (error) {
    console.error("Error al generar PDF:", error);
    throw new Error(`Error al generar PDF: ${error.message}`);
  }
};
