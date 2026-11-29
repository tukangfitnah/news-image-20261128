// News-image entry for Saturday 28 November 2026 (Node 22, standard
// library only). The poster is entry.png beside this file, drawn by hand
// in poster.html and rendered to PNG at build time: "The World in One
// Day — Saturday 28 November 2026", eight stories that defined the day,
// each researched from that day's reporting (AP, Reuters, BBC and
// others) and checked to have happened, or first been reported, on
// 28 November 2026 itself. This program only copies the finished
// poster to the output directory, so both runs write identical bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.png");
copyFileSync(new URL("./entry.png", import.meta.url), target);

// Fail loudly instead of shipping an invalid image: the gate allows at
// most 1 MiB (1048576 bytes) and 1024 by 1024 pixels.
const bytes = statSync(target).size;
if (bytes > 1048576) {
  throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB limit`);
}

// Check the dimensions from the PNG header itself (IHDR chunk), not
// just the byte count: signature (8 bytes), length (4), "IHDR" (4),
// then width and height as big-endian uint32.
const data = readFileSync(target);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (
  data.length < 24 ||
  !data.subarray(0, 8).equals(PNG_SIG) ||
  data.toString("ascii", 12, 16) !== "IHDR"
) {
  throw new Error("entry.png is not a PNG with an IHDR header");
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width > 1024 || height > 1024) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}
console.log(`wrote ${target} (${bytes} bytes, ${width}x${height})`);
