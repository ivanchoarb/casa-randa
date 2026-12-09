/** Las fechas viajan como "AAAA-MM-DD" (BookingProvider); los selectores usan Date. */
export const toDate = (iso: string) => (iso ? new Date(`${iso}T00:00:00`) : undefined);

export const toIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Hoy a medianoche, hora local. */
export const hoy = () => new Date(new Date().setHours(0, 0, 0, 0));
