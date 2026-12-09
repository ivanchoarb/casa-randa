"use client";

import { useSyncExternalStore } from "react";
import styles from "./hero-reserva.module.css";
import { MIN_NIGHTS } from "@casa-randa/pricing";
import { DatePicker } from "@/components/ui/DatePicker";
import { PaxSelect } from "@/components/ui/PaxSelect";
import { useBooking } from "@/lib/booking/BookingProvider";
import { hoy, toDate, toIso } from "@/lib/booking/fechas";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

/**
 * Mapa de desplazamiento: gris al centro (sin deformar) y degradados rojo/azul
 * hacia los bordes, que empujan el fondo como lo haría el canto de una lente.
 * Se estira al tamaño de la barra (preserveAspectRatio="none").
 */
const MAPA = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><defs>` +
    `<linearGradient id="x" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>` +
    `<linearGradient id="y" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>` +
    `<filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs>` +
    `<rect width="400" height="200" fill="#000"/><rect width="400" height="200" fill="url(#y)"/>` +
    `<rect width="400" height="200" fill="url(#x)" style="mix-blend-mode:difference"/>` +
    `<rect x="26" y="26" width="348" height="148" rx="44" fill="hsl(0 0% 50% / .94)" filter="url(#b)"/></svg>`,
);

/** Refracción real (con leve aberración cromática). Solo Chromium la aplica en backdrop-filter. */
function FiltroVidrio() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="vidrio-liquido" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${MAPA}`} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="mapa" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-48" xChannelSelector="R" yChannelSelector="B" result="r" />
        <feColorMatrix in="r" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r1" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-52" xChannelSelector="R" yChannelSelector="B" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g1" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-56" xChannelSelector="R" yChannelSelector="B" result="b" />
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b1" />
        <feBlend in="r1" in2="g1" mode="screen" result="rg" />
        <feBlend in="rg" in2="b1" mode="screen" result="rgb" />
        <feGaussianBlur in="rgb" stdDeviation="0.6" />
      </filter>
    </svg>
  );
}

/**
 * Barra de reserva del Hero: fechas y huéspedes. Comparte el estado con el
 * cotizador de "La reserva" (BookingProvider), así lo que se elige aquí ya
 * aparece allá. El botón lleva a esa sección.
 */
export function HeroReserva() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { checkIn, checkOut, pax, setCheckIn, setCheckOut, setPax } = useBooking();
  // backdrop-filter con url() solo funciona en Chromium; el resto cae al desenfoque simple.
  const refracta = useSyncExternalStore(() => () => {}, () => /Chrome\//.test(navigator.userAgent), () => false);
  const entrada = toDate(checkIn);
  const salidaMin = new Date((entrada ?? hoy()).getTime());
  salidaMin.setDate(salidaMin.getDate() + MIN_NIGHTS);
  const locale = es ? "es" : "en-US";
  const text = es
    ? { prev: "Mes anterior", next: "Mes siguiente", today: "Hoy", clear: "Borrar", selected: "Elegida:", choose: "Elija un día", calendar: "calendario" }
    : undefined;
  const placeholder = es ? "Elegir fecha" : "Pick a date";

  return (
    <>
    {refracta && <FiltroVidrio />}
    <div data-refracta={refracta || undefined} className={`${styles.glass} mt-6 grid max-w-3xl grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end`}>
      <DatePicker label={es ? "Entrada" : "Check-in"} value={entrada} onChange={(d) => d && setCheckIn(toIso(d))} minDate={hoy()} locale={locale} text={text} placeholder={placeholder} side="top" />
      <DatePicker label={es ? "Salida" : "Check-out"} value={toDate(checkOut)} onChange={(d) => d && setCheckOut(toIso(d))} minDate={salidaMin} locale={locale} text={text} placeholder={placeholder} side="top" align="end" />
      <div className="flex flex-col gap-1">
        <label htmlFor="hero-pax" className="text-xs tracking-wide">
          {es ? "Huéspedes" : "Guests"}
        </label>
        <PaxSelect
          id="hero-pax"
          value={pax}
          onChange={setPax}
          className="rounded-lg border px-3 py-2 text-sm outline-none"
        />
      </div>
      <a
        href="#reserva"
        className="col-span-2 inline-flex items-center justify-center rounded-lg bg-white/90 px-5 py-2.5 text-sm font-semibold text-[var(--ink)] shadow-[inset_0_1px_0_rgb(255_255_255)] transition-[background-color,transform] duration-150 hover:bg-white active:scale-[0.98] sm:col-span-1"
      >
        {es ? "Ver disponibilidad" : "Check availability"}
      </a>
    </div>
    </>
  );
}
