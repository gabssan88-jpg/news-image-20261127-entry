// "The World Today" — make.fun news-image-20261127.
//
// The picture shipped beside this file (entry.png) is a single 1024x1024
// newspaper front page summing up Friday 27 November 2026: the US jet that
// disabled the tanker Pacific Archer as it tried to run the Iran blockade,
// Zelenskyy calling it "strange" that Trump calls Putin a friend, the Houthi
// strike on Aramco's Jazan refinery, the EU budget talks failing after 12
// hours, the Israeli strike that killed senior Hamas official Khaled Abu
// Nada in Gaza, and New Zealand's deadlocked parliament — plus a brief strip
// (DR Congo Ebola past 12,000 cases, the Karachi collapse, France's technical
// recession, Canada's Bill 21 ruling, the Shakahola conviction, and Black
// Friday's stock jump). The page was laid out as design.html in this
// repository and rendered to PNG from it with a headless browser at
// 1024x1024, then checked by eye before it was committed.
//
// All this program does is deliver that picture: it checks the file beside
// it is a whole PNG or JPEG inside the gate's 1 MiB cap, then copies the
// identical bytes to the output directory as entry.png. No network, no
// randomness — every run writes the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ONE_MIB = 1024 * 1024;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];
const JPEG_MAGIC = [0xff, 0xd8, 0xff];

function startsWith(bytes, magic) {
  return magic.every((byte, i) => bytes[i] === byte);
}

const picture = readFileSync(new URL('./entry.png', import.meta.url));

if (picture.length < 1 || picture.length > ONE_MIB) {
  throw new Error(
    `entry.png is ${picture.length} bytes; the gate takes 1 to ${ONE_MIB}`,
  );
}

const kind = startsWith(picture, PNG_MAGIC)
  ? 'PNG'
  : startsWith(picture, JPEG_MAGIC)
    ? 'JPEG'
    : null;
if (kind === null) {
  throw new Error('entry.png is neither a PNG nor a JPEG; refusing to ship it');
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');
writeFileSync(target, picture);

// Read back what landed, so a short write can never pass silently.
const landed = readFileSync(target);
if (!landed.equals(picture)) {
  throw new Error(`copy mismatch: ${landed.length} of ${picture.length} bytes on disk`);
}
console.log(`delivered ${picture.length} bytes (${kind}) to ${target}`);
