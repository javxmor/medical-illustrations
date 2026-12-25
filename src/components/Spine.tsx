import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import { clamp, prefersReducedMotion } from "@/lib/motion";

const FRAMES = 56;

/** The 3D spine lying across the page. It rolls from its front to its back with the scroll, until the injury shows. */
export function Spine() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!, canvas = el.firstElementChild as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const still = prefersReducedMotion();
    const frames: HTMLImageElement[] = [];
    let raf = 0, p = -1, shown: HTMLImageElement | null = null;

    const load = () => {
      const folder = innerWidth < 900 ? "roll/s" : "roll";
      for (let i = 0; i < FRAMES; i++) {
        const im = new Image();
        im.decoding = "async";
        im.onload = request;
        if (!still || i === FRAMES - 1) im.src = asset(`${folder}/${String(i).padStart(3, "0")}.webp`);
        frames.push(im);
      }
    };
    const ready = (im?: HTMLImageElement) => !!im?.complete && im.naturalWidth > 0;

    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const t = still ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.75), 0, 1);
      p = p < 0 || still ? t : p + (t - p) * 0.16;
      if (Math.abs(t - p) < 0.001) p = t;
      canvas.style.transform = `translate3d(${-(canvas.offsetWidth - el.clientWidth) * p}px, 0, 0)`;
      const i = Math.round(p * (FRAMES - 1));
      // the closest frame that has already arrived
      let k = 0;
      while (k < FRAMES && !ready(frames[i - k]) && !ready(frames[i + k])) k++;
      const im = ready(frames[i - k]) ? frames[i - k] : frames[i + k];
      if (im && im !== shown) {
        shown = im;
        if (canvas.width !== im.naturalWidth) {
          canvas.width = im.naturalWidth;
          canvas.height = im.naturalHeight;
        }
        ctx.drawImage(im, 0, 0);
      }
      if (p !== t) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        load();
      },
      { rootMargin: "250% 0px" },
    );
    near.observe(el);
    window.addEventListener("scroll", request, { passive: true });
    const ro = new ResizeObserver(request);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      near.disconnect();
      window.removeEventListener("scroll", request);
      ro.disconnect();
    };
  }, []);

  return (
    <div className="lying" ref={ref}>
      <canvas
        width={1920}
        height={872}
        role="img"
        aria-label="The spine from the first scan in 3D, lying on its side and turning until the red contact at L5-S1 shows"
      />
    </div>
  );
}
