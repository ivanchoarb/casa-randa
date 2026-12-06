"use client";

import { SCORES } from "@casa-randa/data";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

interface Testimonial {
  name: string;
  place: string;
  es: string;
  en: string;
}

// Citas reales de Airbnb, traducidas/recortadas — no se inventa contenido,
// solo se acorta. Actualizar a mano cuando Ivan mande capturas nuevas (ver
// docs/coordinacion-agentes.md). La primera es la que se muestra grande.
const TESTIMONIALS: Testimonial[] = [
  {
    name: "Naia",
    place: "España",
    es: "Fue increíble venir a compartir en esta casa. La pasamos increíble y pudimos disfrutar y descansar cómodamente. ¡Volveremos el próximo año si nos lo permiten!",
    en: "It was amazing to come share this house. We had an incredible time and could enjoy and rest comfortably. We'll be back next year if they let us!",
  },
  {
    name: "Tonisha",
    place: "Bloomfield, Connecticut",
    es: "La casa era preciosa, espaciosa y cómoda, y la zona tranquila y apacible. La anfitriona fue extremadamente complaciente y fácil de contactar durante toda la estadía. Cada habitación tenía baño privado.",
    en: "The house was beautiful, spacious and comfortable, and the area was quiet and peaceful. The host was extremely accommodating and easy to reach throughout our stay. Every room had its own bathroom.",
  },
  {
    name: "Nestor",
    place: "Waldwick, Nueva Jersey",
    es: "Diana fue muy amable, servicial y fácil de tratar. El alojamiento estaba limpio, cómodo, y me sentí como en casa. Sin duda me hospedaría aquí de nuevo.",
    en: "Diana was very kind, helpful and easy to deal with. The place was clean, comfortable, and I felt right at home. I'd definitely stay here again.",
  },
];

export function Reviews() {
  const { lang, t } = useLanguage();
  const es = lang === "es";
  const num = (n: number, d = 1) => n.toFixed(d).replace(".", es ? "," : ".");
  const [principal, ...otras] = TESTIMONIALS;
  const perfectas = SCORES.filter((s) => s.v === 5).map((s) => t(s).toLowerCase());
  const ubicacion = SCORES.find((s) => s.v < 5);

  return (
    <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <blockquote className="lg:col-span-8">
          <p className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1rem+2vw,2.5rem)] leading-[1.2] tracking-[-0.01em]">
            «{es ? principal.es : principal.en}»
          </p>
          <footer className="mt-6 text-[var(--ink-2)]">
            {principal.name}, {principal.place}
          </footer>
        </blockquote>

        <div className="space-y-4 text-[var(--ink-2)] lg:col-span-4 lg:pt-4">
          <p className="font-[family-name:var(--font-display)] text-5xl leading-none text-[var(--ink)] tabular-nums">
            {num(4.89, 2)}
            <span className="ml-2 text-xl text-[var(--ink-2)]">{es ? "de 5" : "out of 5"}</span>
          </p>
          <p>
            {es
              ? `En 19 reseñas de Airbnb. ${perfectas.slice(0, -1).join(", ")} y ${perfectas.at(-1)} sacaron ${num(5)} en todas; ${ubicacion ? t(ubicacion).toLowerCase() : "ubicación"}, ${num(ubicacion?.v ?? 4.9)}.`
              : `Across 19 Airbnb reviews. ${perfectas.slice(0, -1).join(", ")} and ${perfectas.at(-1)} scored ${num(5)} in every one; ${ubicacion ? t(ubicacion).toLowerCase() : "location"}, ${num(ubicacion?.v ?? 4.9)}.`}
          </p>
          <p className="text-sm">
            {es
              ? "Diana es Superanfitriona en Airbnb desde hace tres años. Marquelda recibe a cada grupo en la puerta."
              : "Diana has been an Airbnb Superhost for three years. Marquelda meets every group at the door."}
          </p>
        </div>
      </div>

      <div className="mt-16 grid gap-10 border-t border-[var(--ink)]/12 pt-10 sm:grid-cols-2 sm:gap-14">
        {otras.map((item) => (
          <blockquote key={item.name}>
            <p className="leading-relaxed">«{es ? item.es : item.en}»</p>
            <footer className="mt-3 text-sm text-[var(--ink-2)]">
              {item.name}, {item.place}
            </footer>
          </blockquote>
        ))}
      </div>
    </div>
  );
}
