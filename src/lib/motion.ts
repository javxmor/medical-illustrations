export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Progress of p through [a, b], eased in and out unless linear. */
export const seg = (p: number, a: number, b: number, linear = false) => {
  const t = clamp((p - a) / (b - a), 0, 1);
  return linear ? t : t * t * (3 - 2 * t);
};
