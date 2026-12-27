import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import { createFrames, type Frames } from "@/lib/frames";
import { TAU, clamp, ease, prefersReducedMotion } from "@/lib/motion";

const FRAMES = 56;

/** The 3D spine lying across the page. It rolls from its front to its back with the scroll, until the injury shows. */
export function Spine() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!, canvas = el.firstElementChild as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const still = prefersReducedMotion();
    let frames: Frames | null = null;
    let raf = 0, p = -1, last = 0, slack = 0, shown: unknown = null;

    const load = () => {
      const folder = innerWidth < 900 ? "roll/s" : "roll";
      const all = Array.from({ length: FRAMES }, (_, i) => asset(`${folder}/${String(i).padStart(3, "0")}.webp`));
      frames = createFrames(still ? all.slice(-1) : all, request);
      request();
    };

    const draw = (now: number) => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) {
        frames?.rest();
        shown = null;
        return;
      }
      const t = still ? 1 : clamp((innerHeight - r.top) / (innerHeight * 0.5 + r.height * 0.75), 0, 1);
      p = p < 0 || still ? t : ease(p, t, last ? now - last : 16, TAU);
      if (Math.abs(t - p) < 0.001) p = t;
      last = p === t ? 0 : now;
      canvas.style.transform = `translate3d(${-slack * p}px, 0, 0)`;
      const im = frames?.at(still ? 0 : Math.round(p * (FRAMES - 1)));
      if (im && im !== shown) {
        shown = im;
        const w = frames!.width(im);
        if (canvas.width !== w) {
          canvas.width = w;
          canvas.height = im.height;
        }
        ctx.globalCompositeOperation = "copy";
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
    const ro = new ResizeObserver(() => {
      slack = canvas.offsetWidth - el.clientWidth;
      request();
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      near.disconnect();
      window.removeEventListener("scroll", request);
      ro.disconnect();
      frames?.stop();
    };
  }, []);

  return (
    <div className="lying" ref={ref} data-tone="sky">
      <canvas
        width={1920}
        height={872}
        role="img"
        aria-label="The spine from the first scan in 3D, lying on its side and turning until the red contact at L5-S1 shows"
      />
    </div>
  );
}
