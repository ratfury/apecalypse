"use strict";
/* ---------- Schicksal: Gleichstand und Katastrophen ---------- */
// fate und sudden gehen online mit dem Spielstand zum Gast; gerechnet wird nur beim Gastgeber.
let fate = null, fateAt = -1; // laufende Katastrophe; fateAt = Restzeit, bei der sie beginnt
let sudden = null;            // Sudden Death: { kind: "quake" | "wind", t, next, over, at }
let civBy = [0, 0], culprit = null; // Opfer je Affe; culprit = wessen Geschoss gerade einschlägt
function casualty(n = 1) { civ += n; if (culprit !== null) civBy[culprit] += n; }

// Nur lokal zum Ausprobieren: ?test&draw=civ|quake|wind beginnt 0:0 mit 5 Sekunden, ?test&fate=tornado|flood|tsunami|fire|reactor|quake
const TRY = TEST ? new URLSearchParams(location.search) : new URLSearchParams();
const FATES = { tornado: 9, flood: 14, tsunami: 8, fire: 24, reactor: 18, quake: 13 }, WARN = 3; // Dauer und Vorwarnung in Sekunden
// Im Binnenland (inland) gibt es kein Meer, also weder Tsunami noch Springflut
const fatesHere = () => Object.keys(FATES).filter(k => !CITIES[curCity].inland || (k !== "tsunami" && k !== "flood"));
function resetFate() {
  fate = sudden = culprit = null; falling = []; civBy = [0, 0]; fateAt = -1;
  if (TRY.has("draw")) { score[0] = 0; left = 5; }
  if (TRY.has("fate")) { left = 40; fateAt = 38; return; }
  // im ersten Level bleibt es ruhig, ohne Luft und Wasser auch
  if (CITIES[curCity].space || (mode === "ai" && !wins) || TEST) return;
  if (Math.random() < .4) fateAt = rnd(45, 100);
}

/* ---------- Einstürzende Häuser ---------- */
// Ein Haus fährt sichtbar in sich zusammen, Stück für Stück, mit Staubwolke am Fuß
let falling = [];
const standing = () => buildings.map((b, i) => i).filter(i => buildings[i].x < W - 20 && buildings[i].y < H - 70 && !falling.some(f => f.i === i));
function topple(i, d) {
  const b = buildings[i];
  falling.push({ i, rest: Math.min(d, H - 34 - b.y) | 0, tick: .35 }); // kurz knirschen, dann fällt es
  for (let k = 0; k < 5; k++) spray(b.x + rnd(.1, .9) * b.w, b.y + rnd(4, 40), 3, "rubble", 110);
  tone(95, 38, 1.1, "sawtooth", .12); shake = Math.max(shake, .5);
}
function updateFalling(dt) {
  falling = falling.filter(f => {
    const b = buildings[f.i];
    if (!b) return false;
    shake = Math.max(shake, .3);
    if ((f.tick -= dt) > 0) return true;
    f.tick = .045;
    const d = Math.min(8, f.rest); f.rest -= d;
    if (d > 0) {
      const on = o => o >= b.x && o < b.x + b.w;
      for (const g of gorillas) { // wer oben steht, fährt heil mit nach unten
        if (g.jump) { if (on(g.jump.x1)) g.jump.y1 += d; }
        else if (!g.dead && on(g.x)) { g.y += d; g.vy = g.fall = 0; }
      }
      collapse(f.i, d);
    }
    const px = b.x + Math.random() * b.w;
    spray(px, H - 10, 3, "smoke", 130); spray(b.x + Math.random() * b.w, H - 14, 3, "rubble", 240);
    if (Math.random() < .5) spray(px, b.y + 4, 2, "rubble", 160);
    for (const py of [H - 12, b.y]) addPart({ kind: "smoke", x: b.x + Math.random() * b.w, y: Math.min(H - 12, py), vx: rnd(-70, 70), vy: rnd(-45, -10), life: rnd(1, 2.2), rot: 0, size: rnd(8, 15) });
    if (f.rest > 0) return true;
    boom(.4); shake = Math.max(shake, .8);
    for (let k = 0; k < 8; k++) spray(b.x + b.w * k / 7, H - 12, 4, k % 2 ? "smoke" : "rubble", 260);
    return false;
  });
}

/* ---------- Gleichstand ---------- */
function tieBreak() {
  const want = TRY.get("draw"), [a, b] = civBy;
  // Es zählt, wer mehr Opfer verursacht hat. Auch da Gleichstand: dann eben Sudden Death
  if (a !== b && (want ? want === "civ" : Math.random() < .5)) return endMatch(a > b ? 0 : 1);
  const kind = CITIES[curCity].space || want === "quake" || (want !== "wind" && Math.random() < .5) ? "quake" : "wind"; // ohne Luft kein Sturm
  sudden = { kind, t: 0, next: .8, over: 0, at: -1 };
  if (kind === "wind" && Math.abs(wind) < 30) wind = wind < 0 ? -30 : 30;
  say("suddenT", kind === "quake" ? "suddenQ" : "suddenW", 3);
  tone(220, 880, .8, "sawtooth", .08);
  if (kind === "quake") { boom(.5); shake = 1; }
}
function updateSudden(dt) {
  const s = sudden;
  s.t += dt;
  if (s.over > 0) { // der entscheidende Treffer darf noch kurz wirken
    if ((s.over -= dt) <= 0) { if (score[0] !== score[1]) endMatch(); else s.over = 0; }
    return;
  }
  if (s.t > 75) return endMatch(civBy[0] === civBy[1] ? undefined : civBy[0] > civBy[1] ? 0 : 1); // irgendwann ist Schluss
  if ((s.next -= dt) > 0) return;
  if (s.kind === "wind") {
    s.next = 3;
    const v = Math.min(170, Math.abs(wind) + 14);
    wind = Math.round(v * Math.sign(wind) * (Math.random() < .15 ? -1 : 1));
    tone(300, 140, 1.2, "sine", .05);
  } else {
    s.next = Math.max(1.4, 3.6 - s.t * .07);
    const up = standing();
    if (up.length) topple(pick(up), rnd(50, 110));
  }
}
// zählt ein Treffer noch? Nach dem entscheidenden nur, was im selben Augenblick passiert
const decided = () => !!sudden && sudden.over > 0 && sudden.at !== time;
function suddenHit() { if (sudden && !sudden.over) { sudden.over = 1.6; sudden.at = time; } }

/* ---------- Katastrophen ---------- */
function startFate(kind) {
  fate = { kind, t: -WARN, dir: Math.random() < .5 ? 1 : -1, seed: Math.random() * 99, swim: [], rooms: [], x: 0, tick: 0, hit: 2 + (Math.random() * 3 | 0) };
  say(`f_${kind}T`, `f_${kind}B`, 3.2);
  for (let i = 0; i < 3; i++) setTimeout(() => tone(440, 720, .5, "sawtooth", .05), i * 600);
}
// Wasserhöhe über der Straße an einer Stelle
function waterAt(px) {
  if (!fate || fate.t <= 0) return 0;
  if (fate.kind === "flood") return 84 * seg(fate.t, 0, 3.5) * (1 - seg(fate.t, 10.5, 14));
  if (fate.kind !== "tsunami") return 0;
  const d = (fate.x - px) * fate.dir; // Abstand hinter der Wellenfront
  return d < 0 ? 0 : d < 70 ? 178 * seg(d, 0, 70) : 178 * (1 - .72 * seg(d, 70, 330)) * (1 - seg(d, 330, 820));
}
const inWater = b => { const h = waterAt(b.x); return h > 4 && b.y > H - h; };
// kleiner Schaden ohne Explosion, niemand ist schuld
function wreck(px, py, r) {
  for (const w of windows) if (w.n > 0 && !w.court && roomDist(w, px, py) < r * .75) flee(w, 1);
  crater(px, py, r);
  spray(px, py, 9, "rubble", 260);
}
// Das Zimmer leert sich: Manche erwischt es, die anderen schweben am Schirm davon
function flee(w, risk, quiet) {
  const n = w.n;
  for (let i = 0; i < n; i++) { if (CG || Math.random() < risk) casualty(); darken(w.x, w.y); }
  if (n && !quiet && parts.length < 300) addPart({ kind: "jumper", style: "brolly", x: w.x, y: w.y, vx: rnd(-55, 55), vy: -90, life: 12, rot: 0, size: 5, look: Math.random() * 12 | 0, running: false });
}
// Affen bewegen sich nie von allein: Wer nicht rechtzeitig springt, den erwischt es. Im Sprung ist man sicher.
function perish(g, line) { if (!g.dead && !g.jump && !g.shield) kill(g, false, undefined, false, line); }
// Nur der Computer weicht selbst aus, und auch nicht immer
function aiFlee(g, gap) {
  if (!isAI(g) || g.dead || g.jump || g.jumpCd > 0 || gap < 0 || gap > 48 || g.fled === fate.seed) return;
  g.fled = fate.seed; // ein Versuch je Katastrophe
  if (Math.random() > .75) return;
  const dirs = [-fate.dir, fate.dir].filter(d => { const to = neighbour(g, d); return to && to.y < H - 4 && to.y - g.y <= maxDrop(); }); // am liebsten drüber hinweg
  if (dirs.length) jump(g, dirs[0]);
}
const burnable = w => !w.big && !w.court && !w.alien && !w.burnt && w.x < W && w.y < H - 10 && solid(w.x, w.y);
function ignite(w) {
  w.burnt = true;
  fate.rooms.push({ x: w.x, y: w.y, w: w.w, h: w.h, t: 0 });
  flee(w, .35);
  tone(180, 60, .4, "sawtooth", .04);
}
// ausgebranntes Zimmer: schwarz auf der Stadt und auf dem Ausgangsbild der Handwerker
function char(px, py, w, h) {
  share("char", [px, py, w, h]);
  for (const c of [cx, pcx]) {
    c.save(); c.setTransform(RES, 0, 0, RES, 0, 0); c.globalCompositeOperation = "source-atop";
    const g = c.createLinearGradient(0, py - h / 2 - 12, 0, py + h / 2); g.addColorStop(0, "#0a060600"); g.addColorStop(.25, "#0a0606e8"); g.addColorStop(1, "#1a0f0cd8");
    c.fillStyle = g; c.fillRect(px - w / 2 - 1, py - h / 2 - 12, w + 2, h + 13);
    c.restore();
  }
  for (const r of windows) if (Math.abs(r.x - px) < 1 && Math.abs(r.y - py) < 1) { r.n = 0; r.alive = false; r.burnt = true; }
  refreshMask(px - w / 2 - 2, py - h / 2 - 13, w + 4, h + 15);
}
function updateFate(dt) {
  updateFalling(dt);
  if (sudden) updateSudden(dt);
  if (state !== "play") return;
  if (!fate) { if (!sudden && left <= fateAt) { fateAt = -1; startFate(TRY.get("fate") in FATES ? TRY.get("fate") : pick(fatesHere())); } return; }
  const f = fate, was = f.t;
  f.t += dt;
  if (f.t < 0) { if (f.kind === "tsunami" || f.kind === "flood" || f.kind === "quake") shake = Math.max(shake, .12); return; }
  if (f.t > FATES[f.kind]) { fate = null; return; }
  const beat = s => (f.tick -= dt) <= 0 && !!(f.tick = s);
  if (f.kind === "tornado") {
    const p = f.t / FATES.tornado * (W + 260) - 130 + Math.sin(f.t * 2.1 + f.seed) * 34;
    f.x = f.dir > 0 ? p : W - p;
    for (const b of bananas) { // saugt Geschosse an und schleudert sie herum
      const dx = f.x - b.x, d = Math.abs(dx);
      if (d < 130 && !b.drill) { b.vx += Math.sign(dx) * (130 - d) * 14 * dt; b.vy -= (130 - d) * 9 * dt; }
    }
    for (const g of gorillas) { aiFlee(g, (g.x - f.x) * f.dir - 24); if (Math.abs(g.x - f.x) < 20) perish(g, "f_deadAir"); }
    if (beat(.34) && f.x > 8 && f.x < W - 8) {
      const top = roofAt(f.x);
      if (top < H - 30) wreck(f.x, top + 3, rnd(8, 14));
      tone(rnd(70, 110), 50, .4, "sawtooth", .05);
    }
  } else if (f.kind === "flood" || f.kind === "tsunami") {
    if (f.kind === "tsunami") {
      f.x = f.dir > 0 ? f.t * 235 - 60 : W + 60 - f.t * 235;
      if (f.t > .3 && was <= .3) { boom(.4); shake = .9; }
      // die Wucht drückt ein paar Häuser ein
      for (const [i, b] of buildings.entries()) if (b.x < W && !f.rooms.includes(i) && (f.x - b.x - b.w / 2) * f.dir > 0) { f.rooms.push(i); if (buildings[i].y < H - 70 && (f.rooms.length === f.hit || Math.random() < .3)) topple(i, rnd(45, 90)); }
    }
    if (beat(.15)) for (const w of windows) if (w.n > 0 && w.x < W && !w.court && H - waterAt(w.x) < w.y) {
      if (f.swim.length < 16) f.swim.push({ x: w.x + rnd(-10, 10), v: rnd(6, 20) * (Math.random() < .5 ? -1 : 1), look: Math.random() * 12 | 0 });
      flee(w, .25, true);
      spray(w.x, H - waterAt(w.x), 2, "star", 70);
    }
    for (const s of f.swim) s.x += (s.v + wind * .2 + (f.kind === "tsunami" && waterAt(s.x) > 20 ? f.dir * 60 : 0)) * dt;
    f.swim = f.swim.filter(s => s.x > -20 && s.x < W + 20);
    for (const g of gorillas) {
      const under = g.y > H - waterAt(g.x) + 8;
      if (f.kind === "tsunami") { // nur die Wellenfront reißt mit, man kann darüber springen
        const d = (f.x - g.x) * f.dir;
        if (H - g.y < 178) aiFlee(g, -d + 20);
        if (under && d < 120) perish(g, "f_deadWater");
      } else { // die Springflut steigt langsam: zwei Sekunden Zeit, trockene Füße zu bekommen
        g.wet = under && !g.dead && !g.jump ? (g.wet || 0) + dt : 0;
        if (under) aiFlee(g, 0);
        if (g.wet > 2) { g.wet = 0; perish(g, "f_deadWater"); }
      }
    }
  } else if (f.kind === "fire") {
    const open = windows.filter(burnable);
    if (!f.lit) { f.lit = true; for (let i = 0; i < 3 && open.length; i++) ignite(open.splice(Math.random() * open.length | 0, 1)[0]); }
    if (beat(1.5) && f.t < 15 && f.rooms.length) { // springt aufs nächste Zimmer über
      const from = pick(f.rooms), near = open.filter(w => !w.burnt && Math.hypot(w.x - from.x, (w.y - from.y) * (w.y < from.y ? .8 : 1.6)) < 85);
      if (near.length) ignite(pick(near));
    }
    f.rooms = f.rooms.filter(r => { if ((r.t += dt) < 6.5) return true; char(r.x, r.y, r.w, r.h); return false; });
    if (f.t > 15 && !f.rooms.length) fate = null;
  } else if (f.kind === "quake") { // Erdstöße, alle paar Sekunden stürzt ein Haus ein
    shake = Math.max(shake, .22);
    if (f.t < 10.5 && beat(2.3)) { const up = standing(); if (up.length) topple(pick(up), rnd(70, 150)); }
  } else if (f.kind === "reactor" && beat(rnd(.08, .5))) tone(1900, 1500, .03, "square", .03); // Geigerzähler
}
// Verstrahlte Bananen: größere Krater
const mutant = () => fate?.kind === "reactor" && fate.t > 0 ? 1.5 : 1;
// Flammen und Gischt rechnet jede Seite selbst
function roomFx(r) {
  const k = Math.min(1, r.t * 1.5);
  if (Math.random() < .5 * k) parts.push({ kind: "fire", x: r.x + rnd(-.42, .42) * r.w, y: r.y + r.h * rnd(-.1, .45), vx: rnd(-9, 9) + wind * .1, vy: rnd(-95, -45), life: rnd(.4, .9), rot: 0, size: rnd(3, 5.5) });
  if (Math.random() < .07) parts.push({ kind: "smoke", x: r.x, y: r.y - r.h * .5, vx: wind * .3, vy: rnd(-40, -20), life: rnd(1.2, 2.4), rot: 0, size: rnd(4, 7) });
}
function fateFx() {
  if (!fate || state !== "play") return;
  if (fate.kind === "fire") fate.rooms.forEach(roomFx);
  if (fate.kind === "tsunami" && fate.t > 0 && Math.random() < .7) parts.push({ kind: "star", x: fate.x - fate.dir * rnd(20, 60), y: H - rnd(120, 180), vx: fate.dir * rnd(40, 160), vy: rnd(-160, -40), life: rnd(.2, .5), rot: 0, size: 2 });
}

/* ---------- Zeichnen ---------- */
// hinter der Stadt: Kühltürme am Horizont
function drawFateSky() {
  if (fate?.kind !== "reactor") return;
  const k = seg(fate.t, -WARN, -WARN + 1.5) * (1 - seg(fate.t, 16, 18)), night = phase === "night";
  x.save(); x.globalAlpha = k;
  rect(0, 0, W, H, grad(0, 0, 0, H, ["#5aff3a00", "#7dff4a44", "#b8ff5a77"]));
  for (const [px, s] of [[610, 1], [712, .8]]) {
    const top = 250 - 40 * s;
    for (let i = 0; i < 9; i++) { const f = (time * .09 + i / 9) % 1, q = (16 + f * 44) * s; circle(px + Math.sin(i * 2 + f * 5) * 12 + f * (40 + wind * .5), top - f * 130, q, `rgba(${night ? "120,220,90" : "205,255,170"},${.55 * (1 - f)})`); }
    const tower = () => { x.moveTo(px - 46 * s, H); x.bezierCurveTo(px - 26 * s, 380, px - 24 * s, 300, px - 32 * s, top); x.lineTo(px + 32 * s, top); x.bezierCurveTo(px + 24 * s, 300, px + 26 * s, 380, px + 46 * s, H); };
    path(grad(px - 40 * s, 0, px + 40 * s, 0, night ? ["#8a94a8", "#59627a", "#2c3348"] : ["#f0eee8", "#bfc2c8", "#7f8696"]), tower);
    x.save(); x.beginPath(); tower(); x.clip(); rect(px - 50, top + 14, 100, 9, "#d6404c"); rect(px - 50, top + 34, 100, 9, "#d6404c"); x.restore();
    x.fillStyle = "#b8ff5a"; x.beginPath(); x.ellipse(px, top, 32 * s, 5, 0, 0, 7); x.fill();
  }
  x.restore();
}
function trefoil(px, py, r) {
  circle(px, py, r + 2.5, INK); circle(px, py, r, "#ffd23f");
  for (let i = 0; i < 3; i++) { x.fillStyle = INK; x.beginPath(); x.moveTo(px, py); x.arc(px, py, r * .82, i * 2.094 - .52 - 1.571, i * 2.094 + .52 - 1.571); x.fill(); }
  circle(px, py, r * .27, "#ffd23f"); circle(px, py, r * .17, INK);
}
function drawSwimmer(s) {
  const py = H - waterAt(s.x) + Math.sin(time * 3 + s.x * .03) * 2.5;
  if (H - py < 10) return;
  x.save(); x.translate(s.x, py); x.rotate(Math.sin(time * 2.4 + s.look) * .14);
  line([[0, -4], [0, 2]], INK, 7.5); line([[0, -4], [0, 2]], shirtOf(s.look), 5);
  const a = Math.sin(time * 9 + s.look) * 4; line([[-3, -3], [-9, -10 + a]], "#e8b48c", 2.2); line([[3, -3], [9, -10 - a]], "#e8b48c", 2.2);
  circle(0, -9, 4.6, INK); circle(0, -9, 3.6, "#e8b48c"); rect(-3.4, -13, 6.8, 3, ["#5a3a20", "#2a2028", "#c99a3a"][s.look % 3]);
  for (const [c, w] of [[INK, 6.5], ["#ff7a4a", 4.4]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(0, 1, 9, 3.4, 0, 0, 7); x.stroke(); }
  x.setLineDash([4, 5]); x.strokeStyle = "#fff"; x.lineWidth = 4.4; x.beginPath(); x.ellipse(0, 1, 9, 3.4, 0, 0, 7); x.stroke(); x.setLineDash([]);
  x.restore();
}
function drawWater() {
  const big = fate.kind === "tsunami", surf = [], ripple = px => Math.sin(px * .035 + time * 3) * 2.4 + Math.sin(px * .012 - time * 1.8) * 3;
  for (let px = -12; px <= W + 12; px += 6) { const h = waterAt(px); surf.push([px, h > 1 ? H - h + ripple(px) * Math.min(1, h / 20) : H + 4]); }
  if (surf.every(p => p[1] > H)) return;
  const shape = dy => { x.beginPath(); x.moveTo(-12, H + 6); for (const [a, b] of surf) x.lineTo(a, b + dy); x.lineTo(W + 12, H + 6); x.closePath(); };
  for (const s of fate.swim) drawSwimmer(s);
  const top = H - (big ? 180 : 88), c = phase === "night" ? ["#4f8fc0c8", "#1f4f86d8", "#0c2450ee"] : ["#7fd0e8c0", "#2f88b8d0", "#14487ee8"];
  shape(0); x.fillStyle = grad(0, top, 0, H, c); x.fill();
  x.save(); shape(0); x.clip();
  for (let i = 0; i < 26; i++) { const px = wrapX(hash(i) * W + time * (big ? fate.dir * 190 : 16 + i % 4 * 6), W + 80) - 40, h = waterAt(px); if (h > 14) oval(px, H - h * (.15 + hash(i + 30) * .75), 14 + hash(i + 60) * 26, 1.6, "#ffffff3a"); }
  if (big) { // Treibgut rollt in der Welle mit
    ["🛋️", "🚗", "🐄", "🚲", "📺"].forEach((e, i) => { const px = fate.x - fate.dir * (90 + i * 62), h = waterAt(px); if (h < 20) return; x.save(); x.translate(px, H - h * .62 + Math.sin(time * 3 + i) * 9); x.rotate(time * 1.8 * fate.dir + i); text(e, 0, 8, 25); x.restore(); });
  }
  x.restore();
  for (const [w, col, dy] of [[5, "#ffffffd8", 0], [2, "#bfeaff99", 7]]) { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = "round"; x.beginPath(); let on = false; for (const [a, b] of surf) { if (b > H) { on = false; continue; } on ? x.lineTo(a, b + dy) : x.moveTo(a, b + dy); on = true; } x.stroke(); }
  if (big) for (let i = 0; i < 30; i++) { const d = 26 + hash(i) * 74, px = fate.x - fate.dir * d, h = waterAt(px), j = Math.sin(time * 11 + i * 2) * 5; if (h > 30) circle(px + fate.dir * hash(i + 9) * 16, H - h - hash(i + 40) * 10 + j, 4 + hash(i + 70) * 9, i % 3 ? "#ffffffe8" : "#d4f2ffd8"); } // Schaumkrone
}
function drawTornado() {
  const f = fate, k = seg(f.t, 0, .8) * (1 - seg(f.t, FATES.tornado - .8, FATES.tornado)), foot = clamp(roofAt(clamp(f.x, 1, W - 1)) + 6, 120, H - 4), n = 34;
  const at = i => { const u = i / n; return [f.x + Math.sin(time * 3.2 + u * 5) * (6 + u * 22) - f.dir * u * 46, foot - u * (foot + 14), 9 + Math.pow(u, 1.5) * 92]; };
  x.save(); x.globalAlpha = k;
  const junk = (i, front) => { const u = .12 + hash(i + 3) * .62, [a, b, r] = at(u * n), s = time * (5.2 - u * 2) + i * 1.9; if (Math.sin(s) > 0 !== front) return; x.save(); x.translate(a + Math.cos(s) * (r + 13), b + Math.sin(s) * r * .24); x.rotate(s * 1.3); if (i < 5) text(["🐄", "🛋️", "🚲", "🚽", "🪑"][i], 0, 7, 21); else rect(-3, -2, 6, 4, ["#b5563f", "#8a7a70", "#e8dcc8"][i % 3]); x.restore(); };
  for (let i = 0; i < 24; i++) junk(i, false);
  for (let i = 0; i <= n; i++) {
    const [a, b, r] = at(i), g = x.createLinearGradient(a - r, 0, a + r, 0);
    g.addColorStop(0, "#6f7488c8"); g.addColorStop(.3, "#d3d7e2dd"); g.addColorStop(.62, "#8d92a6d8"); g.addColorStop(1, "#3c4052c8");
    x.fillStyle = g; x.beginPath(); x.ellipse(a, b, r, Math.max(8, r * .24), 0, 0, 7); x.fill();
  }
  for (let i = 1; i < n; i += 2) { const [a, b, r] = at(i), s = time * 9 + i * .9; x.strokeStyle = i % 4 === 1 ? "#ffffff88" : "#2c304088"; x.lineWidth = 1.8; x.beginPath(); x.ellipse(a, b, r * .94, Math.max(6, r * .2), 0, s % 3.14, s % 3.14 + 1.3); x.stroke(); }
  for (let i = 0; i < 24; i++) junk(i, true);
  for (let i = 0; i < 14; i++) { const s = time * 6 + i, q = 8 + hash(i) * 12; circle(f.x + Math.cos(s) * (12 + i * 2.4), foot + 2 + Math.sin(s) * 5, q, "#a89c9066"); } // Staub am Fuß
  x.restore();
}
function drawFate() {
  if (sudden?.kind === "wind") { // Sturmfahnen
    const s = Math.sign(wind), v = Math.abs(wind); x.lineCap = "round";
    for (let i = 0; i < 12 + v / 6; i++) { const px = wrapX(hash(i) * W + time * wind * (4 + i % 4), W + 240) - 120, py = 30 + hash(i + 50) * 470, l = 24 + v * .45 * hash(i + 90); line([[px, py], [px - s * l, py + Math.sin(i) * 3]], `rgba(255,255,255,${.12 + v / 600})`, 1.6); }
  }
  if (!fate) return;
  if (fate.t < 0) return;
  if (fate.kind === "tornado") drawTornado();
  else if (fate.kind === "flood" || fate.kind === "tsunami") drawWater();
  else if (fate.kind === "fire") fate.rooms.forEach(glowRoom);
  else if (fate.kind === "reactor") {
    const k = seg(fate.t, 0, 2) * (1 - seg(fate.t, 16, 18));
    x.save(); x.globalAlpha = k;
    for (let i = 0; i < 15; i++) { const px = wrapX(hash(i + 8) * W + time * (12 + i % 3 * 9), W + 320) - 160, py = 70 + hash(i + 28) * 400, r = 60 + hash(i + 48) * 70, g = x.createRadialGradient(px, py, 4, px, py, r); g.addColorStop(0, "#a8ff5a3c"); g.addColorStop(1, "#6aff3a00"); circle(px, py, r, g); }
    for (const b of bananas) { const g = x.createRadialGradient(b.x, b.y, 2, b.x, b.y, 26); g.addColorStop(0, "#d8ff6acc"); g.addColorStop(1, "#6aff3a00"); circle(b.x, b.y, 26, g); }
    for (const a of gorillas) if (!a.dead) { const g = x.createRadialGradient(a.x, a.y - 22, 6, a.x, a.y - 22, 42); g.addColorStop(0, "#b8ff5a55"); g.addColorStop(1, "#6aff3a00"); circle(a.x, a.y - 22, 42, g); }
    x.restore();
    trefoil(W / 2 + 78, 22, 11 + Math.sin(time * 6));
  }
}

// Feuerschein eines brennenden Zimmers
function glowRoom(r) {
  const k = Math.min(1, r.t) * (.75 + .25 * Math.sin(time * 17 + r.x)), g = x.createRadialGradient(r.x, r.y + r.h * .3, 2, r.x, r.y, r.w * .9);
  g.addColorStop(0, "#ffe27acc"); g.addColorStop(.4, "#ff7a1a99"); g.addColorStop(1, "#ff3c0000");
  x.globalAlpha = k; circle(r.x, r.y, r.w * .9, g); x.globalAlpha = 1;
}

/* ---------- Texte ---------- */
for (const [l, t] of Object.entries({
  de: {"f_quakeT": "Erdbeben!", "f_quakeB": "Der Makler nennt es jetzt: ebenerdiges Wohnen.", "f_deadAir": "Vom Winde verweht. Rechtzeitig springen hätte geholfen.", "f_deadWater": "Er konnte vieles. Schwimmen nicht.", "suddenT": "SUDDEN DEATH", "suddenQ": "Der nächste Treffer gewinnt. Nach dem Erdbeben sackt die Stadt ab.", "suddenW": "Der nächste Treffer gewinnt. Der Wind wird immer stärker.", "tieCiv": "Gleichstand. Es zählen die Opfer: {a} {n}, {b} {m}.", "tieCity": "Die Stadt hat in jedem Fall verloren.", "f_tornadoT": "Wirbelsturm!", "f_tornadoB": "Lose Gegenstände bitte sichern. Affen auch. Rechtzeitig springen!", "f_floodT": "Springflut!", "f_floodB": "Das Erdgeschoss hat jetzt Meerblick. Von innen.", "f_tsunamiT": "Tsunami!", "f_tsunamiB": "Bitte ein höheres Dach aufsuchen. Miete fällt weiter an. Über die Welle springen!", "f_fireT": "Feuer!", "f_fireB": "Die Feuerwehr steht im Stau. Wegen der Affen.", "f_reactorT": "Eilmeldung aus Tschernobyl", "f_reactorB": "„Alles unter Kontrolle“, sagt der Sprecher im Schutzanzug. Die Bananen wachsen."},
  en: {"f_quakeT": "Earthquake!", "f_quakeB": "The estate agent now calls it ground-floor living.", "f_deadAir": "Gone with the wind. Jumping in time would have helped.", "f_deadWater": "He could do many things. Swimming wasn't one.", "suddenT": "SUDDEN DEATH", "suddenQ": "Next hit wins. After the earthquake, the city is sinking.", "suddenW": "Next hit wins. The wind keeps getting stronger.", "tieCiv": "It's a tie. Casualties decide: {a} {n}, {b} {m}.", "tieCity": "Either way, the city lost.", "f_tornadoT": "Tornado!", "f_tornadoB": "Please secure loose objects. Apes included. Jump in time!", "f_floodT": "Storm surge!", "f_floodB": "The ground floor now has a sea view. From inside.", "f_tsunamiT": "Tsunami!", "f_tsunamiB": "Please move to a higher roof. Rent is still due. Jump over the wave!", "f_fireT": "Fire!", "f_fireB": "The fire brigade is stuck in traffic. Because of the apes.", "f_reactorT": "Breaking news from Chernobyl", "f_reactorB": "“Everything is under control,” says the spokesman in the hazmat suit. The bananas are growing."},
  fr: {"f_quakeT": "Tremblement de terre !", "f_quakeB": "L'agent immobilier parle désormais de plain-pied.", "f_deadAir": "Autant en emporte le vent. Sauter à temps aurait aidé.", "f_deadWater": "Il savait tout faire. Sauf nager.", "suddenT": "MORT SUBITE", "suddenQ": "Le prochain coup gagne. Après le séisme, la ville s'enfonce.", "suddenW": "Le prochain coup gagne. Le vent ne cesse de forcir.", "tieCiv": "Égalité. Les victimes décident : {a} {n}, {b} {m}.", "tieCity": "Dans tous les cas, la ville a perdu.", "f_tornadoT": "Tornade !", "f_tornadoB": "Veuillez attacher les objets. Les singes aussi. Sautez à temps !", "f_floodT": "Grande marée !", "f_floodB": "Le rez-de-chaussée a vue sur la mer. De l'intérieur.", "f_tsunamiT": "Tsunami !", "f_tsunamiB": "Veuillez gagner un toit plus haut. Le loyer reste dû. Sautez par-dessus la vague !", "f_fireT": "Au feu !", "f_fireB": "Les pompiers sont dans les bouchons. À cause des singes.", "f_reactorT": "Flash info de Tchernobyl", "f_reactorB": "« Tout est sous contrôle », dit le porte-parole en combinaison. Les bananes grandissent."},
  es: {"f_quakeT": "¡Terremoto!", "f_quakeB": "La inmobiliaria ahora lo llama vivir a pie de calle.", "f_deadAir": "Lo que el viento se llevó. Saltar a tiempo habría ayudado.", "f_deadWater": "Sabía hacer muchas cosas. Nadar no.", "suddenT": "MUERTE SÚBITA", "suddenQ": "El próximo impacto gana. Tras el terremoto, la ciudad se hunde.", "suddenW": "El próximo impacto gana. El viento sopla cada vez más fuerte.", "tieCiv": "Empate. Deciden las víctimas: {a} {n}, {b} {m}.", "tieCity": "En cualquier caso, la ciudad ha perdido.", "f_tornadoT": "¡Tornado!", "f_tornadoB": "Aseguren los objetos sueltos. Los monos también. ¡Salta a tiempo!", "f_floodT": "¡Marejada!", "f_floodB": "La planta baja ya tiene vistas al mar. Desde dentro.", "f_tsunamiT": "¡Tsunami!", "f_tsunamiB": "Suban a un tejado más alto. El alquiler se sigue pagando. ¡Salta por encima de la ola!", "f_fireT": "¡Fuego!", "f_fireB": "Los bomberos están en un atasco. Por culpa de los monos.", "f_reactorT": "Última hora desde Chernóbil", "f_reactorB": "«Todo bajo control», dice el portavoz con traje protector. Los plátanos crecen."},
  zh: {"f_quakeT": "地震！", "f_quakeB": "房产中介改口了：现在全是一楼。", "f_deadAir": "随风而去。及时跳开就没事了。", "f_deadWater": "他会很多事，就是不会游泳。", "suddenT": "突然死亡", "suddenQ": "下一击定胜负。地震过后，城市正在下沉。", "suddenW": "下一击定胜负。风越来越大。", "tieCiv": "平局。比伤亡人数：{a} {n}，{b} {m}。", "tieCity": "无论如何，城市都输了。", "f_tornadoT": "龙卷风！", "f_tornadoB": "请固定好松动物品。猩猩也算。 及时跳开！", "f_floodT": "风暴潮！", "f_floodB": "一楼现在有海景了。在屋里看。", "f_tsunamiT": "海啸！", "f_tsunamiB": "请前往更高的屋顶。房租照付。 跳过海浪！", "f_fireT": "着火了！", "f_fireB": "消防车堵在路上。都怪猩猩。", "f_reactorT": "切尔诺贝利快讯", "f_reactorB": "“一切尽在掌控”，穿防护服的发言人说。香蕉正在变大。"},
})) Object.assign(TEXTS[l], t);
// CrazyGames: ohne Opfer, dort werden die Mieter nur evakuiert
if (CG) for (const [l, t] of Object.entries({"de": "Gleichstand. Es zählen die Evakuierten: {a} {n}, {b} {m}.", "en": "It's a tie. Evacuations decide: {a} {n}, {b} {m}.", "fr": "Égalité. Les évacués décident : {a} {n}, {b} {m}.", "es": "Empate. Deciden los evacuados: {a} {n}, {b} {m}.", "zh": "平局。比疏散人数：{a} {n}，{b} {m}。"})) TEXTS[l].tieCiv = t;
