/** Duraciones, curvas y resortes compartidos por los componentes con movimiento. */
export const motionTokens = {
  blur: { subtle: 4, soft: 6 },
  duration: { instant: 0.1, fast: 0.15, standard: 0.25 },
  ease: {
    standard: [0.77, 0, 0.175, 1],
    enter: [0.23, 1, 0.32, 1],
  },
  spring: {
    snappy: { type: "spring", stiffness: 520, damping: 38 },
    smooth: { type: "spring", stiffness: 260, damping: 32 },
  },
} as const;
