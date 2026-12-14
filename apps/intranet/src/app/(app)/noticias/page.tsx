"use client";

import { useState } from "react";
import { useCreate, useDelete, useTable, useUpdate } from "@refinedev/core";
import { slugDesdeTitulo } from "@casa-randa/data";
import { supabaseClient } from "@/lib/supabase-client";

type Categoria = "deporte" | "feria" | "cultura" | "festival" | "congreso" | "gastronomia" | "otro";

// Las mismas categorías que el CHECK de `noticias` (0044).
const CATEGORIAS: { key: Categoria; label: string }[] = [
  { key: "deporte", label: "Deporte" },
  { key: "feria", label: "Feria" },
  { key: "cultura", label: "Cultura" },
  { key: "festival", label: "Festival" },
  { key: "congreso", label: "Congreso" },
  { key: "gastronomia", label: "Gastronomía" },
  { key: "otro", label: "Otro" },
];

interface DatoClave { valor: string; etiqueta_es: string; etiqueta_en: string }
interface Pregunta { p_es: string; r_es: string; p_en: string; r_en: string }

interface Noticia {
  id: string;
  slug: string;
  categoria: Categoria;
  titulo_es: string;
  titulo_en: string;
  resumen_es: string;
  resumen_en: string;
  cuerpo_es: string;
  cuerpo_en: string;
  imagen_portada: string | null;
  lugar: string;
  fecha_evento_inicio: string | null;
  fecha_evento_fin: string | null;
  meta_titulo_es: string;
  meta_titulo_en: string;
  meta_descripcion_es: string;
  meta_descripcion_en: string;
  imagen_portada_alt_es: string;
  imagen_portada_alt_en: string;
  palabra_clave: string;
  datos_clave: DatoClave[];
  preguntas: Pregunta[];
  publicada: boolean;
  publicada_en: string | null;
}

type Borrador = Omit<Noticia, "id" | "publicada" | "publicada_en" | "imagen_portada" | "fecha_evento_inicio" | "fecha_evento_fin"> & {
  fecha_evento_inicio: string;
  fecha_evento_fin: string;
};

const inputClass = "rounded-md border border-line bg-ground px-2 py-1.5 text-sm";
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const BUCKET = "imagenes-noticias";
const MAX_PALABRAS = 450;
const MAX_CIFRAS = 6;

const WEB_URL =
  process.env.NEXT_PUBLIC_WEB_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://randahome.com");

function borradorVacio(): Borrador {
  return {
    slug: "", categoria: "otro", titulo_es: "", titulo_en: "", resumen_es: "", resumen_en: "",
    cuerpo_es: "", cuerpo_en: "", lugar: "", fecha_evento_inicio: "", fecha_evento_fin: "",
    meta_titulo_es: "", meta_titulo_en: "", meta_descripcion_es: "", meta_descripcion_en: "",
    imagen_portada_alt_es: "", imagen_portada_alt_en: "", palabra_clave: "", datos_clave: [], preguntas: [],
  };
}

// Solo los campos editables: sin id, `publicada` ni `publicada_en`, para que
// guardar una edición no pise el estado de publicación con un valor viejo.
function desdeNoticia(n: Noticia): Borrador {
  const { id, publicada, publicada_en, imagen_portada, ...editable } = n;
  void id; void publicada; void publicada_en; void imagen_portada;
  return { ...editable, fecha_evento_inicio: n.fecha_evento_inicio ?? "", fecha_evento_fin: n.fecha_evento_fin ?? "" };
}

// Sube a imagenes-noticias (bucket público, 0044) con la sesión de quien edita.
async function subirImagen(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const ruta = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseClient.storage.from(BUCKET).upload(ruta, file, { contentType: file.type, upsert: false });
  if (error) throw new Error(`No se pudo subir la imagen: ${error.message}`);
  return supabaseClient.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}

// Best-effort: si falla, queda un archivo huérfano en el bucket, nada más.
async function borrarImagen(url: string | null) {
  const ruta = url?.split(`/${BUCKET}/`)[1];
  if (ruta) await supabaseClient.storage.from(BUCKET).remove([ruta]);
}

function mensajeDeError(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (m.includes("noticias_slug_key") || m.includes("duplicate key")) return "Ya existe una noticia con esa dirección (slug). Cambia el título.";
  if (m.includes("check constraint")) return "Algún texto supera el largo permitido (meta título 60, meta descripción 160, resumen 300).";
  return m;
}

const palabras = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

function Contador({ valor, max }: { valor: string; max: number }) {
  const excede = valor.length > max;
  return <span className={`ml-2 tabular-nums ${excede ? "font-semibold text-caoba" : ""}`}>{valor.length}/{max}</span>;
}

type TextoEs = "titulo" | "resumen" | "cuerpo" | "meta_titulo" | "meta_descripcion" | "imagen_portada_alt";

function FormularioNoticia({
  inicial,
  portadaInicial,
  nuevo,
  textoBoton,
  onGuardar,
  onCancelar,
  onEliminar,
}: {
  inicial: Borrador;
  portadaInicial: string | null;
  nuevo: boolean;
  textoBoton: string;
  onGuardar: (b: Borrador, portada: string | null) => Promise<void>;
  onCancelar: () => void;
  onEliminar?: () => void;
}) {
  const [b, setB] = useState(inicial);
  const [portada, setPortada] = useState(portadaInicial);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [slugManual, setSlugManual] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof Borrador>(k: K, v: Borrador[K]) {
    setB((prev) => ({ ...prev, [k]: v }));
  }

  function cambiarTitulo(titulo_es: string) {
    setB((prev) => ({ ...prev, titulo_es, slug: nuevo && !slugManual ? slugDesdeTitulo(titulo_es) : prev.slug }));
  }

  async function guardar() {
    setError(null);
    if (!b.titulo_es.trim()) return setError("Falta el título en español.");
    if (!SLUG_RE.test(b.slug)) return setError("La dirección (slug) solo admite minúsculas, números y guiones.");
    if (b.fecha_evento_inicio && b.fecha_evento_fin && b.fecha_evento_fin < b.fecha_evento_inicio)
      return setError("La fecha final del evento es anterior a la inicial.");
    if (b.resumen_es.length > 300 || b.resumen_en.length > 300) return setError("El resumen admite hasta 300 caracteres.");
    if (b.meta_titulo_es.length > 60 || b.meta_titulo_en.length > 60) return setError("El meta título admite hasta 60 caracteres.");
    if (b.meta_descripcion_es.length > 160 || b.meta_descripcion_en.length > 160) return setError("La meta descripción admite hasta 160 caracteres.");
    setGuardando(true);
    try {
      const nueva = archivo ? await subirImagen(archivo) : portada;
      await onGuardar(b, nueva);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  const campo = (base: TextoEs, lang: "es" | "en") => `${base}_${lang}` as keyof Borrador;
  const texto = (base: TextoEs, lang: "es" | "en") => b[campo(base, lang)] as string;
  const escribir = (base: TextoEs, lang: "es" | "en", v: string) => set(campo(base, lang), v as never);

  const bloques: { base: TextoEs; label: string; filas: number; max?: number; ayuda?: string }[] = [
    { base: "resumen", label: "Resumen (gancho de una frase)", filas: 2, max: 300 },
    { base: "meta_titulo", label: "Título para Google (SEO)", filas: 1, max: 60 },
    { base: "meta_descripcion", label: "Descripción para Google (SEO)", filas: 2, max: 160 },
    { base: "imagen_portada_alt", label: "Texto alternativo de la portada", filas: 1 },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="text-xs text-ink-2">
        Título — Español
        <input value={b.titulo_es} onChange={(e) => cambiarTitulo(e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Título — English
        <input value={b.titulo_en} onChange={(e) => escribir("titulo", "en", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2 sm:col-span-2">
        Dirección en la web (slug)
        <input
          value={b.slug}
          readOnly={!nuevo}
          onChange={(e) => {
            setSlugManual(true);
            set("slug", e.target.value);
          }}
          className={`${inputClass} mt-1 block w-full ${nuevo ? "" : "opacity-60"}`}
        />
        <span className="mt-1 block">
          {nuevo ? "Se arma sola con el título." : "No se cambia después de crear, para no romper enlaces."} Quedará en /noticias/{b.slug || "…"}
        </span>
      </label>
      <label className="text-xs text-ink-2">
        Categoría
        <select value={b.categoria} onChange={(e) => set("categoria", e.target.value as Categoria)} className={`${inputClass} mt-1 block w-full`}>
          {CATEGORIAS.map((c) => (
            <option key={c.key} value={c.key}>{c.label}</option>
          ))}
        </select>
      </label>
      <label className="text-xs text-ink-2">
        Lugar del evento
        <input value={b.lugar} onChange={(e) => set("lugar", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Fecha de inicio del evento
        <input type="date" value={b.fecha_evento_inicio} onChange={(e) => set("fecha_evento_inicio", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Fecha de fin (opcional)
        <input type="date" value={b.fecha_evento_fin} onChange={(e) => set("fecha_evento_fin", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2 sm:col-span-2">
        Palabra clave principal (uso interno)
        <input value={b.palabra_clave} onChange={(e) => set("palabra_clave", e.target.value)} placeholder="ej. ironman 70.3 panamá 2027 alojamiento" className={`${inputClass} mt-1 block w-full`} />
      </label>

      <p className="text-xs text-ink-2 sm:col-span-2">
        Completa español e inglés: el artículo solo aparece en el idioma que tenga título y cuerpo.
      </p>
      {bloques.map((c) => (
        <div key={c.base} className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
          {(["es", "en"] as const).map((lang) => (
            <label key={lang} className="text-xs text-ink-2">
              {c.label} — {lang === "es" ? "Español" : "English"}
              {c.max && <Contador valor={texto(c.base, lang)} max={c.max} />}
              <textarea value={texto(c.base, lang)} onChange={(e) => escribir(c.base, lang, e.target.value)} rows={c.filas} className={`${inputClass} mt-1 block w-full`} />
            </label>
          ))}
        </div>
      ))}

      <div className="text-xs text-ink-2 sm:col-span-2">
        Portada
        {(portada || archivo) && (
          <div className="mt-2 flex items-center gap-2">
            {portada && !archivo && (
              // eslint-disable-next-line @next/next/no-img-element -- panel interno, no vale la pena next/image acá
              <img src={portada} alt="" className="h-16 w-24 rounded object-cover" />
            )}
            {archivo && <span className="rounded bg-panel-2 px-2 py-1">{archivo.name}</span>}
            <button type="button" onClick={() => { setArchivo(null); setPortada(null); }} className="text-caoba hover:underline">Quitar</button>
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            setArchivo(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
          className="mt-2 block w-full text-sm"
        />
      </div>

      <div className="text-xs text-ink-2 sm:col-span-2">
        Tarjetas de cifras (hasta {MAX_CIFRAS}): números grandes que se leen de un vistazo, ej. «1,9 km · Natación en el Canal».
        {b.datos_clave.map((d, i) => (
          <div key={i} className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[8rem_1fr_1fr_auto]">
            <input aria-label="Valor" placeholder="Valor" value={d.valor} onChange={(e) => set("datos_clave", b.datos_clave.map((x, j) => (j === i ? { ...x, valor: e.target.value } : x)))} className={inputClass} />
            <input aria-label="Etiqueta en español" placeholder="Etiqueta (ES)" value={d.etiqueta_es} onChange={(e) => set("datos_clave", b.datos_clave.map((x, j) => (j === i ? { ...x, etiqueta_es: e.target.value } : x)))} className={inputClass} />
            <input aria-label="Etiqueta en inglés" placeholder="Label (EN)" value={d.etiqueta_en} onChange={(e) => set("datos_clave", b.datos_clave.map((x, j) => (j === i ? { ...x, etiqueta_en: e.target.value } : x)))} className={inputClass} />
            <button type="button" aria-label="Quitar cifra" onClick={() => set("datos_clave", b.datos_clave.filter((_, j) => j !== i))} className="text-caoba">×</button>
          </div>
        ))}
        {b.datos_clave.length < MAX_CIFRAS && (
          <button type="button" onClick={() => set("datos_clave", [...b.datos_clave, { valor: "", etiqueta_es: "", etiqueta_en: "" }])} className="mt-2 block font-medium text-caoba hover:underline">
            + Agregar cifra
          </button>
        )}
      </div>

      {(["es", "en"] as const).map((lang) => {
        const n = palabras(texto("cuerpo", lang));
        return (
          <label key={lang} className="text-xs text-ink-2 sm:col-span-2">
            Cuerpo (Markdown) — {lang === "es" ? "Español" : "English"}
            <span className={`ml-2 tabular-nums ${n > MAX_PALABRAS ? "font-semibold text-caoba" : ""}`}>{n} palabras · ~{Math.max(1, Math.round(n / 200))} min</span>
            {n > MAX_PALABRAS && <span className="ml-2 text-caoba">Las lecturas cortas funcionan mejor: intenta quedarte bajo {MAX_PALABRAS} palabras.</span>}
            <textarea value={texto("cuerpo", lang)} onChange={(e) => escribir("cuerpo", lang, e.target.value)} rows={14} className={`${inputClass} mt-1 block w-full font-mono`} />
          </label>
        );
      })}
      <p className="text-xs text-ink-2 sm:col-span-2">
        Markdown básico: <code>## Título</code>, listas con <code>-</code> o <code>1.</code>, <code>**negrita**</code>, <code>[texto](/enlace)</code>. Escribe{" "}
        <code>{"{{casa}}"}</code> en una línea sola donde quieras que aparezca la tarjeta de Casa Randa (si no la pones, sale al final).
      </p>

      <div className="text-xs text-ink-2 sm:col-span-2">
        Preguntas frecuentes (ayudan a aparecer en Google)
        {b.preguntas.map((q, i) => (
          <div key={i} className="mt-2 grid grid-cols-1 gap-2 rounded-md border border-line p-2 sm:grid-cols-2">
            {(["p_es", "r_es", "p_en", "r_en"] as const).map((k) => (
              <input
                key={k}
                aria-label={k}
                placeholder={{ p_es: "Pregunta (ES)", r_es: "Respuesta (ES)", p_en: "Question (EN)", r_en: "Answer (EN)" }[k]}
                value={q[k]}
                onChange={(e) => set("preguntas", b.preguntas.map((x, j) => (j === i ? { ...x, [k]: e.target.value } : x)))}
                className={inputClass}
              />
            ))}
            <button type="button" onClick={() => set("preguntas", b.preguntas.filter((_, j) => j !== i))} className="text-left text-caoba hover:underline sm:col-span-2">
              Quitar pregunta
            </button>
          </div>
        ))}
        <button type="button" onClick={() => set("preguntas", [...b.preguntas, { p_es: "", r_es: "", p_en: "", r_en: "" }])} className="mt-2 block font-medium text-caoba hover:underline">
          + Agregar pregunta
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-alerta sm:col-span-2">{error}</p>}
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="button" onClick={() => void guardar()} disabled={guardando} className="rounded-md bg-caoba px-4 py-2 text-sm font-semibold text-panel disabled:opacity-50">
          {guardando ? "Guardando…" : textoBoton}
        </button>
        <button type="button" onClick={onCancelar} disabled={guardando} className="rounded-md border border-line px-4 py-2 text-sm">
          Cancelar
        </button>
        {onEliminar && (
          <button type="button" onClick={onEliminar} disabled={guardando} className="ml-auto text-sm font-medium text-caoba hover:underline">
            Eliminar noticia
          </button>
        )}
      </div>
    </div>
  );
}

function valores(b: Borrador, portada: string | null) {
  return {
    ...b,
    titulo_es: b.titulo_es.trim(),
    titulo_en: b.titulo_en.trim(),
    imagen_portada: portada,
    fecha_evento_inicio: b.fecha_evento_inicio || null,
    fecha_evento_fin: b.fecha_evento_fin || null,
    datos_clave: b.datos_clave.filter((d) => d.valor.trim()),
    preguntas: b.preguntas.filter((q) => q.p_es.trim() || q.p_en.trim()),
  };
}

function NoticiaItem({ noticia }: { noticia: Noticia }) {
  const { mutateAsync: actualizar } = useUpdate<Noticia>();
  const { mutateAsync: eliminar } = useDelete<Noticia>();
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const categoria = CATEGORIAS.find((c) => c.key === noticia.categoria)?.label ?? noticia.categoria;

  async function guardar(b: Borrador, portada: string | null) {
    await actualizar({ resource: "noticias", id: noticia.id, values: { ...valores(b, portada), slug: noticia.slug } });
    if (noticia.imagen_portada && noticia.imagen_portada !== portada) await borrarImagen(noticia.imagen_portada);
    setEditando(false);
  }

  async function alternarPublicada() {
    setError(null);
    try {
      await actualizar({ resource: "noticias", id: noticia.id, values: { publicada: !noticia.publicada } });
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  async function borrar() {
    if (!window.confirm(`¿Eliminar "${noticia.titulo_es}"? Dejará de verse en la web y no se puede deshacer.`)) return;
    setError(null);
    try {
      await eliminar({ resource: "noticias", id: noticia.id });
      await borrarImagen(noticia.imagen_portada);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <div className="rounded-lg border border-line bg-panel p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <button type="button" onClick={() => setEditando(!editando)} className="flex min-w-[14rem] flex-1 items-center gap-3 text-left">
          {noticia.imagen_portada ? (
            // eslint-disable-next-line @next/next/no-img-element -- panel interno, no vale la pena next/image acá
            <img src={noticia.imagen_portada} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
          ) : (
            <div className="h-10 w-14 shrink-0 rounded bg-panel-2" />
          )}
          <div className="min-w-0">
            <p className="font-medium break-words">{noticia.titulo_es || "(sin título)"}</p>
            <p className="text-xs text-ink-2">
              <span className={`mr-2 rounded px-1.5 py-0.5 font-medium ${noticia.publicada ? "bg-good-bg text-good" : "bg-panel-2"}`}>
                {noticia.publicada ? "Publicada" : "Borrador"}
              </span>
              {categoria}
              {noticia.fecha_evento_inicio ? ` · evento ${noticia.fecha_evento_inicio}` : ""}
              {noticia.lugar ? ` · ${noticia.lugar}` : ""}
            </p>
          </div>
        </button>
        <div className="flex shrink-0 items-center gap-3">
          <button type="button" onClick={() => void alternarPublicada()} className="rounded-md border border-line px-3 py-1.5 text-xs font-medium">
            {noticia.publicada ? "Despublicar" : "Publicar"}
          </button>
          {noticia.publicada && (
            <a href={`${WEB_URL}/noticias/${noticia.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-caoba hover:underline">
              Ver en el sitio ↗
            </a>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-alerta">{error}</p>}

      {editando && (
        <div className="mt-4 border-t border-line pt-4">
          <FormularioNoticia
            inicial={desdeNoticia(noticia)}
            portadaInicial={noticia.imagen_portada}
            nuevo={false}
            textoBoton="Guardar cambios"
            onGuardar={guardar}
            onCancelar={() => setEditando(false)}
            onEliminar={() => void borrar()}
          />
        </div>
      )}
    </div>
  );
}

// Los artículos públicos (apps/web, /noticias) leen estas filas de `noticias`
// cuando están publicadas; lo que se guarda aquí se ve en la web en unos
// minutos (ISR de 5 min), sin hacer deploy.
export default function NoticiasPage() {
  const { result, tableQuery } = useTable<Noticia>({
    resource: "noticias",
    sorters: { initial: [{ field: "created_at", order: "desc" }] },
    pagination: { mode: "off" },
  });
  const { mutateAsync: crear } = useCreate<Noticia>();
  const [agregando, setAgregando] = useState(false);
  const noticias = result.data ?? [];

  async function agregar(b: Borrador, portada: string | null) {
    await crear({ resource: "noticias", values: { ...valores(b, portada), publicada: false } });
    setAgregando(false);
  }

  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-caoba uppercase">Contenido web</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Noticias de turismo</h1>
        <a href={`${WEB_URL}/noticias`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-caoba hover:underline">
          Ver el blog en el sitio ↗
        </a>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-ink-2">
        Artículos sobre eventos y turismo en Panamá que atraen huéspedes. Empiezan como borrador; el artículo solo se ve en la web cuando lo publicas.
      </p>

      {tableQuery.isError && (
        <p className="mt-6 text-sm text-caoba">No se pudieron leer las noticias. Revisa la conexión a Supabase e inténtalo de nuevo.</p>
      )}

      <div className="mt-6">
        {agregando ? (
          <div className="rounded-lg border border-line bg-panel p-4">
            <h2 className="mb-3 text-sm font-semibold">Nueva noticia</h2>
            <FormularioNoticia inicial={borradorVacio()} portadaInicial={null} nuevo textoBoton="Guardar borrador" onGuardar={agregar} onCancelar={() => setAgregando(false)} />
          </div>
        ) : (
          <button type="button" onClick={() => setAgregando(true)} className="rounded-md bg-caoba px-4 py-2 text-sm font-semibold text-panel">
            Nueva noticia
          </button>
        )}
      </div>

      {!tableQuery.isLoading && !tableQuery.isError && noticias.length === 0 && (
        <p className="mt-6 text-sm text-ink-2">Todavía no hay noticias.</p>
      )}

      <div className="mt-6 space-y-3">
        {noticias.map((n) => (
          <NoticiaItem key={n.id} noticia={n} />
        ))}
      </div>
    </div>
  );
}
