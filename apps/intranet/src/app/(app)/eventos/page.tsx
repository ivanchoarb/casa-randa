"use client";

import { useState } from "react";
import { useCreate, useDelete, useTable, useUpdate } from "@refinedev/core";
import { slugDesdeTitulo } from "@casa-randa/data";

type Categoria = "deporte" | "feria" | "congreso" | "festival" | "cultura" | "feriado" | "otro";
type Zona = "ciudad" | "interior";

// Las mismas categorías y zonas que los CHECK de `eventos_panama` (0045).
const CATEGORIAS: { key: Categoria; label: string }[] = [
  { key: "deporte", label: "Deporte" },
  { key: "feria", label: "Feria" },
  { key: "congreso", label: "Congreso" },
  { key: "festival", label: "Festival" },
  { key: "cultura", label: "Cultura" },
  { key: "feriado", label: "Feriado" },
  { key: "otro", label: "Otro" },
];

interface Evento {
  id: string;
  slug: string;
  categoria: Categoria;
  zona: Zona;
  nombre_es: string;
  nombre_en: string;
  descripcion_es: string;
  descripcion_en: string;
  lugar: string;
  fecha_inicio: string;
  fecha_fin: string | null;
  confirmada: boolean;
  url_oficial: string | null;
  noticia_slug: string | null;
  publicado: boolean;
}

type Borrador = Omit<Evento, "id" | "publicado" | "fecha_fin" | "url_oficial" | "noticia_slug"> & {
  fecha_fin: string;
  url_oficial: string;
  noticia_slug: string;
};

const inputClass = "rounded-md border border-line bg-ground px-2 py-1.5 text-sm";
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const MAX_DESC = 200;

const WEB_URL =
  process.env.NEXT_PUBLIC_WEB_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "https://randahome.com");

const hoyISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Panama" });

function borradorVacio(): Borrador {
  return {
    slug: "", categoria: "feria", zona: "ciudad", nombre_es: "", nombre_en: "", descripcion_es: "", descripcion_en: "",
    lugar: "", fecha_inicio: "", fecha_fin: "", confirmada: true, url_oficial: "", noticia_slug: "",
  };
}

// Solo los campos editables: sin id ni `publicado`, para que guardar una
// edición no pise el estado de publicación con un valor viejo.
function desdeEvento(e: Evento): Borrador {
  const { id, publicado, ...editable } = e;
  void id; void publicado;
  return { ...editable, fecha_fin: e.fecha_fin ?? "", url_oficial: e.url_oficial ?? "", noticia_slug: e.noticia_slug ?? "" };
}

function valores(b: Borrador) {
  return {
    ...b,
    nombre_es: b.nombre_es.trim(),
    nombre_en: b.nombre_en.trim() || b.nombre_es.trim(),
    fecha_fin: b.fecha_fin || null,
    url_oficial: b.url_oficial.trim() || null,
    noticia_slug: b.noticia_slug || null,
  };
}

function mensajeDeError(e: unknown) {
  const m = e instanceof Error ? e.message : String(e);
  if (m.includes("eventos_panama_slug_key") || m.includes("duplicate key")) return "Ya existe un evento con esa dirección (slug). Cambia el nombre.";
  if (m.includes("check constraint")) return "Revisa los datos: la descripción admite 200 caracteres y la fecha final no puede ser anterior a la inicial.";
  return m;
}

function FormularioEvento({
  inicial,
  noticias,
  nuevo,
  textoBoton,
  onGuardar,
  onCancelar,
  onEliminar,
}: {
  inicial: Borrador;
  noticias: { slug: string; titulo_es: string }[];
  nuevo: boolean;
  textoBoton: string;
  onGuardar: (b: Borrador) => Promise<void>;
  onCancelar: () => void;
  onEliminar?: () => void;
}) {
  const [b, setB] = useState(inicial);
  const [slugManual, setSlugManual] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof Borrador>(k: K, v: Borrador[K]) {
    setB((prev) => ({ ...prev, [k]: v }));
  }

  function cambiarNombre(nombre_es: string) {
    setB((prev) => ({ ...prev, nombre_es, slug: nuevo && !slugManual ? slugDesdeTitulo(nombre_es) : prev.slug }));
  }

  async function guardar() {
    setError(null);
    if (!b.nombre_es.trim()) return setError("Falta el nombre en español.");
    if (!SLUG_RE.test(b.slug)) return setError("La dirección (slug) solo admite minúsculas, números y guiones.");
    if (!b.fecha_inicio) return setError("Falta la fecha de inicio.");
    if (b.fecha_fin && b.fecha_fin < b.fecha_inicio) return setError("La fecha final es anterior a la inicial.");
    if (b.descripcion_es.length > MAX_DESC || b.descripcion_en.length > MAX_DESC) return setError(`La descripción admite hasta ${MAX_DESC} caracteres.`);
    setGuardando(true);
    try {
      await onGuardar(b);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="text-xs text-ink-2">
        Nombre — Español
        <input value={b.nombre_es} onChange={(e) => cambiarNombre(e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Nombre — English
        <input value={b.nombre_en} onChange={(e) => set("nombre_en", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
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
        <span className="mt-1 block">{nuevo ? "Se arma sola con el nombre." : "No se cambia después de crear, para no romper enlaces."}</span>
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
        Zona
        <select value={b.zona} onChange={(e) => set("zona", e.target.value as Zona)} className={`${inputClass} mt-1 block w-full`}>
          <option value="ciudad">Ciudad de Panamá</option>
          <option value="interior">Interior del país</option>
        </select>
      </label>
      <label className="text-xs text-ink-2">
        Fecha de inicio
        <input type="date" value={b.fecha_inicio} onChange={(e) => set("fecha_inicio", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Fecha de fin (opcional)
        <input type="date" value={b.fecha_fin} onChange={(e) => set("fecha_fin", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="flex items-center gap-2 text-xs text-ink-2 sm:col-span-2">
        <input type="checkbox" checked={b.confirmada} onChange={(e) => set("confirmada", e.target.checked)} />
        Fecha confirmada (si la desmarcas, la web muestra «Fecha por confirmar»)
      </label>
      <label className="text-xs text-ink-2 sm:col-span-2">
        Lugar
        <input value={b.lugar} onChange={(e) => set("lugar", e.target.value)} className={`${inputClass} mt-1 block w-full`} />
      </label>
      {(["es", "en"] as const).map((lang) => {
        const v = lang === "es" ? b.descripcion_es : b.descripcion_en;
        return (
          <label key={lang} className="text-xs text-ink-2">
            Descripción breve — {lang === "es" ? "Español" : "English"}
            <span className={`ml-2 tabular-nums ${v.length > MAX_DESC ? "font-semibold text-caoba" : ""}`}>{v.length}/{MAX_DESC}</span>
            <textarea
              value={v}
              onChange={(e) => set(lang === "es" ? "descripcion_es" : "descripcion_en", e.target.value)}
              rows={3}
              className={`${inputClass} mt-1 block w-full`}
            />
          </label>
        );
      })}
      <label className="text-xs text-ink-2">
        Sitio oficial (opcional)
        <input value={b.url_oficial} onChange={(e) => set("url_oficial", e.target.value)} placeholder="https://" className={`${inputClass} mt-1 block w-full`} />
      </label>
      <label className="text-xs text-ink-2">
        Artículo relacionado (opcional)
        <select value={b.noticia_slug} onChange={(e) => set("noticia_slug", e.target.value)} className={`${inputClass} mt-1 block w-full`}>
          <option value="">Sin artículo</option>
          {noticias.map((n) => (
            <option key={n.slug} value={n.slug}>{n.titulo_es || n.slug}</option>
          ))}
        </select>
      </label>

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
            Eliminar evento
          </button>
        )}
      </div>
    </div>
  );
}

function rangoFechas(e: Evento) {
  return e.fecha_fin && e.fecha_fin !== e.fecha_inicio ? `${e.fecha_inicio} → ${e.fecha_fin}` : e.fecha_inicio;
}

function EventoItem({ evento, noticias, onDuplicar }: { evento: Evento; noticias: { slug: string; titulo_es: string }[]; onDuplicar: (e: Evento) => void }) {
  const { mutateAsync: actualizar } = useUpdate<Evento>();
  const { mutateAsync: eliminar } = useDelete<Evento>();
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pasado = (evento.fecha_fin ?? evento.fecha_inicio) < hoyISO();
  const categoria = CATEGORIAS.find((c) => c.key === evento.categoria)?.label ?? evento.categoria;

  async function guardar(b: Borrador) {
    await actualizar({ resource: "eventos_panama", id: evento.id, values: { ...valores(b), slug: evento.slug } });
    setEditando(false);
  }

  async function alternarPublicado() {
    setError(null);
    try {
      await actualizar({ resource: "eventos_panama", id: evento.id, values: { publicado: !evento.publicado } });
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  async function borrar() {
    if (!window.confirm(`¿Eliminar "${evento.nombre_es}" de la agenda? No se puede deshacer.`)) return;
    setError(null);
    try {
      await eliminar({ resource: "eventos_panama", id: evento.id });
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }

  return (
    <div className={`rounded-lg border border-line bg-panel p-4 text-sm ${pasado ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <button type="button" onClick={() => setEditando(!editando)} className="min-w-[14rem] flex-1 text-left">
          <p className="font-medium break-words">{evento.nombre_es}</p>
          <p className="text-xs text-ink-2">
            <span className={`mr-2 rounded px-1.5 py-0.5 font-medium ${evento.publicado ? "bg-good-bg text-good" : "bg-panel-2"}`}>
              {evento.publicado ? "Publicado" : "Borrador"}
            </span>
            {rangoFechas(evento)}
            {!evento.confirmada ? " · fecha por confirmar" : ""} · {categoria} · {evento.zona === "ciudad" ? "Ciudad" : "Interior"}
            {pasado ? " · ya pasó" : ""}
            {evento.lugar ? ` · ${evento.lugar}` : ""}
          </p>
        </button>
        <div className="flex shrink-0 items-center gap-3">
          <button type="button" onClick={() => void alternarPublicado()} className="rounded-md border border-line px-3 py-1.5 text-xs font-medium">
            {evento.publicado ? "Despublicar" : "Publicar"}
          </button>
          <button type="button" onClick={() => onDuplicar(evento)} className="text-xs font-medium text-caoba hover:underline">
            Duplicar
          </button>
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-alerta">{error}</p>}

      {editando && (
        <div className="mt-4 border-t border-line pt-4">
          <FormularioEvento
            inicial={desdeEvento(evento)}
            noticias={noticias}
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

// La agenda pública (apps/web) lee estos eventos de `eventos_panama` cuando
// están publicados y todavía no terminaron, ordenados del más próximo al más
// lejano; los cambios se ven en unos minutos (ISR), sin hacer deploy.
export default function EventosPage() {
  const { result, tableQuery } = useTable<Evento>({
    resource: "eventos_panama",
    sorters: { initial: [{ field: "fecha_inicio", order: "asc" }] },
    pagination: { mode: "off" },
  });
  const { result: resultNoticias } = useTable<{ slug: string; titulo_es: string }>({
    resource: "noticias",
    sorters: { initial: [{ field: "created_at", order: "desc" }] },
    pagination: { mode: "off" },
  });
  const { mutateAsync: crear } = useCreate<Evento>();
  const [formulario, setFormulario] = useState<Borrador | null>(null);
  const [verPasados, setVerPasados] = useState(false);

  const eventos = result.data ?? [];
  const noticias = resultNoticias.data ?? [];
  const hoy = hoyISO();
  const visibles = eventos.filter((e) => verPasados || (e.fecha_fin ?? e.fecha_inicio) >= hoy);
  const ocultos = eventos.length - visibles.length;

  async function agregar(b: Borrador) {
    await crear({ resource: "eventos_panama", values: { ...valores(b), publicado: false } });
    setFormulario(null);
  }

  function duplicar(e: Evento) {
    setFormulario({ ...desdeEvento(e), slug: "", nombre_es: `${e.nombre_es} (copia)` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-caoba uppercase">Contenido web</p>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Agenda de eventos</h1>
        <a href={`${WEB_URL}/eventos-panama`} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-caoba hover:underline">
          Ver la agenda en el sitio ↗
        </a>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-ink-2">
        Ferias, congresos, deportes y feriados que traen visitantes a Panamá. En la web aparecen del más próximo al más lejano, y desaparecen solos cuando terminan.
      </p>

      {tableQuery.isError && (
        <p className="mt-6 text-sm text-caoba">No se pudo leer la agenda. Revisa la conexión a Supabase e inténtalo de nuevo.</p>
      )}

      <div className="mt-6">
        {formulario ? (
          <div className="rounded-lg border border-line bg-panel p-4">
            <h2 className="mb-3 text-sm font-semibold">Nuevo evento</h2>
            <FormularioEvento inicial={formulario} noticias={noticias} nuevo textoBoton="Guardar borrador" onGuardar={agregar} onCancelar={() => setFormulario(null)} />
          </div>
        ) : (
          <button type="button" onClick={() => setFormulario(borradorVacio())} className="rounded-md bg-caoba px-4 py-2 text-sm font-semibold text-panel">
            Nuevo evento
          </button>
        )}
      </div>

      {ocultos > 0 || verPasados ? (
        <button type="button" onClick={() => setVerPasados(!verPasados)} className="mt-4 text-xs font-medium text-caoba hover:underline">
          {verPasados ? "Ocultar eventos pasados" : `Mostrar ${ocultos} evento${ocultos === 1 ? "" : "s"} pasado${ocultos === 1 ? "" : "s"}`}
        </button>
      ) : null}

      {!tableQuery.isLoading && !tableQuery.isError && visibles.length === 0 && (
        <p className="mt-6 text-sm text-ink-2">No hay eventos próximos.</p>
      )}

      <div className="mt-4 space-y-3">
        {visibles.map((e) => (
          <EventoItem key={e.id} evento={e} noticias={noticias} onDuplicar={duplicar} />
        ))}
      </div>
    </div>
  );
}
