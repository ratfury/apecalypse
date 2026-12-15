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
function crater(px, py, r) {
  share("crater", [px, py, r]);
  noteHole(px, py, r);
  parts.push({ kind: "flash", x: px, y: py, vx: 0, vy: 0, life: .3, rot: 0, size: r });
  for (let i = 0; i < r / 6; i++) parts.push({ kind: "smoke", x: px + rnd(-r, r) * .6, y: py + rnd(-r, r) * .4, vx: rnd(-12, 12), vy: rnd(-20, 5), life: rnd(.8, 2), rot: 0, size: rnd(3, 6) });
  stains = stains.filter(s => Math.hypot(s.x - px, s.y - py) > r + 3); // keine schwebenden Flecken
  cx.globalCompositeOperation = "source-over";
  cx.strokeStyle = "#120d0d"; cx.lineWidth = 8;
  cx.globalCompositeOperation = "source-atop";
  cx.beginPath(); cx.arc(px, py, r + 3, 0, 7); cx.stroke();
  cx.globalCompositeOperation = "destination-out";
  cx.beginPath(); cx.arc(px, py, r, 0, 7); cx.fill();
  cx.globalCompositeOperation = "source-over";
  refreshMask(px - r - 9, py - r - 9, 2 * r + 18, 2 * r + 18);
  // getroffene Zimmer sind leer, die Nachbarn geraten in Panik (läuft so auch beim Online-Gast)
  for (const o of windows) {
    const d = roomDist(o, px, py);
    if (d < r * .75 && !o.court) { o.n = 0; o.alive = false; }
    else if (d < r + 75 && o.n > 0) o.panic = 2.5; // der Burghof leert sich nie, er gerät nur in Aufruhr
  }
}
