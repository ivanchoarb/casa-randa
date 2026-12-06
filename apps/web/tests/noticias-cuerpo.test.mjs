import assert from "node:assert/strict";
import { test } from "node:test";
import { partirCuerpo, minutosDeLectura } from "../src/lib/noticias-cuerpo.ts";

test("parte el cuerpo donde está la marca", () => {
  const r = partirCuerpo("Uno\n\n{{casa}}\n\nDos");
  assert.deepEqual(r, { antes: "Uno", despues: "Dos", conMarca: true });
});

test("sin marca todo queda antes", () => {
  const r = partirCuerpo("Solo texto");
  assert.deepEqual(r, { antes: "Solo texto", despues: "", conMarca: false });
});

test("marca repetida: usa la primera y quita las demás", () => {
  const r = partirCuerpo("A {{casa}} B {{casa}} C");
  assert.equal(r.antes, "A");
  assert.equal(r.despues, "B  C");
  assert.ok(!r.despues.includes("{{casa}}"));
});

test("cuerpo vacío", () => {
  assert.deepEqual(partirCuerpo(""), { antes: "", despues: "", conMarca: false });
});

test("minutos de lectura: mínimo 1 y ~200 palabras por minuto", () => {
  assert.equal(minutosDeLectura(""), 1);
  assert.equal(minutosDeLectura("palabra ".repeat(200)), 1);
  assert.equal(minutosDeLectura("palabra ".repeat(600)), 3);
});
