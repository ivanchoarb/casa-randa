import type { MetadataRoute } from "next";
import { obtenerLugares } from "@/lib/guia";
import { obtenerNoticias } from "@/lib/noticias";
import { rutaAgenda, rutaIndice, rutaNoticia, SITE_URL, tieneIdioma } from "@/lib/rutas-blog";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const lugares = await obtenerLugares();
  const noticias = await obtenerNoticias();
  return [
    {
      url: "https://randahome.com",
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://randahome.com/en",
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://randahome.com/que-hacer-en-panama",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...lugares.map((p) => ({
      url: `https://randahome.com/que-hacer-en-panama/${p.slug}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    {
      url: "https://randahome.com/tienda",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    ...(["es", "en"] as const).flatMap((lang) => [
      {
        url: `${SITE_URL}${rutaIndice(lang)}`,
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.7,
        alternates: { languages: { es: `${SITE_URL}${rutaIndice("es")}`, en: `${SITE_URL}${rutaIndice("en")}` } },
      },
      {
        url: `${SITE_URL}${rutaAgenda(lang)}`,
        lastModified,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        alternates: { languages: { es: `${SITE_URL}${rutaAgenda("es")}`, en: `${SITE_URL}${rutaAgenda("en")}` } },
      },
    ]),
    // Un artículo solo entra en el idioma en que tiene título y cuerpo; el
    // par de hreflang solo se declara si existe en los dos.
    ...noticias.flatMap((n) =>
      (["es", "en"] as const)
        .filter((lang) => tieneIdioma(n, lang))
        .map((lang) => ({
          url: `${SITE_URL}${rutaNoticia(lang, n.slug)}`,
          lastModified: new Date(n.actualizadaEn),
          changeFrequency: "monthly" as const,
          priority: 0.7,
          ...(tieneIdioma(n, "es") && tieneIdioma(n, "en")
            ? { alternates: { languages: { es: `${SITE_URL}${rutaNoticia("es", n.slug)}`, en: `${SITE_URL}${rutaNoticia("en", n.slug)}` } } }
            : {}),
        })),
    ),
    {
      url: "https://randahome.com/pqrs",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];
}
