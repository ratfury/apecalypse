"use strict";
/* ---------- Marsianer: klein, grün, spucken gelben Giftschleim ---------- */
// Ein Treffer vergiftet (kein Wurf, kein Sprung), ein zweiter während der Vergiftung ist tödlich.
let martians = [], slime = [], martianT = 2;
const POISON = 3.5;
function resetMartians() { martians = []; slime = []; martianT = 2; }
const groundBelow = (px, from) => { for (let y = from; y < H - 4; y++) if (solid(px, y)) return y; return H; };

function spawnMartian() {
  const free = buildings.filter(b => b.alien && !martians.some(m => m.x >= b.x && m.x < b.x + b.w));
  if (!free.length) return;
  const b = pick(free), px = b.x + b.w * pick([.22, .78]), y = groundBelow(px, b.y - 2);
  if (y >= H - 4 || gorillas.some(g => Math.hypot(g.x - px, g.y - y) < 60)) return;
  martians.push({ x: px, y, t: rnd(0, 9), cd: rnd(2, 4), up: 0, open: 0 });
}
function spit(m) {
  // sie spucken auf beide Affen, auch quer über die Station
  const target = pick(gorillas.filter(g => !g.dead && Math.abs(g.x - m.x) < 800));
  if (!target) return;
  const dx = target.x - m.x + rnd(-14, 14), dy = target.y - 22 - (m.y - 24), T = clamp(Math.abs(dx) / 220, .9, 2.6);
  slime.push({ x: m.x, y: m.y - 24, vx: dx / T, vy: (dy - .5 * G * grav() * T * T) / T, age: 0, rest: 0 });
  m.open = .4; tone(260, 90, .2, "sawtooth", .08);
  if (isAI(target) && !target.jump && Math.random() < aiReflex().jump) { // der Computer weicht manchmal aus
    const dirs = [-1, 1].filter(d => { const to = neighbour(target, d); return to && to.y < H - 4 && to.y - target.y <= maxDrop(); });
    if (dirs.length) jump(target, pick(dirs));
  }
}
function poison(g) {
  if (g.poison > 0) return kill(g, false, undefined, true);
  g.poison = POISON; g.cd = g.cdMax = Math.max(g.cd, POISON); g.jumpCd = Math.max(g.jumpCd, 2);
  tone(180, 60, .5, "sawtooth", .15);
  say("slimeT", "slimeB");
}
function updateMartians(dt) {
  if (CITIES[curCity].id !== "mars" || isGuest()) return;
  foundrySmoke(dt);
  if ((martianT -= dt) <= 0) { martianT = rnd(2.5, 5); if (martians.length < 3) spawnMartian(); }
  martians = martians.filter(m => {
    m.t += dt; m.up = Math.min(1, m.up + dt * 2); m.open = Math.max(0, m.open - dt);
    if (!solid(m.x, m.y + 1)) { squash(m); return false; } // Boden weggesprengt
    if ((m.cd -= dt) <= 0) { m.cd = rnd(3.5, 6); spit(m); }
    return true;
  });
  slime = slime.filter(s => {
    if (s.rest) return (s.rest -= dt) > 0;
    s.age += dt; s.vy += G * grav() * dt; s.x += s.vx * dt; s.y += s.vy * dt;
    const g = gorillas.find(g => !g.dead && !g.shield && hits(g, s.x, s.y));
    if (g) { poison(g); return false; }
    if (s.age > .2 && solid(s.x, s.y)) s.rest = 1.6;
    return s.y < H && s.age < 6;
  });
}
function squash(m) { spray(m.x, m.y - 12, 14, "star"); tone(700, 200, .15, "square", .06); }
// Geschosse zermatschen Marsianer und fliegen weiter
function hitMartians(b) {
  martians = martians.filter(m => { if (Math.hypot(b.x - m.x, b.y - (m.y - 14)) > 16) return true; squash(m); return false; });
}
function martianShape(px, py, s, t, open) {
  x.save(); x.translate(px, py + Math.sin(t * 4) * 1.2 * s); x.scale(s, s);
  line([[-4, 0], [-3, -8]], "#3f9a34", 3); line([[4, 0], [3, -8]], "#3f9a34", 3);
  x.fillStyle = "#58c446"; x.beginPath(); x.ellipse(0, -12, 6, 8, 0, 0, 7); x.fill();
  line([[-5, -13], [-11, -9 + Math.sin(t * 6) * 3]], "#58c446", 2.4); line([[5, -13], [11, -9 - Math.sin(t * 6) * 3]], "#58c446", 2.4);
  for (const d of [-1, 1]) { line([[d * 4, -29], [d * 8, -37 + Math.sin(t * 5 + d) * 1.5]], "#3f9a34", 1.4); circle(d * 8, -38 + Math.sin(t * 5 + d) * 1.5, 2.2, "#ffe135"); }
  x.fillStyle = "#6fd455"; x.beginPath(); x.ellipse(0, -24, 10.5, 8.5, 0, 0, 7); x.fill();
  for (const d of [-1, 1]) { x.fillStyle = "#101820"; x.beginPath(); x.ellipse(d * 4.4, -25, 3.6, 2.4, d * .45, 0, 7); x.fill(); circle(d * 4.4 - 1, -26, .8, "#fff"); }
  if (open) { circle(0, -19, 2.8, "#1c3a18"); circle(0, -18.4, 1.7, "#ffe135"); } else line([[-2.5, -19], [2.5, -19]], "#1c3a18", 1);
  x.restore();
}
function drawMartians() {
  for (const m of martians) martianShape(m.x, m.y + 30 * (1 - m.up), 1, m.t, m.open > 0);
  for (const s of slime) {
    if (s.rest) { x.globalAlpha = Math.min(1, s.rest); x.fillStyle = "#e8e020"; x.beginPath(); x.ellipse(s.x, s.y, 9, 3, 0, 0, 7); x.fill(); x.globalAlpha = 1; continue; }
    const v = Math.hypot(s.vx, s.vy) || 1;
    for (let i = 3; i >= 0; i--) circle(s.x - s.vx / v * i * 6, s.y - s.vy / v * i * 6, 5 - i, i ? "#c8d818" : "#f4ee30");
    circle(s.x - 1.5, s.y - 1.5, 1.4, "#fffbd0");
  }
}
// gelbe Tropfen am vergifteten Affen
function drawPoison(g) {
  for (let i = 0; i < 5; i++) { const f = (time * 1.4 + i * .2) % 1; circle(g.x - 14 + i * 7, g.y - 40 + f * 34, 2.8 * (1 - f * .5), "#e8e020"); }
  text("☣ " + Math.ceil(g.poison), g.x, g.y - 58, 13, "#eaff40");
}
