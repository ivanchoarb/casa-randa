"use client";

import type { JSX, ReactNode } from "react";

type Etiqueta = keyof JSX.IntrinsicElements;
import { Cascade, Reveal as Animada } from "@awesome-reveal/react";

// Entradas al hacer scroll, con criterio (no en cada bloque): solo texto
// principal, fotos y listas de la página de inicio, una sola vez. Curvas
// ease-out fuertes (la entrada arranca rápido y responde), nunca ease-in.
// `prefers-reduced-motion` lo respeta la propia librería.
const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

const subir = (px: number) => [
  { opacity: 0, transform: `translateY(${px}px)`, easing: EASE_OUT },
  { opacity: 1, transform: "translateY(0)" },
];

/** Texto y bloques: aparece subiendo unos pocos píxeles. */
export function Revelar({
  children, className, as, delay = 0, threshold = 0.12, px = 12, duration = 450,
}: {
  children: ReactNode; className?: string; as?: Etiqueta; delay?: number; threshold?: number; px?: number; duration?: number;
}) {
  return (
    <Animada as={as} className={className} keyframes={subir(px)} duration={duration} delay={delay} threshold={threshold}>
      {children}
    </Animada>
  );
}

/**
 * El momento protagonista: la foto se descubre de arriba hacia abajo,
 * como se abre una cortina. Es lento a propósito (explica, no responde a
 * una acción) y se usa en una sola foto por sección.
 */
export function RevelarFoto({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <Animada
      className={className}
      keyframes={[
        { opacity: 1, clipPath: "inset(0 0 100% 0)", easing: EASE_IN_OUT },
        { opacity: 1, clipPath: "inset(0 0 0% 0)" },
      ]}
      duration={900}
      threshold={0.2}
    >
      {children}
    </Animada>
  );
}

/** Filas de una lista: entran una tras otra con muy poco desfase. */
export function RevelarLista({
  children, className, as = "ul", interval = 45,
}: {
  children: ReactNode; className?: string; as?: Etiqueta; interval?: number;
}) {
  return (
    <Cascade as={as} className={className} keyframes={subir(8)} duration={380} interval={interval} threshold={0.1}>
      {children}
    </Cascade>
  );
}
