"use client";

import Image from "next/image";
import { useState } from "react";

export type ImageGalleryItem = { src: string; alt: string; caption: string };

/**
 * Galería que se abre como acordeón: la foto activa se ensancha y las demás
 * quedan como tiras. Se activa con el cursor, el foco del teclado o un toque.
 * Es la versión de Casa Randa del componente image-gallery (sin Google Fonts,
 * sin <img> externas y con pie de foto sobre un degradado para que se lea).
 */
export default function ImageGallery({ items, label, className = "" }: { items: ImageGalleryItem[]; label: string; className?: string }) {
  const [active, setActive] = useState(0);

  return (
    <div role="group" aria-label={label} className={`flex h-[400px] w-full gap-2 ${className}`}>
      {items.map((item, i) => {
        const open = i === active;
        return (
          <button
            key={item.src}
            type="button"
            aria-label={item.caption}
            aria-pressed={open}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            style={{ flexGrow: open ? 6 : 1 }}
            className="relative min-w-0 basis-0 cursor-pointer overflow-hidden rounded-2xl bg-[var(--ink)]/8 transition-[flex-grow] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
          >
            <Image src={item.src} alt={item.alt} fill sizes="(min-width: 1152px) 800px, 70vw" className="object-cover object-center" />
            <span
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-4 pt-12 text-left text-sm text-white transition-opacity duration-300 motion-reduce:transition-none ${open ? "opacity-100" : "opacity-0"}`}
            >
              {item.caption}
            </span>
          </button>
        );
      })}
    </div>
  );
}
