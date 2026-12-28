import { useEffect, useRef } from "react";
import { useViewer } from "./Viewer";
import { asset, type Plate } from "@/lib/content";
import { TAU, clamp, ease, lerp, prefersReducedMotion, seg } from "@/lib/motion";

const board: Plate = {
  id: "board-44",
  name: "Three-step board",
  text: "",
  source: "Public MRI, SPIDER study 44, CC BY 4.0. Findings reproduce the dataset's grading.",
  alt: "Finished board: the unaltered MRI, the same image in color, and a close-up of L5-S1, with the findings and color key below",
  image: asset("plates/three-steps-l.webp"),
  thumb: asset("plates/three-steps-l.webp"),
};

/** Close-up panel inside the board, as fractions of its width and height. */
const PANEL = { x0: 0.59, x1: 0.973, y0: 0.168, y1: 0.76 };

/** Opens on the injury filling the screen, then pulls back until the whole printed board is in view. */
export function Board() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLButtonElement>(null);
  const { show, viewer, thumbRef } = useViewer();

  useEffect(() => {
    const section = sectionRef.current!, stage = stageRef.current!, sheet = sheetRef.current!;
    const still = prefersReducedMotion();
    let raf = 0, p = -1, last = 0, size = 0, stale = true;

    const draw = () => {
      const W = stage.clientWidth, H = stage.clientHeight, narrow = W < 900;
      const left = clamp(W * 0.35, 340, 620);
      const w1 = narrow ? Math.min(W - 24, (H * 0.6 * 4) / 3) : Math.min(W - left - 84, ((H - 150) * 4) / 3);
      const x1 = narrow ? (W - w1) / 2 : left + (W - 84 - left - w1) / 2;
      const y1 = narrow ? H * 0.6 - w1 * 0.375 : (H - w1 * 0.75) / 2 - 8;

      const w0 = Math.max(W / (PANEL.x1 - PANEL.x0), H / ((PANEL.y1 - PANEL.y0) * 0.75));
      const hx = W / 2 / w0, hy = H / 2 / (w0 * 0.75);
      const fx = clamp(0.84, PANEL.x0 + hx, PANEL.x1 - hx), fy = clamp(0.44, PANEL.y0 + hy, PANEL.y1 - hy);

      const t = seg(p, 0.12, 0.78);
      const w = w0 * (w1 / w0) ** t; // even zoom, not even pixels
      const k = (w0 - w) / (w0 - w1);
      const cx = lerp(W / 2, x1 + fx * w1, k), cy = lerp(H / 2, y1 + fy * w1 * 0.75, k);
      // laid out at its final size; scroll only scales it
      if (size !== w1) sheet.style.width = `${(size = w1)}px`;
      sheet.style.transform = `translate3d(${cx - fx * w}px, ${cy - fy * w * 0.75}px, 0) scale(${w / w1})`;
      stage.dataset.on = String(p > 0.68);
    };
    const tick = (now: number) => {
      raf = 0;
      const t = still ? 1 : clamp(-section.getBoundingClientRect().top / (section.offsetHeight - stage.offsetHeight), 0, 1);
      if (t === p && !stale) return;
      stale = false;
      p = p < 0 || still ? t : ease(p, t, last ? now - last : 16, TAU);
      if (Math.abs(t - p) < 0.0004) p = t;
      last = p === t ? 0 : now;
      draw();
      if (p !== t) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", request, { passive: true });
    const ro = new ResizeObserver(() => {
      stale = true;
      request();
    });
    ro.observe(stage);
    // decoded ahead of time, so its arrival does not hold the scroll
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        sheet.querySelectorAll("img").forEach((im) => {
          im.loading = "eager";
          im.decode().catch(() => undefined);
        });
      },
      { rootMargin: "200% 0px" },
    );
    near.observe(section);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      ro.disconnect();
      near.disconnect();
    };
  }, []);

  return (
    <section className="board" ref={sectionRef}>
      <div className="board-stage" ref={stageRef} data-tone="gold">
        <button className="sheet" ref={sheetRef} onClick={() => show(board)} aria-label="Open the board">
          <picture>
            <source media="(max-width: 899px)" srcSet={asset("plates/three-steps-m.webp")} />
            <img ref={thumbRef(board.id)} src={board.image} loading="lazy" decoding="async" alt={board.alt} />
          </picture>
          {/* on a phone the board is lighter, and only the close-up it opens on comes in full detail */}
          <img className="zoom" src={asset("plates/three-steps-zoom.webp")} loading="lazy" decoding="async" alt="" />
          <span className="dim wide" aria-hidden="true">40 in</span>
          <span className="dim tall" aria-hidden="true">30 in</span>
        </button>
        <div className="board-text">
          <h2>It all lands on one board.</h2>
          <p>The untouched MRI, the same image in color, and the injury up close. Print-ready, and readable from the jury box.</p>
        </div>
      </div>
      {viewer}
    </section>
  );
}
