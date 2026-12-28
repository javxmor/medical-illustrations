import { readPack } from "./pack";

/** Downloads a packed sequence and decodes, away from the page, only the frames asked for. */
const post = (m: { i: number; bitmap: ImageBitmap | null }) =>
  (self as unknown as Worker).postMessage(m, m.bitmap ? [m.bitmap] : []);

let loaded = 0;
const blobs: (Blob | undefined)[] = [];
const busy = new Set<number>();
let wanted: number[] = [];

const decode = () => {
  for (const i of wanted) {
    if (busy.size >= 2) return;
    const blob = blobs[i];
    if (!blob || busy.has(i)) continue;
    busy.add(i);
    createImageBitmap(blob)
      .then((bitmap) => post({ i, bitmap }), () => post({ i, bitmap: null }))
      .finally(() => {
        busy.delete(i);
        wanted = wanted.filter((n) => n !== i);
        decode();
      });
  }
};

self.onmessage = ({ data }: MessageEvent<{ url?: string; wanted?: number[] }>) => {
  if (data.url)
    void readPack(data.url, (i, blob) => {
      blobs[i] = blob;
      (self as unknown as Worker).postMessage({ loaded: ++loaded });
      decode();
    });
  if (data.wanted) {
    wanted = data.wanted;
    decode();
  }
};
