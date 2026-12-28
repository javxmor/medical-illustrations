/** The order in which a packed sequence travels: a sparse set first, so there is a picture for every position early on. */
const order = (count: number) =>
  Array.from({ length: count }, (_, i) => i).sort((a, b) => Number(a % 8 > 0) - Number(b % 8 > 0) || a - b);

const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

/** Reads a packed sequence (scripts/pack.mjs) and hands over each frame as it arrives. Tries again if the server says no. */
export async function readPack(url: string, onFrame: (i: number, blob: Blob) => void) {
  const seen = new Set<number>();
  for (const pause of [0, 2500, 8000, 20000]) {
    await wait(pause);
    try {
      const reply = await fetch(url);
      if (!reply.ok || !reply.body) continue;
      const reader = reply.body.getReader();
      let parts: Uint8Array<ArrayBuffer>[] = [], size = 0;
      const take = async (n: number) => {
        while (size < n) {
          const { done, value } = await reader.read();
          if (done) throw new Error("cut short");
          parts.push(value);
          size += value.length;
        }
        const all = new Uint8Array(size);
        let at = 0;
        for (const p of parts) {
          all.set(p, at);
          at += p.length;
        }
        parts = [all.subarray(n)];
        size -= n;
        return all.slice(0, n);
      };
      const number = (b: Uint8Array, at: number) => new DataView(b.buffer, b.byteOffset).getUint32(at, true);
      const count = number(await take(4), 0), lengths = await take(4 * count);
      for (const [k, i] of order(count).entries()) {
        const bytes = await take(number(lengths, 4 * k));
        if (seen.has(i)) continue;
        seen.add(i);
        onFrame(i, new Blob([bytes], { type: "image/webp" }));
      }
      return;
    } catch {
      /* the connection dropped: once more, keeping what already came */
    }
  }
}
