"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rutaHome, type Idioma } from "@/lib/rutas-blog";
import { TEXTOS } from "./etiquetas";

// Barra fija inferior solo en móvil: aparece cuando el lector ya pasó el
// bloque de Casa Randa (o si el artículo no lo trae a la vista) y se oculta
// mientras ese bloque está en pantalla, para no taparlo ni repetirlo.
export function BarraCotizar({ lang }: { lang: Idioma }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const bloque = document.getElementById("bloque-casa");
    if (!bloque) return;
    // rootMargin: el encabezado fijo tapa ~70px de arriba, así que el bloque
    // cuenta como "ya pasado" apenas queda debajo de él.
    const obs = new IntersectionObserver(
      ([e]) => setVisible(!e.isIntersecting && e.boundingClientRect.bottom < 80),
      { rootMargin: "-70px 0px 0px 0px" },
    );
    obs.observe(bloque);
    return () => obs.disconnect();
  }, []);
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--on-dark-2)]/25 bg-[var(--night)] py-3 pr-20 pl-4 transition-transform duration-300 motion-reduce:transition-none md:hidden ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      aria-hidden={!visible}
    >
      <Link
        href={`${rutaHome(lang)}#reservar`}
        tabIndex={visible ? 0 : -1}
        className="block rounded-sm bg-[var(--lamp-fill)] py-3 text-center font-[family-name:var(--font-display)] text-sm font-bold text-[var(--night)]"
      >
        {TEXTOS[lang].cotizar}
      </Link>
    </div>
  );
}
