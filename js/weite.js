"use strict";
/* ---------- Hochformat und Quadrat: Die Szene füllt den ganzen Bildschirm ---------- */
// Das Spielfeld bleibt 16:9. Darüber geht der Himmel weiter (dort stehen Punkte, Waffe und Meldungen in lesbarer Größe),
// darunter liegt ein Schnitt durch den Untergrund: Gehweg, Straße, Rohre, Kanal, U-Bahn, Fossil und Glut.
// sink = um so viel liegt der Untergrund tiefer, damit die Knopfleiste nur Straße und Schotter verdeckt.
// tall ist null, solange das normale Bild gilt; sonst: k = Pixel je Spieleinheit, top/bottom = Kanten des Spielfelds in Pixeln, s = Größe der Anzeigen
const deep = document.createElement("canvas"), board = document.createElement("canvas"); // hinter und vor dem Spielfeld
deep.id = "weite"; board.id = "tafel"; deep.hidden = board.hidden = true; document.body.prepend(deep); document.body.append(board);
const calm = { key: "", up: null, down: null }; // fertig gemalte Ruhebilder
const ROWS = 136; // so hoch ist die Tafel ohne Meldung, in Tafeleinheiten

function measureTall() {
  const vw = innerWidth, vh = innerHeight, bar = $("bar").offsetHeight || 40, h = vw * 9 / 16;
  const pads = duo.some(p => !p.hidden) ? Math.max(...duo.map(p => p.offsetHeight)) + 14 : 0; // zu zweit am Handy: vier Reihen Daumenknöpfe
  const free = vh - pads - h - bar - 24, s = clamp(Math.min(vw / 390, free * .62 / ROWS), .82, 1.5), need = ROWS * s + 6, on = state !== "menu" && $("menu").hidden && $("lobby").hidden && free >= 16;
  // Große Tafel nur, wenn sie passt. Auf ganz kleinen Handys zu zweit darf sie in den Himmel des Bildes ragen; sonst bleiben die Anzeigen im Bild
  const lean = free < need && vw < 600 && free >= need - 75, hud = free >= need || lean;
  if (on !== !!tall) {
    document.body.classList.toggle("tall", on); deep.hidden = board.hidden = !on; cityDirty = true;
    if (!on) document.body.classList.remove("tafel");
    if (!on) { tall = null; document.body.style.removeProperty("--oben"); }
  }
  if (!on) return;
  // Hochkant sitzt das Bild etwas über der Mitte des freien Platzes, aber nie so hoch, dass die Tafel nicht passt
  const top = Math.round(hud && !lean ? Math.max(need, free * .5, Math.min(free * .8, need + 70)) : lean ? free : free * .5), dpr = Math.min(2, devicePixelRatio || 1);
  if (tall?.top !== top || tall.vw !== vw || tall.vh !== vh || tall.bar !== bar || tall.hud !== hud) {
    tall = { k: vw / W, s, top, bottom: top + h, vw, vh, dpr, bar, hud, lean, bw: vw / s, sink: Math.max(0, (bar + 14) / (vw / W) - 60) };
    document.body.classList.toggle("tafel", hud);
    document.body.style.setProperty("--oben", top + "px");
    for (const c of [deep, board]) { c.width = vw * dpr; c.height = vh * dpr; }
    calm.key = ""; cityDirty = true;
  }
}

/* ---------- Ruhebilder ---------- */
function paintAbove(up) { // Himmel von -up bis 0, oben immer dunkler
  const c = CITIES[curCity], a = air(), first = c.space ? (c.id === "luna" ? "#01010a" : c.sky[phase][0]) : a.sky[0], night = phase === "night" || c.id === "luna";
  rect(0, -up, W, up + 2, first);
  rect(0, -up, W, up, grad(0, -up, 0, 0, [c.space || night ? "#000000a0" : "#02141c90", "#00000000"]));
  if (night) for (let i = 0; i < up * .5; i++) { const r = hash(i + 91) > .9 ? 1.6 : .8; circle(hash(i + 31) * W, -hash(i + 61) * up, r, "#ffffff" + (r > 1 ? "e0" : "80")); }
  if (c.id === "mars") { const g = x.createRadialGradient(W / 2, 80, 8, W / 2, 80, 90); g.addColorStop(.16, "#ffe8d0cc"); g.addColorStop(1, "#ffd0a000"); circle(W / 2, 80, 90, g); } // Lichthof der fernen Sonne ragt herüber
  if (c.space) return;
  const glow = x.createRadialGradient(SUN.x, SUN.y, 20, SUN.x, SUN.y, 460); // gleicher Lichthof wie in paintSky, damit keine Naht bleibt
  glow.addColorStop(0, night ? "#c8e0d83c" : "#fff6cf99"); glow.addColorStop(.35, night ? "#8fc0ba16" : "#fff0c030"); glow.addColorStop(1, "#ffffff00");
  rect(0, -up, W, up, glow);
  for (let i = 0; i < up * 2.6; i++) {
    const px = hash(i + 1200) * W, py = -hash(i + 3300) * up, l = 8 + hash(i + 5100) * 24, dark = Math.sin(px * .016 + py * .05) + hash(i + 7100) * 1.2 > .5;
    x.strokeStyle = dark ? "#04141a" + (phase === "day" ? "20" : "48") : night ? "#8fc0ba1a" : "#fff0c820"; x.lineWidth = .5 + hash(i + 8100); x.lineCap = "round";
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py + Math.cos(px * .012) * 2, px + l, py); x.stroke();
  }
}
const METRO = 214, SEWER = 104, BONES = 400; // Mitte von U-Bahn, Kanal und Fossil unter der Straße
function paintBelow(full) { // Untergrund von 0 bis full
  const low = tall.sink, d = full - low, c = CITIES[curCity], luna = c.id === "luna", soil = luna ? ["#6d7084", "#44475a", "#252838", "#12131e"] : c.space ? ["#a5553a", "#74382a", "#48211c", "#251011"] : c.snow ? ["#5d5a58", "#443d3a", "#2c2524", "#171111"] : ["#5a4636", "#43332a", "#2c211d", "#170f0e"];
  rect(0, 0, W, full, grad(0, 0, 0, Math.max(full, 420), soil));
  for (let i = 0; i < full * 3.4; i++) { // Schraffur und Steine wie auf dem Plakat
    const px = hash(i + 210) * W, py = 40 + hash(i + 410) * full, l = 6 + hash(i + 610) * 22;
    x.strokeStyle = hash(i + 810) > .5 ? "#00000030" : "#ffd9a014"; x.lineWidth = .6 + hash(i + 910) * 1.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + l / 2, py + 3, px + l, py - 1); x.stroke();
  }
  for (let i = 0; i < full / 9; i++) { const px = hash(i + 15) * W, py = 60 + hash(i + 45) * full, r = 4 + hash(i + 75) * 13; x.fillStyle = "#00000038"; x.beginPath(); x.ellipse(px, py + 2, r, r * .62, hash(i), 0, 7); x.fill(); x.fillStyle = soil[1]; x.beginPath(); x.ellipse(px, py, r, r * .6, hash(i), 0, 7); x.fill(); x.fillStyle = "#ffffff18"; x.beginPath(); x.ellipse(px - r * .25, py - r * .2, r * .45, r * .2, hash(i), 0, 7); x.fill(); }
  if (c.space) { // Staub, Krater und ein Raumschiff, das es nicht geschafft hat
    rect(0, 0, W, 8, luna ? "#b9bccb" : "#d98a5c");
    for (let i = 0; i < 9; i++) { x.fillStyle = "#0000003a"; x.beginPath(); x.ellipse(60 + i * 108, 26 + hash(i) * 20, 26 + hash(i + 3) * 22, 7, 0, 0, 7); x.fill(); }
    if (d > 190) { x.save(); x.translate(W * .64, 150 + low); x.rotate(-.35); x.fillStyle = "#8fa0a8"; x.beginPath(); x.ellipse(0, 0, 118, 26, 0, 0, 7); x.fill(); x.fillStyle = "#5c6b73"; x.beginPath(); x.ellipse(0, 9, 112, 17, 0, 0, 7); x.fill(); x.fillStyle = "#8df0c0aa"; x.beginPath(); x.ellipse(0, -14, 44, 32, 0, Math.PI, 0); x.fill(); for (let i = -3; i < 4; i++) circle(i * 29, 6, 5, "#ffd970"); line([[-60, -8], [-44, 12], [-52, 22]], "#1a2226", 3); x.restore(); }
  } else {
    rect(0, 0, W, 16, c.snow ? "#eef4f8" : "#9a978c"); rect(0, 13, W, 5, "#55544e"); for (let i = 0; i <= 16; i++) rect(i * 60, 0, 1.6, 14, "#00000040"); // Gehweg
    rect(0, 18, W, 34, grad(0, 18, 0, 52, ["#33383b", "#1f2326"])); for (let i = 0; i < 13; i++) rect(18 + i * 78, 33, 40, 3.4, "#e8dfc0a0"); rect(0, 52, W, 5, "#121516"); // Straße
    const pipe = (y, r, a, b, col) => { rect(a, y - r, b - a, r * 2, grad(0, y - r, 0, y + r, col)); for (let p = a + 60; p < b; p += 150) rect(p, y - r - 3, 10, r * 2 + 6, col[1]); };
    x.save(); x.translate(0, low);
    if (d > 80) { pipe(70, 5, 0, W, ["#d08a4a", "#8a4f22", "#4a2810"]); }
    if (d > SEWER + 40) { // Kanal: gemauertes Gewölbe, das Wasser bewegt sich in drawWide
      const y = SEWER; rect(0, y - 24, W, 50, "#150f0c");
      for (const top of [y - 30, y + 24]) for (let i = 0; i < 49; i++) rect(i * 20 - (top > y ? 10 : 0), top, 18.6, 8, ["#8a4a34", "#7a3e2c", "#985640"][i * 7 % 3]);
      for (let i = 0; i < 7; i++) { rect(70 + i * 140, y - 22, 5, 46, "#241a15"); }
    }
    if (d > METRO + 44) { // Röhre der U-Bahn
      const y = METRO; rect(0, y - 40, W, 80, "#0c0f12"); rect(0, y - 46, W, 8, "#7d8a8c"); rect(0, y + 36, W, 9, "#6c787a");
      for (let i = 0; i < 25; i++) rect(i * 40, y - 46, 2, 8, "#3f4a4c"); for (let i = 0; i < 32; i++) rect(i * 30 + 4, y + 30, 18, 5, "#4a3a2c"); rect(0, y + 27, W, 3.4, "#a9b4b4");
      for (let i = 0; i < 8; i++) { circle(60 + i * 120, y - 32, 14, "#ffd97018"); rect(52 + i * 120, y - 36, 16, 3, "#ffe9b0"); }
    }
    if (d > BONES + 60) bones(W * .5, BONES);
    if (d > 330) for (const [px, py, r] of [[90, 318, .5], [860, 330, -.8], [742, 520, .3], [160, 560, 1.2]]) if (py < d - 20) { x.save(); x.translate(px, py); x.rotate(r); x.globalAlpha = .8; drawBanana(24); x.restore(); } // Blindgänger früherer Mietstreitigkeiten
    x.restore();
  }
  if (d > 560) { rect(0, full - 90, W, 90, grad(0, full - 90, 0, full, ["#ff6a1a00", "#ff6a1a66", "#ffb040cc"])); }
  if (phase !== "day") rect(0, 0, W, full, phase === "night" ? "#04101a5c" : "#1a0c0838");
}
// Dinosaurier, der den Mietvertrag auch nicht gelesen hatte
function bones(px, py) {
  const c = "#e6d9b8", L = (pts, w) => line(pts, c, w);
  x.save(); x.translate(px, py); x.fillStyle = "#0000002e"; x.beginPath(); x.ellipse(0, 6, 250, 66, 0, 0, 7); x.fill();
  L([[-150, 8], [-90, -14], [-20, -22], [50, -14], [120, 6], [190, 10], [232, -6]], 7);
  for (let i = 0; i < 8; i++) { const a = -74 + i * 18, h = 40 - Math.abs(i - 3) * 5; x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.moveTo(a, -18); x.quadraticCurveTo(a - 16, h * .5, a + 4, h); x.stroke(); }
  L([[66, -8], [82, 26], [66, 52], [86, 54]], 6); L([[-80, -10], [-104, 22], [-92, 40]], 5);
  x.fillStyle = c; x.beginPath(); x.moveTo(-146, -4); x.lineTo(-160, -32); x.lineTo(-206, -34); x.lineTo(-238, -8); x.lineTo(-232, 2); x.lineTo(-172, 6); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(-160, 10); x.lineTo(-228, 10); x.lineTo(-222, 20); x.lineTo(-160, 22); x.closePath(); x.fill();
  circle(-180, -18, 7, "#2c211d"); for (let i = 0; i < 7; i++) poly([[-228 + i * 9, 1], [-221 + i * 9, 1], [-224.5 + i * 9, 9]], "#fffbe8");
  x.restore();
}

/* ---------- Jedes Bild ---------- */
function onScreen(c, fn) { const keep = x; x = c.getContext("2d"); try { fn(); } finally { x = keep; } }
function drawWide() {
  const { k, top, bottom, vw, vh, dpr } = tall, up = top / k, d = (vh - bottom) / k + 2, key = [curCity, phase, vw, vh, top, tall.bar].join();
  const make = (h, fn) => { const c = document.createElement("canvas"); c.width = vw * dpr; c.height = Math.ceil(h * k * dpr); const q = c.getContext("2d"); onScreen(c, () => { q.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); fn(); }); return c; };
  if (calm.key !== key) { calm.key = key; calm.up = make(up + 2, () => { x.translate(0, up); paintAbove(up); }); calm.down = make(d, () => paintBelow(d)); }
  onScreen(deep, () => {
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (state === "scene") { // Zwischensequenz: ihr eigenes Bild, unscharf und dunkel, füllt den Rest
      const tiny = tall.tiny ||= Object.assign(document.createElement("canvas"), { width: 24, height: 14 }); tiny.getContext("2d").drawImage(stage, 0, 0, 24, 14);
      const h = vh * dpr, w = h * 16 / 9; x.imageSmoothingQuality = "high"; x.drawImage(tiny, (vw * dpr - w) / 2, 0, w, h); rect(0, 0, vw * dpr, h, "#050a0c90"); return;
    }
    x.drawImage(calm.up, 0, 0); x.drawImage(calm.down, 0, Math.floor(bottom * dpr) - 1);
    const c = CITIES[curCity];
    x.save(); x.setTransform(k * dpr, 0, 0, k * dpr, 0, top * dpr); x.beginPath(); x.rect(0, -up, W, up + 1); x.clip();
    if (!c.space) for (let i = 0; i < Math.min(9, up / 70); i++) { // Wolken über dem Bild, ziehen mit demselben Wind
      const s = 1.05 - hash(i + 3) * .5, px = (((i * 263 + time * (4 + wind * .22 + i % 3) * s) % (W + 260)) + W + 260) % (W + 260) - 200, py = -110 * s - hash(i + 11) * Math.max(0, up - 130);
      x.globalAlpha = phase === "night" ? .5 : .8; x.drawImage(cloudSprite(i % 3, phase), px, py, 200 * s, 100 * s);
    }
    x.globalAlpha = 1;
    if (c.snow) { x.fillStyle = "#ffffffd0"; for (let i = 0; i < up / 4; i++) x.fillRect((((i * 97.3 + time * wind * .35) % W) + W) % W, -((up * 3 - i * 53.7 - time * (22 + i % 7 * 7)) % up + up) % up, 1 + i % 3 * .7, 1 + i % 3 * .7); }
    for (const b of bananas) if (b.y < 34) drawShot(b); // hohe Würfe fliegen sichtbar weiter
    for (const p of parts) if (p.y < 8) circle(p.x, p.y, Math.max(1, (p.size || 3) * .6), p.kind === "smoke" ? "#4d4a5566" : p.kind === "rubble" ? "#77706a" : "#ff9a3a");
    x.restore();
    x.save(); x.setTransform(k * dpr, 0, 0, k * dpr, 0, (bottom + tall.sink * k) * dpr);
    if (!c.space) {
      const d = (vh - bottom) / k - tall.sink;
      if (d > SEWER + 40) { // Kanalwasser und eine Ratte
        const w = SEWER + 8; x.fillStyle = "#4f7a34"; x.beginPath(); x.moveTo(0, w + 15); for (let px = 0; px <= W; px += 16) x.lineTo(px, w + Math.sin(px * .05 + time * 2) * 1.8); x.lineTo(W, w + 15); x.fill();
        const rx = (time * 46) % (W + 120) - 60, ry = SEWER + 4 + Math.sin(time * 3) * 1.2; x.fillStyle = "#8a8078"; x.beginPath(); x.ellipse(rx, ry, 13, 7, 0, 0, 7); x.fill(); circle(rx + 13, ry - 2, 5.4, "#8a8078"); circle(rx + 11, ry - 7, 3, "#c89a94"); circle(rx + 15, ry - 3, 1.2, "#100804"); line([[rx - 12, ry], [rx - 22, ry - 4], [rx - 30, ry]], "#c89a94", 2);
      }
      if (d > METRO + 44) for (const [dir, v, from, col] of [[1, 210, 0, "#c8452c"]]) { // Die Bahn kommt. Irgendwann.
        const trip = (time * v + from) % 3200, tx = trip - 620;
        if (tx < W + 20) for (let i = 0; i < 4; i++) { const cx0 = tx + i * 148; x.fillStyle = grad(0, METRO - 25, 0, METRO + 26, ["#e8e4d8", col, "#5c1a10"]); x.beginPath(); x.roundRect(cx0, METRO - 25, 143, 48, 6); x.fill(); for (let j = 0; j < 5; j++) { rect(cx0 + 9 + j * 27, METRO - 17, 20, 16, "#ffe9a8"); if ((i * 5 + j) % 3) { circle(cx0 + 19 + j * 27, METRO - 7, 4.4, ["#8a5a3a", "#e8b890", "#5a3a28"][(i + j) % 3]); rect(cx0 + 14 + j * 27, METRO - 4, 10, 3, ["#3a6a8a", "#8a3a4a", "#4f8a3c"][(i * 2 + j) % 3]); } } for (const q of [26, 116]) circle(cx0 + q, METRO + 24, 5, "#1a1e20"); }
      }
    }
    x.restore();
  });
}
// Tafel im Himmel: gleiche Anzeigen wie in drawHud, aber in lesbarer Größe
function wideBox(g) { // Lage der Waffenanzeige in Tafeleinheiten
  const two = gorillas.filter(isLocal).length > 1, s = two ? Math.min(1, (tall.bw - 22) / 476) : 1, w = 238 * s;
  return { x: g.p ? tall.bw - 8 - w : 8, y: 72, w, h: 58 * s, s };
}
function drawBoard() {
  const { s, bw, dpr, top, bottom, vw, vh } = tall, m = bw / 2, mine = gorillas.filter(isLocal);
  onScreen(board, () => {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, vw * dpr, vh * dpr);
    if (state === "scene" || state === "menu" || !tall.hud) return;
    x.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
    const pw = Math.min(160, m - 58);
    for (const p of [0, 1]) { scorePlate(p, p ? bw - 8 - pw : 8, pw); tollPill(p, bw); }
    if (gorillas.length) { clockPlate(m); for (const g of mine) weaponPanel(g, wideBox(g)); }
    // Wind: neben der Waffe, wenn dort Platz ist, sonst eine Zeile tiefer
    const boxes = mine.map(wideBox), a = Math.max(0, ...boxes.filter(b => b.x < 20).map(b => b.x + b.w)) + 8, b = Math.min(bw, ...boxes.filter(q => q.x >= 20).map(q => q.x)) - 8, side = b - a >= 118, w = side ? Math.min(156, b - a) : 156, wy = side ? 88 : 72 + (boxes[0]?.h ?? 0) + 6;
    windPlate(side ? (a + b) / 2 : m, wy, w);
    tall.sky = Math.max(134, wy + 30); if (!msg) tall.room = false; // ab hier ist der Himmel frei
    if (attract && time % 1.6 < 1.1) { plate(m - 110, wy + 32, 220, 30, 15, "150,100,20"); text(tr("demo"), m, wy + 52, 13, "#fff6a8"); }
    if (msg) drawCard(m, Math.min(520, bw - 48), (cw, ch) => {
      if (tall.lean) return bottom / s - ch - 4; // ganz unten im Bild, auf den Häusern, nicht auf den Affen
      // im Himmel zwischen Tafel und Bild; ist dort zu wenig Platz, ragt sie ins Bild
      const sign = document.getElementById("hunt"), low = (top - (sign && !sign.hidden ? 40 : 6)) / s, note = lesson.n < 3 ? lesson.h / s : 0; // darüber steht im ersten Match der Hinweis aus js/lehre.js
      let high = tall.sky; tall.room = low - high - note >= ch; if (tall.room) high += note;
      return low - high >= ch ? high + (low - high - ch) / 2 : Math.max(high, Math.min(high, low - ch));
    });
  });
}
let wideNo = 0;
function renderWide() {
  if (!tall) return;
  drawWide(); if (wideNo++ % 3 === 0 || msg) drawBoard();
}
// Tippen und Zielen geht auch im Himmel über dem Bild; darunter liegen die Daumen, dort zählt nur "weiter" nach dem Match
// Die Fläche liegt hinter der Seite, darum kommt der Tipp beim body an
const beside = e => tall && e.target === document.body;
document.body.addEventListener("contextmenu", e => { if (beside(e)) e.preventDefault(); });
document.body.addEventListener("pointerdown", e => { if (beside(e) && state === "scene") { if (scene?.t > .6) endScene(); } else if (beside(e) && (state === "match" || e.clientY < tall.top)) onDown(e); });
document.body.addEventListener("touchstart", e => { if (beside(e) && e.cancelable) e.preventDefault(); }, { passive: false }); // wie noTouch in touch.js: keine Lupe, kein Zoom
addEventListener("resize", () => { measureTall(); if (tall) renderWide(); });
setInterval(measureTall, 200);
