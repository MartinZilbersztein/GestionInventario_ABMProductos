import test from "node:test";
import assert from "node:assert/strict";
import { construirDescripcionProducto } from "./pdfHelpers.js";

test("construirDescripcionProducto integra opcionales y reemplaza el blindaje con el valor actual", () => {
  const producto = {
    pxp_id: 1,
    descripcion: "Puerta blindada certificada. Revestida con lámina de plomo puro de (...) mm.",
  };

  const productosConPropiedades = [{ pxp_id: 1, prop_nombre: "blindaje plomob iombo", valor: "2" }];

  const opcionales = [
    { pxp_id: 1, prop_nombre: "Color", valor: "Blanco" },
    { pxp_id: 1, prop_nombre: "Apertura", valor: "Izquierda" },
    { pxp_id: 1, prop_nombre: "Espesor", valor: "2 mm" },
  ];

  const descripcion = construirDescripcionProducto(producto, productosConPropiedades, opcionales);

  assert.match(descripcion, /Puerta blindada certificada/);
  assert.match(descripcion, /Color: Blanco/);
  assert.match(descripcion, /Apertura: Izquierda/);
  assert.match(descripcion, /Espesor: 2 mm/);
  assert.match(descripcion, /Revestida con lámina de plomo puro de 2 mm\./);
});

test("construirDescripcionProducto incluye el nombre del opcional y sus atributos en el texto del PDF", () => {
  const producto = {
    pxp_id: 10,
    descripcion: "Mesa de madera.",
  };

  const productosConPropiedades = [];

  const opcionales = [
    {
      pxp_id: 10,
      elemento_nombre: "Patas reforzadas",
      atributos: [
        { nombre: "Material", valor: "Metal" },
        { nombre: "Color", valor: "Negro" },
      ],
    },
  ];

  const descripcion = construirDescripcionProducto(producto, productosConPropiedades, opcionales);

  assert.match(descripcion, /Patas reforzadas/);
  assert.match(descripcion, /Material: Metal/);
  assert.match(descripcion, /Color: Negro/);
});

test("construirDescripcionProducto no duplica propiedades iguales con variantes de tilde y mayúsculas", () => {
  const producto = {
    pxp_id: 20,
    descripcion: "Puerta.",
  };

  const productosConPropiedades = [
    { pxp_id: 20, prop_nombre: "Zócalo acero inoxidable", valor: "Sí" },
    { pxp_id: 20, prop_nombre: "zocalo acero inoxidable", valor: "Sí" },
  ];

  const descripcion = construirDescripcionProducto(producto, productosConPropiedades, []);
  const coincidencias =
    descripcion.match(/zócalo acero inoxidable|zocalo acero inoxidable/gi) || [];

  assert.equal(coincidencias.length, 1);
});
