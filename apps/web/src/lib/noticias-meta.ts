import type { Metadata } from "next";
import type { Noticia } from "@/lib/noticias";
import { rutaIndice, rutaNoticia, SITE_URL, tieneIdioma, type Idioma } from "@/lib/rutas-blog";

const OG_LOCALE = { es: "es_PA", en: "en_US" } as const;

export function metadataIndice(lang: Idioma): Metadata {
  const es = lang === "es";
  const title = es ? "Noticias y eventos en Panamá que traen visitantes" : "News and events in Panama that bring visitors";
  const description = es
    ? "Ferias, congresos, deportes y festivales en Panamá: fechas, qué esperar y dónde alojar a tu grupo en Casa Randa, Diablo Heights."
    : "Fairs, conferences, sports and festivals in Panama: dates, what to expect and where to stay with your group at Casa Randa, Diablo Heights.";
  return {
    title,
    description,
    alternates: { canonical: rutaIndice(lang), languages: { es: rutaIndice("es"), en: rutaIndice("en"), "x-default": rutaIndice("es") } },
    openGraph: { title, description, url: `${SITE_URL}${rutaIndice(lang)}`, siteName: "Casa Randa", locale: OG_LOCALE[lang], type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export function metadataNoticia(n: Noticia, lang: Idioma): Metadata {
  const title = n.metaTitulo[lang].trim() || n.titulo[lang];
  const description = n.metaDescripcion[lang].trim() || n.resumen[lang];
  const languages: Record<string, string> = { [lang]: rutaNoticia(lang, n.slug) };
  const otro: Idioma = lang === "es" ? "en" : "es";
  if (tieneIdioma(n, otro)) languages[otro] = rutaNoticia(otro, n.slug);
  languages["x-default"] = tieneIdioma(n, "es") ? rutaNoticia("es", n.slug) : rutaNoticia("en", n.slug);
  return {
    // `absolute`: el título SEO ya se escribió pensando en los 60 caracteres;
    // la plantilla del sitio le sumaría " · Casa Randa" y se cortaría en Google.
    title: { absolute: title },
    description,
    alternates: { canonical: rutaNoticia(lang, n.slug), languages },
    openGraph: {
      title, description, url: `${SITE_URL}${rutaNoticia(lang, n.slug)}`, siteName: "Casa Randa", locale: OG_LOCALE[lang], type: "article",
      publishedTime: n.publicadaEn, modifiedTime: n.actualizadaEn, section: n.categoria,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
