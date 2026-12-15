"use client";

import { useLanguage } from "@/lib/i18n/LanguageProvider";
import { Reveal } from "@/components/ui/Reveal";

// No production subdomain is decided yet for apps/intranet (see
// docs/arquitectura-migracion.md) — set NEXT_PUBLIC_INTRANET_URL once one
// is, this falls back to the eventual randahome.com subdomain in the
// meantime and to the local dev app's own port while developing. Port
// 3002, not 3001 — that's what apps/intranet actually runs on in dev
// (see .claude/launch.json's "intranet-dev" entry), 3001 was never
// where it ran.
const INTRANET_URL =
  process.env.NEXT_PUBLIC_INTRANET_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3002" : "https://intranet.randahome.com");

export function SiteFooter() {
  const { lang } = useLanguage();
  const es = lang === "es";

  const enlace =
    "text-[var(--on-dark)] transition-colors duration-200 hover:text-[var(--oro-claro)]";
  const titulo = "text-xs font-semibold tracking-[0.14em] uppercase text-[var(--oro-claro)]";
  const texto = "mt-4 max-w-[32ch] text-sm leading-relaxed text-[var(--on-dark-2)]";

  const explorar = [
    { href: "/que-hacer-en-panama", texto: es ? "Qué hacer en Panamá" : "What to do in Panama" },
    { href: es ? "/noticias" : "/en/news", texto: es ? "Noticias" : "News" },
    { href: es ? "/eventos-panama" : "/en/events", texto: es ? "Eventos 2027" : "2027 Events" },
    { href: "/tienda", texto: es ? "Tienda" : "Shop" },
    { href: "/check-in", texto: "Check-in" },
  ];

  return (
    <footer className="bg-[var(--night)] pt-16 pb-8 text-[var(--on-dark)]">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="relative inline-block font-[family-name:var(--font-display)] text-2xl leading-none tracking-[0.14em] uppercase">
            Casa Randa
            <span aria-hidden="true" className="absolute -bottom-3 left-0 h-px w-10 bg-[var(--oro-claro)]" />
          </p>
          <p className="mt-8 max-w-[44ch] text-sm leading-relaxed text-[var(--on-dark-2)]">
            {es
              ? "Casa completa de seis habitaciones cerca del Canal, en Diablo Heights, Ciudad de Panamá."
              : "A six-bedroom whole house near the Canal, in Diablo Heights, Panama City."}
          </p>
        </Reveal>

        <Reveal className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-10">
          <div>
            <h4 className={titulo}>{es ? "La casa" : "The house"}</h4>
            <p className={texto}>
              Calle Hecker 5624
              <br />
              Diablo Heights, Ancón
              <br />
              Ciudad de Panamá
            </p>
            <p className={texto + " mt-3 tabular-nums"}>
              {es ? "Registro" : "Registration"} HAES 4182283
            </p>
          </div>
          <div>
            <h4 className={titulo}>{es ? "Reservas" : "Bookings"}</h4>
            <p className={texto}>
              <a href="mailto:booking@randahome.com" className={enlace}>
                booking@randahome.com
              </a>
            </p>
            <p className={texto + " mt-2"}>
              <a href="https://wa.me/573157621593" target="_blank" rel="noreferrer" className={enlace}>
                WhatsApp
              </a>
              {es ? ", de 7 a. m. a 10 p. m. hora de Panamá" : ", 7 a.m. to 10 p.m. Panama time"}
            </p>
            <p className={texto + " mt-2"}>
              {es ? "Entrada de 3 a 9 p. m. Salida hasta las 12 m." : "Check-in 3–9 p.m. · Check-out by noon"}
            </p>
          </div>
          <div>
            <h4 className={titulo}>{es ? "Explorar" : "Explore"}</h4>
            <ul className="mt-4 space-y-2 text-sm">
              {explorar.map((e) => (
                <li key={e.href}>
                  <a href={e.href} className={enlace}>
                    {e.texto}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className={titulo}>{es ? "Síganos" : "Follow"}</h4>
            <p className={texto}>@casaranda_panama</p>
          </div>
        </Reveal>

        <div className="mt-14 flex flex-wrap items-baseline justify-between gap-4 border-t border-[var(--on-dark-2)]/25 pt-5 text-sm text-[var(--on-dark-2)]">
          <span>© 2026 Casa Randa</span>
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            <a href="/pqrs" className="underline decoration-[var(--on-dark-2)]/40 underline-offset-2 transition-colors duration-200 hover:text-[var(--on-dark)]">
              PQRS
            </a>
            <a href={INTRANET_URL} className="underline decoration-[var(--on-dark-2)]/40 underline-offset-2 transition-colors duration-200 hover:text-[var(--on-dark)]">
              {es ? "Intranet" : "Staff intranet"}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
