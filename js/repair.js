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

function snapshotCity() { pcx.clearRect(0, 0, pristine.width, pristine.height); pcx.drawImage(city, 0, 0); holes = []; crews = []; }
function noteHole(px, py, r) { if ((mode === "ai" || mode === "cpu") && r >= 10) holes.push({ x: px, y: py, r, age: 0 }); }
// Einsturz verschiebt Haus und Ausgangsbild gleichermaßen
function sinkPristine(x0, w, d) {
  const px0 = Math.max(0, Math.round(x0 * RES)), pw = Math.min(pristine.width - px0, Math.round(w * RES));
  if (pw < 1) return;
  const img = pcx.getImageData(px0, 0, pw, (H - d) * RES);
  pcx.clearRect(px0, 0, pw, H * RES); pcx.putImageData(img, px0, d * RES);
  for (const h of holes) if (h.x >= x0 && h.x < x0 + w) h.y += d;
  holes = holes.filter(h => h.y < H - 12);
  crews = crews.filter(c => holes.includes(c.h));
}
function cutHole(h) {
  cx.strokeStyle = "#120d0d"; cx.lineWidth = 8;
  cx.globalCompositeOperation = "source-atop";
  cx.beginPath(); cx.arc(h.x, h.y, h.r + 3, 0, 7); cx.stroke();
  cx.globalCompositeOperation = "destination-out";
  cx.beginPath(); cx.arc(h.x, h.y, h.r, 0, 7); cx.fill();
  cx.globalCompositeOperation = "source-over";
}
function mend(h) {
  const R = h.r + 9;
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
  for (const o of holes) if (Math.hypot(o.x - h.x, o.y - h.y) < R + o.r + 10) cutHole(o); // Löcher daneben bleiben offen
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
function drawCrews() {
  for (const c of crews) {
    const { x: px, y: py, r } = c.h, k = KINDS[c.kind], p = c.t / c.dur;
    x.save();
    x.strokeStyle = "#ffd23f"; x.lineWidth = 2.5; x.setLineDash([6, 5]);
    x.beginPath(); x.arc(px, py, r + 4, -Math.PI / 2, -Math.PI / 2 + 6.283 * p); x.stroke(); x.setLineDash([]);
    x.restore();
    // Baukran: Gittermast auf dem Dach, Ausleger mit Gegengewicht, Seil und Haken, Plattform an Ketten
    const hw = Math.max(r * .75, 15), fy = py + r * .62, hb = buildings.find(o => px >= o.x && px < o.x + o.w), roof = hb ? hb.y : 0;
    if (roof < fy - 12 && hb) {
      const Y = "#f2b705", D = "#3a3a3a", dir = px < hb.x + hb.w / 2 ? 1 : -1, mx = dir > 0 ? hb.x + 12 : hb.x + hb.w - 14, top = roof - 38;
      line([[mx - 4, roof], [mx - 4, top]], Y, 1.8); line([[mx + 4, roof], [mx + 4, top]], Y, 1.8);
      for (let k = 0; k < 4; k++) line([[mx - 4, roof - k * 9.5], [mx + 4, roof - (k + 1) * 9.5], [mx - 4, roof - (k + 1) * 9.5]], Y, 1);
      line([[mx - 6, roof], [mx + 6, roof]], D, 3);
      const tip = px + dir * 7, back = mx - dir * 16;
      line([[back, top], [tip, top]], Y, 2.2); line([[mx, top - 12], [tip, top], [mx, top - 12], [back, top]], Y, 1); // Ausleger und Abspannung
      line([[mx - 4, top], [mx, top - 12], [mx + 4, top]], Y, 1.5);
      rect(Math.min(back, back - dir * 6) , top, 6, 7, "#6b6f78");   // Gegengewicht
      rect(mx - 4, top - 5, 8, 5, "#4a5260");                          // Führerhaus
      line([[px, top], [px, fy - 22]], "#e6e6e6", 1.6);                        // Seil
      rect(px - 3, fy - 24, 6, 4, "#c0392b");                          // Haken
      line([[px, fy - 22], [px - hw, fy]], "#e6e6e6", 1.2); line([[px, fy - 22], [px + hw, fy]], "#e6e6e6", 1.2);
    }
    line([[px - hw, fy], [px + hw, fy]], "#8a5a36", 4);
    const workers = r > 26 ? 2 : 1;
    for (let i = 0; i < workers; i++) {
      const wx = px + (workers === 1 ? 0 : i ? hw * .45 : -hw * .45), wy = fy, sw = Math.sin(time * 11 + i * 2);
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
