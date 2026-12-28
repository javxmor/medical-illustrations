import { clipDecoder, readClip, type Clip } from "./clip";
import { readPack } from "./pack";

/** Downloads a sequence and decodes, away from the page, only the frames asked for. */
const send = (m: object, move: Transferable[] = []) => (self as unknown as Worker).postMessage(m, move);
const post = (i: number, bitmap: ImageBitmap | null) => send({ i, bitmap }, bitmap ? [bitmap] : []);

let wanted: number[] = [];
let decode = () => undefined as void;

/** Light video: color on the left half, transparency on the right. */
async function fromClip(url: string) {
  let clip: Clip | null = null, busy = false;
  let fail = (_: unknown) => undefined as void;
  const broken = new Promise<never>((_, no) => (fail = no));
  let decoder: VideoDecoder | null = null, board: OffscreenCanvasRenderingContext2D;
  const jobs: Promise<void>[] = [];

  const join = async (f: VideoFrame, i: number) => {
    const w = f.displayWidth / 2, h = f.displayHeight;
    board.drawImage(f, 0, 0);
    f.close();
    const color = board.getImageData(0, 0, w, h), a = board.getImageData(w, 0, w, h).data, c = color.data;
    // the ends of the scale are cleaned: video is never fully black or white
    for (let k = 0; k < c.length; k += 4) c[k + 3] = (a[k] - 8) * 1.07;
    post(i, await createImageBitmap(color));
  };
  decode = () => {
    const c = clip;
    if (busy || !c) return;
    const groups = c.keys.map((k, n) => [k, c.keys[n + 1] ?? c.count]);
    const i = wanted.find((n) => groups.some(([a, b]) => n >= a && n < b && b <= c.have));
    if (i === undefined) return;
    const [a, b] = groups.find(([x, y]) => i >= x && i < y)!;
    busy = true;
    try {
      board ??= new OffscreenCanvas(c.width, c.height).getContext("2d", { willReadFrequently: true })!;
      decoder ??= clipDecoder(c, (f, n) => {
        if (wanted.includes(n)) jobs.push(join(f, n));
        else f.close();
      }, fail);
      for (let n = a; n < b; n++) decoder.decode(c.chunk(n));
    } catch (e) {
      return fail(e);
    }
    decoder.flush().then(() => Promise.all(jobs.splice(0))).then(() => {
      busy = false;
      wanted = wanted.filter((n) => n < a || n >= b);
      decode();
    }).catch(fail);
  };
  const all = readClip(url, (c) => {
    clip = c;
    send({ loaded: c.have });
    decode();
  });
  await Promise.race([broken, all]);
  await broken;
}

/** Separate pictures. */
function fromPack(url: string) {
  let loaded = 0;
  const blobs: (Blob | undefined)[] = [];
  const busy = new Set<number>();
  decode = () => {
    for (const i of wanted) {
      if (busy.size >= 2) return;
      const blob = blobs[i];
      if (!blob || busy.has(i)) continue;
      busy.add(i);
      createImageBitmap(blob)
        .then((bitmap) => post(i, bitmap), () => post(i, null))
        .finally(() => {
          busy.delete(i);
          wanted = wanted.filter((n) => n !== i);
          decode();
        });
    }
  };
  void readPack(url, (i, blob) => {
    blobs[i] = blob;
    send({ loaded: ++loaded });
    decode();
  });
}

async function start(base: string) {
  if (typeof VideoDecoder === "function") await fromClip(`${base}.clip`).catch(() => undefined);
  fromPack(`${base}.bin`);
}

self.onmessage = ({ data }: MessageEvent<{ url?: string; wanted?: number[] }>) => {
  if (data.url) void start(data.url);
  if (data.wanted) {
    wanted = data.wanted;
    decode();
  }
};
