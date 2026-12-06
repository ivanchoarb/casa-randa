"use client";

import { useEffect, useRef } from "react";

// Barra fina de progreso arriba. Actualiza una variable CSS directamente
// (sin estado de React) para no re-renderizar en cada scroll; con
// prefers-reduced-motion se deja fija y sin transición.
export function ProgresoLectura() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const actualizar = () => {
      raf = 0;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${total > 0 ? Math.min(1, window.scrollY / total) : 0})`;
    };
    const alScroll = () => { if (!raf) raf = requestAnimationFrame(actualizar); };
    actualizar();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => { window.removeEventListener("scroll", alScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent">
      <div ref={ref} className="h-full origin-left bg-[var(--caoba)]" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}
