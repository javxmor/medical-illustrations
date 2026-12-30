import { useEffect, useRef, useState } from "react";
import { fitting } from "@/lib/clip";
import { feels, type Feel } from "@/lib/content";
import { prefersReducedMotion } from "@/lib/motion";

/** Safari shows the colors of a video slightly off, so the section takes the sky that the film really has. */
function matchSky(video: HTMLVideoElement) {
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
  if (!ctx) return;
  ctx.drawImage(video, 4, video.videoHeight - 12, 8, 8, 0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  // anything far from #BFD3F3 is a frame that is not ready
  if (Math.abs(r - 191) + Math.abs(g - 211) + Math.abs(b - 243) < 40) video.closest("section")?.style.setProperty("--field", `rgb(${r} ${g} ${b})`);
}

/** One patient walking. It loads when it is close and has its turn on the connection, and plays only while it is on screen. */
function Walk({ film, name, alt, turn, onLoaded }: Feel & { turn: boolean; onLoaded: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [narrow, setNarrow] = useState(() => matchMedia("(max-width: 899px)").matches);
  const [near, setNear] = useState(false);
  const [paused, setPaused] = useState(prefersReducedMotion);
  const [seen, setSeen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const query = matchMedia("(max-width: 899px)");
    const fit = () => {
      setNarrow(query.matches);
      setReady(false);
    };
    query.addEventListener("change", fit);
    const close = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setNear(true);
      close.disconnect();
    }, { rootMargin: "120% 0px" });
    const inView = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    close.observe(ref.current!);
    inView.observe(ref.current!);
    return () => {
      query.removeEventListener("change", fit);
      close.disconnect();
      inView.disconnect();
    };
  }, []);

  const src = near && (turn || seen) ? `${film}${fitting(narrow)}.mp4` : undefined;
  useEffect(() => {
    const video = ref.current!;
    if (!src) return;
    // a browser that saves power may refuse to start it: the button then offers to play
    if (seen && !paused && ready) video.play().catch((e: DOMException) => e.name === "NotAllowedError" && setPaused(true));
    else video.pause();
  }, [src, seen, paused, ready]);

  return (
    <figure>
      <video
        ref={ref}
        src={src}
        poster={near ? `${film}${narrow ? "-s" : ""}.webp` : undefined}
        width={narrow ? 900 : 1920}
        height={narrow ? 1338 : 1080}
        preload="auto"
        muted
        loop
        playsInline
        onCanPlayThrough={() => setReady(true)}
        onSuspend={onLoaded}
        onProgress={({ currentTarget: v }) => v.buffered.length && v.buffered.end(v.buffered.length - 1) > v.duration - 0.2 && onLoaded()}
        onLoadedData={(e) => matchSky(e.currentTarget)}
        aria-label={alt}
      />
      <button onClick={() => setPaused(!paused)} aria-label={`${paused ? "Play" : "Pause"}: ${name}`}>
        {paused ? "Play" : "Pause"}
      </button>
    </figure>
  );
}

/** What the injury does to the person: the disc up close, and the patient it belongs to. */
export function Feels() {
  const [loaded, setLoaded] = useState(0);
  return (
    <section className="feels" id="what-it-feels-like" data-tone="sky">
      <div className="feels-text">
        <h2>What your client feels.</h2>
        <p>The disc on the scan, and what it can do to the person at every step.</p>
      </div>
      {feels.map((f, i) => (
        <Walk key={f.name} {...f} turn={loaded >= i} onLoaded={() => setLoaded((n) => Math.max(n, i + 1))} />
      ))}
      <small>
        Sample animations. Injured discs follow public MRIs: SPIDER studies 44 and 10 and NCI Imaging Data Commons
        MSB-03406, CC BY 4.0. The healthy discs, the person and the symptoms are illustrative, not from a real patient. 3D anatomy:
        Z-Anatomy, CC BY-SA 4.0.
      </small>
    </section>
  );
}
