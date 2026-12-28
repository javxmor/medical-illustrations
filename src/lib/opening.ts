import { clipDecoder, readClip, type Clip } from "./clip";
import { createFrames } from "./frames";
import { clamp } from "./motion";

const SKY = [0xbf, 0xd3, 0xf3]; // the color of the first screen, which the opening carries behind the spine

export type Opening = {
  /** Calls back when the first picture is on the canvas. */
  play: (onMove: () => void) => Promise<void>;
  stop: () => void;
};

/**
 * The opening, decoded picture by picture. It resolves as soon as what is left will arrive before it is needed,
 * so a slow connection only delays the start. If the connection still falls behind, it holds the last picture and goes on.
 */
export function loadOpening(canvas: HTMLCanvasElement, url: string, onLoaded: () => void): Promise<Opening> {
  const abort = new AbortController();
  let clip: Clip | null = null, lost = false, raf = 0, stopped = false;

  const opening: Opening = {
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      abort.abort();
    },
    play: (onMove) =>
      new Promise<void>((ok, no) => {
        const c = clip!, ctx = canvas.getContext("2d")!;
        const queue: { f: VideoFrame; i: number }[] = [];
        const born = performance.now();
        let next = 0, shown = -1, clock = 0, last = 0, fix: [GlobalCompositeOperation, string][] | null = null;
        const end = (then: () => void) => {
          cancelAnimationFrame(raf);
          queue.splice(0).forEach(({ f }) => f.close());
          if (decoder.state !== "closed") decoder.close();
          then();
        };
        const decoder = clipDecoder(c, (f, i) => (stopped || decoder.state === "closed" ? f.close() : queue.push({ f, i })), (e) => end(() => no(e)));
        canvas.width = c.width;
        canvas.height = c.height;

        const draw = (f: VideoFrame) => {
          // each browser turns video into color its own way: the difference is read once off the sky and taken out
          if (!fix) {
            const dot = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
            dot.drawImage(f, 0, 0, 48, 48);
            const got = dot.getImageData(1, 1, 1, 1).data, off = SKY.map((v, k) => v - got[k]);
            const color = (sign: number) => `rgb(${off.map((v) => Math.max(0, v * sign)).join()})`;
            fix = [];
            if (off.every((v) => Math.abs(v) < 24)) {
              if (off.some((v) => v > 0)) fix.push(["lighter", color(1)]);
              if (off.some((v) => v < 0)) fix.push(["difference", color(-1)]);
            }
          }
          ctx.globalCompositeOperation = "copy";
          ctx.drawImage(f, 0, 0, c.width, c.height);
          for (const [how, color] of fix) {
            ctx.globalCompositeOperation = how;
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, c.width, c.height);
          }
        };
        const tick = (now: number) => {
          if (stopped || (lost && next === c.have && !queue.length)) return end(ok);
          try {
            while (next < c.have && decoder.decodeQueueSize + queue.length < 8) {
              decoder.decode(c.chunk(next++));
              if (next === c.count) decoder.flush().catch(() => undefined);
            }
            if (shown < 0 && now - born > 3000) throw new Error("mute decoder");
          } catch (e) {
            return end(() => no(e));
          }
          clock += last ? Math.min(now - last, 100) : 0;
          last = now;
          const due = Math.floor((clock * c.fps) / 1000);
          while (queue.length > 1 && queue[1].i <= due) queue.shift()!.f.close();
          if (queue.length && queue[0].i <= due) {
            const { f, i } = queue.shift()!;
            draw(f);
            f.close();
            if (shown < 0) onMove();
            shown = i;
            if (i === c.count - 1) return end(ok);
          } else if (!queue.length) clock = Math.min(clock, ((shown + 1.5) * 1000) / c.fps);
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }),
  };

  return new Promise<Opening>((ok, no) => {
    if (typeof VideoDecoder !== "function") return no(new Error("no decoder"));
    const asked = performance.now();
    readClip(url, (c) => {
      clip = c;
      const spent = performance.now() - asked, left = ((c.total - c.bytes) * spent) / c.bytes;
      if (c.bytes === c.total || (c.have > 20 && left < (c.count / c.fps) * 800)) ok(opening);
    }, abort.signal).then(onLoaded, (e) => {
      lost = true;
      no(e);
    });
  });
}

/** The same opening from separate pictures, for a browser that cannot decode the clip. */
export async function loadFrames(canvas: HTMLCanvasElement, url: string, [count, first, last]: [number, number, number], ms: number): Promise<Opening> {
  const ctx = canvas.getContext("2d")!;
  const film = createFrames(url, count, () => undefined);
  let raf = 0;
  const show = (i: number) => {
    const im = film.at(i);
    if (!im) return false;
    const n = film.width(im);
    if (canvas.width !== n) canvas.width = canvas.height = n;
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(im, 0, 0);
    return true;
  };
  await new Promise<void>((ok) => {
    const wait = () => {
      if (show(first) && film.complete()) return ok();
      raf = requestAnimationFrame(wait);
    };
    wait();
  });
  return {
    stop() {
      cancelAnimationFrame(raf);
      film.stop();
    },
    play: (onMove) =>
      new Promise<void>((ok) => {
        const start = performance.now();
        onMove();
        const tick = (now: number) => {
          const t = clamp((now - start) / ms, 0, 1);
          show(Math.round(first + t * t * (3 - 2 * t) * (last - first)));
          if (t < 1) raf = requestAnimationFrame(tick);
          else ok();
        };
        raf = requestAnimationFrame(tick);
      }),
  };
}
