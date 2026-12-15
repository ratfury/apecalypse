"use strict";
/* ---------- Zwischensequenzen ---------- */
// Liegen als eigene Zeichenfläche über dem Spiel und hängen nur von der Zeit t ab.
// Aufruf zum Ansehen: index.html?scene=moon
const stage = document.createElement("canvas"); stage.width = W * RES; stage.height = H * RES;
stage.style.cssText = "position:absolute;inset:0;z-index:5;cursor:pointer"; stage.hidden = true;
let scene = null;
const ease = k => k * k * (3 - 2 * k), seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1)), mix = (a, b, k) => a + (b - a) * k;
const stars = (t, n, drift) => { for (let i = 0; i < n; i++) rect((i * 137.5 + W - (t * drift * (1 + i % 3)) % W) % W, (i * 71.3) % H, 1 + (i % 4 === 0), 1 + (i % 4 === 0), "#ffffffb0"); };
const sky = (top, bottom) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bottom); rect(0, 0, W, H, g); };

// Affe in Nahaufnahme: die Spielfigur, vergrößert, wahlweise mit Glashelm
function actor(p, px, py, s, opt = {}) {
  x.save(); x.translate(px, py); x.scale(s, s);
  drawGorilla({ p, x: 0, y: 0, dead: false, shield: 0, lift: 0, throwT: opt.throwT || 0, jump: null, risen: false, hostage: 0, weapon: 0 });
  if (opt.helmet) {
    x.fillStyle = "#bfe6ff33"; x.strokeStyle = "#e8f6ff"; x.lineWidth = 1.6; x.beginPath(); x.arc(0, -38, 17, 0, 7); x.fill(); x.stroke();
    line([[-11, -46], [-5, -52]], "#ffffffcc", 2); rect(-13, -23, 26, 4, "#c9d3dc");
  }
  x.restore();
}
function apeHead(px, py, p) {
  circle(px, py, 9, p ? "#6d4a3a" : "#4b4b57"); x.fillStyle = "#c9976f"; x.beginPath(); x.ellipse(px, py + 3, 6, 4.5, 0, 0, 7); x.fill();
  circle(px - 3, py - 2, 1.8, "#fff"); circle(px + 3, py - 2, 1.8, "#fff"); circle(px - 3, py - 2, .9, "#000"); circle(px + 3, py - 2, .9, "#000");
}
const grad = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
function path(color, draw) { x.fillStyle = color; x.beginPath(); draw(); x.closePath(); x.fill(); }
// Triebwerksstrahl: Lichtschein, drei Flammenschichten und helle Stoßknoten
function exhaust(power) {
  const glow = x.createRadialGradient(0, 34, 4, 0, 34, 120); glow.addColorStop(0, "#ffb84a99"); glow.addColorStop(1, "#ff5a1a00");
  circle(0, 34, 120 * power, glow);
  for (const [c, w, l] of [["#ff5a1acc", 26, 130], ["#ffb020", 18, 96], ["#fff6d0", 9, 58]]) {
    const len = l * power * (1 + Math.random() * .18);
    path(c, () => { x.moveTo(-w, 6); x.bezierCurveTo(-w * 1.25, len * .35, -w * .25, len * .8, 0, len); x.bezierCurveTo(w * .25, len * .8, w * 1.25, len * .35, w, 6); });
  }
  for (let i = 1; i <= 3; i++) { x.fillStyle = "#ffffffcc"; x.beginPath(); x.ellipse(0, 6 + i * 19 * power, 7 - i * 1.6, 4, 0, 0, 7); x.fill(); }
}
function rocket(px, base, s, flame, crew) {
  x.save(); x.translate(px, base); x.scale(s, s);
  if (flame) exhaust(flame);
  const steel = grad(-36, 0, 36, 0, ["#6d7686", "#dfe5ee", "#ffffff", "#c3cad8", "#585f70"]);
  // Landebeine mit Fußtellern
  for (const d of [-1, 1]) {
    path(grad(28 * d, -80, 62 * d, 0, ["#e8ecf4", "#7b8496"]), () => { x.moveTo(30 * d, -84); x.quadraticCurveTo(58 * d, -46, 64 * d, -2); x.lineTo(50 * d, -2); x.quadraticCurveTo(44 * d, -30, 30 * d, -30); });
    line([[30 * d, -46], [55 * d, -6]], "#3b4152", 4);
    rect(d > 0 ? 46 : -68, -3, 22, 5, "#2c303c");
  }
  // Düsen
  for (const d of [-17, 0, 17]) path(grad(d - 9, 0, d + 9, 0, ["#2a2d36", "#8a93a6", "#2a2d36"]), () => { x.moveTo(d - 5, -14); x.lineTo(d + 5, -14); x.lineTo(d + 9, 7); x.lineTo(d - 9, 7); });
  // Rumpf mit Spitze
  const hull = () => { x.moveTo(-31, -12); x.lineTo(-35, -188); x.bezierCurveTo(-35, -232, -16, -276, 0, -292); x.bezierCurveTo(16, -276, 35, -232, 35, -188); x.lineTo(31, -12); };
  path(steel, hull);
  x.save(); x.beginPath(); hull(); x.clip();
  path("#23262f", () => { x.moveTo(12, -292); x.bezierCurveTo(30, -230, 18, -150, 22, -10); x.lineTo(40, -10); x.lineTo(40, -292); }); // Hitzeschild
  for (let y = -270; y < -14; y += 9) line([[20, y], [40, y]], "#3d4250", 1);
  for (const y of [-232, -208, -154, -96, -44]) { line([[-38, y], [38, y]], "#4a516255", 1.4); line([[-38, y + 1.6], [38, y + 1.6]], "#ffffff66", 1); }
  for (let i = -30; i <= 16; i += 9) for (const y of [-204, -92, -40]) circle(i, y, .9, "#59607088"); // Nieten
  rect(-40, -36, 80, 13, grad(-36, 0, 36, 0, ["#8a1f2e", "#f0485c", "#7a1826"]));
  rect(-40, -247, 80, 7, grad(-36, 0, 36, 0, ["#8a1f2e", "#f0485c", "#7a1826"]));
  path("#ffffff55", () => { x.moveTo(-19, -20); x.lineTo(-22, -190); x.quadraticCurveTo(-18, -250, -4, -282); x.quadraticCurveTo(-11, -230, -12, -190); x.lineTo(-11, -20); }); // Glanzstreifen
  x.restore();
  // Gitterflossen oben
  for (const d of [-1, 1]) { x.save(); x.translate(35 * d, -196); x.scale(d, 1); rect(-1, -10, 17, 22, "#3b4152"); for (let i = 3; i < 16; i += 5) line([[i, -10], [i, 12]], "#9aa4b8", 1); for (let y = -5; y < 12; y += 6) line([[0, y], [16, y]], "#9aa4b8", 1); x.restore(); }
  line([[0, -292], [0, -306]], "#8a93a6", 1.6); circle(0, -307, 2.4, "#ff5a6e");
  // Bullaugen mit verschraubtem Rahmen
  [-180, -126].forEach((wy, i) => {
    circle(0, wy, 19, grad(-19, wy - 19, 19, wy + 19, ["#f4f7fc", "#6a7386"]));
    circle(0, wy, 14, grad(0, wy - 14, 0, wy + 14, ["#0d1533", "#2c5a9a"]));
    if (crew) { x.save(); x.beginPath(); x.arc(0, wy, 14, 0, 7); x.clip(); apeHead(0, wy + 3 + Math.sin(time * 4 + i * 2) * 1.5, i); x.restore(); }
    for (let k = 0; k < 8; k++) circle(Math.cos(k * .785) * 16.6, wy + Math.sin(k * .785) * 16.6, 1.1, "#3b4152");
    x.strokeStyle = "#ffffffaa"; x.lineWidth = 2.4; x.beginPath(); x.arc(0, wy, 10, 3.5, 4.5); x.stroke();
  });
  text("APE-X", -3, -64, 14, "#2a3048");
  x.restore();
}
function planet(px, py, r, base, spots) { circle(px, py, r, base); x.save(); x.beginPath(); x.arc(px, py, r, 0, 7); x.clip(); for (const [a, b, c, col] of spots) circle(px + a * r, py + b * r, c * r, col); circle(px + r * .45, py + r * .25, r * 1.05, "#00000040"); x.restore(); }
const EARTH = [[-.4, -.3, .42, "#3da86a"], [.3, .25, .35, "#3da86a"], [.1, -.6, .2, "#e8f4ff"]];
const MOON = [[-.35, -.2, .22, "#9a9ca8"], [.25, .3, .28, "#9a9ca8"], [.3, -.45, .13, "#9a9ca8"]];
function caption(s, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = Math.min(1, k);
  x.font = `800 19px ${FONT}`; const w = x.measureText(s).width + 48;
  plate(W / 2 - w / 2, H - 58, w, 40, 20, "30,26,90"); text(s, W / 2, H - 31, 19, "#fff6a8");
  x.restore();
}
const fade = (t, a, b) => Math.min(seg(t, a, a + .35), 1 - seg(t, b - .35, b));

/* Bausteine, aus denen die Reisen bestehen */
const FUR = p => p ? ["#6d4a3a", "#4a2f24", "#8d6350"] : ["#4b4b57", "#2e2e39", "#686878"];
function climber(p, px, py, s) {
  const [fur, dark, light] = FUR(p);
  x.save(); x.translate(px, py); x.scale(s, s);
  drawMoving({ p, x: 0, y: 0, stride: py * 1.4, throwT: 0, jump: null }, "climb", fur, dark, light, "#c9976f");
  x.restore();
}
function ladder(px, top, bottom) {
  for (const dx of [-14, 14]) line([[px + dx, bottom], [px + dx, top]], "#c9a227", 4);
  for (let y = bottom - 10; y > top; y -= 14) line([[px - 14, y], [px + 14, y]], "#e8c23a", 3);
}
// Beide laufen zur Leiter und klettern nacheinander hinauf. foot: Fuß der Leiter, door: Einstieg
function boarding(t, px, foot, door) {
  for (const p of [0, 1]) {
    const walk = seg(t, p * .3, 2.4 + p * .3), up = seg(t, 2.8 + p * .9, 4.4 + p * .9);
    if (up >= 1) continue; // drin
    if (up <= 0) {
      const from = p ? W - 40 : 40, wait = px + (p ? 56 : -8), hop = t < 2.4 + p * .3 ? Math.abs(Math.sin(t * 9 + p)) * 7 : 0;
      actor(p, mix(from, wait, walk) - (p && t > 2.8 ? seg(t, 2.8, 3.6) * 56 : 0), foot - hop, 1.35);
    } else climber(p, px, mix(foot, door + 40, up), 1.35);
  }
  if (t > 2.6 && t < 3) text("💥", px + 34, foot - 40, 34);
}
function skyline(color) { for (let i = 0; i < 18; i++) rect(i * 57 - 20, 400 - (i * 47 % 90), 46, 200, color); }
function moonGround(top, color, edge, hole) {
  rect(0, top, W, H - top, color); rect(0, top, W, 6, edge);
  for (const [a, b, r] of [[90, 470, 40], [330, 515, 56], [610, 462, 26], [860, 500, 48], [500, 440, 14]]) { x.fillStyle = hole; x.beginPath(); x.ellipse(a, b, r, r * .3, 0, 0, 7); x.fill(); }
}
// Start: Leiter hoch, Countdown, Abheben
function liftoff(t, ground, door) {
  const lift = t < 7.2 ? 0 : Math.pow(t - 7.2, 2.2) * 190;
  ground();
  rect(400, 408, 160, 12, "#6b6578"); for (const dx of [412, 548]) line([[dx, 420], [dx, 466]], "#6b6578", 8);
  rocket(480, 410 - lift, 1, t > 7 ? seg(t, 7, 7.6) : 0, t > 5.4);
  if (t < 5.6) { x.fillStyle = "#101426"; x.beginPath(); x.ellipse(480, door - lift, 17, 24, 0, 0, 7); x.fill(); ladder(480, door, 466); }
  if (t > 6.8) for (let i = 0; i < 26; i++) { const k = seg(t, 6.8 + (i % 5) * .08, 8.2); circle(480 + (i - 13) * 24 * k, 462 - (i % 4) * 14 * k, 8 + k * (20 + i % 3 * 10), "#e8e2eecc"); }
  if (t < 5.6) boarding(t, 480, 466, door);
  if (t > 5.3 && t < 7.2) { const n = 3 - Math.floor((t - 5.3) / .63); text(String(Math.max(1, n)), 720, 220, 90 + ((t - 5.3) % .63) * 30, "#ffe45c"); }
}
// Flug von einem Himmelskörper zum anderen
function cruise(t, k, from, to) {
  sky("#04030f", "#14103a"); stars(t, 130, 60);
  planet(mix(230, 90, k), mix(520, 500, k), mix(260, 90, k), from[0], from[1]);
  planet(mix(900, 800, k), mix(60, 130, k), mix(26, 100, k), to[0], to[1]);
  x.save(); x.translate(mix(330, 590, k), mix(400, 250, k) + Math.sin(t * 2) * 6); x.rotate(1.02); rocket(0, 130, .95, .7, true); x.restore();
  x.save(); x.translate(mix(470, 250, k), mix(260, 130, k)); x.rotate(t * 1.7); drawBanana(18); x.restore();
}
// Die Verfolger: eine Rakete Marke Eigenbau aus Baustellenklo, Gerüst und Klebeband
function junkRocket(px, base, t) {
  x.save(); x.translate(px, base + Math.sin(t * 23) * 1.5); x.rotate(Math.sin(t * 5) * .05);
  x.fillStyle = "#ffb020"; x.beginPath(); x.moveTo(-14, 0); x.lineTo(0, 30 + Math.random() * 18); x.lineTo(14, 0); x.fill();
  for (const d of [-1, 1]) { line([[d * 26, -110], [d * 36, 6]], "#9aa4b2", 3); for (let y = -90; y < 0; y += 30) line([[d * 25, y], [d * 34, y + 18]], "#9aa4b2", 2); }
  rect(-24, -112, 48, 112, "#2f7ad0"); rect(-24, -112, 48, 9, "#1d5699"); rect(-14, -92, 28, 68, "#3f8ae0"); circle(8, -56, 2.5, "#ddd");
  x.fillStyle = "#e8841c"; x.beginPath(); x.moveTo(-28, -112); x.lineTo(0, -158); x.lineTo(28, -112); x.fill();
  line([[-24, -40], [24, -52]], "#c9ccd4", 7); line([[-20, -98], [18, -86]], "#c9ccd4", 6);
  apeFace(0, -76); rect(-10, -90, 20, 7, "#ffd23a"); // Hausmeister mit Helm
  line([[14, -150], [14, -178]], "#666", 2); rect(14, -178, 30, 16, "#e8333f"); text("🔧", 29, -165, 12);
  x.restore();
}
function apeFace(px, py) { circle(px, py, 8, "#eebd96"); circle(px - 3, py - 1, 1.2, "#222"); circle(px + 3, py - 1, 1.2, "#222"); line([[px - 3, py + 4], [px + 3, py + 4]], "#8a3a2a", 1.5); }
// Landung, erste Sprünge, Flagge, Bananenwurf, dann kommt der Besuch
function touchdown(u, world) {
  world.ground();
  const land = seg(u, 11, 11.9);
  rocket(150, mix(-20, 430, land), .75, land < 1 ? .8 : 0, u < 12.1);
  const out = seg(u, 12.1, 13.4), hop = ph => out < 1 ? Math.sin(out * Math.PI) * world.hop : Math.max(0, Math.sin((u - 13.4) * world.tempo + ph)) * world.hop * .2;
  if (u > 12.1) {
    actor(0, mix(160, 390, out), 430 - hop(0), mix(.6, 1.9, out), { helmet: true, throwT: u > 13.5 && u < 13.9 ? 1 : 0 });
    actor(1, mix(160, 690, out), 432 - hop(2.4), mix(.6, 1.9, out), { helmet: true, throwT: u > 13.9 && u < 14.4 ? 1 : 0 });
  }
  if (u > 13.7) { line([[300, 440], [300, 340]], "#e8edf2", 4); x.fillStyle = "#d6364a"; x.fillRect(300, 340, 74 * seg(u, 13.7, 14.1), 44); if (u > 14.1) text("🍌", 337, 373, 28); }
  const th = seg(u, 14.1, 15);
  if (u > 14.1 && u < 15) { x.save(); x.translate(mix(650, 400, th), 350 - Math.sin(th * Math.PI) * 190); x.rotate(u * 5); drawBanana(15); x.restore(); }
  if (u >= 15 && u < 15.7) text("BONK!", 390, 290, 34, "#ffe45c");
  if (u > 15.6) world.guests(u);
}
const rocketCues = [[5.3, () => tone(440, 440, .2)], [5.93, () => tone(440, 440, .2)], [6.56, () => tone(880, 880, .5)], [7.1, () => boom(.6)], [12.3, () => boom(.15)], [15.6, () => tone(160, 80, .2, "square", .1)], [17, () => tone(90, 60, .6, "sawtooth", .08)]];
// Reise mit Rakete: Start, Flug, Landung
function voyage(t, o) {
  if (t < 8.2) {
    x.save(); if (t > 7) x.translate(Math.sin(t * 90) * 3, 0);
    liftoff(t, o.start, 318);
    x.restore();
    caption(tr(o.text[0]), fade(t, .4, 5));
  } else if (t < 11.6) {
    cruise(t, (t - 8.2) / 3.4, o.from, o.to);
    caption(tr(o.text[1]), fade(t, 8.4, 11.5));
  } else {
    const u = t - .6;
    touchdown(u, o.land);
    if (u < 15.6) caption(tr(o.text[2]), fade(u, 12.4, 15.6));
    else caption(tr(o.text[3]), fade(u, 16, 19));
  }
}
const spaceSky = t => { sky("#02010a", "#0b0a1e"); stars(t, 110, 0); };
const MARS = [[-.3, -.2, .3, "#a8442a"], [.25, .35, .24, "#a8442a"], [.1, -.55, .16, "#f0d8c8"]];

function stencil(s, px, py, size) { x.font = `900 ${size}px ${FONT}`; x.textAlign = "center"; x.fillStyle = "#23407a"; x.fillText(s, px, py); }
function airliner(px, py, s, faces) {
  x.save(); x.translate(px, py); x.scale(s, s);
  const wingFill = grad(0, 0, -40, 80, ["#d5dce6", "#8a94a8"]), red = grad(0, -70, 0, 0, ["#f0485c", "#a81f32"]);
  // hinterer Flügel und Höhenleitwerk
  path("#9aa3b5", () => { x.moveTo(8, -14); x.lineTo(-34, -52); x.lineTo(-50, -52); x.lineTo(-30, -14); });
  path(red, () => { x.moveTo(-92, -22); x.lineTo(-132, -84); x.quadraticCurveTo(-137, -90, -146, -88); x.lineTo(-150, -86); x.lineTo(-138, -18); });
  circle(-132, -54, 11, "#fff"); x.save(); x.translate(-132, -56); x.translate(0, -1); drawBanana(8); x.restore();
  path("#c3cad8", () => { x.moveTo(-112, -6); x.lineTo(-162, -20); x.lineTo(-170, -18); x.lineTo(-142, 2); });
  // Rumpf: spitze Nase, hochgezogenes Heck
  const hull = () => { x.moveTo(-160, -20); x.bezierCurveTo(-120, -26, -90, -30, -40, -30); x.lineTo(96, -30); x.bezierCurveTo(128, -30, 156, -10, 158, 2); x.bezierCurveTo(158, 16, 130, 28, 92, 28); x.lineTo(-44, 28); x.bezierCurveTo(-92, 26, -132, 6, -160, -20); };
  path(grad(0, -30, 0, 28, ["#ffffff", "#f4f6fa", "#c5ccda", "#8d96aa"]), hull);
  x.save(); x.beginPath(); hull(); x.clip();
  path(red, () => { x.moveTo(-170, -26); x.bezierCurveTo(-110, 8, -50, 9, 0, 9); x.lineTo(170, 9); x.lineTo(170, 15); x.lineTo(0, 17); x.bezierCurveTo(-60, 18, -120, 12, -170, -14); });
  line([[-60, 21], [160, 21]], "#23407a", 2.4);
  x.restore();
  // Cockpit, Fensterreihe, Türen
  path("#1a2a52", () => { x.moveTo(114, -22); x.quadraticCurveTo(132, -20, 144, -9); x.lineTo(122, -8); x.lineTo(112, -12); });
  line([[128, -19], [124, -9]], "#c5ccda", 1.4); line([[118, -19], [130, -17]], "#ffffffaa", 1.6);
  for (let i = 0; i < 14; i++) { const wx = -70 + i * 12.5; path("#2a3f6e", () => x.roundRect(wx, -17, 7, 11, 3.5)); line([[wx + 2, -14], [wx + 4, -15]], "#ffffffaa", 1); }
  for (const dx of [-86, 104]) { x.strokeStyle = "#8d96aa"; x.lineWidth = 1.2; x.beginPath(); x.roundRect(dx, -18, 10, 23, 3); x.stroke(); }
  if (faces) for (const [i, wx] of [[0, -42], [1, 46]]) { circle(wx, -9, 12, "#c5ccda"); circle(wx, -9, 10, "#2a3f6e"); x.save(); x.beginPath(); x.arc(wx, -9, 10, 0, 7); x.clip(); apeHead(wx, -7, i); x.restore(); }
  stencil("APE AIR", 26, 3, 11);
  // vorderer Flügel mit Triebwerk
  path(wingFill, () => { x.moveTo(34, 8); x.lineTo(-30, 76); x.quadraticCurveTo(-36, 82, -46, 80); x.lineTo(-52, 78); x.lineTo(-24, 10); });
  line([[34, 9], [-32, 78]], "#ffffffaa", 1.6); line([[-48, 78], [-56, 68]], "#f0485c", 4);
  line([[4, 36], [10, 44]], "#8a94a8", 6);
  path(grad(0, 36, 0, 62, ["#f4f6fa", "#9aa3b5", "#5d667a"]), () => x.roundRect(-10, 38, 46, 24, [8, 12, 12, 8]));
  x.fillStyle = "#c5ccda"; x.beginPath(); x.ellipse(36, 50, 5, 12, 0, 0, 7); x.fill();
  x.fillStyle = "#23262f"; x.beginPath(); x.ellipse(36, 50, 3.2, 9, 0, 0, 7); x.fill();
  for (let k = 0; k < 3; k++) { const a = time * 24 + k * 2.1; line([[36, 50], [36 + Math.cos(a) * 3, 50 + Math.sin(a) * 8.5]], "#9aa3b5", 1.2); }
  rect(-18, 43, 9, 14, "#3b4152");
  x.restore();
}
function mountain(px, top, w, c) { x.fillStyle = c; x.beginPath(); x.moveTo(px - w, H); x.lineTo(px, top); x.lineTo(px + w, H); x.fill(); x.fillStyle = "#eef6fb"; x.beginPath(); x.moveTo(px - w * .16, top + (H - top) * .16); x.lineTo(px, top); x.lineTo(px + w * .16, top + (H - top) * .16); x.lineTo(px + w * .05, top + (H - top) * .12); x.lineTo(px - w * .04, top + (H - top) * .18); x.fill(); }
function alps(t) {
  sky("#4f9ad8", "#cfeaf8");
  for (let i = 0; i < 5; i++) { const px = ((i * 260 - t * 30) % 1300 + 1300) % 1300 - 160; for (const [dx, r] of [[0, 22], [28, 30], [60, 20]]) circle(px + dx, 70 + i * 23 % 70, r, "#ffffffcc"); }
  mountain(160, 230, 260, "#8aa8c4"); mountain(760, 200, 300, "#7f9dbb"); mountain(470, 280, 280, "#5f86a8");
}

// Besucher mit Kameras drängen ins Bild
function tourists(t, k) {
  for (let i = 0; i < 5; i++) {
    const px = mix(W + 60 + i * 50, 760 + i * 42, k) + (i % 2) * 6, base = 505 + (i % 2) * 14, col = ["#3d7fd9", "#e8b23a", "#44a86a", "#8a5ac8", "#e05a4a"][i];
    line([[px - 6, base], [px, base - 18], [px + 6, base]], "#2d3550", 5); line([[px, base - 18], [px, base - 42]], col, 13);
    circle(px, base - 52, 9, "#eebd96"); rect(px - 11, base - 62, 22, 5, "#e8e2c8"); circle(px - 3, base - 53, 1.3, "#222"); circle(px - 8, base - 50, 1.3, "#222");
    line([[px, base - 36], [px - 14, base - 46]], "#eebd96", 4); rect(px - 24, base - 53, 12, 9, "#222"); circle(px - 18, base - 48, 2.5, "#6ab8ff");
    if (((t * 1.3 + i * .37) % 1) > .92) { circle(px - 24, base - 54, 11, "#ffffffcc"); }
  }
}

const SCENES = {
  plane: {
    dur: 17,
    cues: [[1, () => tone(300, 500, .2)], [5.2, () => boom(.2)], [10.4, () => tone(900, 300, .8, "triangle", .08)], [12.3, () => boom(.15)], [13.6, () => tone(220, 220, .4, "square", .08)]],
    draw(t) {
      if (t < 6.4) { // Flughafen
        const go = t < 5 ? 0 : Math.pow(t - 5, 2) * 260;
        sky("#2a3a6a", "#e8b0a0"); skyline("#3a3458"); rect(0, 440, W, 100, "#5a5868"); for (let i = 0; i < 12; i++) rect(i * 90, 490, 45, 6, "#e8e2c8");
        airliner(520 + go, 340 - go * .35, 1.5, t > 4.9);
        if (t < 5) { x.fillStyle = "#101426"; x.beginPath(); x.roundRect(391, 313, 15, 35, 4); x.fill(); ladder(398, 348, 470); }
        for (const p of [0, 1]) {
          const walk = seg(t, p * .3, 1.8 + p * .3), up = seg(t, 2.1 + p * .9, 3.6 + p * .9);
          if (up >= 1) continue;
          if (up <= 0) actor(p, mix(p ? W - 40 : 40, p ? 448 : 390, walk) - (p && t > 2.1 ? seg(t, 2.1, 2.9) * 50 : 0), 470 - (walk < 1 ? Math.abs(Math.sin(t * 9 + p)) * 7 : 0), 1.3);
          else climber(p, 398, mix(470, 378, up), 1.3);
        }
        caption(tr("plane1"), fade(t, .4, 4.8));
      } else if (t < 10.2) { // Flug über die Alpen
        alps(t);
        const k = (t - 6.4) / 3.8;
        airliner(mix(-180, 900, k), 190 + Math.sin(t * 2) * 8, 1.3, true);
        caption(tr("plane2"), fade(t, 6.6, 10.1));
      } else { // Absprung mit Schirm auf die Burg
        alps(10.2);
        castleShape(560, 540, 1.25);
        rect(0, 470, W, 70, "#4a7a4a");
        const down = seg(t, 10.3, 12.3);
        for (const p of [0, 1]) {
          const px = p ? 640 : 300, py = mix(-40, 466, down) + (down < 1 ? Math.sin(t * 3 + p * 2) * 6 : 0);
          if (down < 1) { x.fillStyle = p ? "#ffd23a" : "#d9455f"; x.beginPath(); x.arc(px, py - 130, 55, Math.PI, 0); x.fill(); for (const dx of [-52, 0, 52]) line([[px + dx, py - 130], [px, py - 66]], "#333", 1.2); }
          actor(p, px, py, 1.5, { throwT: t > 12.6 + p * .5 && t < 13 + p * .5 ? 1 : 0 });
        }
        if (t > 13) tourists(t, seg(t, 13, 14.6));
        caption(tr("plane3"), fade(t, 10.6, 17));
      }
    },
  },
  moon: {
    dur: 19, cues: rocketCues,
    draw(t) {
      voyage(t, {
        text: ["moon1", "moon2", "moon3", "follow"], from: ["#2a78d0", EARTH], to: ["#c9cbd4", MOON],
        start: () => { sky("#241a52", "#ff9a5a"); mountain(150, 250, 220, "#3a2450"); castleShape(820, 520, .6, "#3a2450"); rect(-10, 466, W + 20, 80, "#4a4458"); },
        land: { hop: 130, tempo: 2.2, guests: u => junkRocket(850, mix(-60, 428, seg(u, 15.6, 17.6)), u), ground: () => { spaceSky(t); planet(790, 110, 52, "#2a78d0", EARTH); moonGround(420, "#8d8f9c", "#c2c4ce", "#6f717e"); } },
      });
    },
  },
  mars: {
    dur: 19, cues: rocketCues,
    draw(t) {
      voyage(t, {
        text: ["mars1", "mars2", "mars3", "follow"], from: ["#c9cbd4", MOON], to: ["#c8603a", MARS],
        start: () => { spaceSky(t); planet(800, 110, 40, "#2a78d0", EARTH); moonGround(466, "#8d8f9c", "#c2c4ce", "#6f717e"); },
        land: { hop: 75, tempo: 3.2, guests: u => { for (const [i, px] of [260, 520, 850, 930].entries()) martianShape(px, 432 + (i % 2) * 8 + 46 * (1 - seg(u, 15.6 + i * .25, 16.4 + i * .25)), 2.1, u + i, i === 2); }, ground: () => { sky("#5a2a28", "#e8a070"); mountain(700, 250, 300, "#a8543a"); mountain(250, 310, 260, "#944630"); moonGround(420, "#c8683a", "#e89060", "#a4502c"); } },
      });
    },
  },
};

function drawScene(t) {
  const keep = x, c = stage.getContext("2d");
  c.setTransform(RES, 0, 0, RES, 0, 0); c.clearRect(0, 0, W, H); x = c; time = t;
  try {
    SCENES[scene.name].draw(t);
    text(tr("skip"), W - 14, 24, 12, "#ffffffaa", "right");
  } finally { x = keep; } // sonst malt nach einem Fehler das Spiel auf die Sequenz
}
function playScene(name, done) {
  if (!SCENES[name]) return done?.();
  if (!stage.parentNode) $("wrap").append(stage);
  $("menu").hidden = true; state = "scene"; msg = null; bananas = [];
  stage.hidden = false;
  const s = scene = { name, done, t: 0, last: performance.now(), cue: 0 };
  const step = now => {
    if (paused) { s.last = now; return; }
    s.t += clamp((now - s.last) / 1000, 0, .05); s.last = now;
    const cues = SCENES[name].cues;
    try {
      while (s.cue < cues.length && cues[s.cue][0] <= s.t) cues[s.cue++][1]();
      if (s.t >= SCENES[name].dur) return endScene();
      drawScene(s.t);
    } catch (e) { console.error(e); endScene(); } // lieber weiterspielen als stehen bleiben
  };
  let shown = performance.now(); // wann der Browser zuletzt ein Bild geliefert hat
  const frame = () => { if (scene === s) { shown = performance.now(); step(shown); requestAnimationFrame(frame); } };
  requestAnimationFrame(frame);
  // Liefert der Browser trotz sichtbarer Seite keine Bilder, treibt eine Uhr die Sequenz weiter
  const watch = setInterval(() => {
    if (scene !== s) return clearInterval(watch);
    if (!document.hidden && performance.now() - shown > 300) step(performance.now());
  }, 50);
}
// Abbrechen ohne Fortsetzung, z. B. über „Menü“
function cancelScene() { scene = null; stage.hidden = true; }
function endScene() {
  const s = scene; if (!s) return;
  scene = null; stage.hidden = true; s.done?.();
}
// Klick oder Taste überspringt (erst nach einem Moment, damit kein Doppelklick alles wegwischt)
stage.addEventListener("pointerdown", () => { if (scene && scene.t > .6) endScene(); });
addEventListener("keydown", e => { if (scene && !paused && !e.repeat && scene.t > .6) { e.stopImmediatePropagation(); e.preventDefault(); endScene(); } }, true);
addEventListener("load", () => { const n = new URLSearchParams(location.search).get("scene"); if (n) playScene(n, showMenu); });
