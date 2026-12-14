"use strict";
/* ---------- Neuschwanstein: Türme, Torhaus, Palas und in der Mitte der Burghof ---------- */
// Feste Aufteilung von links nach rechts; Kong steht auf dem Torhaus, Bruno auf dem Palas
const WHITE = "#e9e7e0", BRICK = "#b5563f", SLATE = "#34507c";
function ashlar(px, py, w, h, color) {
  cx.fillStyle = color; cx.fillRect(px, py, w, h);
  const shade = cx.createLinearGradient(px, 0, px + w, 0);
  shade.addColorStop(0, "#ffffff38"); shade.addColorStop(.4, "#ffffff00"); shade.addColorStop(1, "#00000055");
  cx.fillStyle = shade; cx.fillRect(px, py, w, h);
  cx.fillStyle = "#00000022";
  for (let y = py + 9, row = 0; y < py + h; y += 9, row++) { cx.fillRect(px, y, w, 1); for (let a = px + (row % 2 ? 6 : 16); a < px + w; a += 20) cx.fillRect(a, y - 9, 1, 9); }
}
function crenels(px, py, w, color) {
  cx.fillStyle = color; cx.fillRect(px - 3, py, w + 6, 12);
  cx.fillStyle = "#00000055"; for (let a = px + 8; a < px + w - 6; a += 18) cx.fillRect(a, py, 8, 6);
  cx.fillStyle = "#ffffff55"; cx.fillRect(px - 3, py + 10, w + 6, 2);
}
// spitzes Schieferdach mit goldener Spitze
function spire(mid, base, half, height) {
  const shade = cx.createLinearGradient(mid - half, 0, mid + half, 0);
  shade.addColorStop(0, "#6f90c0"); shade.addColorStop(.45, SLATE); shade.addColorStop(1, "#1b2a48");
  cx.fillStyle = shade; cx.beginPath(); cx.moveTo(mid - half, base); cx.quadraticCurveTo(mid - half * .3, base - height * .4, mid, base - height); cx.quadraticCurveTo(mid + half * .3, base - height * .4, mid + half, base); cx.fill();
  cx.fillStyle = "#ffffff22"; for (let k = 1; k < 5; k++) cx.fillRect(mid - half * (1 - k / 5) * .8, base - height * k / 6, half * (1 - k / 5) * 1.6, 1);
  cx.fillStyle = "#e8c23a"; cx.fillRect(mid - 1, base - height - 1, 2, 9); cx.beginPath(); cx.arc(mid, base - height + 1, 3, 0, 7); cx.fill();
}
function slit(px, py, w, h) {
  cx.fillStyle = "#c9c4b6"; cx.beginPath(); cx.roundRect(px - w / 2 - 2, py - 2, w + 4, h + 4, [w, w, 0, 0]); cx.fill();
  cx.fillStyle = "#1c2440"; cx.beginPath(); cx.roundRect(px - w / 2, py, w, h, [w / 2, w / 2, 0, 0]); cx.fill();
}
// Zimmer hinter einem Bogenfenster
function archRoom(room) {
  cx.save(); cx.beginPath(); cx.roundRect(room.x - room.w / 2, room.y - room.h / 2, room.w, room.h, room.arch); cx.clip();
  paintRoom(room);
  cx.restore();
  windows.push(room);
}
const castleRoom = (x0, y0, w, h, type, extra) => ({ x: x0, y: y0, w, h, type, floor: Math.max(1, (H - y0) / 60 | 0), seed: Math.random() * 10, flip: Math.random() < .5, panic: 0, n: 2, alive: true, ...extra });

function tower(px, w) {
  const apex = H - (rnd(315, 345) | 0), eaves = apex + 96, mid = px + w / 2;
  ashlar(px, H - 90, w, 90, "#cfccc2"); crenels(px + 3, H - 90, w - 6, "#d8d5cc"); // Ringmauer am Fuß
  ashlar(mid - 34, eaves, 68, H - eaves, WHITE);
  cx.fillStyle = "#c9c4b6"; cx.fillRect(mid - 39, eaves - 2, 78, 9);
  spire(mid, eaves, 41, 96);
  slit(mid, eaves + 16, 9, 20);
  for (let i = 0, y = eaves + 46; y + 47 < H - 6 && i < 3; i++, y += 56) archRoom(castleRoom(mid, y + 23, 52, 46, pick(["knight", "tourist", "banquet"]), { arch: [24, 24, 3, 3] }));
  buildings.push({ x: px, w, y: apex, color: WHITE, castle: true });
}
// Torhaus (roter Ziegel) und Palas (heller Kalkstein)
function keep(px, w, color, types) {
  const h = rnd(208, 252) | 0, y = H - h;
  for (const [mid, up] of [[px + 14, 34], [px + w - 14, 34]]) { ashlar(mid - 11, y - up, 22, up + 14, color === BRICK ? "#c4664c" : WHITE); slit(mid, y - up + 9, 6, 13); spire(mid, y - up + 2, 15, 40); }
  ashlar(px + 4, y, w - 8, h, color);
  crenels(px + 4, y, w - 8, color === BRICK ? "#d8d0c0" : "#dcd8cd");
  for (let a = px + 34; a < px + w - 24; a += 36) slit(a, y + 18, 8, 16);
  for (let i = 0, wy = y + 44; wy + 74 < H - 4 && i < 2; i++, wy += 84) archRoom(castleRoom(px + w / 2, wy + 37, w - 34, 74, types[(i + (Math.random() * types.length | 0)) % types.length], { big: true, arch: [34, 34, 3, 3], n: 4 }));
  buildings.push({ x: px, w, y, color, castle: true });
}
// Burghof: niedrige Rückwand mit Arkaden, davor spielt das Programm unter freiem Himmel
function courtyard(px, w) {
  const y = H - 186;
  ashlar(px, y, w, 186, "#d3cfc2"); crenels(px + 3, y, w - 6, "#dcd8cd");
  for (let a = px + 16; a < px + w - 30; a += 40) { cx.fillStyle = "#8f887a"; cx.beginPath(); cx.roundRect(a, y + 26, 28, 60, [14, 14, 0, 0]); cx.fill(); cx.fillStyle = "#5c5668"; cx.beginPath(); cx.roundRect(a + 4, y + 30, 20, 56, [10, 10, 0, 0]); cx.fill(); }
  const room = castleRoom(px + w / 2, y + 74, w - 12, 116, "court", { big: true, court: true });
  paintRoom(room);
  windows.push(room);
  buildings.push({ x: px, w, y, color: "#d3cfc2", castle: true });
}
function buildCastle() {
  tower(0, 104);
  keep(104, 178, BRICK, ["throne", "feast", "tour"]);
  courtyard(282, 396);
  keep(678, 178, WHITE, ["feast", "throne", "tour"]);
  tower(856, 104);
}
// Alpenpanorama hinter dem Schloss
function drawAlpine() {
  const night = phase !== "day";
  for (const [px, top, w] of [[90, 240, 300], [430, 170, 340], [800, 215, 320]]) {
    x.fillStyle = night ? "#2a2658" : "#8aa8c8"; x.beginPath(); x.moveTo(px - w, H); x.lineTo(px, top); x.lineTo(px + w, H); x.fill();
    x.fillStyle = night ? "#8c8ab8" : "#f2f7fb"; x.beginPath(); x.moveTo(px - w * .15, top + (H - top) * .15); x.lineTo(px, top); x.lineTo(px + w * .15, top + (H - top) * .15);
    x.lineTo(px + w * .06, top + (H - top) * .12); x.lineTo(px - w * .02, top + (H - top) * .18); x.lineTo(px - w * .08, top + (H - top) * .12); x.fill();
  }
  for (const [color, base, step, tall] of [[night ? "#141a3a" : "#4a7a68", 415, 34, 32], [night ? "#0c1028" : "#2f5e4a", 482, 27, 36]]) {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, H);
    for (let px = -step, i = 0; px <= W + step; px += step, i++) { const y = base + Math.sin(i * .7) * 18; x.lineTo(px, y); x.lineTo(px + step / 2, y - tall - (i * 13) % 17); x.lineTo(px + step, y); }
    x.lineTo(W, H); x.fill();
  }
}
