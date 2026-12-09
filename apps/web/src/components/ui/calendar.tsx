"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./calendar.module.css";

/** Devuelve true para los días que no se pueden elegir. */
export type CalendarDateMatcher = (date: Date) => boolean;

export interface CalendarText { prev: string; next: string; today: string }

export interface CalendarProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  /** Primer día del mes que se muestra. */
  month: Date;
  onMonthChange: (month: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  disabledDates?: CalendarDateMatcher;
  locale?: string;
  /** Agrega el botón "Hoy" en el encabezado. */
  showToday?: boolean;
  text?: Partial<CalendarText>;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

/** 0 = domingo. Usa la preferencia del idioma si el navegador la expone. */
function firstDayOf(locale: string) {
  try {
    const l = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const first = (l.getWeekInfo?.() ?? l.weekInfo)?.firstDay;
    if (first) return first % 7;
  } catch {}
  return locale.startsWith("en") ? 0 : 1;
}

export function Calendar({ value, onChange, month, onMonthChange, minDate, maxDate, disabledDates, locale = "en-US", showToday, text }: CalendarProps) {
  const t: CalendarText = { prev: "Previous month", next: "Next month", today: "Today", ...text };
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const today = startOfDay(new Date());
  const min = minDate && startOfDay(minDate), max = maxDate && startOfDay(maxDate);
  const isOff = (d: Date) => !!((min && d < min) || (max && d > max) || disabledDates?.(d));

  const y = month.getFullYear(), m = month.getMonth();
  const first = new Date(y, m, 1);
  const firstDay = firstDayOf(locale);
  const offset = (first.getDay() - firstDay + 7) % 7;
  const total = new Date(y, m + 1, 0).getDate();
  const days = Array.from({ length: total }, (_, i) => new Date(y, m, i + 1));
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + ((firstDay + i) % 7)));
  const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
  const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const title = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const dayLabel = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  // Una sola parada de tabulación en la cuadrícula: la fecha elegida, hoy o el primer día libre.
  const stop =
    (value && value.getFullYear() === y && value.getMonth() === m && !isOff(value) ? value : null) ??
    (today.getFullYear() === y && today.getMonth() === m && !isOff(today) ? today : null) ??
    days.find((d) => !isOff(d)) ??
    days[0]!;

  const prevOff = !!min && new Date(y, m, 0) < min;
  const nextOff = !!max && new Date(y, m + 1, 1) > max;

  useEffect(() => {
    if (!pendingFocus.current) return;
    rootRef.current?.querySelector<HTMLElement>(`[data-date="${pendingFocus.current}"]`)?.focus({ preventScroll: true });
    pendingFocus.current = null;
  }, [month]);

  const move = (target: Date) => {
    if (target.getFullYear() !== y || target.getMonth() !== m) {
      pendingFocus.current = iso(target);
      onMonthChange(monthStart(target));
    } else {
      rootRef.current?.querySelector<HTMLElement>(`[data-date="${iso(target)}"]`)?.focus({ preventScroll: true });
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, date: Date) => {
    const col = (date.getDay() - firstDay + 7) % 7;
    const step =
      event.key === "ArrowLeft" ? addDays(date, -1) :
      event.key === "ArrowRight" ? addDays(date, 1) :
      event.key === "ArrowUp" ? addDays(date, -7) :
      event.key === "ArrowDown" ? addDays(date, 7) :
      event.key === "Home" ? addDays(date, -col) :
      event.key === "End" ? addDays(date, 6 - col) :
      event.key === "PageUp" ? new Date(date.getFullYear(), date.getMonth() - (event.shiftKey ? 12 : 1), Math.min(date.getDate(), 28)) :
      event.key === "PageDown" ? new Date(date.getFullYear(), date.getMonth() + (event.shiftKey ? 12 : 1), Math.min(date.getDate(), 28)) :
      null;
    if (!step) return;
    event.preventDefault();
    move(step);
  };

  const pickToday = () => {
    if (isOff(today)) onMonthChange(monthStart(today));
    else onChange?.(today);
  };

  return (
    <div ref={rootRef} className={styles.calendar}>
      <div className={styles.header}>
        <button type="button" className={styles.nav} aria-label={t.prev} aria-disabled={prevOff} onClick={() => { if (!prevOff) onMonthChange(new Date(y, m - 1, 1)); }}>
          <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className={styles.title} aria-live="polite">{title}</span>
        {showToday && <button type="button" className={styles.todayBtn} onClick={pickToday}>{t.today}</button>}
        <button type="button" className={styles.nav} aria-label={t.next} aria-disabled={nextOff} onClick={() => { if (!nextOff) onMonthChange(new Date(y, m + 1, 1)); }}>
          <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <div data-present className={styles.panel}>
        <div className={styles.grid} role="grid" aria-label={title}>
          {weekdays.map((d) => <span key={d.getDay()} className={styles.weekday} role="columnheader" aria-label={long.format(d)}>{narrow.format(d)}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`b${i}`} aria-hidden="true" />)}
          {days.map((d) => {
            const off = isOff(d), selected = sameDay(d, value);
            return (
              <button
                key={iso(d)}
                type="button"
                role="gridcell"
                data-date={iso(d)}
                data-today={sameDay(d, today) || undefined}
                aria-selected={selected}
                aria-disabled={off}
                aria-label={dayLabel.format(d)}
                tabIndex={sameDay(d, stop) ? 0 : -1}
                className={styles.day}
                onClick={() => { if (!off) onChange?.(d); }}
                onKeyDown={(e) => onKeyDown(e, d)}
              >
                {d.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
