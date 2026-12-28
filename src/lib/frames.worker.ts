import { clipDecoder, clipFiles, readClip, type Clip } from "./clip";
import { readPack } from "./pack";

/** Downloads a sequence and decodes, away from the page, only the frames asked for. */
const send = (m: object, move: Transferable[] = []) => (self as unknown as Worker).postMessage(m, move);
const post = (i: number, bitmap: ImageBitmap | null, half = false) => send({ i, bitmap, half }, bitmap ? [bitmap] : []);

let wanted: number[] = [];
let half = false; // the scroll is fast: half the size is enough, and a quarter of the work
let decode = () => undefined as void;

/** Light video: color on the left half and transparency on the right, or one under the other. */
async function fromClip(url: string) {
  let clip: Clip | null = null, busy = false, small = false;
  let fail = (_: unknown) => undefined as void;
  const broken = new Promise<never>((_, no) => (fail = no));
  let decoder: VideoDecoder | null = null, board: OffscreenCanvasRenderingContext2D;
  const jobs: Promise<void>[] = [];

  const join = async (f: VideoFrame, i: number) => {
    const W = f.displayWidth >> (small ? 1 : 0), H = f.displayHeight >> (small ? 1 : 0);
    const under = clip!.alpha === "below", w = W / (under ? 1 : 2), h = H / (under ? 2 : 1);
    board.drawImage(f, 0, 0, W, H);
    f.close();
    const color = board.getImageData(0, 0, w, h), a = board.getImageData(under ? 0 : w, under ? h : 0, w, h).data, c = color.data;
    // the ends of the scale are cleaned: video is never fully black or white
    for (let k = 0; k < c.length; k += 4) c[k + 3] = (a[k] - 8) * 1.07;
    post(i, await createImageBitmap(color), small);
  };
  const next = () => {
    const c = clip;
    if (!c) return;
    const groups = c.keys.map((k, n) => [k, c.keys[n + 1] ?? c.count]);
    const i = wanted.find((n) => groups.some(([a, b]) => n >= a && n < b && b <= c.have));
    return i === undefined ? i : groups.find(([a, b]) => i >= a && i < b)!;
  };
  const group = async () => {
    const c = clip!, [a, b] = next() ?? [0, 0];
    small = half;
    board ??= new OffscreenCanvas(c.width, c.height).getContext("2d", { willReadFrequently: true })!;
    decoder ??= clipDecoder(c, (f, n) => {
      if (wanted.includes(n)) jobs.push(join(f, n));
      else f.close();
    }, fail);
    for (let n = a; n < b; n++) decoder.decode(c.chunk(n));
    await decoder.flush();
    await Promise.all(jobs.splice(0));
    if (!small || half) wanted = wanted.filter((n) => n < a || n >= b); // else they came small, and are now wanted whole
  };
  decode = () => {
    if (busy || !next()) return;
    busy = true;
    // one clip at a time: WebKit scrambles pictures when two workers decode at once
    const turn = navigator.locks ? navigator.locks.request("clip", group) : group();
    turn.then(() => {
      busy = false;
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
  for (const file of await clipFiles(base)) await fromClip(file).catch(() => undefined);
  fromPack(`${base.replace("-lite", "")}.bin`);
}

self.onmessage = ({ data }: MessageEvent<{ url?: string; wanted?: number[]; half?: boolean }>) => {
  if (data.url) void start(data.url);
  if (data.wanted) {
    wanted = data.wanted;
    half = !!data.half;
    decode();
  }
};
