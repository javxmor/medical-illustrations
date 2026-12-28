/** A run of pictures packed as light video (H.264), one coded picture after another, so it can be played as it arrives or scrubbed. */
type Head = { codec: string; description: string; width: number; height: number; fps: number; alpha: boolean; sizes: number[]; keys: number[] };
export type Clip = Head & {
  count: number;
  /** How many pictures have arrived, from the first one. */
  have: number;
  /** Bytes here, and in all. */
  bytes: number;
  total: number;
  chunk: (i: number) => EncodedVideoChunk;
};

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
