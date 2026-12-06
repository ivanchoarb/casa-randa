import type { Noticia } from "@/lib/noticias";

export type Idioma = "es" | "en";
export const SITE_URL = "https://randahome.com";

// Cada idioma tiene su propia URL, renderizada en el servidor: así Google
// indexa los dos y no solo el español (el cambio de idioma del resto del
// sitio es solo del cliente).
export const rutaIndice = (lang: Idioma) => (lang === "es" ? "/noticias" : "/en/news");
export const rutaNoticia = (lang: Idioma, slug: string) => `${rutaIndice(lang)}/${slug}`;
export const rutaAgenda = (lang: Idioma) => (lang === "es" ? "/eventos-panama" : "/en/events");
export const rutaHome = (lang: Idioma) => (lang === "es" ? "/" : "/en");

/** Una noticia existe en un idioma solo si tiene título y cuerpo en él. */
export const tieneIdioma = (n: Noticia, lang: Idioma) => n.titulo[lang].trim() !== "" && n.cuerpo[lang].trim() !== "";

/** Misma página en el otro idioma (para el interruptor de idioma), o null. */
export function rutaPar(pathname: string): string | null {
  const pares: [string, string][] = [
    ["/noticias", "/en/news"],
    ["/eventos-panama", "/en/events"],
  ];
  for (const [es, en] of pares) {
    if (pathname === es) return en;
    if (pathname === en) return es;
    if (pathname.startsWith(`${es}/`)) return en + pathname.slice(es.length);
    if (pathname.startsWith(`${en}/`)) return es + pathname.slice(en.length);
  }
  return null;
}

/** Idioma que impone la URL, o null si la página no depende de la ruta. */
export function idiomaDeRuta(pathname: string): Idioma | null {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en";
  if (pathname === "/noticias" || pathname.startsWith("/noticias/") || pathname === "/eventos-panama") return "es";
  return null;
}

export function fechaLarga(iso: string, lang: Idioma) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(lang === "es" ? "es-PA" : "en-US", {
    day: "numeric", month: "long", year: "numeric", timeZone: "America/Panama",
  });
}

export function rangoFechas(inicio: string, fin: string | undefined, lang: Idioma) {
  if (!fin || fin === inicio) return fechaLarga(inicio, lang);
  const a = new Date(`${inicio}T12:00:00`), b = new Date(`${fin}T12:00:00`);
  const loc = lang === "es" ? "es-PA" : "en-US";
  const mismoMes = a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  if (mismoMes) {
    const mes = a.toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "America/Panama" });
    return lang === "es" ? `${a.getDate()} al ${b.getDate()} de ${mes}` : `${mes.split(" ")[0]} ${a.getDate()}–${b.getDate()}, ${a.getFullYear()}`;
  }
  return `${fechaLarga(inicio, lang)} – ${fechaLarga(fin, lang)}`;
}
