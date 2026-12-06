"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { COMMON_EN, COMMON_ES } from "@casa-randa/data";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { useBooking } from "@/lib/booking/BookingProvider";
import { PaxSelect } from "@/components/ui/PaxSelect";
import { openDatePickerOnClick, openDatePickerOnKey, tryOpenPicker } from "@/lib/dom/openDatePicker";

// Pantalla 1 → pantalla 2 según el scroll: la foto enmarcada con la barra
// de reserva de vidrio se desvanece y aparecen los espacios de la casa
// como tarjetas escalonadas. Solo se ancla en pantallas grandes y si no se
// pidió reducir el movimiento; en el resto, las dos pantallas van una
// debajo de la otra (todo el contenido está siempre en el HTML).
const EASE = (t: number) => 1 - Math.pow(1 - t, 3); // ease-out cúbico
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const tramo = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

const ESPACIOS = [
  { src: "/images/sala-principal.jpg", i: 1, es: "Sala principal", en: "Living room", alt: "Sala principal con ventanales al jardín y sofá gris" },
  { src: "/images/patio-cubierto.jpg", i: 5, es: "Patio y BBQ", en: "Patio and barbecue", alt: "Patio cubierto con luces de cadena de noche" },
  { src: "/images/balcon-hamaca.jpg", i: 4, es: "Balcón", en: "Balcony", alt: "Balcón de madera con dos sillones de cuerda" },
] as const;

const glassInput =
  "w-full rounded-[2px] border border-white/25 bg-white/10 px-3 py-2 text-sm text-white [color-scheme:dark] outline-none transition-[border-color,box-shadow] duration-200 focus:border-white/70 focus:ring-2 focus:ring-white/25";

export function Recorrido() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { checkIn, checkOut, pax, setCheckIn, setCheckOut, setPax } = useBooking();
  const salidaRef = useRef<HTMLInputElement>(null);

  const bloqueRef = useRef<HTMLDivElement>(null);
  const capa1Ref = useRef<HTMLDivElement>(null);
  const capa2Ref = useRef<HTMLDivElement>(null);
  const fotoRef = useRef<HTMLDivElement>(null);
  const tarjetasRef = useRef<(HTMLElement | null)[]>([]);
  const [anclado, setAnclado] = useState(false);

  function alCambiarEntrada(valor: string) {
    setCheckIn(valor);
    requestAnimationFrame(() => tryOpenPicker(salidaRef.current));
  }

  useEffect(() => {
    const grande = window.matchMedia("(min-width: 1024px)");
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluar = () => setAnclado(grande.matches && !reducir.matches);
    evaluar();
    grande.addEventListener("change", evaluar);
    reducir.addEventListener("change", evaluar);
    return () => {
      grande.removeEventListener("change", evaluar);
      reducir.removeEventListener("change", evaluar);
    };
  }, []);

  useEffect(() => {
    const bloque = bloqueRef.current;
    const capa1 = capa1Ref.current;
    const capa2 = capa2Ref.current;
    const foto = fotoRef.current;
    if (!bloque || !capa1 || !capa2 || !foto) return;

    // Sin anclaje: se limpian los estilos en línea y queda el apilado normal.
    if (!anclado) {
      for (const el of [capa1, capa2, foto, ...tarjetasRef.current]) el?.removeAttribute("style");
      return;
    }

    let raf = 0;
    const pintar = () => {
      raf = 0;
      const r = bloque.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 0;

      // Pantalla 1: se sostiene y luego se desvanece subiendo y con un
      // poco de desenfoque, para que el cruce no se vea como dos objetos.
      const sale = EASE(tramo(p, 0.3, 0.55));
      capa1.style.opacity = String(1 - sale);
      capa1.style.transform = `translateY(${-14 * sale}px)`;
      capa1.style.filter = sale > 0.01 ? `blur(${(4 * sale).toFixed(2)}px)` : "none";
      capa1.style.pointerEvents = sale > 0.6 ? "none" : "auto";
      foto.style.transform = `scale(${1.05 - 0.05 * EASE(tramo(p, 0, 0.3))})`;

      // Pantalla 2: aparece el fondo y las tarjetas suben una tras otra.
      const entra = EASE(tramo(p, 0.4, 0.6));
      capa2.style.opacity = String(entra);
      capa2.style.pointerEvents = entra > 0.6 ? "auto" : "none";
      tarjetasRef.current.forEach((t, i) => {
        if (!t) return;
        const q = EASE(tramo(p, 0.46 + i * 0.07, 0.74 + i * 0.07));
        t.style.opacity = String(q);
        t.style.transform = `translateY(${(1 - q) * 70}px)`;
      });
    };
    const alScroll = () => {
      if (!raf) raf = requestAnimationFrame(pintar);
    };
    pintar();
    window.addEventListener("scroll", alScroll, { passive: true });
    window.addEventListener("resize", alScroll);
    return () => {
      window.removeEventListener("scroll", alScroll);
      window.removeEventListener("resize", alScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [anclado]);

  const comunes = es ? COMMON_ES : COMMON_EN;
  const cifras: [string, string][] = es
    ? [["6", "habitaciones"], ["6", "baños privados"], ["12", "camas"], ["14", "huéspedes cómodos"], ["4", "autos en el estacionamiento"]]
    : [["6", "bedrooms"], ["6", "private bathrooms"], ["12", "beds"], ["14", "guests comfortably"], ["4", "cars in the parking"]];

  return (
    <div ref={bloqueRef} className={anclado ? "relative h-[270vh]" : "relative"}>
      <div className={anclado ? "sticky top-[68px] h-[calc(100svh-68px)] p-4 sm:p-6" : "p-4 sm:p-6"}>
        <div className={`relative overflow-hidden rounded-[6px] bg-white ${anclado ? "h-full" : ""}`}>
          {/* ── Pantalla 1: foto enmarcada, titular y barra de reserva ── */}
          <div ref={capa1Ref} className={anclado ? "absolute inset-0 will-change-[opacity,transform,filter]" : "relative min-h-[34rem] sm:min-h-[40rem]"}>
            <div ref={fotoRef} className="absolute inset-0 origin-center will-change-transform">
              <Image
                src="/images/fachada-diablo-heights.jpg"
                alt="Fachada de madera verde de Casa Randa con balcón de caoba y hamaca"
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/25" />

            <div className="relative flex h-full min-h-[inherit] flex-col justify-between p-5 pb-28 text-white sm:p-8 sm:pb-36 lg:p-10 lg:pb-36">
              <div>
                <h2 className="max-w-[9.5em] font-[family-name:var(--font-display)] text-[clamp(2.4rem,1.2rem+4.6vw,5rem)] leading-[1.02] tracking-[-0.01em]">
                  {es ? "La casa completa, solo para ustedes." : "The whole house, just for you."}
                </h2>
                <p className="mt-5 max-w-[34ch] text-base leading-relaxed text-white/90 sm:text-lg">
                  {es
                    ? "Seis habitaciones con baño propio en la antigua Zona del Canal."
                    : "Six bedrooms, each with its own bathroom, in the old Canal Zone."}
                </p>
              </div>

              <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
                <dl className="hidden max-w-sm divide-y divide-white/20 border-y border-white/20 text-sm sm:block">
                  {cifras.map(([n, etiqueta]) => (
                    <div key={etiqueta} className="flex items-baseline justify-between gap-6 py-1.5">
                      <dt className="text-white/85">{etiqueta}</dt>
                      <dd className="tabular-nums">{n}</dd>
                    </div>
                  ))}
                </dl>
                <figure className="hidden w-60 overflow-hidden rounded-[6px] border border-white/30 shadow-lg lg:block">
                  <div className="relative aspect-[16/10]">
                    <Image src="/images/sala-principal.jpg" alt="" fill sizes="240px" className="object-cover" />
                  </div>
                  <figcaption className="bg-black/35 px-3 py-2 text-xs text-white backdrop-blur-sm">
                    {es ? "Sigue: la sala principal" : "Next: the living room"}
                  </figcaption>
                </figure>
              </div>
            </div>

            {/* Barra de reserva de vidrio, pegada abajo del marco. */}
            <form
              onSubmit={(e) => e.preventDefault()}
              className="absolute inset-x-3 bottom-3 z-10 grid gap-3 rounded-[6px] border border-white/25 bg-white/12 p-3 backdrop-blur-xl sm:inset-x-5 sm:bottom-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end sm:p-4"
            >
              <label className="grid gap-1 text-xs text-white/85">
                {es ? "Entrada" : "Check-in"}
                <input
                  id="in"
                  type="date"
                  value={checkIn}
                  onChange={(e) => alCambiarEntrada(e.target.value)}
                  onClick={openDatePickerOnClick}
                  onKeyDown={openDatePickerOnKey}
                  className={`${glassInput} cursor-pointer`}
                />
              </label>
              <label className="grid gap-1 text-xs text-white/85">
                {es ? "Salida" : "Check-out"}
                <input
                  id="out"
                  ref={salidaRef}
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  onClick={openDatePickerOnClick}
                  onKeyDown={openDatePickerOnKey}
                  className={`${glassInput} cursor-pointer`}
                />
              </label>
              <label className="grid gap-1 text-xs text-white/85">
                {es ? "Huéspedes" : "Guests"}
                <PaxSelect id="pax" value={pax} onChange={setPax} className={glassInput} />
              </label>
              <a
                href="#reservar"
                className="inline-flex items-center justify-center rounded-[2px] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--ink)] transition-[transform,background-color] duration-150 ease-out hover:bg-white/90 active:scale-[0.97]"
              >
                {es ? "Ver cuánto cuesta" : "See what it costs"}
              </a>
            </form>
          </div>

          {/* ── Pantalla 2: los espacios, en tarjetas escalonadas ── */}
          <div
            ref={capa2Ref}
            className={anclado ? "absolute inset-0 bg-white opacity-0" : "relative border-t border-[var(--ink)]/10"}
            style={anclado ? { pointerEvents: "none" } : undefined}
          >
            <div className="grid h-full gap-10 p-6 sm:p-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:gap-14 lg:p-14">
              <div className="flex flex-col justify-center gap-6">
                <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,1.2rem+3vw,3.5rem)] leading-[1.05] tracking-[-0.01em]">
                  {es ? "Espacios para estar juntos." : "Spaces to be together."}
                </h2>
                <p className="max-w-[40ch] text-lg leading-relaxed text-[var(--ink-2)]">
                  {es
                    ? "Además de las seis habitaciones, el grupo se reúne en la sala, el patio con BBQ y el balcón."
                    : "Besides the six bedrooms, your group gathers in the living room, the patio with barbecue and the balcony."}
                </p>
                <a
                  href="#reservar"
                  className="inline-flex w-fit items-center justify-center rounded-[2px] bg-[var(--caoba)] px-6 py-3 text-sm font-semibold text-white transition-[transform,background-color] duration-150 ease-out hover:bg-[#6a261c] active:scale-[0.97]"
                >
                  {es ? "Ver cuánto cuesta" : "See what it costs"}
                </a>
              </div>

              <ul className="grid gap-6 sm:grid-cols-3 lg:items-center">
                {ESPACIOS.map((e, i) => (
                  <li
                    key={e.src}
                    ref={(el) => {
                      tarjetasRef.current[i] = el;
                    }}
                    className={`will-change-transform ${i === 1 ? "sm:mt-16" : i === 2 ? "sm:mt-6" : ""}`}
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-[6px] bg-[var(--ink)]/8">
                      <Image src={e.src} alt={e.alt} fill sizes="(max-width: 1024px) 100vw, 280px" className="object-cover" />
                    </div>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl">{es ? e.es : e.en}</h3>
                    <p className="mt-1 text-sm leading-snug text-[var(--ink-2)]">{comunes[e.i]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
