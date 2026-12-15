// Twinlight Atlas — hand-in program (Node 22+, standard library only).
// The game is this directory's game/ folder: plain static files a desktop
// browser plays offline (12 twin scenes, 95 seeded differences, 3-tier
// hints, a 2.2x loupe, Campaign / Daily Seed / Blitz 60 / Zen modes).
// This program copies game/ and screenshots/ beside it to /output and
// writes /output/dossier.json with the vendored make.fun library — the
// summary the judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with `node serve.ts`, then open http://localhost:8080.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The grader mounts the repo read-only and cpSync carries those modes into
// /output; make the copies writable so a second run into the same output
// directory (the grader runs the entry twice) cannot fail on EACCES.
function makeWritable(dir: string): void {
  try { chmodSync(dir, 0o755); } catch { /* already writable */ }
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) makeWritable(path);
    else try { chmodSync(path, 0o644); } catch { /* best effort */ }
  }
}
makeWritable(join(out, "game"));
if (existsSync(join(out, "screenshots"))) makeWritable(join(out, "screenshots"));

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// rest refuse an entry the scorer would refuse anyway (over 4 screenshots,
// one over 256 KiB, game/ over its file/byte/path caps).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  console.log(`Twinlight Atlas handed in: game/ + screenshots/ copied, dossier.json ${dossier.length} bytes.`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
