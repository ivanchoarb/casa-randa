import { supabaseClient } from "@/lib/supabase-client";

type Bilingue = { es: string; en: string };
export interface Noticia {
  slug: string; categoria: string; titulo: Bilingue; resumen: Bilingue; cuerpo: Bilingue;
  imagenPortada?: string; imagenPortadaAlt: Bilingue; metaTitulo: Bilingue; metaDescripcion: Bilingue;
  datosClave: { valor: string; etiqueta: Bilingue }[];
  preguntas: { p: Bilingue; r: Bilingue }[];
  actualizadaEn: string; lugar: string; fechaEventoInicio?: string; fechaEventoFin?: string; publicadaEn: string;
}
interface Fila {
  slug: string; categoria: string; titulo_es: string; titulo_en: string; resumen_es: string; resumen_en: string;
  cuerpo_es: string; cuerpo_en: string; imagen_portada: string | null;
  imagen_portada_alt_es: string; imagen_portada_alt_en: string;
  meta_titulo_es: string; meta_titulo_en: string; meta_descripcion_es: string; meta_descripcion_en: string;
  datos_clave: { valor: string; etiqueta_es: string; etiqueta_en: string }[];
  preguntas: { p_es: string; r_es: string; p_en: string; r_en: string }[];
  updated_at: string; lugar: string; fecha_evento_inicio: string | null; fecha_evento_fin: string | null; publicada_en: string;
}
const COLUMNAS = "slug,categoria,titulo_es,titulo_en,resumen_es,resumen_en,cuerpo_es,cuerpo_en,imagen_portada,imagen_portada_alt_es,imagen_portada_alt_en,meta_titulo_es,meta_titulo_en,meta_descripcion_es,meta_descripcion_en,datos_clave,preguntas,updated_at,lugar,fecha_evento_inicio,fecha_evento_fin,publicada_en";
function aNoticia(f: Fila): Noticia {
  return {
    slug: f.slug, categoria: f.categoria, titulo: { es: f.titulo_es, en: f.titulo_en },
    resumen: { es: f.resumen_es, en: f.resumen_en }, cuerpo: { es: f.cuerpo_es, en: f.cuerpo_en },
    imagenPortada: f.imagen_portada ?? undefined,
    imagenPortadaAlt: { es: f.imagen_portada_alt_es, en: f.imagen_portada_alt_en },
    metaTitulo: { es: f.meta_titulo_es, en: f.meta_titulo_en },
    metaDescripcion: { es: f.meta_descripcion_es, en: f.meta_descripcion_en },
    datosClave: f.datos_clave.map(d => ({ valor: d.valor, etiqueta: { es: d.etiqueta_es, en: d.etiqueta_en } })),
    preguntas: f.preguntas.map(p => ({ p: { es: p.p_es, en: p.p_en }, r: { es: p.r_es, en: p.r_en } })),
    actualizadaEn: f.updated_at, lugar: f.lugar, fechaEventoInicio: f.fecha_evento_inicio ?? undefined,
    fechaEventoFin: f.fecha_evento_fin ?? undefined, publicadaEn: f.publicada_en,
  };
}
export async function obtenerNoticias(): Promise<Noticia[]> {
  const { data, error } = await supabaseClient.from("noticias").select(COLUMNAS).eq("publicada", true)
    .order("publicada_en", { ascending: false }).returns<Fila[]>();
  if (error) throw new Error(`No se pudieron leer las noticias: ${error.message}`);
  return (data ?? []).map(aNoticia);
}
export async function obtenerNoticia(slug: string): Promise<Noticia | null> {
  const { data, error } = await supabaseClient.from("noticias").select(COLUMNAS).eq("publicada", true)
    .eq("slug", slug).maybeSingle<Fila>();
  if (error) throw new Error(`No se pudo leer la noticia: ${error.message}`);
  return data ? aNoticia(data) : null;
}
