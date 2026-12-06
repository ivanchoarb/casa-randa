begin;
create table public.eventos_panama (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 categoria text not null check (categoria in ('deporte','feria','congreso','festival','cultura','feriado','otro')),
 zona text not null default 'ciudad' check (zona in ('ciudad','interior')),
 nombre_es text not null, nombre_en text not null,
 descripcion_es text not null default '' check (char_length(descripcion_es) <= 200),
 descripcion_en text not null default '' check (char_length(descripcion_en) <= 200),
 lugar text not null default '', fecha_inicio date not null, fecha_fin date,
 confirmada boolean not null default true, url_oficial text, noticia_slug text,
 publicado boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check (fecha_fin is null or fecha_fin >= fecha_inicio)
);
create function public.eventos_panama_actualizar_fecha() returns trigger language plpgsql as $$
begin
 new.updated_at := now();
 return new;
end;
$$;
create trigger eventos_panama_actualizar_fecha before update on public.eventos_panama
 for each row execute function public.eventos_panama_actualizar_fecha();
alter table public.eventos_panama enable row level security;
create policy publico_lee_eventos on public.eventos_panama for select to anon, authenticated using (publicado = true);
create policy marketing_gestiona_eventos on public.eventos_panama for all to authenticated
 using (public.tiene_permiso('marketing')) with check (public.tiene_permiso('marketing'));
insert into public.eventos_panama (slug,categoria,zona,nombre_es,nombre_en,descripcion_es,descripcion_en,lugar,fecha_inicio,fecha_fin,confirmada,noticia_slug,publicado) values
('feria-internacional-de-las-flores-y-del-cafe','feria','interior','Feria Internacional de las Flores y del Café','International Flower and Coffee Fair','Feria en Boquete, Chiriquí.','Fair in Boquete, Chiriquí.','Boquete, Chiriquí','2027-01-06','2027-01-17',true,null,false),
('panama-jazz-festival-24-a-edicion','festival','ciudad','Panama Jazz Festival (24.ª edición)','Panama Jazz Festival (24th edition)','24.ª edición en Ciudad de Panamá.','24th edition in Panama City.','Ciudad de Panamá','2027-01-14','2027-01-16',true,null,false),
('live-and-invest-overseas-conferencia-panama','congreso','ciudad','Live and Invest Overseas, conferencia Panamá','Live and Invest Overseas, Panama conference','Conferencia en el Sortis Hotel.','Conference at the Sortis Hotel.','Sortis Hotel, Ciudad de Panamá','2027-01-20','2027-01-22',true,null,false),
('bbq-fest-panama-aval-kcbs','festival','interior','BBQ Fest Panamá (aval KCBS)','BBQ Fest Panama (KCBS sanctioned)','Festival en La Chorrera con aval KCBS.','KCBS-sanctioned festival in La Chorrera.','La Chorrera','2027-01-23',null,true,null,false),
('carnaval','cultura','ciudad','Carnaval','Carnival','Carnaval en Panamá; Las Tablas aún no tiene programa oficial.','Carnival in Panama; Las Tablas does not yet have an official program.','Panamá (Las Tablas sin programa oficial aún)','2027-02-06','2027-02-09',false,null,false),
('ironman-70-3-panama','deporte','ciudad','Ironman 70.3 Panamá','IRONMAN 70.3 Panama','Evento deportivo en Amador.','Sporting event in Amador.','Amador, Ciudad de Panamá','2027-02-28',null,true,'ironman-70-3-panama-2027',false),
('ieee-wcnc-conferencia-de-comunicaciones-inalambricas','congreso','ciudad','IEEE WCNC (conferencia de comunicaciones inalámbricas)','IEEE WCNC (wireless communications conference)','Conferencia de comunicaciones inalámbricas en Ciudad de Panamá.','Wireless communications conference in Panama City.','Ciudad de Panamá','2027-03-05','2027-03-08',true,null,false),
('semana-santa-feriado-largo','feriado','ciudad','Semana Santa (feriado largo)','Holy Week (long holiday)','Semana Santa en todo el país.','Holy Week throughout the country.','Todo el país','2027-03-25','2027-03-28',true,null,false),
('feria-nacional-de-torti','feria','interior','Feria Nacional de Tortí','Tortí National Fair','Feria en Tortí, Panamá Este.','Fair in Tortí, eastern Panama.','Tortí, Panamá Este','2027-04-01','2027-04-05',true,null,false),
('expocomer-expo-logistica-expo-electrica-expo-tech','feria','ciudad','EXPOCOMER + Expo Logística + Expo Eléctrica + Expo Tech','EXPOCOMER + Expo Logistics + Expo Electric + Expo Tech','Ferias en el Panama Convention Center, Amador.','Trade fairs at the Panama Convention Center, Amador.','Panama Convention Center, Amador','2027-04-06','2027-04-08',true,null,false),
('feria-de-colon','feria','interior','Feria de Colón','Colón Fair','Feria en Colón.','Fair in Colón.','Colón','2027-04-08','2027-04-18',true,null,false),
('feria-de-cocle','feria','interior','Feria de Coclé','Coclé Fair','Feria en Coclé.','Fair in Coclé.','Coclé','2027-09-09','2027-09-13',true,null,false),
('feria-internacional-del-mar','feria','interior','Feria Internacional del Mar','International Sea Fair','Feria en Bocas del Toro.','Fair in Bocas del Toro.','Bocas del Toro','2027-09-15','2027-09-19',true,null,false),
('feria-de-tanara','feria','interior','Feria de Tanara','Tanara Fair','Feria en Tanara.','Fair in Tanara.','Tanara','2027-09-16','2027-09-19',true,null,false),
('forever-wedding-summit-2027','congreso','ciudad','Forever Wedding Summit 2027','Forever Wedding Summit 2027','Congreso en Panamá.','Summit in Panama.','Panamá','2027-09-28','2027-09-29',true,null,false);
commit;
