import Image from "next/image";
import Link from "next/link";
import type { Noticia } from "@/lib/noticias";
import { minutosDeLectura } from "@/lib/noticias-cuerpo";
import { rangoFechas, rutaNoticia, type Idioma } from "@/lib/rutas-blog";
import { nombreCategoria, TEXTOS } from "./etiquetas";

export function TarjetaNoticia({ noticia, lang, destacada = false }: { noticia: Noticia; lang: Idioma; destacada?: boolean }) {
  const t = TEXTOS[lang];
  const href = rutaNoticia(lang, noticia.slug);
  return (
    <Link
      href={href}
      className={`group block overflow-hidden border border-[var(--ink)]/10 bg-[var(--panel)] transition-colors duration-200 hover:border-[var(--caoba)]/40 ${
        destacada ? "md:grid md:grid-cols-2" : ""
      }`}
    >
      <div className={`relative overflow-hidden bg-[var(--night-2)] ${destacada ? "aspect-[16/10] md:aspect-auto md:min-h-72" : "aspect-[16/10]"}`}>
        {noticia.imagenPortada ? (
          <Image
            src={noticia.imagenPortada}
            alt={noticia.imagenPortadaAlt[lang] || noticia.titulo[lang]}
            fill
            sizes={destacada ? "(max-width: 768px) 100vw, 50vw" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 flex items-end bg-gradient-to-br from-[var(--night)] to-[var(--night-2)] p-5">
            <span className="font-[family-name:var(--font-display)] text-5xl font-bold text-[var(--lamp-fill)]/70">{nombreCategoria(noticia.categoria, lang)}</span>
          </div>
        )}
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-[family-name:var(--font-display)] font-semibold tracking-wide text-[var(--caoba)] uppercase">{nombreCategoria(noticia.categoria, lang)}</span>
          <span className="text-[var(--ink-2)]">{t.minLectura(minutosDeLectura(noticia.cuerpo[lang]))}</span>
        </div>
        <h2 className={`mt-2 font-[family-name:var(--font-display)] font-bold ${destacada ? "text-2xl sm:text-3xl" : "text-xl"}`}>{noticia.titulo[lang]}</h2>
        <p className="mt-3 text-sm text-[var(--ink-2)]">{noticia.resumen[lang]}</p>
        {noticia.fechaEventoInicio && (
          <p className="mt-4 text-sm font-semibold">
            <span aria-hidden>📅 </span>
            {rangoFechas(noticia.fechaEventoInicio, noticia.fechaEventoFin, lang)}
            {noticia.lugar ? <span className="font-normal text-[var(--ink-2)]"> · {noticia.lugar}</span> : null}
          </p>
        )}
        <span className="nav-link mt-4 inline-block font-[family-name:var(--font-display)] text-sm font-semibold text-[var(--caoba)]">{t.leerMas}</span>
      </div>
    </Link>
  );
}
