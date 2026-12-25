import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { asset, key } from "@/lib/content";
import { clamp, lerp, prefersReducedMotion, seg } from "@/lib/motion";

const FRAMES = 105;
const SLICE_RATIO = 1500 / 2520; // width / height of the slice images
const FILM_RATIO = 1280 / 556;
const BODY_RATIO = 930 / 1500;

/** Where each chapter starts, as a fraction of the pinned scroll. */
const STARTS = [0, 0.1, 0.25, 0.41, 0.61, 0.8];
/** Where the chapter buttons land, once its picture has settled. */
const REST = [0, 0.18, 0.36, 0.57, 0.77, 1];

const chapters = [
  {
    title: "The same scan, in color.",
    text: "Every outline follows your client's own anatomy, on the slice the radiologist read.",
    source: "Public MRI, SPIDER study 44, CC BY 4.0",
    showKey: true,
  },
  {
    title: "Red means one thing.",
    text: "It marks the spot where the disc presses on the nerve sac, and only when the report supports it.",
    source: "Public MRI, SPIDER study 44, CC BY 4.0",
  },
  {
    title: "Then it stands up in 3D.",
    text: "Vertebrae, discs and nerve sac are modeled from that same MRI.",
    source: "Bones, discs and sac built from the same public MRI. Herniation and nerve root drawn for explanation.",
  },
  {
    title: "Now a juror can see why it hurts.",
    text: "The soft core pushes through a tear in the disc and presses on the S1 nerve root.",
    source: "Level and bones from this MRI. Side, disc layers and herniation drawn for explanation.",
  },
  {
    title: "And where it is felt.",
    text: "The S1 nerve runs down the back of the leg. Its skin area covers the calf, the heel and the outer foot.",
    source: "Standard anatomical model, not a patient. Z-Anatomy, CC BY-SA 4.0",
  },
];

type Rect = { x: number; y: number; w: number; h: number };
const mix = (a: Rect, b: Rect, t: number): Rect => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
});

/** Places an image of the given ratio so point (cx, cy) sits mid-frame, never showing past its edges. */
function camera(r: Rect, ratio: number, cx: number, cy: number, visible: number, cover = true) {
  const h = cover ? Math.max(r.h / visible, r.w / ratio) : r.h / visible;
  const w = h * ratio;
  const hx = r.w / 2 / w, hy = r.h / 2 / h;
  const x = hx < 0.5 ? clamp(cx, hx, 1 - hx) : 0.5;
  const y = hy < 0.5 ? clamp(cy, hy, 1 - hy) : 0.5;
  return { left: r.x + r.w / 2 - x * w, top: r.y + r.h / 2 - y * h, w, h };
}

/**
 * One scan followed all the way: grey MRI, color, the injured level, 3D, the opened disc, the leg.
 * The section is pinned and scroll drives a single picture frame and the camera inside it.
 */
export function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const greyRef = useRef<HTMLImageElement>(null);
  const colorRef = useRef<HTMLImageElement>(null);
  const colorClipRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLCanvasElement>(null);
  const bodyBgRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLImageElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const wipe = useRef(100); // position of the divider in the first screen, in % of the frame
  const redraw = useRef(() => {});
  const [chapter, setChapter] = useState(0);
  const [value, setValue] = useState(100);
  const touched = useRef(false);

  useEffect(() => {
    const section = sectionRef.current!, stage = stageRef.current!;
    const film = filmRef.current!, ctx = film.getContext("2d")!;
    const reduce = prefersReducedMotion();
    const frames: HTMLImageElement[] = [];
    let raf = 0, p = -1, lastFrame = "";

    const loadFrames = () => {
      if (frames.length) return;
      for (let i = 0; i < FRAMES; i++) {
        const im = new Image();
        im.decoding = "async";
        im.onload = () => p > 0.36 && request();
        im.src = asset(`film/${String(i).padStart(3, "0")}.webp`);
        frames.push(im);
      }
    };

    const target = () => clamp(-section.getBoundingClientRect().top / (section.offsetHeight - stage.offsetHeight), 0, 1);

    // room left for the picture above each chapter's words on a phone
    let room: number[] = [];
    const measure = () => {
      room = [...stage.querySelectorAll<HTMLElement>(".hero, .chapter")].map(
        (el) => stage.clientHeight - 64 - el.offsetHeight - 40,
      );
      lastFrame = "";
      request();
    };

    const draw = () => {
      const W = stage.clientWidth, H = stage.clientHeight, narrow = W < 900;
      const top = narrow ? 64 : 80, edge = 12;

      let hero: Rect, wide: Rect, film3d: Rect;
      if (narrow) {
        // on a phone the picture runs edge to edge and takes all the room the words leave
        let h = room[0];
        for (let i = 1; i < room.length; i++) {
          // it shrinks before longer words arrive and grows after they leave
          const from = STARTS[i] - (room[i] < room[i - 1] ? 0.04 : 0);
          h = lerp(h, room[i], seg(p, from, from + 0.04));
        }
        hero = wide = film3d = { x: 0, y: top, w: W, h };
      } else {
        const h = H - top - edge, w0 = Math.min(h * 0.66, W * 0.4);
        hero = { x: W - edge - w0, y: top, w: w0, h };
        const left = clamp(W * 0.35, 340, 620), w = W - edge - left;
        wide = { x: left, y: top, w, h };
        const fh = Math.min(h, w / 1.45);
        film3d = { x: left, y: top + (h - fh) / 2, w, h: fh };
      }

      const zoom = seg(p, 0.25, 0.36), toFilm = seg(p, 0.4, 0.45), toBody = seg(p, 0.795, 0.845);
      let r = mix(hero, wide, zoom);
      r = mix(r, film3d, toFilm);
      r = mix(r, wide, toBody);
      mediaRef.current!.style.clipPath =
        `inset(${r.y}px ${W - r.x - r.w}px ${H - r.y - r.h}px ${r.x}px round ${narrow ? 0 : 10}px)`;

      // the slice: whole spine first, then in on L5-S1
      const c = camera(r, SLICE_RATIO, lerp(0.5, 0.56, zoom), lerp(narrow ? 0.66 : 0.5, 0.765, zoom), lerp(0.94, narrow ? 0.34 : 0.4, zoom) - seg(p, 0.36, 0.45) * 0.04);
      for (const im of [greyRef.current!, colorRef.current!]) {
        im.style.visibility = toFilm < 1 ? "visible" : "hidden";
        im.style.width = `${c.w}px`;
        im.style.height = `${c.h}px`;
        im.style.transform = `translate3d(${c.left}px, ${c.top}px, 0)`;
      }
      const x = r.x + (r.w * lerp(wipe.current, 0, seg(p, 0.03, 0.15))) / 100;
      colorClipRef.current!.style.clipPath = `inset(0 0 0 ${x}px)`;
      const handle = handleRef.current!;
      handle.style.transform = `translate3d(${x}px, ${r.y}px, 0)`;
      handle.style.height = `${r.h}px`;
      handle.style.opacity = String(1 - seg(p, 0.12, 0.15));
      stage.style.setProperty("--fx", `${r.x}px`);
      stage.style.setProperty("--fy", `${r.y}px`);
      stage.style.setProperty("--fw", `${r.w}px`);
      stage.style.setProperty("--fh", `${r.h}px`);

      // the film: one canvas scrubbed by scroll
      if (p > 0.12) loadFrames();
      film.style.opacity = String(toFilm);
      film.style.visibility = toFilm > 0 && toBody < 1 ? "visible" : "hidden";
      if (toFilm > 0 && toBody < 1) {
        const t = p < 0.61 ? lerp(0, 52, seg(p, 0.43, 0.61, true)) : lerp(52, FRAMES - 1, seg(p, 0.61, 0.79, true));
        let i = Math.round(t);
        while (i > 0 && !(frames[i]?.complete && frames[i].naturalWidth)) i--;
        const im = frames[i];
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const cw = Math.round(r.w * dpr), ch = Math.round(r.h * dpr);
        const cx = lerp(0.5, 0.6, seg(t, 50, 57));
        const stamp = `${i}|${cw}|${ch}|${cx.toFixed(3)}`;
        if (im?.naturalWidth && stamp !== lastFrame) {
          lastFrame = stamp;
          if (film.width !== cw || film.height !== ch) {
            film.width = cw;
            film.height = ch;
          }
          const f = camera({ x: 0, y: 0, w: cw, h: ch }, FILM_RATIO, cx, 0.5, 1);
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(im, f.left, f.top, f.w, f.h);
        }
        film.style.width = `${r.w}px`;
        film.style.height = `${r.h}px`;
        film.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
      }

      // the leg: the camera follows the nerve down
      bodyBgRef.current!.style.opacity = String(toBody);
      const down = seg(p, 0.845, 0.985);
      const b = camera(r, BODY_RATIO, lerp(0.49, 0.42, down), lerp(0.25, 0.76, down), lerp(0.5, 0.52, down), false);
      const body = bodyRef.current!;
      body.style.width = `${b.w}px`;
      body.style.height = `${b.h}px`;
      body.style.transform = `translate3d(${b.left}px, ${b.top}px, 0)`;

      let n = 0;
      STARTS.forEach((s, i) => p >= s && (n = i));
      setChapter(n);
    };

    // a light spring on the scroll position keeps wheel steps from showing in the camera
    const tick = () => {
      raf = 0;
      const t = target();
      p = p < 0 || reduce ? t : p + (t - p) * 0.16;
      if (Math.abs(t - p) < 0.0004) p = t;
      draw();
      if (p !== t) request();
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    redraw.current = request;
    window.addEventListener("scroll", request, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      ro.disconnect();
    };
  }, []);

  const setWipe = (v: number) => {
    wipe.current = v;
    setValue(v);
    redraw.current();
  };

  // on arrival the color wipes in once by itself, to show what the line does
  useEffect(() => {
    if (prefersReducedMotion()) {
      setWipe(46);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + (document.body.classList.contains("ready") ? 700 : 2300), dur = 1900;
    const tick = (now: number) => {
      if (touched.current) return;
      const t = clamp((now - t0) / dur, 0, 1);
      setWipe(100 - 54 * (1 - (1 - t) ** 4));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const go = (i: number) => {
    const s = sectionRef.current!, stage = stageRef.current!;
    window.scrollTo({
      top: s.offsetTop + REST[i] * (s.offsetHeight - stage.offsetHeight),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section className="story" id="top" ref={sectionRef}>
      <div className="stage" ref={stageRef} data-chapter={chapter}>
        <div className="media" ref={mediaRef}>
          <img ref={greyRef} src={asset("img/slice-mri.webp")} alt="Side view of a lumbar spine MRI, in greys" />
          <div className="color-clip" ref={colorClipRef}>
            <img
              ref={colorRef}
              src={asset("img/slice-color.webp")}
              alt="The same MRI slice with bone, discs, nerve sac and nerve roots in color, and red where the L5-S1 disc presses on the sac"
            />
          </div>
          <canvas ref={filmRef} aria-hidden="true" />
          <div className="body-bg" ref={bodyBgRef}>
            <img ref={bodyRef} src={asset("img/body.webp")} alt="Legs seen from behind with the S1 nerve in gold and its skin area shaded" />
          </div>
        </div>

        <div className="handle" ref={handleRef} aria-hidden="true"><i /></div>
        <input
          className="drag"
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={value}
          aria-label="Compare the MRI with the colored exhibit"
          disabled={chapter > 0}
          onPointerDown={() => (touched.current = true)}
          onChange={(e) => {
            touched.current = true;
            setWipe(Number(e.target.value));
          }}
        />

        <div className="hero" data-on={chapter === 0}>
          <h1>
            <span><span>Make the</span></span>
            <span><span>injury</span></span>
            <span><span>visible.</span></span>
          </h1>
          <div className="hero-foot">
            <p>Trial exhibits drawn on your client's own MRI, in the radiologist's words, prepared by a physician.</p>
            <Btn href="#contact" label="Request a quote" />
          </div>
        </div>

        <div className="chapters">
          {chapters.map((c, i) => (
            <div className="chapter" key={c.title} data-on={chapter === i + 1} aria-hidden={chapter !== i + 1}>
              <h2>{c.title}</h2>
              <p>{c.text}</p>
              {c.showKey && (
                <ul className="key">
                  {key.map((k) => (
                    <li key={k.name}><i style={{ background: k.color }} />{k.name}</li>
                  ))}
                </ul>
              )}
              <small>{c.source}</small>
            </div>
          ))}
        </div>

        <div className="ticks">
          {REST.map((_, i) => (
            <button
              key={i}
              aria-label={i ? chapters[i - 1].title : "Start"}
              aria-current={chapter === i ? "step" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
