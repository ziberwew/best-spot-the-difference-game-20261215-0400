// Twinlight Atlas — UI wiring: modes (Campaign / Daily Seed / Blitz 60 / Zen),
// clicking either panel, 3-tier hints, 2.2x loupe, keyboard ring, atlas
// gallery with stars + achievements, and staged screenshot states (?shot=).

import { SCENES, MODES, HINT_TIERS, ACHIEVEMENTS, TOTAL_DIFFERENCES } from "./data.js";
import { PANEL_W, PANEL_H, buildPair, hitTest, findScore, starRating, rankFor, hintFor, formatClock, dailySeed, hashSeed } from "./engine.js";
import { drawPanel } from "./render.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const leftCanvas = $("panel-left"), rightCanvas = $("panel-right"), loupe = $("loupe");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const store = {
  load() { try { return JSON.parse(localStorage.getItem("twinlight-atlas") || "{}"); } catch { return {}; } },
  save(v) { try { localStorage.setItem("twinlight-atlas", JSON.stringify(v)); } catch { /* private mode */ } },
};
const progress = Object.assign({ stars: {}, best: {}, achievements: [], dailyCleared: "" }, store.load());

const state = {
  mode: "campaign", sceneIndex: 4, pair: null, seed: 20261215,
  score: 0, combo: 0, bestStreak: 0, misses: 0, clicks: 0,
  timeLeft: 210, timeTotal: 210, running: true, paused: false, finished: false,
  hintTier: 0, hint: null, hintTarget: null, hintsUsed: 0,
  loupeOn: false, ripples: [], lastFindAt: 0, startedAt: 0,
  crosshair: null, blitzChain: 0, message: "",
};

function scene() { return SCENES[state.sceneIndex]; }
function foundCount() { return state.pair.diffs.filter((d) => d.found).length; }

function startScene(index, seed, keepScore = false) {
  state.sceneIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state.seed = seed ?? Math.floor(Math.random() * 1e9);
  state.pair = buildPair(scene(), state.seed);
  if (!keepScore) { state.score = 0; state.blitzChain = 0; }
  state.combo = 0; state.bestStreak = 0; state.misses = 0; state.clicks = 0;
  state.hintTier = 0; state.hint = null; state.hintTarget = null; state.hintsUsed = 0;
  state.ripples = []; state.finished = false; state.paused = false; state.running = true;
  state.timeTotal = state.mode === "blitz" ? 60 : scene().seconds;
  state.timeLeft = state.mode === "zen" ? Infinity : state.timeTotal;
  state.startedAt = performance.now() / 1000;
  state.lastFindAt = state.startedAt;
  hideOverlay();
  setMessage(`${scene().name}: ${scene().diffs} quiet changes hide between the twins. Click one — on either picture.`);
  syncHud();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
  if (mode === "daily") {
    const daily = dailySeed();
    startScene(daily.sceneIndex, daily.seed);
    setMessage(`Daily Seed ${daily.key}: today's ${scene().name} is the same pair for every player.`);
  } else if (mode === "blitz") {
    startScene(state.sceneIndex);
    setMessage("Blitz 60: clear pairs against one 60-second clock. Each clear banks +12 seconds.");
  } else if (mode === "zen") {
    startScene(state.sceneIndex);
    setMessage("Zen: no clock, no penalties. Just looking, for as long as it takes.");
  } else startScene(state.sceneIndex);
}

function setMessage(text, kind = "") {
  state.message = text;
  const el = $("message"); el.textContent = text; el.className = kind;
}

function syncHud() {
  const found = foundCount(), total = state.pair.diffs.length, remain = total - found;
  $("scene-line").textContent = `${scene().name} · ${scene().place} · Scene ${state.sceneIndex + 1} of 12 · ${scene().tier}`;
  $("found-count").textContent = `${found} / ${total} found`;
  $("remain-count").textContent = remain === 0 ? "pair complete!" : `${remain} difference${remain === 1 ? "" : "s"} to go`;
  $("twin-note").textContent = `${total} changes hide in this pair · ${scene().seconds}s par`;
  $("pips").innerHTML = state.pair.diffs.map((d) =>
    `<span class="pip${d.found ? " done" : ""}">${d.found ? d.id + 1 : ""}</span>`).join("");
  $("score").textContent = state.score.toLocaleString("en-US");
  const comboEl = $("combo");
  comboEl.textContent = "x" + (1 + Math.min(state.combo, 10) * 0.15).toFixed(2).replace(/0$/, "");
  comboEl.classList.toggle("hot", state.combo >= 3);
  const clock = $("clock");
  clock.textContent = state.mode === "zen" ? "∞" : formatClock(state.timeLeft);
  clock.classList.toggle("low", state.timeLeft <= 60 && state.mode !== "zen");
  const fill = $("timerfill");
  fill.style.width = state.mode === "zen" ? "100%" : `${Math.max(0, state.timeLeft / state.timeTotal * 100)}%`;
  fill.classList.toggle("low", state.timeLeft <= 60 && state.mode !== "zen");
  const nextHint = HINT_TIERS[Math.min(state.hintTier, 2)];
  $("hint-btn").innerHTML = state.hintTier >= 3
    ? "Hint · exact shown <kbd>H</kbd>"
    : `Hint · ${nextHint.name.toLowerCase()} −${nextHint.cost} <kbd>H</kbd>`;
}

function earn(id) {
  if (!progress.achievements.includes(id)) { progress.achievements.push(id); store.save(progress); }
}

function markAt(side, x, y) {
  if (state.finished || state.paused) return;
  state.clicks++;
  const now = performance.now() / 1000;
  const diff = hitTest(state.pair, x, y);
  if (diff) {
    diff.found = true;
    const gained = findScore(state.combo, now - state.lastFindAt);
    state.score += gained;
    state.combo++; state.bestStreak = Math.max(state.bestStreak, state.combo);
    state.lastFindAt = now;
    state.ripples.push({ side, x: diff.x, y: diff.y, at: now, good: true });
    if (state.hintTarget === diff.id) { state.hint = null; state.hintTier = 0; state.hintTarget = null; }
    sfx.find(state.combo);
    earn("first"); if (state.combo >= 5) earn("combo5");
    const remain = state.pair.diffs.length - foundCount();
    const what = diff.label ?? `the ${diff.kind} ${diff.type === "gone" ? "vanished" : diff.type === "extra" ? "appeared" : "changed"}`;
    setMessage(remain > 0
      ? `Found #${diff.id + 1} — ${what}! +${gained} · ${remain} to go.`
      : `Last one found — ${what}! +${gained}.`, "good");
    if (remain === 0) completeScene();
  } else {
    state.misses++; state.combo = 0;
    state.ripples.push({ side, x, y, at: now, good: false });
    const canvas = side === "left" ? leftCanvas : rightCanvas;
    canvas.classList.remove("shake"); void canvas.offsetWidth; canvas.classList.add("shake");
    sfx.miss();
    if (state.mode !== "zen") {
      state.timeLeft = Math.max(0, state.timeLeft - 5);
      setMessage("Nothing changed there — combo reset, −5 seconds. Compare shape, colour, then detail.", "bad");
      if (state.timeLeft <= 0) timeoutScene();
    } else setMessage("Nothing changed there. In Zen, that costs nothing but a breath.", "bad");
  }
  syncHud();
}

function useHint() {
  if (state.finished || state.paused) return;
  const remaining = state.pair.diffs.filter((d) => !d.found);
  if (!remaining.length) return;
  if (state.hintTier >= 3) { setMessage("The exact sparkle is already showing — follow it home.", ""); return; }
  let target = remaining.find((d) => d.id === state.hintTarget);
  if (!target) { target = remaining[0]; state.hintTarget = target.id; state.hintTier = 0; }
  state.hintTier++;
  const tier = HINT_TIERS[state.hintTier - 1];
  state.hint = hintFor(target, state.hintTier);
  state.hintsUsed++;
  state.score = Math.max(0, state.score - tier.cost);
  state.combo = 0;
  sfx.hint();
  setMessage(`Hint tier ${tier.tier} — ${tier.name}: ${tier.blurb} (−${tier.cost} pts, combo reset).`);
  syncHud();
}

function completeScene() {
  state.finished = true; state.running = false;
  sfx.complete();
  const total = state.pair.diffs.length;
  const timeBonus = state.mode === "zen" ? 0 : Math.round(state.timeLeft) * 4;
  state.score += timeBonus;
  const stars = starRating({
    found: total, total, secondsLeft: state.mode === "zen" ? state.timeTotal : state.timeLeft,
    secondsTotal: state.timeTotal, hintsUsed: state.hintsUsed, misses: state.misses,
  });
  const id = scene().id;
  progress.stars[id] = Math.max(progress.stars[id] || 0, stars);
  progress.best[id] = Math.max(progress.best[id] || 0, state.score);
  if (state.hintsUsed === 0) earn("nohint");
  if (state.timeLeft >= 60 && state.mode !== "zen") earn("swift");
  const cleared = Object.keys(progress.stars).length;
  if (cleared >= 6) earn("half");
  if (cleared >= 12) earn("atlas");
  if (state.mode === "daily") { progress.dailyCleared = dailySeed().key; earn("daily"); }
  store.save(progress);
  if (state.mode === "blitz") {
    state.blitzChain++;
    if (state.blitzChain >= 3) earn("blitz3");
    state.timeLeft += 12;
    setMessage(`Pair cleared! +12 seconds banked — chain ${state.blitzChain}. Next pair…`, "good");
    syncHud();
    setTimeout(() => { if (state.mode === "blitz") { const keep = state.score, chain = state.blitzChain, left = state.timeLeft;
      startScene(state.sceneIndex + 1, undefined, true); state.score = keep; state.blitzChain = chain;
      state.timeLeft = left; state.timeTotal = Math.max(state.timeTotal, left); syncHud(); } }, 1400);
    return;
  }
  showResult(true, stars, timeBonus);
  syncHud();
}

function timeoutScene() {
  if (state.finished) return;
  state.finished = true; state.running = false;
  sfx.timeout();
  showResult(false, 0, 0);
  syncHud();
}

function showResult(won, stars, timeBonus) {
  const total = state.pair.diffs.length, found = foundCount();
  const accuracy = state.clicks ? Math.round(found / state.clicks * 100) : 100;
  const rank = rankFor(state.score, total);
  $("overlay-card").innerHTML = `
    <h2>${won ? `${scene().name} — pair complete!` : "Time's up"}</h2>
    <p class="sub">${won ? `All ${total} differences ringed on both pictures.` : `${total - found} difference${total - found === 1 ? "" : "s"} stayed hidden in ${scene().name}.`}</p>
    ${won ? `<div class="rank-badge">${rank}</div>
    <div class="stars">${"★".repeat(stars)}<span class="off">${"★".repeat(3 - stars)}</span></div>` : ""}
    <div class="result-grid">
      <div class="stat"><label>Found</label><strong>${found} / ${total}</strong></div>
      <div class="stat"><label>Score</label><strong>${state.score.toLocaleString("en-US")}</strong></div>
      <div class="stat"><label>Time bonus</label><strong>+${timeBonus}</strong></div>
      <div class="stat"><label>Accuracy</label><strong>${accuracy}%</strong></div>
      <div class="stat"><label>Best streak</label><strong>${state.bestStreak}</strong></div>
      <div class="stat"><label>Hints used</label><strong>${state.hintsUsed}</strong></div>
    </div>
    <p class="sub">Atlas progress: ${Object.keys(progress.stars).length} of 12 scenes cleared · ${Object.values(progress.stars).reduce((a, b) => a + b, 0)} of 36 stars · ${TOTAL_DIFFERENCES} differences in the full atlas</p>
    <div class="overlay-actions">
      ${won ? `<button class="btn primary" id="ov-next">Next scene ▶</button>` : `<button class="btn primary" id="ov-retry">Retry this pair</button>
      <button class="btn" id="ov-reveal">Reveal the rest</button>`}
      <button class="btn" id="ov-gallery">Atlas gallery</button>
      <button class="btn" id="ov-close">Keep looking</button>
    </div>`;
  $("overlay").hidden = false;
  const next = $("ov-next"); if (next) next.onclick = () => startScene(state.sceneIndex + 1);
  const retry = $("ov-retry"); if (retry) retry.onclick = () => startScene(state.sceneIndex, state.seed);
  const reveal = $("ov-reveal");
  if (reveal) reveal.onclick = () => { state.pair.diffs.forEach((d) => { d.found = true; }); hideOverlay(); syncHud();
    setMessage("Revealed: every ring marks a change that was hiding in plain sight."); };
  $("ov-gallery").onclick = showGallery;
  $("ov-close").onclick = hideOverlay;
}

function showGallery() {
  const cleared = Object.keys(progress.stars).length;
  const starTotal = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  $("overlay-card").innerHTML = `
    <h2>Atlas gallery</h2>
    <p class="sub">12 twin scenes · ${TOTAL_DIFFERENCES} differences · ${cleared}/12 cleared · ${starTotal}/36 stars · click a scene to play it</p>
    <div class="gallery-grid">
      ${SCENES.map((s, i) => `
        <article class="scene-card" data-index="${i}" tabindex="0" role="button" aria-label="Play ${s.name}">
          <div class="swatch" style="background:linear-gradient(160deg, ${s.sky[0]}, ${s.sky[1]} 55%, ${s.ground2})">
            <span>${s.diffs} diffs · ${s.seconds}s</span></div>
          <div class="meta"><h3>${i + 1}. ${s.name}</h3><p>${s.place} · ${s.tier}</p>
          <div class="card-stars">${"★".repeat(progress.stars[s.id] || 0)}<span class="off">${"★".repeat(3 - (progress.stars[s.id] || 0))}</span>
          ${progress.best[s.id] ? ` <span style="color:var(--muted);font-size:12.5px;letter-spacing:0">best ${progress.best[s.id].toLocaleString("en-US")}</span>` : ""}</div></div>
        </article>`).join("")}
    </div>
    <div class="achievements">
      ${ACHIEVEMENTS.map((a) => `<span class="achievement${progress.achievements.includes(a.id) ? " earned" : ""}" title="${a.blurb}">${progress.achievements.includes(a.id) ? "◆" : "◇"} ${a.name}</span>`).join("")}
    </div>
    <div class="overlay-actions"><button class="btn primary" id="ov-close">Back to the pair</button></div>`;
  $("overlay").hidden = false;
  document.querySelectorAll(".scene-card").forEach((card) => {
    const go = () => { state.mode = "campaign"; syncModeButtons(); startScene(Number(card.dataset.index)); };
    card.onclick = go;
    card.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
  });
  $("ov-close").onclick = hideOverlay;
}

function hideOverlay() { $("overlay").hidden = true; }
function syncModeButtons() {
  document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === state.mode));
}

// ---- input: mouse on either panel, loupe, keyboard ring ----
function panelPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * PANEL_W,
    y: (event.clientY - rect.top) / rect.height * PANEL_H,
    clientX: event.clientX, clientY: event.clientY,
  };
}
for (const [canvas, side] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("click", (e) => { const p = panelPoint(canvas, e); markAt(side, p.x, p.y); });
  canvas.addEventListener("mousemove", (e) => {
    if (!state.loupeOn) return;
    const p = panelPoint(canvas, e);
    drawLoupe(canvas, p);
  });
  canvas.addEventListener("mouseleave", () => { loupe.hidden = true; });
}
function drawLoupe(canvas, p) {
  const stage = $("stage").getBoundingClientRect();
  loupe.hidden = false;
  loupe.style.left = `${p.clientX - stage.left - 120}px`;
  loupe.style.top = `${p.clientY - stage.top - 120}px`;
  const ctx = loupe.getContext("2d");
  const src = 240 / 2.2 * (PANEL_W / canvas.getBoundingClientRect().width);
  ctx.clearRect(0, 0, 240, 240);
  ctx.drawImage(canvas, p.x - src / 2, p.y - src / 2, src, src, 0, 0, 240, 240);
  ctx.strokeStyle = "rgba(255,209,102,0.9)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(120, 96); ctx.lineTo(120, 144); ctx.moveTo(96, 120); ctx.lineTo(144, 120); ctx.stroke();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { hideOverlay(); return; }
  if (!$("overlay").hidden) return;
  const step = e.shiftKey ? 64 : 26;
  if (!state.crosshair) state.crosshair = { side: "right", x: PANEL_W / 2, y: PANEL_H / 2 };
  const ch = state.crosshair;
  switch (e.key) {
    case "ArrowLeft": ch.x = Math.max(20, ch.x - step); e.preventDefault(); break;
    case "ArrowRight": ch.x = Math.min(PANEL_W - 20, ch.x + step); e.preventDefault(); break;
    case "ArrowUp": ch.y = Math.max(20, ch.y - step); e.preventDefault(); break;
    case "ArrowDown": ch.y = Math.min(PANEL_H - 20, ch.y + step); e.preventDefault(); break;
    case "Tab": ch.side = ch.side === "left" ? "right" : "left"; e.preventDefault(); break;
    case "Enter": case " ": markAt(ch.side, ch.x, ch.y); e.preventDefault(); break;
    case "h": case "H": useHint(); break;
    case "l": case "L": toggleLoupe(); break;
    case "g": case "G": showGallery(); break;
    case "n": case "N": startScene(state.sceneIndex + 1); break;
    case "p": case "P": togglePause(); break;
  }
});

function toggleLoupe() {
  state.loupeOn = !state.loupeOn;
  $("loupe-btn").setAttribute("aria-pressed", String(state.loupeOn));
  if (!state.loupeOn) loupe.hidden = true;
  setMessage(state.loupeOn ? "Loupe on: hover either picture to magnify it 2.2x." : "Loupe off.");
}
function togglePause() {
  if (state.finished) return;
  state.paused = !state.paused;
  $("pause-btn").innerHTML = state.paused ? "Resume <kbd>P</kbd>" : "Pause <kbd>P</kbd>";
  setMessage(state.paused ? "Paused. The twins wait, patiently identical." : "Resumed — eyes back on the pair.");
}

// ---- controls ----
$("modes").innerHTML = MODES.map((m) =>
  `<button class="mode-btn${m.id === "campaign" ? " active" : ""}" data-mode="${m.id}" title="${m.blurb}">${m.name}</button>`).join("");
document.querySelectorAll(".mode-btn").forEach((b) => { b.onclick = () => { sfx.click(); setMode(b.dataset.mode); }; });
$("hint-btn").onclick = useHint;
$("loupe-btn").onclick = toggleLoupe;
$("gallery-btn").onclick = showGallery;
$("pause-btn").onclick = togglePause;
$("mute-btn").onclick = () => { const m = sfx.toggleMute(); $("mute-btn").textContent = m ? "Sound off" : "Sound on"; $("mute-btn").setAttribute("aria-pressed", String(m)); };
$("prev-btn").onclick = () => startScene(state.sceneIndex - 1);
$("next-btn").onclick = () => startScene(state.sceneIndex + 1);
$("restart-btn").onclick = () => startScene(state.sceneIndex);

// ---- frame loop: timer + redraw (markers pulse, ripples fade) ----
let lastTick = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastTick) / 1000);
  lastTick = nowMs;
  if (state.running && !state.paused && !state.finished && state.mode !== "zen" && !shot) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; timeoutScene(); }
    syncHud();
  }
  const view = { time: nowMs / 1000, hint: state.hint, ripples: state.ripples, crosshair: state.crosshair };
  drawPanel(leftCanvas.getContext("2d"), state.pair, "left", view);
  drawPanel(rightCanvas.getContext("2d"), state.pair, "right", view);
  requestAnimationFrame(frame);
}

// ---- boot + staged screenshot states (real game state, deterministic) ----
function stageShot() {
  const seed = Number(params.get("seed") || 20261215);
  if (shot === "cover") {
    startScene(4, seed);
    [...state.pair.diffs].sort((a, b) => a.x - b.x).filter((_, i) => i % 2 === 0).forEach((d) => { d.found = true; });
    state.score = 1240; state.combo = 4; state.bestStreak = 4; state.clicks = 5;
    state.timeLeft = 47; state.timeTotal = 210;
    setMessage("Found it — that lantern changed colour! +265 · 4 to go · 47 seconds left — combo x1.60, keep hunting!", "good");
  } else if (shot === "hint") {
    startScene(3, seed);
    state.pair.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    state.score = 860; state.combo = 0; state.bestStreak = 3; state.clicks = 4;
    state.timeLeft = 132; state.timeTotal = 225;
    state.hintTier = 2; state.hintsUsed = 2;
    const target = state.pair.diffs.filter((d) => !d.found)
      .sort((a, b) => Math.hypot(a.x - PANEL_W / 2, a.y - PANEL_H / 2) - Math.hypot(b.x - PANEL_W / 2, b.y - PANEL_H / 2))[0];
    state.hintTarget = target.id; state.hint = hintFor(target, 2);
    state.loupeOn = true; $("loupe-btn").setAttribute("aria-pressed", "true");
    setMessage("Hint tier 2 — search ring: the change hides inside the dashed ring (−90 pts). Loupe 2.2x on.");
    setTimeout(() => {
      const rect = rightCanvas.getBoundingClientRect();
      drawLoupe(rightCanvas, {
        x: target.x, y: target.y,
        clientX: rect.left + target.x / PANEL_W * rect.width,
        clientY: rect.top + target.y / PANEL_H * rect.height,
      });
    }, 450);
  } else if (shot === "gallery") {
    startScene(4, seed);
    progress.stars = { harbor: 3, alpine: 3, bazaar: 2, reef: 3, market: 2, forest: 2, farm: 1, garden: 2 };
    progress.best = { harbor: 1480, alpine: 1395, bazaar: 1210, reef: 1620, market: 1715, forest: 1580, farm: 1040, garden: 1690 };
    progress.achievements = ["first", "combo5", "nohint", "swift", "half", "daily"];
    showGallery();
  } else if (shot === "moon") {
    startScene(11, seed);
    [...state.pair.diffs].sort((a, b) => a.x - b.x).filter((_, i) => i % 5 !== 4).slice(0, 6)
      .forEach((d) => { d.found = true; });
    state.score = 1740; state.combo = 6; state.bestStreak = 6; state.clicks = 7;
    state.timeLeft = 58; state.timeTotal = 165;
    setMessage("Found — the astronaut raised an arm and lit the visor! +310 · 4 to go · Master tier, 58 seconds left.", "good");
  } else if (shot === "complete") {
    startScene(10, seed);
    state.pair.diffs.forEach((d) => { d.found = true; });
    state.score = 2315; state.combo = 9; state.bestStreak = 9; state.clicks = 11;
    state.timeLeft = 74; state.timeTotal = 180; state.finished = true; state.running = false;
    progress.stars = { harbor: 3, alpine: 3, bazaar: 2, reef: 3, market: 2, forest: 2, farm: 1, garden: 2, observatory: 3 };
    progress.achievements = ["first", "combo5", "nohint", "swift", "half", "daily"];
    setMessage("Observatory Hill complete — S rank, 3 stars, 74 seconds to spare.", "good");
    showResult(true, 3, 296);
  }
  syncHud();
}

if (shot) stageShot();
else startScene(4, hashSeed("twinlight-boot"));
requestAnimationFrame(frame);
