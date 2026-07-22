# Guía de Personalización - PDF de Presupuesto

## Cambiar la Imagen del Banner

Actualmente, el PDF utiliza un SVG placeholder azul como banner. Para personalizar con tu propia imagen:

### Opción 1: Usar una imagen desde la carpeta `public/`

1. Coloca tu imagen en `/public/` (ej: `banner-presupuesto.png`)
2. En `src/pages/verPresupuesto/VerPresupuesto.jsx`, localiza:

```jsx
<PresupuestoPDFCliente
  presupuesto={presupuesto}
  productos={lista}
  opcionales={opcionales}
  condicionesPago={condicionesPDFActuales.condicionesPago}
  condicionesEntrega={condicionesPDFActuales.condicionesEntrega}
  imagenBanner="/banner-presupuesto.png" // 👈 Cambia esto
/>
```

3. Luego en el componente modal (cuando se abre), actualiza:

```jsx
<PresupuestoPDFCliente
  // ...otros props
  imagenBanner="/banner-presupuesto.png"
/>
```

### Opción 2: Usar una imagen de Internet (URL externa)

```jsx
imagenBanner = "https://tu-dominio.com/banner.png";
```

### Dimensiones recomendadas para el banner

- Ancho: 1200px (para resolución de PDF)
- Alto: 300px (proporcional)
- Formato: PNG, JPG, SVG
- Peso: < 500KB (para no ralentizar la generación)

## Personalizar otros aspectos

### Cambiar colores del PDF

En `src/assets/PresupuestoPDFCliente.css`:

- `#3b82f6` = Color azul (encabezado, tablas)
- `#1a1a1a` = Color texto principal
- `#666` = Color texto secundario

### Cambiar formato de fecha

En `src/assets/PresupuestoPDFCliente.jsx`, función `formatearFecha()`:

```jsx
const formatearFecha = (fecha) => {
  if (!fecha) return "—";
  return new Date(fecha).toLocaleDateString("es-AR", {
    year: "numeric",
    month: "long", // "enero" - cambiar a "2-digit" para "01"
    day: "numeric",
  });
};
```

### Cambiar formato de precios

En `src/assets/PresupuestoPDFCliente.jsx`, función `formatearPrecio()`:

```jsx
const formatearPrecio = (valor) => {
  if (!valor) return "$0.00";
  // Actualmente: $1.234,56 (formato argentino)
  return `$${Number(valor)
    .toFixed(2)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
};
```

### Cambiar mensaje del footer

En `PresupuestoPDFCliente.jsx`:

```jsx
<p>Gracias por su confianza</p> // 👈 Cambia el mensaje
```

## Estructura de datos que usa el PDF

El PDF accede a los siguientes datos:

```
presupuesto.id              // Número del presupuesto
presupuesto.fecha           // Fecha de creación
presupuesto.clientes.nombre // Nombre del cliente

productos[] {
  pxp_id              // ID único del producto en presupuesto
  nombre              // Nombre del producto
  descripcion         // Descripción base
  preciounitario      // Precio unitario
  cantidad            // Cantidad
  subtotal            // Total del producto
  prop_nombre         // Nombre del atributo
  valor               // Valor del atributo
  elemento_nombre     // Nombre del opcional
}

opcionales[] {
  nombre              // Nombre del opcional
  precio/preciounitario // Precio del opcional
  subtotal            // Total del opcional
}
```

## Solución de problemas

**Q: El banner no aparece en el PDF**
A: Asegúrate de que la ruta sea correcta y la imagen exista. El SVG placeholder siempre aparecerá como respaldo.

**Q: El PDF es muy grande**
A: Reduce la calidad de la imagen banner o usa un formato comprimido (WebP).

**Q: Las condiciones se truncan en el PDF**
A: El PDF soporta múltiples páginas automáticamente. Verifica que html2canvas esté generando correctamente.

**Q: Los precios no se calculan correctamente**
A: Verifica que `preciounitario` y `subtotal` sean números en la base de datos.
