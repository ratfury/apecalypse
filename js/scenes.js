"use strict";
/* ---------- Zwischensequenzen ---------- */
// Liegen als eigene Zeichenfläche über dem Spiel und hängen nur von der Zeit t ab.
// Aufruf zum Ansehen: index.html?scene=moon
const stage = document.createElement("canvas"); stage.width = W * RES; stage.height = H * RES;
stage.style.cssText = "position:absolute;inset:0;z-index:5;cursor:pointer"; stage.hidden = true;
let scene = null;
const ease = k => k * k * (3 - 2 * k), seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1)), mix = (a, b, k) => a + (b - a) * k;
// Unbewegte Hintergründe werden einmal gemalt und dann als Bild aufgelegt; nach der Sequenz wird aufgeräumt
const stills = new Map();
function still(key, fn) {
  if (!stills.has(key)) stills.set(key, onCanvas(sheet(), fn));
  x.drawImage(stills.get(key), 0, 0, W, H);
}
const stars = (t, n, drift) => { for (let i = 0; i < n; i++) { const deep = 1 + i % 3, tw = .55 + .45 * Math.sin(t * 2 + i * 1.7); circle(wrapX(hash(i) * W - t * drift * deep * .5, W), hash(i + 300) * H, .5 + deep * .32, `rgba(255,255,255,${tw * (.3 + deep * .2)})`); } };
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
  circle(px, py, 9, p ? "#8c4a28" : "#40526e"); x.fillStyle = "#b08468"; x.beginPath(); x.ellipse(px, py + 3, 6, 4.5, 0, 0, 7); x.fill();
  circle(px - 3, py - 2, 1.8, "#fff"); circle(px + 3, py - 2, 1.8, "#fff"); circle(px - 3, py - 2, .9, "#000"); circle(px + 3, py - 2, .9, "#000");
}
const grad = (x0, y0, x1, y1, stops) => { const g = x.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
function path(color, draw) { x.fillStyle = color; x.beginPath(); draw(); x.closePath(); x.fill(); }
// Triebwerksstrahl: Lichtschein, drei Flammenschichten und helle Stoßknoten
function exhaust(power) {
  const glow = x.createRadialGradient(0, 34, 3, 0, 34, 120 * power); glow.addColorStop(0, "#ffb84a99"); glow.addColorStop(1, "#ff5a1a00");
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
  stencil("APE-X", -4, -62, 14);
  x.restore();
}
// Himmelskörper: Oberfläche einmal fein gemalt, dazu Kugelschatten und Lufthülle
const globes = {};
function globe(base) {
  return globes[base] ||= onCanvas(sheet(200, 200), () => {
    const earth = base === "#2a78d0", mars = base === "#c8603a", R = 98, c = 100, disc = () => { x.beginPath(); x.arc(c, c, R, 0, 7); };
    x.save(); disc(); x.clip();
    rect(0, 0, 200, 200, grad(20, 10, 180, 190, earth ? ["#6ac4ff", "#2a78d0", "#123f8a"] : mars ? ["#f0a070", "#c8603a", "#7a2e1c"] : ["#f4f5fa", "#b9bcc8", "#6f7284"]));
    if (earth) {
      for (const [a, b, size, seed] of [[62, 62, 30, 1], [82, 118, 24, 2], [132, 74, 34, 3], [146, 130, 22, 4], [40, 142, 16, 5]]) for (let k = 0; k < 26; k++) { const an = hash(k + seed * 40) * 6.28, d = Math.sqrt(hash(k + seed * 70)) * size; circle(a + Math.cos(an) * d, b + Math.sin(an) * d * .8, 4 + hash(k + seed) * 7, ["#4fa866", "#3d9058", "#7cba68", "#c8b478"][k % 7 === 0 ? 3 : k % 3]); }
      oval(100, 4, 62, 13, "#f4fbff"); oval(100, 198, 56, 11, "#f4fbff");
      for (let k = 0; k < 26; k++) { const a = hash(k + 5) * 200, b = 22 + hash(k + 15) * 156; for (let j = 0; j < 5; j++) oval(a + j * 8, b + Math.sin(j + k) * 2.5, 9 - j, 2.4, "#ffffff8c"); }
    } else {
      for (let k = 0; k < 16; k++) oval(hash(k + 2) * 200, hash(k + 22) * 200, 14 + hash(k + 42) * 30, 8 + hash(k + 62) * 16, mars ? "#9a402640" : "#7d809240");
      for (let k = 0; k < 34; k++) { const a = hash(k + 3) * 200, b = hash(k + 33) * 200, q = 2.5 + Math.pow(hash(k + 63), 3) * 17; circle(a + q * .12, b + q * .12, q * 1.1, mars ? "#ffc09a80" : "#ffffffa0"); circle(a, b, q, mars ? "#96432a" : "#8a8d9e"); circle(a + q * .18, b + q * .18, q * .78, mars ? "#b8583a" : "#a6a9b8"); }
      if (mars) { oval(96, 6, 40, 10, "#fff4ec"); x.strokeStyle = "#7a2c1a"; x.lineWidth = 3; x.beginPath(); x.moveTo(46, 108); x.bezierCurveTo(80, 92, 110, 122, 158, 104); x.stroke(); }
    }
    const shade = x.createRadialGradient(62, 56, 20, 92, 92, 124); shade.addColorStop(0, "#ffffff40"); shade.addColorStop(.4, "#00000000"); shade.addColorStop(.75, "#02041a80"); shade.addColorStop(1, "#02041af0"); rect(0, 0, 200, 200, shade);
    x.restore();
    x.lineWidth = 2; x.strokeStyle = earth ? "#a8e0ffcc" : mars ? "#ffc8a899" : "#ffffff77"; x.beginPath(); x.arc(c, c, R - .5, 2.4, 5.6); x.stroke();
  });
}
function planet(px, py, r, base) {
  if (base === "#2a78d0" || base === "#c8603a") { const g = x.createRadialGradient(px, py, r * .92, px, py, r * 1.28), c = base === "#2a78d0" ? "#6ab8ff" : "#ff9a6a"; g.addColorStop(0, c + "88"); g.addColorStop(1, c + "00"); circle(px, py, r * 1.28, g); }
  x.drawImage(globe(base), px - r * 1.0204, py - r * 1.0204, r * 2.0408, r * 2.0408);
}
function caption(s, k) {
  if (k <= 0) return;
  x.save(); x.globalAlpha = Math.min(1, k);
  x.font = `400 19px ${TITLE}`; const w = x.measureText(s).width + 48;
  plate(W / 2 - w / 2, H - 58, w, 40, 20, "255,122,26"); text(s, W / 2, H - 31, 19, "#fff6a8");
  x.restore();
}
const fade = (t, a, b) => Math.min(seg(t, a, a + .35), 1 - seg(t, b - .35, b));

/* Bausteine, aus denen die Reisen bestehen */
const FUR = p => p ? ["#8c4a28", "#4c2413", "#c47d4c"] : ["#40526e", "#1e2a3c", "#6f8bab"];
function climber(p, px, py, s) {
  const [fur, dark, light] = FUR(p);
  x.save(); x.translate(px, py); x.scale(s, s);
  drawMoving({ p, x: 0, y: 0, stride: py * 1.4, throwT: 0, jump: null }, "climb", fur, dark, light, "#b08468");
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
// Mond- und Marsboden: Gebirge, Hügel, Krater mit Lichtkante, Geröll
function groundArt(top, mars) {
  const c = mars ? [["#a04a34", "#7a3428"], ["#b85a3c", "#8a3e2a"], ["#e08a58", "#a04a2c"]] : [["#5d6175", "#3c3f52"], ["#7d8194", "#50536a"], ["#c9cbd8", "#70738a"]];
  for (const [px, t, w] of mars ? [[250, 290, 250], [700, 240, 290], [960, 310, 200]] : [[90, 330, 200], [420, 350, 170], [760, 315, 230]]) peak(px, t, w, c[0][0], c[0][1]);
  if (mars) rect(0, 200, W, 340, grad(0, 200, 0, top, ["#f0a87800", "#f0a87877"]));
  hills(2, top - 6, 40, 130, c[1]);
  x.fillStyle = grad(0, top, 0, H, c[2]); x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 8) x.lineTo(px, top + Math.sin(px * .021) * 2.5); x.lineTo(W, H); x.fill();
  for (let px = 0; px < W; px += 8) line([[px, top + 1 + Math.sin(px * .021) * 2.5], [px + 8, top + 1 + Math.sin((px + 8) * .021) * 2.5]], mars ? "#ffc898" : "#f4f5fb", 2);
  const dark = mars ? "#7a3220" : "#5a5d70", lit = mars ? "#ffbe90" : "#eef0f8";
  for (const [a, b, q] of [[90, 474, 40], [330, 515, 56], [610, 466, 26], [860, 500, 48], [500, 446, 14], [720, 526, 30], [200, 452, 12]]) {
    oval(a, b, q, q * .3, grad(0, b - q * .3, 0, b + q * .3, [dark, mars ? "#b05c3c" : "#8e91a4"]));
    x.strokeStyle = lit; x.lineWidth = 2.2; x.beginPath(); x.ellipse(a, b + 1, q + 1, q * .3 + 1, 0, .15, 2.99); x.stroke(); x.strokeStyle = dark; x.lineWidth = 1.2; x.beginPath(); x.ellipse(a, b, q, q * .3, 0, 3.3, 6.1); x.stroke();
  }
  for (let i = 0; i < 46; i++) { const a = hash(i + 4) * W, b = top + 10 + hash(i + 44) * (H - top - 12), q = 1.5 + hash(i + 84) * 4.5; oval(a + 2, b + q * .5, q * 1.3, q * .4, "#00000040"); oval(a, b, q, q * .72, grad(a - q, b - q, a + q, b + q, [lit, dark])); }
}
// Startturm aus Fachwerk neben der Rakete
function gantry(px, top, base) {
  for (const d of [-17, 17]) { line([[px + d, base], [px + d, top]], "#2a1c2c", 7); line([[px + d, base], [px + d, top]], "#d8503c", 4.4); line([[px + d - 1, base], [px + d - 1, top]], "#ff9a7a", 1.2); }
  for (let y = base; y > top + 10; y -= 26) { line([[px - 17, y], [px + 17, y - 26]], "#8a2c24", 2.4); line([[px + 17, y], [px - 17, y - 26]], "#c84a38", 2.4); line([[px - 17, y - 26], [px + 17, y - 26]], "#f0e8e0", 2.6); }
  for (const y of [top + 60, top + 130]) { rect(px - 62, y, 46, 6, grad(0, y, 0, y + 6, ["#f0e8e0", "#8a7f86"])); line([[px - 60, y + 6], [px - 17, y + 22]], "#8a2c24", 2); }
  rect(px - 24, top - 6, 48, 7, "#f0e8e0"); line([[px, top - 6], [px, top - 34]], "#c9ccd4", 2); circle(px, top - 35, 3, "#ff5a5a");
}
// Start: Leiter hoch, Countdown, Abheben
function liftoff(t, ground, door) {
  const lift = t < 7.2 ? 0 : Math.pow(t - 7.2, 2.2) * 190;
  ground(); gantry(612, 130, 466);
  if (Math.sin(t * 5) > 0) { const g = x.createRadialGradient(612, 95, 1, 612, 95, 22); g.addColorStop(0, "#ff5a5acc"); g.addColorStop(1, "#ff5a5a00"); circle(612, 95, 22, g); }
  for (const dx of [412, 548]) { line([[dx, 420], [dx, 466]], INK, 11); line([[dx, 420], [dx, 466]], "#8a8496", 8); line([[dx - 2, 420], [dx - 2, 464]], "#c9c4d4", 2); }
  rect(394, 406, 172, 16, INK); rect(396, 408, 168, 12, grad(0, 408, 0, 420, ["#c9c4d4", "#6b6578"])); x.save(); x.beginPath(); x.rect(396, 413, 168, 7); x.clip(); for (let i = 0; i < 14; i++) line([[396 + i * 14, 424], [406 + i * 14, 410]], i % 2 ? "#1c1826" : "#ffd23f", 6); x.restore();
  rocket(480, 410 - lift, 1, t > 7 ? seg(t, 7, 7.6) : 0, t > 5.4);
  if (t < 5.6) { x.fillStyle = "#101426"; x.beginPath(); x.ellipse(480, door - lift, 17, 24, 0, 0, 7); x.fill(); ladder(480, door, 466); }
  if (t > 6.8) for (let i = 0; i < 26; i++) { const k = seg(t, 6.8 + (i % 5) * .08, 8.2); const px = 480 + (i - 13) * 24 * k, py = 466 - (i % 4) * 15 * k, q = 8 + k * (20 + i % 3 * 10), g = x.createRadialGradient(px - q * .3, py - q * .4, 1, px, py, q), hot = Math.abs(i - 13) < 5; g.addColorStop(0, hot ? "#fff0c8" : "#ffffff"); g.addColorStop(.6, hot ? "#f0c8a8ee" : "#dcd6e6ee"); g.addColorStop(1, "#8a829c99"); circle(px, py, q, g); }
  if (t < 5.6) boarding(t, 480, 466, door);
  if (t > 5.3 && t < 7.2) { const n = 3 - Math.floor((t - 5.3) / .63); text(String(Math.max(1, n)), 720, 220, 90 + ((t - 5.3) % .63) * 30, "#ffe45c"); }
}
// Flug von einem Himmelskörper zum anderen
function cruise(t, k, from, to) {
  still("deep", () => { sky("#04030f", "#14103a"); starfield(260, H); }); stars(t, 60, 60);
  planet(mix(230, 90, k), mix(520, 500, k), mix(260, 90, k), from);
  planet(mix(900, 800, k), mix(60, 130, k), mix(26, 100, k), to);
  x.save(); x.translate(mix(330, 590, k), mix(400, 250, k) + Math.sin(t * 2) * 6); x.rotate(1.02); rocket(0, 130, .95, .7, true); x.restore();
  x.save(); x.translate(mix(470, 250, k), mix(260, 130, k)); x.rotate(t * 1.7); drawBanana(18); x.restore();
}
// Die Verfolger: eine Rakete Marke Eigenbau aus Baustellenklo, Gerüst und Klebeband
function junkRocket(px, base, t) {
  const edge = (c, f, w = 1.6) => { path(c, f); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = "round"; x.stroke(); };
  x.save(); x.translate(px, base + Math.sin(t * 23) * 1.5); x.rotate(Math.sin(t * 5) * .05);
  const glow = x.createRadialGradient(0, 14, 2, 0, 14, 50); glow.addColorStop(0, "#ffb84a88"); glow.addColorStop(1, "#ff5a1a00"); circle(0, 14, 50, glow);
  for (const [c, w, l] of [["#ff5a1a", 15, 1], ["#ffb020", 10, .72], ["#fff6d0", 5, .42]]) { const len = (34 + Math.random() * 16) * l; path(c, () => { x.moveTo(-w, 0); x.quadraticCurveTo(-w, len * .6, 0, len); x.quadraticCurveTo(w, len * .6, w, 0); }); }
  for (const d of [-1, 1]) { // Baugerüst mit Gasflaschen
    for (const [c, w] of [[INK, 5.5], ["#b9c2ce", 3]]) { line([[d * 27, -112], [d * 40, 6]], c, w); for (let y = -92; y < 0; y += 30) line([[d * 25, y], [d * 37, y + 18]], c, w - 1); }
    edge(grad(d * 34 - 7, 0, d * 34 + 7, 0, ["#ffb09a", "#d8404c", "#7a1826"]), () => x.roundRect(d * 34 - 6, -46, 12, 34, 5)); rect(d * 34 - 2, -50, 4, 5, "#c9a227");
  }
  edge(grad(-24, 0, 24, 0, ["#7ac0f8", "#2f7ad0", "#17437e"]), () => x.roundRect(-24, -112, 48, 112, 3), 2);
  rect(-24, -111, 48, 8, "#1d5699"); rect(-22, -102, 3, 98, "#ffffff55"); for (let i = 0; i < 3; i++) rect(8 + i * 4, -107, 2.4, 2.4, "#0d2a50");
  edge(grad(-14, 0, 14, 0, ["#8accff", "#3f8ae0", "#2a66b4"]), () => x.roundRect(-15, -94, 30, 78, 2), 1.2); circle(9, -50, 3, INK); circle(9, -50, 2, "#e8edf2");
  x.save(); x.translate(0, -34); x.fillStyle = "#ffffffdd"; x.beginPath(); x.arc(0, -5, 2.4, 0, 7); x.fill(); line([[0, -2], [0, 4]], "#ffffffdd", 3); line([[-2, 9], [0, 4], [2, 9]], "#ffffffdd", 1.6); x.restore(); // WC-Männchen
  edge("#16233f", () => x.roundRect(-12, -91, 24, 25, 4)); x.save(); x.beginPath(); x.roundRect(-11, -90, 22, 23, 3); x.clip(); rect(-9, -70, 18, 8, "#3a5a8a"); apeFace(0, -76); x.restore();
  edge("#ffd23a", () => { x.moveTo(-9, -81); x.arc(0, -81, 9, Math.PI, 0); x.lineTo(11, -80); x.lineTo(-11, -80); }, 1.2); // Hausmeister mit Helm
  edge(grad(-28, 0, 28, 0, ["#ffc07a", "#e8841c", "#9a4a08"]), () => { x.moveTo(-29, -111); x.lineTo(-2, -156); x.quadraticCurveTo(0, -160, 2, -156); x.lineTo(29, -111); }, 2);
  path("#fff6ec", () => { x.moveTo(-18, -129); x.lineTo(18, -129); x.lineTo(13, -138); x.lineTo(-13, -138); }); rect(-33, -113, 66, 5, INK); rect(-32, -112, 64, 3, "#ffa040"); // Baustellenhütchen
  for (const [a, b, c, d] of [[-25, -22, 25, -32], [-25, -60, -10, -52]]) { line([[a, b], [c, d]], "#7a808c", 9); line([[a, b - 1], [c, d - 1]], "#d5d9e2", 6.5); } // Klebeband
  line([[14, -146], [14, -184]], INK, 3.4); line([[14, -146], [14, -184]], "#9aa4b2", 1.8);
  const wave = Math.sin(t * 9) * 2; edge("#e8333f", () => { x.moveTo(15, -184); x.quadraticCurveTo(28, -188 + wave, 46, -182); x.lineTo(46, -165); x.quadraticCurveTo(28, -171 + wave, 15, -166); }, 1.4); text("🔧", 30, -170 + wave * .5, 12);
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
  if (u > 13.7) { pennant(300, 340, 440, seg(u, 13.7, 14.2), u); }
  const th = seg(u, 14.1, 15);
  if (u > 14.1 && u < 15) { x.save(); x.translate(mix(650, 400, th), 350 - Math.sin(th * Math.PI) * 190); x.rotate(u * 5); drawBanana(15); x.restore(); }
  if (u >= 15 && u < 15.7) text("BONK!", 390, 290, 34, "#ffe45c");
  if (u > 15.6) world.guests(u);
}
function pennant(px, top, base, k, t) {
  line([[px, base], [px, top - 6]], INK, 6.5); line([[px, base], [px, top - 6]], "#e8edf2", 4); circle(px, top - 8, 4, "#ffd23f");
  const w = 80 * k, wave = a => Math.sin(t * 5 - a * .07) * 3.5 * a / 80, cloth = () => { x.beginPath(); for (let a = 0; a <= w; a += 4) x.lineTo(px + 2 + a, top + wave(a)); for (let a = w; a >= 0; a -= 4) x.lineTo(px + 2 + a, top + 48 + wave(a)); x.closePath(); };
  cloth(); x.fillStyle = "#d6364a"; x.fill(); x.save(); x.clip();
  for (let a = 0; a < w; a += 4) { const f = Math.cos(t * 5 - a * .07); rect(px + 2 + a, top - 8, 4.5, 64, f > 0 ? `rgba(70,0,20,${f * .28})` : `rgba(255,220,200,${-f * .28})`); }
  if (k > .9) { x.translate(px + 41, top + 22 + wave(40)); drawBanana(20); } x.restore();
  cloth(); x.strokeStyle = INK; x.lineWidth = 1.8; x.stroke();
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
const spaceSky = t => { still("space", () => { sky("#02010a", "#12112e"); starfield(300, 440); }); stars(t, 24, 0); };

function stencil(s, px, py, size) { x.font = `400 ${size}px ${TITLE}`; x.textAlign = "center"; x.fillStyle = "#23407a"; x.fillText(s, px, py); }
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
  stencil("APE AIR", 2, 4, 11);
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
function alps(t, castle) {
  still("alps" + !!castle, () => {
    rect(0, 0, W, H, grad(0, 0, 0, 430, ["#2566bd", "#5aa4e6", "#c5e4f8", "#fff0d4"]));
    const snow = ["#ffffff", "#c9dbef"], g = x.createRadialGradient(800, 90, 10, 800, 90, 260); g.addColorStop(0, "#fffbe0"); g.addColorStop(.12, "#fff2b0cc"); g.addColorStop(1, "#ffe9a000"); circle(800, 90, 260, g);
    for (const [px, top, w] of [[20, 260, 240], [330, 230, 250], [620, 250, 240], [920, 220, 270]]) peak(px, top, w, "#adc5de", "#94b1cf", ["#f4f9fd", "#d3e2f0"], .22);
    rect(0, 280, W, 260, grad(0, 280, 0, 440, ["#e6eff600", "#e6eff6c0"]));
    for (const [px, top, w] of [[160, 205, 280], [760, 180, 310], [470, 270, 250]]) peak(px, top, w, "#8aa6c6", "#6684aa", snow, .28);
    rect(0, 330, W, 210, grad(0, 330, 0, 470, ["#e6eff600", "#e6eff6a0"]));
    hills(2, 446, 50, 120, ["#8cbf7c", "#5a9460"]);
    if (!castle) { pines(474, 30, 46, ["#4f8c6c", "#3b7258"], 3); return pines(520, 38, 66, ["#33704f", "#245840"], 8); }
    pines(440, 28, 40, ["#4f8c6c", "#3b7258"], 3);
    castleShape(560, 490, 1.2);
    x.fillStyle = grad(0, 462, 0, H, ["#86c066", "#3f7a46"]); x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W; px += 10) x.lineTo(px, 466 + Math.sin(px * .012 + 1) * 5); x.lineTo(W, H); x.fill();
    path("#d8c498", () => { x.moveTo(548, 466); x.bezierCurveTo(520, 490, 470, 500, 400, H); x.lineTo(560, H); x.bezierCurveTo(560, 505, 572, 490, 570, 466); });
    for (let i = 0; i < 120; i++) { const a = hash(i) * W, b = 474 + hash(i + 130) * 62; line([[a, b], [a + 1.5, b - 5 - hash(i) * 4]], i % 2 ? "#a8dc7c" : "#4a8a4c", 1.2); if (i % 4 === 0) circle(a + 5, b - 4, 1.9, ["#ffffff", "#ffd23f", "#ff7a9a"][i % 3]); }
    for (const [a, b, q] of [[40, 478, 1.2], [108, 472, .9], [880, 474, 1.1], [760, 470, .75]]) tree(a, b, q);
  });
  for (let i = 0; i < 5; i++) puff(wrapX(i * 260 - t * 30, 1300) - 170, 70 + i * 23 % 70, .55 + i % 3 * .18, .96);
}
// Fallschirm mit gewölbten Bahnen
function chute(px, py, c, t) {
  for (const dx of [-54, -27, 0, 27, 54]) line([[px + dx, py - 128 + Math.abs(dx) * .06], [px + Math.sign(dx) * 7, py - 64]], "#2c2436", 1.3);
  const dome = () => { x.beginPath(); x.moveTo(px - 58, py - 126); x.bezierCurveTo(px - 58, py - 206, px + 58, py - 206, px + 58, py - 126); for (let k = 3; k >= -3; k--) x.quadraticCurveTo(px + k * 16.6, py - 136 + Math.sin(t * 6 + k) * 1.5, px + (k - .5) * 16.6, py - 126); x.closePath(); };
  dome(); x.fillStyle = c; x.fill(); x.save(); x.clip();
  for (const k of [-.66, 0, .66]) path("#ffffffd8", () => { x.moveTo(px, py - 190); x.quadraticCurveTo(px + (k - .17) * 74, py - 170, px + (k - .16) * 58, py - 118); x.lineTo(px + (k + .16) * 58, py - 118); x.quadraticCurveTo(px + (k + .17) * 74, py - 170, px, py - 190); });
  const g = x.createRadialGradient(px - 20, py - 172, 4, px, py - 140, 72); g.addColorStop(0, "#ffffff99"); g.addColorStop(.4, "#ffffff00"); g.addColorStop(1, "#1a103088"); rect(px - 60, py - 210, 120, 100, g); x.restore();
  dome(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke();
}

// Besucher mit Kameras drängen ins Bild
function tourists(t, k) {
  for (let i = 0; i < 5; i++) {
    const px = mix(W + 60 + i * 50, 760 + i * 42, k) + (i % 2) * 6, base = 505 + (i % 2) * 14, col = ["#3d7fd9", "#e8b23a", "#44a86a", "#8a5ac8", "#e05a4a"][i];
    oval(px, base + 1, 13, 3, "#00000038");
    for (const [c, w] of [[INK, 8], ["#2d3550", 5]]) line([[px - 6, base], [px, base - 18], [px + 6, base]], c, w);
    for (const [c, w] of [[INK, 16.5], [col, 13]]) line([[px, base - 18], [px, base - 42]], c, w); line([[px - 4, base - 20], [px - 4, base - 42]], "#ffffff55", 2.6);
    circle(px, base - 52, 10.4, INK); circle(px, base - 52, 9, grad(px - 9, 0, px + 9, 0, ["#ffdcb8", "#dca478"])); rect(px - 13, base - 63, 26, 6.6, INK); rect(px - 12, base - 62, 24, 4.6, "#f4eed4"); rect(px - 7, base - 69, 14, 7, "#e8e2c8"); rect(px - 7, base - 64.5, 14, 2, col); circle(px - 3, base - 53, 1.4, "#222"); circle(px - 8, base - 50, 1.4, "#222");
    line([[px, base - 36], [px - 14, base - 46]], "#eebd96", 4); rect(px - 24, base - 53, 12, 9, "#222"); circle(px - 18, base - 48, 2.5, "#6ab8ff");
    if (((t * 1.3 + i * .37) % 1) > .92) { circle(px - 24, base - 54, 11, "#ffffffcc"); }
  }
}

// Flughafen im Abendrot
function airport() {
  rect(0, 0, W, H, grad(0, 0, 0, 440, ["#1b2560", "#5a4590", "#e07a70", "#ffc890"]));
  const g = x.createRadialGradient(800, 400, 10, 800, 400, 330); g.addColorStop(0, "#fff0c0"); g.addColorStop(.1, "#ffd890cc"); g.addColorStop(1, "#ff9a6000"); circle(800, 400, 330, g); circle(800, 402, 34, "#fff4d0");
  for (let i = 0; i < 12; i++) oval(hash(i + 6) * W, 120 + i * 20, 130 + hash(i) * 120, 4 + hash(i + 3) * 5, i % 2 ? "#ffd0b040" : "#7a4a9040");
  starfield(40, 130);
  row(5, 335, 60, 48, ["#8a5a88", "#e09a88"], "tower", false); row(8, 372, 46, 56, ["#4a3a70", "#8a5a78"], "tower", true);
  rect(0, 398, 330, 46, grad(0, 398, 0, 444, ["#e8e2ee", "#8a829c"])); rect(0, 392, 338, 8, "#d6404c"); for (let i = 0; i < 15; i++) rect(8 + i * 21, 408, 16, 22, grad(0, 408, 0, 430, ["#ffe9a8", "#e8a850"])); // Abfertigung
  rect(866, 300, 18, 144, grad(866, 0, 884, 0, ["#f4f0f6", "#8a829c"])); path("#d8d2e0", () => { x.moveTo(844, 278); x.lineTo(906, 278); x.lineTo(894, 304); x.lineTo(856, 304); }); rect(848, 282, 54, 11, "#ffe9a8"); rect(842, 272, 66, 7, "#d6404c"); line([[875, 272], [875, 250]], "#3a3450", 2); circle(875, 249, 3, "#ff5a5a");
  rect(0, 440, W, 100, grad(0, 440, 0, H, ["#7a748c", "#3a3650"])); rect(0, 440, W, 3, "#ffd0a088");
  for (let i = 0; i < 70; i++) rect(hash(i) * W, 446 + hash(i + 70) * 92, 16 + hash(i + 9) * 40, 1, i % 2 ? "#ffffff14" : "#00000022");
  for (let i = 0; i < 12; i++) rect(i * 90, 490, 45, 6, "#f4eed8"); oval(800, 462, 120, 10, "#ffd89040");
}

const SCENES = {
  plane: {
    dur: 17,
    cues: [[1, () => tone(300, 500, .2)], [5.2, () => boom(.2)], [10.4, () => tone(900, 300, .8, "triangle", .08)], [12.3, () => boom(.15)], [13.6, () => tone(220, 220, .4, "square", .08)]],
    draw(t) {
      if (t < 6.4) { // Flughafen
        const go = t < 5 ? 0 : Math.pow(t - 5, 2) * 260;
        still("airport", airport);
        for (let i = 0; i < 24; i++) if ((i + (t * 7 | 0)) % 4 === 0) { circle(i * 42, 447, 8, "#ffe9a044"); circle(i * 42, 447, 3, "#fff6c0"); }
        oval(520 + go, 478, 250 - Math.min(150, go * .3), 9, "#0000004d");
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
        alps(t, true);
        const down = seg(t, 10.3, 12.3);
        for (const p of [0, 1]) {
          const px = p ? 640 : 300, py = mix(-40, 466, down) + (down < 1 ? Math.sin(t * 3 + p * 2) * 6 : 0);
          if (down < 1) { chute(px, py, p ? "#ffb020" : "#d9455f", t); } else if (t < 12.7) for (let k = 0; k < 7; k++) circle(px + (k - 3) * 15 * (1 + (t - 12.3) * 2), 468, 7 * (12.8 - t) * 2, "#e8dcc0aa");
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
        text: ["moon1", "moon2", "moon3", "follow"], from: "#2a78d0", to: "#c9cbd4",
        start: () => still("pad", () => {
          rect(0, 0, W, H, grad(0, 0, 0, 450, ["#141a52", "#5a3a82", "#e0705a", "#ffc07a"])); starfield(90, 190);
          const g = x.createRadialGradient(330, 430, 10, 330, 430, 340); g.addColorStop(0, "#fff0b8"); g.addColorStop(.15, "#ffce80aa"); g.addColorStop(1, "#ff9a5a00"); circle(330, 430, 340, g);
          for (let i = 0; i < 10; i++) oval(hash(i + 16) * W, 130 + i * 22, 140 + hash(i) * 110, 4 + hash(i + 3) * 5, i % 2 ? "#ffc8a038" : "#7a4a9040");
          for (const [px, top, w] of [[40, 270, 240], [330, 310, 190], [640, 290, 230]]) peak(px, top, w, "#7a4a80", "#5a3868", ["#f0b0a0", "#a87098"], .22);
          rect(0, 320, W, 220, grad(0, 320, 0, 460, ["#f0a08000", "#f0a08080"])); castleShape(840, 480, .62, "#3d2a5c"); pines(462, 30, 44, ["#3a2c5a", "#2c2048"], 5);
          rect(0, 462, W, 78, grad(0, 462, 0, H, ["#857a94", "#3c3650"])); rect(0, 462, W, 2.5, "#ffc89a"); for (let i = -4; i < 14; i++) line([[480 + (i - 5) * 50, 464], [480 + (i - 5) * 130, H]], "#2c264044", 1.6); for (const y of [480, 505]) rect(0, y, W, 1.6, "#2c264044");
        }),
        land: { hop: 130, tempo: 2.2, guests: u => junkRocket(850, mix(-60, 428, seg(u, 15.6, 17.6)), u), ground: () => { spaceSky(t); planet(790, 110, 52, "#2a78d0"); still("moon420", () => groundArt(420)); } },
      });
    },
  },
  mars: {
    dur: 19, cues: rocketCues,
    draw(t) {
      voyage(t, {
        text: ["mars1", "mars2", "mars3", "follow"], from: "#c9cbd4", to: "#c8603a",
        start: () => { spaceSky(t); planet(800, 110, 40, "#2a78d0"); still("moon466", () => groundArt(466)); },
        land: { hop: 75, tempo: 3.2, guests: u => { for (const [i, px] of [260, 520, 850, 930].entries()) martianShape(px, 432 + (i % 2) * 8 + 46 * (1 - seg(u, 15.6 + i * .25, 16.4 + i * .25)), 2.1, u + i, i === 2); }, ground: () => { still("mars", () => { rect(0, 0, W, H, grad(0, 0, 0, 430, ["#4a2028", "#9a4a3a", "#f0a870"])); starfield(50, 130); const g = x.createRadialGradient(560, 120, 8, 560, 120, 130); g.addColorStop(0, "#fffaf0"); g.addColorStop(.14, "#ffe8d0cc"); g.addColorStop(1, "#ffd0a000"); circle(560, 120, 130, g); circle(560, 120, 15, "#fffaf0"); groundArt(420, true); }); } },
      });
    },
  },
};

function drawScene(t) {
  const keep = x, c = stage.getContext("2d");
  c.setTransform(RES, 0, 0, RES, 0, 0); c.clearRect(0, 0, W, H); x = c; time = t;
  try {
    SCENES[scene.name].draw(t);
    x.save(); x.globalCompositeOperation = "multiply"; rect(0, 0, W, H, grad(0, 0, 0, H, ["#a9b8a0", "#dcd6b8", "#f2c79a"])); x.restore(); // Farbstimmung des Plakats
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
function cancelScene() { scene = null; stage.hidden = true; stills.clear(); }
function endScene() {
  const s = scene; if (!s) return;
  scene = null; stage.hidden = true; stills.clear(); s.done?.();
}
// Klick oder Taste überspringt (erst nach einem Moment, damit kein Doppelklick alles wegwischt)
stage.addEventListener("pointerdown", () => { if (scene && scene.t > .6) endScene(); });
addEventListener("keydown", e => { if (scene && !paused && !e.repeat && scene.t > .6) { e.stopImmediatePropagation(); e.preventDefault(); endScene(); } }, true);
addEventListener("load", () => { const n = new URLSearchParams(location.search).get("scene"); if (n) playScene(n, showMenu); });
