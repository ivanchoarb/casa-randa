# 022 - Noticias de turismo: páginas públicas del blog (SEO y enganche)

## Objetivo
El blog existe para **atraer tráfico orgánico** y convertir lectores en reservas. Debe estar al máximo en SEO técnico y de contenido, enganchar en los primeros segundos y leerse en 1-2 minutos, con elementos visuales. Depende del contrato de datos de la tarea 021 (`obtenerNoticias`, `obtenerNoticia`); usa **datos de prueba** si aún no está integrada.

## URLs y SEO técnico
- Español: `/noticias` y `/noticias/[slug]`. Inglés: `/en/news` y `/en/news/[slug]`. Cada idioma con su propia URL renderizada en el servidor (hoy el cambio de idioma de otras páginas es solo del cliente, y Google solo indexaría español). El mismo artículo enlaza a su par con `alternates.languages` (`hreflang` es/en + `x-default`) y `canonical` propio.
- `generateMetadata` por artículo: `<title>` = `meta_titulo`, descripción = `meta_descripcion` (si están vacíos, caer a título y resumen), Open Graph (`article:published_time`, `modified_time`, sección = categoría) y Twitter card `summary_large_image`.
- Imagen social: `opengraph-image.tsx` por artículo (Next `ImageResponse`): fondo con la portada o color de marca, título y logo; 1200×630.
- Datos estructurados JSON-LD en la página del artículo: `NewsArticle` (headline, image, datePublished, dateModified, author/publisher = organización Casa Randa, `inLanguage`), `BreadcrumbList`, y `FAQPage` cuando haya preguntas. En el índice: `CollectionPage`.
- `sitemap.ts`: `/noticias`, `/en/news` y cada artículo publicado en ambos idiomas, con `lastModified` y `alternates`. Feed `GET /noticias/feed.xml` (RSS 2.0, ES) y `/en/news/feed.xml`.
- Rendimiento (Core Web Vitals): páginas estáticas con ISR (`revalidate = 300`), `next/image` con `priority` solo en la portada, `sizes` correctos, sin JS innecesario en el artículo (renderizar Markdown en el servidor), fuentes ya cargadas por el layout, sin saltos de layout (reservar altura de imágenes).
- Un solo `h1` (el título), jerarquía `h2`/`h3`, enlaces internos (guía "Qué hacer", cotizador) con texto descriptivo, `alt` real en cada imagen. 404 real (`notFound()`) para slug inexistente o borrador. `robots` ya permite todo; no indexar páginas de borrador (no existen públicas).
- `llms.txt`: línea que presente el blog.

## Enganche y lectura rápida (diseño)
- Parte superior del artículo: título fuerte, **resumen de 1 frase como gancho**, metadatos (categoría, lugar, fecha del evento con ícono de calendario, "N min de lectura" calculado de las palabras), portada grande.
- **Tarjetas de cifras** (`datos_clave`): fila/rejilla de números grandes con etiqueta (ej. "1,9 km · Natación en el Canal"); en móvil, desplazables o 2 columnas. Es el elemento visual principal y debe ser legible de un vistazo.
- Cuerpo en Markdown con tipografía de lectura cómoda (línea de ~65 caracteres), párrafos cortos, listas y negritas bien visibles. Sin HTML crudo (`react-markdown`, **única dependencia aprobada**; sin `rehype-raw`).
- **Bloque Casa Randa** donde está `{{casa}}` (o al final si no hay marca): tarjeta bilingüe con las cifras de la casa (6 habitaciones · 6 baños · cómoda para 14 · hasta 16 huéspedes) y botón "Cotiza tus fechas" a `/#reservar` (`/en#reservar` en inglés). Función pura `partirCuerpo(cuerpo)` en `apps/web/src/lib/noticias-cuerpo.ts`.
- Barra de progreso de lectura fina arriba (CSS, con `prefers-reduced-motion`) y, en móvil, una **barra fija inferior** discreta con el botón "Cotizar" que aparece al pasar el bloque promocional.
- **Preguntas frecuentes** al final (`preguntas`) como acordeón accesible (`<details>`), y debajo "Sigue leyendo": 2-3 artículos relacionados (misma categoría o más recientes).
- Índice `/noticias` y `/en/news`: tarjetas con portada, categoría, fecha del evento, resumen y "N min"; destacado grande para el más reciente; filtro por categoría; estado vacío cuidado.
- Estilo: tokens existentes de `globals.css` (nada de colores nuevos en crudo); `prefers-reduced-motion` respetado; responsive desde 375 px, sin scroll horizontal.

## Archivos a tocar
- `apps/web/src/app/noticias/**` y `apps/web/src/app/en/news/**` (páginas, `opengraph-image.tsx`, `feed.xml/route.ts`), `apps/web/src/components/noticias/**` (`BloqueCasa`, `TarjetasCifras`, `Preguntas`, `ProgresoLectura`, `BarraCotizar`, `TarjetaNoticia`).
- `apps/web/src/lib/noticias-cuerpo.ts` (`partirCuerpo`, `minutosDeLectura`) + `apps/web/tests/noticias-cuerpo.test.mjs`.
- `apps/web/src/components/ui/SiteHeader.tsx`, `SiteFooter.tsx` (enlace "Noticias"/"News"), `apps/web/src/app/sitemap.ts`, `apps/web/public/llms.txt`.

## Criterios de aceptación
- [ ] Cada artículo tiene URL en ambos idiomas con `hreflang`/`canonical` correctos y aparece en el sitemap.
- [ ] El HTML del servidor de un artículo contiene `h1`, `meta description`, Open Graph, JSON-LD `NewsArticle` y (si hay preguntas) `FAQPage`; verificado con `curl` sobre `next start`.
- [ ] `{{casa}}` parte el cuerpo y nunca se ve literal; sin marca, el bloque va al final; marca repetida usa solo la primera.
- [ ] Un artículo sin texto en un idioma no genera esa URL en el sitemap y esa URL responde 404.
- [ ] Un borrador o slug inexistente da 404.
- [ ] Lighthouse móvil sobre un artículo de prueba: Rendimiento ≥ 90, SEO = 100, Accesibilidad ≥ 95 (si se puede ejecutar sin navegador en el entorno; si no, indicar qué no se pudo medir).
- [ ] Solo `react-markdown` como dependencia nueva.

## Fuera de alcance
Tablas, migraciones, intranet y `lib/noticias.ts` (021/023); comentarios, buscador, paginación (si hay más de 12 artículos se hará después); datos reales o secretos.

## Verificación
```bash
cd ~/dev/casa-randa-noticias && pnpm install && pnpm --filter @casa-randa/web test && pnpm --filter @casa-randa/web build
```

## Bloqueos
(El agente escribe aquí si se detiene)

## Resultado
(Resumen: archivos tocados, comando, resultado. Máximo 10 líneas)
