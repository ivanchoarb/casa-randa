"use client";

import type { ReactNode } from "react";

/**
 * Rediseño 2026-12-06: ya no anima la entrada. Un fade-and-slide-up en
 * cada bloque es el movimiento genérico que hacía ver el sitio como una
 * plantilla; el contenido se muestra de una vez. Se mantiene el componente
 * (y sus props) para no tocar los muchos sitios que lo usan.
 */
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
  scale?: boolean;
  delayMs?: number;
  threshold?: number;
}) {
  return <div className={className}>{children}</div>;
}
