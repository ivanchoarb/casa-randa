"use client";

import { useSyncExternalStore } from "react";

/**
 * Mapa de desplazamiento: gris al centro (sin deformar) y degradados rojo/azul
 * hacia los bordes, que empujan el fondo como lo haría el canto de una lente.
 * Se estira al tamaño de la barra (preserveAspectRatio="none").
 */
const MAPA = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200" viewBox="0 0 400 200"><defs>` +
    `<linearGradient id="x" x1="0" x2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>` +
    `<linearGradient id="y" y1="0" y2="1" x1="0" x2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>` +
    `<filter id="b"><feGaussianBlur stdDeviation="14"/></filter></defs>` +
    `<rect width="400" height="200" fill="#000"/><rect width="400" height="200" fill="url(#y)"/>` +
    `<rect width="400" height="200" fill="url(#x)" style="mix-blend-mode:difference"/>` +
    `<rect x="26" y="26" width="348" height="148" rx="44" fill="hsl(0 0% 50% / .94)" filter="url(#b)"/></svg>`,
);

/** Refracción real (con leve aberración cromática). Solo Chromium la aplica en backdrop-filter. */
export function FiltroVidrio() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <filter id="vidrio-liquido" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${MAPA}`} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="mapa" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-48" xChannelSelector="R" yChannelSelector="B" result="r" />
        <feColorMatrix in="r" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r1" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-52" xChannelSelector="R" yChannelSelector="B" result="g" />
        <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g1" />
        <feDisplacementMap in="SourceGraphic" in2="mapa" scale="-56" xChannelSelector="R" yChannelSelector="B" result="b" />
        <feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b1" />
        <feBlend in="r1" in2="g1" mode="screen" result="rg" />
        <feBlend in="rg" in2="b1" mode="screen" result="rgb" />
        <feGaussianBlur in="rgb" stdDeviation="0.6" />
      </filter>
    </svg>
  );
}

/** backdrop-filter con url() solo funciona en Chromium; el resto cae al desenfoque simple. */
export function useRefracta() {
  return useSyncExternalStore(() => () => {}, () => /Chrome\//.test(navigator.userAgent), () => false);
}
