"use client";

import Image from "next/image";
import Link from "next/link";
import { ScrollArea } from "@/components/ui/ScrollArea";
import { useLanguage } from "@/lib/i18n/LanguageProvider";
import type { Producto } from "@/lib/tienda";

const boton =
  "inline-flex items-center justify-center rounded-lg border border-[var(--ink)] px-5 py-3 text-sm font-semibold transition-[background-color,color,transform] duration-150 hover:bg-[var(--ink)] hover:text-[var(--ground)] active:scale-[0.98]";

export function Extras({ productos }: { productos: Producto[] }) {
  const { lang, money } = useLanguage();
  const es = lang === "es";

  return (
    <section id="extras" aria-labelledby="los-extras" className="bg-[var(--panel)]">
      <div className="mx-auto max-w-6xl px-6 py-12 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <h2 className="font-[family-name:var(--font-display)] text-[clamp(2.5rem,1.5rem+4vw,4.5rem)] leading-[1.02] lg:col-span-6">
            <span id="los-extras">Extras</span>
          </h2>
          <div className="max-w-[46ch] text-lg leading-relaxed text-[var(--ink-2)] lg:col-span-6 lg:pt-3">
            <p>
              {es
                ? "Elija el vino, el café y el desayuno antes de viajar: estarán en la cocina al llegar. La guía de Panamá va incluida con la reserva."
                : "Pick the wine, coffee and breakfast before you travel: they'll be waiting in the kitchen. Our Panama guide comes with the booking."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/tienda" className={boton}>
                {es ? "Ver la tienda" : "Open the shop"}
              </Link>
              <Link href="/que-hacer-en-panama" className={boton}>
                {es ? "Ver la guía de Panamá" : "Open the Panama guide"}
              </Link>
            </div>
          </div>
        </div>

        {productos.length > 0 && (
          <ScrollArea
            orientation="horizontal"
            snap="x mandatory"
            label={es ? "Productos de la tienda" : "Shop products"}
            className="mt-10"
            viewportClassName="flex gap-4 pb-3"
          >
            {productos.map((p, i) => (
              <Link key={p.id} href="/tienda" className="block w-44 shrink-0 snap-start sm:w-52">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white">
                  {p.imagen_url && (
                    <Image
                      src={p.imagen_url}
                      alt={p.nombre}
                      fill
                      sizes="208px"
                      loading={i < 4 ? "eager" : "lazy"}
                      className="object-contain p-4"
                    />
                  )}
                </div>
                <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-sm font-semibold">{p.nombre}</p>
                <p className="mt-1 text-sm text-[var(--ink-2)]">{money(p.precio)}</p>
              </Link>
            ))}
          </ScrollArea>
        )}
      </div>
    </section>
  );
}
