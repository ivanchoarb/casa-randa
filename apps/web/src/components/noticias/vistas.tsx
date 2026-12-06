import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteHeader } from "@/components/ui/SiteHeader";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { obtenerNoticia, obtenerNoticias, type Noticia } from "@/lib/noticias";
import { minutosDeLectura, partirCuerpo } from "@/lib/noticias-cuerpo";
import { fechaLarga, rangoFechas, rutaAgenda, rutaIndice, rutaNoticia, rutaHome, SITE_URL, tieneIdioma, type Idioma } from "@/lib/rutas-blog";
import { BarraCotizar } from "./BarraCotizar";
import { BloqueCasa } from "./BloqueCasa";
import { Cuerpo } from "./Cuerpo";
import { nombreCategoria, TEXTOS } from "./etiquetas";
import { FiltroNoticias } from "./FiltroNoticias";
import { JsonLd } from "./JsonLd";
import { Preguntas } from "./Preguntas";
import { ProgresoLectura } from "./ProgresoLectura";
import { TarjetaNoticia } from "./TarjetaNoticia";
import { TarjetasCifras } from "./TarjetasCifras";

const ORG = { "@type": "Organization", name: "Casa Randa", url: SITE_URL };

export async function VistaIndice({ lang }: { lang: Idioma }) {
  const t = TEXTOS[lang];
  const todas = (await obtenerNoticias()).filter((n) => tieneIdioma(n, lang));
  const [destacada, ...resto] = todas;
  const titulo = lang === "es" ? "Noticias y eventos en Panamá" : "News and events in Panama";
  const intro =
    lang === "es"
      ? "Lo que se viene en Panamá: ferias, congresos, deportes y festivales que llenan la ciudad, y cómo alojar a tu grupo completo."
      : "What is coming up in Panama: fairs, conferences, sports and festivals that fill the city, and how to host your whole group.";
  return (
    <>
      <SiteHeader />
      <main className="flex-1 pt-[60px] md:pt-[68px]">
        <div className="bg-[var(--night)] text-[var(--on-dark)]">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
            <h1 className="text-fluid-h2 font-[family-name:var(--font-display)] font-bold">{titulo}</h1>
            <p className="mt-4 max-w-2xl text-[var(--on-dark-2)]">{intro}</p>
            <Link
              href={rutaAgenda(lang)}
              className="mt-6 inline-block rounded-sm border border-[var(--lamp-fill)] px-5 py-2.5 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--lamp-fill)] transition-colors duration-200 hover:bg-[var(--lamp-fill)] hover:text-[var(--night)]"
            >
              {t.verAgenda} →
            </Link>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-6 py-14 sm:py-16">
          {todas.length === 0 ? (
            <div className="mx-auto max-w-xl py-10 text-center">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">{t.vacioTitulo}</h2>
              <p className="mt-3 text-[var(--ink-2)]">{t.vacioTexto}</p>
              <Link href={rutaAgenda(lang)} className="mt-6 inline-block font-[family-name:var(--font-display)] font-bold text-[var(--caoba)] underline underline-offset-4">
                {t.verAgenda} →
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <TarjetaNoticia noticia={destacada} lang={lang} destacada />
              </div>
              {resto.length > 0 && (
                <FiltroNoticias
                  lang={lang}
                  items={resto.map((n) => ({ id: n.slug, categoria: n.categoria, nodo: <TarjetaNoticia noticia={n} lang={lang} /> }))}
                />
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter />
      <JsonLd
        datos={[
          {
            "@context": "https://schema.org", "@type": "CollectionPage", name: titulo, description: intro, inLanguage: lang,
            url: `${SITE_URL}${rutaIndice(lang)}`, isPartOf: { "@type": "WebSite", name: "Casa Randa", url: SITE_URL },
            mainEntity: { "@type": "ItemList", itemListElement: todas.map((n, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}${rutaNoticia(lang, n.slug)}`, name: n.titulo[lang] })) },
          },
          {
            "@context": "https://schema.org", "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: t.inicio, item: `${SITE_URL}${rutaHome(lang) === "/" ? "" : rutaHome(lang)}` },
              { "@type": "ListItem", position: 2, name: t.noticias, item: `${SITE_URL}${rutaIndice(lang)}` },
            ],
          },
        ]}
      />
    </>
  );
}

/** Carga la noticia para una URL de idioma; redirige o 404 según corresponda. */
export async function cargarNoticia(slug: string, lang: Idioma): Promise<Noticia> {
  const n = await obtenerNoticia(slug);
  if (!n) notFound();
  if (!tieneIdioma(n, lang)) {
    const otro: Idioma = lang === "es" ? "en" : "es";
    // Sin texto en este idioma: el interruptor de idioma no debe llevar a un
    // 404, pero tampoco se duplica contenido de otro idioma en esta URL.
    if (tieneIdioma(n, otro)) redirect(rutaNoticia(otro, slug));
    notFound();
  }
  return n;
}

export async function VistaArticulo({ lang, noticia }: { lang: Idioma; noticia: Noticia }) {
  const t = TEXTOS[lang];
  const { antes, despues, conMarca } = partirCuerpo(noticia.cuerpo[lang]);
  const minutos = minutosDeLectura(noticia.cuerpo[lang]);
  const relacionadas = (await obtenerNoticias())
    .filter((n) => n.slug !== noticia.slug && tieneIdioma(n, lang))
    .sort((a, b) => Number(b.categoria === noticia.categoria) - Number(a.categoria === noticia.categoria))
    .slice(0, 3);
  const url = `${SITE_URL}${rutaNoticia(lang, noticia.slug)}`;
  const preguntas = noticia.preguntas.filter((q) => q.p[lang].trim() && q.r[lang].trim());
  const imagen = noticia.imagenPortada ?? `${url}/opengraph-image`;

  const datos: object[] = [
    {
      "@context": "https://schema.org", "@type": "NewsArticle",
      headline: (noticia.metaTitulo[lang] || noticia.titulo[lang]).slice(0, 110),
      description: noticia.metaDescripcion[lang] || noticia.resumen[lang],
      image: [imagen], datePublished: noticia.publicadaEn, dateModified: noticia.actualizadaEn,
      inLanguage: lang, mainEntityOfPage: url, articleSection: nombreCategoria(noticia.categoria, lang),
      author: ORG, publisher: ORG,
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: t.inicio, item: `${SITE_URL}${rutaHome(lang) === "/" ? "" : rutaHome(lang)}` },
        { "@type": "ListItem", position: 2, name: t.noticias, item: `${SITE_URL}${rutaIndice(lang)}` },
        { "@type": "ListItem", position: 3, name: noticia.titulo[lang], item: url },
      ],
    },
  ];
  if (preguntas.length > 0) {
    datos.push({
      "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: preguntas.map((q) => ({ "@type": "Question", name: q.p[lang], acceptedAnswer: { "@type": "Answer", text: q.r[lang] } })),
    });
  }

  return (
    <>
      <ProgresoLectura />
      <SiteHeader />
      <main className="flex-1 pt-[60px] md:pt-[68px]">
        <article>
          <header className="bg-[var(--night)] text-[var(--on-dark)]">
            <div className="mx-auto max-w-3xl px-6 pt-12 pb-10 sm:pt-16">
              <nav aria-label="breadcrumb" className="text-sm text-[var(--on-dark-2)]">
                <Link href={rutaIndice(lang)} className="underline underline-offset-4">{t.noticias}</Link>
                <span aria-hidden> / </span>
                <span>{nombreCategoria(noticia.categoria, lang)}</span>
              </nav>
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-[clamp(2rem,5vw,3.25rem)] leading-[1.08] font-bold">{noticia.titulo[lang]}</h1>
              <p className="mt-5 text-lg text-[var(--on-dark-2)]">{noticia.resumen[lang]}</p>
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--on-dark-2)]">
                {noticia.fechaEventoInicio && (
                  <span className="font-semibold text-[var(--on-dark)]">
                    <span aria-hidden>📅 </span>
                    {rangoFechas(noticia.fechaEventoInicio, noticia.fechaEventoFin, lang)}
                    {noticia.lugar ? ` · ${noticia.lugar}` : ""}
                  </span>
                )}
                <span>{t.minLectura(minutos)}</span>
                <time dateTime={noticia.publicadaEn}>{t.publicado} {fechaLarga(noticia.publicadaEn.slice(0, 10), lang)}</time>
              </p>
            </div>
          </header>

          {noticia.imagenPortada && (
            <div className="mx-auto -mt-px max-w-5xl px-0 sm:px-6">
              <div className="relative aspect-[16/9] overflow-hidden bg-[var(--night-2)] sm:rounded-sm">
                <Image src={noticia.imagenPortada} alt={noticia.imagenPortadaAlt[lang] || noticia.titulo[lang]} fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
              </div>
            </div>
          )}

          <div className="mx-auto max-w-3xl px-6 py-10 sm:py-14">
            <TarjetasCifras cifras={noticia.datosClave} lang={lang} />
            <Cuerpo texto={antes} />
            {(conMarca || antes) && <BloqueCasa lang={lang} />}
            {despues && <Cuerpo texto={despues} />}
            <Preguntas preguntas={noticia.preguntas} lang={lang} />
          </div>
        </article>

        {relacionadas.length > 0 && (
          <section className="border-t border-[var(--ink)]/10 bg-[var(--panel)]">
            <div className="mx-auto max-w-6xl px-6 py-14">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">{t.sigueLeyendo}</h2>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {relacionadas.map((n) => <TarjetaNoticia key={n.slug} noticia={n} lang={lang} />)}
              </div>
              <Link href={rutaAgenda(lang)} className="mt-8 inline-block font-[family-name:var(--font-display)] font-bold text-[var(--caoba)] underline underline-offset-4">
                {t.verAgenda} →
              </Link>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
      <BarraCotizar lang={lang} />
      <JsonLd datos={datos} />
    </>
  );
}
