import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import { clamp, prefersReducedMotion } from "@/lib/motion";

/** The colored spine lifted off its MRI, lying across the page. It slides toward the injury with the scroll. */
export function Spine() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!, img = el.firstElementChild as HTMLImageElement;
    const still = prefersReducedMotion();
    let raf = 0;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const t = still ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.95), 0, 1);
      img.style.transform = `translate3d(${-(img.offsetWidth - el.clientWidth) * t}px, 0, 0)`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    window.addEventListener("scroll", on, { passive: true });
    const ro = new ResizeObserver(on);
    ro.observe(img);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="lying" ref={ref}>
      <img src={asset("img/spine.webp")} width={2520} height={761} alt="The colored spine from the first scan, on its side, with red where the L5-S1 disc presses on the nerve sac" />
    </div>
  );
}
