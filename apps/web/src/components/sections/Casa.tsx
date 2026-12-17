"use client";

import Image from "next/image";
import { Carousel } from "@/components/ui/Carousel";
import ImageGallery from "@/components/ui/image-gallery";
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

function Carrusel({ fotos, es, etiqueta }: { fotos: Foto[]; es: boolean; etiqueta: string }) {
  return (
    <Carousel
      label={etiqueta}
      slideSize="min(84cqw, 520px)"
      slideLabel={(i, n) => (es ? `${i + 1} de ${n}` : `${i + 1} of ${n}`)}
      className="mt-4"
    >
      {fotos.map((f, i) => (
        <figure key={f.src}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[var(--ink)]/8">
            <Image
              src={`/images/casa/${f.src}.jpg`}
              alt={es ? f.altEs : f.altEn}
              fill
              sizes="(max-width: 640px) 84vw, 520px"
              className="object-cover"
              priority={i === 0 && etiqueta === "Áreas"}
            />
          </div>
          <figcaption className="mt-3 text-sm text-[var(--ink-2)]">{es ? f.es : f.en}</figcaption>
        </figure>
      ))}
    </Carousel>
  );
}

export function Casa() {
  const { lang } = useLanguage();
  const es = lang === "es";

  return (
    <section id="casa" aria-labelledby="la-casa" className="bg-[var(--ground)]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02]">
            {es ? "Nuestras habitaciones" : "Our bedrooms"}
          </h2>
          <p className="mt-3 text-lg text-[var(--ink-2)]">
            {es ? "Una con cama king, cinco con camas individuales." : "One king room, five with twin beds."}
          </p>
          <div className="md:hidden">
            <Carrusel fotos={HABITACIONES} es={es} etiqueta="Habitaciones" />
          </div>
          <ImageGallery
            label="Habitaciones"
            className="mt-6 hidden md:flex"
            items={HABITACIONES.map((f) => ({ src: `/images/casa/${f.src}.jpg`, alt: es ? f.altEs : f.altEn, caption: es ? f.es : f.en }))}
          />
        </div>

        <div className="mt-14">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02]">
            <span id="la-casa">{es ? "La casa" : "The house"}</span>
          </h2>
          <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-[var(--ink-2)]">
            {es
              ? "La casa entera es de su grupo: nadie más se hospeda aquí."
              : "The whole house is your group's: no other guests stay here."}
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[var(--ink)]/15 pt-6 sm:grid-cols-4">
            {(es
              ? [["6", "habitaciones"], ["6", "baños privados"], ["14", "duermen cómodos"], ["16", "huéspedes como máximo"]]
              : [["6", "bedrooms"], ["6", "private bathrooms"], ["14", "sleep comfortably"], ["16", "guests at most"]]
            ).map(([n, t]) => (
              <div key={t}>
                <dt className="font-[family-name:var(--font-display)] text-4xl leading-none text-[var(--ink)] tabular-nums">{n}</dt>
                <dd className="mt-2 text-sm text-[var(--ink-2)]">{t}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 max-w-[60ch] text-sm text-[var(--ink-2)]">
            {es
              ? "El huésped 15 y el 16 usan camas adicionales, con un cargo de 40 USD por persona y noche."
              : "Guests 15 and 16 use extra beds, at $40 per person per night."}
          </p>
        </div>

        <div className="mt-10">
          <h3 className="text-2xl font-semibold tracking-[-0.02em]">{es ? "Áreas de la casa" : "Around the house"}</h3>
          <RevelarFoto>
            <Carrusel fotos={AREAS} es={es} etiqueta="Áreas" />
          </RevelarFoto>
        </div>
      </div>
    </section>
  );
}
