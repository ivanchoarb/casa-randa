import type { Noticia } from "@/lib/noticias";
import type { Idioma } from "@/lib/rutas-blog";

// Cifras grandes que se leen de un vistazo (datos_clave).
export function TarjetasCifras({ cifras, lang }: { cifras: Noticia["datosClave"]; lang: Idioma }) {
  if (cifras.length === 0) return null;
  return (
    <ul className="my-8 flex flex-wrap gap-3">
      {cifras.map((c) => (
        <li key={`${c.valor}-${c.etiqueta.es}`} className="min-w-[9.5rem] flex-1 basis-[9.5rem] rounded-sm border border-[var(--ink)]/12 bg-[var(--panel)] p-4 sm:p-5">
          <p className="font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-[var(--caoba)] sm:text-3xl">{c.valor}</p>
          <p className="mt-1 text-sm text-[var(--ink-2)]">{c.etiqueta[lang] || c.etiqueta.es}</p>
        </li>
      ))}
    </ul>
  );
}
