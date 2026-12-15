"use strict";
/* ---------- Mond und Mars: runde Stationsmodule statt Häuserblocks ---------- */
const MODULE = 58;
function addModule(px, w) {
  const th = CITIES[curCity], luna = th.id === "luna";
  const n = Math.max(1, Math.floor((rnd(th.h[0], th.h[1]) - 26) / MODULE)), h = n * MODULE + 26, y = H - h;
  const X = px + 6, mw = w - 14, mid = X + mw / 2, base = pick(th.base);
  const building = { x: px, w, y, color: base, modular: true };
  // Glaskuppel mit Rippen und Pflanzen; auf ihrem Scheitel steht man
  cx.fillStyle = "#a8d8ec"; cx.beginPath(); cx.ellipse(mid, y + 32, mw * .44, 32, 0, Math.PI, 0); cx.fill();
  cx.fillStyle = "#4aa060"; for (let i = -2; i <= 2; i++) { cx.beginPath(); cx.arc(mid + i * mw * .13, y + 30, rnd(5, 10), Math.PI, 0); cx.fill(); }
  cx.strokeStyle = "#eef4fa"; cx.lineWidth = 1.6;
  for (const k of [.15, .3, .44]) { cx.beginPath(); cx.ellipse(mid, y + 32, mw * k, 32, 0, Math.PI, 0); cx.stroke(); }
  cx.lineWidth = 3; cx.beginPath(); cx.ellipse(mid, y + 32, mw * .44, 31, 0, Math.PI, 0); cx.stroke();
  for (let i = 0; i < n; i++) {
    const my = y + 26 + i * MODULE;
    cx.fillStyle = "#4a5266"; cx.fillRect(mid - mw * .22, my - 2, mw * .44, 10); // Kupplungsring
    cx.beginPath(); cx.roundRect(X, my + 4, mw, MODULE - 5, 25);
    cx.fillStyle = base; cx.fill();
    const shine = cx.createLinearGradient(0, my + 4, 0, my + MODULE - 1);
    shine.addColorStop(0, "#ffffff99"); shine.addColorStop(.35, "#ffffff10"); shine.addColorStop(1, "#00000077");
    cx.fillStyle = shine; cx.fill();
    cx.strokeStyle = luna ? "#5a6276" : "#6a3a2e"; cx.lineWidth = 1.5; cx.stroke();
    cx.fillStyle = "#ffffffa0"; cx.beginPath(); cx.roundRect(X + 14, my + 6, mw - 28, 3, 1.5); cx.fill(); // Glanzlicht
    cx.fillStyle = luna ? "#e0832a" : "#f0d8c8"; cx.fillRect(X + 4, my + MODULE - 14, 6, 4); cx.fillRect(X + mw - 10, my + MODULE - 14, 6, 4);
    const room = { round: true, x: mid, y: my + 4 + (MODULE - 5) / 2, w: mw - 26, h: 40, floor: n - i, type: pick(th.types), seed: Math.random() * 10, flip: Math.random() < .5, panic: 0 };
    room.n = { empty: 0, eat: 2 }[room.type] ?? 1;
    room.alive = room.n > 0;
    cx.save(); cx.beginPath(); cx.roundRect(room.x - room.w / 2, room.y - room.h / 2, room.w, room.h, room.h / 2); cx.clip();
    paintRoom(room);
    cx.restore();
    windows.push(room);
  }
  buildings.push(building);
}
// Verbindungsröhren zwischen den Modultürmen
function addTubes() {
  for (const b of buildings.slice(1)) {
    cx.fillStyle = "#7a8298"; cx.fillRect(b.x - 10, H - 44, 20, 24);
    cx.fillStyle = "#c4ccdc"; cx.fillRect(b.x - 10, H - 42, 20, 7);
    cx.fillStyle = "#3a4054"; for (let i = -7; i < 10; i += 6) cx.fillRect(b.x + i, H - 44, 2, 24);
  }
}
