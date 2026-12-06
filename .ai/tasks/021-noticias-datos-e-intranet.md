# 021 - Noticias de turismo: base de datos y lectura pública (solo lógica y datos)

## Objetivo
Crear la base del blog "Noticias" (artículos sobre eventos y turismo en Panamá que atraen huéspedes): tabla, seguridad, bucket de imágenes, lectura pública y la noticia semilla. **Solo lógica y datos.** Las páginas visuales las hace Antigravity: 022 (web pública) y 023 (administración en la intranet); este contrato de datos es lo que consumen.

## Contrato de datos (no cambiar sin avisar a Claude)

Tabla `public.noticias` (migración `supabase/migrations/0044_noticias.sql`, siguiente número libre):

| columna | tipo | notas |
|---|---|---|
| id | uuid pk default gen_random_uuid() | |
| slug | text not null unique | check `^[a-z0-9]+(-[a-z0-9]+)*$`; se genera del título al crear y no se edita después (es la URL pública) |
| categoria | text not null | check in ('deporte','feria','cultura','festival','congreso','gastronomia','otro') |
| titulo_es, titulo_en | text not null default '' | |
| resumen_es, resumen_en | text not null default '' | máx. 300 caracteres (check) |
| cuerpo_es, cuerpo_en | text not null default '' | Markdown; puede contener la marca `{{casa}}` (ver abajo) |
| imagen_portada | text | URL pública en el bucket `imagenes-noticias` |
| lugar | text not null default '' | |
| fecha_evento_inicio | date | |
| fecha_evento_fin | date | |
| meta_titulo_es, meta_titulo_en | text not null default '' | título SEO (máx. 60 caracteres, check) |
| meta_descripcion_es, meta_descripcion_en | text not null default '' | descripción SEO (máx. 160, check) |
| imagen_portada_alt_es, imagen_portada_alt_en | text not null default '' | texto alternativo de la portada |
| palabra_clave | text not null default '' | palabra clave principal (solo uso interno/editorial) |
| datos_clave | jsonb not null default '[]' | arreglo de `{valor, etiqueta_es, etiqueta_en}`, máx. 6: tarjetas de cifras |
| preguntas | jsonb not null default '[]' | arreglo de `{p_es, r_es, p_en, r_en}`: preguntas frecuentes |
| publicada | boolean not null default false | |
| publicada_en | timestamptz | se fija al publicar por primera vez (trigger o la propia app) |
| created_at, updated_at | timestamptz default now() | updated_at se actualiza en cada edición |

RLS:
- `select` para `anon` y `authenticated` solo si `publicada = true` (un borrador nunca es público).
- `all` para `authenticated` con `public.tiene_permiso('marketing')` (mismo permiso que `lugares_guia`; no tocar `tiene_permiso()`).
- Bucket público `imagenes-noticias` (5 MB, mismas políticas de storage que `imagenes-guia` en 0034).

Marca `{{casa}}` en el cuerpo: lugar donde la web inserta el bloque promocional de Casa Randa. Si no aparece, la web lo agrega al final. La tarea 022 lo renderiza; aquí solo se guarda y se documenta en el formulario.

Lectura desde la web: `apps/web/src/lib/noticias.ts` exporta
```ts
export interface Noticia { slug: string; categoria: string; titulo: {es:string;en:string}; resumen: {es:string;en:string}; cuerpo: {es:string;en:string}; imagenPortada?: string; imagenPortadaAlt: {es:string;en:string}; metaTitulo: {es:string;en:string}; metaDescripcion: {es:string;en:string}; datosClave: {valor:string;etiqueta:{es:string;en:string}}[]; preguntas: {p:{es:string;en:string};r:{es:string;en:string}}[]; actualizadaEn: string; lugar: string; fechaEventoInicio?: string; fechaEventoFin?: string; publicadaEn: string; }
export async function obtenerNoticias(): Promise<Noticia[]>;      // publicadas, más recientes primero
export async function obtenerNoticia(slug: string): Promise<Noticia | null>;
```
Igual que `apps/web/src/lib/guia.ts`: un error de consulta **lanza** (no devuelve lista vacía).

## Archivos a tocar
- `supabase/migrations/0044_noticias.sql` - tabla, RLS, bucket y políticas, y la noticia semilla (ver abajo).
- `apps/web/src/lib/noticias.ts` - lectura pública (patrón de `lib/guia.ts`).
- `apps/intranet/src/lib/permisos.ts` - `RUTAS["/noticias"] = ["marketing"]`.
- `packages/data/src/slug.ts` (exportada desde `@casa-randa/data`) - función pura `slugDesdeTitulo(titulo)`: minúsculas, sin acentos, guiones; para que web e intranet la compartan. Sin dependencias nuevas.
- `apps/web/tests/noticias.test.mjs` - prueba de `slugDesdeTitulo` (acentos, ñ, signos, espacios múltiples, título vacío).
- Documentar en `docs/coordinacion-agentes.md` (una entrada corta) y en `CLAUDE.md` (una línea en la arquitectura de web e intranet).

## Noticia semilla
Cargar en la migración (incluyendo las secciones `datos_clave`, `preguntas`, meta títulos/descripciones y textos alt del archivo) (con `$g$...$g$` como en 0034) la noticia de `.ai/contenido/noticia-ironman-703-panama-2027.md`: slug, categoría, lugar, fechas, y los textos ES/EN **tal cual están en ese archivo** (léelos del archivo con un script o cópialos literalmente, sin reescribir). Queda con `publicada = false` (Iván la publica tras confirmar un dato).

## Criterios de aceptación
- [ ] La migración corre en una base limpia y es idempotente donde corresponde; `anon` no puede leer borradores (la prueba con rol `anon` la hace Claude contra la base real en una transacción que se revierte: no la intentes (no hay Docker en tu entorno)).
- [ ] `obtenerNoticias()` solo devuelve publicadas, ordenadas por `publicada_en` descendente.
- [ ] `RUTAS["/noticias"] = ["marketing"]` existe en `permisos.ts`.
- [ ] `slugDesdeTitulo` genera slugs válidos para el check de la tabla.
- [ ] La migración crea el bucket `imagenes-noticias` con políticas de storage (solo `marketing` escribe).
- [ ] Sin dependencias nuevas.

- [ ] Los checks de longitud (meta título ≤ 60, meta descripción ≤ 160, resumen ≤ 300) rechazan valores más largos.

## Fuera de alcance
- Cualquier página o componente visual: web pública (tarea 022) e intranet, menú y formulario de administración (tarea 023). No toques `AppShell.tsx` ni `apps/*/src/app/**/page.tsx`.
- Aplicar la migración a producción: la aplica Claude tras revisarla. No ejecutes nada contra la base real.
- Comentarios, etiquetas, buscador, boletín por correo.

## Verificación
```bash
cd ~/dev/casa-randa-noticias && pnpm install --frozen-lockfile && pnpm --filter @casa-randa/web test
```


## Bloqueos
(Codex escribe aquí si se detiene)

## Resultado
- Archivos: `supabase/migrations/0044_noticias.sql`, `apps/web/src/lib/noticias.ts`, `apps/intranet/src/lib/permisos.ts`, `packages/data/src/{slug,index}.ts`, `apps/web/tests/noticias.test.mjs`, `CLAUDE.md` y `docs/coordinacion-agentes.md`.
- `pnpm --filter @casa-randa/web test`: 15 pruebas aprobadas; `git diff --check`: aprobado.
- `pnpm --filter @casa-randa/web exec tsc --noEmit --incremental false`: falla por `LayoutProps` en `src/app/layout.tsx:78`.
- Migración y rol anon pendientes de verificación de Claude en base aislada o transacción revertida; no se conectó a producción.

Nota de Claude: las dependencias ya están instaladas (`node_modules` listo); no ejecutes `pnpm install`. Esta versión de la tarea incluye las columnas de SEO y enganche (`meta_*`, `imagen_portada_alt_*`, `datos_clave`, `preguntas`).
