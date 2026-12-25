export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Progress of p through [a, b], eased in and out unless linear. */
export const seg = (p: number, a: number, b: number, linear = false) => {
  const t = clamp((p - a) / (b - a), 0, 1);
  return linear ? t : t * t * (3 - 2 * t);
};

/** Moves p toward t by the share that the time since the last frame calls for, so slow frames do not lag behind. */
export const ease = (p: number, t: number, ms: number, tau: number) => p + (t - p) * (1 - Math.exp(-Math.min(ms, 100) / tau));

/** On a touch screen the picture follows the finger closely; wheel steps need more smoothing. */
export const TAU = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches ? 45 : 95;
