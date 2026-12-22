import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import { clamp, prefersReducedMotion } from "@/lib/motion";

/** The finished board tips up from the table to face the reader as it scrolls in. */
export function Board() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    const draw = () => {
      raf = 0;
      const top = el.parentElement!.getBoundingClientRect().top;
      const t = clamp((window.innerHeight - top) / (window.innerHeight * 0.85), 0, 1);
      el.style.setProperty("--t", String(1 - (1 - t) ** 2));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    el.style.setProperty("--t", "0");
    draw();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);

  return (
    <section className="board">
      <div className="wrap">
        <div className="head">
          <h2>It all lands on one board.</h2>
          <p>Forty by thirty inches, print-ready, and readable from the jury box.</p>
        </div>
        <div className="easel">
          <div className="sheet" ref={ref}>
            <img
              src={asset("plates/three-steps.webp")}
              width={2400}
              height={1800}
              loading="lazy"
              alt="Finished board: the unaltered MRI, the same image in color, and a close-up of L4-L5 and L5-S1, with the findings and color key below"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
