export const MARCA_CASA = "{{casa}}";

/**
 * Parte el cuerpo Markdown en dos mitades donde está la marca `{{casa}}`
 * (el bloque promocional va entre ellas). Sin marca, todo queda en `antes`
 * y el bloque se pone al final. Si la marca está repetida, solo cuenta la
 * primera y las demás se quitan para que nunca se vea literal.
 */
export function partirCuerpo(cuerpo: string): { antes: string; despues: string; conMarca: boolean } {
  const i = cuerpo.indexOf(MARCA_CASA);
  if (i === -1) return { antes: cuerpo.trim(), despues: "", conMarca: false };
  const antes = cuerpo.slice(0, i).trim();
  const despues = cuerpo.slice(i + MARCA_CASA.length).split(MARCA_CASA).join("").trim();
  return { antes, despues, conMarca: true };
}

/** Minutos de lectura (≈200 palabras/min), mínimo 1. */
export function minutosDeLectura(texto: string): number {
  const palabras = texto.replace(MARCA_CASA, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(palabras / 200));
}
