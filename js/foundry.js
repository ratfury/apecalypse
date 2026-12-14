"use strict";
/* ---------- Mars: links die Station der Menschen, rechts das Hüttenwerk der Marsianer ---------- */
const IRON = "#4a3a52", IRON_D = "#2a2034", SEAM = "#ff7a2a", ALIEN = "#4affc8";

function plateMetal(pts, color) {
  cx.fillStyle = color; cx.beginPath(); pts.forEach(([a, b], i) => i ? cx.lineTo(a, b) : cx.moveTo(a, b)); cx.closePath(); cx.fill();
}
function beam(x0, y0, x1, y1, w = 5, color = "#6a5a70") { cx.strokeStyle = color; cx.lineWidth = w; cx.lineCap = "butt"; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke(); }
// Stahldeck mit Warnstreifen und grünen Alienlampen; darauf steht man
function deck(px, y, w) {
  cx.fillStyle = "#7a6a80"; cx.fillRect(px, y, w, 11);
  cx.fillStyle = "#e8b020"; for (let a = px; a < px + w - 8; a += 16) { cx.beginPath(); cx.moveTo(a, y + 11); cx.lineTo(a + 7, y + 3); cx.lineTo(a + 13, y + 3); cx.lineTo(a + 6, y + 11); cx.fill(); }
  cx.fillStyle = ALIEN; for (let a = px + 6; a < px + w - 4; a += 24) { cx.beginPath(); cx.arc(a, y + 2.5, 1.8, 0, 7); cx.fill(); }
}
function chimney(mid, base, h) {
  plateMetal([[mid - 10, base], [mid - 7, base - h], [mid + 7, base - h], [mid + 10, base]], IRON_D);
  cx.fillStyle = SEAM; cx.fillRect(mid - 8, base - h + 6, 16, 3); cx.fillStyle = "#8a7a90"; cx.fillRect(mid - 9, base - h - 2, 18, 5);
}
function alienRoom(room) {
  const r = { alien: true, floor: 1, seed: Math.random() * 10, flip: false, panic: 0, n: 2, alive: true, ...room };
  paintRoom(r);
  windows.push(r);
}
// Halle ohne Wände: Rückseite aus Gitterwerk, davor arbeiten die Marsianer
function paintForge(r) {
  const c = cx, x0 = r.x - r.w / 2, y0 = r.y - r.h / 2;
  c.save(); c.beginPath(); c.rect(x0, y0, r.w, r.h); c.clip();
  c.clearRect(x0, y0, r.w, r.h);
  c.fillStyle = "#1c1228d8"; c.fillRect(x0, y0, r.w, r.h);
  c.strokeStyle = "#5a4a6a"; c.lineWidth = 2;
  for (let a = x0 - r.h; a < x0 + r.w; a += 34) { c.beginPath(); c.moveTo(a, y0); c.lineTo(a + r.h, y0 + r.h); c.moveTo(a + r.h, y0); c.lineTo(a, y0 + r.h); c.stroke(); }
  const glow = c.createRadialGradient(r.x, y0 + r.h, 4, r.x, y0 + r.h, r.w * .6); glow.addColorStop(0, "#ff7a2a88"); glow.addColorStop(1, "#ff7a2a00");
  c.fillStyle = glow; c.fillRect(x0, y0, r.w, r.h);
  c.fillStyle = "#6a5a70"; c.fillRect(x0, y0 + r.h - 6, r.w, 6); c.fillStyle = "#0006"; for (let a = x0 + 3; a < x0 + r.w; a += 9) c.fillRect(a, y0 + r.h - 5, 4, 4);
  if (r.type === "furnace") { // gemauerter Hochofen mit offenem Maul
    plateMetal([[r.x - 34, y0 + r.h - 6], [r.x - 25, y0 + 8], [r.x + 25, y0 + 8], [r.x + 34, y0 + r.h - 6]], "#6a2e26");
    c.fillStyle = "#0005"; for (let a = y0 + 14; a < y0 + r.h - 8; a += 9) c.fillRect(r.x - 33, a, 66, 1.4);
    c.fillStyle = "#1a0a08"; c.beginPath(); c.roundRect(r.x - 17, y0 + r.h - 38, 34, 32, [17, 17, 0, 0]); c.fill();
  }
  c.restore();
}
function buildMars() {
  // Menschen: vier runde Module
  for (let px = 0; px < 480; px += 120) addModule(px, 120);
  addTubes();
  // Hochofen mit zwei Schloten
  let y = H - (rnd(212, 238) | 0);
  for (const mid of [494, 606]) chimney(mid, y + 24, 62);
  plateMetal([[484, H], [500, y + 8], [600, y + 8], [616, H]], IRON);
  for (let a = y + 30; a < H; a += 34) { beam(490, a, 610, a, 2, SEAM); for (let b = 500; b < 604; b += 15) { cx.fillStyle = "#8a7a90"; cx.fillRect(b, a + 4, 2.5, 2.5); } }
  deck(494, y, 112);
  alienRoom({ x: 550, y: H - 49, w: 100, h: 76, type: "furnace" });
  alienRoom({ x: 550, y: H - 132, w: 84, h: 62, type: "pour" });
  buildings.push({ x: 480, w: 140, y, color: IRON, modular: true, alien: true });
  // Offene Gießhalle: Stützen, Decks, Kreuzverstrebungen
  y = H - (rnd(196, 232) | 0);
  chimney(800, y + 10, 46);
  for (const a of [630, 810]) { beam(a, H, a, y, 9); beam(a, H, a, y, 2, "#9a8aa0"); }
  deck(622, y, 196);
  const types = ["conveyor", "pour", "anvil"].sort(() => Math.random() - .5);
  for (let i = 0, wy = H - 8 - 62; wy > y + 12 && i < 3; i++, wy -= 70) { alienRoom({ x: 720, y: wy + 31, w: 172, h: 62, type: types[i] }); deck(626, wy - 8, 188); }
  buildings.push({ x: 620, w: 200, y, color: IRON, modular: true, alien: true });
  // Förderturm mit Bohrer
  y = H - (rnd(218, 248) | 0);
  beam(832, H, 866, y + 6, 8); beam(948, H, 914, y + 6, 8);
  for (let a = y + 20, i = 0; a < H - 20; a += 30, i++) { const k = (a - y) / (H - y), l = 866 - 34 * k, rr = 914 + 34 * k; beam(l, a, rr, a, 3); beam(i % 2 ? l : rr, a, i % 2 ? rr + 4 : l - 4, a + 30, 2); }
  deck(856, y, 68);
  cx.fillStyle = ALIEN; cx.beginPath(); cx.arc(890, y + 22, 7, 0, 7); cx.fill(); cx.fillStyle = IRON_D; cx.beginPath(); cx.arc(890, y + 22, 3, 0, 7); cx.fill();
  alienRoom({ x: 890, y: H - 39, w: 100, h: 62, type: "mine" });
  alienRoom({ x: 890, y: H - 109, w: 86, h: 62, type: "anvil" });
  buildings.push({ x: 820, w: 140, y, color: IRON, modular: true, alien: true });
}

// kleiner Marsianer in Zimmermaßen, Füße bei (px, py)
function imp(c, px, py, k, raise = 0, d = 1) {
  stroke(c, [[px - 2.5, py], [px, py - 5], [px + 2.5, py]], "#3f9a34", 1.8);
  stroke(c, [[px, py - 5], [px, py - 11]], "#58c446", 5);
  stroke(c, [[px, py - 9], [px + d * 5, py - 9 - raise * 7]], "#58c446", 1.6); stroke(c, [[px, py - 9], [px - d * 4, py - 7]], "#58c446", 1.6);
  dot(c, px, py - 15, 5, "#6fd455");
  for (const s of [-1, 1]) { dot(c, px + s * 2.2 + d * .6, py - 15.5, 1.5, "#101820"); stroke(c, [[px + s * 2, py - 19], [px + s * 4, py - 23 + Math.sin(k + s) * .8]], "#3f9a34", .7); dot(c, px + s * 4, py - 23.5 + Math.sin(k + s) * .8, 1.2, "#ffe135"); }
}
function drawForge(c, r) {
  const w = r.w / ZOOM, h = r.h / ZOOM, t = time + r.seed, f = h - 4.5, hurry = r.panic > 0;
  c.save(); c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(ZOOM, ZOOM);
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  const flick = Math.sin(t * 11) * .5 + Math.sin(t * 17) * .5;
  if (hurry) {
    for (let i = 0; i < 4; i++) imp(c, ((i * w / 4 + t * (i % 2 ? 34 : -28)) % w + w) % w, f, t * 9 + i, .8, i % 2 ? 1 : -1);
    c.fillStyle = "#ffe135"; c.font = "bold 9px monospace"; c.textAlign = "center"; c.fillText("!!", w / 2, 10);
  } else if (r.type === "furnace") {
    const mx = w / 2, base = h - 5;
    for (let i = 0; i < 5; i++) dot(c, mx + (i - 2) * 4.2, base - 5 - Math.abs(Math.sin(t * 7 + i * 2)) * 8, 4 - Math.abs(i - 2), ["#ff5a1a", "#ffa020", "#ffe9a0"][i === 2 ? 2 : i % 2]);
    dot(c, mx, base - 8, 16 + flick * 2, "#ff8c1a22");
    stroke(c, [[mx + 9, base - 3], [mx + 26, base - 1]], "#ffb020", 2.6); stroke(c, [[mx + 9, base - 3], [mx + 26, base - 1]], "#fff2b0", .9); // Abstich
    const shovel = Math.max(0, Math.sin(t * 3));
    imp(c, mx - 26, f, t, shovel, 1); stroke(c, [[mx - 21, f - 9 - shovel * 7], [mx - 12, f - 7 - shovel * 5]], "#aaa", 1); dot(c, mx - 11, f - 8 - shovel * 5, 1.8, "#8a4a3a");
    for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1; dot(c, mx + 24 + Math.sin(i * 5) * 9 * p, base - 3 - Math.sin(p * Math.PI) * 9, .8, "#ffe45c"); }
  } else if (r.type === "pour") { // Gießpfanne kippt flüssiges Metall in Formen
    const tip = Math.max(0, Math.sin(t * 1.1)), bx = w * .42;
    stroke(c, [[bx, 0], [bx, 11]], "#999", .8); stroke(c, [[2, 2], [w - 2, 2]], "#777", 2);
    c.save(); c.translate(bx, 17); c.rotate(tip * .9); poly2(c, [[-9, -6], [9, -6], [6, 7], [-6, 7]], "#565060"); box(c, -8, -6, 16, 2.6, "#ffb020"); c.restore();
    if (tip > .35) { stroke(c, [[bx + 8, 20], [bx + 14, f - 6]], "#ff8c1a", 2.6); stroke(c, [[bx + 8, 20], [bx + 14, f - 6]], "#fff2b0", .9); dot(c, bx + 14, f - 5, 4 + flick, "#ffd23f66"); }
    for (let i = 0; i < 3; i++) { box(c, bx + 7 + i * 13, f - 5, 11, 5, "#3a3440"); box(c, bx + 8.5 + i * 13, f - 4, 8, 2.4, i === 0 ? "#ffd23f" : i === 1 ? "#ff6a1a" : "#8a3a2a"); }
    imp(c, 12, f, t, tip, 1); stroke(c, [[17, f - 10], [bx - 9, 18]], "#aaa", .7);
  } else if (r.type === "conveyor") { // Erz läuft ins Feuer
    box(c, 6, f - 11, w - 34, 3, "#222"); for (let px = 10; px < w - 30; px += 11) { dot(c, px, f - 6, 2.6, "#7a7488"); stroke(c, [[px, f - 6], [px + Math.cos(t * 6) * 2.4, f - 6 + Math.sin(t * 6) * 2.4]], "#222", .6); }
    for (let i = 0; i < 6; i++) { const px = 8 + ((t * 14 + i * (w - 38) / 6) % (w - 38)); poly2(c, [[px - 4, f - 11], [px - 1, f - 17], [px + 4, f - 15], [px + 4, f - 11]], i % 2 ? "#8a4a3a" : "#a8603a"); }
    box(c, w - 27, f - 24, 22, 24, "#6a2e26"); box(c, w - 27, f - 16, 7, 10, "#1a0a08"); dot(c, w - 23, f - 10, 3 + flick, "#ffa020");
    imp(c, 18, f, t * 2, Math.max(0, Math.sin(t * 4)), 1); imp(c, w * .5, f, t * 2 + 2, Math.max(0, Math.sin(t * 4 + 2)), -1);
  } else if (r.type === "anvil") {
    const hit = Math.max(0, Math.sin(t * 6)), mx = w / 2;
    poly2(c, [[mx - 8, f - 8], [mx + 8, f - 8], [mx + 3, f - 5], [mx + 4, f], [mx - 4, f], [mx - 3, f - 5]], "#7a7488"); box(c, mx - 6, f - 10, 12, 2.2, "#ffb020");
    imp(c, mx - 14, f, t, hit, 1); box(c, mx - 10, f - 11 - hit * 7, 5, 3.5, "#aaa");
    imp(c, mx + 15, f, t + 2, .2, -1);
    if (hit < .15) for (let i = 0; i < 5; i++) dot(c, mx + Math.cos(i * 1.6 + t) * 8, f - 13 - Math.abs(Math.sin(i * 1.6)) * 6, .9, "#ffe45c");
  } else { // Stollen: Bohrer und Lore
    const jit = Math.sin(t * 30) * .7;
    poly2(c, [[w - 16, 0], [w, 0], [w, h - 5], [w - 9, h - 5], [w - 17, h * .55]], "#8a3e2c");
    imp(c, w - 28 + jit, f, t, .4, 1); box(c, w - 24 + jit, f - 14, 7, 4, "#9aa4b2"); stroke(c, [[w - 17 + jit, f - 12], [w - 12, f - 12]], "#dde", 1);
    const lx = 14 + Math.sin(t * .8) * 8; poly2(c, [[lx - 11, f - 12], [lx + 11, f - 12], [lx + 8, f - 3], [lx - 8, f - 3]], "#565060");
    for (let i = 0; i < 4; i++) dot(c, lx - 6 + i * 4, f - 13 - (i % 2) * 2, 2.6, "#a8603a");
    dot(c, lx - 6, f - 1.6, 1.8, "#222"); dot(c, lx + 6, f - 1.6, 1.8, "#222");
  }
  c.restore();
}
// Qualm aus den Schloten, solange sie stehen
function foundrySmoke(dt) {
  for (const [px, b] of [[494, 3], [606, 3], [800, 4]]) {
    const own = buildings.find(o => o.alien && px >= o.x && px < o.x + o.w);
    if (!own || Math.random() > dt * 2.2) continue;
    const top = groundBelow(px, 0);
    if (top < H - 150) parts.push({ kind: "smoke", x: px, y: top - 4, vx: wind * .25 + rnd(-6, 6), vy: rnd(-26, -14), life: rnd(1.5, 2.6), rot: 0, size: rnd(4, 7) });
  }
}
// Fabriksilhouetten am Horizont rechts
function drawAlienSkyline() {
  x.fillStyle = "#6a2e30";
  for (const [px, w, h] of [[560, 70, 70], [660, 40, 120], [760, 90, 60], [880, 50, 100]]) {
    x.beginPath(); x.moveTo(px, 460); x.lineTo(px + w * .15, 440 - h); x.lineTo(px + w * .85, 440 - h); x.lineTo(px + w, 460); x.fill();
    rect(px + w * .4, 440 - h - 34, 8, 34, "#6a2e30"); circle(px + w * .4 + 4, 440 - h - 36, 3, "#ffb05080");
  }
}
