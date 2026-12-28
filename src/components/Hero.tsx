import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { asset } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";
import { loadOpening, type Opening } from "@/lib/opening";

const PATIENCE = 7000; // ms: past this, or if the video cannot play, the finished picture shows right away

/** The first screen: the spine turns and opens on the injured disc, over a field of color. */
export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(prefersReducedMotion);

  useEffect(() => {
    // the rest of the page starts its own downloads once the opening is over
    if (done) {
      document.body.classList.add("opened");
      window.dispatchEvent(new Event("opened"));
      return;
    }
    let opening: Opening | null = null, gone = false, poll = 0;
    const finish = () => {
      if (gone) return;
      gone = true;
      clearTimeout(limit);
      clearInterval(poll);
      // the sharp picture is decoded before it takes over, so the change does not skip
      imageRef.current!.decode().catch(() => undefined).then(() => setDone(true));
    };
    const limit = window.setTimeout(finish, PATIENCE);
    const small = innerWidth < 900;
    loadOpening(canvasRef.current!, videoRef.current!, asset(`film/opening${small ? "-s" : ""}.mp4`), small ? 0.15 : 0).then((o) => {
      if (gone) return o.stop();
      opening = o;
      imageRef.current!.decode().catch(() => undefined);
      poll = window.setInterval(() => {
        if (!document.body.classList.contains("ready")) return;
        clearInterval(poll);
        clearTimeout(limit);
        poll = window.setTimeout(() => o.play().then(finish, finish), 350);
      }, 50);
    }, finish);
    return () => {
      gone = true;
      clearTimeout(limit);
      clearInterval(poll);
      opening?.stop();
    };
  }, [done]);

  return (
    <section className="hero" id="top" data-tone="sky" data-done={done}>
      <div className="art">
        <video ref={videoRef} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={canvasRef} aria-hidden="true" />
        <picture>
          <source media="(max-width: 899px)" srcSet={asset("img/s/injury.webp")} />
          <img ref={imageRef} src={asset("img/injury.webp")} decoding="async" alt="A lumbar spine in 3D, opened at L5-S1: the disc pushes back and presses on the S1 nerve root, in red" />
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
