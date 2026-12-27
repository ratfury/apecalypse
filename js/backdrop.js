"use strict";
/* ---------- Hintergrund: Himmel, Wahrzeichen und Skyline in Schichten ---------- */
// Wird je Stadt und Tageszeit einmal gemalt und danach nur noch als Bild aufgelegt.
// Ebenen von hinten: Himmel mit Sternen | Sonne und Wolken (bewegt) | Landschaft, Wahrzeichen, Häuserreihen, Dunst
const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const scenery = { key: "", sky: null, far: null };

// Malt mit den normalen Zeichenfunktionen auf eine eigene Fläche
function onCanvas(target, fn) {
  const keep = x, c = target.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.clearRect(0, 0, target.width, target.height);
  const k = target.fine ?? RES; c.setTransform(k, 0, 0, k, 0, 0); x = c;
  try { fn(); } finally { x = keep; }
  return target;
}
const sheet = (w = W, h = H, fine = RES) => { const c = document.createElement("canvas"); c.width = w * fine; c.height = h * fine; c.fine = fine; return c; };

// Plakatfarben: rauchiges Blaugrün oben, Glut am Horizont
const AIR = {
  day: { sky: ["#1f5d68", "#5b9a9a", "#b7ccb4", "#f3c586"], haze: "#dcd8ba", far: ["#83a8a2", "#c6ceb6"], near: ["#587f7d", "#a2b39f"] },
  dusk: { sky: ["#0c262c", "#2f5c5e", "#b0653a", "#f79a42"], haze: "#d67a3e", far: ["#3d5354", "#93603f"], near: ["#1f3639", "#613f2c"] },
  night: { sky: ["#02080b", "#0a2229", "#1c444a", "#6a4a30"], haze: "#3d4a44", far: ["#193a41", "#40443a"], near: ["#0b2126", "#253233"] },
};
const SNOWAIR = { sky: ["#7f9ab6", "#a9bfd2", "#d3e0ea", "#f2f3f0"], haze: "#eef3f7", far: ["#a8bccf", "#d5e0e9"], near: ["#8aa2ba", "#bccddb"] };
const air = () => CITIES[curCity].snow && phase === "day" ? SNOWAIR : AIR[phase];

function starfield(n, deep) {
  // Milchstraße: ein schräges Band aus vielen blassen Flecken
  for (let i = 0; i < 60; i++) {
    const k = hash(i + .3), px = k * W, py = 40 + k * 190 + (hash(i + 9) - .5) * 90, r = 26 + hash(i + 4) * 46, g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, i % 3 ? "#8a90ff12" : "#ffb0e010"); g.addColorStop(1, "#00000000"); circle(px, py, r, g);
  }
  for (let i = 0; i < n; i++) {
    const px = hash(i) * W, py = Math.pow(hash(i + 500), 1.25) * deep, big = hash(i + 900), r = big > .95 ? 1.5 : big > .75 ? 1 : .6;
    circle(px, py, r, ["#ffffff", "#cfdcff", "#ffe9c8"][i % 3] + (big > .6 ? "e6" : "88"));
    if (big > .96) { line([[px - 5, py], [px + 5, py]], "#ffffff55", .6); line([[px, py - 5], [px, py + 5]], "#ffffff55", .6); }
  }
}
function paintSky() {
  const id = CITIES[curCity].id, a = air(), space = CITIES[curCity].space, stops = space && id === "luna" ? ["#01010a", "#05061c", "#10113a"] : space ? [...CITIES[curCity].sky[phase].slice(0, 1), CITIES[curCity].sky[phase][1]] : a.sky;
  rect(0, 0, W, H, grad(0, 0, 0, space ? H : 430, stops));
  if (id === "luna") starfield(330, 430);
  else if (id === "mars") { if (phase === "night") starfield(160, 260); for (let i = 0; i < 9; i++) { const py = 150 + i * 24; x.fillStyle = "#ffd8b010"; x.beginPath(); x.ellipse(hash(i) * W, py, 260, 12, 0, 0, 7); x.fill(); } }
  else if (phase === "night") starfield(230, 330);
  if (space) return;
  const glow = x.createRadialGradient(SUN.x, SUN.y, 20, SUN.x, SUN.y, 460); // Licht streut um die Sonne
  glow.addColorStop(0, phase === "night" ? "#c8e0d83c" : "#fff6cf99"); glow.addColorStop(.35, phase === "night" ? "#8fc0ba16" : "#fff0c030"); glow.addColorStop(1, "#ffffff00");
  rect(0, 0, W, H, glow);
  for (let i = 0; i < 1300; i++) { // Tuscheschraffur wie auf dem Plakat
    const px = hash(i + 1000) * W, py = Math.pow(hash(i + 3000), 1.3) * 330, l = 7 + hash(i + 5000) * 20, up = Math.cos(px * .012) * 2, dark = Math.sin(px * .016 + py * .05) + hash(i + 7000) * 1.2 > .5;
    x.strokeStyle = dark ? "#04141a" + (phase === "day" ? "20" : "48") : (phase === "night" ? "#8fc0ba1a" : "#fff0c82c"); x.lineWidth = .4 + hash(i + 8000) * .9; x.lineCap = "round";
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py + up * .9, px + l, py + up); x.stroke();
  }
  for (let i = 0; i < 9; i++) { // dünne Schleierwolken
    const px = hash(i + 20) * W, py = 90 + hash(i + 40) * 190;
    x.fillStyle = phase === "night" ? "#a0c8c00c" : "#ffffff20";
    for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(px + k * 46, py + k * 5 + hash(i + k) * 6, 90 - k * 12, 3.4, -.04, 0, 7); x.fill(); }
  }
}

/* Wolken: einmal weich modelliert, dann nur verschoben */
const cloudArt = {};
function cloudSprite(kind, tone) {
  return cloudArt[kind + tone] ||= onCanvas(sheet(200, 100), () => {
    const c = { day: ["#8fa9a2", "#d6ddca", "#fbf3dc"], dusk: ["#4a4340", "#b8703f", "#ffc27a"], night: ["#10262b", "#1f3d42", "#44686a"] }[tone];
    const blobs = [[[46, 62, 22], [76, 50, 31], [110, 45, 35], [145, 58, 25], [98, 64, 28]], [[40, 66, 17], [66, 56, 25], [98, 58, 23], [126, 48, 29], [158, 64, 18]], [[58, 64, 18], [88, 56, 25], [118, 62, 20]]][kind];
    x.save(); x.beginPath(); x.rect(0, 0, 200, 80); x.clip(); // flache Unterseite
    for (const [a, b, r] of blobs) circle(a, b + 3, r, c[0]);
    for (const [a, b, r] of blobs) circle(a, b, r, grad(0, b - r, 0, b + r, [c[2], c[1], c[0]]));
    x.globalCompositeOperation = "source-atop";
    for (const [a, b, r] of blobs) { const g = x.createRadialGradient(a - r * .35, b - r * .45, 0, a - r * .35, b - r * .45, r * .95); g.addColorStop(0, c[2]); g.addColorStop(1, c[2] + "00"); circle(a, b, r, g); }
    rect(0, 58, 200, 24, grad(0, 58, 0, 82, [c[0] + "00", c[0]]));
    x.restore();
  });
}
function drawClouds() {
  const tone = phase === "day" ? "day" : phase;
  for (let i = 0; i < 6; i++) {
    const s = [.95, .6, .78, .5, .68, .42][i], px = (((i * 211 + time * (3 + wind * .22 + i) * s) % (W + 260)) + W + 260) % (W + 260) - 200, py = 46 + (i * 61) % 130;
    x.globalAlpha = phase === "night" ? .62 : .94; x.drawImage(cloudSprite(i % 3, tone), px, py, 200 * s, 100 * s);
  }
  x.globalAlpha = 1;
}

/* Landschaft je Stadt */
function hills(seed, base, amp, len, colors) {
  x.fillStyle = grad(0, base - amp, 0, base + 110, colors); x.beginPath(); x.moveTo(0, H);
  for (let px = 0; px <= W; px += 6) x.lineTo(px, base - amp * (.5 + .34 * Math.sin(px / len + seed) + .16 * Math.sin(px / len * 2.7 + seed * 3)));
  x.lineTo(W, H); x.fill();
}
// Berg mit Licht- und Schattenseite, gezackter Schneegrenze und Graten
function peak(px, top, w, rock, shade, snow, cap = .24) {
  const h = H - top;
  path(rock, () => { x.moveTo(px - w, H); x.lineTo(px - w * .42, top + h * .46); x.lineTo(px, top); x.lineTo(px + w * .38, top + h * .42); x.lineTo(px + w, H); });
  path(shade, () => { x.moveTo(px, top); x.lineTo(px + w * .38, top + h * .42); x.lineTo(px + w, H); x.lineTo(px + w * .12, H); x.lineTo(px + w * .16, top + h * .5); x.lineTo(px + w * .03, top + h * .26); });
  if (!snow) return;
  const at = (k, d) => [px + w * k, top + h * d];
  path(snow[0], () => [[0, 0], [-.42 * cap / .46 * .98, cap], [-.13, cap * .78], [-.07, cap * 1.12], [0, cap * .74], [.05, cap * 1.05], [.1, cap * .7], [.15, cap * .95], [.38 * cap / .42 * .98, cap]].forEach(([k, d], i) => i ? x.lineTo(...at(k, d)) : x.moveTo(...at(k, d))));
  path(snow[1], () => [[0, 0], [.02, cap * .4], [0, cap * .74], [.05, cap * 1.05], [.1, cap * .7], [.15, cap * .95], [.38 * cap / .42 * .98, cap]].forEach(([k, d], i) => i ? x.lineTo(...at(k, d)) : x.moveTo(...at(k, d))));
}
function pines(base, step, tall, colors, seed, snow) {
  for (let px = -step, i = 0; px <= W + step; px += step, i++) {
    const s = .75 + hash(i + seed) * .6, y = base + Math.sin(i * .6 + seed) * 12, h = tall * s, w = step * .85 * s;
    rect(px - 1.5, y - 4, 3, H - y, colors[1]);
    for (let k = 0; k < 3; k++) {
      const a = y - h * k * .27, b = w * (1 - k * .24) * .62;
      path(colors[0], () => { x.moveTo(px, a - h * .48); x.lineTo(px + b, a); x.lineTo(px - b, a); });
      path(colors[1], () => { x.moveTo(px, a - h * .48); x.lineTo(px + b, a); x.lineTo(px + b * .12, a); });
      if (snow) path(snow, () => { x.moveTo(px, a - h * .48); x.lineTo(px + b * .5, a - h * .24); x.lineTo(px + b * .12, a - h * .3); x.lineTo(px - b * .5, a - h * .24); });
    }
  }
  rect(0, base, W, H - base, colors[1]);
}
function water(top, colors, seed) {
  rect(0, top, W, H - top, grad(0, top, 0, H, colors));
  for (let i = 0; i < 70; i++) { const k = hash(i + seed), py = top + 3 + k * k * 120; rect(hash(i * 3 + seed) * W, py, 10 + k * 40, 1 + k, "#ffffff" + (i % 2 ? "30" : "55")); }
}
// Häuserreihe: Grundform, Licht von links, Fenster, Dachaufbauten. look: Bauweise der Stadt
function row(seed, top, spread, width, colors, look, lit) {
  for (let px = -20, i = 0; px < W + 10; i++) {
    const a = hash(i * 7.3 + seed), b = hash(i * 3.1 + seed + 50), w = width * (.7 + b * .7), y = top + a * spread, kind = hash(i + seed * 2);
    const face = grad(0, y, 0, 470, colors), mid = px + w / 2, body = () => rect(px, y, w, H - y, face);
    x.fillStyle = face;
    if (look === "tower") {
      if (kind < .25) { body(); rect(px + w * .2, y - 16, w * .6, 17, colors[0]); rect(px + w * .36, y - 28, w * .28, 14, colors[0]); rect(mid - .8, y - 46, 1.6, 20, colors[0]); }
      else if (kind < .45) path(face, () => { x.moveTo(px, H); x.lineTo(px, y + 14); x.lineTo(px + w, y - 8); x.lineTo(px + w, H); });
      else if (kind < .6) path(face, () => { x.moveTo(px, H); x.lineTo(px, y + 12); x.quadraticCurveTo(mid, y - 14, px + w, y + 12); x.lineTo(px + w, H); });
      else { body(); if (kind < .8) rect(px + w * .15, y - 6, w * .3, 7, colors[0]); else rect(px + w * .7, y - 22, 1.5, 22, colors[0]); }
    } else if (look === "gable") { // Satteldächer mit Schornstein
      body(); path(colors[0], () => { x.moveTo(px - 2, y + 1); x.lineTo(mid, y - 17); x.lineTo(px + w + 2, y + 1); }); rect(px + w * .72, y - 16, 4, 12, colors[0]);
    } else if (look === "mansard") {
      body(); path(colors[0], () => { x.moveTo(px, y + 1); x.lineTo(px + 5, y - 13); x.lineTo(px + w - 5, y - 13); x.lineTo(px + w, y + 1); });
      for (let k = px + 9; k < px + w - 8; k += 10) rect(k, y - 9, 4, 6, lit && hash(k + seed) > .5 ? "#ffd98a" : "#ffffff55"); for (let k = 0; k < 3; k++) rect(px + 8 + k * 5, y - 19, 3, 7, colors[0]);
    } else if (look === "dome") {
      body(); if (kind < .3) { x.fillStyle = colors[0]; x.beginPath(); x.arc(mid, y + 1, w * .3, Math.PI, 0); x.fill(); if (FAITH) rect(mid - .7, y - w * .3 - 8, 1.4, 9, colors[0]); }
      else if (kind < .5 && !FAITH) { rect(mid - 7, y - 12, 14, 9, colors[0]); rect(mid - 5, y - 4, 2, 5, colors[0]); rect(mid + 3, y - 4, 2, 5, colors[0]); } // Wassertank
      else if (kind < .5) { rect(mid - 3, y - 44, 6, 46, colors[0]); rect(mid - 5, y - 30, 10, 3, colors[0]); path(colors[0], () => { x.moveTo(mid - 4, y - 44); x.quadraticCurveTo(mid, y - 56, mid, y - 60); x.quadraticCurveTo(mid, y - 56, mid + 4, y - 44); }); }
    } else body();
    rect(px, y + 2, w * .16, H - y, "#ffffff" + (lit ? "0c" : "30")); rect(px + w * .72, y + 2, w * .28, H - y, lit ? "#00000030" : "#2a4a8018");
    for (let wy = y + 10; wy < 452; wy += 11) for (let wx = px + 5, k = 0; wx < px + w - 6; wx += 8, k++) {
      const on = hash(wx * 1.7 + wy * 3.3 + seed);
      if (lit) { if (on > .58) rect(wx, wy, 3.6, 5, ["#ffd77a", "#ffe9b0", "#ffb86a", "#a8d4ff"][on * 40 % 4 | 0] + (on > .8 ? "e0" : "80")); else rect(wx, wy, 3.6, 5, "#0a0c3040"); }
      else rect(wx, wy, 3.6, 5, on > .7 ? "#ffffff88" : "#3f659a38");
    }
    px += w + 1 + b * 5;
  }
}

// Wahrzeichen: Umriss aus cities.js, darüber Material, Licht und Einzelheiten
const LANDMARK = { ny: "#8d8798", sg: "#8fb0c8", ldn: "#c2a268", par: "#8a6444", ber: "#98a2b6", haj: "#c2ab82", tyo: "#e0603a", dxb: "#7fa9cc", rio: "#5d9468", cai: "#e0bb78", skp: "#cdb98e", hosp: "#bccfdc", mall: "#c0a67c", winter: "#7c93a6" };
function landmarkArt(id, night) {
  const X = W / 2 + 20, art = sheet(), glow = (px, py, r, c) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, c); g.addColorStop(1, c.slice(0, 7) + "00"); circle(px, py, r, g); };
  onCanvas(art, () => {
    drawLandmark(id, LANDMARK[id]);
    x.globalCompositeOperation = "source-atop";
    const half = { ny: 30, sg: 70, ldn: 60, par: 50, ber: 14, haj: 200, tyo: 34, dxb: 28, rio: 110, cai: 130, skp: 200, hosp: 100, mall: 130, winter: 180 }[id];
    if (id !== "cai" && id !== "winter") rect(X - half, 0, half * 2, H, grad(X - half, 0, X + half, 0, ["#ffffff70", "#ffffff18", "#00000000", "#10205050"]));
    const win = (x0, x1, y0, y1, dx, dy, w, h, rate = .55) => { for (let py = y0; py < y1; py += dy) for (let px = x0; px < x1; px += dx) rect(px, py, w, h, night ? (hash(px * 3 + py * 7) < rate ? "#ffdf90" : "#0c103a90") : hash(px + py) > .75 ? "#ffffffa0" : "#2c4a7a88"); };
    if (id === "ny") { for (let px = X - 27; px < X + 28; px += 6) rect(px, 200, 1.6, 340, "#3a4668" + "55"); win(X - 25, X + 26, 258, 470, 6, 8, 3, 4.5); win(X - 17, X + 17, 222, 248, 6, 8, 3, 4.5); for (const y of [192, 216, 251]) rect(X - 32, y, 64, 2.2, "#ffffff99"); if (night) rect(X - 8, 168, 16, 24, "#ffe9a8"); else for (let px = X - 6; px < X + 7; px += 4) rect(px, 170, 1.6, 22, "#3a466866"); rect(X - 14, 192, 28, 24, night ? "#ffd98a88" : "#00000000"); }
    if (id === "sg") { for (const i of [-1, 0, 1]) { win(X + i * 36 - 11, X + i * 36 + 11, 212, 470, 5, 7, 3.4, 4); line([[X + i * 36 - 12, 210], [X + i * 36 - 13, H]], "#ffffffaa", 1.4); } rect(X - 70, 194, 140, 4, "#4f9a5c"); rect(X - 70, 198, 140, 2, "#ffffffcc"); for (const dx of [-110, 100]) { glow(X + dx + 2, 326, 16, night ? "#ff7ae0cc" : "#6ac08acc"); for (let k = -2; k <= 2; k++) line([[X + dx + 2, 344], [X + dx + 2 + k * 6, 314]], night ? "#ffc0f0" : "#3d7a52", 1); } }
    if (id === "ldn") { win(X + 18, X + 122, 280, 470, 7, 13, 3, 8, .7); for (let px = X - 11; px < X + 12; px += 5) rect(px, 232, 1.6, 240, "#6a4e2880"); rect(X - 18, 186, 36, 3, "#ffffffaa"); rect(X - 18, 230, 36, 2, "#00000050"); circle(X, 211, 12, "#6a4e28"); circle(X, 211, 10, night ? "#fff0b0" : "#fbf6e6"); line([[X, 211], [X, 204]], "#222", 1.4); line([[X, 211], [X + 5, 214]], "#222", 1.4); path("#4d6a62", () => { x.moveTo(X - 14, 186); x.lineTo(X, 140); x.lineTo(X + 14, 186); }); }
    if (id === "par") { const at = y => y < 262 ? 5 + (y - 170) * .065 : 11 + (y - 262) * .148; for (let y = 128; y < H; y += 14) { const a = y < 170 ? 4 : at(y), b = y < 156 ? 4 : at(y + 14); line([[X - a, y], [X + b, y + 14]], night ? "#ffd98a" : "#5c4230aa", 1); line([[X + a, y], [X - b, y + 14]], night ? "#ffd98a" : "#5c4230aa", 1); } rect(X - 17, 257, 34, 3, night ? "#fff0b8" : "#e8d0b0"); rect(X - 9, 169, 18, 2.4, night ? "#fff0b8" : "#e8d0b0"); if (night) rect(X - 60, 100, 120, 440, "#ffb0403c"); }
    if (id === "ber") { for (let k = -2; k <= 2; k++) { x.strokeStyle = "#ffffff90"; x.lineWidth = .8; x.beginPath(); x.ellipse(X, 178, Math.abs(k) * 6 + .5, 14, 0, 0, 7); x.stroke(); } rect(X - 14, 176, 28, 4, night ? "#ffe9a0" : "#2c4a7a"); glow(X - 5, 172, 7, "#ffffffee"); for (let y = 108, i = 0; y < 164; y += 7, i++) rect(X - 4, y, 8, 7, i % 2 ? "#ffffff" : "#d8383a"); }
    if (id === "haj") paintRathaus(X, night);
    if (id === "skp") paintSkopje(X, night);
    if (id === "tyo") { for (const [a, b] of [[96, 118], [140, 162], [188, 204], [250, 285], [330, 375]]) rect(X - 50, a, 100, b - a, "#f8f2ec"); for (let y = 130; y < H; y += 13) { const w = y < 205 ? 4 + (y - 130) * .06 : 7 + (y - 205) * .0925; line([[X - w, y], [X + w, y + 13]], "#7a2a1a77", .9); line([[X + w, y], [X - w, y + 13]], "#7a2a1a77", .9); } rect(X - 12, 203, 24, 6, night ? "#ffe9a0" : "#e8eef6"); if (night) rect(X - 50, 90, 100, 450, "#ff8a3038"); }
    if (id === "dxb") { for (let y = 130; y < 480; y += 6) rect(X - 30, y, 60, 1.3, night ? hash(y) > .4 ? "#ffe9a0b0" : "#8fd0ff80" : "#3f6a9a66"); for (const y of [150, 182, 202, 242, 262]) rect(X - 30, y, 60, 2.4, "#ffffffcc"); rect(X - 7, 60, 3, 480, "#ffffff99"); rect(X + 9, 180, 2, 360, "#ffffff55"); }
    if (id === "rio") { for (let i = 0; i < 130; i++) circle(X - 130 + hash(i) * 260, 245 + hash(i + 60) * 230, 4 + hash(i + 9) * 7, night ? ["#1f4a48", "#2c5a50"][i % 2] : ["#4a8456", "#6fae72", "#3d724c"][i % 3]); for (const [a, b, w, h] of [[-3, 190, 6, 46], [-20, 206, 40, 6]]) rect(X + a, b, w, h, "#f6f3ea"); circle(X, 197, 5, "#f6f3ea"); rect(X + .5, 194, 3, 42, "#a8a89c"); if (night) glow(X, 208, 34, "#ffffff90"); }
    if (id === "cai") { for (const [l, px, top, r] of PYRAMIDS) { path(night ? "#15163c88" : "#8a5c2c88", () => { x.moveTo(X + px, top); x.lineTo(X + r, H); x.lineTo(X + px + (r - px) * .18, H); }); for (let y = top + 8; y < H; y += 8) { const k = (y - top) / (H - top); line([[X + px + (l - px) * k, y], [X + px + (r - px) * k, y]], "#6a46202e", .9); } } path("#fff4d8", () => { x.moveTo(X + 70, 232); x.lineTo(X + 56, 250); x.lineTo(X + 64, 256); x.lineTo(X + 71, 249); x.lineTo(X + 84, 250); }); }
    if (id === "hosp") { win(X - 94, X + 96, 282, 470, 13, 15, 8, 8, .75); win(X - 30, X + 32, 236, 262, 13, 13, 8, 7); rect(X - 102, 270, 204, 3, "#ffffff"); rect(X - 14, 211, 28, 12, "#fff"); rect(X - 6, 203, 12, 28, "#fff"); rect(X - 12, 213, 24, 8, "#e5333f"); rect(X - 4, 205, 8, 24, "#e5333f"); rect(X + 64, 230, 36, 4, "#e5333f"); }
    if (id === "mall") { win(X - 122, X + 124, 272, 470, 17, 24, 12, 17, .8); for (const [a, b, w] of [[130, 262, 260], [90, 224, 180], [46, 192, 92]]) { rect(X - a, b, w, 3, "#fff4d8"); rect(X - a, b + 3, w, 2, "#00000040"); } rect(X - 74, 228, 148, 23, "#5a1f2c"); stencilGold("KAUFHAUS", X, 245); for (let k = -120; k < 120; k += 24) path(k / 24 % 2 ? "#e8e2d4" : "#c8384a", () => { x.moveTo(X + k, 296); x.lineTo(X + k + 24, 296); x.lineTo(X + k + 22, 306); x.lineTo(X + k + 2, 306); }); }
    if (id === "winter") { rect(X - 12, 230, 10, 240, "#ffffff30"); path("#f6fafd", () => { x.moveTo(X, 146); x.lineTo(X + 8, 172); x.lineTo(X + 2, 180); x.lineTo(X - 4, 190); x.lineTo(X - 11, 184); }); for (const y of [244, 268]) { x.fillStyle = "#ffdf90"; x.beginPath(); x.roundRect(X - 4, y, 8, 14, [4, 4, 0, 0]); x.fill(); } if (!FAITH) { circle(X, 214, 9, "#4a5a70"); circle(X, 214, 7.5, "#fbf6e6"); line([[X, 209], [X, 214], [X + 4, 216]], "#2a3040", 1.2); } }
    // im Dunst verblassen: nach unten stärker
    const a = night ? AIR.night : CITIES[curCity].snow ? SNOWAIR : AIR.day; rect(0, 0, W, H, grad(0, 110, 0, 430, night ? ["#15174c5a", "#2a286896"] : [a.haze + "1c", a.haze + "8c"]));
    x.globalCompositeOperation = "destination-over";
    if (night) { const c = { par: "#ffb04055", tyo: "#ff7a3055", dxb: "#8fd0ff44", ny: "#ffe9a044", ldn: "#ffe0a040", rio: "#ffffff44" }[id] || "#ffe0a030"; glow(X, 220, 150, c); }
    x.globalCompositeOperation = "source-over";
    if (night) for (const [px, py] of { ny: [[X, 120]], ber: [[X, 106]], tyo: [[X, 97]], dxb: [[X, 64]], hosp: [[X, 150]], par: [[X, 113]] }[id] || []) { glow(px, py, 9, "#ff4040dd"); circle(px, py, 1.6, "#ffd0d0"); }
  });
  return art;
}
function stencilGold(s, px, py) { x.font = `900 19px ${FONT}`; x.textAlign = "center"; x.fillStyle = "#ffd970"; x.fillText(s, px, py); }

const LOOK = { par: "mansard", ldn: "gable", haj: "gable", skp: "gable", hosp: "gable", mall: "gable", winter: "gable", cai: "dome", rio: "flat" };
function paintFar() {
  const id = CITIES[curCity].id, a = air(), night = phase === "night", look = LOOK[id] || "tower", low = look !== "tower";
  const snow = night ? ["#aab0e0", "#6f74b4"] : ["#ffffff", "#c9dbef"], rock = night ? ["#34376e", "#252858"] : ["#93aecb", "#6f8fb4"];
  if (id === "castle") {
    for (const [px, top, w] of [[40, 265, 260], [300, 235, 250], [690, 245, 260], [930, 225, 270]]) peak(px, top, w, night ? "#3a3c7a" : "#a9c1da", night ? "#30326c" : "#8fadcb", night ? ["#8f94cc", "#62669f"] : ["#f4f9fd", "#cfdfef"], .2);
    rect(0, 300, W, 240, grad(0, 300, 0, 470, [a.haze + "00", a.haze + (night ? "70" : "b0")]));
    for (const [px, top, w] of [[150, 225, 280], [470, 165, 330], [820, 205, 300]]) peak(px, top, w, rock[0], rock[1], snow, .27);
    rect(0, 330, W, 210, grad(0, 330, 0, 480, [a.haze + "00", a.haze + (night ? "66" : "a0")]));
    hills(2, 432, 46, 120, night ? ["#23305e", "#1a2448"] : ["#86b878", "#5a9460"]);
    pines(440, 30, 46, night ? ["#1d2c56", "#162244"] : ["#4f8c6c", "#3b7258"], 3);
    return pines(486, 36, 64, night ? ["#142042", "#0e1732"] : ["#33704f", "#245840"], 8);
  }
  if (id === "skp") { // Berg Vodno mit dem Millenniumskreuz
    const c = night ? "#ffe9b0" : "#f4f6f4"; peak(185, 226, 330, night ? "#2c4660" : "#8fb0a0", night ? "#22384e" : "#779a8c"); peak(800, 285, 300, night ? "#2c4660" : "#9dbaac", night ? "#22384e" : "#86a698");
    if (night) { const g = x.createRadialGradient(185, 200, 2, 185, 200, 46); g.addColorStop(0, "#ffe9b080"); g.addColorStop(1, "#ffe9b000"); circle(185, 200, 46, g); }
    line([[185, 228], [185, 178]], c, 3.4); line([[171, 193], [199, 193]], c, 3.4);
  }
  if (id === "tyo") peak(250, 205, 330, night ? "#3c3f80" : "#93aed2", night ? "#313470" : "#7d9ac4", snow, .3);
  if (id === "rio") { for (const [px, top, w] of [[120, 285, 80], [215, 335, 70], [800, 300, 90], [900, 340, 80]]) { x.fillStyle = grad(0, top, 0, 440, night ? ["#2c3f70", "#3a3a78"] : ["#7fb094", "#b5d4cc"]); x.beginPath(); x.moveTo(px - w, H); x.bezierCurveTo(px - w * .7, top + 40, px - w * .4, top, px, top); x.bezierCurveTo(px + w * .45, top, px + w * .6, top + 70, px + w, H); x.fill(); } }
  if (id === "winter") { // Alpenpanorama mit Seilbahn
    const ice = night ? ["#aab4e6", "#7078b8"] : ["#ffffff", "#d3e1ee"];
    for (const [px, top, w] of [[300, 205, 250], [660, 185, 260], [930, 225, 240]]) peak(px, top, w, night ? "#3a4280" : "#a5bad0", night ? "#30376e" : "#8ea7c2", ice, .3);
    rect(0, 240, W, 300, grad(0, 240, 0, 430, [a.haze + "00", a.haze + (night ? "50" : "90")]));
    for (const [px, top, w] of [[110, 150, 290], [470, 235, 230], [835, 135, 300]]) peak(px, top, w, night ? "#2c3268" : "#7f98b4", night ? "#232856" : "#67829f", ice, .34);
    const rope = night ? "#0e1330" : "#4a5a70"; line([[110, 152], [330, 330]], rope, 1.2); rect(103, 143, 14, 9, rope);
    for (const k of [.28, .68]) { const gx = 110 + 220 * k, gy = 152 + 178 * k; line([[gx, gy], [gx, gy + 9]], rope, 1.4); path("#d8403a", () => x.roundRect(gx - 9, gy + 9, 18, 13, 3)); rect(gx - 7, gy + 11, 14, 5, night ? "#ffdf90" : "#dff0fa"); }
  }
  if (id === "winter") { hills(1, 350, 60, 150, night ? ["#4a4f90", "#34386e"] : ["#e2ebf3", "#c3d3e2"]); hills(4, 392, 44, 90, night ? ["#5a60a4", "#3c4080"] : ["#f6fafd", "#d5e2ed"]); }
  if (id === "cai" || id === "dxb") { hills(1.5, 372, 34, 140, night ? ["#3d3a72", "#2c2a5c"] : ["#f0d6a0", "#d8b478"]); }
  if (id === "haj" || id === "mall" || id === "ber" || id === "par") hills(3, 378, 36, 170, night ? ["#26305e", "#202650"] : ["#a3c8b0", "#8ab49c"]);
  if (id !== "cai") row(11 + curCity, low ? 330 : 268, low ? 46 : 96, low ? 40 : 46, a.far, look, night);
  else row(11, 372, 34, 34, a.far, look, night);
  rect(0, 240, W, 300, grad(0, 240, 0, 450, [a.haze + "00", a.haze + (night ? "58" : "a0")]));
  const town = { hosp: "ldn", mall: "haj" }[id]; // Krankenhaus und Kaufhaus: links dahinter das Wahrzeichen ihrer Stadt
  if (town) { x.save(); x.globalAlpha = .8; x.drawImage(landmarkArt(town, night), town === "ldn" ? -270 : -330, 0, W, H); x.restore(); }
  x.drawImage(landmarkArt(id, night), 0, 0, W, H);
  if (id === "sg" || id === "rio" || id === "dxb") water(424, night ? ["#3a4a9a", "#1a2058"] : ["#8fcbe6", "#3f86b8"], 5);
  if (id === "cai") { hills(5, 430, 30, 100, night ? ["#4a447e", "#2c2858"] : ["#f6dcA4", "#cfa468"]); for (const px of [110, 150, 760, 860]) palm(px, 432, .9 + hash(px) * .4, night); }
  else if (id !== "sg" && id !== "dxb") row(40 + curCity, low ? 382 : 348, low ? 34 : 74, low ? 46 : 54, a.near, look, night);
  if (id === "rio" || id === "sg" || id === "dxb") for (let i = 0; i < 9; i++) palm(40 + i * 112 + hash(i) * 40, 452, .8 + hash(i + 3) * .5, night);
  rect(0, 360, W, 180, grad(0, 360, 0, H, [a.haze + "00", a.haze + (night ? "40" : "88")]));
}
function palm(px, py, s, night) {
  const trunk = night ? "#1d1c44" : "#8a6a48", leaf = night ? ["#1d3a50", "#16304a"] : ["#4f9a62", "#37784c"];
  x.save(); x.translate(px, py); x.scale(s, s);
  x.strokeStyle = trunk; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.moveTo(0, 40); x.quadraticCurveTo(-2, 0, 6, -30); x.stroke();
  for (let i = 0; i < 8; i++) { const a = -2.9 + i * .4, ex = 6 + Math.cos(a) * 30, ey = -30 + Math.sin(a) * 15 + 10; path(leaf[i % 2], () => { x.moveTo(6, -31); x.quadraticCurveTo(6 + Math.cos(a) * 17, -44 + Math.sin(a) * 10, ex, ey); x.quadraticCurveTo(6 + Math.cos(a) * 14, -34 + Math.sin(a) * 8, 6, -28); }); }
  x.restore();
}

// Mond und Mars: Hügel mit Licht- und Schattenseite, Krater, Kuppeln
function paintSpaceFar(id) {
  const luna = id === "luna", c = luna ? [["#5d6175", "#3a3d50"], ["#7d8194", "#4c4f62"], ["#9a9dae", "#5c5f72"]] : [["#b4604a", "#8a4234"], ["#c8704e", "#98492f"], ["#dc8a5c", "#a85432"]];
  for (const [px, top, w] of luna ? [[110, 310, 190], [330, 330, 170], [690, 300, 210], [890, 325, 180]] : [[180, 270, 260], [830, 300, 240]]) peak(px, top, w, c[0][0], c[0][1]);
  if (!luna) { for (const [px, w, top] of [[470, 120, 318], [640, 80, 335]]) path(grad(px - w, 0, px + w, 0, ["#d88058", "#a04a34", "#7c3628"]), () => { x.moveTo(px - w, H); x.lineTo(px - w * .62, top); x.lineTo(px + w * .6, top - 4); x.lineTo(px + w, H); }); rect(0, 250, W, 290, grad(0, 250, 0, 470, ["#f0b08800", "#f0b08870"])); }
  hills(2, 392, 46, 110, c[1]); if (!luna) drawAlienSkyline();
  for (const [a, r] of luna ? [[220, 46], [620, 60], [850, 34]] : [[120, 40], [300, 56]]) { // Wohnkuppeln aus Glas
    x.fillStyle = grad(a - r, 0, a + r, 0, luna ? ["#e8f2ff", "#9db4cc", "#4a5670"] : ["#ffe4d0", "#d8a080", "#7a4434"]); x.beginPath(); x.arc(a, 422, r, Math.PI, 0); x.fill();
    x.save(); x.clip(); rect(a - r, 408, r * 2, 5, "#ffe9a0cc"); for (const k of [.35, .75]) { x.strokeStyle = "#ffffff66"; x.lineWidth = 1.4; x.beginPath(); x.ellipse(a, 422, r * k, r, 0, Math.PI, 0); x.stroke(); } x.restore();
    x.strokeStyle = "#ffffffaa"; x.lineWidth = 2; x.beginPath(); x.arc(a, 422, r, Math.PI, 0); x.stroke(); x.lineWidth = 3; x.strokeStyle = "#ffffffcc"; x.beginPath(); x.arc(a, 422, r - 6, 3.6, 4.3); x.stroke();
    rect(a - r - 4, 420, r * 2 + 8, 5, luna ? "#5a6276" : "#6a3a2e");
  }
  hills(6, 436, 30, 80, c[2]);
  for (let i = 0; i < 16; i++) { const px = hash(i + 2) * W, py = 438 + hash(i + 30) * 84, r = 10 + hash(i + 60) * 26; x.fillStyle = luna ? "#44475a" : "#8a3f2a"; x.beginPath(); x.ellipse(px, py, r, r * .28, 0, 0, 7); x.fill(); x.strokeStyle = luna ? "#d5d8e6" : "#f4b890"; x.lineWidth = 1.5; x.beginPath(); x.ellipse(px, py + 1, r, r * .28, 0, .2, 2.9); x.stroke(); }
}

function drawSky() {
  const c = CITIES[curCity], key = c.id + phase;
  if (scenery.key !== key) {
    scenery.key = key; scenery.sky ||= sheet(W, H, VIEW); scenery.far ||= sheet(W, H, VIEW);
    onCanvas(scenery.sky, paintSky); onCanvas(scenery.far, () => c.space ? paintSpaceFar(c.id) : paintFar());
  }
  x.drawImage(scenery.sky, 0, 0, W, H);
  if (phase === "night" || c.id === "luna") for (let i = 0; i < 22; i++) { const a = Math.max(0, Math.sin(time * (1 + i % 5 * .4) + i * 2)); circle(hash(i + 70) * W, hash(i + 170) * 250, .6 + a, `rgba(255,255,255,${.25 + a * .7})`); } // Funkeln
  if (!c.space) { drawSun(); drawClouds(); }
  else if (c.id === "luna") { const g = x.createRadialGradient(W / 2 + 40, 90, 40, W / 2 + 40, 90, 84); g.addColorStop(0, "#6ab8ff88"); g.addColorStop(1, "#6ab8ff00"); circle(W / 2 + 40, 90, 84, g); planet(W / 2 + 40, 90, 46, "#2a78d0"); }
  else { const g = x.createRadialGradient(W / 2, 80, 8, W / 2, 80, 90); g.addColorStop(0, "#fffaf0"); g.addColorStop(.16, "#ffe8d0cc"); g.addColorStop(1, "#ffd0a000"); circle(W / 2, 80, 90, g); circle(W / 2, 80, 15, "#fffaf0"); planet(W - 180, 60, 9, "#c9cbd4"); planet(170, 96, 6, "#b8a898"); }
  x.drawImage(scenery.far, 0, 0, W, H);
  drawFateSky();
}

/* ---------- Aufbauten auf den Dächern ---------- */
// Reine Zierde ohne Trefferfläche; verschwinden, sobald das Dach darunter fehlt.
const ROOF = {
  ny: ["tank", "ac", "mast", "vent"], sg: ["garden", "ac", "garden", "mast"], ldn: ["chimney", "chimney", "dish", "vent"], par: ["chimney", "garden", "chimney", "dish"], ber: ["solar", "mast", "ac", "dish"], haj: ["chimney", "solar", "dish", "chimney"],
  tyo: ["neon", "ac", "mast", "tank"], dxb: ["ac", "garden", "dish", "mast"], rio: ["laundry", "tank", "dish", "laundry"], cai: ["dish", "laundry", "dish", "ac"], skp: ["chimney", "dish", "laundry", "ac"], hosp: ["ac", "vent", "mast", "ac"], mall: ["flag", "ac", "flag", "vent"], winter: ["chimney", "snowman", "chimney", "dish"],
};
function drawRoofs() {
  const kinds = ROOF[CITIES[curCity].id];
  if (!kinds) return;
  buildings.forEach((b, i) => {
    for (const side of [0, 1]) {
      if (b.w < 100 && side) continue;
      const px = side ? b.x + b.w - 20 : b.x + 18, kind = kinds[(i * 2 + side + (hash(b.x + curCity) * 4 | 0)) % kinds.length];
      if (px > W || hash(b.x * 1.3 + side * 7) < .18 || ![-11, 0, 11].every(d => solid(px + d, b.y + 3))) continue;
      x.save(); x.translate(px, b.y); if (side) x.scale(-1, 1); roofThing(kind, i); x.restore();
    }
  });
}
function roofThing(kind, i) {
  const edge = (c, f) => { path(c, f); x.strokeStyle = INK; x.lineWidth = 1.1; x.lineJoin = "round"; x.stroke(); }, block = (a, b, w, h, c) => edge(c, () => x.rect(a, b, w, h));
  const steel = grad(-10, 0, 10, 0, ["#eef2f8", "#a4aebf", "#5d677b"]);
  if (kind === "tank") { // Wassertank auf Stelzen
    for (const d of [-7, 0, 7]) line([[d, 0], [d * .8, -11]], "#3a2c28", 1.8); line([[-7, -2], [6, -10]], "#3a2c28", 1); line([[7, -2], [-6, -10]], "#3a2c28", 1);
    block(-9, -26, 18, 16, grad(-9, 0, 9, 0, ["#c8946a", "#8a5c3c", "#5a3826"])); for (const d of [-5, -1, 3, 6]) line([[d, -25], [d, -11]], "#00000035", .8); for (const y of [-22, -14]) line([[-9, y], [9, y]], "#2a1c18", 1);
    edge(grad(-11, 0, 11, 0, ["#9aa3b5", "#566074"]), () => { x.moveTo(-11, -26); x.lineTo(0, -35); x.lineTo(11, -26); });
  } else if (kind === "ac") { // Klimagerät mit drehendem Lüfter
    block(-10, -11, 20, 11, steel); circle(-3.5, -5.5, 4.2, "#2c3344"); const a = time * 9 + i; for (let k = 0; k < 3; k++) line([[-3.5, -5.5], [-3.5 + Math.cos(a + k * 2.1) * 3.4, -5.5 + Math.sin(a + k * 2.1) * 3.4]], "#c3cad8", 1.2); for (const y of [-8.5, -6, -3.5]) line([[3, y], [8, y]], "#3a4358", 1);
  } else if (kind === "mast") { // Antenne mit Warnlicht
    line([[-5, 0], [0, -13], [5, 0]], "#59606e", 1.4); line([[0, 0], [0, -34]], "#59606e", 1.8); for (const [y, w] of [[-29, 4], [-24, 6], [-19, 8]]) line([[-w, y], [w, y]], "#8a93a6", 1.2);
    if ((time + i * .4) % 1.6 < .8) { circle(0, -35, 5, "#ff404044"); circle(0, -35, 1.9, "#ff5a5a"); } else circle(0, -35, 1.6, "#7a2a2a");
  } else if (kind === "vent") { block(-4, -13, 8, 13, steel); edge(steel, () => { x.moveTo(-7, -13); x.quadraticCurveTo(0, -23, 7, -13); }); for (let k = 0; k < 3; k++) { const f = (time * .5 + k / 3 + i * .2) % 1; circle(Math.sin(f * 5 + k) * 3 + wind * .1 * f, -20 - f * 16, 2 + f * 4, `rgba(240,244,250,${.3 * (1 - f)})`); } }
  else if (kind === "dish") { line([[0, 0], [0, -9]], "#59606e", 2); x.save(); x.translate(1, -13); x.rotate(-.6); edge(grad(-8, 0, 8, 0, ["#ffffff", "#c3cad8", "#7b8598"]), () => x.ellipse(0, 0, 9, 4.4, 0, 0, 7)); line([[0, 0], [0, -8]], "#59606e", 1.1); circle(0, -8, 1.5, "#d8383a"); x.restore(); }
  else if (kind === "chimney") { // Backsteinkamin, es wird geheizt
    for (let k = 0; k < 4; k++) { const f = (time * .28 + k / 4 + i * .13) % 1; circle(Math.sin(f * 4 + i) * 3 + wind * .22 * f, -24 - f * 26, 2.5 + f * 6, `rgba(${phase === "night" ? "150,150,190" : "235,238,245"},${.42 * (1 - f)})`); }
    block(-8, -17, 16, 17, grad(-8, 0, 8, 0, ["#c8705a", "#9a4a38", "#6a2e24"])); for (let r = 0; r < 4; r++) { line([[-7.5, -13.5 + r * 3.6], [7.5, -13.5 + r * 3.6]], "#ffffff30", .7); } block(-9.5, -19.5, 19, 3.4, "#cfc6b8"); for (const d of [-4.5, 4.5]) block(d - 2.6, -24, 5.2, 4.6, "#b05a40");
  } else if (kind === "garden") { block(-12, -5, 24, 5, "#9a6a48"); for (const [a, y, r, c] of [[-8, -8, 5, "#2f7a48"], [6, -9, 6, "#2f7a48"], [-1, -12, 7, "#3f9a58"], [-3, -14, 4, "#7ccc7a"], [8, -11, 3, "#7ccc7a"]]) circle(a, y, r, c); for (const [a, y, c] of [[-9, -9, "#ff6a8a"], [3, -12, "#ffd23f"], [9, -7, "#ff6a8a"]]) circle(a, y, 1.5, c); }
  else if (kind === "solar") for (const d of [-7, 6]) { line([[d + 4, 0], [d + 4, -9]], "#59606e", 1.6); edge(grad(d - 6, 0, d + 6, -10, ["#17306a", "#3f74c8", "#a8d4ff"]), () => { x.moveTo(d - 7, -1.5); x.lineTo(d + 3, -12); x.lineTo(d + 6, -11); x.lineTo(d - 3, 0); }); line([[d - 2, -6.8], [d + 1.5, -5.6]], "#ffffff90", .8); }
  else if (kind === "neon") { const on = Math.sin(time * 7 + i) > -.85; line([[-7, 0], [-7, -8]], "#59606e", 1.6); line([[7, 0], [7, -8]], "#59606e", 1.6); if (on) { const g = x.createRadialGradient(0, -17, 3, 0, -17, 24); g.addColorStop(0, "#ff4ad066"); g.addColorStop(1, "#ff4ad000"); circle(0, -17, 24, g); } block(-13, -26, 26, 18, "#1a1238"); x.strokeStyle = on ? "#ff7ae0" : "#5a3a60"; x.lineWidth = 1.4; x.strokeRect(-11, -24, 22, 14); x.save(); if (i % 2) x.scale(-1, 1); x.translate(0, -17); x.rotate(-.2); drawBanana(6); x.restore(); }
  else if (kind === "laundry") { line([[-13, 0], [-13, -17]], "#6a4a36", 1.8); line([[13, 0], [13, -17]], "#6a4a36", 1.8); x.strokeStyle = "#e8e2d4"; x.lineWidth = .9; x.beginPath(); x.moveTo(-13, -16); x.quadraticCurveTo(0, -12.5, 13, -16); x.stroke(); ["#e05a4a", "#ffffff", "#3d9adf", "#ffd23f"].forEach((c, k) => { const a = -10 + k * 5.4, s = Math.sin(time * 3 + k + i) * 1.3 + wind * .03; edge(c, () => { x.moveTo(a, -14.4); x.lineTo(a + 4.2, -14.2); x.lineTo(a + 4.2 + s, -6); x.lineTo(a + s, -6.4); }); }); }
  else if (kind === "flag") { line([[0, 0], [0, -30]], "#c9ccd4", 2); circle(0, -31, 2, "#ffd23f"); const s = k => Math.sin(time * 6 - k + i) * 1.6; edge("#c8384a", () => { x.moveTo(1, -29); x.quadraticCurveTo(8, -31 + s(1), 18, -28 + s(2)); x.lineTo(18, -17 + s(2)); x.quadraticCurveTo(8, -20 + s(1), 1, -18); }); x.save(); if (x.getTransform().a < 0) { x.translate(18, 0); x.scale(-1, 1); } text("%", 9, -19.5 + s(1), 9, "#fff6a8"); x.restore(); }
  else if (kind === "snowman") { for (const [y, r] of [[-6, 7], [-16, 5.2], [-24, 4]]) { circle(0, y, r + .9, "#6f8fb0"); circle(0, y, r, grad(-r, y - r, r, y + r, ["#ffffff", "#f4f9fd", "#b8cfe4"])); } circle(-1.4, -25, .7, INK); circle(1.6, -25, .7, INK); path("#ff8c1a", () => { x.moveTo(0, -24); x.lineTo(6, -23); x.lineTo(0, -22.6); }); line([[-4, -20.4], [4, -20.4]], "#d8383a", 2.2); rect(-4.5, -28.5, 9, 1.8, INK); rect(-3, -34, 6, 6, INK); line([[4, -17], [11, -21]], "#5a3a26", 1.3); line([[-4, -17], [-11, -20]], "#5a3a26", 1.3); }
}
