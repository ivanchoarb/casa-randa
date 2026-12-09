"use client";

import { FiltroVidrio, useRefracta } from "@/components/ui/LiquidGlass";
import glass from "@/components/ui/liquid-glass.module.css";
import styles from "./hero-reserva.module.css";
import { MIN_NIGHTS } from "@casa-randa/pricing";
import { DatePicker } from "@/components/ui/DatePicker";
import { PaxSelect } from "@/components/ui/PaxSelect";
import { useBooking } from "@/lib/booking/BookingProvider";
import { hoy, toDate, toIso } from "@/lib/booking/fechas";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

/**
 * Barra de reserva del Hero: fechas y huéspedes. Comparte el estado con el
 * cotizador de "La reserva" (BookingProvider), así lo que se elige aquí ya
 * aparece allá. El botón lleva a esa sección.
 */
export function HeroReserva() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { checkIn, checkOut, pax, setCheckIn, setCheckOut, setPax } = useBooking();
  const refracta = useRefracta();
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
    <div data-refracta={refracta || undefined} className={`${glass.vidrio} ${styles.glass} mt-6 grid max-w-3xl grid-cols-2 gap-3 rounded-3xl p-4 sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end`}>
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
