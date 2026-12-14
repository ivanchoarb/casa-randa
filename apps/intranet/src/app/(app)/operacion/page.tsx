"use client";

import { useUpdate, useTable, useInvalidate } from "@refinedev/core";
import { useState } from "react";
import { LOCALE } from "@/lib/locale";

type TipoTarea = "preparacion" | "turnover" | "limpieza_salida";
type EstadoTarea = "pendiente" | "en_proceso" | "completada" | "con_novedad";

interface TareaConReserva {
  id: string;
  reserva_id: string;
  tipo: TipoTarea;
  estado: EstadoTarea;
  fecha: string;
  responsable: string | null;
  checklist: Record<string, boolean> | null;
  notas: string | null;
  reservas: {
    huesped_nombre: string;
    canal: string;
    codigo_externo: string | null;
    entrada: string;
    salida: string;
    recibido: number;
    estado: "pendiente" | "confirmada" | "completada" | "cancelada";
  } | null;
}

interface ConfiguracionCliente {
  clave: string;
  valor: string;
}

// Etiquetas, checklist y responsables por tipo — verificados el 2026-09-11
// haciendo clic tarea por tarea en staging.randahome.com/intranet/operacion/.
// La única pieza no verificada directamente es el listado de responsables
// de "Preparar llegada": se infiere igual al de Check-out (Marquelda/Iván,
// ambas tareas de anfitrión, no de limpieza física) porque la sesión de
// staging expiró antes de poder confirmarlo con el mismo método.
const TIPO_LABEL: Record<TipoTarea, string> = {
  preparacion: "Preparar llegada",
  turnover: "Check-out",
  limpieza_salida: "Limpieza",
};

const ESTADO_LABEL: Record<EstadoTarea, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  completada: "Completada",
  con_novedad: "Con novedad",
};
const ESTADOS: EstadoTarea[] = ["pendiente", "en_proceso", "completada", "con_novedad"];

const CLAVE_RESPONSABLES: Record<TipoTarea, string> = {
  preparacion: "responsables_preparacion",
  turnover: "responsables_turnover",
  limpieza_salida: "responsables_limpieza_salida",
};

function leerResponsables(filas: ConfiguracionCliente[]): Record<TipoTarea, string[]> | null {
  const porClave = new Map(filas.map((fila) => [fila.clave, fila.valor]));
  const resultado = {} as Record<TipoTarea, string[]>;

  for (const tipo of Object.keys(CLAVE_RESPONSABLES) as TipoTarea[]) {
    try {
      const valor = JSON.parse(porClave.get(CLAVE_RESPONSABLES[tipo]) ?? "null");
      if (!Array.isArray(valor) || valor.length === 0 || valor.some((nombre) => typeof nombre !== "string" || !nombre.trim())) {
        return null;
      }
      resultado[tipo] = valor;
    } catch {
      return null;
    }
  }

  return resultado;
}

const CHECKLIST_ITEMS: Record<TipoTarea, { key: string; label: string }[]> = {
  preparacion: [
    { key: "pago_deposito", label: "Pago y depósito verificados" },
    { key: "datos_huesped", label: "Datos del huésped confirmados" },
    { key: "codigo_llaves", label: "Código o llaves preparados" },
    { key: "instrucciones", label: "Instrucciones de llegada enviadas" },
  ],
  turnover: [
    { key: "hora_salida", label: "Hora de salida confirmada" },
    { key: "llaves_recuperadas", label: "Llaves o código recuperados" },
    { key: "danos_revisados", label: "Daños y objetos olvidados revisados" },
    { key: "salida_registrada", label: "Salida registrada" },
  ],
  limpieza_salida: [
    { key: "habitaciones_banos", label: "Habitaciones y baños limpios" },
    { key: "sabanas_toallas", label: "Sábanas y toallas reemplazadas" },
    { key: "cocina_social", label: "Cocina y zonas sociales listas" },
    { key: "amenidades", label: "Amenidades repuestas" },
    { key: "fotos_finales", label: "Fotografías finales revisadas" },
    { key: "casa_lista", label: "Casa lista" },
  ],
};

const money = (n: number) =>
  `$${n.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function sumarDias(fechaISO: string, dias: number): string {
  const d = new Date(`${fechaISO}T00:00:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

function fechaCorta(iso: string) {
  const [, m, d] = iso.split("-");
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${d} ${meses[Number(m) - 1]}`;
}

const ORDEN_TIPO: Record<TipoTarea, number> = { preparacion: 0, turnover: 1, limpieza_salida: 2 };

function agruparPorReserva(tareas: TareaConReserva[]) {
  const grupos = new Map<string, TareaConReserva[]>();
  for (const t of tareas) {
    const grupo = grupos.get(t.reserva_id) ?? [];
    grupo.push(t);
    grupos.set(t.reserva_id, grupo);
  }
  for (const grupo of grupos.values()) grupo.sort((a, b) => ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo]);
  return Array.from(grupos.values());
}

function TareaPanel({ tarea, responsables }: { tarea: TareaConReserva; responsables: string[] }) {
  const { mutate: actualizar, mutation } = useUpdate<TareaConReserva>();
  const invalidate = useInvalidate();
  const [estado, setEstado] = useState<EstadoTarea>(tarea.estado);
  const [responsable, setResponsable] = useState(tarea.responsable ?? "");
  const [checklist, setChecklist] = useState<Record<string, boolean>>(tarea.checklist ?? {});
  const [notas, setNotas] = useState(tarea.notas ?? "");

  const items = CHECKLIST_ITEMS[tarea.tipo];
  const opcionesResponsable = responsable && !responsables.includes(responsable)
    ? [...responsables, responsable]
    : responsables;

  function guardar() {
    actualizar({
      resource: "tareas_operacion",
      id: tarea.id,
      values: {
        estado,
        responsable: responsable || null,
        checklist,
        notas: notas || null,
      },
    }, { onSuccess: () => { void invalidate({ resource: "reservas", invalidates: ["list"] }); } });
  }

  return (
    <div className="mt-2 rounded-lg border border-line bg-ground p-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="text-xs text-ink-2">
          Estado
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoTarea)}
            className="mt-1 block w-full rounded-md border border-line bg-panel px-2 py-1.5 text-sm text-ink"
          >
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {ESTADO_LABEL[e]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-ink-2">
          Responsable
          <select
            value={responsable}
            onChange={(e) => setResponsable(e.target.value)}
            className="mt-1 block w-full rounded-md border border-line bg-panel px-2 py-1.5 text-sm text-ink"
          >
            <option value="">Sin asignar</option>
            {opcionesResponsable.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
        <div className="rounded-md border border-line bg-panel px-3 py-1.5">
          <p className="text-xs text-ink-2 uppercase">Pago registrado</p>
          <p className="font-semibold tabular-nums">{money(tarea.reservas?.recibido ?? 0)}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {items.map((item) => (
          <label key={item.key} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={checklist[item.key] ?? false}
              onChange={(e) => setChecklist({ ...checklist, [item.key]: e.target.checked })}
              className="rounded border-line"
            />
            {item.label}
          </label>
        ))}
      </div>

      <label className="mt-4 block text-xs text-ink-2">
        Notas o novedades
        <textarea
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          rows={2}
          className="mt-1 block w-full rounded-md border border-line bg-panel px-3 py-2 text-sm text-ink"
        />
      </label>

      <button
        type="button"
        onClick={guardar}
        disabled={mutation.isPending}
        className="mt-4 rounded-md bg-caoba px-4 py-1.5 text-sm font-semibold text-panel disabled:opacity-60"
      >
        {mutation.isPending ? "Guardando…" : `Guardar ${TIPO_LABEL[tarea.tipo].toLowerCase()}`}
      </button>
    </div>
  );
}

function grupoCompleto(grupo: TareaConReserva[]) {
  return grupo.every((t) => t.estado === "completada");
}

// Hallazgo de Codex (docs/coordinacion-agentes.md, punto 4, 2026-09-12):
// esta pantalla no excluía reservas canceladas por su estado. Una reserva
// cancelada nunca llega a "completada" en sus 3 tareas — nadie hace el
// turnover de una estadía que no va a pasar — así que sin este chequeo se
// quedaría en Vigentes para siempre. Se trata igual que una reserva
// completa: no necesita más atención, pasa a Historial.
function grupoCancelado(grupo: TareaConReserva[]) {
  return grupo[0]?.reservas?.estado === "cancelada";
}

function GrupoReserva({
  tareasReserva,
  abierta,
  onToggle,
  tareaAbierta,
  onToggleTarea,
  responsables,
}: {
  tareasReserva: TareaConReserva[];
  abierta: boolean;
  onToggle: () => void;
  tareaAbierta: string | null;
  onToggleTarea: (id: string | null) => void;
  responsables: Record<TipoTarea, string[]>;
}) {
  const reserva = tareasReserva[0].reservas;
  const listas = tareasReserva.filter((t) => t.estado === "completada").length;
  const conNovedadEnReserva = tareasReserva.some((t) => t.estado === "con_novedad");
  const cancelada = reserva?.estado === "cancelada";

  return (
    <div
      className={`rounded-lg border bg-panel px-4 py-3 ${
        conNovedadEnReserva ? "border-l-4 border-l-caoba border-line" : "border-line"
      }`}
    >
      <button type="button" onClick={onToggle} className="flex w-full items-center justify-between text-left">
        <div>
          <p className="text-sm font-semibold">{reserva?.huesped_nombre ?? "—"}</p>
          <p className="text-xs text-ink-2 capitalize">
            {reserva?.canal}
            {reserva?.codigo_externo ? ` · ${reserva.codigo_externo}` : ""} · {reserva?.entrada} →{" "}
            {reserva?.salida}
            {cancelada && <span className="ml-1 font-semibold text-alerta normal-case">· Cancelada</span>}
          </p>
        </div>
        <span className="text-sm font-medium tabular-nums text-ink-2">
          {listas}/{tareasReserva.length} listas
        </span>
      </button>

      {abierta && (
        <div className="mt-3 space-y-2">
          {tareasReserva.map((t) => {
            const tareaEstaAbierta = tareaAbierta === t.id;
            return (
              <div key={t.id}>
                <button
                  type="button"
                  onClick={() => onToggleTarea(tareaEstaAbierta ? null : t.id)}
                  className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left ${
                    tareaEstaAbierta ? "border-caoba" : "border-line"
                  } bg-panel`}
                >
                  <span className="text-sm font-semibold">{TIPO_LABEL[t.tipo]}</span>
                  <span className="flex items-center gap-3">
                    <span className="text-xs text-ink-2">{fechaCorta(t.fecha)}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        t.estado === "completada"
                          ? "bg-good-bg text-good"
                          : t.estado === "con_novedad"
                            ? "bg-lamp-bg text-lamp"
                            : "bg-panel-2 text-ink-2"
                      }`}
                    >
                      {ESTADO_LABEL[t.estado]}
                    </span>
                  </span>
                </button>
                {tareaEstaAbierta && <TareaPanel tarea={t} responsables={responsables[t.tipo]} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ReservaConTareas extends NonNullable<TareaConReserva["reservas"]> {
  id: string;
  tareas_operacion: Omit<TareaConReserva, "reservas">[];
}

const RESERVA_EMBED = "huesped_nombre, canal, codigo_externo, entrada, salida, recibido, estado";

export default function OperacionPage() {
  // Vigentes se filtra en servidor; el historial pagina reservas como raíz
  // para ordenar antes del límite y obtener todas las tareas de cada grupo.
  const hoy = hoyISO();
  const desde = sumarDias(hoy, -3);

  const { result: configuracionResult, tableQuery: configuracionQuery } = useTable<ConfiguracionCliente>({
    resource: "configuracion_cliente",
    filters: {
      permanent: [{ field: "clave", operator: "in", value: Object.values(CLAVE_RESPONSABLES) }],
    },
    pagination: { mode: "off" },
    syncWithLocation: false,
  });
  const responsables = leerResponsables(configuracionResult.data ?? []);
  const configuracionInvalida = !configuracionQuery.isLoading && !configuracionQuery.isError && !responsables;

  const { result: recientesResult, tableQuery: recientesQuery } = useTable<TareaConReserva>({
    resource: "tareas_operacion",
    meta: { select: `*, reservas!inner(${RESERVA_EMBED})` },
    sorters: { initial: [{ field: "fecha", order: "asc" }] },
    filters: { initial: [{ field: "reservas.salida", operator: "gte", value: desde }] },
    pagination: { mode: "off" },
  });
  const {
    result: archivadasResult, tableQuery: archivadasQuery,
    currentPage, setCurrentPage, pageCount,
  } = useTable<ReservaConTareas>({
    resource: "reservas",
    meta: { select: `id, ${RESERVA_EMBED}, tareas_operacion!inner(*)` },
    sorters: { permanent: [{ field: "salida", order: "desc" }, { field: "id", order: "desc" }] },
    filters: { permanent: [{ field: "salida", operator: "lt", value: desde }] },
    pagination: { pageSize: 20 },
    syncWithLocation: false,
  });
  const tableQuery = recientesQuery;

  const [reservaAbierta, setReservaAbierta] = useState<string | null>(null);
  const [tareaAbierta, setTareaAbierta] = useState<string | null>(null);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  // Vigentes: la estadía todavía no terminó o terminó hace poco (margen
  // para la limpieza de salida, igual al recorte que ya se ve en
  // staging.randahome.com/intranet/operacion/, comparado en vivo el
  // 2026-09-11: mismas 11 reservas, mismas 33 tareas), Y — 2026-09-12,
  // a pedido de Ivan — que todavía le falte al menos una tarea por
  // terminar y que la reserva no esté cancelada. En cuanto las 3 tareas
  // de una reserva quedan en "completada" (o la reserva se cancela)
  // desaparece de aquí arriba y pasa a Historial, sin esperar a que se
  // cumplan los 3 días de margen.
  const gruposRecientes = agruparPorReserva(recientesResult.data ?? []);
  const gruposVigentes = gruposRecientes.filter((g) => !grupoCompleto(g) && !grupoCancelado(g));

  // Historial: reservas ya completamente cerradas (las 3 tareas en
  // "completada") o canceladas (no necesitan turnover) — las recientes
  // vienen de la misma consulta de arriba (ya filtrada, no hace falta
  // repetirla), las más viejas de la consulta de archivadas, sin el
  // límite de 3 días — así queda de verdad archivado, no solo oculto un
  // par de días y perdido después. Ordenado por salida más reciente
  // primero.
  const gruposHistorialReciente = gruposRecientes.filter((g) => grupoCompleto(g) || grupoCancelado(g));
  const gruposArchivados = agruparPorReserva((archivadasResult.data ?? []).flatMap(({ tareas_operacion, ...reserva }) =>
    tareas_operacion.map((tarea) => ({ ...tarea, reservas: reserva })),
  )).filter(
    (g) => grupoCompleto(g) || grupoCancelado(g),
  );
  const gruposHistorial = [...(currentPage === 1 ? gruposHistorialReciente : []), ...gruposArchivados].sort(
    (a, b) => (b[0].reservas?.salida ?? "").localeCompare(a[0].reservas?.salida ?? ""),
  );

  const tareasVigentes = gruposVigentes.flat();
  const paraHoy = tareasVigentes.filter((t) => t.fecha === hoy).length;
  const pendientes = tareasVigentes.filter((t) => t.estado === "pendiente").length;
  const completadas = tareasVigentes.filter((t) => t.estado === "completada").length;
  const conNovedad = tareasVigentes.filter((t) => t.estado === "con_novedad").length;

  return (
    <div>
      <p className="text-xs font-semibold tracking-wide text-caoba uppercase">Operación</p>
      <h1 className="mt-1 text-2xl font-bold">Check-in, check-out y limpieza</h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-2">
        Las tareas se crean automáticamente a partir de las reservas activas.
      </p>
      {!tableQuery.isLoading && !tableQuery.isError && (
        <p className="mt-1 text-sm text-ink-2">{tareasVigentes.length} tareas vigentes</p>
      )}

      {tableQuery.isError && (
        <p className="mt-6 text-sm text-caoba">
          No se pudo conectar a Supabase todavía — completa <code>.env.local</code> (ver{" "}
          <code>supabase/README.md</code>).
        </p>
      )}

      {(configuracionQuery.isError || configuracionInvalida) && (
        <p role="alert" className="mt-4 text-sm text-caoba">
          No se pudo cargar una configuración válida de responsables.
        </p>
      )}

      {!tableQuery.isLoading && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-panel p-4">
            <p className="text-xs font-medium text-ink-2 uppercase">Para hoy</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{paraHoy}</p>
          </div>
          <div className="rounded-xl border border-line bg-panel p-4">
            <p className="text-xs font-medium text-ink-2 uppercase">Pendientes</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{pendientes}</p>
          </div>
          <div className="rounded-xl border border-line bg-panel p-4">
            <p className="text-xs font-medium text-ink-2 uppercase">Completadas</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-good">{completadas}</p>
          </div>
          <div className="rounded-xl border border-line bg-panel p-4">
            <p className="text-xs font-medium text-ink-2 uppercase">Con novedad</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-caoba">{conNovedad}</p>
          </div>
        </div>
      )}

      {!tableQuery.isLoading && !tableQuery.isError && gruposVigentes.length === 0 && (
        <p className="mt-8 text-sm text-ink-2">Todavía no hay tareas de operación vigentes.</p>
      )}

      {responsables && (
        <div className="mt-6 space-y-2">
          {gruposVigentes.map((tareasReserva) => {
            const reservaId = tareasReserva[0].reserva_id;
            return (
              <GrupoReserva
                key={reservaId}
                tareasReserva={tareasReserva}
                abierta={reservaAbierta === reservaId}
                onToggle={() => {
                  setReservaAbierta(reservaAbierta === reservaId ? null : reservaId);
                  setTareaAbierta(null);
                }}
                tareaAbierta={tareaAbierta}
                onToggleTarea={setTareaAbierta}
                responsables={responsables}
              />
            );
          })}
        </div>
      )}

      {!tableQuery.isLoading && !tableQuery.isError && (
        <div className="mt-8">
          <button
            type="button"
            onClick={() => setHistorialAbierto((v) => !v)}
            className="flex w-full items-center justify-between rounded-xl border border-line bg-panel px-4 py-3 text-left"
          >
            <span className="font-semibold">Historial</span>
            <span className={`text-ink-2 transition-transform ${historialAbierto ? "rotate-180" : ""}`}>▾</span>
          </button>

          {historialAbierto && (
            <div className="mt-2 space-y-2">
              {archivadasQuery.isError && (
                <p role="alert" className="text-sm text-caoba">
                  No se pudo cargar el historial. <button type="button" className="underline" onClick={() => void archivadasQuery.refetch()}>Reintentar</button>
                </p>
              )}
              {archivadasQuery.isFetching && <p role="status" className="text-sm text-ink-2">Cargando historial…</p>}
              {!archivadasQuery.isFetching && !archivadasQuery.isError && gruposHistorial.length === 0 && (
                <p className="text-sm text-ink-2">No hay reservas completadas o canceladas en esta página.</p>
              )}
              {responsables && !archivadasQuery.isFetching && !archivadasQuery.isError && gruposHistorial.map((tareasReserva) => {
                const reservaId = tareasReserva[0].reserva_id;
                return (
                  <GrupoReserva
                    key={reservaId}
                    tareasReserva={tareasReserva}
                    abierta={reservaAbierta === reservaId}
                    onToggle={() => {
                      setReservaAbierta(reservaAbierta === reservaId ? null : reservaId);
                      setTareaAbierta(null);
                    }}
                    tareaAbierta={tareaAbierta}
                    onToggleTarea={setTareaAbierta}
                    responsables={responsables}
                  />
                );
              })}
              <nav aria-label="Páginas del historial" className="flex items-center justify-between gap-3 pt-3">
                <button type="button" disabled={currentPage <= 1 || archivadasQuery.isFetching} onClick={() => { setCurrentPage(currentPage - 1); setReservaAbierta(null); setTareaAbierta(null); }} className="rounded-md border border-line px-3 py-2 text-sm disabled:opacity-50">Anterior</button>
                <span className="text-sm text-ink-2">Página {currentPage} de {Math.max(1, pageCount)}</span>
                <button type="button" disabled={currentPage >= pageCount || archivadasQuery.isFetching || archivadasQuery.isError} onClick={() => { setCurrentPage(currentPage + 1); setReservaAbierta(null); setTareaAbierta(null); }} className="rounded-md border border-line px-3 py-2 text-sm disabled:opacity-50">Siguiente</button>
              </nav>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
