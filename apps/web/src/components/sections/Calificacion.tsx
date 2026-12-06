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
// Vrbo (captura de Ivan): 10/10 con 6 reseñas verificadas.
const VRBO = [
  { es: "Limpieza", en: "Cleanliness", v: "10" },
  { es: "Check-in", en: "Check-in", v: "10" },
  { es: "Comunicación", en: "Communication", v: "10" },
  { es: "Ubicación", en: "Location", v: "9.4" },
];

const TEMAS = [
  { es: "Hospitalidad", en: "Hospitality", n: 13 },
  { es: "Comodidad", en: "Comfort", n: 8 },
  { es: "Espacios interiores", en: "Interior spaces", n: 8 },
  { es: "Limpieza", en: "Cleanliness", n: 6 },
  { es: "Familiar", en: "Family-friendly", n: 6 },
  { es: "Baño", en: "Bathroom", n: 5 },
  { es: "En la cercanía", en: "Nearby", n: 4 },
];

// Reseñas de Airbnb y Vrbo, textuales y recortadas a oraciones completas.
// Las de Vrbo estaban en inglés: la versión en español es traducción propia.
const RESENAS = [
  {
    p: "Airbnb", quien: "Stephanie", lugar: "Weston, Florida", cuando: ["octubre de 2026", "October 2026"], tipo: ["Con niños", "With kids"],
    es: "¡Un alojamiento increíble! Lo mejor son los propietarios: son muy serviciales, alojaron a mi enorme familia y ofrecieron opciones excelentes y asequibles de comida, experiencias, transporte, etc. Podían encargarse de todo por ti. Me hospedaría aquí de nuevo.",
    en: "An incredible place! The best part is the owners: they are very helpful, hosted my huge family and offered excellent, affordable options for food, experiences, transport and more. They could take care of everything for you. I'd stay here again.",
  },
  {
    p: "Airbnb", quien: "Tiffany", lugar: "Grand Prairie, Texas", cuando: ["octubre de 2026", "October 2026"], tipo: ["En grupo", "Group"],
    es: "Este fue un alojamiento excelente para alquilar para mi viaje con amigas. Había mucho espacio para las 10 y todas teníamos nuestra propia cama.",
    en: "This was an excellent place to rent for my trip with friends. There was plenty of room for all 10 of us and we each had our own bed.",
  },
  {
    p: "Airbnb", quien: "Mario", lugar: "Sacramento, California", cuando: ["junio de 2026", "June 2026"], tipo: ["En grupo", "Group"],
    es: "Qué alojamiento tan increíble para albergar a nuestra familia extragrande. Nuestros anfitriones fueron de gran ayuda y siempre respondieron; no podríamos haber pedido más.",
    en: "What an incredible place for our extra-large family. Our hosts were a great help and always answered; we couldn't have asked for more.",
  },
  {
    p: "Airbnb", quien: "Dana", lugar: "Nineveh, Indiana", cuando: ["febrero de 2026", "February 2026"], tipo: ["En grupo", "Group"],
    es: "La casa fue perfecta para nuestras necesidades. Estaba extremadamente limpio y muy acogedor. Las habitaciones son muy espaciosas y cómodas.",
    en: "The house was perfect for our needs. It was extremely clean and very cozy. The rooms are very spacious and comfortable.",
  },
  {
    p: "Airbnb", quien: "Theodosia", lugar: "4 años en Airbnb", lugarEn: "4 years on Airbnb", cuando: ["marzo de 2026", "March 2026"], tipo: ["En grupo", "Group"],
    es: "Lugar increíblemente encantador con mucho espacio, habitaciones y camas. Las ubicaciones son de fácil acceso al Canal de Panamá, Gamboa, etc. Barrio tranquilo con buenas opciones para comer cerca.",
    en: "Incredibly charming place with lots of space, rooms and beds. Locations are easy to reach from the Panama Canal, Gamboa, etc. Quiet neighborhood with good places to eat nearby.",
  },
  {
    p: "Airbnb", quien: "Astrid Milixa", lugar: "3 meses en Airbnb", lugarEn: "3 months on Airbnb", cuando: ["octubre de 2026", "October 2026"], tipo: ["En grupo", "Group"],
    es: "Nuestra experiencia fue muy bonita y nos sentimos muy a gusto durante toda la estadía. Nos vamos muy agradecidos, con una linda experiencia y con gusto de volver en otra ocasión.",
    en: "Our experience was lovely and we felt very comfortable throughout the stay. We leave very grateful, with a lovely experience and glad to come back another time.",
  },
  {
    p: "Vrbo", quien: "Billy F.", lugar: "Vrbo", cuando: ["abril de 2026", "April 2026"], tipo: ["En grupo", "Group"],
    es: "Gran casa para un grupo grande, una familia numerosa o varias familias. El barrio es tranquilo. La anfitriona es muy atenta y responde rápido a las preguntas.",
    en: "Great home for a large group, large family or multiple families. The neighborhood is quiet. The host is very attentive and responds to questions quickly.",
  },
  {
    p: "Vrbo", quien: "Ken S.", lugar: "Vrbo", cuando: ["abril de 2025", "April 2025"], tipo: ["En grupo", "Group"],
    es: "Nos encantó nuestra estadía. Ubicación conveniente. Habitaciones cómodas, cada una con su propio baño. Buenos lugares para pasar el rato los 10, dentro y fuera.",
    en: "We loved our stay at this property. Convenient location. Comfortable rooms each with their own bathroom. Great places for the 10 of us to hang out inside and out.",
  },
  {
    p: "Vrbo", quien: "Robin S.", lugar: "Vrbo", cuando: ["mayo de 2025", "May 2025"], tipo: ["En grupo", "Group"],
    es: "Fue un gran lugar para alojarse con un grupo de personas. Ubicación conveniente.",
    en: "This was a great place to stay with a group of people. Convenient location.",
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
          <p className="mt-10 text-lg">
            <span className="font-semibold">Vrbo</span>{" "}
            <span className="font-[family-name:var(--font-display)] text-3xl tabular-nums">10/10</span>{" "}
            <span className="text-[var(--ink-2)]">
              {es ? "Excepcional · 6 reseñas verificadas" : "Exceptional · 6 verified reviews"}
            </span>
          </p>
          <p className="mt-2 text-sm text-[var(--ink-2)] tabular-nums">
            {VRBO.map((c) => `${es ? c.es : c.en} ${es ? c.v.replace(".", ",") : c.v}`).join(" · ")}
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
            <li key={r.p + r.quien}>
              <Revelar as="figure">
                <p className="text-sm tracking-[0.2em]" role="img" aria-label={es ? "5 estrellas" : "5 stars"}>★★★★★</p>
                <blockquote className="mt-3 leading-relaxed">{es ? r.es : r.en}</blockquote>
                <figcaption className="mt-4 text-sm text-[var(--ink-2)]">
                  <span className="font-semibold text-[var(--ink)]">{r.quien}</span>
                  {r.lugar !== "Vrbo" && <>{" · "}{es ? r.lugar : (r.lugarEn ?? r.lugar)}</>}
                  <br />
                  {es ? r.cuando[0] : r.cuando[1]} · {es ? r.tipo[0] : r.tipo[1]} · {r.p}
                </figcaption>
              </Revelar>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
