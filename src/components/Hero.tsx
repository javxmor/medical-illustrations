import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { end, start } from "@/assets/injury";
import { asset } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";
import { loadFrames, loadOpening, type Opening } from "@/lib/opening";

const PATIENCE = 8000; // ms: past this the finished picture takes over without the opening
const pause = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, ms));
const tell = (what: "settled" | "opened") => {
  document.body.classList.add(what);
  window.dispatchEvent(new Event(what));
};

/** The first screen: the spine turns and opens on the injured disc, over a field of color. */
export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [moving, setMoving] = useState(false);
  const [done, setDone] = useState(false);
  const [picture, setPicture] = useState(end); // the small copy, until the sharp one is here

  useEffect(() => {
    const small = innerWidth < 900, fade = small ? 0.15 : 0, tail = small ? "-s" : "";
    let opening: Opening | null = null, gone = false;

    const keep = (o: Opening) => {
      if (gone) o.stop();
      else opening = o;
      return o;
    };
    const video = () => loadOpening(canvasRef.current!, videoRef.current!, asset(`film/opening${tail}.mp4`), fade).then(keep);
    const frames = () => loadFrames(canvasRef.current!, asset(`film/film${tail}.bin`), [120, 36, 86], fade, 3200).then(keep);
    const within = (ms: number, work: Promise<unknown>) => Promise.race([work, pause(ms).then(() => Promise.reject(new Error("late")))]);

    // the video has the connection to itself; the rest of the pictures start when it is here, or when it will not come
    const sharpen = async () => {
      tell("settled");
      const image = new Image(), url = asset(small ? "img/s/injury.webp" : "img/injury.webp");
      for (const wait of [0, 4000, 12000]) {
        await pause(wait);
        image.src = url;
        // decoded before it takes over, so the change is not seen
        if (await image.decode().then(() => true, () => false)) return setPicture(url);
      }
    };
    const play = async () => {
      while (!gone && (document.hidden || !document.body.classList.contains("ready"))) await pause(50);
      await pause(350);
      if (!gone) await within(6000, opening!.play(() => setMoving(true)));
    };
    const run = async () => {
      if (!prefersReducedMotion()) {
        try {
          await within(PATIENCE, video().catch(frames));
          void sharpen();
          await play().catch(async () => {
            opening?.stop();
            await within(PATIENCE, frames());
            await play();
          });
        } catch {
          /* the finished picture takes over */
        }
      }
      if (gone) return;
      gone = true;
      if (!document.body.classList.contains("settled")) void sharpen();
      setDone(true);
      tell("opened");
      window.setTimeout(() => opening?.stop(), 1000);
    };
    void run();
    return () => {
      gone = true;
      opening?.stop();
    };
  }, []);

  return (
    <section className="hero" id="top" data-tone="sky" data-moving={moving} data-done={done}>
      <div className="art">
        <img className="start" src={start} decoding="sync" alt="" />
        <video ref={videoRef} muted playsInline preload="auto" aria-hidden="true" tabIndex={-1} />
        <canvas ref={canvasRef} aria-hidden="true" />
        <img src={picture} decoding="sync" alt="A lumbar spine in 3D, opened at L5-S1: the disc pushes back and presses on the S1 nerve root, in red" />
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
