"use strict";
/* ---------- Computergegner ---------- */
// Bruno spielt ungefähr so gut wie sein Gegenüber: Gemerkt werden, wie knapp der Spieler
// im Schnitt trifft (miss, in Pixeln) und wie schnell er nachwirft (pace, in Sekunden).
const rival = {
  miss: clamp(+store.get("gt-ai-miss", 150) || 150, 10, 300),
  pace: clamp(+store.get("gt-ai-pace", 3.4) || 3.4, 1, 7),
  hop: clamp(+store.get("gt-ai-hop", 9) || 9, 3, 30), // Sekunden zwischen zwei Sprüngen des Spielers
  last: -99, lastHop: 0,
};
function noteJump(g) {
  if (mode !== "ai" || g.p !== 0) return;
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
  if (mode !== "ai" || b.owner !== 0 || b.best === undefined || b.w === 8 || (b.w === 4 && !b.mini)) return;
  rival.miss = clamp(rival.miss + (b.best - rival.miss) * .2, 10, 300);
  store.set("gt-ai-miss", rival.miss.toFixed(1));
}
// Wie oft weicht der Computer aus? Im Zuschauermodus sind beide flink.
function aiReflex() {
  if (mode === "cpu") return { jump: .65, shield: .15 };
  const s = clamp(1 - rival.miss / 220, 0, 1);
  return { jump: .05 + .4 * s, shield: .02 + .1 * s };
}
const aiPause = () => mode === "cpu" ? rnd(1, 1.7) : clamp(rival.pace * rnd(.9, 1.25), 1.3, 6);

function aiAim(me) {
  const foe = gorillas[1 - me.p], a0 = arsenal();
  me.weapon = mode === "cpu" ? pick(a0) : pick([...a0, 0, 0, 9, 9].filter(w => a0.includes(w)));
  const shots = [];
  for (let a = 25; a <= 80; a += 3) for (let p = 25; p <= 100; p += 2) {
    const b = launch(me, a, p);
    let d = 1e9;
    while (b.y < H && b.x > -200 && b.x < W + 200 && b.age < 12) {
      step(b, 1 / 60);
      d = Math.min(d, Math.hypot(b.x - foe.x, b.y - (foe.y - 18)));
      if (b.age > .15 && solid(b.x, b.y)) break;
    }
    // nichts, was vor den eigenen Füßen landet
    if (Math.hypot(b.x - me.x, b.y - me.y) > 90) shots.push({ d, a, p });
  }
  if (!shots.length) { me.angle = 60; me.power = 60; return; }
  // gewünschter Abstand: so daneben wie der Spieler, beim Einschießen etwas mehr
  me.shots = (me.shots || 0) + 1;
  const want = mode === "cpu" ? rnd(0, 26) + 60 * Math.pow(.4, me.shots - 1)
    : rival.miss * rnd(.45, 1.35) + 70 * Math.pow(.6, me.shots - 1);
  shots.sort((u, v) => Math.abs(u.d - want) - Math.abs(v.d - want));
  const s = pick(shots.slice(0, 4)), jitter = mode === "cpu" ? .6 : 1.5;
  me.angle = Math.round(s.a + rnd(-jitter, jitter));
  me.power = Math.round(clamp(s.p + rnd(-jitter, jitter), 1, 100));
}
