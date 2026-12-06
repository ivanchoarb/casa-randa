"use client";

import { useState, type ReactNode } from "react";
import type { Idioma } from "@/lib/rutas-blog";
import { nombreCategoria, TEXTOS } from "./etiquetas";

// Las tarjetas ya vienen renderizadas desde el servidor (HTML indexable);
// aquí solo se muestran u ocultan por categoría.
export function FiltroNoticias({ lang, items }: { lang: Idioma; items: { categoria: string; nodo: ReactNode; id: string }[] }) {
  const [activa, setActiva] = useState<string>("todas");
  const categorias = Array.from(new Set(items.map((i) => i.categoria)));
  const btn = (activo: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors duration-200 ${
      activo ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--panel)]" : "border-[var(--ink)]/25 text-[var(--ink-2)] hover:border-[var(--ink)]"
    }`;
  return (
    <>
      {categorias.length > 1 && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={lang === "es" ? "Filtrar por categoría" : "Filter by category"}>
          <button type="button" aria-pressed={activa === "todas"} onClick={() => setActiva("todas")} className={btn(activa === "todas")}>
            {TEXTOS[lang].todas}
          </button>
          {categorias.map((c) => (
            <button key={c} type="button" aria-pressed={activa === c} onClick={() => setActiva(c)} className={btn(activa === c)}>
              {nombreCategoria(c, lang)}
            </button>
          ))}
        </div>
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <div key={i.id} hidden={activa !== "todas" && i.categoria !== activa} className="contents">
            {activa === "todas" || i.categoria === activa ? i.nodo : null}
          </div>
        ))}
      </div>
    </>
  );
}
