"use strict";
/* ---------- Ausweichen ---------- */
function roofAt(px) { let y = 0; while (y < H && !solid(px, y)) y++; return y; }
// Landeplatz auf dem Nachbardach links (-1) oder rechts (1)
function neighbour(g, dir) {
  const i = buildings.findIndex(b => g.x >= b.x && g.x < b.x + b.w), b = buildings[i + dir];
  if (!b) return null;
  const px = b.x + b.w / 2;
  if (gorillas.some(o => o !== g && !o.dead && Math.abs(o.x - px) < 30)) return null;
  return { x: px, y: roofAt(px) };
}
function jump(g, dir) {
  if (isGuest()) return ask(dir < 0 ? "jl" : "jr", g);
  if (state !== "play" || g.dead || g.jump || g.jumpCd > 0 || g.vy > 0) return;
  const to = neighbour(g, dir);
  if (!to) return;
  g.jumpDir = dir; noteJump(g);
  g.jump = { x0: g.x, y0: g.y, x1: to.x, y1: to.y, t: 0 }; g.jumpCd = 2;
  tone(200, 600, .2, "triangle");
}
function jumpArc(j) {
  const slow = Math.sqrt(grav());
  return { k: Math.min(1, j.t / (.55 / slow)), peak: Math.max(30, Math.min(j.y0, j.y1) - 70 / slow) };
}
function fly(g, dt) {
  const j = g.jump; j.t += dt;
  const { k, peak } = jumpArc(j);
  g.x = j.x0 + (j.x1 - j.x0) * k;
  g.y = (1 - k) * (1 - k) * j.y0 + 2 * k * (1 - k) * peak + k * k * j.y1;
  if (k === 1) { g.jump = null; if (j.y1 >= H - 4 || j.y1 - j.y0 > maxDrop()) kill(g, true); }
}
function darken(px, py) {
  share("darken", [px, py]);
  const r = windows.find(o => o.n > 0 && Math.abs(o.x - px) < 1 && Math.abs(o.y - py) < 1);
  if (r) { r.n--; r.alive = r.n > 0; r.panic = 2.5; }
}
function addPart(p) { share("addPart", [p]); parts.push({ ...p }); }
// Einmal pro Leben: ein Mieter als Kugelfang
function hostage(g) {
  if (isGuest()) return ask("shield", g);
  if (state !== "play" || g.dead || g.shieldUsed) return;
  if (MILD) { g.shieldUsed = true; g.hostage = 3; tone(300, 200, .2, "triangle", .07); say("shieldT", "shieldB", 1.5); return; }
  const free = windows.filter(w => w.alive);
  if (!free.length) return;
  const w = free.reduce((a, b) => Math.hypot(a.x - g.x, a.y - g.y) < Math.hypot(b.x - g.x, b.y - g.y) ? a : b);
  g.shieldUsed = true; g.hostage = 3;
  darken(w.x, w.y);
  tone(800, 1200, .3, "triangle", .07);
  say("shieldT", "shieldB", 1.5);
}
function sacrifice(g) {
  g.hostage = 0; g.shield = .8;
  if (MILD) { spray(g.x, g.y - 20, 18, "star", 160); boom(.15); say("caughtT", "caughtB"); return; }
  casualty();
  if (gore) { spray(g.x, g.y - 20, gore * 20, "blood", 200); if (gore === 2) spray(g.x, g.y - 20, 4, "limb", 220); }
  boom(.15);
  say("caughtT", "caughtB");
}
// Wo und wann schlägt ein Geschoss ein?
function impactOf(b, g) {
  const s = { ...b };
  for (let i = 1; i <= 90; i++) {
    step(s, 1 / 60);
    if (hits(g, s.x, s.y) || (!s.free && s.age > .08 && solid(s.x, s.y))) return { x: s.x, y: s.y, eta: i / 60 };
    if (s.free && !solid(s.x, s.y)) s.free = false;
  }
  return null;
}
// Der Computer sieht eine Banane kommen und reagiert manchmal. Auch ein Einschlag neben ihm zählt.
function aiDodge(g) {
  for (const b of bananas) {
    if (b.owner === g.p || b.seen) continue;
    // die Handgranate zählt erst, wenn der Zünder fast abgelaufen ist
    if (b.w === 11 && FUSE - b.age > .7) continue;
    const hit = b.w === 11 ? { x: b.x, y: b.y, eta: FUSE - b.age } : impactOf(b, g), r = WEAPONS[b.w].r;
    if (!hit || hit.eta > .6 || Math.hypot(hit.x - g.x, hit.y - (g.y - 18)) > r + 16) continue;
    b.seen = true;
    const roll = Math.random(), k = aiReflex();
    // nur dorthin, wo er überlebt, am liebsten weg vom Einschlag
    const dirs = [-1, 1].map(d => ({ d, to: neighbour(g, d) })).filter(o => o.to && o.to.y < H - 4 && o.to.y - g.y <= maxDrop() && Math.hypot(o.to.x - hit.x, o.to.y - 18 - hit.y) > r + 14)
      .sort((u, v) => Math.abs(v.to.x - hit.x) - Math.abs(u.to.x - hit.x));
    if (roll < k.jump && dirs.length && !g.jump && g.jumpCd <= 0) jump(g, dirs[0].d);
    else if (roll < k.jump + k.shield) hostage(g);
  }
}
// Zwei Bananen, die sich in der Luft treffen, gehen beide hoch
function fruitSalad() {
  for (let i = 0; i < bananas.length; i++) for (let k = i + 1; k < bananas.length; k++) {
    const a = bananas[i], b = bananas[k];
    if (a.owner === b.owner || (a.w === 8 && b.w === 8) || a.w === 10 || b.w === 10) continue;
    // kleinster Abstand während des letzten Zeitschritts, damit schnelle Bananen nicht durchrutschen
    const x0 = a.px - b.px, y0 = a.py - b.py, dx = a.x - b.x - x0, dy = a.y - b.y - y0;
    const t = clamp(-(x0 * dx + y0 * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if (Math.hypot(x0 + dx * t, y0 + dy * t) > 18) continue;
    bananas.splice(k, 1); bananas.splice(i, 1);
    say("saladT", "saladB");
    explode((a.x + b.x) / 2, (a.y + b.y) / 2, 28);
    return;
  }
}
