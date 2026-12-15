// Twinlight Atlas — scene rendering: layered backdrop (sky, celestial body,
// stars, clouds, far silhouette, textured ground), the grown objects, found
// markers, hint overlays and miss ripples. Drawn fresh each frame so markers
// can pulse and the loupe can magnify a live region.

import { PANEL_W, PANEL_H, mulberry32 } from "./engine.js";
import { paintObject } from "./paint.js";

function backdrop(ctx, scene, seed) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, scene.sky[0]); grad.addColorStop(0.55, scene.sky[1]); grad.addColorStop(1, scene.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rng = mulberry32(seed ^ 0x51ab);
  // stars
  for (let i = 0; i < scene.stars; i++) {
    const x = rng() * PANEL_W, y = rng() * PANEL_H * 0.55, r = 1.1 + rng() * 2.4;
    ctx.globalAlpha = 0.45 + rng() * 0.55; ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // sun / moon / Earth
  const sun = scene.sun, sx = sun.x * PANEL_W, sy = sun.y * PANEL_H;
  const glow = ctx.createRadialGradient(sx, sy, sun.r * 0.4, sx, sy, sun.r * 3.4);
  glow.addColorStop(0, "rgba(255,240,200,0.55)"); glow.addColorStop(1, "rgba(255,240,200,0)");
  ctx.fillStyle = glow; ctx.fillRect(sx - sun.r * 3.4, sy - sun.r * 3.4, sun.r * 6.8, sun.r * 6.8);
  ctx.fillStyle = sun.c; ctx.beginPath(); ctx.arc(sx, sy, sun.r, 0, Math.PI * 2); ctx.fill();
  if (scene.id === "moon") { // Earthrise: continents + cloud swirls
    ctx.fillStyle = "#3f9268";
    for (const [dx, dy, r] of [[-0.35, -0.2, 0.34], [0.3, 0.25, 0.28], [0.05, -0.5, 0.2]]) {
      ctx.beginPath(); ctx.arc(sx + dx * sun.r, sy + dy * sun.r, r * sun.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(sx, sy, sun.r * 0.72, 0.4, 2.2); ctx.stroke();
  }
  if (scene.id === "arctic") { // aurora ribbons
    for (let band = 0; band < 3; band++) {
      ctx.beginPath();
      for (let x = 0; x <= PANEL_W; x += 28) {
        const y = 60 + band * 44 + Math.sin(x / 190 + band * 1.7) * 42;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ["rgba(107,241,120,0.5)", "rgba(53,167,255,0.4)", "rgba(155,93,229,0.35)"][band];
      ctx.lineWidth = 26 - band * 6; ctx.lineCap = "round"; ctx.stroke();
    }
  }
  // clouds
  ctx.fillStyle = scene.stars > 0 ? "rgba(230,235,255,0.5)" : "rgba(255,255,255,0.82)";
  for (let i = 0; i < scene.clouds; i++) {
    const cx = rng() * PANEL_W, cy = 42 + rng() * 160, cs = 34 + rng() * 44;
    for (const [dx, dy, r] of [[0, 0, 1], [-0.9, 0.18, 0.68], [0.9, 0.18, 0.72], [0.25, -0.35, 0.66]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx * cs, cy + dy * cs * 0.5, r * cs, r * cs * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // far silhouette
  ctx.fillStyle = scene.far;
  const horizon = PANEL_H * 0.46;
  ctx.beginPath(); ctx.moveTo(0, horizon + 90);
  if (scene.farKind === "peaks") {
    for (let x = 0; x <= PANEL_W; x += 90) { ctx.lineTo(x + 45, horizon - 120 - rng() * 90); ctx.lineTo(x + 90, horizon + 40); }
  } else if (scene.farKind === "mesas" || scene.farKind === "rooftops") {
    let x = 0;
    while (x < PANEL_W) { const w = 110 + rng() * 170, h = 70 + rng() * 130;
      ctx.lineTo(x, horizon + 60 - h); ctx.lineTo(x + w, horizon + 60 - h); ctx.lineTo(x + w, horizon + 60); x += w + 14; }
  } else if (scene.farKind === "canopy" || scene.farKind === "reefwall") {
    for (let x = 0; x <= PANEL_W; x += 46) ctx.arc(x, horizon + 30, 58 + rng() * 46, Math.PI, 0);
  } else { // hills, dunes, craters
    for (let x = 0; x <= PANEL_W; x += 70) ctx.lineTo(x, horizon + Math.sin(x / 150 + seed % 7) * 52 - rng() * 22);
  }
  ctx.lineTo(PANEL_W, PANEL_H); ctx.lineTo(0, PANEL_H); ctx.closePath(); ctx.fill();
  if (scene.farKind === "peaks") { // snow caps
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    const rng2 = mulberry32(seed ^ 0x51ab);
    for (let i = 0; i < scene.stars; i++) { rng2(); rng2(); rng2(); rng2(); }
    for (let i = 0; i < scene.clouds; i++) { rng2(); rng2(); rng2(); }
    for (let x = 0; x <= PANEL_W; x += 90) {
      const peakY = horizon - 120 - rng2() * 90; rng2();
      ctx.beginPath(); ctx.moveTo(x + 24, peakY + 42); ctx.lineTo(x + 45, peakY); ctx.lineTo(x + 66, peakY + 42);
      ctx.lineTo(x + 52, peakY + 30); ctx.lineTo(x + 45, peakY + 44); ctx.lineTo(x + 36, peakY + 30);
      ctx.closePath(); ctx.fill();
    }
  }
  // festoon strings + lit windows tie lantern scenes into one street
  if (scene.pool.some(([kind]) => kind === "lantern")) {
    const rng4 = mulberry32(seed ^ 0x3d9a);
    for (let row = 0; row < 3; row++) {
      const y0 = 84 + row * 108, sag = 54 + row * 14;
      ctx.beginPath(); ctx.moveTo(-20, y0);
      ctx.quadraticCurveTo(PANEL_W / 2, y0 + sag * 2, PANEL_W + 20, y0 - 26);
      ctx.strokeStyle = "rgba(20,18,36,0.65)"; ctx.lineWidth = 3.5; ctx.stroke();
      for (let i = 1; i < 14; i++) {
        const t = i / 14;
        const bx = -20 + t * (PANEL_W + 40);
        const by = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 26);
        ctx.fillStyle = scene.palette[Math.floor(rng4() * scene.palette.length)];
        ctx.beginPath(); ctx.ellipse(bx, by + 13, 7.5, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,236,180,0.35)";
        ctx.beginPath(); ctx.arc(bx, by + 13, 15, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = "rgba(255,233,168,0.9)";
    for (let i = 0; i < 46; i++) {
      const wx = rng4() * PANEL_W, wy = PANEL_H * 0.34 + rng4() * PANEL_H * 0.2;
      ctx.fillRect(wx, wy, 9, 12);
    }
  }
  // ground with a winding path / shore and speckle texture
  const ggrad = ctx.createLinearGradient(0, PANEL_H * 0.58, 0, PANEL_H);
  ggrad.addColorStop(0, scene.ground2); ggrad.addColorStop(1, scene.ground);
  ctx.fillStyle = ggrad; ctx.fillRect(0, PANEL_H * 0.6, PANEL_W, PANEL_H * 0.4);
  ctx.beginPath(); ctx.moveTo(PANEL_W * 0.42, PANEL_H);
  ctx.quadraticCurveTo(PANEL_W * 0.52, PANEL_H * 0.78, PANEL_W * 0.47, PANEL_H * 0.6);
  ctx.lineTo(PANEL_W * 0.58, PANEL_H * 0.6);
  ctx.quadraticCurveTo(PANEL_W * 0.62, PANEL_H * 0.8, PANEL_W * 0.66, PANEL_H);
  ctx.closePath(); ctx.fillStyle = "rgba(255,244,214,0.35)"; ctx.fill();
  const rng3 = mulberry32(seed ^ 0x77c3);
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.12 + rng3() * 0.22;
    ctx.fillStyle = rng3() < 0.5 ? "#ffffff" : "#1c2438";
    ctx.beginPath(); ctx.ellipse(rng3() * PANEL_W, PANEL_H * 0.6 + rng3() * PANEL_H * 0.4, 3 + rng3() * 9, 1.6 + rng3() * 3, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (scene.id === "garden") { // koi pond across the foreground
    ctx.fillStyle = "#7fc8bc";
    ctx.beginPath(); ctx.ellipse(PANEL_W * 0.5, PANEL_H * 0.94, PANEL_W * 0.52, PANEL_H * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4;
    for (const rx of [0.24, 0.5, 0.76]) {
      ctx.beginPath(); ctx.ellipse(PANEL_W * rx, PANEL_H * 0.92, 90, 15, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (scene.id === "reef") { // light rays through water
    ctx.fillStyle = "rgba(255,255,230,0.13)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); const x = 120 + i * 230;
      ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 190, PANEL_H); ctx.lineTo(x + 60, PANEL_H);
      ctx.closePath(); ctx.fill();
    }
  }
}

// Draw one panel: backdrop, objects, then gameplay overlays for that side.
export function drawPanel(ctx, pair, side, view) {
  const { scene, seed } = pair;
  backdrop(ctx, scene, seed);
  const objects = side === "left" ? pair.left : pair.right;
  for (const o of objects) {
    // soft contact shadow grounds every object
    ctx.fillStyle = "rgba(20,18,36,0.18)";
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.s * 0.82, o.s * 0.62, o.s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    paintObject(ctx, o, scene.palette);
  }
  const t = view.time;
  if (view.hint) drawHint(ctx, view.hint, t);
  for (const d of pair.diffs) {
    if (!d.found) continue;
    const pulse = 1 + Math.sin(t * 3.2 + d.id) * 0.045;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#22e07a"; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 0.82 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.4; ctx.stroke();
    // numbered badge so the count reads at a glance, even shrunk
    ctx.fillStyle = "#0d7a43"; ctx.beginPath(); ctx.arc(d.x + d.r * 0.62, d.y - d.r * 0.62, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 22px system-ui, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(d.id + 1), d.x + d.r * 0.62, d.y - d.r * 0.6);
  }
  for (const ripple of view.ripples) {
    if (ripple.side !== side) continue;
    const age = (t - ripple.at) / 0.7;
    if (age < 0 || age > 1) continue;
    ctx.beginPath(); ctx.arc(ripple.x, ripple.y, 14 + age * 52, 0, Math.PI * 2);
    ctx.strokeStyle = ripple.good ? `rgba(34,224,122,${1 - age})` : `rgba(255,77,94,${1 - age})`;
    ctx.lineWidth = 5; ctx.stroke();
    if (!ripple.good) {
      ctx.strokeStyle = `rgba(255,77,94,${1 - age})`; ctx.lineWidth = 6; ctx.lineCap = "round";
      const r = 16;
      ctx.beginPath();
      ctx.moveTo(ripple.x - r, ripple.y - r); ctx.lineTo(ripple.x + r, ripple.y + r);
      ctx.moveTo(ripple.x + r, ripple.y - r); ctx.lineTo(ripple.x - r, ripple.y + r);
      ctx.stroke();
    }
  }
  if (view.crosshair && view.crosshair.side === side) {
    const { x, y } = view.crosshair;
    ctx.strokeStyle = "rgba(255,255,255,0.95)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 44, y); ctx.lineTo(x - 18, y); ctx.moveTo(x + 18, y); ctx.lineTo(x + 44, y);
    ctx.moveTo(x, y - 44); ctx.lineTo(x, y - 18); ctx.moveTo(x, y + 18); ctx.lineTo(x, y + 44);
    ctx.stroke();
  }
}

function drawHint(ctx, hint, t) {
  if (hint.tier === 1) {
    ctx.fillStyle = `rgba(255,209,102,${0.16 + Math.sin(t * 4) * 0.06})`;
    ctx.fillRect(hint.x, hint.y, hint.w, hint.h);
    ctx.strokeStyle = "rgba(255,209,102,0.85)"; ctx.lineWidth = 5; ctx.setLineDash([18, 12]);
    ctx.strokeRect(hint.x + 6, hint.y + 6, hint.w - 12, hint.h - 12); ctx.setLineDash([]);
  } else if (hint.tier === 2) {
    const r = hint.r * (1 + Math.sin(t * 3) * 0.07);
    ctx.beginPath(); ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 6; ctx.setLineDash([22, 14]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(hint.x, hint.y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,209,102,0.12)"; ctx.fill();
  } else {
    for (let i = 0; i < 8; i++) {
      const a = t * 2.4 + i * Math.PI / 4, rr = hint.r * (0.75 + Math.sin(t * 5 + i) * 0.2);
      const x = hint.x + Math.cos(a) * rr, y = hint.y + Math.sin(a) * rr;
      ctx.fillStyle = "#ffe74c";
      ctx.beginPath();
      ctx.moveTo(x, y - 13); ctx.lineTo(x + 4, y - 4); ctx.lineTo(x + 13, y); ctx.lineTo(x + 4, y + 4);
      ctx.lineTo(x, y + 13); ctx.lineTo(x - 4, y + 4); ctx.lineTo(x - 13, y); ctx.lineTo(x - 4, y - 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(hint.x, hint.y, hint.r * 0.8, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,231,76,0.9)"; ctx.lineWidth = 4; ctx.stroke();
  }
}
