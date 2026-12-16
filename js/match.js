"use strict";
/* ---------- Match ---------- */
function newMatch() {
  share("start", [nextPhase()]);
  curCity = mode === "ai" ? wins : Math.random() * CITIES.length | 0; // gegen den Computer: Level = Stadt
  buildCity();
  charge = null; keyCharges.clear();
  parts = []; stains = []; bananas = []; graves = []; ghost = null; sunHurt = false; civ = 0; blessing = 0;
  const test = TEST && mode === "ai";
  score[0] = test ? 9 : 0; score[1] = 0; left = test ? 10 : DURATION; windT = 12; heliT = rnd(4, 20); heli = null; flyers = []; flyT = rnd(5, 12);
  gorillas = [1, buildings.length - 2].map((i, p) => { const b = buildings[i]; return { p, x: b.x + b.w / 2, y: b.y, vy: 0, fall: 0, dead: false, deadT: 0, jump: null, jumpCd: 0, hostage: 0, shieldUsed: false, shield: 0, throwT: 0, cd: mode === "cpu" ? 1.2 + p * .4 : p && mode === "ai" ? 2.5 : 0, shots: 0, angle: 45, power: 55, weapon: startWeapon(), burst: 0, burstT: 0, lead: 0, cdMax: COOLDOWN, reload: isAI({ p }) ? rnd(6, 20) : 0, risen: false }; });
  wind = Math.round(rnd(-60, 60) * (CITIES[curCity].wind ?? 1));
  rival.lastHop = time;
  resetMartians();
  resetFate();
  pending = []; blaze = [];
  state = "play";
  const place = ["cities", curCity];
  say("go", [mode === "ai" ? ["stage", { n: wins + 1, c: place }] : ["stage2", { c: place }], [`q_${CITIES[curCity].id}_go`, 0]], 3.4);
}
const isAI = g => mode === "cpu" || (mode === "ai" && g.p === 1);
// Affen, die an diesem Gerät gesteuert werden
const isLocal = g => mode === "online" ? g.p === me : !isAI(g);
function say(title, body, dur = 2.5) { if (state === "match" && dur < 1e9) return; /* das Ergebnis bleibt stehen */ share("say", [title, body, dur]); msg = { title, body: [].concat(body), t: dur }; }

// Ein Haufen Bauschutt als letzter Standplatz
function rubbleHeap(px) {
  share("heap", [px]);
  cx.save(); cx.setTransform(RES, 0, 0, RES, 0, 0);
  cx.fillStyle = "#6a605c"; cx.beginPath(); cx.moveTo(px - 48, H); cx.quadraticCurveTo(px - 30, H - 34, px - 12, H - 36); cx.lineTo(px + 14, H - 36); cx.quadraticCurveTo(px + 32, H - 32, px + 48, H); cx.fill();
  for (let i = 0; i < 26; i++) { cx.fillStyle = ["#8a7a70", "#b5563f", "#544c4a", "#a89c90"][i % 4]; cx.fillRect(px - 34 + (i * 37) % 62, H - 30 + (i * 11) % 24, 9, 5); }
  cx.restore();
  refreshMask(px - 50, H - 40, 100, 40);
  return { x: px, y: roofAt(px) };
}
// Der Göttliche Silberrücken setzt den Toten auf ein Dach der eigenen Seite
function resurrect(g) {
  // Die Stadt bleibt, wie sie ist: zurück auf ein Dach, sonst auf die höchste Ruine, zur Not auf einen Schutthaufen
  const half = buildings.length / 2 | 0;
  const side = buildings.filter((b, i) => g.p ? i >= buildings.length - half : i < half);
  const other = gorillas[1 - g.p], free = o => other.dead || Math.abs(other.x - o.x) > 60;
  let spots = side.map(b => ({ x: b.x + b.w / 2, y: roofAt(b.x + b.w / 2) })).filter(o => o.y < H - 20 && free(o));
  if (!spots.length) { // eigene Seite: jede Stelle, die noch steht
    const rest = [];
    for (let px = 20; px < W / 2 - 20; px += 8) { const o = { x: g.p ? W - px : px, y: 0 }; o.y = roofAt(o.x); if (o.y < H - 20 && free(o)) rest.push(o); }
    rest.sort((u, v) => u.y - v.y);
    spots = rest.slice(0, 4);
  }
  if (!spots.length) spots = [rubbleHeap(g.p ? W - 310 : 310)]; // alles platt
  const spot = pick(spots);
  Object.assign(g, { x: spot.x, y: spot.y, vy: 0, fall: 0, dead: false, jump: null, jumpCd: 0, hostage: 0, shieldUsed: false, shield: 1.5, cd: isAI(g) ? 2 : .5, cdMax: COOLDOWN, burst: 0, lead: 0, shots: 0, risen: true, blessT: 1.8, angle: 45 });
  say(["risen", { name: names[g.p] }], [any("divine")], 2);
  [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, f, .6, "sine", .05), i * 90));
}
