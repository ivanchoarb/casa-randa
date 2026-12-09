"use client";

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
  const entrada = toDate(checkIn);
  const salidaMin = new Date((entrada ?? hoy()).getTime());
  salidaMin.setDate(salidaMin.getDate() + MIN_NIGHTS);
  const locale = es ? "es" : "en-US";
  const text = es
    ? { prev: "Mes anterior", next: "Mes siguiente", today: "Hoy", clear: "Borrar", selected: "Elegida:", choose: "Elija un día", calendar: "calendario" }
    : undefined;
  const placeholder = es ? "Elegir fecha" : "Pick a date";

  return (
    <div className="mt-6 grid max-w-3xl grid-cols-2 gap-3 rounded-2xl bg-[var(--ground)] p-4 text-[var(--ink)] sm:grid-cols-[1fr_1fr_8rem_auto] sm:items-end">
      <DatePicker label={es ? "Entrada" : "Check-in"} value={entrada} onChange={(d) => d && setCheckIn(toIso(d))} minDate={hoy()} locale={locale} text={text} placeholder={placeholder} side="top" />
      <DatePicker label={es ? "Salida" : "Check-out"} value={toDate(checkOut)} onChange={(d) => d && setCheckOut(toIso(d))} minDate={salidaMin} locale={locale} text={text} placeholder={placeholder} side="top" align="end" />
      <div className="flex flex-col gap-1">
        <label htmlFor="hero-pax" className="text-xs tracking-wide text-[var(--ink-2)]">
          {es ? "Huéspedes" : "Guests"}
        </label>
        <PaxSelect
          id="hero-pax"
          value={pax}
          onChange={setPax}
          className="rounded-lg border border-[var(--ink)]/25 bg-[var(--ground)] px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--caoba)] focus:ring-2 focus:ring-[var(--caoba)]/20"
        />
      </div>
      <a
        href="#reserva"
        className="col-span-2 inline-flex items-center justify-center rounded-lg bg-[var(--caoba)] px-5 py-2.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#6a261c] active:scale-[0.98] sm:col-span-1"
      >
        {es ? "Ver disponibilidad" : "Check availability"}
      </a>
    </div>
  );
}
