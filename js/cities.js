"use strict";
/* ---------- Städte: jedes Level spielt in einer anderen ---------- */
// base: Hausfarben, h: Höhenbereich, roof: Dachkante, land: Wahrzeichen im Hintergrund (zeichnet drawLandmark)
// Das Krankenhaus steht in London, das Kaufhaus in Hannover; beide folgen ohne Reise auf ihre Stadt
const CITIES = [
  { id: "ny", noPlanes: true, base: ["#8a3b45", "#6b4a3a", "#565672", "#4d5560", "#7a5f3a"], h: [170, 340], roof: "#cfc6b8" },
  { id: "sg", base: ["#3e8f86", "#e8e4da", "#4a9a6a", "#5aa0c0", "#d8d2c0"], h: [150, 330], roof: "#f4f1e8" },
  { id: "ldn", base: ["#7a3b2e", "#6a4a3a", "#5a5a60", "#8a5a3a", "#4a4a52"], h: [110, 230], roof: "#8a8478" },
  { id: "hosp", base: ["#dfe9ee", "#cfe3ea", "#e8eee8", "#d6e4f0", "#eef0f2"], h: [150, 300], roof: "#ffffff", types: ["surgery", "blood", "ward", "waiting", "revive", "ward", "waiting", "blood", "empty"] },
  { id: "par", inland: true, base: ["#d8cba8", "#cfc3a0", "#c9bfa5", "#bfb8a8", "#d6c9a8"], h: [120, 220], roof: "#4a5260" },
  { id: "ber", inland: true, base: ["#9a9a9a", "#b8a890", "#8a8f98", "#c9b27a", "#7e8a78"], h: [130, 300], roof: "#b0b0b0" },
  { id: "haj", inland: true, base: ["#8a3b2e", "#9a4a36", "#7a3a30", "#a85a40", "#6a3a34"], h: [110, 230], roof: "#c9b8a0" },
  { id: "mall", inland: true, base: ["#d8c8a8", "#c9b27a", "#e0d4bc", "#b8a888", "#d6c3a0"], h: [150, 330], bw: [180, 205], room: 96, big: true, roof: "#9a7a3a", types: ["atrium", "boutique", "foodcourt", "rush"] },
  { id: "tyo", quake: true, fates: ["quake"], base: ["#3a4468", "#5a3a6a", "#2f5a6a", "#4a4a5a", "#7a3a5a"], h: [150, 330], roof: "#9aa4b8" },
  { id: "dxb", base: ["#c9a46a", "#6a98b8", "#d8c08a", "#4a7a9a", "#b8905a"], h: [200, 340], roof: "#f0e6c8" },
  { id: "rio", base: ["#e0a060", "#d86a7a", "#6ac08a", "#e8d060", "#6a9ad8"], h: [120, 250], roof: "#fff4e0" },
  { id: "cai", inland: true, base: ["#c9a46a", "#b8905a", "#d8bc88", "#a8825a", "#c98a5a"], h: [110, 220], roof: "#e8d8b0" },
  { id: "skp", inland: true, quake: true, base: ["#e0cfa8", "#c98a5a", "#d8b48a", "#b87a5a", "#e8dcc0"], h: [110, 230], roof: "#b0563a" },
  { id: "winter", inland: true, base: ["#7a8fa8", "#8a6a5a", "#6a7a90", "#9a8a78", "#5f7a7a"], h: [130, 300], roof: "#ffffff", snow: true, sky: { day: ["#9db2c6", "#e8eff4"], dusk: ["#4a5a7a", "#e8b0a0"], night: ["#0d1a30", "#3a4c6c"] }, types: ["fire", "tree", "eat", "sleep", "tv", "study", "fire", "tree", "love", "empty"] },
  { id: "castle", base: ["#e8e6e0", "#d8d4c8", "#cfd2da", "#e0d8c8"], h: [125, 320], bw: [180, 205], room: 96, big: true, roof: "#3a5a8a", merlons: true, scene: "plane", inland: true, types: ["tourney", "throne", "feast", "tour"] },
  { id: "luna", modular: true, base: ["#aeb4c2", "#8a92a4", "#c4c8d2", "#767e90"], h: [110, 250], roof: "#dfe6ee", space: true, grav: .17, wind: 0, scene: "moon", sky: { day: ["#02010a", "#141230"], dusk: ["#02010a", "#141230"], night: ["#02010a", "#141230"] }, types: ["astro", "greenhouse", "study", "sleep", "eat", "astro", "tv", "empty"] },
  { id: "mars", modular: true, base: ["#b8705a", "#9a5a4a", "#c88a6a", "#8a6a62"], h: [110, 260], roof: "#f0d8c8", space: true, grav: .38, wind: .4, scene: "mars", sky: { day: ["#7a3a30", "#eaa878"], dusk: ["#5a2a30", "#d88860"], night: ["#1c0c14", "#5a2a28"] }, types: ["greenhouse", "astro", "eat", "study", "greenhouse", "sleep", "tv", "empty"] },
];
let curCity = 0;
// Schwerkraft des Ortes (Erde = 1) und wie tief ein Affe schadlos springt
const grav = () => CITIES[curCity].grav || 1;
const maxDrop = () => 150 / grav();
// Schneefall vor der Stadt: Wind schiebt die Flocken, jede fällt mit eigenem Tempo
function drawSnow() {
  if (!CITIES[curCity].snow) return;
  x.fillStyle = "#ffffffd0";
  for (let i = 0; i < 130; i++) {
    const v = 22 + (i % 7) * 7, sz = 1 + (i % 3) * .7;
    const px = (((i * 97.3 + time * (wind * .35 + Math.sin(time * .6 + i) * 6)) % (W + 40)) + W + 40) % (W + 40) - 20, py = (i * 53.7 + time * v) % (H + 10) - 5;
    x.fillRect(px, py, sz, sz);
  }
}
function poly(pts, c) { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); }
// Neues Rathaus Hannover, Teichseite: Kuppelturm mit Steinlaterne, zwei kantige Seitentürme, rote Dächer, Giebel.
// flat = nur der Umriss in einer Farbe, sonst in Farbe ausgemalt
function paintRathaus(X, night, flat) {
  const [stone, dark, trim, tile, copper, deep, glass] = night ? ["#6f6786", "#4c4668", "#948aa6", "#6a2c3c", "#3f8078", "#24564f", "#ffd877"] : ["#cbb78f", "#a08a62", "#eadcb8", "#b04a30", "#7cc0a0", "#3f8a70", "#4a5468"];
  const R = (a, y, w, h, c) => rect(X + a, y, w, h, flat || c), P = (pts, c) => poly(pts.map(([a, y]) => [X + a, y]), flat || c);
  const side = (a, y, w, h) => { if (!flat) { rect(X + a + w * .7, y, w * .3, h, "#3a2a1a38"); rect(X + a, y, w * .12, h, "#ffffff40"); } };
  const arch = (a, y, w, h) => { if (flat) return; for (const [o, c] of [[1.6, trim], [0, glass]]) { x.fillStyle = c; x.beginPath(); x.roundRect(X + a - w / 2 - o, y - o, w + o * 2, h + o * 2, [w / 2 + o, w / 2 + o, 0, 0]); x.fill(); } rect(X + a - .5, y, 1, h, trim); };
  const gable = (m, w, y, h, c = stone) => { // geschweifter Giebel mit Kugel
    x.fillStyle = flat || c; x.beginPath(); x.moveTo(X + m - w, y); x.quadraticCurveTo(X + m - w * .62, y - h * .1, X + m - w * .56, y - h * .45); x.quadraticCurveTo(X + m - w * .2, y - h * .55, X + m, y - h); x.quadraticCurveTo(X + m + w * .2, y - h * .55, X + m + w * .56, y - h * .45); x.quadraticCurveTo(X + m + w * .62, y - h * .1, X + m + w, y); x.fill();
    if (!flat) { x.strokeStyle = trim; x.lineWidth = 1.3; x.stroke(); } circle(X + m, y - h - 1.5, 1.9, flat || trim);
  };
  const base = H - 320;
  x.save(); x.translate(0, 34); // die Spitze bleibt unter der Sonne
  // Flügel: Dächer, Wände, Gesims
  for (const d of [-1, 1]) {
    P([[d * 80, 322], [d * 80, 284], [d * 198, 290], [d * 216, 322]], tile);
    R(d > 0 ? 70 : -218, 320, 148, base, stone); R(d > 0 ? 70 : -218, 319, 148, 2.4, trim);
    for (const m of [99, 124]) { gable(d * m, 9, 321, 17); } gable(d * 200, 17, 322, 36);
    if (!flat) { rect(X + (d > 0 ? 70 : -218), 366, 148, 1.6, dark); for (const m of [92, 112, 198]) arch(d * m, 334, 10, 24); }
  }
  // Seitentürme: wuchtig und viereckig, mit Uhrgeschoss und gestufter Kupferhaube
  for (const d of [-1, 1]) {
    const m = d * 152;
    R(m - 18, 250, 36, H - 250, stone); side(m - 18, 250, 36, H - 250); R(m - 21, 248, 42, 4, trim); R(m - 19, 300, 38, 2, trim);
    for (const q of [-18, 14]) P([[m + q, 249], [m + q + 2, 236], [m + q + 4, 249]], stone);
    R(m - 13, 232, 26, 17, stone); side(m - 13, 232, 26, 17); R(m - 15, 230, 30, 3, trim);
    P([[m - 14, 231], [m - 8, 212], [m - 5, 206], [m + 5, 206], [m + 8, 212], [m + 14, 231]], copper); if (!flat) P([[m + 5, 206], [m + 8, 212], [m + 14, 231], [m + 5, 231]], deep);
    R(m - 4, 196, 8, 11, stone); P([[m - 5.5, 197], [m, 180], [m + 5.5, 197]], copper); R(m - .7, 170, 1.4, 12, deep);
    arch(m, 264, 9, 24); arch(m, 236, 6, 11);
  }
  // Kuppelturm: hohe Bogenfenster, Giebelchen am Kuppelrand
  R(-45, 214, 90, 90, stone); side(-45, 214, 90, 90); R(-47, 252, 94, 2.4, trim);
  x.fillStyle = flat || (() => { const g = x.createLinearGradient(X - 38, 0, X + 38, 0); g.addColorStop(0, night ? "#5c9c92" : "#b9e4cd"); g.addColorStop(.5, copper); g.addColorStop(1, night ? "#1c443f" : "#2f7560"); return g; })();
  x.beginPath(); x.moveTo(X - 39, 216); x.bezierCurveTo(X - 38, 184, X - 24, 168, X - 10, 163); x.lineTo(X + 10, 163); x.bezierCurveTo(X + 24, 168, X + 38, 184, X + 39, 216); x.fill();
  if (!flat) { x.strokeStyle = "#2f7560b0"; x.lineWidth = 1.1; for (const k of [-.62, -.22, .22, .62]) { x.beginPath(); x.moveTo(X + 39 * k, 214); x.bezierCurveTo(X + 38 * k, 184, X + 24 * k, 168, X + 10 * k, 163); x.stroke(); } }
  for (const m of [-36, 36]) { R(m - 5, 206, 10, 20, stone); P([[m - 6, 207], [m, 194], [m + 6, 207]], stone); }
  gable(0, 17, 222, 24); gable(-25, 8, 220, 13); gable(25, 8, 220, 13);
  if (!flat) { circle(X, 224, 8.6, trim); circle(X, 224, 7, night ? "#fff0b0" : "#fbf6e6"); line([[X, 224], [X, 219]], "#222", 1.2); line([[X, 224], [X + 4, 226]], "#222", 1.2); } // Uhr
  for (const m of [-27, 0, 27]) arch(m, m ? 227 : 237, 10, m ? 34 : 24);
  // Laterne: drei Stufen aus Stein, oben die Spitze
  R(-12, 148, 24, 16, stone); side(-12, 148, 24, 16); R(-14, 146, 28, 3, trim); R(-8.5, 132, 17, 15, stone); side(-8.5, 132, 17, 15); R(-10, 130, 20, 2.6, trim);
  for (const d of [-1, 1]) P([[d * 14, 148], [d * 12, 137], [d * 10, 148]], stone);
  R(-5, 119, 10, 12, stone); P([[-6.5, 120], [0, 104], [6.5, 120]], copper); R(-.8, 92, 1.6, 14, deep); arch(0, 136, 5, 10); for (const q of [-6, 6]) arch(q, 152, 4, 10);
  // Mittelbau: großes rotes Dach, drei Giebel, darunter drei hohe Saalfenster
  P([[-84, 306], [-70, 266], [70, 266], [84, 306]], tile); if (!flat) rect(X - 70, 266, 140, 2, night ? "#8a4450" : "#e08a68"); R(-84, 304, 168, H - 304, stone); R(-86, 302, 172, 3, trim);
  for (const m of [-50, 0, 50]) { gable(m, 21, 304, 42); arch(m, 284, 8, 15); arch(m, 322, 18, 34); }
  for (const m of [-83, -26, 26, 83]) { R(m - 2.5, 298, 5, H - 298, flat || dark); P([[m - 3, 299], [m, 288], [m + 3, 299]], trim); }
  if (!flat) rect(X - 84, 368, 168, 1.8, dark);
  x.restore();
}
// Skopje: der Krieger zu Pferd auf seiner Säule, dahinter die Festung Kale auf dem Hügel. flat wie beim Rathaus
function paintSkopje(X, night, flat) {
  const [grass, grass2, wall, wallDark, pillar, pillarDark, gold, bronze, bronze2] = night ? ["#2c4a4c", "#1f363c", "#6a6480", "#4a4664", "#8a829c", "#5a5472", "#b08a50", "#5c4a44", "#8a6c52"] : ["#8fae72", "#5f8a5a", "#cdb98e", "#a08c66", "#efe6d2", "#c0b294", "#c99a48", "#5e4630", "#96704a"];
  const R = (a, y, w, h, c) => rect(X + a, y, w, h, flat || c), P = (pts, c) => poly(pts.map(([a, y]) => [X + a, y]), flat || c), L = (pts, c, w) => line(pts, flat || c, w);
  // Burghügel
  x.fillStyle = flat || grad(0, 318, 0, 430, [grass, grass2]); x.beginPath(); x.moveTo(X - 300, H); x.bezierCurveTo(X - 250, 372, X - 230, 328, X - 150, 322); x.lineTo(X + 150, 318); x.bezierCurveTo(X + 235, 322, X + 255, 372, X + 300, H); x.fill();
  // Mauern mit Zinnen und viereckige Türme
  const merlons = (a, w, y) => { for (let k = 0; k < w - 4; k += 9) R(a + k, y - 6, 5, 7, wall); };
  for (const [a, w, y] of [[-200, 160, 306], [40, 165, 302]]) { R(a, y, w, 42, wall); merlons(a, w, y); if (!flat) { rect(X + a, y + 8, w, 1.6, wallDark); for (let k = 0; k < 26; k++) rect(X + a + hash(k + a) * (w - 8), y + 12 + hash(k + 40) * 24, 6, 2, wallDark + "90"); } }
  for (const [m, w, y] of [[-200, 32, 276], [-120, 30, 284], [124, 30, 278], [204, 34, 268]]) {
    R(m - w / 2, y, w, 76, wall); R(m - w / 2 - 2, y - 2, w + 4, 5, wall); merlons(m - w / 2 - 2, w + 8, y - 1);
    if (!flat) { rect(X + m + w * .2, y + 3, w * .3, 73, "#2a1e1830"); rect(X + m - 2, y + 18, 4, 12, night ? "#ffd877" : "#4a4238"); }
  }
  if (!flat) for (let i = 0; i < 34; i++) circle(X - 225 + hash(i) * 450, 352 + hash(i + 9) * 40, 6 + hash(i + 5) * 6, i % 2 ? grass : grass2); // Büsche am Hang
  // Säule mit Reliefringen auf dem Brunnen
  R(-34, 392, 68, H - 392, pillarDark); R(-24, 376, 48, 18, pillar); R(-14, 238, 28, 140, pillar);
  if (!flat) { rect(X + 6, 238, 8, 140, "#3a2a1a38"); rect(X - 14, 238, 4, 140, "#ffffff50"); }
  for (const y of [252, 286, 320, 354]) { R(-16, y, 32, 5, gold); if (!flat) for (let k = -12; k < 12; k += 6) rect(X + k, y + 10, 3.4, 13, pillarDark); }
  R(-18, 232, 36, 8, pillar); R(-25, 225, 50, 8, gold);
  // Reiter: das Pferd steigt, das Schwert zeigt nach oben
  x.save(); x.translate(X, 226); x.scale(1.18, 1.18);
  L([[-19, -27], [-30, -21], [-33, -6]], bronze, 4.5);
  L([[-15, -24], [-21, -12], [-15, 0], [-10, 0]], bronze, 5); L([[-10, -22], [-8, -10], [-2, 0], [3, 0]], bronze2, 5);
  L([[11, -36], [26, -41], [26, -29]], bronze, 4); L([[9, -32], [22, -30], [19, -18]], bronze2, 4);
  x.fillStyle = flat || grad(0, -50, 0, -20, [bronze2, bronze]); x.beginPath(); x.ellipse(-2, -33, 20, 10, -.55, 0, 7); x.fill();
  poly([[4, -46], [17, -64], [25, -60], [16, -34]], flat || bronze2); L([[21, -60], [32, -53]], bronze2, 7); poly([[17, -62], [19, -70], [23, -62]], flat || bronze); L([[6, -50], [11, -59], [17, -65]], bronze, 3.5); // Hals, Kopf, Mähne
  poly([[-3, -60], [-20, -50], [-24, -38], [-6, -42]], flat || (night ? "#6a3a3c" : "#8a4a34")); // Umhang
  L([[-2, -43], [0, -60]], bronze, 9); L([[-1, -43], [7, -33], [4, -25]], bronze, 4.5); circle(1, -69, 4.8, flat || bronze2); L([[-4, -72], [0, -76], [5, -74]], gold, 2.6);
  L([[0, -59], [9, -65], [13, -76]], bronze2, 4); L([[13, -76], [19, -95]], night ? "#c8d0e0" : "#e8e4d0", 2.2);
  x.restore();
}
// Silhouette des Wahrzeichens, Fußpunkt unten am Bildrand
// Kairo: linker Fuß, Spitze, Höhe der Spitze, rechter Fuß. Steigung wie in Gizeh, gut 50 Grad
const PYRAMIDS = [[-370, -150, 262, 70], [-173, 70, 232, 313], [146, 300, 345, 454]];
function drawLandmark(id, c) {
  const X = W / 2 + 20, B = H, R = (a, b, w, h) => rect(a, b, w, h, c);
  if (id === "ny") { R(X - 30, 250, 60, 300); R(X - 22, 215, 44, 40); R(X - 14, 190, 28, 30); R(X - 8, 168, 16, 24); R(X - 2, 120, 4, 50); }
  else if (id === "sg") {
    for (const i of [-1, 0, 1]) poly([[X + i * 36 - 13, B], [X + i * 36 - 11, 196], [X + i * 36 + 11, 196], [X + i * 36 + 13, B]], c);
    poly([[X - 66, 194], [X + 66, 194], [X + 52, 207], [X - 52, 207]], c);
    for (const dx of [-110, 100]) { R(X + dx, 330, 4, 200); circle(X + dx + 2, 326, 14, c); }
  }
  else if (id === "ldn") { R(X - 14, 190, 28, 400); R(X - 17, 186, 34, 8); poly([[X - 14, 186], [X, 140], [X + 14, 186]], c); R(X - 2, 120, 4, 24); R(X + 14, 270, 110, 300); for (let i = 0; i < 4; i++) R(X + 22 + i * 26, 250, 6, 24); }
  else if (id === "par") { poly([[X - 52, B], [X - 11, 262], [X - 5, 170], [X, 112], [X + 5, 170], [X + 11, 262], [X + 52, B], [X + 32, B], [X + 11, 305], [X - 11, 305], [X - 32, B]], c); R(X - 16, 258, 32, 5); R(X - 8, 170, 16, 4); }
  else if (id === "ber") { poly([[X - 9, B], [X - 3, 300], [X + 3, 300], [X + 9, B]], c); R(X - 3, 175, 6, 130); x.fillStyle = c; x.beginPath(); x.arc(X, 178, 14, 0, 7); x.fill(); poly([[X - 1.5, 166], [X, 105], [X + 1.5, 166]], c); }
  else if (id === "haj") paintRathaus(X, false, c);
  else if (id === "skp") paintSkopje(X, false, c);
  else if (id === "tyo") { poly([[X - 38, B], [X - 7, 205], [X - 2, 130], [X, 96], [X + 2, 130], [X + 7, 205], [X + 38, B], [X + 22, B], [X, 235], [X - 22, B]], c); R(X - 11, 203, 22, 6); R(X - 7, 150, 14, 4); }
  else if (id === "dxb") { poly([[X - 28, B], [X - 28, 262], [X - 17, 242], [X - 17, 202], [X - 9, 182], [X - 9, 150], [X - 3, 128], [X, 62], [X + 3, 128], [X + 9, 150], [X + 9, 182], [X + 17, 202], [X + 17, 242], [X + 28, 262], [X + 28, B]], c); }
  else if (id === "rio") { poly([[X - 130, B], [X - 80, 335], [X - 36, 262], [X, 236], [X + 36, 262], [X + 80, 335], [X + 130, B]], c); R(X - 2, 198, 4, 40); R(X - 19, 207, 38, 4); x.fillStyle = c; x.beginPath(); x.arc(X, 197, 4.5, 0, 7); x.fill(); }
  else if (id === "hosp") { R(X - 100, 270, 200, 300); R(X - 36, 200, 72, 80); R(X + 60, 236, 44, 36); R(X + 64, 230, 36, 4); R(X - 4, 150, 8, 52); rect(X - 12, 213, 24, 8, "#e5333f"); rect(X - 4, 205, 8, 24, "#e5333f"); }
  else if (id === "mall") { R(X - 130, 262, 260, 300); R(X - 90, 224, 180, 44); R(X - 46, 192, 92, 38); R(X - 104, 226, 2, 40); R(X + 102, 226, 2, 40); R(X - 3, 160, 6, 36); text("KAUFHAUS", X, 244, 15, "#d8b64a"); for (let i = -4; i <= 4; i++) rect(X + i * 28 - 1, 266, 2, 40, "#ffffff22"); }
  else if (id === "winter") { // Kirchturm, Tannen und eine Bude vom Weihnachtsmarkt
    R(X - 12, 230, 24, 400); poly([[X - 15, 230], [X, 146], [X + 15, 230]], c); R(X - 1, 124, 2, 24); R(X - 30, 300, 60, 300);
    for (const [dx, s] of [[-170, 1], [-135, 1.3], [-100, .9], [-70, 1.2], [70, 1.1], [105, 1.4], [145, 1], [180, 1.25]]) for (let k = 0; k < 3; k++) poly([[X + dx - (34 - k * 8) * s * .5, 340 - k * 26 * s], [X + dx, 300 - k * 26 * s - 18 * s], [X + dx + (34 - k * 8) * s * .5, 340 - k * 26 * s]], c);
    R(X + 36, 330, 26, 80); poly([[X + 32, 330], [X + 49, 312], [X + 66, 330]], c);
  }
  else if (id === "castle") { for (const [a, t, w] of [[-330, 280, 240], [300, 260, 260]]) poly([[X + a - w, H], [X + a, t], [X + a + w, H]], c); }
  else if (id === "cai") { for (const [l, px, top, r] of PYRAMIDS) poly([[X + l, B], [X + px, top], [X + r, B]], c); }
}
// Märchenschloss: auch in den Reisesequenzen zu sehen. Mit color nur als Scherenschnitt
function castleShape(X, base, k = 1, color) {
  const P = (pts, c, edge) => { poly(pts.map(([a, b]) => [X + a * k, base + b * k]), c); if (edge && !color) { x.strokeStyle = "#3c4662"; x.lineWidth = 1.2; x.lineJoin = "round"; x.stroke(); } };
  const span = (a, b, stops) => color || grad(X + a * k, 0, X + b * k, 0, stops), wall = (a, b) => span(a, b, ["#ffffff", "#f0eee8", "#b4b6c6"]), slate = (a, b) => span(a, b, ["#6f9ad0", "#3a5a8a", "#22365c"]);
  const Q = (a, b, w, h, c, edge) => P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c, edge);
  const arch = (a, b, w, h) => { if (color) return; path("#8a8ea2", () => x.roundRect(X + (a - .8) * k, base + (b - .8) * k, (w + 1.6) * k, (h + 1.6) * k, [w * k, w * k, 0, 0])); path(grad(0, base + b * k, 0, base + (b + h) * k, ["#2c3a5c", "#5a7098"]), () => x.roundRect(X + a * k, base + b * k, w * k, h * k, [w * k, w * k, 0, 0])); };
  const turret = (a, top, w, foot) => {
    Q(a, top, w, foot - top, wall(a, a + w), true); Q(a - 2.5, top - 1, w + 5, 6, wall(a - 2, a + w + 2), true);
    P([[a - 5, top], [a + w / 2, top - 56], [a + w + 5, top]], slate(a - 4, a + w + 4), true);
    if (!color) { P([[a + w / 2, top - 56], [a + w * .24, top - 3], [a + w * .42, top - 3]], "#ffffff55"); line([[X + (a + w / 2) * k, base + (top - 55) * k], [X + (a + w / 2) * k, base + (top - 68) * k]], "#c9a227", 1.6); }
    for (let y = top + 13; y < foot - 18; y += 27) arch(a + w / 2 - 2.6, y, 5.2, 10);
  };
  P([[-236, 40], [-186, -40], [-150, -90], [-104, -120], [-60, -130], [90, -122], [140, -96], [180, -70], [224, -6], [262, 40]], color || grad(0, base - 130 * k, 0, base + 40 * k, ["#9aa6a0", "#6f8f74", "#4a7a56"])); // Felsen
  if (!color) for (let i = 0; i < 26; i++) { const a = -200 + hash(i) * 420, b = -76 + hash(i + 40) * 90 + Math.abs(a) * .2; P([[a, b], [a + 12, b - 13], [a + 22, b + 5]], i % 2 ? "#c3ccc440" : "#2c4a4040"); }
  turret(-44, -300, 18, -190); turret(40, -268, 14, -190);
  Q(-120, -215, 92, 102, wall(-120, -28), true); P([[-125, -215], [-74, -262], [-23, -215]], slate(-124, -26), true);
  Q(-30, -190, 130, 78, wall(-30, 100), true); P([[-35, -190], [-8, -224], [78, -224], [105, -190]], slate(-34, 104), true);
  turret(-133, -262, 22, -108); turret(96, -238, 24, -106);
  if (color) return;
  for (let i = 0; i < 4; i++) { arch(-100 + i * 17, -200, 8, 17); arch(-100 + i * 17, -168, 8, 17); arch(-100 + i * 17, -137, 8, 14); }
  for (let i = 0; i < 5; i++) { arch(-18 + i * 22, -178, 9, 18); if (i !== 2) arch(-18 + i * 22, -146, 9, 18); }
  for (const [a, b, w] of [[-120, -176, 92], [-120, -145, 92], [-30, -154, 130]]) Q(a, b, w, 1.6, "#a8abc0");
  for (const a of [-2, 34, 66]) { Q(a - 5, -211, 10, 11, "#f4f2ec", true); P([[a - 7, -210], [a, -219], [a + 7, -210]], "#34507c", true); arch(a - 2, -208, 4, 7); } // Gauben
  P([[18, -112], [18, -132], [24, -141], [34, -141], [40, -132], [40, -112]], "#6a4a36", true); Q(28.4, -139, 1.2, 27, "#3a261c"); // Tor
}
