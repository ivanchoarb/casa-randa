export interface EventoPanama {
  slug: string; categoria: string; zona: "ciudad" | "interior";
  nombre: { es: string; en: string }; descripcion: { es: string; en: string };
  lugar: string; fechaInicio: string; fechaFin?: string; confirmada: boolean;
  urlOficial?: string; noticiaSlug?: string;
}

interface Fila {
  slug: string; categoria: string; zona: "ciudad" | "interior";
  nombre_es: string; nombre_en: string; descripcion_es: string; descripcion_en: string;
  lugar: string; fecha_inicio: string; fecha_fin: string | null; confirmada: boolean;
  url_oficial: string | null; noticia_slug: string | null;
}

export function esProximo(evento: Pick<EventoPanama, "fechaInicio" | "fechaFin">, hoy: string): boolean {
  return (evento.fechaFin ?? evento.fechaInicio) >= hoy;
}

export function agruparPorMes(eventos: EventoPanama[]): { mes: string; eventos: EventoPanama[] }[] {
  const grupos: { mes: string; eventos: EventoPanama[] }[] = [];
  for (const evento of [...eventos].sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))) {
    const mes = evento.fechaInicio.slice(0, 7);
    if (grupos.at(-1)?.mes !== mes) grupos.push({ mes, eventos: [] });
    grupos[grupos.length - 1].eventos.push(evento);
  }
  return grupos;
}

export async function obtenerEventosProximos(hoy = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Panama", year: "numeric", month: "2-digit", day: "2-digit",
}).format(new Date())): Promise<EventoPanama[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hoy) || Number.isNaN(Date.parse(`${hoy}T00:00:00Z`)) || new Date(`${hoy}T00:00:00Z`).toISOString().slice(0, 10) !== hoy) {
    throw new Error("Fecha inválida; usa YYYY-MM-DD");
  }
  const { supabaseClient } = await import("@/lib/supabase-client");
  const { data, error } = await supabaseClient.from("eventos_panama")
    .select("slug,categoria,zona,nombre_es,nombre_en,descripcion_es,descripcion_en,lugar,fecha_inicio,fecha_fin,confirmada,url_oficial,noticia_slug")
    .eq("publicado", true)
    .or(`fecha_fin.gte.${hoy},and(fecha_fin.is.null,fecha_inicio.gte.${hoy})`)
    .order("fecha_inicio", { ascending: true }).returns<Fila[]>();
  if (error) throw new Error(`No se pudieron leer los eventos: ${error.message}`);
  return (data ?? []).map(f => ({
    slug: f.slug, categoria: f.categoria, zona: f.zona,
    nombre: { es: f.nombre_es, en: f.nombre_en }, descripcion: { es: f.descripcion_es, en: f.descripcion_en },
    lugar: f.lugar, fechaInicio: f.fecha_inicio, fechaFin: f.fecha_fin ?? undefined,
    confirmada: f.confirmada, urlOficial: f.url_oficial ?? undefined, noticiaSlug: f.noticia_slug ?? undefined,
  }));
}
