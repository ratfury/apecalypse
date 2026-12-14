"use strict";
/* ---------- Städte: jedes Level spielt in einer anderen ---------- */
// base: Hausfarben, h: Höhenbereich, roof: Dachkante, land: Wahrzeichen im Hintergrund (zeichnet drawLandmark)
const CITIES = [
  { id: "ny", base: ["#8a3b45", "#6b4a3a", "#565672", "#4d5560", "#7a5f3a"], h: [170, 340], roof: "#cfc6b8" },
  { id: "sg", base: ["#3e8f86", "#e8e4da", "#4a9a6a", "#5aa0c0", "#d8d2c0"], h: [150, 330], roof: "#f4f1e8" },
  { id: "ldn", base: ["#7a3b2e", "#6a4a3a", "#5a5a60", "#8a5a3a", "#4a4a52"], h: [110, 230], roof: "#8a8478" },
  { id: "par", base: ["#d8cba8", "#cfc3a0", "#c9bfa5", "#bfb8a8", "#d6c9a8"], h: [120, 220], roof: "#4a5260" },
  { id: "ber", base: ["#9a9a9a", "#b8a890", "#8a8f98", "#c9b27a", "#7e8a78"], h: [130, 300], roof: "#b0b0b0" },
  { id: "haj", base: ["#8a3b2e", "#9a4a36", "#7a3a30", "#a85a40", "#6a3a34"], h: [110, 230], roof: "#c9b8a0" },
  { id: "tyo", base: ["#3a4468", "#5a3a6a", "#2f5a6a", "#4a4a5a", "#7a3a5a"], h: [150, 330], roof: "#9aa4b8" },
  { id: "dxb", base: ["#c9a46a", "#6a98b8", "#d8c08a", "#4a7a9a", "#b8905a"], h: [200, 340], roof: "#f0e6c8" },
  { id: "rio", base: ["#e0a060", "#d86a7a", "#6ac08a", "#e8d060", "#6a9ad8"], h: [120, 250], roof: "#fff4e0" },
  { id: "cai", base: ["#c9a46a", "#b8905a", "#d8bc88", "#a8825a", "#c98a5a"], h: [110, 220], roof: "#e8d8b0" },
  { id: "hosp", base: ["#dfe9ee", "#cfe3ea", "#e8eee8", "#d6e4f0", "#eef0f2"], h: [150, 300], roof: "#ffffff", types: ["surgery", "blood", "ward", "waiting", "revive", "ward", "waiting", "blood", "empty"] },
  { id: "mall", base: ["#d8c8a8", "#c9b27a", "#e0d4bc", "#b8a888", "#d6c3a0"], h: [150, 330], bw: [180, 205], room: 96, big: true, roof: "#9a7a3a", types: ["atrium", "boutique", "foodcourt", "rush"] },
  { id: "winter", base: ["#7a8fa8", "#8a6a5a", "#6a7a90", "#9a8a78", "#5f7a7a"], h: [130, 300], roof: "#ffffff", snow: true, sky: { day: ["#9db2c6", "#e8eff4"], dusk: ["#4a5a7a", "#e8b0a0"], night: ["#0d1a30", "#3a4c6c"] }, types: ["fire", "tree", "eat", "sleep", "tv", "study", "fire", "tree", "love", "empty"] },
  { id: "castle", base: ["#e8e6e0", "#d8d4c8", "#cfd2da", "#e0d8c8"], h: [125, 320], bw: [180, 205], room: 96, big: true, roof: "#3a5a8a", merlons: true, scene: "plane", types: ["tourney", "throne", "feast", "tour"] },
  { id: "luna", modular: true, base: ["#aeb4c2", "#8a92a4", "#c4c8d2", "#767e90"], h: [110, 250], roof: "#dfe6ee", space: true, grav: .17, wind: 0, scene: "moon", sky: { day: ["#02010a", "#141230"], dusk: ["#02010a", "#141230"], night: ["#02010a", "#141230"] }, types: ["astro", "greenhouse", "study", "sleep", "eat", "astro", "tv", "empty"] },
  { id: "mars", modular: true, base: ["#b8705a", "#9a5a4a", "#c88a6a", "#8a6a62"], h: [110, 260], roof: "#f0d8c8", space: true, grav: .38, wind: .4, scene: "mars", sky: { day: ["#7a3a30", "#eaa878"], dusk: ["#5a2a30", "#d88860"], night: ["#1c0c14", "#5a2a28"] }, types: ["greenhouse", "astro", "eat", "study", "greenhouse", "sleep", "tv", "empty"] },
];
const CITY_FAR = { day: "#7898bf", dusk: "#6f3f6e", night: "#1a1640" };
let curCity = 0;
// Schwerkraft des Ortes (Erde = 1) und wie tief ein Affe schadlos springt
const grav = () => CITIES[curCity].grav || 1;
const maxDrop = () => 150 / grav();
// Himmel und Horizont auf Mond und Mars: kein Sonnengesicht, keine Wolken, keine Skyline
function drawSpace(id) {
  const luna = id === "luna";
  if (luna) { for (let i = 0; i < 90; i++) rect((i * 137.5) % W, (i * 71.3) % 340, 1.5, 1.5, "#fff9"); planet(W / 2 + 40, 90, 46, "#2a78d0", EARTH); }
  else { circle(W / 2, 80, 16, "#ffe8d0"); circle(W - 180, 60, 7, "#c9cbd4"); }
  const hill = (color, top, step) => { x.fillStyle = color; x.beginPath(); x.moveTo(0, H); for (let px = 0; px <= W + step; px += step) x.lineTo(px, top + ((px * 7 / step) % 5) * 14); x.lineTo(W, H); x.fill(); };
  hill(luna ? "#3a3c4c" : "#8a3e2c", 330, 90); hill(luna ? "#555866" : "#a8543a", 400, 70);
  if (!luna) drawAlienSkyline();
  for (const [a, r] of (luna ? [[220, 46], [620, 60], [850, 34]] : [[120, 40], [300, 56]])) { x.fillStyle = luna ? "#8890a0" : "#d8a890"; x.beginPath(); x.arc(a, 420, r, Math.PI, 0); x.fill(); x.strokeStyle = "#ffffff55"; x.lineWidth = 2; x.stroke(); } // Wohnkuppeln
}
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
// Silhouette des Wahrzeichens, Fußpunkt unten am Bildrand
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
  else if (id === "haj") { // Neues Rathaus: Mittelturm mit Kuppel, zwei schlanke Seitentürme, Giebel
    const k = .6, gx = v => X + (v - 525) * k, gy = v => 400 - (510 - v) * k, Q = (a, b, w, h) => rect(gx(a), gy(b), w * k, h * k, c), T = pts => poly(pts.map(([a, b]) => [gx(a), gy(b)]), c);
    Q(145, 335, 760, 190); Q(285, 322, 90, 20); Q(590, 310, 118, 30);                              // Baukörper und Dächer
    T([[150, 345], [182, 318], [214, 345]]); T([[818, 340], [850, 310], [882, 340]]);             // Eckgiebel
    T([[372, 300], [405, 288], [438, 300]]); T([[438, 306], [470, 292], [502, 306]]); T([[500, 300], [532, 288], [565, 300]]); Q(372, 298, 195, 40); // Mittelgiebel
    Q(468, 205, 124, 110);                                                                         // Uhrenturm (Trommel)
    x.fillStyle = c; x.beginPath(); x.ellipse(gx(530), gy(214), 66 * k, 66 * k, 0, Math.PI, 0); x.fill(); // Kuppel
    Q(518, 100, 28, 50); T([[514, 102], [532, 66], [550, 102]]); Q(530, 34, 4, 34);                   // Laterne und Spitze
    Q(227, 272, 66, 75); Q(234, 216, 52, 60); T([[228, 218], [260, 160], [292, 218]]); Q(257, 140, 4, 24);   // linker Turm
    Q(705, 268, 66, 78); Q(712, 214, 52, 60); T([[706, 216], [737, 130], [768, 216]]); Q(735, 108, 4, 26);   // rechter Turm
    Q(336, 296, 5, 30); Q(380, 250, 5, 40);                                                       // Dachreiter
  }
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
  else if (id === "cai") { poly([[X - 100, B], [X - 34, 252], [X + 32, B]], c); poly([[X - 10, B], [X + 52, 222], [X + 114, B]], c); poly([[X + 96, B], [X + 128, 300], [X + 160, B]], c); }
}
// Neuschwanstein: auch in den Reisesequenzen zu sehen
function castleShape(X, base, k = 1, color) {
  const wall = color || "#eef0f4", roof = color || "#3a5a8a";
  const P = (pts, c) => poly(pts.map(([a, b]) => [X + a * k, base + b * k]), c), Q = (a, b, w, h, c) => P([[a, b], [a + w, b], [a + w, b + h], [a, b + h]], c);
  P([[-230, 40], [-150, -90], [-60, -130], [90, -120], [180, -70], [260, 40]], color || "#5a7a62"); // Felsen
  Q(-120, -215, 90, 100, wall); P([[-124, -215], [-75, -258], [-26, -215]], roof);
  Q(-30, -190, 130, 75, wall); P([[-34, -190], [-8, -220], [78, -220], [104, -190]], roof);
  for (const [a, top, w] of [[-132, -262, 22], [-44, -300, 18], [96, -238, 24], [40, -268, 14]]) { Q(a, top, w, -115 - top, wall); P([[a - 4, top], [a + w / 2, top - 52], [a + w + 4, top]], roof); }
  if (!color) for (let i = 0; i < 9; i++) { Q(-108 + i * 22, -175, 7, 16, "#5a6a80"); Q(-108 + i * 22, -145, 7, 14, "#5a6a80"); }
}
