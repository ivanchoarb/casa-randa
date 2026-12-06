import Link from "next/link";
import { nombreCategoria } from "@/components/noticias/etiquetas";
import type { EventoPanama } from "@/lib/eventos";
import { rangoFechas, rutaNoticia, type Idioma } from "@/lib/rutas-blog";

const T = {
  es: { porConfirmar: "Fecha por confirmar", proximo: "Próximo evento", ciudad: "Ciudad de Panamá", interior: "Interior del país", leer: "Leer el artículo →", oficial: "Sitio oficial ↗" },
  en: { porConfirmar: "Date to be confirmed", proximo: "Next event", ciudad: "Panama City", interior: "Outside the city", leer: "Read the article →", oficial: "Official site ↗" },
} as const;

export function TarjetaEvento({ evento, lang, proximo, conArticulo }: { evento: EventoPanama; lang: Idioma; proximo: boolean; conArticulo: boolean }) {
  const t = T[lang];
  const f = new Date(`${evento.fechaInicio}T12:00:00`);
  const dia = f.getDate();
  const mesCorto = f.toLocaleDateString(lang === "es" ? "es-PA" : "en-US", { month: "short", timeZone: "America/Panama" }).replace(".", "");
  return (
    <article className="grid grid-cols-[4.25rem_1fr] gap-4 py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-6" id={evento.slug}>
      <div className="text-center" aria-hidden>
        <p className="font-[family-name:var(--font-display)] text-4xl leading-none font-bold tabular-nums text-[var(--caoba)] sm:text-5xl">{dia}</p>
        <p className="mt-1 text-xs font-semibold tracking-widest text-[var(--ink-2)] uppercase">{mesCorto}</p>
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {proximo && <span className="rounded-sm bg-[var(--caoba)] px-2 py-0.5 font-bold text-white">{t.proximo}</span>}
          <span className="font-[family-name:var(--font-display)] font-semibold tracking-wide text-[var(--caoba)] uppercase">{nombreCategoria(evento.categoria, lang)}</span>
          <span className="rounded-sm border border-[var(--ink)]/20 px-2 py-0.5 text-[var(--ink-2)]">{evento.zona === "ciudad" ? t.ciudad : t.interior}</span>
          {!evento.confirmada && <span className="rounded-sm bg-[var(--ink)]/10 px-2 py-0.5 font-semibold">{t.porConfirmar}</span>}
        </div>
        <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">{evento.nombre[lang]}</h3>
        <p className="mt-1 text-sm font-semibold">
          <time dateTime={evento.fechaInicio}>{rangoFechas(evento.fechaInicio, evento.fechaFin, lang)}</time>
          {evento.lugar && <span className="font-normal text-[var(--ink-2)]"> · {evento.lugar}</span>}
        </p>
        {evento.descripcion[lang] && <p className="mt-2 text-[var(--ink-2)]">{evento.descripcion[lang]}</p>}
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
          {conArticulo && evento.noticiaSlug && (
            <Link href={rutaNoticia(lang, evento.noticiaSlug)} className="text-[var(--caoba)] underline underline-offset-4">{t.leer}</Link>
          )}
          {evento.urlOficial && (
            <a href={evento.urlOficial} target="_blank" rel="noopener noreferrer nofollow" className="text-[var(--ink-2)] underline underline-offset-4">{t.oficial}</a>
          )}
        </div>
      </div>
    </article>
  );
}
