"use strict";
/* ---------- Match ---------- */
function newMatch() {
  share("start", [nextPhase()]);
  curCity = mode === "ai" ? wins : Math.random() * CITIES.length | 0; // gegen den Computer: Level = Stadt
  buildCity();
  charge = null; keyCharges.clear();
  parts = []; stains = []; bananas = []; graves = []; ghost = null; sunHurt = false; civ = 0; blessing = 0;
  score[0] = score[1] = 0; left = DURATION; windT = 12; heliT = rnd(4, 20); heli = null; flyers = []; flyT = rnd(5, 12);
  gorillas = [1, buildings.length - 2].map((i, p) => { const b = buildings[i]; return { p, x: b.x + b.w / 2, y: b.y, vy: 0, fall: 0, dead: false, deadT: 0, jump: null, jumpCd: 0, hostage: 0, shieldUsed: false, shield: 0, throwT: 0, cd: mode === "cpu" ? 1.2 + p * .4 : p && mode === "ai" ? 2.5 : 0, shots: 0, angle: 45, power: 55, weapon: startWeapon(), burst: 0, burstT: 0, lead: 0, cdMax: COOLDOWN, risen: false }; });
  wind = Math.round(rnd(-60, 60) * (CITIES[curCity].wind ?? 1));
  rival.lastHop = time;
  resetMartians();
  pending = [];
  state = "play";
  const place = ["cities", curCity];
  say("go", [mode === "ai" ? ["stage", { n: wins + 1, c: place }] : ["stage2", { c: place }], [`q_${CITIES[curCity].id}_go`, 0]], 3.4);
}
const isAI = g => mode === "cpu" || (mode === "ai" && g.p === 1);
// Affen, die an diesem Gerät gesteuert werden
const isLocal = g => mode === "online" ? g.p === me : !isAI(g);
function say(title, body, dur = 2.5) { share("say", [title, body, dur]); msg = { title, body: [].concat(body), t: dur }; }

// Der Göttliche Silberrücken setzt den Toten auf ein Dach der eigenen Seite
function resurrect(g) {
  const half = buildings.length / 2 | 0;
  const side = buildings.filter((b, i) => g.p ? i >= buildings.length - half : i < half);
  let spots = [];
  for (const b of side) {
    const px = b.x + b.w / 2;
    let y = 0; while (y < H && !solid(px, y)) y++;
    if (y < H - 20) spots.push({ x: px, y });
  }
  if (!spots.length) { buildCity(); graves = []; stains = []; return resurrect(g); } // alles platt: neu bauen
  const spot = pick(spots);
  Object.assign(g, { x: spot.x, y: spot.y, vy: 0, fall: 0, dead: false, jump: null, jumpCd: 0, hostage: 0, shieldUsed: false, shield: 1.5, cd: isAI(g) ? 2 : .5, cdMax: COOLDOWN, burst: 0, lead: 0, shots: 0, risen: true, blessT: 1.8 });
  say(["risen", { name: names[g.p] }], [any("divine")], 2);
  [392, 494, 587, 784].forEach((f, i) => setTimeout(() => tone(f, f, .6, "sine", .05), i * 90));
}
