/**
 * Construye la descripción completa de un producto concatenando:
 * - Descripción base del producto
 * - Propiedades del producto
 * - Valores de los opcionales seleccionados
 *
 * @param {Object} productoPrincipal - Producto principal con pxp_id
 * @param {Array} productosConPropiedades - Array con las propiedades del producto
 * @param {Array} opcionales - Opcionales seleccionados del producto
 * @returns {string} Descripción concatenada en una sola línea legible
 */
const normalizarTexto = (valor) => {
  if (valor === null || valor === undefined) return "";
  return String(valor).trim();
};

const normalizarClaveTexto = (valor) => {
  return normalizarTexto(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
};

const obtenerValorBlindaje = (productoPrincipal) => {
  const blindaje = productoPrincipal.propiedades?.find((p) =>
    normalizarClaveTexto(p.nombre).includes("recubrimiento plomo")
  );

  return normalizarTexto(blindaje?.valor);
};

export const construirDescripcionProducto = (
  productoPrincipal,
  productosConPropiedades = [],
  opcionales = []
) => {
  const bloques = [];

  const agregarBloqueTexto = (texto) => {
    const valor = normalizarTexto(texto);
    if (valor) bloques.push(valor);
  };

  const descripcionBase = normalizarTexto(productoPrincipal?.descripcion || "");
  const valorBlindaje = obtenerValorBlindaje(productoPrincipal);
  const descripcionConBlindaje = valorBlindaje
    ? descripcionBase.replace(/\(\.\.\.\)/g, valorBlindaje)
    : descripcionBase;

  agregarBloqueTexto(descripcionConBlindaje);
  console.log("Producto:", productoPrincipal.nombre);
  console.log(productosConPropiedades.filter((p) => p.pxp_id === productoPrincipal.pxp_id));

  // 2. Propiedades del producto (sin duplicados)
  const propiedadesDelProducto = productoPrincipal.propiedades || [];

  const propiedadesMap = new Map();
  propiedadesDelProducto.forEach((p) => {
    const propNombre = normalizarTexto(p.nombre);
    const valor = normalizarTexto(p.valor);

    const clavePropiedad = `name:${normalizarClaveTexto(propNombre)}|value:${normalizarClaveTexto(valor)}`;

    if (!propNombre || !valor || propiedadesMap.has(clavePropiedad)) {
      return;
    }

    propiedadesMap.set(clavePropiedad, { nombre: propNombre, valor });
  });
  const propiedadesOrdenadas = Array.from(propiedadesMap.values());

  propiedadesOrdenadas.forEach(({ nombre, valor }) => {
    agregarBloqueTexto(`${nombre}: ${valor}`);
  });

  // 3. Opcionales selecionados como bloques
  const opcionalesNormalizados = (opcionales || [])
    .filter(
      (opcional) =>
        opcional &&
        (opcional?.elemento_nombre ||
          opcional?.nombre ||
          opcional?.nombre_opcional ||
          opcional?.prop_nombre ||
          opcional?.opcional_nombre)
    )
    .map((opcional) => {
      const atributos = Array.isArray(opcional?.atributos)
        ? opcional.atributos.filter((attr) => normalizarTexto(attr?.valor))
        : [];

      const nombreOpcional = normalizarTexto(
        opcional?.elemento_nombre ||
          opcional?.nombre ||
          opcional?.nombre_opcional ||
          opcional?.prop_nombre ||
          opcional?.opcional_nombre ||
          "Opcional"
      );
      const atributosTexto = atributos
        .map((attr) => ({
          nombre: normalizarTexto(attr?.nombre || attr?.prop_nombre || attr?.propiedad_nombre),
          valor: normalizarTexto(attr?.valor),
        }))
        .filter((attr) => attr.nombre && attr.valor);

      const valorSimple = normalizarTexto(
        opcional?.valor ?? opcional?.valor_propiedad ?? opcional?.val
      );

      const descripcionOpcional = normalizarTexto(
        opcional?.descripcion ||
          opcional?.elemento_descripcion ||
          opcional?.descripcion_elemento ||
          ""
      );

      if (nombreOpcional) {
        return {
          nombre: nombreOpcional,
          descripcion: descripcionOpcional,
          atributos:
            atributosTexto.length > 0
              ? atributosTexto
              : valorSimple
                ? [{ nombre: "valor", valor: valorSimple }]
                : [],
        };
      }

      return null;
    })
    .filter(Boolean);

  opcionalesNormalizados.forEach((opcional) => {
    bloques.push(`${opcional.nombre}:`);

    if (opcional.descripcion) {
      bloques.push(`  ${opcional.descripcion}`);
    }

    opcional.atributos.forEach((attr) => {
      bloques.push(`  • ${attr.nombre}: ${attr.valor}`);
    });
  });
  return bloques.length > 0 ? bloques.join("\n") : "—";
};

/**
 * Deduplica opcionales por ID, eliminando registros duplicados provenientes de JOINs
 *
 * @param {Array} opcionales - Array de opcionales que puede contener duplicados
 * @returns {Array} Array sin duplicados
 */
export const deduplicarOpcionales = (opcionales) => {
  if (!Array.isArray(opcionales) || opcionales.length === 0) {
    return [];
  }

  const opcionalesMap = new Map();

  opcionales.forEach((opcional) => {
    // Intentar usar ID del elemento o del opcional
    const id = opcional.id || opcional.elemento_id || opcional.nombre;

    // Si no existe la clave, agregar el opcional
    if (!opcionalesMap.has(id)) {
      opcionalesMap.set(id, opcional);
    }
  });

  return Array.from(opcionalesMap.values());
};

/**
 * Agrupa productos por pxp_id y elimina duplicados manteniendo el primero
 */
export const agruparProductosPorId = (lista) => {
  const productosMap = new Map();

  lista.forEach((item) => {
    if (!productosMap.has(item.pxp_id)) {
      productosMap.set(item.pxp_id, {
        ...item,
        propiedades: [],
      });
    }

    if (item.prop_nombre && item.valor) {
      productosMap.get(item.pxp_id).propiedades.push({
        nombre: item.prop_nombre,
        valor: item.valor,
      });
    }
  });

  return Array.from(productosMap.values());
};

/**
 * Calcula el subtotal del presupuesto sin IVA
 */
export const calcularSubtotal = (productos, opcionales) => {
  let total = 0;

  // Sumar productos únicos
  const productosUnicos = new Map();
  productos.forEach((p) => {
    if (!productosUnicos.has(p.pxp_id)) {
      productosUnicos.set(p.pxp_id, Number(p.subtotal) || 0);
    }
  });

  productosUnicos.forEach((subtotal) => {
    total += subtotal;
  });

  // Sumar opcionales
  (opcionales || []).forEach((o) => {
    total += Number(o.subtotal) || Number(o.precio) || 0;
  });

  return total;
};

/**
 * Calcula el total con IVA
 */
export const calcularTotalConIVA = (subtotal, iva = 0.21) => {
  return subtotal * (1 + iva);
};
