// Joins the frames of each sequence in one file, so a visit asks for a handful of files instead of hundreds.
// Layout: count, then the length of each frame (32-bit, little endian), then the frames, in the order of src/lib/pack.ts
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

for (const [from, to] of [["film", "film/film"], ["film/s", "film/film-s"], ["roll", "film/roll"], ["roll/s", "film/roll-s"]]) {
  const names = readdirSync(`frames/${from}`).filter((n) => n.endsWith(".webp")).sort();
  const order = names.map((_, i) => i).sort((a, b) => Number(a % 8 > 0) - Number(b % 8 > 0) || a - b);
  const files = order.map((i) => readFileSync(`frames/${from}/${names[i]}`));
  const head = Buffer.alloc(4 + 4 * files.length);
  head.writeUInt32LE(files.length, 0);
  files.forEach((f, k) => head.writeUInt32LE(f.length, 4 + 4 * k));
  mkdirSync("public/film", { recursive: true });
  writeFileSync(`public/${to}.bin`, Buffer.concat([head, ...files]));
}
