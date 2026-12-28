import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import copy from "@/assets/injury";
import { asset } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";
import { loadFrames, loadOpening, type Opening } from "@/lib/opening";

const PATIENCE = 5000; // ms: past this the finished picture shows without the opening
const pause = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, ms));

/** The first screen: the spine turns and opens on the injured disc, over a field of color. */
export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [done, setDone] = useState(false);
  const [spare, setSpare] = useState(false); // the picture file did not load: use the copy that travels with the page

  useEffect(() => {
    const image = imageRef.current!, small = innerWidth < 900;
    let opening: Opening | null = null, gone = false;

    const opened = async () => {
      while (!gone && !document.body.classList.contains("ready")) await pause(50);
    };
    const run = async (load: Promise<Opening>) => {
      const o = await load;
      if (gone) return o.stop();
      opening = o;
      await opened();
      await pause(350);
      if (!gone) await o.play();
    };
    const video = () => run(loadOpening(canvasRef.current!, videoRef.current!, asset(`film/opening${small ? "-s" : ""}.mp4`), small ? 0.15 : 0));
    const frames = () => {
      opening?.stop();
      return run(loadFrames(canvasRef.current!, asset(`film/film${small ? "-s" : ""}.bin`), [120, 36, 86], small ? 0.15 : 0, 3200));
    };
    const finish = async () => {
      if (gone) return;
      gone = true;
      // decoded before it takes over: the change does not skip, and a picture that fails is never shown
      const sharp = await Promise.race([image.decode().then(() => true, () => false), pause(2500).then(() => image.naturalWidth > 0)]);
      if (!sharp) setSpare(true);
      setDone(true);
      document.body.classList.add("opened");
      window.dispatchEvent(new Event("opened"));
      window.setTimeout(() => opening?.stop(), 1000);
    };

    if (prefersReducedMotion()) void finish();
    else {
      image.decode().catch(() => undefined);
      void Promise.race([video().catch(frames).catch(() => undefined), pause(PATIENCE).then(() => (opening ? pause(6000) : undefined))]).then(finish);
    }
    return () => {
      gone = true;
      opening?.stop();
    };
  }, []);

  return (
    <section className="hero" id="top" data-tone="sky" data-done={done}>
      <div className="art">
        <video ref={videoRef} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={canvasRef} aria-hidden="true" />
        <picture>
          {!spare && <source media="(max-width: 899px)" srcSet={asset("img/s/injury.webp")} />}
          <img ref={imageRef} src={spare ? copy : asset("img/injury.webp")} onError={() => setSpare(true)} decoding="async" alt="A lumbar spine in 3D, opened at L5-S1: the disc pushes back and presses on the S1 nerve root, in red" />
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
