import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { start } from "@/assets/injury";
import { asset } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";
import { clipFiles, fastEnough } from "@/lib/clip";
import { loadFrames, loadOpening, type Opening } from "@/lib/opening";

const pause = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, ms));
const tell = (what: "settled" | "opened") => {
  if (document.body.classList.contains(what)) return;
  document.body.classList.add(what);
  window.dispatchEvent(new Event(what));
};

/** The first screen: the spine turns and opens on the injured disc, over a field of color. */
export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [moving, setMoving] = useState(false);
  const [done, setDone] = useState(false);
  const [picture, setPicture] = useState<string>(); // the sharp last picture, once it is here

  useEffect(() => {
    const canvas = canvasRef.current!, small = innerWidth < 900, tail = small ? "-s" : "";
    let opening: Opening | null = null, gone = false, asked = false;

    // one thing at a time on the connection: the opening, its sharp last picture, then the rest of the page
    const sharpen = async () => {
      if (asked) return;
      asked = true;
      const image = new Image(), url = asset(small ? "img/s/injury.webp" : "img/injury.webp");
      for (const wait of [0, 4000, 12000, 30000]) {
        await pause(wait);
        image.src = url;
        // decoded before it takes over, so the change is not seen
        const ok = await image.decode().then(() => true, () => false);
        tell("settled");
        if (ok) return setPicture(url);
      }
    };
    const away = () => scrollY > innerHeight * 0.8;
    const play = async (o: Opening) => {
      opening = o;
      while (!gone && (document.hidden || !document.body.classList.contains("ready"))) await pause(50);
      await pause(350);
      if (!gone && !away()) await o.play(() => setMoving(true));
    };
    const run = async () => {
      if (!prefersReducedMotion()) {
        const files = await clipFiles(asset(`film/opening${tail || (fastEnough() ? "" : "-lite")}`));
        const ways = [
          ...files.map((file) => () => loadOpening(canvas, file, sharpen)),
          () => loadFrames(canvas, asset(`film/film${tail}`), [120, 36, 86], 3200),
        ];
        for (const way of ways) {
          if (gone) return;
          const ok = await way().then(play).then(() => true, () => false);
          if (ok) break;
          opening?.stop();
        }
      }
      if (gone) return;
      void sharpen();
      setDone(true);
      tell("opened");
    };
    void run();
    // nothing arrives: the page goes on without the opening
    const late = window.setTimeout(() => !opening && void sharpen(), 12000);
    return () => {
      gone = true;
      clearTimeout(late);
      opening?.stop();
    };
  }, []);

  return (
    <section className="hero" id="top" data-tone="sky" data-moving={moving} data-done={done && !!picture}>
      <div className="art">
        <img className="start" src={start} decoding="sync" alt="" />
        <canvas ref={canvasRef} aria-hidden="true" />
        <img className="end" src={picture} decoding="sync" alt="A lumbar spine in 3D, opened at L5-S1: the disc pushes back and presses on the S1 nerve root, in red" />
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
