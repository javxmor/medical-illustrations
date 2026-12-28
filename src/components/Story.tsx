import { useEffect, useRef, useState } from "react";
import { asset, key } from "@/lib/content";
import { fitting } from "@/lib/clip";
import { createFrames, type Frames } from "@/lib/frames";
import { TAU, clamp, ease, lerp, prefersReducedMotion, seg } from "@/lib/motion";

const FRAMES = 120;
const CUT = 60; // frame where the spine starts to open
const SLICE_RATIO = 1500 / 2520; // width / height of the slice images
const BODY_RATIO = 930 / 1500;
/** Size the moving pictures are laid out at. Scroll only scales them, which never makes the page lay out or paint again. */
const BASE = 1000;
/** The first film frame shows a 112 mm square of the slice, centered here, so 3D starts exactly on the picture. */
const FILM_START = { x: 0.56, y: 0.765, side: 112 / (1500 / 9) };

/** Where each chapter starts on the timeline, which runs from START to 1. */
const STARTS = [0.1, 0.25, 0.41, 0.61, 0.8];
const START = STARTS[0];
const toTime = (s: number) => START + s * (1 - START);
const toScroll = (p: number) => (p - START) / (1 - START);
/** Time the color takes to finish by itself once the reader starts to scroll, in ms. */
const TINT = 750;
/** Where the chapter buttons land, once its picture has settled. */
const REST = [START, 0.36, 0.57, 0.77, 1];

/** The color field behind each chapter. */
const TONES = ["blue", "blue", "sky", "sky", "lilac"];

const chapters = [
  {
    title: "The same scan, in color.",
    text: "Every outline follows your client's own anatomy, on the slice the radiologist read.",
    source: "Public MRI, SPIDER study 44, CC BY 4.0",
    showKey: true,
  },
  {
    title: "Red means one thing.",
    text: "It marks the spot where the nerve sac is pressed, and only when the report supports it.",
    source: "Public MRI, SPIDER study 44, CC BY 4.0",
  },
  {
    title: "Then it stands up in 3D.",
    text: "Vertebrae, discs and nerve sac are modeled from that same MRI.",
    source: "Bones, discs and sac built from the same public MRI. Herniation and nerve roots drawn for explanation.",
  },
  {
    title: "Now a juror can see why it hurts.",
    text: "The soft core pushes through a tear in the disc and presses on the S1 nerve root.",
    source: "Level and bones from this MRI. Side, disc layers, herniation and nerve roots drawn for explanation.",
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

/** The first screen has the connection to itself until its opening is here, or until the reader moves on. */
function useSettled() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const go = () => setOn(true);
    if (window.scrollY > 0 || document.body.classList.contains("settled")) return go();
    window.addEventListener("settled", go);
    window.addEventListener("scroll", go, { passive: true });
    return () => {
      window.removeEventListener("settled", go);
      window.removeEventListener("scroll", go);
    };
  }, []);
  return on || undefined;
}

/**
 * One scan followed all the way: grey MRI, color, the injured level, 3D, the opened disc, the leg.
 * The section is pinned and scroll drives the camera. The slice lives in a frame; the 3D and the leg stand free on the page.
 */
export function Story() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sliceRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const on = useSettled();
  const greyRef = useRef<HTMLImageElement>(null);
  const colorRef = useRef<HTMLImageElement>(null);
  const colorClipRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLCanvasElement>(null);
  const bodyRef = useRef<HTMLImageElement>(null);
  const fadeRef = useRef<HTMLElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const span = useRef({ x: 0, w: 1 }); // left edge and width of the picture the divider runs across
  const wipe = useRef(100); // position of the divider in the first screen, in % of the frame
  const redraw = useRef(() => {});
  const [chapter, setChapter] = useState(0);
  const [value, setValue] = useState(100);
  const touched = useRef(false);

  useEffect(() => {
    const section = sectionRef.current!, stage = stageRef.current!;
    const film = filmRef.current!, ctx = film.getContext("2d")!;
    const reduce = prefersReducedMotion();
    let frames: Frames | null = null;
    let raf = 0, near = false, p = -1, last = 0, shown: unknown = null, stale = true, frame = "";
    let tint = 0, before = 0; // how far the color has finished on its own, 0 to 1, and when it last moved

    const loadFrames = () => {
      // the opening of the page goes first: this waits for it, unless the reader is already here
      if (frames || (!document.body.classList.contains("opened") && section.getBoundingClientRect().top > stage.clientHeight * 0.5)) return;
      const url = asset(`film/film${fitting(stage.clientWidth < 900)}`);
      frames = createFrames(url, FRAMES, () => p > 0.36 && p < 0.85 && request(true));
      bodyRef.current!.decode().catch(() => undefined); // ready before the leg comes in
    };

    // the edges of the film fade into the page
    const paint = (im: ImageBitmap | HTMLImageElement, narrow: boolean) => {
      const n = frames!.width(im);
      if (film.width !== n) film.width = film.height = n;
      ctx.globalCompositeOperation = "copy";
      ctx.drawImage(im, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      const fade = (x0: number, y0: number, x1: number, y1: number) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, "#000");
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || n, Math.abs(y1 - y0) || n);
      };
      fade(0, 0, 0, n * 0.07);
      if (narrow) return;
      fade(0, 0, n * 0.09, 0);
      fade(n, 0, n * 0.94, 0);
    };

    const place = (el: HTMLElement, x: number, y: number, scale: number) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    };

    const target = () =>
      toTime(clamp(-section.getBoundingClientRect().top / (section.offsetHeight - stage.offsetHeight), 0, 1));

    // room left for the picture above each chapter's words on a phone
    let room: number[] = [];
    const measure = () => {
      room = [...stage.querySelectorAll<HTMLElement>(".chapter")].map(
        (el) => stage.clientHeight - 64 - el.offsetHeight - 40,
      );
      request(true);
    };

    const draw = () => {
      const W = stage.clientWidth, H = stage.clientHeight, narrow = W < 900;
      const top = narrow ? 64 : 0;

      let r: Rect, scene: Rect, square: Rect;
      if (narrow) {
        // on a phone the picture runs edge to edge and takes all the room the words leave
        let h = room[0];
        for (let i = 1; i < room.length; i++) {
          // it shrinks before longer words arrive and grows after they leave
          const from = STARTS[i] - (room[i] < room[i - 1] ? 0.04 : 0);
          h = lerp(h, room[i], seg(p, from, from + 0.04));
        }
        r = { x: 0, y: top, w: W, h };
        scene = { x: 0, y: 0, w: W, h: top + h };
        const side = Math.max(W, scene.h);
        square = { x: (W - side) / 2, y: (scene.h - side) / 2, w: side, h: side };
      } else {
        // the picture fills everything to the right of the words, to the edges of the screen
        const panel = clamp(W * 0.42, 380, 760);
        r = { x: panel, y: 0, w: W - panel, h: H };
        const left = clamp(W * 0.35, 340, 620);
        const side = Math.min(Math.max(H * 1.06, W - left), (W - left) * 1.25);
        square = { x: W - side * 0.94, y: (H - side) / 2, w: side, h: side };
        const x = Math.min(left, square.x);
        scene = { x, y: 0, w: W - x, h: H };
      }

      // the camera moves from the first pixel of scroll until it reaches the injured level
      const zoom = (seg(p, START, 0.36) + seg(p, START, 0.36, true)) / 2;
      const toFilm = seg(p, 0.4, 0.43), toBody = seg(p, 0.805, 0.845);
      const slice = sliceRef.current!, gone = seg(p, 0.415, 0.455);
      slice.style.opacity = String(1 - gone);
      slice.style.visibility = gone < 1 ? "visible" : "hidden";
      slice.style.clipPath = `inset(${r.y}px ${W - r.x - r.w}px ${H - r.y - r.h}px ${r.x}px)`;

      // the slice: whole spine first, then in on L5-S1
      const c = camera(r, SLICE_RATIO, lerp(0.5, 0.56, zoom), lerp(0.66, 0.765, zoom), lerp(0.94, narrow ? 0.34 : 0.36, zoom) - seg(p, 0.36, 0.45) * 0.04);
      for (const im of [greyRef.current!, colorRef.current!]) {
        place(im, c.left, c.top, c.w / BASE);
      }
      const x = r.x + (r.w * lerp(wipe.current, 0, seg(tint, 0, 1))) / 100;
      const open = x <= r.x + 0.5; // fully in color: nothing left to clip, and the grey slice is out of sight
      colorClipRef.current!.style.clipPath = open ? "none" : `inset(0 0 0 ${x}px)`;
      greyRef.current!.style.visibility = open ? "hidden" : "visible";
      const handle = handleRef.current!;
      handle.style.transform = `translate3d(${x}px, ${r.y}px, 0)`;
      handle.style.opacity = String(1 - seg(tint, 0.6, 1));
      handle.style.visibility = tint < 1 ? "visible" : "hidden";
      const now = `${r.x} ${r.w} ${r.h}`;
      if (tint < 1 && now !== frame) {
        frame = now;
        handle.style.height = `${r.h}px`;
        span.current = { x: r.x, w: r.w };
      }

      // the film: one canvas scrubbed by scroll, lifting off the slice at the slice's own place and size
      loadFrames();
      const box = sceneRef.current!;
      box.style.visibility = toFilm > 0 ? "visible" : "hidden";
      box.style.width = `${scene.w}px`;
      box.style.height = `${scene.h}px`;
      box.style.transform = `translate3d(${scene.x}px, ${scene.y}px, 0)`;
      film.style.opacity = String(toFilm * (1 - seg(p, 0.79, 0.825)));
      fadeRef.current!.style.opacity = String(gone);
      if (toFilm > 0 && toBody < 1) {
        const t = p < 0.61 ? lerp(0, CUT, seg(p, 0.425, 0.61, true)) : lerp(CUT, FRAMES - 1, seg(p, 0.61, 0.78, true));
        const im = frames?.at(Math.round(t));
        if (im && im !== shown) {
          shown = im;
          paint(im, narrow);
        }
        const side = FILM_START.side * c.w;
        const start = { x: c.left + FILM_START.x * c.w - side / 2, y: c.top + FILM_START.y * c.h - side / 2, w: side, h: side };
        const f = mix(start, square, seg(t, 0, 24));
        place(film, f.x - scene.x, f.y - scene.y, f.w / BASE);
      } else if (p < 0.3 || p > 0.95) {
        frames?.rest();
        shown = null;
      } else {
        frames?.at(p < 0.5 ? 0 : FRAMES - 1); // the reader is close: have the film ready
      }

      // the leg: the camera follows the nerve down
      const down = seg(p, 0.845, 0.985);
      const b = camera({ x: 0, y: 0, w: scene.w, h: scene.h }, BODY_RATIO, lerp(0.49, 0.42, down), lerp(0.25, 0.76, down), lerp(0.5, 0.52, down), false);
      const body = bodyRef.current!;
      body.style.opacity = String(toBody);
      body.style.visibility = toBody > 0 ? "visible" : "hidden";
      place(body, b.left, b.top, b.w / BASE);

      let n = 0;
      STARTS.forEach((s, i) => p >= s && (n = i));
      if (stage.dataset.tone !== TONES[n]) {
        stage.dataset.tone = TONES[n];
        window.dispatchEvent(new Event("tone"));
      }
      setChapter(n);
    };

    // a light spring on the scroll position keeps wheel steps from showing in the camera
    const tick = (now: number) => {
      raf = 0;
      const t = target(), color = t > START + 0.004 ? 1 : 0;
      if (t === p && tint === color && !stale) return;
      stale = false;
      p = p < 0 || reduce ? t : ease(p, t, last ? now - last : 16, TAU);
      if (Math.abs(t - p) < 0.0004) p = t;
      last = p === t ? 0 : now;
      if (tint !== color) {
        const step = reduce ? 1 : (before ? Math.min(now - before, 50) : 16) / TINT;
        tint = color ? Math.min(1, tint + step) : Math.max(0, tint - step);
      }
      before = tint === color ? 0 : now;
      draw();
      if (p !== t || tint !== color) request();
    };
    const request = (again = false) => {
      if (!near) return;
      stale ||= again;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => request();
    redraw.current = () => request(true);
    const onOpened = () => request(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("opened", onOpened);
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        request(true);
      },
      { rootMargin: "60% 0px" },
    );
    io.observe(section);
    document.fonts?.ready.then(measure);
    measure();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("opened", onOpened);
      ro.disconnect();
      io.disconnect();
      frames?.stop();
    };
  }, []);

  const setWipe = (v: number) => {
    wipe.current = v;
    setValue(v);
    redraw.current();
  };

  // only the divider itself is held, so the rest of the picture never gets in the way of scrolling
  const grab = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.type === "pointerdown") {
      touched.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    setWipe(clamp(((e.clientX - stageRef.current!.getBoundingClientRect().left - span.current.x) / span.current.w) * 100, 0, 100));
  };

  // when the picture arrives the color wipes in once by itself, to show what the line does
  useEffect(() => {
    if (prefersReducedMotion()) {
      setWipe(46);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now() + 250, dur = 1700;
        const tick = (now: number) => {
          if (touched.current) return;
          const t = clamp((now - t0) / dur, 0, 1);
          setWipe(100 - 54 * (1 - (1 - t) ** 4));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(stageRef.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const go = (i: number) => {
    const s = sectionRef.current!, stage = stageRef.current!;
    window.scrollTo({
      top: s.offsetTop + toScroll(REST[i]) * (s.offsetHeight - stage.offsetHeight),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section className="story" id="story" ref={sectionRef}>
      <div className="stage" ref={stageRef} data-chapter={chapter} data-tone="blue">
        <div className="media">
          <div className="slice" ref={sliceRef}>
            <picture>
              <source media="(max-width: 899px)" srcSet={on && asset("img/s/slice-mri.webp")} />
              <img ref={greyRef} src={on && asset("img/slice-mri.webp")} alt="Side view of a lumbar spine MRI, in greys" />
            </picture>
            <div className="color-clip" ref={colorClipRef}>
              <picture>
                <source media="(max-width: 899px)" srcSet={on && asset("img/s/slice-color.webp")} />
                <img
                  ref={colorRef}
                  src={on && asset("img/slice-color.webp")}
                  alt="The same MRI slice with bone, discs, nerve sac and nerve roots in color, and red where the L5-S1 disc presses on the sac"
                />
              </picture>
            </div>
          </div>
          <div className="scene" ref={sceneRef}>
            <canvas ref={filmRef} role="img" aria-label="The spine from that MRI in 3D, turning and opening at L5-S1 to show the disc pressing on the S1 root" />
            <picture>
              <source media="(max-width: 899px)" srcSet={on && asset("img/s/leg.webp")} />
              <img ref={bodyRef} src={on && asset("img/leg.webp")} decoding="async" alt="Legs seen from behind with the S1 nerve in gold and its skin area shaded" />
            </picture>
            <i className="fade" ref={fadeRef} />
          </div>
        </div>

        <input
          className="drag"
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={value}
          aria-label="Compare the MRI with the colored exhibit"
          disabled={chapter > 0}
          onChange={(e) => {
            touched.current = true;
            setWipe(Number(e.target.value));
          }}
        />
        <div className="handle" ref={handleRef} aria-hidden="true" onPointerDown={grab} onPointerMove={grab}><i /></div>

        <div className="chapters">
          {chapters.map((c, i) => (
            <div className="chapter" key={c.title} data-on={chapter === i} aria-hidden={chapter !== i}>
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
              aria-label={chapters[i].title}
              aria-current={chapter === i ? "step" : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
