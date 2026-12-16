"use strict";
/* ---------- Waffen ---------- */
// r = Kraterradius, cd = Nachladen in s, wind/grav = Einfluss, speed = Abschussfaktor
const WEAPONS = [
  { r: 14, cd: 0.6, wind: 1,   grav: 1,   speed: 1,   color: "#ffe135" }, // 0 Banane: nur zum Anfang, kaum Schaden
  { r: 55, cd: 1.4,   wind: .25, grav: 1.15, speed: .9, color: "#7d8794" }, // 1 Schwere Rakete
  { r: 20, cd: 1.1, wind: 1,   grav: 1,   speed: 1,   color: "#ff7ac8" }, // 2 Mehrfachrakete
  { r: 34, cd: 1.3,   wind: 0,   grav: 1,   speed: .7,  color: "#e8eef5", reload: 30 }, // 3 Marschflugkörper: sucht sein Ziel (js/missile.js), alle 30 Sekunden einer
  { r: 18, cd: 1.3,   wind: 1,   grav: 1,   speed: 1,   color: "#ff8c1a" }, // 4 Streubombe
  { r: 28, cd: 0.9,   wind: .8,  grav: 1,   speed: 1,   color: "#5be37a" }, // 5 Springbombe
  { r: 40, cd: 1.3,   wind: .6,  grav: 1,   speed: 1,   color: "#c07a45" }, // 6 Bohrbombe
  { r: 22, cd: 2,   wind: .5,  grav: 1.1, speed: .95, color: "#e8341c" }, // 7 Erdbebenbombe
  { r: 6,  cd: 2.2, wind: .2,  grav: .55, speed: 1.35, color: "#ffd23f" }, // 8 Minigun
  { r: 30, cd: 0.6, wind: 1,   grav: 1,   speed: 1,   color: "#ffe135" }, // 9 Standardrakete
  { r: 5,  cd: 2.4, wind: .5,  grav: 1,   speed: .8,  color: "#ff7a1a", drag: .8, life: 2.1, reach: 430, blast: 34 }, // 10 Flammenwerfer: kurze Reichweite, setzt alles in Brand
  { r: 44, cd: 1.5, wind: .4,  grav: 1.1, speed: .9,  color: "#8fae4a" }, // 11 Handgranate: springt, rollt und geht nach FUSE Sekunden hoch
  { r: 30, cd: 2,   wind: 0,   grav: 1.6, speed: .8,  color: "#c9d06a", thrust: 680 }, // 12 Bazooka: zündet durch und fliegt einen flachen Bogen, schlägt hinter der Wand noch einmal ein
  { r: 17, cd: 1.9, wind: 1,   grav: 1,   speed: 1,   color: "#ffe135", blast: 34 }, // 13 Bananen-Mehrfachwerfer: acht Bananen kurz hintereinander
];
const BURST = 18, LETHAL = 4; // Kugeln je Feuerstoß, Treffer bis zum Tod
// life = so viele Sekunden fliegt es höchstens, reach = weiter kommt der Computer damit nicht, blast = Wirkung, mit der er rechnet. Dauerfeuer und Flammenwerfer: js/arms.js
function shootBullet(g) {
  const b = launch(g, g.angle + rnd(-2.2, 2.2), g.power * rnd(.97, 1.03), 8);
  b.seen = g.burst < BURST; // der Computer weicht nur einmal je Feuerstoß aus
  b.px = b.x; b.py = b.y;
  bananas.push(b);
  g.throwT = .12; tone(190, 60, .05, "sawtooth", .05);
}
// kleine Löcher statt großer Explosion
function bulletHit(b) {
  const hit = windows.filter(w => w.n > 0 && roomDist(w, b.x, b.y) < 5);
  crater(b.x, b.y, WEAPONS[8].r);
  spray(b.x, b.y, 3, "rubble", 120);
  for (const w of hit) {
    casualty();
    if (MILD) umbrella(w);
    else {
      if (gore) spray(w.x, w.y, gore * 6, "blood", 130);
      addPart({ kind: "tenant", x: w.x, y: w.y, vx: rnd(-60, 60), vy: -80, life: 6, rot: 0, size: 5 });
    }
  }
}
function bulletGorilla(g, b) {
  if (gore) spray(b.x, b.y, gore * 7, "blood", 160); else spray(b.x, b.y, 4, "star", 120);
  tone(150, 90, .08, "square", .08);
  if (g.hostage > 0) return sacrifice(g);
  if (++g.lead >= LETHAL) kill(g, false, b.owner);
}
const weaponR = b => (b.mini ? 18 : WEAPONS[b.w].r) * mutant();

// Normale der Gebäudekante, damit die Springbombe richtig abprallt
function bounce(b, keep = .72) {
  let nx = 0, ny = 0;
  for (let dx = -6; dx <= 6; dx += 2) for (let dy = -6; dy <= 6; dy += 2) if (solid(b.x + dx, b.y + dy)) { nx -= dx; ny -= dy; }
  const len = Math.hypot(nx, ny);
  if (!len) { nx = 0; ny = -1; } else { nx /= len; ny /= len; }
  const dot = b.vx * nx + b.vy * ny;
  if (dot < 0) { b.vx = (b.vx - 2 * dot * nx) * keep; b.vy = (b.vy - 2 * dot * ny) * keep; }
  for (let i = 0; i < 20 && solid(b.x, b.y); i++) { b.x += nx; b.y += ny; }
  b.bounces++; tone(220, 480, .12, "triangle", .08);
}
// Erdbebenbombe: das Haus sackt ein, Nachbarn etwas weniger
function collapse(i, d) {
  share("collapse", [i, d]);
  const b = buildings[i];
  if (!b) return;
  const img = cx.getImageData(b.x * RES, 0, b.w * RES, (H - d) * RES);
  cx.clearRect(b.x, 0, b.w, H);
  cx.putImageData(img, b.x * RES, d * RES);
  sinkPristine(b.x, b.w, d);
  refreshMask(b.x, 0, b.w, H);
  const inside = o => o.x >= b.x && o.x < b.x + b.w;
  b.y += d;
  for (const w of windows) if (inside(w)) {
    w.y += d; w.panic = 2.5;
    if (w.y > H - 12 && w.n > 0) { casualty(w.n); w.n = 0; w.alive = false; }
  }
  stains = stains.filter(o => !inside(o));
  graves = graves.filter(o => !inside(o));
}
// Manchmal gibt nach einem Treffer ein Stück vom Haus nach
let pending = [];
function maybeCrumble(px, r) {
  const b = buildings.find(b => px >= b.x && px < b.x + b.w);
  if (!b || r < 18 || Math.random() > .3) return;
  pending.push({ by: culprit, b, left: px < b.x + b.w / 2, t: .6, d: rnd(30, 62) | 0 });
  tone(70, 40, .7, "sawtooth", .12);
}
function crumble(x0, w, d) {
  share("crumble", [x0, w, d]);
  x0 = Math.max(0, Math.round(x0)); w = Math.min(CW - x0, Math.round(w));
  if (w < 4) return;
  const img = cx.getImageData(x0 * RES, 0, w * RES, (H - d) * RES);
  cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(x0 * RES, 0, w * RES, H * RES); cx.putImageData(img, x0 * RES, d * RES); cx.restore();
  sinkPristine(x0, w, d);
  refreshMask(x0, 0, w, H);
  const inside = o => o.x >= x0 && o.x < x0 + w;
  for (const r of windows) if (inside(r)) {
    r.y += d; r.panic = 2.5;
    if (r.y > H - 12 && r.n > 0) { casualty(r.n); r.n = 0; r.alive = false; }
  }
  stains = stains.filter(o => !inside(o));
  graves = graves.filter(o => !inside(o));
}
function updatePending(dt) {
  pending = pending.filter(c => {
    if ((c.t -= dt) > 0) { if (Math.random() < .5) spray(c.b.x + (c.left ? .25 : .75) * c.b.w, c.b.y + rnd(0, 40), 1, "rubble", 60); return true; }
    const half = c.b.w / 2, x0 = c.left ? c.b.x : c.b.x + half;
    culprit = c.by; crumble(x0, half, c.d); culprit = null;
    for (let i = 0; i < 3; i++) spray(x0 + rnd(0, half), Math.min(H - 12, c.b.y + c.d), 10, "rubble", 200);
    boom(.3); shake = .7;
    return false;
  });
}
function quake(px) {
  const i = buildings.findIndex(b => px >= b.x && px < b.x + b.w);
  if (i < 0) return;
  for (const [k, d] of [[i - 1, 35], [i, 95], [i + 1, 35]]) if (buildings[k]) {
    const b = buildings[k];
    collapse(k, d);
    spray(b.x + b.w / 2, Math.min(H - 10, b.y), 20, "rubble", 220);
  }
  boom(.5); shake = 1.2;
}
// Was passiert, wenn ein Geschoss ein Gebäude (oder einen Affen) trifft
function impact(b) {
  const victim = explode(b.x, b.y, weaponR(b));
  if (b.w === 12) pierce(b);
  if (b.w === 7) quake(b.x); else maybeCrumble(b.x, weaponR(b));
  return victim;
}
// liefert false, wenn das Geschoss weg ist
function hitWall(b) {
  if (b.w === 11) { settle(b); return true; }
  if (b.w === 5 && b.bounces < 3) { bounce(b); return true; }
  if (b.w === 6 && !b.drill) {
    const v = Math.hypot(b.vx, b.vy) || 1;
    b.drill = 55; b.vx *= 170 / v; b.vy *= 170 / v; boom(.1);
    return true;
  }
  report(impact(b));
  return false;
}
function split(b) {
  tone(900, 300, .15);
  return [-130, -65, 0, 65, 130].map(dv => ({ ...b, mini: true, vx: b.vx + dv, vy: b.vy - Math.abs(dv) * .3, px: b.x, py: b.y }));
}
