"use client";

import { Revelar, RevelarLista } from "@/components/ui/Revelar";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

// Datos de la ficha de Airbnb (captura de Ivan). Actualizar a mano cuando
// cambien. Barras: parte de reseñas con 5 y con 4 estrellas.
const GENERAL = 4.92;
const BARRAS = [
  { n: 5, pct: 92 },
  { n: 4, pct: 8 },
  { n: 3, pct: 0 },
  { n: 2, pct: 0 },
  { n: 1, pct: 0 },
];
const CATEGORIAS = [
  { es: "Limpieza", en: "Cleanliness", v: 5.0 },
  { es: "Exactitud", en: "Accuracy", v: 5.0 },
  { es: "Check-in", en: "Check-in", v: 5.0 },
  { es: "Comunicación", en: "Communication", v: 5.0 },
  { es: "Ubicación", en: "Location", v: 4.8 },
  { es: "Precio", en: "Value", v: 5.0 },
];

export function Calificacion() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const num = (n: number, d: number) => n.toFixed(d).replace(".", es ? "," : ".");

  return (
    <section aria-labelledby="calificacion" className="bg-[var(--ground)]">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <Revelar className="text-center">
          <h2 id="calificacion" className="sr-only">
            {es ? "Calificación en Airbnb" : "Airbnb rating"}
          </h2>
          <p className="font-[family-name:var(--font-display)] text-[clamp(5rem,3rem+9vw,9rem)] leading-none tabular-nums">
            {num(GENERAL, 2)}
          </p>
          <p className="mt-4 text-xl font-semibold">{es ? "Favorito entre huéspedes en Airbnb" : "Guest favorite on Airbnb"}</p>
          <p className="mx-auto mt-2 max-w-[44ch] text-[var(--ink-2)]">
            {es
              ? "Airbnb lo otorga según valoraciones, reseñas y fiabilidad del anfitrión."
              : "Airbnb awards it based on ratings, reviews and host reliability."}
          </p>
        </Revelar>

        <RevelarLista as="div" className="mt-16 grid gap-y-10 border-t border-[var(--ink)]/12 pt-10 sm:grid-cols-3 lg:grid-cols-7 lg:gap-0">
          <div className="lg:pr-6">
            <p className="font-semibold">{es ? "Valoración general" : "Overall rating"}</p>
            <ul className="mt-4 space-y-1.5" aria-label={es ? "Reseñas por estrellas" : "Reviews by stars"}>
              {BARRAS.map((b) => (
                <li key={b.n} className="flex items-center gap-2 text-xs text-[var(--ink-2)]">
                  <span className="w-2 tabular-nums">{b.n}</span>
                  <span className="h-1 flex-1 rounded-full bg-[var(--ink)]/10">
                    <span className="block h-full rounded-full bg-[var(--ink)]" style={{ width: `${b.pct}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {CATEGORIAS.map((c) => (
            <div key={c.es} className="lg:border-l lg:border-[var(--ink)]/12 lg:pl-6">
              <p className="font-semibold">{es ? c.es : c.en}</p>
              <p className="mt-1 text-[var(--ink-2)] tabular-nums">{num(c.v, 1)}</p>
            </div>
          ))}
        </RevelarLista>
      </div>
    </section>
  );
}
