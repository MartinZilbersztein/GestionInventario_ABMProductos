/**
 * Construye la descripción completa de un producto concatenando:
 * - Descripción base del producto
 * - Atributos (propiedades)
 * - Opcionales
 *
 * @param {Object} productoPrincipal - Producto principal con pxp_id
 * @param {Array} productosConPropiedades - Array con todas las filas (productos + atributos + opcionales)
 * @returns {string} Descripción concatenada con saltos de línea
 */
export const construirDescripcionProducto = (productoPrincipal, productosConPropiedades) => {
  const lineas = [];

  // 1. Descripción base del producto
  if (productoPrincipal.descripcion) {
    lineas.push(productoPrincipal.descripcion);
  }

  // 2. Agrupar propiedades por pxp_id
  const propiedadesDelProducto = productosConPropiedades.filter(
    (p) => p.pxp_id === productoPrincipal.pxp_id && p.prop_nombre
  );

  // Agrupar por prop_nombre para evitar duplicados
  const propiedadesMap = new Map();
  propiedadesDelProducto.forEach((p) => {
    if (!propiedadesMap.has(p.prop_nombre)) {
      propiedadesMap.set(p.prop_nombre, p.valor);
    }
  });

  propiedadesMap.forEach((valor, propNombre) => {
    lineas.push(`${propNombre}: ${valor}`);
  });

  // 3. Opcionales (elementos)
  const opcionalesDelProducto = productosConPropiedades.filter(
    (p) => p.pxp_id === productoPrincipal.pxp_id && p.elemento_nombre && !p.prop_nombre
  );

  const elementosMap = new Map();
  opcionalesDelProducto.forEach((o) => {
    if (!elementosMap.has(o.elemento_nombre)) {
      elementosMap.set(o.elemento_nombre, true);
    }
  });

  elementosMap.forEach((_, nombreElemento) => {
    lineas.push(`Opcional: ${nombreElemento}`);
  });

  return lineas.length > 0 ? lineas.join("\n") : "—";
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
      productosMap.set(item.pxp_id, item);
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
