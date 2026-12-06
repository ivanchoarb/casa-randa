# 024 - Agenda de eventos 2027: base de datos y lectura pública (solo lógica y datos)

## Objetivo
Una agenda de eventos de Panamá (ferias, congresos, deportes, festivales, feriados largos) que atraen visitantes, ordenada de la fecha más próxima a la más lejana. Es una tabla ligera, aparte de los artículos de `noticias`: se agrega un evento en un minuto, y puede enlazar a un artículo. La interfaz es de Antigravity (tarea 025). Sigue el patrón de la tarea 021 (`0044_noticias.sql`, `lib/noticias.ts`).

## Contrato de datos
Tabla `public.eventos_panama` (migración `supabase/migrations/0045_eventos_panama.sql`):
| columna | tipo | notas |
|---|---|---|
| id | uuid pk | |
| slug | text unique, check `^[a-z0-9]+(-[a-z0-9]+)*$` | usa `slugDesdeTitulo` |
| categoria | text | check in ('deporte','feria','congreso','festival','cultura','feriado','otro') |
| zona | text | check in ('ciudad','interior'); default 'ciudad' |
| nombre_es, nombre_en | text not null | |
| descripcion_es, descripcion_en | text default '' | máx. 200 caracteres (check) |
| lugar | text default '' | |
| fecha_inicio | date not null | |
| fecha_fin | date | check `fecha_fin is null or fecha_fin >= fecha_inicio` |
| confirmada | boolean not null default true | false = "Fecha por confirmar" |
| url_oficial | text | |
| noticia_slug | text | slug del artículo relacionado (sin FK; la web verifica que exista y esté publicado) |
| publicado | boolean not null default false | |
| created_at, updated_at | timestamptz | `updated_at` por trigger |

RLS: `select` público (`anon`, `authenticated`) solo si `publicado = true`; `all` para `authenticated` con `public.tiene_permiso('marketing')`. Sin bucket nuevo.

`apps/web/src/lib/eventos.ts`:
```ts
export interface EventoPanama { slug; categoria; zona: 'ciudad'|'interior'; nombre:{es,en}; descripcion:{es,en}; lugar:string; fechaInicio:string; fechaFin?:string; confirmada:boolean; urlOficial?:string; noticiaSlug?:string }
export async function obtenerEventosProximos(hoy?: string): Promise<EventoPanama[]>; // publicados con (fecha_fin ?? fecha_inicio) >= hoy, orden ascendente por fecha_inicio; hoy = fecha de Panamá (America/Panama)
export function agruparPorMes(eventos: EventoPanama[]): { mes: string /* 'YYYY-MM' */; eventos: EventoPanama[] }[]; // pura, orden ascendente
```
Un error de consulta lanza (como `guia.ts`).

## Archivos a tocar
- `supabase/migrations/0045_eventos_panama.sql` - tabla, trigger, RLS y la semilla (todos los eventos de `.ai/contenido/agenda-eventos-2027.md`, con `publicado = false`; las descripciones ES/EN ≤ 200 caracteres, solo con datos de esa tabla; el evento 6 con `noticia_slug = 'ironman-70-3-panama-2027'`).
- `apps/web/src/lib/eventos.ts`, `apps/web/tests/eventos.test.mjs` (pruebas de `agruparPorMes`: orden, evento de varios meses se agrupa por su inicio, lista vacía; y del filtro de eventos pasados con una función pura `esProximo(evento, hoy)`).
- `apps/intranet/src/lib/permisos.ts` - `RUTAS["/eventos"] = ["marketing"]`.
- Una entrada breve en `docs/coordinacion-agentes.md` y una línea en `CLAUDE.md`.

## Criterios de aceptación
- [ ] La migración es válida y la semilla cumple todos los checks (longitudes, fechas, slugs). Claude la prueba en transacción revertida.
- [ ] `agruparPorMes` ordena de la más próxima a la más lejana y no pierde eventos.
- [ ] Un evento ya terminado (`fecha_fin` o `fecha_inicio` anterior a hoy) no sale en `obtenerEventosProximos`.
- [ ] Sin dependencias nuevas; sin tocar UI (`page.tsx`, `AppShell.tsx`).

## Fuera de alcance
Páginas, formularios, menú (tarea 025). No ejecutes nada contra la base real. No ejecutes `pnpm install` (ya instalado).

## Verificación
```bash
cd ~/dev/casa-randa-noticias && pnpm --filter @casa-randa/web test
```

## Bloqueos
(Codex escribe aquí si se detiene)

## Resultado
(Codex: archivos tocados, comando, resultado. Máximo 10 líneas)

- Archivos: migración 0045, `eventos.ts`, `eventos.test.mjs`, `permisos.ts`, `CLAUDE.md`, coordinación y esta tarea.
- `pnpm --filter @casa-randa/web test`: 17 pruebas aprobadas.
- ESLint dirigido y `git diff --check`: aprobados.
- TypeScript: error previo `LayoutProps` en `apps/web/src/app/layout.tsx:78`.
- Migración y RLS pendientes de comprobación por Claude en transacción revertida; no se accedió a la base real.
