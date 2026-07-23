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

const obtenerValorBlindaje = (productoPrincipal, productosConPropiedades = []) => {
  const blindaje = (productosConPropiedades || []).find((p) => {
    const propNombre = normalizarTexto(
      p?.prop_nombre || p?.nombre || p?.propiedad_nombre
    ).toLowerCase();
    const propId = p?.prop_id ?? p?.id_propiedad ?? p?.id;

    return (
      p?.pxp_id === productoPrincipal?.pxp_id &&
      (propId === 4 ||
        propNombre === "blindaje plomob iombo" ||
        propNombre === "recubrimiento plomo blister")
    );
  });

  return normalizarTexto(blindaje?.valor ?? blindaje?.valor_propiedad ?? blindaje?.val);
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
  const valorBlindaje = obtenerValorBlindaje(productoPrincipal, productosConPropiedades);

  const descripcionConBlindaje = valorBlindaje
    ? descripcionBase.replace(/\(\.\.\.\)/g, valorBlindaje)
    : descripcionBase;

  agregarBloqueTexto(descripcionConBlindaje);

  // 2. Propiedades del producto (sin duplicados)
  const propiedadesDelProducto = (productosConPropiedades || []).filter((p) => {
    const propNombre = normalizarTexto(
      p?.prop_nombre || p?.nombre || p?.propiedad_nombre
    ).toLowerCase();
    return (
      p?.pxp_id === productoPrincipal?.pxp_id &&
      propNombre &&
      propNombre !== "blindaje plomob iombo" &&
      propNombre !== "recubrimiento plomo blister"
    );
  });

  const propiedadesMap = new Map();
  propiedadesDelProducto.forEach((p) => {
    const propNombre = normalizarTexto(p?.prop_nombre || p?.nombre || p?.propiedad_nombre);
    const valor = normalizarTexto(p?.valor ?? p?.valor_propiedad ?? p?.val);
    const propId = p?.prop_id ?? p?.id_propiedad ?? p?.id;
    const clavePropiedad = propId
      ? `id:${propId}`
      : `name:${normalizarClaveTexto(propNombre)}|value:${normalizarClaveTexto(valor)}`;

    if (!propNombre || !valor || propiedadesMap.has(clavePropiedad)) {
      return;
    }

    propiedadesMap.set(clavePropiedad, { nombre: propNombre, valor });
  });

  propiedadesMap.forEach(({ nombre, valor }) => {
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

      if (nombreOpcional && atributosTexto.length > 0) {
        return {
          nombre: nombreOpcional,
          atributos: atributosTexto,
        };
      }

      if (nombreOpcional && valorSimple) {
        return {
          nombre: nombreOpcional,
          atributos: [{ nombre: "valor", valor: valorSimple }],
        };
      }

      return null;
    })
    .filter(Boolean);

  opcionalesNormalizados.forEach((opcional) => {
    if (opcional.atributos.length === 1) {
      bloques.push(`${opcional.nombre}: ${opcional.atributos[0].valor}`);
      return;
    }

    bloques.push(`${opcional.nombre}:`);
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
