// Twinlight Atlas — pure game engine (no DOM): seeded scene growth,
// difference mutation, hit-testing, scoring, hints and star ratings.
// The same module runs in the browser and in the headless self-test.

import { SCENES, SIGNATURES } from "./data.js";

export const PANEL_W = 1120;
export const PANEL_H = 840;

const FLYING = new Set(["bird", "gull", "crow", "owl", "butterfly", "comet", "star"]);
const SWIMMING = new Set(["fish", "koi", "turtle", "jelly", "bubble"]);
const HANGING = new Set(["lantern"]);
const TALL = new Set(["tree", "pine", "cherry", "palm", "house", "chalet", "hut", "barn", "stall", "pagoda", "dome", "tower", "antenna", "bridge", "camel", "boat"]);

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function dailySeed(date = new Date()) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return { key, seed: hashSeed("twinlight-daily-" + key), sceneIndex: hashSeed(key) % SCENES.length };
}

function pickWeighted(rng, pool) {
  const total = pool.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [kind, w] of pool) { roll -= w; if (roll <= 0) return kind; }
  return pool[pool.length - 1][0];
}

// Grow one dense scene: ~96-124 objects in three depth bands, each with a
// colour, a facing and a detail flag. Deterministic for a given seed.
export function growScene(scene, seed) {
  const rng = mulberry32(seed);
  const objects = [];
  const target = 90;
  let guard = 0;
  while (objects.length < target && guard++ < 4000) {
    const kind = pickWeighted(rng, scene.pool);
    const flying = FLYING.has(kind), swimming = SWIMMING.has(kind), hanging = HANGING.has(kind);
    const depth = rng(); // 0 far .. 1 near
    const x = 55 + rng() * (PANEL_W - 110);
    // koi swim in the garden pond (low), reef life fills the water column,
    // lanterns hang, birds fly, everything else stands on the ground band.
    const y = flying ? 64 + rng() * (PANEL_H * 0.36)
      : hanging ? 96 + rng() * (PANEL_H * 0.4)
      : swimming && scene.id !== "reef" ? PANEL_H * (0.7 + rng() * 0.22)
      : swimming ? PANEL_H * (0.16 + rng() * 0.66)
      : PANEL_H * ((TALL.has(kind) ? 0.52 : 0.56) + depth * 0.37);
    const s = (kind === "star" ? 20 : flying ? 34 : TALL.has(kind) ? 60 : 44) * (0.72 + depth * 0.55) * (0.85 + rng() * 0.35);
    if (objects.some((o) => Math.hypot(o.x - x, o.y - y) < 54)) continue;
    objects.push({
      id: objects.length, kind, x, y, s,
      c: Math.floor(rng() * scene.palette.length),
      flip: rng() < 0.5, detail: rng() < 0.5 ? 1 : 0, depth,
    });
  }
  return objects.sort((a, b) => a.y - b.y);
}

const MUTATIONS = ["color", "gone", "detail", "size", "move", "extra", "flip", "color", "gone", "detail"];

// Fairness guard: a 'detail' or 'flip' mutation is only allowed on kinds
// whose detail/flip is plainly visible at panel size (lit window, raised
// wing, curled tail...). Anything subtler becomes a colour swap, so no
// seed can hide a practically invisible difference.
const DETAIL_VISIBLE = new Set(["house", "chalet", "hut", "barn", "boat", "lamp", "lantern", "flag", "bird", "gull", "crow", "owl", "cat", "penguin", "snowman", "pumpkin", "pagoda", "dome", "tower", "antenna", "astronaut", "rover", "telescope", "sign", "umbrella", "carpet", "fence", "buoy", "star", "cactus", "frog", "butterfly", "mushroom", "flower", "sunflower", "tree", "cherry", "pine", "stall", "jar", "crate", "barrel", "fish", "koi", "turtle", "camel", "sled", "nest", "vine", "bush", "ice", "rock", "shell", "cart"]);
const FLIP_VISIBLE = new Set(["boat", "bird", "gull", "crow", "owl", "cat", "fish", "koi", "turtle", "camel", "flag", "sign", "astronaut", "rover", "cart", "sled", "telescope"]);

// Build a playable pair: left is the original, right carries `scene.diffs`
// mutations spread across the panel so no two hide in the same corner.
export function buildPair(scene, seed) {
  const rng = mulberry32(seed ^ 0x9e3779b9);
  const left = growScene(scene, seed);
  const right = left.map((o) => ({ ...o }));
  const diffs = [];
  const types = [...MUTATIONS].sort(() => rng() - 0.5);
  const candidates = left.filter((o) => o.s >= 24).sort(() => rng() - 0.5);
  let ti = 0;
  // Signature difference first: the scene's hand-authored story change.
  const sig = SIGNATURES[scene.id];
  if (sig) {
    const cand = candidates.find((o) => o.kind === sig.kind);
    if (cand) {
      const target = right.find((o) => o.id === cand.id);
      if (sig.type === "color") target.c = (target.c + 4) % scene.palette.length;
      else target.detail = target.detail ? 0 : 1;
      diffs.push({ id: 0, x: cand.x, y: cand.y, r: Math.max(46, cand.s * 1.15), kind: cand.kind, type: sig.type, label: sig.label, found: false });
      candidates.splice(candidates.indexOf(cand), 1);
    }
  }
  for (const cand of candidates) {
    if (diffs.length >= scene.diffs) break;
    if (diffs.some((d) => Math.hypot(d.x - cand.x, d.y - cand.y) < 190)) continue;
    let type = types[ti++ % types.length];
    // 'extra'/'move' shift the marker; if that would crowd another
    // difference, fall back to a colour swap on the candidate itself.
    if ((type === "extra" || type === "move") &&
        diffs.some((d) => Math.hypot(d.x - (cand.x + 90), d.y - cand.y) < 190)) type = "color";
    if (type === "detail" && !DETAIL_VISIBLE.has(cand.kind)) type = "color";
    if (type === "flip" && !FLIP_VISIBLE.has(cand.kind)) type = "color";
    const target = right.find((o) => o.id === cand.id);
    const diff = { id: diffs.length, x: cand.x, y: cand.y, r: Math.max(46, cand.s * 1.15), kind: cand.kind, type, found: false };
    if (type === "color") target.c = (target.c + 3 + Math.floor(rng() * 3)) % scene.palette.length;
    else if (type === "gone") right.splice(right.indexOf(target), 1);
    else if (type === "detail") target.detail = target.detail ? 0 : 1;
    else if (type === "size") target.s = cand.s * (rng() < 0.5 ? 0.58 : 1.5);
    else if (type === "flip") target.flip = !target.flip;
    else if (type === "move") { target.x += (rng() < 0.5 ? -1 : 1) * 74; target.y += (rng() < 0.5 ? -1 : 1) * 30; diff.x = (cand.x + target.x) / 2; diff.y = (cand.y + target.y) / 2; diff.r = 92; }
    else if (type === "extra") {
      const extra = { ...cand, id: 1000 + diffs.length, x: Math.min(PANEL_W - 70, cand.x + 120), y: Math.max(80, cand.y - 40), c: (cand.c + 4) % scene.palette.length };
      right.push(extra); right.sort((a, b) => a.y - b.y);
      diff.x = extra.x; diff.y = extra.y; diff.r = Math.max(46, extra.s * 1.15);
    }
    diffs.push(diff);
  }
  return { scene, seed, left, right, diffs };
}

// A click (panel pixels) finds the nearest unfound difference inside its
// radius, or null. Found differences never re-trigger.
export function hitTest(pair, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of pair.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

// Scoring: base 100, combo multiplier grows with an unbroken streak,
// a speed bonus rewards finds made quickly after the previous one.
export function findScore(combo, secondsSinceLastFind) {
  const speed = secondsSinceLastFind <= 4 ? 60 : secondsSinceLastFind <= 9 ? 30 : secondsSinceLastFind <= 16 ? 12 : 0;
  return Math.round((100 + speed) * (1 + Math.min(combo, 10) * 0.15));
}

export function starRating({ found, total, secondsLeft, secondsTotal, hintsUsed, misses }) {
  if (found < total) return 0;
  let stars = 1;
  if (secondsLeft >= secondsTotal * 0.22 && misses <= 4) stars = 2;
  if (secondsLeft >= secondsTotal * 0.42 && hintsUsed === 0 && misses <= 2) stars = 3;
  return stars;
}

export function rankFor(score, total) {
  const per = score / Math.max(1, total);
  if (per >= 210) return "S";
  if (per >= 165) return "A";
  if (per >= 125) return "B";
  if (per >= 90) return "C";
  return "D";
}

// Hint geometry: tier 1 quadrant, tier 2 ring radius, tier 3 exact point.
export function hintFor(diff, tier) {
  if (tier === 1) return { tier, x: diff.x < PANEL_W / 2 ? 0 : PANEL_W / 2, y: diff.y < PANEL_H / 2 ? 0 : PANEL_H / 2, w: PANEL_W / 2, h: PANEL_H / 2 };
  if (tier === 2) return { tier, x: diff.x, y: diff.y, r: 150 };
  return { tier: 3, x: diff.x, y: diff.y, r: 58 };
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
