"use strict";
/* ---------- Schweres Gerät: Dauerfeuer, Flammenwerfer, Handgranate, Bazooka, Bananenwerfer ---------- */
// Waffen, die mehrere Schüsse nacheinander abgeben: n Schüsse im Abstand gap
const SALVO = {
  8: { n: BURST, gap: .055, shoot: shootBullet },
  10: { n: 42, gap: .028, shoot: shootFlame },
  13: { n: 8, gap: .085, shoot: shootBunch },
};
function startSalvo(g) { g.salvo = g.weapon; g.burst = SALVO[g.salvo].n; g.burstT = 0; g.cd = g.cdMax = WEAPONS[g.salvo].cd; }
function updateSalvo(g, dt) {
  if (!(g.burst > 0) || (g.burstT -= dt) > 0) return;
  const s = SALVO[g.salvo];
  g.burstT += s.gap; s.shoot(g, s.n - g.burst); g.burst--;
}

/* ---------- Flammenwerfer ---------- */
const SCORCH = 8; // so viel Hitze hält ein Affe aus
let blaze = [];   // brennende Zimmer und Pfützen auf dem Dach
function shootFlame(g, i) {
  const b = launch(g, g.angle + rnd(-2.6, 2.6), g.power * rnd(.88, 1.05), 10);
  b.seen = i > 0; b.px = b.x; b.py = b.y;
  bananas.push(b);
  g.throwT = .1; if (i % 3 === 0) tone(rnd(140, 190), 60, .16, "sawtooth", .04);
}
function singe(g, by, heat) { // Schild fängt den ersten Schwall ab
  if (g.dead || g.shield) return;
  if (g.hostage > 0) return sacrifice(g);
  g.heat = (g.heat || 0) + heat;
  if (Math.random() < heat) spray(g.x + rnd(-9, 9), g.y - rnd(4, 34), 1, "fire", 60);
  if (g.heat >= SCORCH) { kill(g, false, by, false, ["k_flame", Math.random() * 3 | 0]); spray(g.x, g.y - 16, 24, "fire", 160); }
}
// Ein Tropfen trifft die Wand: kleines Brandloch, Zimmer fangen Feuer, auf Dächern bleibt eine Pfütze
function flameHit(b) {
  for (const w of windows) if (burnable(w) && roomDist(w, b.x, b.y) < 5) torch(w, b.owner);
  crater(b.x, b.y, 4);
  if (!solid(b.x, b.y - 9) && !blaze.some(f => f.puddle && Math.abs(f.x - b.x) < 11 && Math.abs(f.y - b.y) < 14)) blaze.push({ puddle: true, x: b.x, y: b.y, t: 0, by: b.owner });
}
function torch(w, by, gen = 0) {
  w.burnt = true;
  blaze.push({ x: w.x, y: w.y, w: w.w, h: w.h, t: 0, by, gen });
  flee(w, .35);
  tone(180, 60, .4, "sawtooth", .04);
}
function updateBlaze(dt) {
  for (const g of gorillas) g.heat = Math.max(0, (g.heat || 0) - dt * .7);
  blaze = blaze.filter(f => {
    f.t += dt; culprit = f.by;
    if (f.puddle) {
      for (let i = 0; i < 12 && !solid(f.x, f.y + 2) && f.y < H; i++) f.y++; // das Dach darunter ist weg
      for (const g of gorillas) if (!g.dead && !g.jump && Math.abs(g.x - f.x) < 13 && Math.abs(g.y - f.y) < 12) {
        singe(g, f.by, dt * 3.4);
        if (isAI(g) && !g.jumpCd && Math.random() < dt * 3) { const dirs = [-1, 1].filter(d => { const to = neighbour(g, d); return to && to.y < H - 4 && to.y - g.y <= maxDrop(); }); if (dirs.length) jump(g, pick(dirs)); }
      }
      return f.t < 2.6 && f.y < H - 2 && !inWater(f);
    }
    if (f.gen < 1 && !f.spread && f.t > 2.2) { // springt höchstens einmal über
      f.spread = true;
      const near = windows.filter(w => burnable(w) && Math.hypot(w.x - f.x, (w.y - f.y) * (w.y < f.y ? .8 : 1.6)) < 80);
      if (near.length && Math.random() < .5) torch(pick(near), f.by, f.gen + 1);
    }
    if (f.t < 5) return true;
    char(f.x, f.y, f.w, f.h); return false;
  });
  culprit = null;
}
function blazeFx() { // Funken rechnet jede Seite selbst
  for (const f of blaze) if (f.puddle) { if (Math.random() < .25) parts.push({ kind: "fire", x: f.x + rnd(-6, 6), y: f.y - 2, vx: rnd(-8, 8) + wind * .1, vy: rnd(-70, -30), life: rnd(.25, .5), rot: 0, size: rnd(2, 3.4) }); }
    else roomFx(f);
}
function drawBlaze() {
  for (const f of blaze) {
    if (!f.puddle) { glowRoom(f); continue; }
    const k = Math.min(1, f.t * 8) * Math.min(1, (2.6 - f.t) * 1.6);
    circle(f.x, f.y - 3, 17, flare(f.x, f.y - 3, 17, `rgba(255,130,30,${.45 * k})`));
    for (const d of [-5, 1, 6]) flame(f.x + d, f.y + 2, 4, (9 + Math.sin(time * 15 + f.x + d * 2) * 3) * k);
  }
}
const flare = (px, py, r, c) => { const g = x.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(255,90,20,0)"); return g; };
const blend = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
// züngelnde Flamme auf einem Fußpunkt
function flame(px, py, w, h) {
  if (h < 1) return;
  for (const [c, k] of [["#e8480c", 1], ["#ffab24", .68], ["#fff0b0", .36]]) path(c, () => { x.moveTo(px - w * k, py); x.quadraticCurveTo(px - w * k, py - h * k * .6, px + Math.sin(time * 19 + px) * w * .4, py - h * k); x.quadraticCurveTo(px + w * k, py - h * k * .6, px + w * k, py); });
}

/* ---------- Handgranate ---------- */
const FUSE = 3.5; // Sekunden vom Wurf bis zum Knall
// läuft der Zünder noch? Liegt sie, prüft sie den Boden unter sich; auf der Straße springt sie weiter
function tick(b) {
  if (b.rest && !solid(b.x, b.y + 10) && b.y < H - 8) b.rest = false;
  if (!b.rest && b.y > H - 5) { b.y = H - 5; b.vy = -Math.abs(b.vy) * .4; b.vx *= .6; tone(240, 160, .05, "triangle", .05); if (Math.abs(b.vy) < 30) b.rest = true; }
  const s = Math.ceil(FUSE - b.age);
  if (s !== b.sec) { if (b.sec) tone(s < 2 ? 1500 : 1000, s < 2 ? 1500 : 1000, .05, "square", .05); b.sec = s; }
  return b.age < FUSE;
}
function settle(b) { // dumpfer Aufprall, rollt aus
  bounce(b, .46);
  if (Math.hypot(b.vx, b.vy) < 42 && solid(b.x, b.y + 9)) { b.rest = true; b.vx = b.vy = 0; }
}
function donk(g, b) { // prallt vom Affen ab und bleibt ihm vor den Füßen liegen
  b.donk = b.age + .5; b.vx *= -.22; b.vy = -70;
  tone(520, 180, .12, "triangle", .1); spray(b.x, b.y, 3, "star", 70);
}

/* ---------- Bazooka ---------- */
function backblast(g) { // Feuer und Qualm hinten aus dem Rohr
  const a = g.angle * Math.PI / 180, d = facing(g), px = g.x - d * Math.cos(a) * 26, py = g.y - 26 + Math.max(0, Math.sin(a)) * 26; // wie das Rohr in drawGear
  for (let i = 0; i < 14; i++) addPart({ kind: i < 8 ? "fire" : "smoke", x: px, y: py, vx: -d * Math.cos(a) * rnd(60, 300) + rnd(-25, 25), vy: Math.sin(a) * rnd(60, 300) + rnd(-25, 25), life: rnd(.25, i < 8 ? .5 : 1.3), rot: 0, size: rnd(3, 6) });
  tone(420, 50, .5, "sawtooth", .13); shake = Math.max(shake, .15);
}
function contrail(b) { // Rauchfahne rechnet jede Seite selbst
  if ((b.w !== 12 && b.w !== 3) || parts.length > 500) return;
  const v = Math.hypot(b.vx, b.vy) || 1;
  for (let i = 0; i < 2; i++) parts.push({ kind: "smoke", x: b.x - b.vx / v * (14 + i * 7), y: b.y - b.vy / v * (14 + i * 7), vx: rnd(-9, 9), vy: rnd(-6, 12), life: rnd(.5, 1.1), rot: 0, size: rnd(2, 4) });
}
function pierce(b) { // Hohlladung: der Strahl schlägt ein Stück weiter noch einmal ein
  const v = Math.hypot(b.vx, b.vy) || 1, px = b.x + b.vx / v * 38, py = b.y + b.vy / v * 38;
  if (px > 0 && px < W && py > 0 && py < H - 6) explode(px, py, 22 * mutant());
}

/* ---------- Bananen-Mehrfachwerfer ---------- */
function shootBunch(g, i) { // die Salve streut abwechselnd nach oben und unten
  const b = launch(g, g.angle + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.7 + rnd(-.5, .5), g.power * rnd(.97, 1.03), 13);
  b.seen = i > 0; b.rot = rnd(0, 6); b.px = b.x; b.py = b.y;
  bananas.push(b);
  g.throwT = .1; tone(260 + i * 45, 90, .12, "square", .07);
}

/* ---------- Zeichnen ---------- */
const FLIGHT = { // Geschosse, Ursprung liegt auf dem Geschoss
  10(b) { // brennender Tropfen: erst weiß, dann orange, am Ende Rauch
    const r = 3.2 + b.age * 7, cool = clamp(b.age / 1.5, 0, 1), v = Math.hypot(b.vx, b.vy), g = x.createRadialGradient(0, 0, .5, 0, 0, r * 1.7);
    g.addColorStop(0, blend("#fffbe0", "#ffc040", cool)); g.addColorStop(.34, blend("#ffd23a", "#ff7a1a", cool)); g.addColorStop(.62, blend("#ff7a12", "#c23a0a", cool) + "cc"); g.addColorStop(1, "#8a200000");
    x.rotate(Math.atan2(b.vy, b.vx)); x.scale(1 + v * .0034 * (1 - cool * .6), 1); circle(0, 0, r * 1.7, g); // lang gezogen, solange er schnell ist
  },
  11(b) { // Eierhandgranate, darüber die Restzeit
    const left = Math.max(0, FUSE - b.age), hot = left < 1, beat = hot && Math.sin(b.age * 34) > 0;
    x.save(); x.translate(0, b.rest ? 2 : 0); x.rotate(b.rest ? 1.2 : b.rot * .8); x.scale(1.3, 1.3); pineapple(beat); x.restore();
    if (b.age === undefined) return;
    const r = hot ? 11 + Math.sin(b.age * 34) * 1.6 : 12, up = -28;
    circle(0, up, r + 1.6, INK); circle(0, up, r, hot ? "#8e1414" : "#1d2a2c");
    x.strokeStyle = hot ? "#ffd23a" : "#ff8a2a"; x.lineWidth = 2.4; x.lineCap = "butt"; x.beginPath(); x.arc(0, up, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left / FUSE); x.stroke();
    text(String(Math.ceil(left)), 0, up + 6, 17, hot ? "#fff" : "#ffe45c");
  },
  12(b) { // Granate mit Feuerstrahl
    x.rotate(Math.atan2(b.vy, b.vx));
    x.save(); x.translate(-13, 0); x.rotate(-Math.PI / 2); flame(0, 0, 4.6, 20 + Math.random() * 12); x.restore();
    warhead();
  },
  13(b) { x.rotate(b.rot); drawBanana(11); },
};
// Panzerfaustgranate mit dickem Kopf, Spitze rechts
function warhead() {
  const olive = grad(0, -6, 0, 6, ["#c3c983", "#6d7a38", "#2f3818"]), hull = () => { x.moveTo(-13, -2); x.lineTo(-2, -2.2); x.lineTo(2, -5.4); x.lineTo(7, -5.4); x.quadraticCurveTo(13, -3.4, 18, 0); x.quadraticCurveTo(13, 3.4, 7, 5.4); x.lineTo(2, 5.4); x.lineTo(-2, 2.2); x.lineTo(-13, 2); };
  for (const d of [-1, 1]) { path("#59626a", () => { x.moveTo(-8, 2 * d); x.lineTo(-13, 7 * d); x.lineTo(-16, 7 * d); x.lineTo(-13, 2 * d); }); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); }
  path(olive, hull); x.strokeStyle = INK; x.lineWidth = 1.3; x.stroke();
  rect(2, -5, 2.2, 10, "#d6a32a"); line([[8, -3.2], [14, -1.2]], "#ffffff90", 1.1);
}
function pineapple(lit) {
  const body = () => { x.beginPath(); x.ellipse(0, 1, 5.4, 6.8, 0, 0, 7); };
  rect(-2.6, -8.6, 5.2, 4, INK); rect(-1.8, -8, 3.6, 3, "#8f9ca0"); line([[1, -8], [5.6, -5.6], [6.4, 1]], INK, 3); line([[1, -8], [5.6, -5.6], [6.4, 1]], "#a8b2ae", 1.5); // Zünder und Bügel
  body(); x.fillStyle = INK; x.lineWidth = 2.4; x.strokeStyle = INK; x.stroke();
  const g = x.createRadialGradient(-2, -2, .5, 0, 1, 8); g.addColorStop(0, lit ? "#ffb06a" : "#a9c060"); g.addColorStop(1, lit ? "#a81c10" : "#36481c"); x.fillStyle = g; body(); x.fill();
  x.save(); body(); x.clip(); for (const d of [-2.6, 1.2, 4.8]) line([[-7, d], [7, d]], "#0c140890", 1); for (const d of [-2, 2]) line([[d, -7], [d, 9]], "#0c140890", 1); x.restore();
}
// Waffe in der Hand, Griff im Ursprung, Mündung nach rechts; hot = feuert gerade. Dient auch als Symbol
const GEAR = {
  8(hot) {
    rect(-5, -5, 13, 10, "#3a3f4a");
    const spin = hot ? time * 40 : 0;
    for (let i = 0; i < 3; i++) rect(8, Math.sin(spin + i * 2.1) * 3.2 - 1, 17, 2, "#9aa4b2");
    rect(22, -5, 2.5, 10, "#2a2d36");
    if (hot && Math.random() < .7) circle(29, 0, rnd(2.5, 5), pick(["#ffe45c", "#fff", "#ff8c1a"]));
  },
  10(hot) {
    rect(-9, -4, 20, 8, INK); rect(-8, -3, 18, 6, grad(0, -3, 0, 3, ["#9aa4a0", "#56605c", "#2c3230"]));
    rect(-3, 3, 4, 6, INK); rect(-2, 3, 2, 5, "#5a3a22"); rect(-7, -1.4, 5, 2.6, "#b8391f"); // Griff und Ventil
    rect(10, -2.6, 12, 5.2, INK); rect(10, -1.6, 11, 3.2, "#7a8480"); rect(20, -4.4, 4, 8.8, INK); rect(20.6, -3.4, 2.8, 6.8, "#3a4240");
    const len = hot ? rnd(9, 15) : 4 + Math.sin(time * 21);
    x.save(); x.translate(24, 0); x.rotate(Math.PI / 2); flame(0, 0, hot ? 4.5 : 1.8, len); x.restore();
  },
  12(hot, ready) { // Rohr auf der Schulter, vorn schaut die Granate heraus
    if (ready) { x.save(); x.translate(20, 0); x.scale(.92, .92); warhead(); x.restore(); }
    const tube = grad(0, -5, 0, 5, ["#a3ab72", "#59642f", "#262d14"]);
    path(tube, () => { x.moveTo(-24, -7); x.lineTo(-18, -4.4); x.lineTo(21, -4.4); x.lineTo(21, 4.4); x.lineTo(-18, 4.4); x.lineTo(-24, 7); }); x.strokeStyle = INK; x.lineWidth = 1.5; x.lineJoin = "round"; x.stroke();
    for (const d of [-14, 3, 17]) rect(d, -4.8, 2.4, 9.6, "#1e2412");
    rect(5, -10, 2, 6, INK); circle(6, -10.5, 2.6, INK); circle(6, -10.5, 1.5, "#ff8a2a"); // Visier
    rect(-1, 4, 3.4, 6.4, INK); rect(8, 4, 3.4, 5.4, INK);
  },
  13(hot, ready) { // Rohrbündel, aus jedem schaut eine Banane; darunter hängt die Staude als Magazin
    const kick = hot ? Math.sin(time * 70) * 1.6 : 0;
    x.save(); x.translate(-kick, 0);
    for (const d of [-3, 0, 3]) { x.save(); x.translate(-1 + d, 11 + Math.abs(d) * -.4); x.rotate(1.35 + d * .13); drawBanana(6.4); x.restore(); }
    rect(-4, 5, 7, 3.4, "#5a3a22");
    for (const d of [-6, 0, 6]) {
      if (ready || hot) { x.save(); x.translate(21, d + .6); x.rotate(-.5); drawBanana(5.6); x.restore(); }
      path(grad(0, d - 3, 0, d + 3, ["#b7c0bb", "#5d6864", "#262d2b"]), () => x.roundRect(-10, d - 3, 30, 6, 2)); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke();
      circle(19, d, 2, INK);
    }
    for (const d of [-5, 11]) { rect(d, -10, 3.2, 20, INK); rect(d + .8, -9.2, 1.6, 18.4, "#d6a32a"); }
    x.restore();
  },
};
function drawGear(g, px, py, dir) {
  if (g.weapon === 11 && !g.cd && !g.jump) { x.save(); x.translate(px + dir * 18, py - 8); x.scale(.9, .9); pineapple(false); x.restore(); return; }
  if (!GEAR[g.weapon]) return;
  if (g.weapon === 10 && !g.jump) { // zwei Tanks auf dem Rücken, der Schlauch führt zum Griff
    const bx = px - dir * 15;
    for (const d of [-3.4, 3.4]) { x.fillStyle = grad(bx + d - 4, 0, bx + d + 4, 0, ["#e0603a", "#a83218", "#5a160a"]); x.strokeStyle = INK; x.lineWidth = 1.3; x.beginPath(); x.roundRect(bx + d - 3.6, py - 37, 7.2, 19, 3.4); x.fill(); x.stroke(); rect(bx + d - 1.2, py - 39.4, 2.4, 2.6, "#8f9ca0"); }
    rect(bx - 7.4, py - 29, 14.8, 2, INK);
    for (const [c, w] of [[INK, 3.2], ["#59605c", 1.6]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(bx, py - 19); x.quadraticCurveTo(px - dir * 2, py - 4, px + dir * 9, py - 22); x.stroke(); }
  }
  const tube = g.weapon === 12; // liegt weiter hinten auf der Schulter
  const drop = tube ? Math.max(0, -Math.sin(g.angle * Math.PI / 180)) * 24 : 0; // nach unten gezielt: Rohr tiefer, das hintere Ende bleibt unter dem Gesicht
  x.save(); x.translate(px + dir * (tube ? 6 : 13), py - (tube ? 27 : 24) + drop); x.scale(dir, 1); x.rotate(-g.angle * Math.PI / 180);
  GEAR[g.weapon](g.burst > 0 && g.salvo === g.weapon, !g.cd);
  x.restore();
}

/* ---------- Texte ---------- */
for (const [l, t] of Object.entries({
  de: { weapons: ["Flammenwerfer", "Handgranate", "Bazooka", "Bananen-Mehrfachwerfer"], k_flame: ["Außen knusprig, innen beleidigt.", "Durchgebraten. Der Gutachter nennt es Grillunfall.", "Er wollte immer schon für etwas brennen."] },
  en: { weapons: ["Flamethrower", "Hand grenade", "Bazooka", "Banana multi-launcher"], k_flame: ["Crispy outside, offended inside.", "Well done. The insurer calls it a barbecue accident.", "He always wanted to burn for something."] },
  fr: { weapons: ["Lance-flammes", "Grenade", "Bazooka", "Lance-bananes multiple"], k_flame: ["Croustillant dehors, vexé dedans.", "Bien cuit. L'assurance parle d'un accident de barbecue.", "Il a toujours voulu brûler pour quelque chose."] },
  es: { weapons: ["Lanzallamas", "Granada de mano", "Bazuca", "Lanzaplátanos múltiple"], k_flame: ["Crujiente por fuera, ofendido por dentro.", "Muy hecho. El seguro lo llama accidente de barbacoa.", "Siempre quiso arder por algo."] },
  zh: { weapons: ["火焰喷射器", "手榴弹", "火箭筒", "多管香蕉炮"], k_flame: ["外焦里嫩，心里很受伤。", "全熟。保险公司说这是烧烤事故。", "他一直想为某件事燃烧自己。"] },
})) { TEXTS[l].weapons.push(...t.weapons); delete t.weapons; Object.assign(TEXTS[l], t); }
