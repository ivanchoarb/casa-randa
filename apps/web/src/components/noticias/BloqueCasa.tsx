import Link from "next/link";
import { rutaHome, type Idioma } from "@/lib/rutas-blog";
import { TEXTOS } from "./etiquetas";

// Tarjeta promocional de Casa Randa dentro del artículo (donde está la marca
// {{casa}} o al final). El id lo usa la barra fija de móvil para saber cuándo
// el lector ya la pasó.
export function BloqueCasa({ lang }: { lang: Idioma }) {
  const t = TEXTOS[lang];
  return (
    <aside id="bloque-casa" className="my-10 overflow-hidden rounded-sm bg-[var(--night)] text-[var(--on-dark)]">
      <div className="p-6 sm:p-8">
        <p className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-widest text-[var(--lamp-fill)] uppercase">Casa Randa</p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">{t.casaTitulo}</h2>
        <p className="mt-3 max-w-prose text-[var(--on-dark-2)]">{t.casaTexto}</p>
        <dl className="mt-6 grid grid-cols-4 gap-2 border-y border-[var(--on-dark-2)]/25 py-4 text-center">
          {t.casaCifras.map(([n, etiqueta]) => (
            <div key={etiqueta}>
              <dt className="font-[family-name:var(--font-display)] text-3xl font-bold tabular-nums text-[var(--on-dark)]">{n}</dt>
              <dd className="mt-1 text-xs text-[var(--on-dark-2)]">{etiqueta}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href={`${rutaHome(lang)}#reservar`}
            className="inline-block rounded-sm bg-[var(--lamp-fill)] px-6 py-3 font-[family-name:var(--font-display)] text-sm font-bold text-[var(--night)] transition-colors duration-200 hover:bg-[var(--lamp-fill-hover)]"
          >
            {t.casaBoton}
          </Link>
          <span className="text-sm text-[var(--on-dark-2)]">{t.casaNota}</span>
        </div>
      </div>
    </aside>
  );
}
