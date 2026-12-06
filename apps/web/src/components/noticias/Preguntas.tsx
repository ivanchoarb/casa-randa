import type { Noticia } from "@/lib/noticias";
import type { Idioma } from "@/lib/rutas-blog";
import { TEXTOS } from "./etiquetas";

export function Preguntas({ preguntas, lang }: { preguntas: Noticia["preguntas"]; lang: Idioma }) {
  const items = preguntas.filter((q) => q.p[lang].trim() && q.r[lang].trim());
  if (items.length === 0) return null;
  return (
    <section className="mt-12" aria-labelledby="faq">
      <h2 id="faq" className="font-[family-name:var(--font-display)] text-2xl font-bold">{TEXTOS[lang].preguntas}</h2>
      <div className="mt-4 divide-y divide-[var(--ink)]/12 border-y border-[var(--ink)]/12">
        {items.map((q) => (
          <details key={q.p[lang]} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold marker:hidden">
              {q.p[lang]}
              <span aria-hidden className="text-xl text-[var(--caoba)] transition-transform duration-200 group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-[var(--ink-2)]">{q.r[lang]}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
