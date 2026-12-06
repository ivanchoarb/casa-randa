import Link from "next/link";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { BloqueCasa } from "@/components/noticias/BloqueCasa";
import { JsonLd } from "@/components/noticias/JsonLd";
import { agruparPorMes, obtenerEventosProximos } from "@/lib/eventos";
import { obtenerNoticias } from "@/lib/noticias";
import { rutaAgenda, rutaHome, rutaIndice, SITE_URL, tieneIdioma, type Idioma } from "@/lib/rutas-blog";
import { FiltroAgenda } from "./FiltroAgenda";
import { TarjetaEvento } from "./TarjetaEvento";

const TXT = {
  es: {
    titulo: "Eventos en Panamá 2027: ferias, congresos y deportes",
    intro: "Calendario de lo que se viene en Panamá, del más próximo al más lejano. Si viajas por uno de estos eventos, Casa Randa aloja a todo tu grupo bajo el mismo techo.",
    aviso: "Las fechas pueden cambiar: confirma siempre con el organizador antes de reservar tu viaje.",
    vacio: "Pronto publicaremos los próximos eventos.",
    noticias: "Leer las noticias",
    inicio: "Inicio",
    nombre: "Eventos en Panamá",
  },
  en: {
    titulo: "Events in Panama 2027: fairs, conferences and sports",
    intro: "A calendar of what is coming up in Panama, from the soonest to the furthest. If you are traveling for one of these events, Casa Randa hosts your whole group under one roof.",
    aviso: "Dates can change: always confirm with the organizer before booking your trip.",
    vacio: "We will publish the upcoming events soon.",
    noticias: "Read the news",
    inicio: "Home",
    nombre: "Events in Panama",
  },
} as const;

export async function VistaAgenda({ lang }: { lang: Idioma }) {
  const t = TXT[lang];
  const [eventos, noticias] = await Promise.all([obtenerEventosProximos(), obtenerNoticias()]);
  const conArticulo = new Set(noticias.filter((n) => tieneIdioma(n, lang)).map((n) => n.slug));
  const grupos = agruparPorMes(eventos);
  const primero = eventos[0]?.slug;
  const meses = grupos.map((g) => ({
    mes: g.mes,
    titulo: new Date(`${g.mes}-01T12:00:00`)
      .toLocaleDateString(lang === "es" ? "es-PA" : "en-US", { month: "long", year: "numeric", timeZone: "America/Panama" })
      .replace(/^./, (c) => c.toUpperCase()),
  }));
  const items = grupos.flatMap((g) =>
    g.eventos.map((e) => ({
      id: e.slug, categoria: e.categoria, zona: e.zona, mes: g.mes,
      nodo: <TarjetaEvento evento={e} lang={lang} proximo={e.slug === primero} conArticulo={conArticulo.has(e.noticiaSlug ?? "")} />,
    })),
  );
  const url = `${SITE_URL}${rutaAgenda(lang)}`;
  const datos = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", name: t.titulo, description: t.intro, inLanguage: lang, url,
      mainEntity: { "@type": "ItemList", itemListElement: eventos.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: `${url}#${e.slug}`, name: e.nombre[lang] })) },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.inicio, item: `${SITE_URL}${rutaHome(lang) === "/" ? "" : rutaHome(lang)}` },
        { "@type": "ListItem", position: 2, name: t.nombre, item: url },
      ],
    },
    // Un Event por evento: Google puede mostrarlos como resultados enriquecidos.
    ...eventos.map((e) => ({
      "@context": "https://schema.org", "@type": "Event", name: e.nombre[lang], description: e.descripcion[lang] || undefined,
      startDate: e.fechaInicio, endDate: e.fechaFin ?? e.fechaInicio, inLanguage: lang,
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: e.lugar || "Panamá", address: { "@type": "PostalAddress", addressLocality: e.lugar || "Panamá", addressCountry: "PA" } },
      url: e.urlOficial ?? `${url}#${e.slug}`,
    })),
  ];
  return (
    <>
      <SiteHeader />
      <main className="flex-1 pt-[60px] md:pt-[68px]">
        <div className="bg-[var(--night)] text-[var(--on-dark)]">
          <div className="mx-auto max-w-4xl px-6 py-16 sm:py-20">
            <h1 className="text-fluid-h2 font-[family-name:var(--font-display)] font-bold">{t.titulo}</h1>
            <p className="mt-4 max-w-2xl text-[var(--on-dark-2)]">{t.intro}</p>
            <p className="mt-3 text-sm text-[var(--on-dark-2)]">{t.aviso}</p>
          </div>
        </div>
        <div className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
          {eventos.length === 0 ? (
            <p className="py-10 text-[var(--ink-2)]">{t.vacio}</p>
          ) : (
            <FiltroAgenda lang={lang} meses={meses} items={items} bloque={<BloqueCasa lang={lang} />} />
          )}
          <Link href={rutaIndice(lang)} className="mt-14 inline-block font-[family-name:var(--font-display)] font-bold text-[var(--caoba)] underline underline-offset-4">
            {t.noticias} →
          </Link>
        </div>
      </main>
      <SiteFooter />
      <JsonLd datos={datos} />
    </>
  );
}
