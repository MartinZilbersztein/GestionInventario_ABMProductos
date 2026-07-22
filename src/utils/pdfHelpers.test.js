import test from 'node:test';
import assert from 'node:assert/strict';
import { construirDescripcionProducto } from './pdfHelpers.js';

test('construirDescripcionProducto integra opcionales y reemplaza el blindaje con el valor actual', () => {
  const producto = {
    pxp_id: 1,
    descripcion: 'Puerta blindada certificada. Revestida con lámina de plomo puro de (...) mm.',
  };

  const productosConPropiedades = [
    { pxp_id: 1, prop_nombre: 'blindaje plomob iombo', valor: '2' },
  ];

  const opcionales = [
    { pxp_id: 1, prop_nombre: 'Color', valor: 'Blanco' },
    { pxp_id: 1, prop_nombre: 'Apertura', valor: 'Izquierda' },
    { pxp_id: 1, prop_nombre: 'Espesor', valor: '2 mm' },
  ];

  const descripcion = construirDescripcionProducto(producto, productosConPropiedades, opcionales);

  assert.match(descripcion, /Puerta blindada certificada/);
  assert.match(descripcion, /Color: Blanco/);
  assert.match(descripcion, /Apertura: Izquierda/);
  assert.match(descripcion, /Espesor: 2 mm/);
  assert.match(descripcion, /Revestida con lámina de plomo puro de 2 mm\./);
});
