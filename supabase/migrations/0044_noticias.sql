begin;
create table public.noticias (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 categoria text not null check (categoria in ('deporte','feria','cultura','festival','congreso','gastronomia','otro')),
 titulo_es text not null default '', titulo_en text not null default '',
 resumen_es text not null default '' check (char_length(resumen_es) <= 300),
 resumen_en text not null default '' check (char_length(resumen_en) <= 300),
 cuerpo_es text not null default '', cuerpo_en text not null default '', imagen_portada text,
 lugar text not null default '', fecha_evento_inicio date, fecha_evento_fin date,
 meta_titulo_es text not null default '' check (char_length(meta_titulo_es) <= 60),
 meta_titulo_en text not null default '' check (char_length(meta_titulo_en) <= 60),
 meta_descripcion_es text not null default '' check (char_length(meta_descripcion_es) <= 160),
 meta_descripcion_en text not null default '' check (char_length(meta_descripcion_en) <= 160),
 imagen_portada_alt_es text not null default '', imagen_portada_alt_en text not null default '',
 palabra_clave text not null default '',
 datos_clave jsonb not null default '[]'::jsonb check (case when jsonb_typeof(datos_clave) = 'array' then jsonb_array_length(datos_clave) <= 6 else false end),
 preguntas jsonb not null default '[]'::jsonb check (jsonb_typeof(preguntas) = 'array'),
 publicada boolean not null default false, publicada_en timestamptz,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create function public.noticias_fechas() returns trigger language plpgsql as $$
begin
 if tg_op = 'UPDATE' then
   new.updated_at := now();
   if old.publicada_en is not null then new.publicada_en := old.publicada_en; end if;
 end if;
 if new.publicada and new.publicada_en is null then new.publicada_en := now(); end if;
 return new;
end;
$$;
create trigger noticias_fechas before insert or update on public.noticias for each row execute function public.noticias_fechas();
alter table public.noticias enable row level security;
create policy publico_lee_noticias on public.noticias for select to anon, authenticated using (publicada = true);
create policy marketing_gestiona_noticias on public.noticias for all to authenticated
 using (public.tiene_permiso('marketing')) with check (public.tiene_permiso('marketing'));
insert into storage.buckets (id, name, public, file_size_limit)
 values ('imagenes-noticias', 'imagenes-noticias', true, 5242880) on conflict (id) do nothing;
create policy intranet_sube_imagenes_noticias on storage.objects for insert to authenticated
 with check (bucket_id = 'imagenes-noticias' and public.tiene_permiso('marketing'));
create policy intranet_actualiza_imagenes_noticias on storage.objects for update to authenticated
 using (bucket_id = 'imagenes-noticias' and public.tiene_permiso('marketing'))
 with check (bucket_id = 'imagenes-noticias' and public.tiene_permiso('marketing'));
create policy intranet_borra_imagenes_noticias on storage.objects for delete to authenticated
 using (bucket_id = 'imagenes-noticias' and public.tiene_permiso('marketing'));
insert into public.noticias (slug, categoria, titulo_es, titulo_en, resumen_es, resumen_en,
 cuerpo_es, cuerpo_en, lugar, fecha_evento_inicio, meta_titulo_es, meta_titulo_en,
 meta_descripcion_es, meta_descripcion_en, imagen_portada_alt_es, imagen_portada_alt_en,
 palabra_clave, datos_clave, preguntas, publicada) values (
  $g$ironman-70-3-panama-2027$g$,
  $g$deporte$g$,
  $g$Ironman 70.3 Panamá 2027: nadar en el Canal y dónde dormir sin que se agote$g$,
  $g$IRONMAN 70.3 Panama 2027: swimming in the Canal and where to stay before it sells out$g$,
  $g$El 28 de febrero de 2027 miles de atletas y sus familias llegan a Panamá. Te contamos lo esencial en 2 minutos y cómo asegurar alojamiento.$g$,
  $g$On February 28, 2027 thousands of athletes and their families arrive in Panama. The essentials in 2 minutes, and how to secure lodging.$g$,
  $g$**¿Nadar entre barcos gigantes? Sí: en Panamá la natación del Ironman 70.3 se hace en el Canal.** Y cada año llega con miles de atletas... y sus familias.

## Lo esencial

- **Cuándo:** 28 de febrero de 2027 (confirma en el sitio oficial de IRONMAN).
- **Dónde:** Canal de Panamá, la ciudad y la zona de Amador.
- **Quién llega:** atletas de toda América y Europa, casi siempre con pareja, familia o equipo.
- **Por qué importa:** la edición 2026 dejó unos **US$5 millones** a la ciudad, según La Estrella de Panamá, y Panamá mantiene la franquicia tres años más.

## El problema: alojarse todos juntos

Un hotel reparte al grupo en cuartos sueltos, sin dónde guardar bicicletas ni cocinar la comida pre-carrera. Y lo bueno se agota semanas antes.

{{casa}}

## Antes de viajar

1. **Reserva ya:** las casas grandes se agotan primero.
2. **Llega 3 a 5 días antes** para aclimatarte al calor.
3. **Mira qué hacer:** Casco Antiguo, esclusas de Miraflores, gastronomía. Está todo en nuestra [guía de Panamá](/que-hacer-en-panama).$g$,
  $g$**Swimming among giant ships? Yes: in Panama the IRONMAN 70.3 swim happens in the Canal.** And every year it brings thousands of athletes... and their families.

## The essentials

- **When:** February 28, 2027 (confirm on the official IRONMAN website).
- **Where:** the Panama Canal, the city and the Amador area.
- **Who comes:** athletes from across the Americas and Europe, almost always with a partner, family or team.
- **Why it matters:** the 2026 edition left about **US$5 million** in the city, per La Estrella de Panamá, and Panama keeps the franchise for three more years.

## The problem: staying together

A hotel splits the group across separate rooms, with nowhere to store bikes or cook the pre-race meal. And the good places sell out weeks ahead.

{{casa}}

## Before you travel

1. **Book now:** large houses go first.
2. **Arrive 3 to 5 days early** to adjust to the heat.
3. **Plan what to do:** Old Town, Miraflores Locks, local food. It is all in our [Panama guide](/que-hacer-en-panama).$g$,
  $g$Amador, Ciudad de Panamá$g$,
  $g$2027-02-28$g$,
  $g$Ironman 70.3 Panamá 2027: fecha, recorrido y dónde alojarte$g$,
  $g$IRONMAN 70.3 Panama 2027: date, course and where to stay$g$,
  $g$El 28 de febrero de 2027 se nada en el Canal de Panamá. Fecha, recorrido y dónde quedarse con todo tu equipo en una casa de 6 habitaciones.$g$,
  $g$On February 28, 2027 athletes swim in the Panama Canal. Date, course and where to stay with your whole team in a 6-bedroom house.$g$,
  $g$Triatletas nadando en el Canal de Panamá al amanecer$g$,
  $g$Triathletes swimming in the Panama Canal at sunrise$g$,
  $g$ironman 70.3 panamá 2027 alojamiento$g$,
  $g$[{"valor": "28 feb 2027", "etiqueta_es": "Fecha del evento", "etiqueta_en": "Race date"}, {"valor": "1,9 km", "etiqueta_es": "Natación en el Canal", "etiqueta_en": "Swim in the Canal"}, {"valor": "90 km", "etiqueta_es": "Ciclismo por la ciudad", "etiqueta_en": "Bike through the city"}, {"valor": "21,1 km", "etiqueta_es": "Carrera en Amador", "etiqueta_en": "Run in Amador"}, {"valor": "US$5 M", "etiqueta_es": "Impacto económico en 2026", "etiqueta_en": "2026 economic impact"}]$g$::jsonb,
  $g$[{"p_es": "¿Cuándo es el Ironman 70.3 Panamá 2027?", "r_es": "El 28 de febrero de 2027, según la información publicada; confirma fecha y horarios en el sitio oficial de IRONMAN.", "p_en": "When is IRONMAN 70.3 Panama 2027?", "r_en": "February 28, 2027 per published information; confirm date and schedule on the official IRONMAN website."}, {"p_es": "¿Dónde se nada?", "r_es": "En el Canal de Panamá: 1,9 km.", "p_en": "Where is the swim?", "r_en": "In the Panama Canal: 1.9 km."}, {"p_es": "¿Dónde alojarse con todo el equipo?", "r_es": "En una casa completa cerca del Canal, con espacio para bicicletas y cocina para la comida previa.", "p_en": "Where to stay with the whole team?", "r_en": "In a whole house near the Canal, with room for bikes and a kitchen for the pre-race meal."}]$g$::jsonb,
 false) on conflict (slug) do nothing;
commit;
