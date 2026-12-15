// Twinlight Atlas — object painters. Every scene object is drawn from code
// (no images, no network): a small vector illustration with outline, shading
// and one detail (a lit window, a stripe, an eye) that a difference can flip.
// paintObject(ctx, obj, palette) draws at obj.x/obj.y in panel pixels.

const INK = "rgba(24,20,38,0.55)";

function circ(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ell(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 3) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.stroke();
}
function shade(hex, f) { // darken/lighten a #rrggbb colour by factor f
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}

export function paintObject(ctx, o, palette) {
  const c = palette[o.c % palette.length];
  const dark = shade(c, 0.62), light = shade(c, 1.28);
  const s = o.s, x = o.x, y = o.y, d = o.detail; // d: 0/1 detail variant
  ctx.save();
  ctx.translate(x, y);
  if (o.flip) ctx.scale(-1, 1);
  ctx.lineJoin = "round";
  switch (o.kind) {
    case "house": case "chalet": case "hut": case "barn": {
      rr(ctx, -s * .62, -s * .1, s * 1.24, s * .85, 4, c);
      tri(ctx, -s * .78, -s * .08, 0, -s * .78, s * .78, -s * .08, dark);
      if (o.kind === "chalet") tri(ctx, -s * .5, -s * .42, 0, -s * .82, s * .5, -s * .42, "#ffffff");
      rr(ctx, -s * .16, s * .28, s * .32, s * .47, 3, dark);                    // door
      rr(ctx, -s * .5, s * .08, s * .26, s * .26, 2, d ? "#ffe9a8" : "#33506e"); // window lit?
      rr(ctx, s * .24, s * .08, s * .26, s * .26, 2, d ? "#33506e" : "#ffe9a8");
      line(ctx, -s * .62, s * .75, s * .62, s * .75, INK, 3);
      if (o.kind === "barn") { line(ctx, -s * .16, s * .28, s * .16, s * .75, "#f4f1de", 4); line(ctx, s * .16, s * .28, -s * .16, s * .75, "#f4f1de", 4); }
      break; }
    case "tree": case "cherry": case "pine": case "palm": {
      rr(ctx, -s * .09, s * .1, s * .18, s * .65, 4, "#6b4a2f");
      if (o.kind === "pine") {
        for (let i = 0; i < 3; i++) tri(ctx, -s * (.62 - i * .16), s * (.25 - i * .34), 0, -s * (.55 + i * .3), s * (.62 - i * .16), s * (.25 - i * .34), i % 2 ? c : dark);
        if (d) circ(ctx, s * .2, -s * .5, s * .09, "#ffd166");
      } else if (o.kind === "palm") {
        for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.08 + i * 0.17);
          ctx.beginPath(); ctx.moveTo(0, -s * .55);
          ctx.quadraticCurveTo(Math.cos(a) * s * .7, -s * .55 + Math.sin(a) * s * .7 - s * .25, Math.cos(a) * s * 1.0, -s * .55 + Math.sin(a) * s * .55 + s * .3);
          ctx.strokeStyle = i % 2 ? c : dark; ctx.lineWidth = s * .13; ctx.lineCap = "round"; ctx.stroke(); }
        circ(ctx, -s * .12, -s * .42, s * .11, "#8a5a33"); circ(ctx, s * .12, -s * .42, s * .11, "#8a5a33");
      } else {
        circ(ctx, 0, -s * .45, s * .58, c); circ(ctx, -s * .45, -s * .15, s * .4, dark);
        circ(ctx, s * .45, -s * .15, s * .4, light); circ(ctx, 0, -s * .75, s * .38, light);
        const dots = d ? 7 : 3;
        for (let i = 0; i < dots; i++) circ(ctx, Math.sin(i * 2.4) * s * .45, -s * .45 + Math.cos(i * 1.9) * s * .35, s * .07, o.kind === "cherry" ? "#fff0f3" : "#ffd166");
      }
      break; }
    case "boat": {
      ctx.beginPath(); ctx.moveTo(-s * .8, s * .25); ctx.lineTo(s * .8, s * .25); ctx.lineTo(s * .5, s * .68); ctx.lineTo(-s * .5, s * .68); ctx.closePath();
      ctx.fillStyle = c; ctx.fill(); rr(ctx, -s * .8, s * .12, s * 1.6, s * .16, 3, dark);
      line(ctx, 0, s * .12, 0, -s * .95, "#5d4037", 5);
      tri(ctx, s * .06, -s * .92, s * .06, s * .05, s * .68, s * .05, d ? "#f4f1de" : light);
      tri(ctx, -s * .06, -s * .8, -s * .06, s * .05, -s * .5, s * .05, d ? light : "#f4f1de");
      circ(ctx, s * .45, -s * .95, s * .1, "#ffd166");
      break; }
    case "lamp": case "lantern": {
      if (o.kind === "lamp") { line(ctx, 0, s * .8, 0, -s * .6, "#2f3542", 6);
        ctx.beginPath(); ctx.moveTo(0, -s * .6); ctx.quadraticCurveTo(s * .4, -s * .75, s * .42, -s * .45); ctx.strokeStyle = "#2f3542"; ctx.lineWidth = 5; ctx.stroke();
        circ(ctx, s * .42, -s * .32, s * .3, "rgba(255,220,130,0.35)"); circ(ctx, s * .42, -s * .32, s * .16, d ? "#ffe9a8" : "#8d99ae");
      } else { line(ctx, 0, -s * .95, 0, -s * .55, INK, 3);
        ell(ctx, 0, 0, s * .42, s * .58, c); ell(ctx, 0, 0, s * .2, s * .58, light);
        rr(ctx, -s * .2, -s * .68, s * .4, s * .14, 2, dark); rr(ctx, -s * .2, s * .54, s * .4, s * .14, 2, dark);
        if (d) { line(ctx, 0, s * .68, 0, s * .95, "#ffd166", 4); circ(ctx, 0, s * .98, s * .07, "#ffd166"); }
        circ(ctx, 0, 0, s * .34, "rgba(255,230,160,0.28)"); }
      break; }
    case "stall": {
      rr(ctx, -s * .75, s * .05, s * 1.5, s * .7, 4, shade(c, 0.85));
      for (let i = 0; i < 5; i++) tri(ctx, -s * .9 + i * s * .36, -s * .35, -s * .72 + i * s * .36, -s * .8, -s * .54 + i * s * .36, -s * .35, i % 2 ? "#f4f1de" : c);
      line(ctx, -s * .8, s * .75, -s * .8, -s * .35, "#5d4037", 5); line(ctx, s * .8, s * .75, s * .8, -s * .35, "#5d4037", 5);
      for (let i = 0; i < 4; i++) { circ(ctx, -s * .5 + i * s * .33, s * .32, s * .13, palette[(o.c + i + (d ? 2 : 0)) % palette.length]); }
      rr(ctx, -s * .75, s * .5, s * 1.5, s * .12, 2, dark);
      break; }
    case "flag": {
      line(ctx, 0, s * .85, 0, -s * .9, "#e8e3d5", 5);
      ctx.beginPath(); ctx.moveTo(0, -s * .9);
      ctx.quadraticCurveTo(s * .45, -s * (d ? 1.02 : .78), s * .85, -s * .88);
      ctx.quadraticCurveTo(s * .45, -s * .68, 0, -s * .5); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
      circ(ctx, s * .34, -s * .72, s * .11, "#f4f1de"); circ(ctx, 0, -s * .95, s * .08, "#ffd166");
      break; }
    case "crate": case "barrel": case "jar": {
      if (o.kind === "crate") { rr(ctx, -s * .55, -s * .5, s * 1.1, s * 1.05, 4, c);
        line(ctx, -s * .55, -s * .5, s * .55, s * .55, dark, 5); line(ctx, s * .55, -s * .5, -s * .55, s * .55, dark, 5);
        rr(ctx, -s * .55, -s * .5, s * 1.1, s * .16, 3, light); if (d) circ(ctx, 0, 0, s * .14, "#ffd166");
      } else if (o.kind === "barrel") { ell(ctx, 0, 0, s * .48, s * .68, c); ell(ctx, 0, -s * .62, s * .4, s * .13, light);
        rr(ctx, -s * .5, -s * .3, s, s * .13, 3, dark); rr(ctx, -s * .5, s * .25, s, s * .13, 3, dark);
        if (d) circ(ctx, 0, 0, s * .15, "#f4f1de");
      } else { ctx.beginPath(); ctx.moveTo(-s * .22, -s * .75); ctx.lineTo(s * .22, -s * .75);
        ctx.quadraticCurveTo(s * .62, -s * .2, s * .5, s * .35); ctx.quadraticCurveTo(s * .42, s * .75, 0, s * .75);
        ctx.quadraticCurveTo(-s * .42, s * .75, -s * .5, s * .35); ctx.quadraticCurveTo(-s * .62, -s * .2, -s * .22, -s * .75);
        ctx.fillStyle = c; ctx.fill(); rr(ctx, -s * .5, -s * .05, s, s * .18, 4, d ? "#ffd166" : dark); }
      break; }
    case "bird": case "gull": case "crow": case "owl": {
      const body = o.kind === "gull" ? "#f4f7fa" : o.kind === "crow" ? "#2b2d42" : c;
      ell(ctx, 0, 0, s * .55, s * .36, body, -0.25);
      circ(ctx, s * .48, -s * .28, s * .26, body);
      tri(ctx, s * .7, -s * .3, s * 1.0, -s * .18, s * .68, -s * .08, "#f2a541");
      circ(ctx, s * .54, -s * .34, s * .06, "#14141f");
      const wing = d ? -0.9 : 0.5; // wing up or folded: a classic hidden change
      ell(ctx, -s * .1, -s * .18, s * .5, s * .18, shade(body.startsWith("#") ? body : "#888888", 0.75), wing);
      tri(ctx, -s * .5, s * .05, -s * .95, s * .3, -s * .45, s * .32, dark);
      if (o.kind === "owl") { circ(ctx, s * .42, -s * .3, s * .13, "#fff"); circ(ctx, s * .62, -s * .3, s * .13, "#fff");
        circ(ctx, s * .42, -s * .3, s * .06, "#14141f"); circ(ctx, s * .62, -s * .3, s * .06, "#14141f"); }
      break; }
    case "fish": case "koi": {
      ell(ctx, 0, 0, s * .72, s * .34, c);
      tri(ctx, -s * .6, 0, -s * 1.05, -s * .42, -s * 1.05, s * .42, dark);
      tri(ctx, -s * .05, -s * .3, s * .25, -s * .62, s * .4, -s * .28, light);
      for (let i = 0; i < (d ? 3 : 2); i++) { ctx.beginPath(); ctx.arc(s * (.28 - i * .3), 0, s * .3, -1.1, 1.1); ctx.strokeStyle = light; ctx.lineWidth = s * .1; ctx.stroke(); }
      circ(ctx, s * .45, -s * .08, s * .08, "#14141f"); circ(ctx, s * .48, -s * .11, s * .03, "#fff");
      break; }
    case "coral": case "anemone": case "seaweed": {
      if (o.kind === "seaweed") { for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * s * .3, s * .8);
          ctx.quadraticCurveTo(i * s * .3 + (d ? s * .35 : -s * .35), 0, i * s * .3, -s * .85);
          ctx.strokeStyle = i ? dark : c; ctx.lineWidth = s * .16; ctx.lineCap = "round"; ctx.stroke(); } }
      else { for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.38;
          line(ctx, 0, s * .7, Math.cos(a) * s * .75, s * .7 + Math.sin(a) * s * (o.kind === "coral" ? 1.15 : 0.8), i % 2 ? c : light, s * .17);
          circ(ctx, Math.cos(a) * s * .75, s * .7 + Math.sin(a) * s * (o.kind === "coral" ? 1.15 : 0.8), s * .11, d ? "#ffd166" : light); }
        ell(ctx, 0, s * .72, s * .55, s * .2, dark); }
      break; }
    case "shell": case "starfish": case "pumpkin": case "hay": {
      if (o.kind === "starfish") { ctx.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .38 : s * .8;
            const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          for (let i = 0; i < 5; i++) circ(ctx, Math.cos(i * 1.26) * s * .35, Math.sin(i * 1.26) * s * .35, s * .07, "#fff3d6");
      } else if (o.kind === "shell") { ctx.beginPath(); ctx.arc(0, s * .35, s * .65, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          for (let i = 0; i < 5; i++) line(ctx, 0, s * .35, Math.cos(Math.PI + i * Math.PI / 4) * s * .65, s * .35 + Math.sin(Math.PI + i * Math.PI / 4) * s * .65, dark, 3);
          if (d) circ(ctx, 0, s * .1, s * .13, "#ffffff");
      } else if (o.kind === "pumpkin") { ell(ctx, 0, s * .1, s * .68, s * .55, "#e07a3f");
          ell(ctx, 0, s * .1, s * .4, s * .55, "#ea8a4f"); ell(ctx, 0, s * .1, s * .16, s * .55, "#f2a261");
          rr(ctx, -s * .08, -s * .62, s * .16, s * .25, 3, "#386641");
          if (d) { tri(ctx, -s * .35, -s * .05, -s * .12, -s * .05, -s * .24, s * .18, "#3a2a1a");
            tri(ctx, s * .12, -s * .05, s * .35, -s * .05, s * .24, s * .18, "#3a2a1a"); }
      } else { ell(ctx, 0, s * .15, s * .8, s * .55, "#e9c46a");
          for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(0, s * .15, s * (.75 - i * .17), s * (.5 - i * .11), 0, 0, Math.PI * 2);
            ctx.strokeStyle = i % 2 ? "#d4a94e" : "#f2d492"; ctx.lineWidth = 4; ctx.stroke(); } }
      break; }
    case "rock": case "ice": case "bone": {
      if (o.kind === "bone") { line(ctx, -s * .6, s * .3, s * .6, -s * .3, "#f1ead8", s * .24);
          circ(ctx, -s * .68, s * .18, s * .2, "#f1ead8"); circ(ctx, -s * .5, s * .48, s * .2, "#f1ead8");
          circ(ctx, s * .68, -s * .18, s * .2, "#f1ead8"); circ(ctx, s * .5, -s * .48, s * .2, "#f1ead8");
      } else { ctx.beginPath(); ctx.moveTo(-s * .8, s * .6); ctx.lineTo(-s * .55, -s * .25); ctx.lineTo(-s * .1, -s * .65);
          ctx.lineTo(s * .45, -s * .4); ctx.lineTo(s * .8, s * .6); ctx.closePath();
          ctx.fillStyle = o.kind === "ice" ? "#cfe8f5" : shade(c, 0.8); ctx.fill();
          tri(ctx, -s * .1, -s * .65, s * .45, -s * .4, s * .05, s * .6, o.kind === "ice" ? "#ffffff" : light);
          if (d) circ(ctx, -s * .3, -s * .1, s * .1, "#ffd166"); }
      break; }
    case "flower": case "sunflower": case "mushroom": {
      if (o.kind === "mushroom") { rr(ctx, -s * .18, s * .05, s * .36, s * .6, 6, "#f4f1de");
          ctx.beginPath(); ctx.arc(0, s * .1, s * .62, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          for (let i = 0; i < (d ? 5 : 3); i++) circ(ctx, Math.sin(i * 2.1) * s * .4, -s * .18 - Math.abs(Math.cos(i * 1.7)) * s * .25, s * .09, "#ffffff");
      } else { line(ctx, 0, s * .85, 0, -s * .1, "#386641", 5);
          ell(ctx, -s * .28, s * .4, s * .3, s * .13, "#588157", -0.6); ell(ctx, s * .28, s * .55, s * .3, s * .13, "#6a994e", 0.6);
          const petals = o.kind === "sunflower" ? 12 : 6;
          for (let i = 0; i < petals; i++) { const a = i / petals * Math.PI * 2;
            ell(ctx, Math.cos(a) * s * .42, -s * .42 + Math.sin(a) * s * .42, s * .3, s * .16, o.kind === "sunflower" ? "#ffb400" : c, a); }
          circ(ctx, 0, -s * .42, s * .3, o.kind === "sunflower" ? "#6b4a2f" : "#ffd166");
          if (d) circ(ctx, 0, -s * .42, s * .13, "#ffffff"); }
      break; }
    case "butterfly": case "frog": case "cat": case "penguin": case "turtle": case "camel": {
      if (o.kind === "butterfly") { ell(ctx, -s * .42, -s * .25, s * .45, s * .3, c, -0.6); ell(ctx, s * .42, -s * .25, s * .45, s * .3, light, 0.6);
          ell(ctx, -s * .36, s * .3, s * .36, s * .24, dark, 0.5); ell(ctx, s * .36, s * .3, s * .36, s * .24, c, -0.5);
          ell(ctx, 0, 0, s * .12, s * .55, "#2b2d42"); circ(ctx, 0, -s * .6, s * .14, "#2b2d42");
          if (d) { circ(ctx, -s * .45, -s * .3, s * .1, "#fff"); circ(ctx, s * .45, -s * .3, s * .1, "#fff"); } }
      else if (o.kind === "frog") { ell(ctx, 0, s * .25, s * .62, s * .45, "#57a773");
          circ(ctx, -s * .32, -s * .28, s * .2, "#57a773"); circ(ctx, s * .32, -s * .28, s * .2, "#57a773");
          circ(ctx, -s * .32, -s * .3, s * .11, "#fff"); circ(ctx, s * .32, -s * .3, s * .11, "#fff");
          circ(ctx, -s * .32, -s * .3, s * .055, "#14141f"); circ(ctx, s * .32, -s * .3, s * .055, "#14141f");
          ctx.beginPath(); ctx.arc(0, s * .2, s * .35, 0.25, Math.PI - 0.25); ctx.strokeStyle = "#1b4332"; ctx.lineWidth = 4; ctx.stroke();
          if (d) circ(ctx, 0, -s * .05, s * .12, c); }
      else if (o.kind === "cat") { ell(ctx, 0, s * .35, s * .5, s * .42, c); circ(ctx, 0, -s * .3, s * .4, c);
          tri(ctx, -s * .38, -s * .5, -s * .3, -s * .95, -s * .05, -s * .62, dark);
          tri(ctx, s * .38, -s * .5, s * .3, -s * .95, s * .05, -s * .62, dark);
          circ(ctx, -s * .16, -s * .32, s * .07, "#14141f"); circ(ctx, s * .16, -s * .32, s * .07, "#14141f");
          ctx.beginPath(); ctx.moveTo(s * .48, s * .6); ctx.quadraticCurveTo(s * .95, s * .5, s * .85, d ? -s * .2 : s * .1);
          ctx.strokeStyle = dark; ctx.lineWidth = s * .16; ctx.lineCap = "round"; ctx.stroke();
          if (d) circ(ctx, 0, s * .05, s * .1, "#ffd166"); }
      else if (o.kind === "penguin") { ell(ctx, 0, 0, s * .48, s * .72, "#2b2d42"); ell(ctx, 0, s * .18, s * .32, s * .5, "#ffffff");
          circ(ctx, -s * .16, -s * .42, s * .07, "#fff"); circ(ctx, s * .16, -s * .42, s * .07, "#fff");
          tri(ctx, -s * .1, -s * .3, s * .1, -s * .3, 0, -s * .14, "#f2a541");
          ell(ctx, -s * .52, s * .05, s * .16, s * .42, "#2b2d42", d ? -0.8 : 0.25);
          ell(ctx, s * .52, s * .05, s * .16, s * .42, "#2b2d42", d ? 0.8 : -0.25);
          ell(ctx, -s * .22, s * .78, s * .2, s * .08, "#f2a541"); ell(ctx, s * .22, s * .78, s * .2, s * .08, "#f2a541");
          if (d) rr(ctx, -s * .34, -s * .68, s * .68, s * .2, 6, c); }
      else if (o.kind === "turtle") { ell(ctx, 0, s * .1, s * .75, s * .48, "#2d6a4f");
          ell(ctx, 0, s * .05, s * .52, s * .34, "#40916c");
          for (let i = 0; i < 3; i++) circ(ctx, -s * .3 + i * s * .3, s * .05, s * .13, "#1b4332");
          circ(ctx, s * .85, -s * .05, s * .22, "#74c69d"); circ(ctx, s * .92, -s * .12, s * .05, "#14141f");
          ell(ctx, -s * .5, s * .55, s * .3, s * .13, "#74c69d", 0.5); ell(ctx, s * .45, s * .55, s * .3, s * .13, "#74c69d", -0.5);
          if (d) circ(ctx, 0, -s * .3, s * .12, c); }
      else { ell(ctx, 0, s * .05, s * .85, s * .42, "#d9a05b"); circ(ctx, -s * .25, -s * .38, s * .34, "#d9a05b");
          circ(ctx, s * .3, -s * .38, s * .3, "#c98f4e");
          ctx.beginPath(); ctx.moveTo(s * .75, -s * .1); ctx.quadraticCurveTo(s * 1.05, -s * .7, s * 1.2, -s * .75);
          ctx.strokeStyle = "#d9a05b"; ctx.lineWidth = s * .26; ctx.lineCap = "round"; ctx.stroke();
          ell(ctx, s * 1.28, -s * .78, s * .28, s * .18, "#d9a05b"); circ(ctx, s * 1.34, -s * .84, s * .05, "#14141f");
          for (const lx of [-0.6, -0.3, 0.45, 0.7]) line(ctx, s * lx, s * .4, s * lx, s * .95, "#b57f42", s * .14);
          rr(ctx, -s * .28, -s * .62, s * .6, s * .34, 4, c); if (d) circ(ctx, s * .02, -s * .45, s * .11, "#ffd166"); }
      break; }
    case "sign": case "umbrella": case "carpet": case "fence": {
      if (o.kind === "sign") { line(ctx, 0, s * .85, 0, -s * .5, "#5d4037", 6);
          rr(ctx, -s * .7, -s * .95, s * 1.4, s * .62, 6, c);
          rr(ctx, -s * .55, -s * .8, s * 1.1, s * .13, 4, "#f4f1de"); rr(ctx, -s * .55, -s * .56, s * (d ? .55 : .85), s * .13, 4, "#f4f1de");
      } else if (o.kind === "umbrella") { ctx.beginPath(); ctx.arc(0, s * .1, s * .95, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          ctx.beginPath(); ctx.arc(0, s * .1, s * .55, Math.PI, 0); ctx.closePath(); ctx.fillStyle = light; ctx.fill();
          line(ctx, 0, -s * .85, 0, s * .8, "#5d4037", 5); circ(ctx, 0, -s * .92, s * .09, "#ffd166");
          if (d) for (let i = 0; i < 4; i++) circ(ctx, -s * .6 + i * s * .4, -s * .28, s * .08, "#ffffff");
      } else if (o.kind === "carpet") { rr(ctx, -s * .55, -s * .8, s * 1.1, s * 1.6, 4, c);
          rr(ctx, -s * .4, -s * .65, s * .8, s * 1.3, 3, light); rr(ctx, -s * .24, -s * .45, s * .48, s * .9, 3, dark);
          circ(ctx, 0, 0, s * .16, d ? "#ffd166" : "#f4f1de");
          for (let i = 0; i < 5; i++) line(ctx, -s * .45 + i * s * .22, s * .8, -s * .45 + i * s * .22, s * .98, "#f4f1de", 3);
      } else { for (let i = 0; i < 4; i++) { rr(ctx, -s * .75 + i * s * .42, -s * .55, s * .2, s * 1.25, 3, c);
            tri(ctx, -s * .75 + i * s * .42, -s * .55, -s * .65 + i * s * .42, -s * .78, -s * .55 + i * s * .42, -s * .55, dark); }
          rr(ctx, -s * .85, -s * .3, s * 1.7, s * .14, 3, dark); rr(ctx, -s * .85, s * .3, s * 1.7, s * .14, 3, dark);
          if (d) circ(ctx, s * .1, -s * .62, s * .12, "#ffd166"); }
      break; }
    case "buoy": case "bubble": case "jelly": case "star": case "comet": {
      if (o.kind === "buoy") { tri(ctx, -s * .45, s * .55, 0, -s * .6, s * .45, s * .55, c);
          rr(ctx, -s * .32, -s * .05, s * .64, s * .2, 3, "#f4f1de"); circ(ctx, 0, -s * .72, s * .14, d ? "#ffd166" : "#8d99ae");
          ell(ctx, 0, s * .62, s * .6, s * .12, "rgba(255,255,255,0.45)");
      } else if (o.kind === "bubble") { circ(ctx, 0, 0, s * .5, "rgba(220,245,255,0.35)");
          ctx.beginPath(); ctx.arc(0, 0, s * .5, 0, Math.PI * 2); ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3; ctx.stroke();
          circ(ctx, -s * .18, -s * .2, s * .12, "rgba(255,255,255,0.9)"); if (d) circ(ctx, s * .55, s * .4, s * .26, "rgba(220,245,255,0.4)");
      } else if (o.kind === "jelly") { ctx.beginPath(); ctx.arc(0, 0, s * .6, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          ell(ctx, 0, -s * .2, s * .34, s * .3, light);
          for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-s * .48 + i * s * .24, 0);
            ctx.quadraticCurveTo(-s * .48 + i * s * .24 + (d ? s * .2 : -s * .2), s * .45, -s * .48 + i * s * .24, s * .85);
            ctx.strokeStyle = c; ctx.lineWidth = s * .11; ctx.lineCap = "round"; ctx.stroke(); }
      } else if (o.kind === "star") { ctx.beginPath();
          for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * .3 : s * .72;
            const px = Math.cos(a) * r, py = Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.closePath(); ctx.fillStyle = d ? "#ffd166" : "#f4f1de"; ctx.fill();
          circ(ctx, 0, 0, s * .95, "rgba(255,220,130,0.18)");
      } else { circ(ctx, s * .55, -s * .4, s * .3, "#eaf6ff"); circ(ctx, s * .55, -s * .4, s * .55, "rgba(160,220,255,0.3)");
          for (let i = 0; i < 3; i++) line(ctx, s * .45, -s * .35 + i * s * .14, -s * (0.9 - i * .18), s * (0.55 - i * .1), i ? "rgba(160,220,255,0.55)" : "rgba(255,240,200,0.8)", s * .13); }
      break; }
    case "snowman": case "sled": case "chimney": case "nest": case "vine": case "leaf": case "bush": case "cactus": {
      if (o.kind === "snowman") { circ(ctx, 0, s * .42, s * .55, "#ffffff"); circ(ctx, 0, -s * .42, s * .38, "#ffffff");
          tri(ctx, s * .1, -s * .42, s * .62, -s * .34, s * .1, -s * .26, "#e07a3f");
          circ(ctx, -s * .14, -s * .52, s * .05, "#14141f"); circ(ctx, s * .14, -s * .52, s * .05, "#14141f");
          rr(ctx, -s * .34, -s * .18, s * .68, s * .18, 5, c);
          line(ctx, -s * .45, s * .2, -s * .95, d ? -s * .35 : s * .45, "#6b4a2f", 5);
          line(ctx, s * .45, s * .2, s * .95, s * .45, "#6b4a2f", 5);
          circ(ctx, 0, s * .3, s * .07, "#2b2d42"); circ(ctx, 0, s * .55, s * .07, "#2b2d42");
      } else if (o.kind === "sled") { rr(ctx, -s * .8, s * .05, s * 1.6, s * .2, 5, c);
          for (let i = 0; i < 4; i++) rr(ctx, -s * .72 + i * s * .4, -s * .22, s * .24, s * .28, 3, dark);
          ctx.beginPath(); ctx.moveTo(-s * .85, s * .55); ctx.lineTo(s * .7, s * .55);
          ctx.quadraticCurveTo(s * 1.05, s * .5, s * 1.0, s * .1); ctx.strokeStyle = "#8d99ae"; ctx.lineWidth = 6; ctx.stroke();
          if (d) rr(ctx, -s * .3, -s * .62, s * .6, s * .42, 4, "#ffd166");
      } else if (o.kind === "chimney") { rr(ctx, -s * .3, -s * .5, s * .6, s * 1.25, 3, c);
          rr(ctx, -s * .4, -s * .68, s * .8, s * .22, 3, dark);
          for (let i = 0; i < 3; i++) circ(ctx, Math.sin(i * 1.8) * s * .22, -s * (.9 + i * .34), s * (.2 + i * .09), "rgba(255,255,255,0.75)");
      } else if (o.kind === "nest") { ell(ctx, 0, s * .25, s * .7, s * .38, "#8a5a33");
          ell(ctx, 0, s * .1, s * .55, s * .28, "#a9744f");
          ell(ctx, -s * .2, -s * .08, s * .2, s * .26, d ? "#8ecae6" : "#f4f1de"); ell(ctx, s * .18, -s * .08, s * .2, s * .26, "#f4f1de");
          line(ctx, -s * .8, s * .55, s * .8, s * .55, "#6b4a2f", 6);
      } else if (o.kind === "vine") { ctx.beginPath(); ctx.moveTo(0, -s * .95);
          ctx.quadraticCurveTo(d ? s * .5 : -s * .5, 0, 0, s * .95);
          ctx.strokeStyle = "#2d6a4f"; ctx.lineWidth = s * .13; ctx.lineCap = "round"; ctx.stroke();
          for (let i = 0; i < 5; i++) ell(ctx, Math.sin(i * 1.6) * s * .3, -s * .7 + i * s * .36, s * .3, s * .15, i % 2 ? c : "#40916c", i);
      } else if (o.kind === "leaf") { ell(ctx, 0, 0, s * .75, s * .34, c, -0.6);
          line(ctx, -s * .6, s * .42, s * .65, -s * .45, dark, 4);
          if (d) circ(ctx, s * .2, -s * .1, s * .11, "#ffd166");
      } else if (o.kind === "bush") { circ(ctx, -s * .4, s * .15, s * .42, dark); circ(ctx, s * .4, s * .15, s * .42, c);
          circ(ctx, 0, -s * .2, s * .5, c); circ(ctx, 0, s * .3, s * .45, light);
          for (let i = 0; i < (d ? 6 : 3); i++) circ(ctx, Math.sin(i * 2.2) * s * .45, Math.cos(i * 1.8) * s * .3, s * .08, "#ffd166");
      } else { rr(ctx, -s * .22, -s * .85, s * .44, s * 1.7, s * .22, "#386641");
          rr(ctx, -s * .75, -s * .35, s * .34, s * .8, s * .17, "#2f5d38"); rr(ctx, -s * .75, -s * .35, s * .62, s * .3, s * .15, "#2f5d38");
          rr(ctx, s * .42, -s * .6, s * .34, s * .95, s * .17, "#40916c"); rr(ctx, s * .1, -s * .6, s * .62, s * .3, s * .15, "#40916c");
          if (d) { circ(ctx, 0, -s * .95, s * .16, "#ff8fab"); circ(ctx, 0, -s * .95, s * .07, "#ffd166"); } }
      break; }
    case "bridge": case "pagoda": case "dome": case "telescope": case "tower": case "antenna": {
      if (o.kind === "bridge") { ctx.beginPath(); ctx.moveTo(-s * 1.1, s * .5);
          ctx.quadraticCurveTo(0, -s * .55, s * 1.1, s * .5); ctx.lineTo(s * 1.1, s * .75);
          ctx.quadraticCurveTo(0, -s * .25, -s * 1.1, s * .75); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          for (let i = 0; i < 6; i++) { const bx = -s * .85 + i * s * .34;
            line(ctx, bx, s * .32 - Math.cos((i - 2.5) / 2.5 * 1.2) * s * .3, bx, s * .05 - Math.cos((i - 2.5) / 2.5 * 1.2) * s * .3, dark, 5); }
      } else if (o.kind === "pagoda") { for (let i = 0; i < 3; i++) { const w = s * (1.5 - i * .38), yy = s * .55 - i * s * .52;
            rr(ctx, -w * .32, yy - s * .34, w * .64, s * .38, 3, "#f4f1de");
            tri(ctx, -w * .58, yy - s * .3, 0, yy - s * .72, w * .58, yy - s * .3, c); }
          line(ctx, 0, -s * 1.15, 0, -s * .85, dark, 5); circ(ctx, 0, -s * 1.22, s * .09, "#ffd166");
          rr(ctx, -s * .14, s * .28, s * .28, s * .4, 3, d ? "#ffe9a8" : dark);
      } else if (o.kind === "dome") { rr(ctx, -s * .85, s * .25, s * 1.7, s * .55, 5, shade(c, 0.9));
          ctx.beginPath(); ctx.arc(0, s * .28, s * .78, Math.PI, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
          ctx.beginPath(); ctx.arc(0, s * .28, s * .5, Math.PI, 0); ctx.closePath(); ctx.fillStyle = light; ctx.fill();
          rr(ctx, -s * .16, s * .42, s * .32, s * .38, 3, d ? "#ffe9a8" : "#33506e");
          line(ctx, 0, -s * .5, 0, -s * .85, dark, 5); circ(ctx, 0, -s * .92, s * .1, "#ffd166");
      } else if (o.kind === "telescope") { ctx.save(); ctx.rotate(-0.6);
          rr(ctx, -s * .95, -s * .2, s * 1.9, s * .4, s * .18, c);
          rr(ctx, s * .55, -s * .26, s * .42, s * .52, 5, dark); rr(ctx, -s * 1.1, -s * .13, s * .25, s * .26, 4, "#ffd166");
          ctx.restore();
          line(ctx, 0, s * .1, -s * .55, s * .9, "#5d4037", 6); line(ctx, 0, s * .1, s * .55, s * .9, "#5d4037", 6);
          line(ctx, 0, s * .1, 0, s * .9, "#5d4037", 6);
          if (d) circ(ctx, s * .72, -s * .62, s * .12, "#eaf6ff");
      } else if (o.kind === "tower") { tri(ctx, -s * .55, s * .85, 0, -s * .7, s * .55, s * .85, shade(c, 0.75));
          line(ctx, -s * .4, s * .3, s * .4, s * .3, dark, 5); line(ctx, -s * .28, -s * .15, s * .28, -s * .15, dark, 5);
          rr(ctx, -s * .3, -s * 1.0, s * .6, s * .42, 4, c); circ(ctx, 0, -s * .79, s * .13, d ? "#ffe9a8" : "#33506e");
      } else { line(ctx, 0, s * .9, 0, -s * .9, "#cfd8e3", 6);
          for (let i = 0; i < 3; i++) line(ctx, -s * (.55 - i * .14), -s * (.25 + i * .3), s * (.55 - i * .14), -s * (.25 + i * .3), "#cfd8e3", 4);
          circ(ctx, 0, -s * .98, s * .13, d ? "#ff5964" : "#8d99ae");
          ctx.beginPath(); ctx.arc(s * .3, -s * .55, s * .42, -0.9, 0.9); ctx.strokeStyle = "rgba(180,220,255,0.8)"; ctx.lineWidth = 4; ctx.stroke(); }
      break; }
    case "rover": case "astronaut": case "cart": {
      if (o.kind === "rover") { rr(ctx, -s * .75, -s * .35, s * 1.5, s * .5, 6, c);
          rr(ctx, -s * .5, -s * .62, s * .7, s * .3, 4, light);
          line(ctx, s * .55, -s * .35, s * .8, -s * .95, "#cfd8e3", 5);
          rr(ctx, s * .55, -s * 1.12, s * .5, s * .24, 4, dark); circ(ctx, s * .8, -s * 1.0, s * .08, d ? "#ffe9a8" : "#33506e");
          for (const wx of [-0.55, 0, 0.55]) { circ(ctx, s * wx, s * .42, s * .26, "#2b2d42"); circ(ctx, s * wx, s * .42, s * .11, "#8d99ae"); }
      } else if (o.kind === "astronaut") { rr(ctx, -s * .34, -s * .25, s * .68, s * .85, s * .3, "#f4f7fa");
          circ(ctx, 0, -s * .55, s * .4, "#f4f7fa"); ell(ctx, 0, -s * .55, s * .3, s * .26, d ? "#ffd166" : "#33506e");
          rr(ctx, -s * .62, -s * .3, s * .3, s * .62, 5, c);
          line(ctx, s * .36, -s * .05, s * .78, d ? -s * .62 : s * .35, "#f4f7fa", s * .24);
          line(ctx, -s * .2, s * .58, -s * .3, s * .95, "#f4f7fa", s * .26);
          line(ctx, s * .2, s * .58, s * .34, s * .92, "#e2e8f0", s * .26);
          circ(ctx, s * .12, s * .12, s * .1, "#ff5964"); circ(ctx, -s * .14, s * .12, s * .1, "#35a7ff");
      } else { rr(ctx, -s * .8, -s * .25, s * 1.6, s * .55, 5, c);
          for (let i = 0; i < 4; i++) circ(ctx, -s * .55 + i * s * .37, -s * .38, s * .19, palette[(o.c + i) % palette.length]);
          circ(ctx, -s * .5, s * .55, s * .3, "#5d4037"); circ(ctx, s * .5, s * .55, s * .3, "#5d4037");
          circ(ctx, -s * .5, s * .55, s * .12, "#d9a05b"); circ(ctx, s * .5, s * .55, s * .12, "#d9a05b");
          line(ctx, s * .8, s * .1, s * 1.25, -s * .3, "#5d4037", 6);
          if (d) circ(ctx, 0, -s * .62, s * .14, "#ffd166"); }
      break; }
    default: { // generic marker object: a striped beacon (should not happen)
      circ(ctx, 0, 0, s * .55, c); circ(ctx, 0, 0, s * .3, light); circ(ctx, 0, 0, s * .13, "#ffffff"); }
  }
  ctx.restore();
}
