"use strict";
/* ---------- Handwerker: Bewohner, Hausmeister und Dachdecker flicken die Löcher ---------- */
// Am Anfang kommen sie hinterher. Mit jedem Sieg des Spielers (und jeder größeren Waffe) schaffen sie weniger.
const pristine = document.createElement("canvas"); pristine.width = CW * RES; pristine.height = H * RES;
const pcx = pristine.getContext("2d", { willReadFrequently: true });
let holes = [], crews = [];
const KINDS = {
  tenant: { hat: "#e8e0d0", shirt: "#7a8fd0", icon: "🩹" },
  caretaker: { hat: "#4a6a8a", shirt: "#3a5a8a", icon: "🔧" },
  roofer: { hat: "#ffb020", shirt: "#e8531c", icon: "🔨" },
};
// cap: größtes Loch, das sie noch zubekommen; n: gleichzeitige Trupps; wait/pace: Verzögerung und Tempo
const skill = () => ({ cap: 72 - wins * 6, n: Math.max(1, 5 - (wins >> 1)), wait: 2 + wins * 1.2, pace: 1 + wins * .25 });

function snapshotCity() { pcx.clearRect(0, 0, pristine.width, pristine.height); pcx.drawImage(city, 0, 0); holes = []; crews = []; scars = []; }
function noteHole(px, py, r) { if ((mode === "ai" || mode === "cpu") && r >= 10) holes.push({ x: px, y: py, r, age: 0 }); }
// Einsturz verschiebt Haus und Ausgangsbild gleichermaßen
function sinkPristine(x0, w, d) {
  const px0 = Math.max(0, Math.round(x0 * RES)), pw = Math.min(pristine.width - px0, Math.round(w * RES));
  if (pw < 1) return;
  const img = pcx.getImageData(px0, 0, pw, (H - d) * RES);
  pcx.clearRect(px0, 0, pw, H * RES); pcx.putImageData(img, px0, d * RES);
  for (const h of [...holes, ...scars]) if (h.x >= x0 && h.x < x0 + w) h.y += d;
  holes = holes.filter(h => h.y < H - 12);
  crews = crews.filter(c => holes.includes(c.h));
}
const cutHole = h => punch(h.x, h.y, h.r);
function mend(h) {
  const R = h.r + SOOT + 1;
  cx.save(); cx.setTransform(RES, 0, 0, RES, 0, 0);
  cx.beginPath(); cx.arc(h.x, h.y, R, 0, 7); cx.clip();
  cx.clearRect(h.x - R, h.y - R, 2 * R, 2 * R);
  cx.drawImage(pristine, 0, 0, CW, H);
  // sichtbar geflickt: heller Putz und zwei Bretter
  cx.globalCompositeOperation = "source-atop";
  cx.fillStyle = "#e8dcc844"; cx.fillRect(h.x - R, h.y - R, 2 * R, 2 * R);
  cx.strokeStyle = "#c9a06a"; cx.lineWidth = 3;
  cx.beginPath(); cx.moveTo(h.x - R * .8, h.y - R * .35); cx.lineTo(h.x + R * .8, h.y + R * .1); cx.moveTo(h.x - R * .7, h.y + R * .45); cx.lineTo(h.x + R * .7, h.y - R * .15); cx.stroke();
  cx.globalCompositeOperation = "source-over";
  holes = holes.filter(o => o !== h);
  scars = scars.filter(s => s.x !== h.x || s.y !== h.y || s.r > h.r);
  for (const o of holes) if (Math.hypot(o.x - h.x, o.y - h.y) < R + o.r + SOOT) cutHole(o); // Löcher daneben bleiben offen
  cx.restore();
  refreshMask(h.x - R - 9, h.y - R - 9, 2 * R + 18, 2 * R + 18);
  tone(520, 780, .18, "triangle", .06);
}
function updateRepair(dt) {
  if (mode !== "ai" && mode !== "cpu") return;
  const s = skill();
  for (const h of holes) h.age += dt;
  const near = h => gorillas.some(g => !g.dead && Math.hypot(g.x - h.x, g.y - 18 - h.y) < h.r + 30);
  if (crews.length < s.n) {
    const h = holes.find(h => h.age > s.wait && h.r <= s.cap && !crews.some(c => c.h === h) && !near(h));
    if (h) {
      const b = buildings.find(b => h.x >= b.x && h.x < b.x + b.w);
      const kind = b && h.y - h.r < b.y + 30 ? "roofer" : pick(["tenant", "caretaker", "tenant"]);
      crews.push({ h, kind, t: 0, dur: (3 + h.r / 10) * s.pace, tick: 0 });
    }
  }
  for (const c of crews) {
    if ((c.t += dt) < c.dur) { if ((c.tick -= dt) <= 0) { c.tick = .45; tone(rnd(160, 220), 90, .05, "square", .025); } continue; }
    if (near(c.h)) { c.dur += .5; continue; }
    mend(c.h); c.done = true;
  }
  crews = crews.filter(c => !c.done);
}
// Glaskugel um einen kleinen Kopf, für alle Menschen draußen auf Mond und Mars
function bubble(px, py, r) {
  circle(px, py, r, "#bfe6ff3c"); x.strokeStyle = INK; x.lineWidth = 2.2; x.beginPath(); x.arc(px, py, r, 0, 7); x.stroke();
  x.strokeStyle = "#f2f6fc"; x.lineWidth = 1.2; x.stroke();
  x.strokeStyle = "#ffffffdd"; x.lineWidth = 1.3; x.beginPath(); x.arc(px, py, r * .66, 3.5, 4.6); x.stroke();
}
// Handwerker im Raumanzug: weißer Anzug, Tornister mit Schlauch, Streifen in der Farbe des Gewerks
function spaceWorker(wx, wy, k, sw) {
  path(INK, () => x.roundRect(wx - 9, wy - 17.5, 7, 12, 2)); path("#aeb6c6", () => x.roundRect(wx - 8, wy - 16.5, 5, 10, 1.5)); circle(wx - 5.5, wy - 14, 1, Math.sin(time * 5 + wx) > 0 ? "#6dff8a" : "#2a7a3c");
  const arm = [[wx, wy - 13], [wx + 7, wy - 15 + sw * 5]];
  line([[wx + 7, wy - 15 + sw * 5], [wx + 10.5, wy - 20 + sw * 6]], "#7a7a7a", 2.2);
  for (const [c, w] of [[INK, 2.4], ["#eef2f8", 0]]) {
    line([[wx - 3.4, wy - 1], [wx, wy - 8], [wx + 3.4, wy - 1]], c, 4 + w);
    line([[wx, wy - 8], [wx, wy - 13.5]], c, 7.5 + w);
    line(arm, c, 3.4 + w);
  }
  line([[wx - 4.6, wy - .6], [wx - 2.4, wy - .6]], "#59637a", 2.6); line([[wx + 2.4, wy - .6], [wx + 4.6, wy - .6]], "#59637a", 2.6); // Stiefel
  rect(wx - 3.7, wy - 10, 7.4, 2.4, k.shirt); circle(arm[1][0], arm[1][1], 2, k.hat);
  circle(wx, wy - 20, 3.5, "#eebd96"); circle(wx + 1.4, wy - 20.3, .6, "#222");
  x.fillStyle = k.hat; x.beginPath(); x.arc(wx, wy - 20.8, 3.9, Math.PI, 0); x.fill(); // die Berufsmütze bleibt auf
  rect(wx - 4, wy - 15.6, 8, 1.8, "#c9d0dc"); bubble(wx, wy - 20.5, 6.4);
}
const TUBE = "#b9c3c6", BOOM = "#f2b705";
function drawScaffold(px, fy, hw, up) {
  const l = px - hw - 3, r = px + hw + 3, top = H - (H - fy) * up;
  for (let y = H, i = 0; y > top + 6; y -= 30, i++) { const y2 = Math.max(top, y - 30); line(i % 2 ? [[l, y], [r, y2]] : [[r, y], [l, y2]], INK, 2.6); line(i % 2 ? [[l, y], [r, y2]] : [[r, y], [l, y2]], TUBE, 1.2); if (i) { line([[l, y], [r, y]], INK, 4); line([[l, y], [r, y]], "#8a5a36", 2.4); } }
  for (const q of [l, r]) { line([[q, H], [q, top - 12 * up]], INK, 4); line([[q, H], [q, top - 12 * up]], TUBE, 2); rect(q - 5, H - 3, 10, 3, INK); }
  line([[l, top - 11 * up], [r, top - 11 * up]], TUBE, 1.4); // Geländer
}
// Turmdrehkran vor dem Haus: Betonfuß auf der Straße, Gittermast, Ausleger über dem Loch
function drawCrane(h, fy, hw, up) {
  const px = h.x, side = px < hw + 50 ? 1 : px > W - hw - 50 ? -1 : hash(px) < .5 ? 1 : -1; // Mast rechts oder links vom Loch
  const mx = px + side * (hw + 20), full = Math.max(34, h.y - h.r - 44), top = H - (H - full) * up, dir = -side;
  const bar = (pts, w) => { line(pts, INK, w + 2); line(pts, BOOM, w); };
  for (let y = H - 8, i = 0; y > top + 4; y -= 12, i++) line([[mx + (i % 2 ? 5 : -5), y], [mx + (i % 2 ? -5 : 5), Math.max(top, y - 12)]], BOOM, 1.3);
  bar([[mx - 5, H - 4], [mx - 5, top]], 2); bar([[mx + 5, H - 4], [mx + 5, top]], 2);
  rect(mx - 16, H - 10, 32, 10, INK); rect(mx - 14.5, H - 8.5, 29, 8.5, "#9a9c98"); // Betonfuß
  if (up < .98) return;
  const tip = px + dir * 9, back = mx - dir * 26;
  for (let q = Math.min(tip, back) + 5, i = 0; q < Math.max(tip, back) - 5; q += 8, i++) line([[q, top + (i % 2 ? -6 : 0)], [q + 8, top + (i % 2 ? 0 : -6)]], BOOM, 1);
  bar([[back, top], [tip, top]], 2); line([[back, top - 6], [tip, top - 6]], BOOM, 1.4);
  line([[tip, top - 6], [mx, top - 22], [back, top - 6]], "#d8dee0", 1.1); bar([[mx - 4, top - 6], [mx, top - 22], [mx + 4, top - 6]], 1.6); // Abspannung
  rect(back - 5, top - 2, 10, 12, INK); rect(back - 4, top - 1, 8, 10, "#6b6f78"); // Gegengewicht
  rect(mx + dir * 4 - 5, top + 1, 10, 10, INK); rect(mx + dir * 4 - 4, top + 2, 8, 8, "#e8531c"); rect(mx + dir * 4 - 3, top + 3, 6, 4, "#bfe6ff"); // Führerhaus
  rect(px - 4, top, 8, 4, INK); // Laufkatze
  line([[px, top + 3], [px, fy - 24]], INK, 2.6); line([[px, top + 3], [px, fy - 24]], "#e6e6e6", 1.2);
  rect(px - 3, fy - 26, 6, 5, "#c0392b");
  for (const d of [-1, 1]) line([[px, fy - 22], [px + d * hw, fy]], "#e6e6e6", 1.2);
}
function drawCrews() {
  for (const c of crews) {
    const { x: px, y: py, r } = c.h, k = KINDS[c.kind], p = c.t / c.dur;
    x.save();
    x.strokeStyle = "#ffd23f"; x.lineWidth = 2.5; x.setLineDash([6, 5]);
    x.beginPath(); x.arc(px, py, r + 4, -Math.PI / 2, -Math.PI / 2 + 6.283 * p); x.stroke(); x.setLineDash([]);
    x.restore();
    // Alles steht auf der Straße: niedrige Löcher bekommen ein Gerüst, hohe einen Baukran
    const hw = Math.max(r * .75, 15), fy = py + r * .62;
    if (fy > H - 150) drawScaffold(px, fy, hw, seg(c.t, 0, .8)); else drawCrane(c.h, fy, hw, seg(c.t, 0, 1));
    if (c.t < .7) continue; // erst steht das Gerät, dann kommen die Leute
    line([[px - hw, fy], [px + hw, fy]], "#8a5a36", 4);
    const workers = r > 26 ? 2 : 1;
    for (let i = 0; i < workers; i++) {
      const wx = px + (workers === 1 ? 0 : i ? hw * .45 : -hw * .45), wy = fy, sw = Math.sin(time * 11 + i * 2);
      if (CITIES[curCity].space) { spaceWorker(wx, wy, k, sw); continue; }
      line([[wx - 3, wy], [wx, wy - 7], [wx + 3, wy]], "#2d3550", 2.5);
      line([[wx, wy - 7], [wx, wy - 14]], k.shirt, 4.5);
      line([[wx, wy - 12], [wx + 6, wy - 15 + sw * 5]], "#eebd96", 2);
      line([[wx + 6, wy - 15 + sw * 5], [wx + 9, wy - 19 + sw * 6]], "#7a7a7a", 2);
      circle(wx, wy - 18, 3.6, "#eebd96");
      x.fillStyle = k.hat; x.beginPath(); x.arc(wx, wy - 19, 4.2, Math.PI, 0); x.fill();
    }
    text(k.icon, px, py - r - 9, 12);
  }
}
