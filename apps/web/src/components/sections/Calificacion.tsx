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

// Temas que Airbnb agrupa en las reseñas (captura de Ivan), con el número de
// menciones. Se omiten Wifi, TV y Aire acondicionado (2 menciones c/u).
const TEMAS = [
  { es: "Hospitalidad", en: "Hospitality", n: 13 },
  { es: "Comodidad", en: "Comfort", n: 8 },
  { es: "Espacios interiores", en: "Interior spaces", n: 8 },
  { es: "Limpieza", en: "Cleanliness", n: 6 },
  { es: "Familiar", en: "Family-friendly", n: 6 },
  { es: "Baño", en: "Bathroom", n: 5 },
  { es: "En la cercanía", en: "Nearby", n: 4 },
];

// Reseñas de Airbnb, textuales y recortadas a oraciones completas.
// Las de 5 estrellas. Inglés: traducción propia.
const RESENAS = [
  {
    quien: "Stephanie", lugar: "Weston, Florida", cuando: ["octubre de 2026", "October 2026"], tipo: ["Con niños", "With kids"],
    es: "¡Un alojamiento increíble! Lo mejor son los propietarios: son muy serviciales, alojaron a mi enorme familia y ofrecieron opciones excelentes y asequibles de comida, experiencias, transporte, etc. Podían encargarse de todo por ti. Me hospedaría aquí de nuevo.",
    en: "An incredible place! The best part is the owners: they are very helpful, hosted my huge family and offered excellent, affordable options for food, experiences, transport and more. They could take care of everything for you. I'd stay here again.",
  },
  {
    quien: "Tiffany", lugar: "Grand Prairie, Texas", cuando: ["octubre de 2026", "October 2026"], tipo: ["En grupo", "Group"],
    es: "Este fue un alojamiento excelente para alquilar para mi viaje con amigas. Había mucho espacio para las 10 y todas teníamos nuestra propia cama.",
    en: "This was an excellent place to rent for my trip with friends. There was plenty of room for all 10 of us and we each had our own bed.",
  },
  {
    quien: "Mario", lugar: "Sacramento, California", cuando: ["junio de 2026", "June 2026"], tipo: ["En grupo", "Group"],
    es: "Qué alojamiento tan increíble para albergar a nuestra familia extragrande. Nuestros anfitriones fueron de gran ayuda y siempre respondieron; no podríamos haber pedido más.",
    en: "What an incredible place for our extra-large family. Our hosts were a great help and always answered; we couldn't have asked for more.",
  },
  {
    quien: "Dana", lugar: "Nineveh, Indiana", cuando: ["febrero de 2026", "February 2026"], tipo: ["En grupo", "Group"],
    es: "La casa fue perfecta para nuestras necesidades. Estaba extremadamente limpio y muy acogedor. Las habitaciones son muy espaciosas y cómodas.",
    en: "The house was perfect for our needs. It was extremely clean and very cozy. The rooms are very spacious and comfortable.",
  },
  {
    quien: "Theodosia", lugar: "4 años en Airbnb", lugarEn: "4 years on Airbnb", cuando: ["marzo de 2026", "March 2026"], tipo: ["En grupo", "Group"],
    es: "Lugar increíblemente encantador con mucho espacio, habitaciones y camas. Las ubicaciones son de fácil acceso al Canal de Panamá, Gamboa, etc. Barrio tranquilo con buenas opciones para comer cerca.",
    en: "Incredibly charming place with lots of space, rooms and beds. Locations are easy to reach from the Panama Canal, Gamboa, etc. Quiet neighborhood with good places to eat nearby.",
  },
  {
    quien: "Astrid Milixa", lugar: "3 meses en Airbnb", lugarEn: "3 months on Airbnb", cuando: ["octubre de 2026", "October 2026"], tipo: ["En grupo", "Group"],
    es: "Nuestra experiencia fue muy bonita y nos sentimos muy a gusto durante toda la estadía. Nos vamos muy agradecidos, con una linda experiencia y con gusto de volver en otra ocasión.",
    en: "Our experience was lovely and we felt very comfortable throughout the stay. We leave very grateful, with a lovely experience and glad to come back another time.",
  },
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

        <Revelar className="mt-16">
          <p className="font-semibold">{es ? "Lo que más mencionan los huéspedes" : "What guests mention most"}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {TEMAS.map((t) => (
              <li key={t.es} className="rounded-full border border-[var(--ink)]/15 px-4 py-1.5 text-sm">
                {es ? t.es : t.en} <span className="ml-1 text-[var(--ink-2)] tabular-nums">{t.n}</span>
              </li>
            ))}
          </ul>
        </Revelar>

        <ul className="mt-14 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {RESENAS.map((r) => (
            <li key={r.quien}>
              <Revelar as="figure">
                <p className="text-sm tracking-[0.2em]" role="img" aria-label={es ? "5 estrellas" : "5 stars"}>★★★★★</p>
                <blockquote className="mt-3 leading-relaxed">{es ? r.es : r.en}</blockquote>
                <figcaption className="mt-4 text-sm text-[var(--ink-2)]">
                  <span className="font-semibold text-[var(--ink)]">{r.quien}</span>
                  {" · "}{es ? r.lugar : (r.lugarEn ?? r.lugar)}
                  <br />
                  {es ? r.cuando[0] : r.cuando[1]} · {es ? r.tipo[0] : r.tipo[1]}
                </figcaption>
              </Revelar>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
