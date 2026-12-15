"use strict";
/* ---------- Computergegner ---------- */
// Bruno spielt ungefähr so gut wie sein Gegenüber: Gemerkt werden, wie knapp der Spieler
// im Schnitt trifft (miss, in Pixeln) und wie schnell er nachwirft (pace, in Sekunden).
const rival = {
  miss: clamp(+store.get("gt-ai-miss", 150) || 150, 10, 300),
  pace: clamp(+store.get("gt-ai-pace", 3.4) || 3.4, 1, 7),
  hop: clamp(+store.get("gt-ai-hop", 9) || 9, 3, 30), // Sekunden zwischen zwei Sprüngen des Spielers
  // Ausweichgewohnheit: wie oft der Spieler vor Brunos Würfen springt und wie oft davon nach rechts
  dodge: clamp(+store.get("gt-ai-dodge", .3) || 0, 0, 1),
  right: clamp(+store.get("gt-ai-right", .5) || 0, 0, 1),
  last: -99, lastHop: 0,
};
// 0 = der Spieler trifft kaum, 1 = er trifft fast immer
const playerSkill = () => clamp(1 - rival.miss / 220, 0, 1);
function noteJump(g) {
  if (mode !== "ai" || g.p !== 0) return;
  for (const b of bananas) if (b.owner === 1) b.ran = g.jumpDir; // während Brunos Wurf in der Luft ist
  const gap = time - rival.lastHop; rival.lastHop = time;
  if (gap > 1) { rival.hop = clamp(rival.hop + (Math.min(gap, 30) - rival.hop) * .3, 3, 30); store.set("gt-ai-hop", rival.hop.toFixed(1)); }
}
const aiGap = () => mode === "cpu" ? rnd(2.2, 4.5) : rival.hop * rnd(.7, 1.3);
// Der Computer wechselt auch von sich aus das Dach
function aiMove(g, dt) {
  // wer selbst lange stehen bleibt, bekommt auch einen trägeren Gegner
  if (mode === "ai" && time - rival.lastHop > rival.hop) rival.hop = Math.min(30, rival.hop + dt * .15);
  g.moveT = (g.moveT ?? aiGap()) - dt;
  if (g.moveT > 0 || g.jump || g.jumpCd > 0) return;
  const dirs = [-1, 1].filter(d => { const to = neighbour(g, d); return to && to.y < H - 4 && to.y - g.y <= maxDrop(); });
  if (dirs.length) jump(g, pick(dirs));
  g.moveT = aiGap();
}
// jeder Wurf des Spielers zählt fürs Tempo
function noteThrow(g) {
  if (mode !== "ai" || g.p !== 0) return;
  const gap = time - rival.last; rival.last = time;
  if (gap < 12) { rival.pace = clamp(rival.pace + (gap - rival.pace) * .2, 1, 7); store.set("gt-ai-pace", rival.pace.toFixed(2)); }
}
// während des Flugs merken, wie nah das Geschoss dem Gegner kam
function trackShot(b) {
  const foe = gorillas[1 - b.owner];
  if (foe && !foe.dead && b.age > .25) b.best = Math.min(b.best ?? 400, Math.hypot(b.x - foe.x, b.y - (foe.y - 18)));
}
function noteShot(b) {
  if (mode !== "ai" || SALVO[b.w] || (b.w === 4 && !b.mini)) return;
  if (b.owner === 1) { // Ist der Spieler davor weggesprungen, und wohin?
    rival.dodge += ((b.ran ? 1 : 0) - rival.dodge) * .15; store.set("gt-ai-dodge", rival.dodge.toFixed(2));
    if (b.ran) { rival.right += ((b.ran > 0 ? 1 : 0) - rival.right) * .25; store.set("gt-ai-right", rival.right.toFixed(2)); }
    return;
  }
  if (b.best === undefined || b.w === 3) return; // was selbst zielt, sagt nichts über den Spieler
  // Der Spieler schießt sich ein: Bruno bleibt nicht sitzen
  const bruno = gorillas[1];
  if (bruno && !bruno.dead && b.best < 70) bruno.moveT = Math.min(bruno.moveT ?? 9, rnd(.3, 1.1) + 1.5 * (1 - playerSkill()));
  rival.miss = clamp(rival.miss + (b.best - rival.miss) * .2, 10, 300);
  store.set("gt-ai-miss", rival.miss.toFixed(1));
}
// Wie oft weicht der Computer aus? Im Zuschauermodus sind beide flink.
function aiReflex() {
  if (mode === "cpu") return { jump: .65, shield: .15 };
  const k = playerSkill();
  return { jump: clamp(.12 + .5 * k + .02 * wins, 0, .8), shield: .03 + .14 * k };
}
const aiPause = () => mode === "cpu" ? rnd(1, 1.7) : clamp(rival.pace * rnd(.85, 1.15), 1.2, 5.5);

// Probewurf: wie nah kommt er ans Ziel, und wo schlägt er ein?
function trial(me, a, p, w, tx, ty) {
  const b = launch(me, a, p, w);
  let d = 1e9;
  while (b.y < H && b.x > -200 && b.x < W + 200 && b.age < (WEAPONS[w].life || 12)) {
    step(b, 1 / 60);
    d = Math.min(d, Math.hypot(b.x - tx, b.y - ty));
    if ((b.age > .08 && solid(b.x, b.y)) || (w === 11 && b.age > FUSE)) break;
  }
  return { a, p, d, x: b.x, y: b.y };
}
// alle Würfe eines Rasters, ohne die, die einen selbst erwischen
function trials(me, w, tx, ty, da, dp) {
  const list = [], danger = WEAPONS[w].r * mutant() + 22;
  for (let a = WEAPONS[w].thrust ? 0 : 22; a <= 82; a += da) for (let p = 22; p <= 100; p += dp) {
    const t = trial(me, a, p, w, tx, ty);
    if (Math.hypot(t.x - me.x, t.y - (me.y - 18)) > danger) list.push(t);
  }
  return list;
}
// Die Waffe, die hier am meisten verspricht: kommt nah heran, und ein großer Krater verzeiht mehr
function bestWeapon(me, weapons, tx, ty, runner) {
  let best = weapons[0], score = 1e9;
  for (const w of weapons) {
    const r = WEAPONS[w].blast || WEAPONS[w].r, d = trials(me, w, tx, ty, 6, 6).reduce((m, t) => Math.min(m, t.d), 1e9);
    const cost = Math.max(0, d - r * .7) - r * (runner ? .9 : .35) + rnd(0, 22); // etwas Zufall, damit er nicht immer dasselbe nimmt
    if (cost < score) { score = cost; best = w; }
  }
  return best;
}
// Wer immer wegspringt, wird dort erwartet, wo er landen dürfte
function aimPoint(foe) {
  if (mode === "ai" && Math.random() < rival.dodge * (.3 + .4 * playerSkill())) {
    const side = Math.random() < rival.right ? 1 : -1;
    for (const d of [side, -side]) { const to = neighbour(foe, d); if (to && to.y < H - 4 && to.y - foe.y <= maxDrop()) return { x: to.x, y: to.y - 18 }; }
  }
  return { x: foe.x, y: foe.y - 18 };
}

function aiAim(me) {
  const foe = gorillas[1 - me.p], goal = aimPoint(foe), far = Math.abs(foe.x - me.x), all = arsenal().filter(w => w !== 3 && !(WEAPONS[w].reach < far));
  // Ist das Ziel umgezogen, muss er sich neu einschießen
  if (me.lastX !== undefined && Math.abs(foe.x - me.lastX) > 40) me.shots = Math.min(me.shots || 0, 1);
  me.lastX = foe.x;
  me.shots = (me.shots || 0) + 1;
  const skill = mode === "cpu" ? .5 : playerSkill();
  // Der Marschflugkörper zielt selbst: sobald er geladen ist, kommt er bald dran
  if (arsenal().includes(3) && missileReady(me) && Math.random() < .25 + .4 * skill) { me.weapon = 3; me.angle = Math.round(rnd(40, 68)); me.power = Math.round(rnd(50, 85)); return; }
  if (mode === "cpu" || Math.random() > .5 + .5 * skill) me.weapon = pick(mode === "cpu" ? all : [...all, 0, 0, 9, 9].filter(w => all.includes(w)));
  else {
    const some = [...all].filter(w => w !== 8 && w !== 0).sort(() => Math.random() - .5).slice(0, 4);
    me.weapon = bestWeapon(me, some.length ? some : all, goal.x, goal.y, rival.dodge > .45);
  }
  const shots = trials(me, me.weapon, goal.x, goal.y, 2, 2);
  if (!shots.length) { me.angle = 60; me.power = 60; return; }
  // gewünschter Abstand: etwas genauer als der Spieler; wer führt, bekommt einen schärferen Gegner
  const form = clamp(1 - (score[0] - score[1]) * .18, .4, 1.5);
  const want = mode === "cpu" ? rnd(0, 24) + 55 * Math.pow(.4, me.shots - 1)
    : Math.min(rival.miss, 190 - wins * 9) * rnd(.2, .95) * form + 55 * Math.pow(.55, me.shots - 1);
  shots.sort((u, v) => Math.abs(u.d - want) - Math.abs(v.d - want));
  const s = pick(shots.slice(0, 4)), jitter = mode === "cpu" ? .5 : 1.3 - .8 * skill;
  me.angle = Math.round(s.a + rnd(-jitter, jitter));
  me.power = Math.round(clamp(s.p + rnd(-jitter, jitter), 1, 100));
}
