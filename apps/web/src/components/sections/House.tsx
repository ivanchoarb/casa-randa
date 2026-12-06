"use client";

import Image from "next/image";
import { COMMON_EN, COMMON_ES, ROOMS } from "@casa-randa/data";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { Revelar, RevelarFoto, RevelarLista } from "@/components/ui/Revelar";

function camas(room: (typeof ROOMS)[number], lang: "es" | "en") {
  return room.beds
    .map(([tipo, n]) => {
      if (tipo === "king") return lang === "es" ? "Cama king" : "King bed";
      return lang === "es" ? `${n} camas individuales` : `${n} twin beds`;
    })
    .join(", ");
}

// Pie de foto bajo la imagen, no encima: la foto se ve limpia y el texto
// dice algo que la foto no dice.
function Foto({
  src, alt, pie, ratio, sizes, className = "", priority = false, cortina = false,
}: {
  src: string; alt: string; pie: string; ratio: string; sizes: string; className?: string; priority?: boolean; cortina?: boolean;
}) {
  const imagen = (
    <div className={`relative w-full overflow-hidden bg-[var(--ink)]/8 ${ratio}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
  return (
    <Revelar as="figure" className={className} px={10}>
      {cortina ? <RevelarFoto>{imagen}</RevelarFoto> : imagen}
      <figcaption className="mt-2.5 max-w-[48ch] text-sm leading-snug text-[var(--ink-2)]">{pie}</figcaption>
    </Revelar>
  );
}

export function House() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const comunes = es ? COMMON_ES : COMMON_EN;

  return (
    <div className="mx-auto max-w-6xl px-6 py-24 sm:py-32">
      <div className="grid gap-10 lg:grid-cols-12">
        <Revelar as="h2" className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,1.4rem+3.6vw,4.25rem)] leading-[1.04] tracking-[-0.01em] lg:col-span-8">
          {es ? "Seis habitaciones, una sola llave." : "Six bedrooms, one key."}
        </Revelar>
        <Revelar delay={90} className="max-w-[44ch] space-y-4 text-lg leading-relaxed text-[var(--ink-2)] lg:col-span-4 lg:pt-3">
          <p>
            {es
              ? "La casa entera es de su grupo: nadie más se hospeda aquí y cada habitación tiene su propio baño."
              : "The whole house is your group's: no other guests, and every bedroom has its own bathroom."}
          </p>
          <p className="text-base">
            {es
              ? "Catorce duermen cómodos. El huésped 15 y el 16 usan camas adicionales, con un cargo de 40 USD por persona y noche."
              : "Fourteen sleep comfortably. Guests 15 and 16 use extra beds, at $40 per person per night."}
          </p>
        </Revelar>
      </div>

      <Foto
        src="/images/fachada-diablo-heights.jpg"
        alt="Fachada de madera verde de Casa Randa con balcón de caoba y hamaca"
        pie={
          es
            ? "La fachada sobre Calle Hecker: revestimiento de madera, portones de caoba y el balcón con hamaca del segundo piso."
            : "The front on Calle Hecker: wood siding, mahogany gates and the second-floor balcony with its hammock."
        }
        ratio="aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]"
        sizes="(max-width: 1152px) 100vw, 1152px"
        className="mt-16 sm:mt-20"
        priority
        cortina
      />

      <div className="mt-20 grid gap-12 sm:mt-28 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h3 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">{es ? "Por dentro" : "Inside"}</h3>
          <RevelarLista className="mt-8 divide-y divide-[var(--ink)]/12 border-y border-[var(--ink)]/12">
            {comunes.map((texto) => (
              <li key={texto} className="py-3.5 text-[0.95rem] leading-snug">
                {texto}
              </li>
            ))}
          </RevelarLista>
        </div>
        <Foto
          src="/images/sala-principal.jpg"
          alt="Sala principal con ventanales al jardín, sofá gris y sillones de ratán"
          pie={
            es
              ? "La sala principal, con ventanales sobre el jardín. Los pisos son de caoba."
              : "The main living room, with tall windows onto the garden. The floors are mahogany."
          }
          ratio="aspect-[4/3]"
          sizes="(max-width: 1024px) 100vw, 640px"
          className="lg:col-span-7 lg:mt-20"
        />
      </div>

      <div className="mt-24 sm:mt-32">
        <h3 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl">{es ? "Dónde duerme cada uno" : "Who sleeps where"}</h3>
        <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <RevelarLista className="divide-y divide-[var(--ink)]/12 self-start border-y border-[var(--ink)]/12 lg:col-span-5">
            {ROOMS.map((r) => (
              <li key={r.n} className="flex items-baseline justify-between gap-4 py-3.5">
                <span>
                  <span className="font-semibold">{es ? `Habitación ${r.n}` : `Room ${r.n}`}</span>
                  <span className="ml-3 text-[var(--ink-2)]">{camas(r, lang)}</span>
                </span>
                <span className="shrink-0 text-sm text-[var(--ink-2)]">{es ? `${r.sleeps} personas` : `${r.sleeps} guests`}</span>
              </li>
            ))}
          </RevelarLista>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-7">
            <Foto
              src="/images/habitacion-1-king.jpg"
              alt="Habitación con cama king, baño privado y escritorio"
              pie={es ? "La habitación 1, con cama king." : "Room 1, with a king bed."}
              ratio="aspect-[3/4]"
              sizes="(max-width: 1024px) 50vw, 400px"
            />
            <Foto
              src="/images/habitacion-individuales.jpg"
              alt="Habitación con dos camas individuales"
              pie={es ? "Las demás habitaciones tienen camas individuales." : "The other rooms have twin beds."}
              ratio="aspect-[3/4]"
              sizes="(max-width: 1024px) 50vw, 400px"
              className="mt-10"
            />
          </div>
        </div>
      </div>

      <div className="mt-24 grid gap-10 sm:mt-32 sm:grid-cols-2 sm:gap-8 lg:gap-14">
        <Foto
          src="/images/patio-cubierto.jpg"
          alt="Patio cubierto iluminado de noche con mesa para el grupo"
          pie={
            es
              ? "El patio cubierto y el área de BBQ de noche, con luces de cadena y mesa."
              : "The covered patio and barbecue area at night, with string lights and a table."
          }
          ratio="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, 560px"
        />
        <Foto
          src="/images/balcon-hamaca.jpg"
          alt="Balcón de madera con dos sillones de cuerda"
          pie={es ? "El balcón del segundo piso, sobre la calle y el bambú." : "The second-floor balcony, over the street and the bamboo."}
          ratio="aspect-[4/3]"
          sizes="(max-width: 640px) 100vw, 560px"
          className="sm:mt-16"
        />
      </div>
    </div>
  );
}
