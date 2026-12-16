"use strict";
/* ---------- Wurf ---------- */
// Winkel 0 = Richtung Gegner, 90 = senkrecht
// Wurfrichtung: immer zum anderen Affen, auch wenn die beiden die Seiten getauscht haben (1 = rechts)
function facing(g) {
  const home = g.p ? -1 : 1, foe = state === "scene" ? null : gorillas[1 - g.p];
  return foe && Math.abs(foe.x - g.x) > 1 ? Math.sign(foe.x - g.x) : home;
}
function launch(g, angle, power, w = g.weapon) {
  const a = angle * Math.PI / 180, dir = facing(g), v = power * 6.4 * WEAPONS[w].speed * Math.pow(grav(), .35); // bei wenig Schwerkraft etwas sanfter
  return { x: g.x + dir * 14, y: g.y - 40, vx: Math.cos(a) * v * dir, vy: -Math.sin(a) * v, rot: 0, age: 0, owner: g.p, w, dir, bounces: 0, drill: 0 };
}
function step(b, dt) {
  const k = WEAPONS[b.w];
  if (b.rest) { b.age += dt; return; } // Handgranate liegt still und tickt
  if (b.drill) { /* bohrt geradeaus */ }
  else if (b.w === 3) guide(b, dt);
  else { b.vx += wind * .9 * k.wind * dt; b.vy += G * grav() * k.grav * dt; }
  if (k.thrust) { const v = Math.hypot(b.vx, b.vy) || 1, f = 1 + (k.thrust / v - 1) * Math.min(1, 2.6 * dt); b.vx *= f; b.vy *= f; } // Treibsatz
  if (k.drag) { const slow = Math.exp(-k.drag * dt); b.vx *= slow; b.vy *= slow; }
  b.x += b.vx * dt; b.y += b.vy * dt; b.age += dt;
}
// Trefferbereich wie gezeichnet: Rumpf plus Kopf (mit Helm größer), dazu etwas Spielraum für das Geschoss
function hits(g, px, py, pad = 3) {
  if (g.dead) return false;
  if (Math.abs(px - g.x) < 15 + pad && py > g.y - 36 - pad && py < g.y + pad) return true;
  const lean = g.jump ? 13 * (Math.sign(g.jump.x1 - g.jump.x0) || 1) : 0; // im Sprung ist der Kopf vorn
  return Math.hypot(px - g.x - lean, py - (g.y - (g.lift || 0) - 38)) < (CITIES[curCity].space ? 15 : 11) + pad;
}

function fire(g) {
  if (isGuest()) return ask("fire", g);
  if (state !== "play" || g.dead || g.jump || g.cd > 0) return;
  if (g.weapon === 3 && !missileReady(g)) return tone(170, 110, .06, "square", .04); // klick: noch nicht geladen
  noteThrow(g);
  if (g.weapon !== 3) g.lastW = g.weapon;
  if (SALVO[g.weapon]) return startSalvo(g);
  for (const spread of g.weapon === 2 ? [-8, 0, 8] : [0]) bananas.push(launch(g, g.angle + spread, g.power * (1 + spread / 160)));
  g.throwT = .4; g.cd = g.cdMax = WEAPONS[g.weapon].cd;
  if (g.weapon === 12) backblast(g); else if (g.weapon === 3) { tone(90, 420, .7, "sawtooth", .06); loadMissile(g); } else tone(300, 900, .25);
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
  for (const w of windows.filter(w => w.n > 0 && w.panic > 2 && !w.alien).sort(() => Math.random() - .5)) {
    if (jumps >= 2 || Math.random() > .3) continue;
    jumps++;
    if (MILD) { casualty(); darken(w.x, w.y); umbrella(w); continue; }
    const roll = Math.random(), style = roll < .3 ? "brolly" : roll < .55 || !gore ? "run" : "splat";
    if (style === "splat") casualty();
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
    casualty(); victim = w;
    if (w.alien) { spray(w.x, w.y, 8, "star", 140); continue; } // Marsianer zerplatzen nur grün
    if (MILD) { umbrella(w); continue; }
    if (gore) { spray(w.x, w.y, gore * 12, "blood", 150); if (gore === 2) spray(w.x, w.y, 3, "limb", 160); }
    addPart({ kind: "tenant", x: w.x, y: w.y, vx: rnd(-60, 60), vy: -80, life: 6, rot: 0, size: 5 });
    tone(900, 250, .8, "triangle", .07);
  }
  leap();
  for (const g of gorillas) if (!g.dead && !g.shield && Math.hypot(g.x - px, g.y - 18 - py) < r + 10) kill(g);
  return victim;
}
function kill(g, byFall, by, wilted, line) { // line: eigener Spruch zur Todesart
  if (g.dead || state !== "play" || decided()) return;
  if (g.hostage > 0 && !byFall) return sacrifice(g);
  g.dead = true; g.poison = 0; g.heat = 0; g.burst = 0; g.deadT = 2.2; g.jump = null; g.hostage = 0;
  if (wilted) { // Marsschleim: kein Knall, der Affe geht einfach ein
    g.deadT = WILT + .4;
    addPart({ kind: "wilt", p: g.p, x: g.x, y: g.y, vx: 0, vy: 0, rot: 0, life: WILT + 1.6, rest: true, size: 0 });
    tone(330, 60, 1.6, "triangle", .12);
  } else { boom(.25); shake = .6; }
  if (wilted) {} else if (gore) {
    spray(g.x, g.y - 20, gore * 45, "blood", 300);
    if (gore === 2) { spray(g.x, g.y - 20, 12, "limb", 340); addPart({ kind: "head", x: g.x, y: g.y - 36, vx: rnd(-120, 120), vy: -340, life: 8, rot: 0, size: 8 }); }
  } else spray(g.x, g.y - 20, 30, "star");
  ghost = { x: g.x, y: g.y - 20, t: wilted ? -WILT : 0 }; // die Seele wartet, bis er verwelkt ist
  const epitaph = any("epitaph");
  graves.push({ x: g.x + rnd(-14, 14), y: g.y });
  if (graves.length > 12) graves.shift();
  score[1 - g.p]++; // auch Eigentore zählen für den anderen
  suddenHit();
  say(["rip", { name: names[g.p] }], [line || (wilted ? any("wilt") : any(byFall ? "fall" : by === g.p ? "self" : "kill")), ["grave", { e: epitaph }]]);
  dirge();
}
function report(victim) { if (victim && !gorillas.some(g => g.dead)) { const [k, i] = any("civline"); say("collT", [[k, { i, n: victim.floor }]]); }  }
// byCiv: bei Gleichstand der Affe, der nach Opfern gewinnt
function endMatch(byCiv) {
  state = "match"; endT = 1.5; bananas = [];
  const [a, b] = score, winner = a === b ? byCiv : a > b ? 0 : 1, title = winner === undefined ? "draw" : ["wins", { name: names[winner] }];
  const tie = a === b && winner !== undefined ? [["tieCiv", { a: names[0], b: names[1], n: civBy[0], m: civBy[1] }], "tieCity"] : [];
  const unlock = mode === "ai" && winner === 0 ? [wonAgainstBruno()] : [];
  say(title, [...tie, ...unlock, ...(tie.length ? [] : [["civ", { n: civ }], "fruit"]), mode === "online" ? "rematch" : "tomenu"], 1e9);
}
