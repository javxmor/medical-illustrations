import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { asset } from "@/lib/content";
import { createFrames } from "@/lib/frames";
import { clamp, prefersReducedMotion, seg } from "@/lib/motion";

/** Part of the film that opens the page: the spine stands, turns and opens on the injured disc. */
const FIRST = 36, LAST = 86;
const PLAY = 3200; // ms
const PATIENCE = 2600; // ms to wait for the film to arrive before playing what there is

/** The first screen: the injury itself, in 3D, over a field of color. */
export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [done, setDone] = useState(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current!, ctx = canvas.getContext("2d")!;
    const folder = innerWidth < 900 ? "film/s" : "film";
    const urls = Array.from({ length: LAST - FIRST + 1 }, (_, i) => asset(`${folder}/${String(FIRST + i).padStart(3, "0")}.webp`));
    const frames = createFrames(urls, () => undefined);
    let raf = 0, start = 0, shown: unknown = null;
    const born = performance.now();
    const tick = (now: number) => {
      if (!start && document.body.classList.contains("ready") && (frames.complete() || now - born > PATIENCE)) start = now + 250;
      const t = start ? clamp((now - start) / PLAY, 0, 1) : 0;
      const im = frames.at(Math.round(seg(t, 0, 1) * (LAST - FIRST)));
      if (im && im !== shown) {
        shown = im;
        const n = frames.width(im);
        if (canvas.width !== n) canvas.width = canvas.height = n;
        ctx.globalCompositeOperation = "copy";
        ctx.drawImage(im, 0, 0);
      }
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        setDone(true);
        frames.stop();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      frames.stop();
    };
  }, []);

  return (
    <section className="hero" id="top" data-tone="sky" data-done={done}>
      <div className="art">
        <canvas ref={canvasRef} aria-hidden="true" />
        <picture>
          <source media="(max-width: 899px)" srcSet={asset("img/s/injury.webp")} />
          <img src={asset("img/injury.webp")} decoding="async" alt="A lumbar spine in 3D, opened at L5-S1: the disc pushes back and presses on the S1 nerve root, in red" />
        </picture>
        <span className="tag disc">L5-S1 disc</span>
        <span className="tag root">S1 nerve root</span>
      </div>
      <div className="say">
        <h1>
          <span><span>Make the</span></span>
          <span><span>injury</span></span>
          <span><span>visible.</span></span>
        </h1>
        <div className="foot">
          <p>Trial exhibits drawn on your client's own MRI, in the radiologist's words, checked against the report.</p>
          <Btn href="#contact" label="Request a quote" />
          <small>Built from a public MRI, SPIDER study 44, CC BY 4.0. Side, disc layers, herniation and nerve roots drawn for explanation.</small>
        </div>
      </div>
    </section>
  );
}
