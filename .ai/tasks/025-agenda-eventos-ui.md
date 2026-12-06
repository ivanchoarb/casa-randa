# 025 - Agenda de eventos 2027: páginas públicas y administración

## Objetivo
Mostrar la agenda como una página pensada para **posicionarse en Google** ("eventos en Panamá 2027", "ferias en Panamá 2027") y para vender la casa a quien viaja a esos eventos. Consume el contrato de la tarea 024. Datos de prueba si aún no está integrada.

## Páginas públicas
- Español `/eventos-panama` · inglés `/en/events`, renderizadas en el servidor, con `hreflang`/`canonical`, ISR (`revalidate = 300`).
- Línea de tiempo vertical **de lo más próximo a lo más lejano**, agrupada por mes con encabezado ("Enero 2027"), con `agruparPorMes`. Cada evento: fecha (rango legible), categoría con ícono, lugar, etiqueta "Interior" o "Ciudad de Panamá", descripción breve, etiqueta "Fecha por confirmar" cuando `confirmada = false`, enlace "Leer más" al artículo si hay `noticia_slug` publicado y "Sitio oficial" si hay `url_oficial`. El mes en curso y el evento más cercano resaltados.
- Filtros (sin recargar): categoría y "Ciudad de Panamá / Todo el país". Un solo `h1`; el estado vacío invita a ver `/noticias`.
- **Bloque Casa Randa** reutilizando `BloqueCasa` de la tarea 022 tras el primer mes y al final: "¿Vienes por un evento? 6 habitaciones, 6 baños, hasta 16 huéspedes bajo el mismo techo" + botón a cotizar. No repetir más de 2 veces.
- SEO: `generateMetadata` con título y descripción propios del año, Open Graph, JSON-LD `ItemList` y **`Event`** por cada evento (name, startDate, endDate, location con `Place`/`address`, `eventStatus`, `eventAttendanceMode` = presencial, url), sin inventar organizador. Entrada en `sitemap.ts` (ES y EN) y línea en `llms.txt`.
- Enlace "Eventos" / "Events" en `SiteHeader.tsx` y `SiteFooter.tsx`; desde cada artículo de noticias con evento relacionado, enlace a la agenda.
- Diseño: tokens de `globals.css`, responsive desde 375 px, `prefers-reduced-motion`, accesible (la línea de tiempo es una lista `<ol>`; los filtros son botones con `aria-pressed`).

## Administración (intranet)
- `apps/intranet/src/app/(app)/eventos/page.tsx` (patrón de `(app)/que-hacer/page.tsx`) + ítem "Eventos" en `AppShell.tsx` junto a "Noticias": lista ordenada por fecha, con estado Borrador/Publicado y etiqueta de pasado; formulario con nombre ES/EN, categoría, zona, lugar, fechas, "fecha confirmada", descripción ES/EN (contador 200), sitio oficial y artículo relacionado (lista desplegable de noticias). Publicar/despublicar, duplicar y borrar con confirmación. Slug con `slugDesdeTitulo` al crear, solo lectura después.

## Archivos a tocar
`apps/web/src/app/eventos-panama/**`, `apps/web/src/app/en/events/**`, `apps/web/src/components/eventos/**`, `apps/web/src/components/ui/SiteHeader.tsx`, `SiteFooter.tsx`, `apps/web/src/app/sitemap.ts`, `apps/web/public/llms.txt`, `apps/intranet/src/app/(app)/eventos/page.tsx`, `apps/intranet/src/components/layout/AppShell.tsx`.

## Criterios de aceptación
- [ ] La agenda muestra solo eventos publicados y no terminados, en orden ascendente, agrupados por mes.
- [ ] El HTML del servidor contiene `h1`, meta description, Open Graph, `ItemList` y un `Event` por cada evento; verificado con `curl` sobre `next start`.
- [ ] Las dos versiones de idioma tienen URL propia y `hreflang` correcto.
- [ ] Sin dependencias nuevas. Sin colores fuera de los tokens.
- [ ] Intranet: crear, editar, publicar, despublicar y borrar funcionan; solo con permiso `marketing`.

## Fuera de alcance
Migraciones y `lib/eventos.ts` (024); mapa interactivo; suscripción por correo a la agenda.

## Verificación
```bash
cd ~/dev/casa-randa-noticias && pnpm --filter @casa-randa/web test && pnpm --filter @casa-randa/web build && pnpm --filter @casa-randa/intranet build
```

## Bloqueos
(El agente escribe aquí si se detiene)

## Resultado
(Resumen: archivos tocados, comando, resultado. Máximo 10 líneas)
