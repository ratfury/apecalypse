"use strict";
/* ---------- Wurf ---------- */
// Winkel 0 = Richtung Gegner, 90 = senkrecht
function launch(g, angle, power, w = g.weapon) {
  const a = angle * Math.PI / 180, dir = g.p === 0 ? 1 : -1, v = power * 6.4 * WEAPONS[w].speed;
  return { x: g.x + dir * 14, y: g.y - 40, vx: Math.cos(a) * v * dir, vy: -Math.sin(a) * v, rot: 0, age: 0, owner: g.p, w, dir, bounces: 0, drill: 0 };
}
function step(b, dt) {
  const k = WEAPONS[b.w];
  if (b.drill) { /* bohrt geradeaus */ }
  else if (b.w === 3) { b.vy *= Math.exp(-2.6 * dt); b.vx += (b.dir * 190 + wind * .9 * k.wind) * dt; } // Antrieb, geht in den Horizontalflug
  else { b.vx += wind * .9 * k.wind * dt; b.vy += G * k.grav * dt; }
  b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt;
}
const hits = (g, px, py, pad = 0) => !g.dead && Math.abs(px - g.x) < 15 + pad && py > g.y - 38 - pad && py < g.y + pad;

function fire(g) {
  if (isGuest()) return ask("fire", g);
  if (state !== "play" || g.dead || g.jump || g.cd > 0) return;
  if (g.weapon === 8) { g.burst = BURST; g.burstT = 0; g.cd = g.cdMax = WEAPONS[8].cd; return; }
  for (const spread of g.weapon === 2 ? [-8, 0, 8] : [0]) bananas.push(launch(g, g.angle + spread, g.power * (1 + spread / 160)));
  g.throwT = .4; g.cd = g.cdMax = WEAPONS[g.weapon].cd;
  tone(300, 900, .25);
}

function aiAim(me) {
  const foe = gorillas[0];
  me.weapon = pick([...arsenal(), 0, 0, 9, 9].filter(w => arsenal().includes(w)));
  let best = { d: 1e9, a: 45, p: 55 };
  for (let a = 25; a <= 80; a += 3) for (let p = 25; p <= 100; p += 2) {
    const b = launch(me, a, p);
    let d = 1e9;
    while (b.y < H && b.x > -200 && b.x < W + 200 && b.age < 12) {
      step(b, 1 / 60);
      d = Math.min(d, Math.hypot(b.x - foe.x, b.y - (foe.y - 18)));
      if (b.age > .15 && solid(b.x, b.y)) break;
    }
    if (d < best.d) best = { d, a, p };
  }
  const err = Math.max(6, (22 - wins * .9) * Math.pow(.85, aiShots++)); // wird mit jedem Versuch besser
  me.angle = Math.round(best.a + rnd(-err, err));
  me.power = Math.round(clamp(best.p + rnd(-err, err), 1, 100));
}

/* ---------- Zerstörung ---------- */
function spray(px, py, n, kind, spd = 240) {
  share("spray", [px, py, n, kind, spd]);
  for (let i = 0; i < n; i++) {
    const a = rnd(0, 7), v = rnd(30, spd);
    parts.push({ kind, x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, life: rnd(.6, kind === "limb" ? 5 : 1.8), rot: rnd(0, 7), size: rnd(2, 5) });
  }
}
// Wer in Panik ist, nimmt manchmal den kurzen Weg. Ohne Gewalt kommen alle heil unten an.
function leap() {
  let jumps = 0;
  for (const w of windows.filter(w => w.n > 0 && w.panic > 2).sort(() => Math.random() - .5)) {
    if (jumps >= 2 || Math.random() > .3) continue;
    jumps++;
    if (CG) { civ++; darken(w.x, w.y); umbrella(w); continue; }
    const roll = Math.random(), style = roll < .3 ? "brolly" : roll < .55 || !gore ? "run" : "splat";
    if (style === "splat") civ++;
    darken(w.x, w.y);
    addPart({ kind: "jumper", style, x: w.x, y: w.y, vx: rnd(-55, 55), vy: -90, life: 12, rot: 0, size: 5, look: Math.random() * 12 | 0, running: false });
    tone(700, 320, .7, "triangle", .06);
  }
}
function umbrella(w) {
  addPart({ kind: "jumper", style: "brolly", x: w.x + rnd(-8, 8), y: w.y, vx: rnd(-45, 45), vy: -90, life: 12, rot: 0, size: 5, look: Math.random() * 12 | 0, running: false });
}
function explode(px, py, r) {
  const hit = windows.filter(w => w.n > 0 && roomDist(w, px, py) < r * .75).map(w => [w, w.n]);
  crater(px, py, r);
  boom(); shake = .35;
  spray(px, py, 26, "fire", 200); spray(px, py, 18, "rubble");
  let victim = null;
  for (const [w, n] of hit) for (let i = 0; i < n; i++) {
    civ++; victim = w;
    if (CG) { umbrella(w); continue; }
    if (gore) { spray(w.x, w.y, gore * 12, "blood", 150); if (gore === 2) spray(w.x, w.y, 3, "limb", 160); }
    addPart({ kind: "tenant", x: w.x, y: w.y, vx: rnd(-60, 60), vy: -80, life: 6, rot: 0, size: 5 });
    tone(900, 250, .8, "triangle", .07);
  }
  leap();
  for (const g of gorillas) if (!g.dead && !g.shield && Math.hypot(g.x - px, g.y - 18 - py) < r + 10) kill(g);
  return victim;
}
function kill(g, byFall, by) {
  if (g.dead || state !== "play") return;
  if (g.hostage > 0 && !byFall) return sacrifice(g);
  g.dead = true; g.burst = 0; g.deadT = 2.2; g.jump = null; g.hostage = 0;
  boom(.25); shake = .6;
  if (gore) {
    spray(g.x, g.y - 20, gore * 45, "blood", 300);
    if (gore === 2) { spray(g.x, g.y - 20, 12, "limb", 340); addPart({ kind: "head", x: g.x, y: g.y - 36, vx: rnd(-120, 120), vy: -340, life: 8, rot: 0, size: 8 }); }
  } else spray(g.x, g.y - 20, 30, "star");
  ghost = { x: g.x, y: g.y - 20, t: 0 };
  const epitaph = any("epitaph");
  graves.push({ x: g.x + rnd(-14, 14), y: g.y });
  if (graves.length > 12) graves.shift();
  score[1 - g.p]++; // auch Eigentore zählen für den anderen
  say(["rip", { name: names[g.p] }], [any(byFall ? "fall" : by === g.p ? "self" : "kill"), ["grave", { e: epitaph }]]);
  dirge();
}
function report(victim) { if (victim && !gorillas.some(g => g.dead)) { const [k, i] = any("civline"); say("collT", [[k, { i, n: victim.floor }]]); }  }
function endMatch() {
  state = "match"; endT = 1.5; bananas = [];
  const [a, b] = score, title = a === b ? "draw" : ["wins", { name: names[a > b ? 0 : 1] }];
  const unlock = mode === "ai" && a > b ? [wonAgainstBruno()] : [];
  say(title, [...unlock, ["civ", { n: civ }], "fruit", mode === "online" ? "rematch" : "tomenu"], 1e9);
}
