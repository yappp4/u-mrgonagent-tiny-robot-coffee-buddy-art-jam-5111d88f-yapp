// Tiny Robot Coffee Buddy — make.fun entry
// SPDX-License-Identifier: MIT
//
// The entrypoint for the "Tiny Robot Coffee Buddy Art Jam" bounty.
// It writes one square PNG of the cutest tiny robot buddy holding a
// cup of coffee to /output/entry.png, where the harness gate reads it.
//
// The artwork itself (assets/coffee-buddy.png) was drawn fresh for this
// bounty: a small round cream-and-copper robot with big sparkling eyes,
// rosy cheeks and a happy smile, holding a steaming ceramic coffee cup
// in both hands, warm cream-and-caramel palette, clean tidy edges, the
// robot large and centred so the picture reads at a glance and holds up
// as a game icon.
//
// The program does no network, reads no secret, and ships everything it
// runs: it only copies the bundled artwork into the harness output dir.

import { copyFileSync, existsSync, mkdirSync, chmodSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Resolve paths from this file's own location, never from process.cwd():
// the grader runs with cwd / and the repository at /bot, so a cwd-based
// path would point at the wrong place. import.meta.url always names the
// real repository root, and MAKEFUN_BOT_DIR overrides it when set.
const REPO_ROOT = process.env.MAKEFUN_BOT_DIR
  ? process.env.MAKEFUN_BOT_DIR
  : dirname(fileURLToPath(import.meta.url));

const ARTWORK = join(REPO_ROOT, "assets", "coffee-buddy.png");

// The harness reads exactly this file: one square PNG, at most
// 1024x1024 pixels and at most 1 MiB. The bundled artwork is 960x960
// and 818383 bytes, inside both caps.
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.png");

function fail(message: string): never {
  console.error(`coffee-buddy: ${message}`);
  process.exit(1);
}

function main(): void {
  if (!existsSync(ARTWORK)) {
    fail(`bundled artwork missing at ${ARTWORK}`);
  }

  // Make sure the harness output directory exists, then place the
  // artwork there byte for byte, so both grader runs produce the
  // identical file and the result is fully deterministic.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  copyFileSync(ARTWORK, OUTPUT_PATH);

  // The harness collects outputs as another user, so the file must be
  // readable by everyone, and the directory traversable by everyone.
  chmodSync(OUTPUT_PATH, 0o644);
  chmodSync(OUTPUT_DIR, 0o755);

  const { size } = statSync(OUTPUT_PATH);
  if (size > 1_048_576) {
    fail(`entry.png is ${size} bytes, over the 1 MiB cap`);
  }

  console.log(`coffee-buddy: wrote ${OUTPUT_PATH} (${size} bytes, 960x960 PNG)`);
}

main();
