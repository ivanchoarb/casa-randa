"use client";

import Image from "next/image";
import { DIST } from "@casa-randa/data";
import { RevelarFoto } from "@/components/ui/Revelar";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

// Hitos documentados de la Zona del Canal. No se fija un año de fundación
// para Diablo Heights porque esa fecha no está confirmada.
const HISTORIA = [
  { year: "1903", es: "El tratado Hay–Bunau–Varilla crea la Zona del Canal.", en: "The Hay–Bunau–Varilla Treaty creates the Canal Zone." },
  { year: "1914", es: "Se inaugura el Canal; llegan miles de familias a operarlo.", en: "The Canal opens; thousands of families arrive to run it." },
  { year: "1930–50", yearEn: "1930s–50s", es: "El Canal construye Diablo Heights y barrios vecinos: madera pensada para el clima.", en: "The Canal builds Diablo Heights and nearby townsites: wood built for the climate." },
  { year: "1977", es: "Los tratados Torrijos–Carter fijan la devolución del Canal.", en: "The Torrijos–Carter Treaties set the Canal's return." },
  { year: "1999", es: "Panamá toma control del Canal; Diablo Heights se integra a la ciudad.", en: "Panama takes control of the Canal; Diablo Heights becomes part of the city." },
  { year: "Hoy", yearEn: "Today", es: "Barrio residencial y tranquilo; la casa se conserva casi intacta.", en: "A quiet residential neighborhood; the house remains almost untouched." },
] as { year: string; yearEn?: string; es: string; en: string }[];

export function Barrio() {
  const { lang, t } = useLanguage();
  const es = lang === "es";
  const km = (n: number) => n.toString().replace(".", es ? "," : ".");

  return (
    <section id="barrio" aria-labelledby="el-barrio" className="bg-[var(--panel)]">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02] lg:col-span-6">
            <span id="el-barrio">{es ? "El barrio" : "The neighborhood"}</span>
          </h2>
          <p className="max-w-[46ch] text-lg leading-relaxed text-[var(--ink-2)] lg:col-span-6 lg:pt-3">
            {es
              ? "Una de las quintas de madera que el Canal levantó sobre las esclusas: entablado verde, pisos de caoba. Un barrio residencial entre el Canal y la ciudad vieja."
              : "One of the wooden quarters the Canal built above the locks: sage siding, mahogany floors. A residential neighborhood between the Canal and the old city."}
          </p>
        </div>

        <div className="mt-16 grid gap-12 sm:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">{es ? "A cuánto queda" : "How far things are"}</h3>
            <ul className="mt-6 divide-y divide-[var(--ink)]/12 border-y border-[var(--ink)]/12">
              {DIST.map((d) => (
                <li key={d.es} className="flex items-baseline gap-3 py-3.5">
                  <span className="flex-1">{t(d)}</span>
                  <span className="font-semibold tabular-nums">{km(d.km)} km</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-[var(--ink-2)]">
              {es ? "Distancias en línea recta desde la casa, en Calle Hecker 5624." : "Straight-line distances from the house at Calle Hecker 5624."}
            </p>
          </div>

          <RevelarFoto className="lg:col-span-7">
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--ink)]/8">
                <Image
                  src="/images/fachada-diablo-heights.jpg"
                  alt={es ? "Fachada de madera verde de Casa Randa con balcón de caoba y hamaca" : "Green wooden front of Casa Randa with a mahogany balcony and hammock"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 640px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--ink-2)]">
                {es
                  ? "La fachada sobre Calle Hecker: revestimiento de madera, portones de caoba y el balcón del segundo piso."
                  : "The front on Calle Hecker: wood siding, mahogany gates and the second-floor balcony."}
              </figcaption>
            </figure>
          </RevelarFoto>
        </div>

        <div className="mt-20 sm:mt-28">
          <h3 className="text-2xl font-semibold tracking-[-0.02em]">
            {es ? "De la Zona del Canal a un barrio de la ciudad" : "From the Canal Zone to a city neighborhood"}
          </h3>
          <ol className="mt-8 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
            {HISTORIA.map((h) => (
              <li key={h.year} className="border-t border-[var(--ink)]/30 pt-3">
                <b className="block text-xl font-semibold tabular-nums">{es ? h.year : (h.yearEn ?? h.year)}</b>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{es ? h.es : h.en}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
