"use client";

import { useState, type ReactNode } from "react";
import { nombreCategoria } from "@/components/noticias/etiquetas";
import type { Idioma } from "@/lib/rutas-blog";

export interface ItemAgenda { id: string; categoria: string; zona: "ciudad" | "interior"; mes: string; nodo: ReactNode }

// Todo el HTML de la agenda llega renderizado desde el servidor (indexable);
// aquí solo se filtra por categoría y zona, sin recargar.
export function FiltroAgenda({
  lang, meses, items, bloque,
}: {
  lang: Idioma;
  meses: { mes: string; titulo: string }[];
  items: ItemAgenda[];
  bloque: ReactNode;
}) {
  const [categoria, setCategoria] = useState("todas");
  const [soloCiudad, setSoloCiudad] = useState(false);
  const categorias = Array.from(new Set(items.map((i) => i.categoria)));
  const visibles = items.filter((i) => (categoria === "todas" || i.categoria === categoria) && (!soloCiudad || i.zona === "ciudad"));
  const es = lang === "es";
  const btn = (activo: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors duration-200 ${
      activo ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--panel)]" : "border-[var(--ink)]/25 text-[var(--ink-2)] hover:border-[var(--ink)]"
    }`;
  let bloqueMostrado = false;
  return (
    <>
      <div className="mb-10 space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={es ? "Filtrar por categoría" : "Filter by category"}>
          <button type="button" aria-pressed={categoria === "todas"} onClick={() => setCategoria("todas")} className={btn(categoria === "todas")}>
            {es ? "Todos" : "All"}
          </button>
          {categorias.map((c) => (
            <button key={c} type="button" aria-pressed={categoria === c} onClick={() => setCategoria(c)} className={btn(categoria === c)}>
              {nombreCategoria(c, lang)}
            </button>
          ))}
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[var(--ink-2)]">
          <input type="checkbox" checked={soloCiudad} onChange={(e) => setSoloCiudad(e.target.checked)} className="accent-[var(--caoba)]" />
          {es ? "Solo en Ciudad de Panamá" : "Panama City only"}
        </label>
      </div>

      {visibles.length === 0 && <p className="py-10 text-[var(--ink-2)]">{es ? "No hay eventos con esos filtros." : "No events match those filters."}</p>}

      <div className="space-y-12">
        {meses.map(({ mes, titulo }) => {
          const delMes = visibles.filter((i) => i.mes === mes);
          if (delMes.length === 0) return null;
          const mostrarBloque = !bloqueMostrado;
          bloqueMostrado = true;
          return (
            <section key={mes} aria-labelledby={`mes-${mes}`}>
              <h2 id={`mes-${mes}`} className="border-b-2 border-[var(--caoba)] pb-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                {titulo}
              </h2>
              <ol className="mt-2 divide-y divide-[var(--ink)]/10">
                {delMes.map((i) => (
                  <li key={i.id}>{i.nodo}</li>
                ))}
              </ol>
              {mostrarBloque && bloque}
            </section>
          );
        })}
      </div>
    </>
  );
}
