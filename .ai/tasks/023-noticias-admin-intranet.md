# 023 - Noticias de turismo: administración en la intranet

## Objetivo
Una sección "Noticias" en la intranet para crear, editar, publicar/despublicar y borrar artículos del blog, con portada. Consume la tabla `noticias` y `slugDesdeTitulo` de la tarea 021 (contrato de datos allí). Usa **datos de prueba**.

## Archivos a tocar
- `apps/intranet/src/app/(app)/noticias/page.tsx` - patrón de `(app)/que-hacer/page.tsx` (lista + formulario, `useTable`/`useCreate`/`useUpdate`/`useDelete`, subida de imágenes como `subirImagenProducto()`): lista con estado Borrador/Publicada y fecha del evento; formulario con título ES/EN, resumen (máx. 300 caracteres con contador), cuerpo Markdown ES/EN, categoría, lugar, fechas del evento y portada (bucket `imagenes-noticias`, URL pública). Campos SEO con contador de caracteres y aviso al pasar el límite (meta título 60, meta descripción 160), texto alternativo de la portada, palabra clave. Editor de `datos_clave` (hasta 6 pares valor/etiqueta ES/EN) y de `preguntas` frecuentes (agregar/quitar filas). Indicador de lectura: palabras y minutos estimados, con aviso si el cuerpo supera ~450 palabras ("las lecturas cortas funcionan mejor"). Ayuda junto al cuerpo: Markdown básico (títulos `##`, listas, negrita, enlaces) y la marca `{{casa}}` = "aquí aparece la tarjeta de Casa Randa". Botón Publicar/Despublicar (fija `publicada_en` la primera vez). Slug generado con `slugDesdeTitulo` al crear, de solo lectura después. Borrar con `window.confirm`; al borrar se intenta borrar la portada (mejor esfuerzo).
- `apps/intranet/src/components/layout/AppShell.tsx` - ítem "Noticias" junto a "Qué hacer" (`conCotizaciones`), ícono de línea del mismo estilo (18×18, trazo 1.6).

## Criterios de aceptación
- [ ] Usuario con permiso `marketing` ve el menú y la página; sin el permiso no (ya cubierto por `RUTAS["/noticias"]`).
- [ ] Crear, editar, publicar, despublicar y borrar funcionan; los errores se muestran en pantalla.
- [ ] Mismos tokens y estilos de la intranet (Archivo, `caoba`, `panel`, `line`); responsive desde 375 px, sin scroll horizontal; accesible (etiquetas en inputs, foco visible).
- [ ] Sin dependencias nuevas.

## Fuera de alcance
Migración, `lib/noticias.ts`, páginas públicas, permisos.

## Verificación
```bash
cd ~/dev/casa-randa-noticias && pnpm install && pnpm --filter @casa-randa/intranet build
```

## Bloqueos
(El agente escribe aquí si se detiene)

## Resultado
(Resumen: archivos tocados, comando, resultado. Máximo 10 líneas)
