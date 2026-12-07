"use client";

import Image from "next/image";
import { useRef } from "react";
import { ROOMS } from "@casa-randa/data";
import { RevelarFoto } from "@/components/ui/Revelar";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

type Foto = { src: string; es: string; en: string; altEs: string; altEn: string };

// Fotos reales de la casa (carpeta public/images/casa). Los pies de foto
// solo dicen lo que se ve en la imagen.
const AREAS: Foto[] = [
  { src: "sala-principal", es: "Sala principal, con sofá en L y sillones de ratán", en: "Main living room, with an L-shaped sofa and rattan armchairs", altEs: "Sala principal con sofá gris y sillones de ratán", altEn: "Living room with a grey sofa and rattan armchairs" },
  { src: "sala-comedor", es: "Sala y comedor en un solo espacio, con pisos de caoba", en: "Living and dining in one open space, with mahogany floors", altEs: "Sala amplia con ventanales y comedor al fondo", altEn: "Wide living room with tall windows and the dining table behind" },
  { src: "comedor", es: "Comedor de madera junto a los ventanales", en: "Wooden dining table by the tall windows", altEs: "Mesa de comedor de madera con sillas", altEn: "Wooden dining table with chairs" },
  { src: "cocina", es: "Cocina abierta al comedor", en: "Kitchen open to the dining area", altEs: "Cocina con barra abierta al comedor", altEn: "Kitchen with a bar open to the dining area" },
  { src: "sala-cuero", es: "Sala con sofá de cuero", en: "Sitting room with a leather sofa", altEs: "Sala amplia con sofá de cuero y plantas", altEn: "Large sitting room with a leather sofa and plants" },
  { src: "patio-cubierto", es: "Patio cubierto con mesa para el grupo", en: "Covered patio with a table for the group", altEs: "Patio cubierto con mesa, sillas y jardín", altEn: "Covered patio with a table, chairs and garden" },
  { src: "balcon", es: "Balcón con sillones de cuerda", en: "Balcony with rope armchairs", altEs: "Balcón de madera con dos sillones de cuerda", altEn: "Wooden balcony with two rope armchairs" },
  { src: "lavanderia", es: "Lavandería con lavadora y secadora", en: "Laundry with washer and dryer", altEs: "Lavadora y secadora en la lavandería", altEn: "Washer and dryer in the laundry room" },
];

const HABITACIONES: Foto[] = [
  { src: "habitacion-king", es: "Habitación con cama king", en: "Bedroom with a king bed", altEs: "Habitación con cama king y baño privado", altEn: "Bedroom with a king bed and private bathroom" },
  { src: "habitacion-individuales-1", es: "Habitación con dos camas individuales", en: "Bedroom with two twin beds", altEs: "Habitación con dos camas individuales y ventanales", altEn: "Bedroom with two twin beds and tall windows" },
  { src: "habitacion-individuales-2", es: "Camas individuales, con escritorio y aire acondicionado", en: "Twin beds, with a desk and air conditioning", altEs: "Habitación con camas individuales azules y escritorio", altEn: "Bedroom with blue twin beds and a desk" },
  { src: "habitacion-individuales-3", es: "Habitación con camas individuales y TV", en: "Bedroom with twin beds and a TV", altEs: "Habitación con camas individuales, escritorio y televisor", altEn: "Bedroom with twin beds, a desk and a TV" },
  { src: "habitacion-individuales-4", es: "Habitación con camas individuales y cabecera de madera", en: "Bedroom with twin beds and a wood headboard", altEs: "Habitación con dos camas individuales, cabecera de madera y piso de caoba", altEn: "Bedroom with two twin beds, a wood headboard and mahogany floors" },
  { src: "habitacion-individuales-5", es: "Habitación luminosa con ventanales y TV", en: "Bright bedroom with tall windows and a TV", altEs: "Habitación con camas individuales, ventanales y televisor", altEn: "Bedroom with twin beds, tall windows and a TV" },
];

function camas(room: (typeof ROOMS)[number], es: boolean) {
  return room.beds
    .map(([tipo, n]) => (tipo === "king" ? (es ? "Cama king" : "King bed") : es ? `${n} camas individuales` : `${n} twin beds`))
    .join(", ");
}

function Carrusel({ fotos, es, etiqueta }: { fotos: Foto[]; es: boolean; etiqueta: string }) {
  const ul = useRef<HTMLUListElement>(null);
  const mover = (dir: 1 | -1) => ul.current?.scrollBy({ left: dir * ul.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div>
      <div className="hidden justify-end gap-2 md:flex">
        {([-1, 1] as const).map((dir) => (
          <button
            key={dir}
            type="button"
            onClick={() => mover(dir)}
            aria-label={dir < 0 ? (es ? `${etiqueta}: anteriores` : `${etiqueta}: previous`) : (es ? `${etiqueta}: siguientes` : `${etiqueta}: next`)}
            className="flex size-10 items-center justify-center rounded-full border border-[var(--ink)]/15 text-lg transition-transform duration-150 hover:bg-[var(--panel)] active:scale-95"
          >
            {dir < 0 ? "‹" : "›"}
          </button>
        ))}
      </div>
      <ul ref={ul} className="-mx-6 mt-4 flex scroll-pl-6 snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth overscroll-x-contain px-6 pb-4 [scrollbar-width:none] md:mx-0 md:scroll-pl-0 md:px-0">
        {fotos.map((f, i) => (
          <li key={f.src} className="w-[84%] shrink-0 snap-start sm:w-[58%] lg:w-[40%]">
            <figure>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--ink)]/8">
                <Image
                  src={`/images/casa/${f.src}.jpg`}
                  alt={es ? f.altEs : f.altEn}
                  fill
                  sizes="(max-width: 640px) 84vw, (max-width: 1024px) 58vw, 480px"
                  className="object-cover"
                  priority={i === 0 && etiqueta === "Áreas"}
                />
              </div>
              <figcaption className="mt-3 text-sm text-[var(--ink-2)]">{es ? f.es : f.en}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Casa() {
  const { lang } = useLanguage();
  const es = lang === "es";

  return (
    <section id="casa" aria-labelledby="la-casa" className="bg-[var(--ground)]">
      <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02] lg:col-span-6">
            <span id="la-casa">{es ? "La casa" : "The house"}</span>
          </h2>
          <div className="max-w-[46ch] space-y-3 text-lg leading-relaxed text-[var(--ink-2)] lg:col-span-6 lg:pt-3">
            <p>
              {es
                ? "Seis habitaciones, cada una con su baño privado. La casa entera es de su grupo: nadie más se hospeda aquí."
                : "Six bedrooms, each with its own private bathroom. The whole house is your group's: no other guests stay here."}
            </p>
            <p className="text-base">
              {es
                ? "Catorce duermen cómodos. El huésped 15 y el 16 usan camas adicionales, con un cargo de 40 USD por persona y noche."
                : "Fourteen sleep comfortably. Guests 15 and 16 use extra beds, at $40 per person per night."}
            </p>
          </div>
        </div>

        <div className="mt-16 sm:mt-20">
          <h3 className="text-2xl font-semibold tracking-[-0.02em]">{es ? "Áreas de la casa" : "Around the house"}</h3>
          <RevelarFoto>
            <Carrusel fotos={AREAS} es={es} etiqueta="Áreas" />
          </RevelarFoto>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">{es ? "Una con cama king, cinco con camas individuales" : "One king room, five with twin beds"}</h3>
            <ul className="mt-6 divide-y divide-[var(--ink)]/12 border-y border-[var(--ink)]/12">
              {ROOMS.map((r) => (
                <li key={r.n} className="flex items-baseline justify-between gap-4 py-3.5">
                  <span>
                    <span className="font-semibold">{es ? `Habitación ${r.n}` : `Room ${r.n}`}</span>
                    <span className="mt-0.5 block text-sm text-[var(--ink-2)]">{camas(r, es)}</span>
                  </span>
                  <span className="shrink-0 text-sm text-[var(--ink-2)]">{es ? `${r.sleeps} personas` : `${r.sleeps} guests`}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0 lg:col-span-8">
            <Carrusel fotos={HABITACIONES} es={es} etiqueta="Habitaciones" />
          </div>
        </div>
      </div>
    </section>
  );
}
