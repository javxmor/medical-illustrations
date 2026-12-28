import { readPack } from "./pack";

type Picture = ImageBitmap | HTMLImageElement;
const GROUP = 8; // the clips are coded in groups of this many frames, and a group is decoded whole
const STEP = 24; // one frame in every STEP stays decoded, as a stand-in anywhere in the sequence
const FAST = 24; // frames a second from which they come at half size, so that they keep up with the scroll
const width = (p: Picture) => ("naturalWidth" in p ? p.naturalWidth : p.width);

/**
 * A film scrubbed by scroll. A worker decodes the frames around the current one, so drawing never waits for a
 * picture to be decoded, and the rest stay compressed so a phone does not run out of memory.
 * `url` has no ending: `.clip` is light video, `.bin` the separate pictures for browsers that cannot decode the clip.
 */
export function createFrames(url: string, count: number, onReady: () => void) {
  const have = new Map<number, Picture>();
  const rough = new Set<number>(); // the ones here at half size
  let worker: Worker | null = null;
  let keep = new Set<number>();
  let center = -1;
  let list: number[] = [];
  let asked = 0, pace = 0, calm = 0; // when a frame was last asked for, how many a second go by, and the wait for the scroll to slow down
  let loaded = 0;
  let stopped = false;

  // browsers without module workers or createImageBitmap: plain images, decoded ahead by the browser
  const plain = () => {
    worker?.terminate();
    worker = null;
    keep = new Set(Array(count).keys());
    void readPack(`${url}.bin`, (i, blob) => {
      if (stopped || have.has(i)) return;
      const im = new Image();
      im.src = URL.createObjectURL(blob);
      im.decode().then(() => {
        have.set(i, im);
        onReady();
      }, () => undefined);
    });
  };

  try {
    if (typeof createImageBitmap !== "function") throw new Error("no createImageBitmap");
    worker = new Worker(new URL("./frames.worker.ts", import.meta.url), { type: "module" });
    worker.onerror = plain;
    worker.onmessage = ({ data }: MessageEvent<{ i: number; bitmap: ImageBitmap | null; half?: boolean } | { loaded: number }>) => {
      if ("loaded" in data) {
        loaded = data.loaded;
        return onReady();
      }
      if (!data.bitmap) return plain();
      const old = have.get(data.i);
      if (!keep.has(data.i) || (old && (data.half || !rough.has(data.i)))) return data.bitmap.close();
      (old as ImageBitmap | undefined)?.close();
      if (data.half) rough.add(data.i);
      else rough.delete(data.i);
      have.set(data.i, data.bitmap);
      onReady();
    };
    worker.postMessage({ url: new URL(url, location.href).href });
  } catch {
    plain();
  }

  const want = (next: number[], half = false) => {
    if (!worker) return;
    list = next;
    keep = new Set(list);
    have.forEach((p, i) => {
      if (keep.has(i)) return;
      (p as ImageBitmap).close();
      have.delete(i);
      rough.delete(i);
    });
    worker.postMessage({ wanted: list.filter((i) => !have.has(i) || (!half && rough.has(i))), half });
    clearTimeout(calm);
    if (half) calm = window.setTimeout(() => ((pace = 0), want(list)), 120);
  };

  return {
    /** The decoded frame closest to i, and a request for the ones the reader is heading to. */
    at(i: number): Picture | null {
      if (i !== center) {
        const dir = i >= center ? 1 : -1, now = performance.now();
        pace += ((Math.abs(i - center) * 1000) / Math.max(now - asked, 1) - pace) * 0.2;
        asked = now;
        center = i;
        const next: number[] = [];
        const group = (n: number) => {
          const g = Math.floor(n / GROUP) * GROUP;
          for (let k = 0; k < GROUP; k++) next.push(dir > 0 ? g + k : g + GROUP - 1 - k);
        };
        const fast = pace > FAST;
        for (const n of fast ? [0, 1, 2, 3].map((k) => i + k * GROUP * dir) : [i, i + GROUP * dir, i - 4 * dir]) group(n);
        for (let k = 0; k < count; k += STEP) next.push(k);
        want([...new Set(next)].filter((k) => k >= 0 && k < count), fast);
      }
      for (let k = 0; k < count; k++) {
        const p = have.get(i - k) ?? have.get(i + k);
        if (p) return p;
      }
      return null;
    },
    /** Whether every frame has been downloaded. */
    complete: () => (worker ? loaded : have.size) >= count,
    /** Frees the decoded frames while the film is far from the screen. */
    rest() {
      if (center < 0) return;
      center = -1;
      want([]);
    },
    stop() {
      stopped = true;
      want([]);
      worker?.terminate();
    },
    width,
  };
}

export type Frames = ReturnType<typeof createFrames>;
