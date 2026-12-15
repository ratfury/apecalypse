"use strict";
function refreshMask(x0 = 0, y0 = 0, w = CW, h = H) {
  mask ||= new Uint8Array(CW * H);
  cityDirty = true;
  const ax = clamp(Math.floor(x0), 0, CW - 1), ay = clamp(Math.floor(y0), 0, H - 1);
  const bw = clamp(Math.ceil(x0 + w), ax + 1, CW) - ax, bh = clamp(Math.ceil(y0 + h), ay + 1, H) - ay;
  markSheen(ax, ay, bw, bh);
  const d = cx.getImageData(ax * RES, ay * RES, bw * RES, bh * RES).data;
  for (let j = 0; j < bh; j++) for (let i = 0; i < bw; i++) mask[(ay + j) * CW + ax + i] = d[(j * RES * bw * RES + i * RES) * 4 + 3];
}
const solid = (px, py) => px >= 0 && px < CW && py >= 0 && py < H && mask[(py | 0) * CW + (px | 0)] > 10;
// Abstand eines Punktes zum Zimmer
const roomDist = (r, px, py) => Math.hypot(Math.max(0, Math.abs(r.x - px) - r.w * (r.big ? .2 : .5)), Math.max(0, Math.abs(r.y - py) - r.h * (r.big ? .3 : .5)));
// Loch mit ausgebrochener Kante, Ruß und glimmendem Rand. Form nur aus Ort und Größe, damit online beide dasselbe Loch sehen
const SOOT = 13;
let scars = []; // offene Löcher, dort liegt kein Glanz auf der Kante
function punch(px, py, r) {
  if (!scars.some(s => s.x === px && s.y === py && s.r === r)) scars.push({ x: px, y: py, r });
  const n = Math.max(9, Math.round(r * .9)), jag = Math.min(3.2, r * .12);
  const edge = more => { cx.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 6.2832, d = r + more + (hash(i * 1.7 + px * .31 + py * .17) - .5) * 2 * jag; cx.lineTo(px + Math.cos(a) * d, py + Math.sin(a) * d); } cx.closePath(); };
  cx.globalCompositeOperation = "source-atop";
  const soot = cx.createRadialGradient(px, py, r * .8, px, py, r + SOOT);
  soot.addColorStop(0, "#0a0606"); soot.addColorStop(Math.min(.6, r * .2 / (r * .2 + SOOT) + .25), "#140c0cd0"); soot.addColorStop(1, "#140c0c00");
  cx.fillStyle = soot; cx.beginPath(); cx.arc(px, py, r + SOOT, 0, 7); cx.fill();
  edge(2.6); cx.fillStyle = "#1a1010"; cx.fill();
  cx.strokeStyle = "#8a4a2c"; cx.lineWidth = 1.4; cx.stroke(); // Bruchkante
  cx.globalCompositeOperation = "destination-out";
  edge(0); cx.fillStyle = "#000"; cx.fill();
  cx.globalCompositeOperation = "source-over";
}
function crater(px, py, r) {
  share("crater", [px, py, r]);
  noteHole(px, py, r);
  parts.push({ kind: "flash", x: px, y: py, vx: 0, vy: 0, life: .3, rot: 0, size: r });
  for (let i = 0; i < r / 6; i++) parts.push({ kind: "smoke", x: px + rnd(-r, r) * .6, y: py + rnd(-r, r) * .4, vx: rnd(-12, 12), vy: rnd(-20, 5), life: rnd(.8, 2), rot: 0, size: rnd(3, 6) });
  stains = stains.filter(s => Math.hypot(s.x - px, s.y - py) > r + 3); // keine schwebenden Flecken
  cx.globalCompositeOperation = "source-over";
  punch(px, py, r);
  refreshMask(px - r - SOOT - 2, py - r - SOOT - 2, 2 * (r + SOOT) + 4, 2 * (r + SOOT) + 4);
  // getroffene Zimmer sind leer, die Nachbarn geraten in Panik (läuft so auch beim Online-Gast)
  for (const o of windows) {
    const d = roomDist(o, px, py);
    if (d < r * .75 && !o.court) { o.n = 0; o.alive = false; }
    else if (d < r + 75 && o.n > 0) o.panic = 2.5; // der Burghof leert sich nie, er gerät nur in Aufruhr
  }
}
