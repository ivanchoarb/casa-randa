import assert from "node:assert/strict";
import { test } from "node:test";
import { slugDesdeTitulo } from "../../../packages/data/src/slug.ts";

test("genera un slug con acentos, ñ, signos y espacios múltiples", () => {
  assert.equal(slugDesdeTitulo("  ¡Panamá!  Niño & café 2027  "), "panama-nino-cafe-2027");
  assert.equal(slugDesdeTitulo("---"), "");
  assert.equal(slugDesdeTitulo(""), "");
});
