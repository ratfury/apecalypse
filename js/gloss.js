"use strict";
/* ---------- Glanz: erhabene Kanten an allen Mauern, Rahmen und Spiegelungen an den Fenstern ---------- */
// Wird nur neu berechnet, wenn sich die Stadt ändert, und folgt so auch Kratern und Einstürzen.
let sheen = null, rimBuf = null, sheenDirty = null;
// merkt sich den geänderten Ausschnitt, damit beim Einschlag nicht die ganze Stadt neu gerechnet wird
function markSheen(x0, y0, w, h) {
  const d = sheenDirty, x1 = x0 + w, y1 = y0 + h;
  sheenDirty = d ? [Math.min(d[0], x0), Math.min(d[1], y0), Math.max(d[2], x1), Math.max(d[3], y1)] : [x0, y0, x1, y1];
}
// geänderter Ausschnitt in Punkten der Anzeige; danach gilt alles als erledigt
function dirtyArea() {
  const [x0, y0, x1, y1] = sheenDirty || [0, 0, CW, H], m = 6; // etwas Rand, die Kanten sind ein paar Punkte breit
  sheenDirty = null;
  const a = Math.floor((x0 - m) * VIEW), b = Math.floor((y0 - m) * VIEW);
  return [a, b, Math.ceil((x1 + m) * VIEW) - a, Math.ceil((y1 + m) * VIEW) - b];
}
function buildSheen(area) {
  const w = outline.width, h = outline.height, fresh = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  sheen ||= fresh(); rimBuf ||= fresh();
  const s = sheen.getContext("2d"), b = rimBuf.getContext("2d");
  const [x0, y0, x1, y1] = [area[0], area[1], area[0] + area[2], area[1] + area[3]].map(v => v / VIEW);
  for (const c of [s, b]) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(...area); c.clip(); }
  s.clearRect(0, 0, w, h);
  // Kante = Umriss ohne den verschobenen Umriss: oben links Licht, unten rechts Schatten
  const rim = (d, color) => {
    b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, w, h); b.drawImage(outline, 0, 0);
    b.globalCompositeOperation = "destination-out"; b.drawImage(outline, d * VIEW / 2, d * VIEW / 2);
    b.globalCompositeOperation = "source-in"; b.fillStyle = color; b.fillRect(0, 0, w, h);
    s.drawImage(rimBuf, 0, 0);
  };
  rim(-7, "#00000038"); rim(-3, "#00000080"); rim(7, "#ffffff24"); rim(3, "#ffffffb8");
  s.setTransform(VIEW, 0, 0, VIEW, 0, 0);
  s.globalCompositeOperation = "destination-out"; s.fillStyle = "#000000e0"; // verrußte Bruchkanten glänzen nicht
  for (const o of scars) if (o.x + o.r + 6 > x0 && o.x - o.r - 6 < x1 && o.y + o.r + 6 > y0 && o.y - o.r - 6 < y1) { s.beginPath(); s.arc(o.x, o.y, o.r + 6, 0, 7); s.fill(); }
  s.globalCompositeOperation = "source-over";
  for (const r of windows) if (!r.court && !r.alien && r.x + r.w / 2 > x0 && r.x - r.w / 2 < x1 && r.y + r.h / 2 > y0 && r.y - r.h / 2 < y1) glaze(s, r);
  s.restore(); b.restore();
}
// Fenster: eingelassener Rahmen mit Lichtkante, Fensterbank und schräge Spiegelung im Glas
function glaze(c, r) {
  const x0 = r.x - r.w / 2, y0 = r.y - r.h / 2, { w, h } = r, radius = r.round ? h / 2 : r.arch || 2;
  const shape = (dx = 0, dy = 0) => { c.beginPath(); c.roundRect(x0 + dx, y0 + dy, w, h, radius); };
  c.save();
  shape(); c.clip();
  const depth = c.createLinearGradient(0, y0, 0, y0 + 8); depth.addColorStop(0, "#0007"); depth.addColorStop(1, "#0000");
  c.fillStyle = depth; c.fillRect(x0, y0, w, 8);
  const shine = c.createLinearGradient(x0, y0, x0 + h * .7, y0 + h);
  for (const [at, a] of [[0, "38"], [.34, "0e"], [.35, "00"], [.52, "00"], [.53, "1a"], [.62, "06"], [.63, "00"]]) shine.addColorStop(at, "#ffffff" + a);
  c.fillStyle = shine; c.fillRect(x0, y0, w, h);
  c.restore();
  c.lineWidth = 1.4;
  c.strokeStyle = "#00000090"; shape(-.9, -.9); c.stroke();
  c.strokeStyle = "#ffffff55"; shape(.9, .9); c.stroke();
  if (!r.round) { c.fillStyle = "#e9e4da"; c.fillRect(x0 - 2, y0 + h + .5, w + 4, 2); c.fillStyle = "#00000055"; c.fillRect(x0 - 2, y0 + h + 2.5, w + 4, 1.6); }
}
