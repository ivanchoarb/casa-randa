import assert from "node:assert/strict";
import { test } from "node:test";
import { agruparPorMes, esProximo } from "../src/lib/eventos.ts";

test("agrupa por inicio, ordena sin perder eventos y no modifica la entrada", () => {
  const eventos = [
    { slug: "marzo", fechaInicio: "2027-03-01" },
    { slug: "largo", fechaInicio: "2027-01-30", fechaFin: "2027-03-02" },
    { slug: "enero", fechaInicio: "2027-01-01" },
  ];
  assert.deepEqual(agruparPorMes(eventos).map(g => [g.mes, g.eventos.map(e => e.slug)]), [
    ["2027-01", ["enero", "largo"]], ["2027-03", ["marzo"]],
  ]);
  assert.equal(eventos[0].slug, "marzo");
  assert.deepEqual(agruparPorMes([]), []);
});

test("considera la fecha final y mantiene eventos que terminan hoy", () => {
  const hoy = "2027-02-01";
  assert.equal(esProximo({ fechaInicio: "2027-01-31" }, hoy), false);
  assert.equal(esProximo({ fechaInicio: hoy }, hoy), true);
  assert.equal(esProximo({ fechaInicio: "2027-01-01", fechaFin: "2027-01-31" }, hoy), false);
  assert.equal(esProximo({ fechaInicio: "2027-01-01", fechaFin: hoy }, hoy), true);
  assert.equal(esProximo({ fechaInicio: "2027-01-01", fechaFin: "2027-02-02" }, hoy), true);
});
