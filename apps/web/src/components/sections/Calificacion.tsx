"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

// Datos de las fichas de Airbnb y Vrbo (capturas de Ivan). Actualizar a mano
// cuando cambien. Vrbo puntúa sobre 10: se divide entre 2 para igualar a Airbnb.
// El acumulado pondera por número de reseñas (Airbnb: 24 según su ficha).
const AIRBNB_N = 24;
const VRBO_N = 6;
const AIRBNB_GENERAL = 4.92;
const VRBO_GENERAL = 10 / 2;
const acumulado = (a: number, v: number | null) =>
  v === null ? a : (a * AIRBNB_N + v * VRBO_N) / (AIRBNB_N + VRBO_N);

const GENERAL = acumulado(AIRBNB_GENERAL, VRBO_GENERAL);

// Barras: parte de reseñas con 5 y con 4 estrellas. Airbnb: 4,92 con 24
// reseñas = 2 de 4 estrellas y 22 de 5; las 6 de Vrbo son 10/10 (5 estrellas).
const P5 = (22 + VRBO_N) / (AIRBNB_N + VRBO_N);
const BARRAS = [
  { n: 5, pct: P5 * 100 },
  { n: 4, pct: (1 - P5) * 100 },
  { n: 3, pct: 0 },
  { n: 2, pct: 0 },
  { n: 1, pct: 0 },
];

// Vrbo no puntúa exactitud ni precio: ahí vale solo Airbnb.
const CATEGORIAS = [
  { es: "Limpieza", en: "Cleanliness", v: acumulado(5.0, 10 / 2) },
  { es: "Exactitud", en: "Accuracy", v: acumulado(5.0, null) },
  { es: "Check-in", en: "Check-in", v: acumulado(5.0, 10 / 2) },
  { es: "Comunicación", en: "Communication", v: acumulado(5.0, 10 / 2) },
  { es: "Ubicación", en: "Location", v: acumulado(4.8, 9.4 / 2) },
  { es: "Precio", en: "Value", v: acumulado(5.0, null) },
];

/** Rama de laurel dibujada aquí (no se copian los laureles de Airbnb): hojas
 *  alternas a ambos lados de un tallo curvo, calculadas sobre la curva. */
const P = [[34, 6], [4, 36], [4, 80], [36, 106]] as const; // bézier cúbica
const en = (t: number) => {
  const u = 1 - t;
  const f = (i: 0 | 1) => u ** 3 * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t ** 3 * P[3][i];
  const d = (i: 0 | 1) => 3 * u * u * (P[1][i] - P[0][i]) + 6 * u * t * (P[2][i] - P[1][i]) + 3 * t * t * (P[3][i] - P[2][i]);
  return { x: f(0), y: f(1), ang: (Math.atan2(d(1), d(0)) * 180) / Math.PI };
};
const HOJAS = [0.08, 0.2, 0.34, 0.48, 0.62, 0.76, 0.88].flatMap((t, i) => {
  const { x, y, ang } = en(t);
  return [-1, 1].map((lado) => ({ x, y, rot: ang + lado * 50, k: i, lado }));
});

function Laurel({ espejo = false }: { espejo?: boolean }) {
  return (
    <svg viewBox="-12 0 64 112" aria-hidden="true" className={`h-20 w-auto shrink-0 sm:h-28 lg:h-36 ${espejo ? "-scale-x-100" : ""}`}>
      <path d={`M${P[0]} C ${P[1]} ${P[2]} ${P[3]}`} fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeLinecap="round" />
      {HOJAS.map((h) => (
        <ellipse
          key={`${h.k}${h.lado}`} cx="0" cy="-7" rx="4.2" ry="8.5" fill="var(--ink)" opacity={0.82}
          transform={`translate(${h.x} ${h.y}) rotate(${h.rot + 90})`}
        />
      ))}
    </svg>
  );
}


// Iconos de trazo propios (en lugar de emojis, que cambian según el sistema).
const ICONOS: Record<string, ReactNode> = {
  Limpieza: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  Exactitud: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.5" /></>,
  "Check-in": <><circle cx="7.5" cy="16.5" r="3.5" /><path d="M10 14l10-10M16 8l3 3M13.5 10.5l2 2" /></>,
  Comunicación: <path d="M4 5h16v11H9l-5 4z" />,
  Ubicación: <><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  Precio: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.2" /></>,
};
function Icono({ nombre }: { nombre: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-5 size-8" fill="none" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {ICONOS[nombre]}
    </svg>
  );
}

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

/** Cuenta de 0 al valor cuando entra en pantalla (una vez). Sin movimiento si
 *  el usuario lo pidió; el valor final ya viene en el HTML del servidor. */
function ContarHasta({ valor, formato, duracion = 1400 }: { valor: number; formato: (n: number) => string; duracion?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [mostrado, setMostrado] = useState(valor);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let seguro: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const paso = (ahora: number) => {
        const t = Math.min((ahora - t0) / duracion, 1);
        setMostrado(valor * (1 - (1 - t) ** 4)); // ease-out fuerte
        if (t < 1) raf = requestAnimationFrame(paso);
      };
      setMostrado(0);
      raf = requestAnimationFrame(paso);
      // Si la pestaña pausa los fotogramas, el valor final igual queda exacto.
      seguro = setTimeout(() => setMostrado(valor), duracion + 80);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); clearTimeout(seguro); };
  }, [valor, duracion]);
  return <span ref={ref}>{formato(mostrado)}</span>;
}

const COLORES = ["#dff3e4", "#f5e1f3", "#e0ecfb", "#fbecd3", "#fbe0dc"];

function TarjetaResena({ r, es }: { r: (typeof RESENAS)[number]; es: boolean }) {
  const [abierta, setAbierta] = useState(false);
  const texto = es ? r.es : r.en;
  const larga = texto.length > 130;
  return (
    <figure>
      <figcaption className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-full font-semibold"
          style={{ background: COLORES[r.quien.length % COLORES.length] }}
        >
          {r.quien[0]}
        </span>
        <span className="leading-tight">
          <span className="block font-semibold">{r.quien}</span>
          <span className="block text-sm text-[var(--ink-2)]">{r.lugar !== "Vrbo" ? (es ? r.lugar : (r.lugarEn ?? r.lugar)) : "Vrbo"}</span>
        </span>
      </figcaption>
      <p className="mt-4 text-sm text-[var(--ink-2)]">
        <span className="tracking-[0.15em] text-[var(--ink)]" role="img" aria-label={es ? "5 estrellas" : "5 stars"}>★★★★★</span>
        {" · "}{es ? r.cuando[0] : r.cuando[1]} · {es ? r.tipo[0] : r.tipo[1]} · {r.p}
      </p>
      <blockquote className={`mt-3 leading-relaxed ${abierta ? "" : "line-clamp-4 md:line-clamp-none"}`}>{texto}</blockquote>
      {larga && !abierta && (
        <button type="button" onClick={() => setAbierta(true)} className="mt-2 font-semibold underline underline-offset-2 md:hidden">
          {es ? "Muestra más" : "Show more"}
        </button>
      )}
    </figure>
  );
}

export function Calificacion() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const num = (n: number, d: number) => n.toFixed(d).replace(".", es ? "," : ".");
  const carrusel = useRef<HTMLUListElement>(null);
  const mover = (dir: 1 | -1) => {
    const el = carrusel.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section aria-labelledby="calificacion" className="bg-[var(--ground)]">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 sm:gap-6">
            <Laurel />
            <p className="font-[family-name:var(--font-body)] text-[clamp(4.5rem,2.5rem+9vw,9rem)] font-bold leading-none tracking-[-0.03em] tabular-nums">
              <ContarHasta valor={GENERAL} formato={(n) => num(n, 2)} duracion={1800} />
            </p>
            <Laurel espejo />
          </div>
          <h2 id="calificacion" className="mt-4 text-xl font-semibold">
            {es ? "Favorito entre huéspedes" : "Guest favorite"}
          </h2>
          <p className="mx-auto mt-2 max-w-[48ch] text-[var(--ink-2)]">
            {es
              ? `Calificación acumulada de Airbnb (${num(AIRBNB_GENERAL, 2)} de 5) y Vrbo (10/10), ponderada por número de reseñas.`
              : `Combined rating from Airbnb (${num(AIRBNB_GENERAL, 2)} out of 5) and Vrbo (10/10), weighted by number of reviews.`}
          </p>
        </div>

        <div className="-mx-6 mt-16 flex scroll-pl-6 snap-x snap-mandatory gap-0 overflow-x-auto scroll-smooth overscroll-x-contain border-t border-[var(--ink)]/12 px-6 pt-10 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:border-t-0 lg:px-0 lg:pt-0">
          <div className="w-[56%] shrink-0 snap-start pr-6 sm:w-[34%] lg:w-auto">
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
          {CATEGORIAS.map(({ es: nombre, en, v }) => (
            <div key={nombre} className="w-[42%] shrink-0 snap-start border-l border-[var(--ink)]/12 pl-6 sm:w-[26%] lg:w-auto">
              <p className="font-semibold">{es ? nombre : en}</p>
              <p className="mt-1 tabular-nums"><ContarHasta valor={v * 2} formato={(n) => num(n, 1)} duracion={1400} /></p>
              <Icono nombre={nombre} />
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-[var(--ink-2)]">
          {es ? "Puntajes por categoría sobre 10 (Airbnb sobre 5 × 2, Vrbo sobre 10)." : "Category scores out of 10 (Airbnb out of 5 × 2, Vrbo out of 10)."}
        </p>

        <div className="mt-20">
          <h3 className="font-[family-name:var(--font-display)] text-3xl">{es ? "Dicho por los huéspedes" : "Said by guests"}</h3>
          <ul className="-mx-6 mt-6 flex scroll-pl-6 snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth overscroll-x-contain px-6 pb-6 [scrollbar-width:none]">
            {TEMAS.map((t) => (
              <li key={t.es} className="flex shrink-0 snap-start items-center rounded-2xl border border-[var(--ink)]/12 px-5 py-3.5">
                <span className="font-semibold">{es ? t.es : t.en}</span>
                <span className="ml-2 text-[var(--ink-2)] tabular-nums">{t.n}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex items-center justify-between">
          <h3 className="text-xl font-semibold">{es ? `${22 + VRBO_N} de ${AIRBNB_N + VRBO_N} reseñas son de cinco estrellas` : `${22 + VRBO_N} of ${AIRBNB_N + VRBO_N} reviews are five stars`}</h3>
          <div className="hidden gap-2 md:flex">
            {([-1, 1] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => mover(dir)}
                aria-label={dir < 0 ? (es ? "Reseñas anteriores" : "Previous reviews") : (es ? "Más reseñas" : "More reviews")}
                className="flex size-10 items-center justify-center rounded-full border border-[var(--ink)]/15 text-lg transition-transform duration-150 hover:bg-[var(--panel)] active:scale-95"
              >
                {dir < 0 ? "‹" : "›"}
              </button>
            ))}
          </div>
        </div>
        <ul ref={carrusel} className="-mx-6 mt-6 flex scroll-pl-6 snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth overscroll-x-contain px-6 pb-4 [scrollbar-width:none] md:mx-0 md:scroll-pl-0 md:gap-10 md:px-0">
          {RESENAS.map((r) => (
            <li key={r.p + r.quien} className="w-[82%] shrink-0 snap-start md:w-[44%] lg:w-[31%]">
              <TarjetaResena r={r} es={es} />
            </li>
          ))}
        </ul>

        <a
          href="https://www.airbnb.com.co/rooms/1006046649002816318"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-10 block rounded-xl bg-[var(--panel)] px-6 py-4 text-center font-semibold transition-transform duration-150 active:scale-[0.98]"
        >
          {es ? "Ver todas las reseñas en Airbnb" : "See all reviews on Airbnb"}
        </a>
      </div>
    </section>
  );
}
