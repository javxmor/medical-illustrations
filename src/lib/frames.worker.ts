/** Downloads the frames of a sequence and decodes, away from the page, only the ones asked for. */
const post = (m: { i: number; bitmap: ImageBitmap | null }) =>
  (self as unknown as Worker).postMessage(m, m.bitmap ? [m.bitmap] : []);

let done = 0;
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

const download = async (urls: string[]) => {
  // a sparse set first, so there is a picture for every scroll position early on
  const order = urls.map((_, i) => i).sort((a, b) => Number(a % 8 > 0) - Number(b % 8 > 0) || a - b);
  const next = async (): Promise<void> => {
    const i = order.shift();
    if (i === undefined) return;
    try {
      const reply = await fetch(urls[i]);
      if (reply.ok) blobs[i] = await reply.blob();
    } catch {
      /* the closest frame stands in for it */
    }
    (self as unknown as Worker).postMessage({ loaded: ++done });
    decode();
    return next();
  };
  await Promise.all(Array.from({ length: 6 }, next));
};

self.onmessage = ({ data }: MessageEvent<{ urls?: string[]; wanted?: number[] }>) => {
  if (data.urls) void download(data.urls);
  if (data.wanted) {
    wanted = data.wanted;
    decode();
  }
};
