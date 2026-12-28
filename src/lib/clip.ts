/** A run of pictures packed as light video (HEVC or H.264), one coded picture after another, so it can be played as it arrives or scrubbed. */
type Head = { codec: string; description: string; width: number; height: number; fps: number; alpha: boolean | "below"; sizes: number[]; keys: number[] };
export type Clip = Head & {
  count: number;
  /** How many pictures have arrived, from the first one. */
  have: number;
  /** Bytes here, and in all. */
  bytes: number;
  total: number;
  chunk: (i: number) => EncodedVideoChunk;
};

/** The files to try for a clip, best first: HEVC looks the same at a smaller size, and Apple devices decode it. */
export async function clipFiles(base: string) {
  if (typeof VideoDecoder !== "function") return [];
  const hevc = await VideoDecoder.isConfigSupported({ codec: "hvc1.1.6.L150.B0", codedWidth: 2880, codedHeight: 1440 }).then((r) => r.supported, () => false);
  return [...(hevc ? [`${base}.hevc.clip`] : []), `${base}.clip`];
}

/**
 * Whether the connection carries the full opening, about 1 MB, while the page comes in. It is read off how long the page's
 * own script took to arrive, and remembered for the visits where the script comes from the browser's cache.
 */
function fastEnough() {
  try {
    const script = (performance.getEntriesByType("resource") as PerformanceResourceTiming[]).find((r) => /\/assets\/index-.*\.js$/.test(r.name));
    if (script && script.transferSize > 20000) localStorage.setItem("midline-mbps", String((script.transferSize * 8) / 1000 / (script.responseEnd - script.requestStart)));
    return Number(localStorage.getItem("midline-mbps") ?? 9) > 2.5;
  } catch {
    return true;
  }
}

/** The ending of the file that fits this visit: phones, slow connections, or none for the full one. */
export const fitting = (small: boolean) => (small ? "-s" : fastEnough() ? "" : "-lite");

const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Downloads a clip, telling as it grows. A dropped connection goes on from where it was. */
export async function readClip(url: string, onGrow: (clip: Clip) => void, signal?: AbortSignal): Promise<Clip> {
  let raw = new Uint8Array(1 << 19), size = 0, first = 0;
  let starts: number[] = [];
  let clip: Clip | null = null;

  const grow = () => {
    if (!clip && size > 4) {
      first = 4 + new DataView(raw.buffer).getUint32(0, true);
      if (size < first) return;
      const head = JSON.parse(new TextDecoder().decode(raw.subarray(4, first))) as Head;
      starts = [first];
      head.sizes.forEach((n, i) => starts.push(starts[i] + n));
      const keys = new Set(head.keys);
      clip = {
        ...head,
        count: head.sizes.length,
        have: 0,
        bytes: 0,
        total: starts[head.sizes.length],
        chunk: (i) => new EncodedVideoChunk({ type: keys.has(i) ? "key" : "delta", timestamp: Math.round((i * 1e6) / head.fps), data: raw.subarray(starts[i], starts[i + 1]) }),
      };
    }
    if (!clip) return;
    while (clip.have < clip.count && starts[clip.have + 1] <= size) clip.have++;
    clip.bytes = size;
    onGrow(clip);
  };

  for (const pause of [0, 1500, 4000, 10000, 20000]) {
    await wait(pause);
    if (signal?.aborted) break;
    try {
      const reply = await fetch(url, { signal, ...(size && { headers: { Range: `bytes=${size}-` } }) });
      if (reply.status === 404) break;
      if (!reply.ok || !reply.body) continue;
      if (reply.status !== 206) size = 0;
      const reader = reply.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (size + value.length > raw.length) {
          const more = new Uint8Array((size + value.length) * 2);
          more.set(raw.subarray(0, size));
          raw = more;
        }
        raw.set(value, size);
        size += value.length;
        grow();
      }
      if (clip && size >= (clip as Clip).total) return clip;
    } catch {
      /* once more */
    }
  }
  throw new Error("no clip");
}

/** A decoder for the clip. Throws where the browser cannot decode by itself. */
export function clipDecoder(clip: Clip, onFrame: (frame: VideoFrame, i: number) => void, onError: (e: unknown) => void) {
  const decoder = new VideoDecoder({ output: (f) => onFrame(f, Math.round((f.timestamp * clip.fps) / 1e6)), error: onError });
  decoder.configure({
    codec: clip.codec,
    description: Uint8Array.from(atob(clip.description), (c) => c.charCodeAt(0)),
    codedWidth: clip.width,
    codedHeight: clip.height,
    optimizeForLatency: true,
  });
  return decoder;
}
