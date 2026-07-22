# Ejemplos Prácticos - PDF de Presupuesto v2

## 1. Deduplicación de Opcionales

### Datos en Base de Datos (Problema Original)

```javascript
// Lista de opcionales - TIENE DUPLICADOS por JOINs
const opcionalesBD = [
  { id: 101, nombre: "Brazo articulado", precio: 50, pxp_id: 5 },
  { id: 101, nombre: "Brazo articulado", precio: 50, pxp_id: 5 }, // DUPLICADO
  { id: 102, nombre: "Filtro azul", precio: 25, pxp_id: 5 },
  { id: 102, nombre: "Filtro azul", precio: 25, pxp_id: 5 }, // DUPLICADO
];
```

### Solución: deduplicarOpcionales()

```javascript
export const deduplicarOpcionales = (opcionales) => {
  const opcionalesMap = new Map();

  opcionales.forEach((opcional) => {
    const id = opcional.id || opcional.elemento_id || opcional.nombre;

    // Solo agregar si no existe la clave
    if (!opcionalesMap.has(id)) {
      opcionalesMap.set(id, opcional);
    }
  });

  return Array.from(opcionalesMap.values());
};
```

### Resultado Deduplicado

```javascript
const opcionalesDedup = deduplicarOpcionales(opcionalesBD);

// Resultado:
// [
//   { id: 101, nombre: "Brazo articulado", precio: 50 },
//   { id: 102, nombre: "Filtro azul", precio: 25 },
// ]
// Sin duplicados ✅
```

### Renderizado en PDF

```
Tabla:
┌─────────────────────────────────┐
│ Monitor 24"                     │
│ Resolución: Full HD 1080p       │
│ • Brazo articulado    $50       │  ← Solo 1, no 2
│ • Filtro azul         $25       │  ← Solo 1, no 2
└─────────────────────────────────┘
```

---

## 2. Descripción Concatenada

### Cómo se Construye

```javascript
export const construirDescripcionProducto = (productoPrincipal, productosConPropiedades) => {
  const lineas = [];

  // 1. Descripción base
  if (productoPrincipal.descripcion) {
    lineas.push(productoPrincipal.descripcion);
  }

  // 2. Propiedades/Atributos
  const propiedadesDelProducto = productosConPropiedades.filter(
    (p) => p.pxp_id === productoPrincipal.pxp_id && p.prop_nombre
  );

  const propiedadesMap = new Map();
  propiedadesDelProducto.forEach((p) => {
    if (!propiedadesMap.has(p.prop_nombre)) {
      propiedadesMap.set(p.prop_nombre, p.valor);
    }
  });

  propiedadesMap.forEach((valor, propNombre) => {
    lineas.push(`${propNombre}: ${valor}`);
  });

  // 3. Opcionales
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
```

### Ejemplo 1: Monitor con Atributos + Opcionales

**Entrada:**

```javascript
productoPrincipal = {
  pxp_id: 5,
  nombre: "Monitor",
  descripcion: 'Monitor LED 24"',
  preciounitario: 150,
};

productosConPropiedades = [
  { pxp_id: 5, prop_nombre: "Resolución", valor: "Full HD 1080p" },
  { pxp_id: 5, prop_nombre: "Refrescamiento", valor: "60 Hz" },
  { pxp_id: 5, elemento_nombre: "Brazo articulado" },
  { pxp_id: 5, elemento_nombre: "Filtro azul" },
];
```

**Salida:**

```
Monitor LED 24"
Resolución: Full HD 1080p
Refrescamiento: 60 Hz
Opcional: Brazo articulado
Opcional: Filtro azul
```

**Renderizado en PDF:**

```
┌──────────────────────────────┐
│ Monitor LED 24"              │
│ Resolución: Full HD 1080p    │
│ Refrescamiento: 60 Hz        │
│ Opcional: Brazo articulado   │
│ Opcional: Filtro azul        │
└──────────────────────────────┘
```

---

### Ejemplo 2: Teclado Mecánico

**Entrada:**

```javascript
productoPrincipal = {
  pxp_id: 6,
  nombre: "Teclado",
  descripcion: "Teclado Mecánico RGB",
  preciounitario: 120,
};

productosConPropiedades = [
  { pxp_id: 6, prop_nombre: "Tipo de Switch", valor: "Blue" },
  { pxp_id: 6, prop_nombre: "Layout", valor: "Full Size" },
  { pxp_id: 6, prop_nombre: "Inalámbrico", valor: "2.4GHz" },
  { pxp_id: 6, elemento_nombre: "Protector de teclado" },
];
```

**Salida:**

```
Teclado Mecánico RGB
Tipo de Switch: Blue
Layout: Full Size
Inalámbrico: 2.4GHz
Opcional: Protector de teclado
```

---

### Ejemplo 3: Sin Atributos ni Opcionales

**Entrada:**

```javascript
productoPrincipal = {
  pxp_id: 7,
  nombre: "Mouse",
  descripcion: "Mouse Óptico",
};

productosConPropiedades = [
  // No hay atributos ni opcionales para este producto
];
```

**Salida:**

```
Mouse Óptico
```

---

## 3. Cálculo de Totales

### Ejemplo de Presupuesto Completo

```javascript
// Productos
const productos = [
  { pxp_id: 5, nombre: "Monitor", preciounitario: 150, cantidad: 1, subtotal: 150 },
  { pxp_id: 6, nombre: "Teclado", preciounitario: 120, cantidad: 1, subtotal: 120 },
];

// Opcionales (deduplicados)
const opcionalesDedup = [
  { id: 101, nombre: "Brazo articulado", precio: 50 },
  { id: 102, nombre: "Filtro azul", precio: 25 },
  { id: 103, nombre: "Protector teclado", precio: 15 },
];

// Cálculo de subtotal
const subtotal = calcularSubtotal(productos, opcionalesDedup);
// = 150 (Monitor) + 120 (Teclado) + 50 (Brazo) + 25 (Filtro) + 15 (Protector)
// = $360

const ivaAmount = subtotal * 0.21;
// = $75.60

const total = subtotal + ivaAmount;
// = $435.60
```

### Resumen en PDF

```
┌──────────────────────────┐
│ Subtotal:      $360.00   │
│ IVA (21%):      $75.60   │
├──────────────────────────┤
│ TOTAL:        $435.60    │
└──────────────────────────┘
```

---

## 4. Flujo Completo: De Modal a PDF

### Paso 1: Usuario abre modal

```javascript
// Usuario hace click en "Exportar PDF cliente"
handleExportarPDFCliente();
// → setModalCondicionesAbierto(true)
```

### Paso 2: Usuario completa condiciones

```javascript
// Modal aparece
<CondicionesModal isOpen={true} />

// Usuario ingresa:
// Condiciones de Pago: "50% adelanto, 50% a la entrega"
// Condiciones de Entrega: "15 días hábiles"
```

### Paso 3: Usuario hace click en "Generar PDF"

```javascript
handleModalCondicionesSubmit({
  condicionesPago: "50% adelanto, 50% a la entrega",
  condicionesEntrega: "15 días hábiles",
});
```

### Paso 4: Se actualiza el estado

```javascript
setCondicionesPDFActuales({
  condicionesPago: "50% adelanto, 50% a la entrega",
  condicionesEntrega: "15 días hábiles",
});
```

### Paso 5: Componente se renderiza

```jsx
<PresupuestoPDFCliente
  presupuesto={presupuesto}
  productos={lista}
  opcionales={opcionales} // Se deduplicarán aquí
  condicionesPago="50% adelanto, 50% a la entrega"
  condicionesEntrega="15 días hábiles"
/>
```

### Paso 6: html2canvas captura

```javascript
const canvas = await html2canvas(elemento);
// Captura TODO el elemento #pdf-content-cliente
```

### Paso 7: jsPDF genera PDF

```javascript
const pdf = new jsPDF("p", "mm", "a4");
pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

// Si hay más de 1 página:
for (let i = 1; i < totalPages; i++) {
  pdf.addPage();
  pdf.addImage(imgData, "PNG", 0, -posY, imgWidth, imgHeight);
  posY += pageHeight;
}

pdf.save("presupuesto_Juan_123_1714776000000.pdf");
```

---

## 5. Multipágina en Acción

### Cálculo de Páginas

```javascript
// Si el contenido HTML renderizado tiene:
canvas.height = 2000px
canvas.width = 800px

// Escalado para PDF:
imgWidth = 210mm
imgHeight = (2000 * 210) / 800 = 525mm

// En A4:
pageHeight = 297mm

// Páginas necesarias:
totalPages = Math.ceil(525 / 297) = 2 páginas
```

### Renderizado en Páginas

```
PÁGINA 1:
┌─────────────┐
│ CARÁTULA    │  (y: 0 a 120px)
├─────────────┤
│ HEADER      │  (y: 120 a 150px)
├─────────────┤
│ TABLA PT1   │  (y: 150 a 297px)
└─────────────┘

PÁGINA 2:
┌─────────────┐
│ TABLA PT2   │  (Continúa tabla)
├─────────────┤
│ RESUMEN     │
├─────────────┤
│ CONDICIONES │
├─────────────┤
│ FOOTER      │
└─────────────┘
```

---

## 6. Testing: Verificar Deduplicación

### Antes (con duplicados):

```
Opcional: Brazo articulado          $50
Opcional: Brazo articulado          $50  ← DUPLICADO
Opcional: Filtro azul               $25
Opcional: Filtro azul               $25  ← DUPLICADO
```

**Subtotal errado**: $150 (debería ser $100)

### Después (sin duplicados):

```
Opcional: Brazo articulado          $50
Opcional: Filtro azul               $25
```

**Subtotal correcto**: $100 ✅

---

## 7. Personalización: Cambiar Banner

### Archivo: VerPresupuesto.jsx

**Busca:**

```jsx
<PresupuestoPDFCliente
  presupuesto={presupuesto}
  productos={lista}
  opcionales={opcionales}
  condicionesPago={condicionesPDFActuales.condicionesPago}
  condicionesEntrega={condicionesPDFActuales.condicionesEntrega}
/>
```

**Cambia a:**

```jsx
<PresupuestoPDFCliente
  presupuesto={presupuesto}
  productos={lista}
  opcionales={opcionales}
  condicionesPago={condicionesPDFActuales.condicionesPago}
  condicionesEntrega={condicionesPDFActuales.condicionesEntrega}
  imagenBanner="/mi-banner-presupuesto.png" // ← Agregá esta línea
/>
```

**Banner en:** `/public/mi-banner-presupuesto.png`
**Dimensiones:** 1200px × 120px (recomendado)

---

## 📋 Checklist Final

- ✅ Deduplicación funciona correctamente
- ✅ Descripción concatenada con saltos de línea
- ✅ Totales calculados sin duplicados
- ✅ Header simplificado (solo cliente + fecha actual)
- ✅ Carátula compacta (~120px)
- ✅ Multipágina automática
- ✅ Condiciones se muestran en footer
- ✅ PDF descargable con nombre descriptivo
- ✅ Diseño responsive en todas las páginas
- ✅ Banner personalizable
