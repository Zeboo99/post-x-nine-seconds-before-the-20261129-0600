// Entry program for the make.fun "Nine seconds before the deadline" bounty
// (Node 22, standard library only). The entry is the X post itself: the video
// was posted natively on X from a public account, and POST.json at this
// repository's root names the post's address. All this program does is hand
// that address to the grader by copying POST.json into the output directory.
// The house then reads the post itself (views, likes, reposts, quotes and
// replies) — nothing this program writes about the post is scored.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Inside the grader the repository is mounted read-only at /bot and the
// writable output is /output. Outside it, both paths come from the env.
const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POST.json');
const TARGET = join(OUTPUT_DIR, 'POST.json');

mkdirSync(OUTPUT_DIR, { recursive: true });

// Check the file is a JSON object naming a post before handing it in, so a
// broken POST.json fails here with a plain message instead of at the gate.
let post: unknown;
try {
  post = JSON.parse(readFileSync(SOURCE, 'utf8'));
} catch (err) {
  console.error(`POST.json at ${SOURCE} is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}
if (
  typeof post !== 'object' ||
  post === null ||
  typeof (post as { url?: unknown }).url !== 'string' ||
  ((post as { url: string }).url.length === 0)
) {
  console.error(`POST.json at ${SOURCE} does not name a post: expected {"url": "https://x.com/<handle>/status/<id>"}`);
  process.exit(1);
}

try {
  copyFileSync(SOURCE, TARGET);
} catch (err) {
  console.error(`Could not hand in POST.json from ${SOURCE}: ${(err as Error).message}`);
  process.exit(1);
}
