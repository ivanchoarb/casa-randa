import assert from "node:assert/strict";
import { test } from "node:test";
import { rutaPar, idiomaDeRuta, rangoFechas } from "../src/lib/rutas-blog.ts";

test("rutaPar enlaza cada página con su par en el otro idioma", () => {
  assert.equal(rutaPar("/noticias"), "/en/news");
  assert.equal(rutaPar("/en/news"), "/noticias");
  assert.equal(rutaPar("/noticias/ironman-x"), "/en/news/ironman-x");
  assert.equal(rutaPar("/en/news/ironman-x"), "/noticias/ironman-x");
  assert.equal(rutaPar("/eventos-panama"), "/en/events");
  assert.equal(rutaPar("/en/events"), "/eventos-panama");
  assert.equal(rutaPar("/tienda"), null);
});

test("idiomaDeRuta", () => {
  assert.equal(idiomaDeRuta("/en"), "en");
  assert.equal(idiomaDeRuta("/en/news/x"), "en");
  assert.equal(idiomaDeRuta("/noticias/x"), "es");
  assert.equal(idiomaDeRuta("/eventos-panama"), "es");
  assert.equal(idiomaDeRuta("/tienda"), null);
});

test("rangoFechas", () => {
  assert.equal(rangoFechas("2027-04-06", "2027-04-08", "es"), "6 al 8 de abril de 2027");
  assert.equal(rangoFechas("2027-04-06", "2027-04-08", "en"), "April 6–8, 2027");
  assert.match(rangoFechas("2027-02-28", undefined, "es"), /28 de febrero de 2027/);
});
