"use strict";
/* ---------- Große Säle: Märchenschloss und Kaufhaus ---------- */
const STONE = ["#8d8678", "#857a6c"], FOLK = ["#3d7fd9", "#e05a4a", "#44a86a", "#e8b23a", "#8a5ac8", "#eee"];
// ein Mensch, Füße bei (px, py); raise hebt die Arme
function person(c, px, py, shirt, k, raise = 0) {
  stroke(c, [[px - 2.5, py], [px, py - 7], [px + 2.5, py]], "#2d3550", 2.4); stroke(c, [[px, py - 7], [px, py - 15]], shirt, 5);
  stroke(c, [[px - 6, py - 11 - raise * 9], [px, py - 14], [px + 6, py - 11 - raise * 9]], "#eebd96", 1.8); head(c, px, py - 19.5, k);
}
// Ritter in Rüstung mit Helmbusch
function knight(c, px, py, plume, swing = 0, d = 1) {
  stroke(c, [[px - 3, py], [px, py - 8], [px + 3, py]], "#8a93a4", 3); stroke(c, [[px, py - 8], [px, py - 17]], "#c9d0da", 7);
  dot(c, px, py - 21.5, 4.2, "#dfe4ec"); box(c, px - 3, py - 22.4, 6, 1.4, "#222"); stroke(c, [[px, py - 25.5], [px - d * 4, py - 29]], plume, 2.4);
  stroke(c, [[px, py - 14], [px + d * 5, py - 14], [px + d * (9 + swing * 2), py - 23 - swing * 4]], "#eef0f4", 1.4);
  dot(c, px - d * 4.5, py - 12, 4, plume); box(c, px - d * 4.5 - .6, py - 15, 1.2, 6, "#ffd23f");
}
function banner(c, px, col) { box(c, px - 5, 2, 10, 17, col); poly2(c, [[px - 5, 19], [px, 23], [px + 5, 19]], col); dot(c, px, 9, 2.6, "#ffd23f"); }
function camera(c, px, py, t) { box(c, px, py, 5, 3.5, "#222"); if ((t % 1) > .9) dot(c, px + 2, py, 5, "#ffffffcc"); }

function paintHall(r) {
  const c = cx, w = r.w / ZOOM, h = r.h / ZOOM, t = r.type, f = h - 8;
  c.save(); c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(ZOOM, ZOOM);
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  if (r.court) { // Sandplatz vor den Arkaden
    c.restore(); c.save();
    c.fillStyle = "#d8b06a"; c.fillRect(r.x - r.w / 2, r.y + r.h / 2 - 22, r.w, 22); c.fillStyle = "#0002";
    for (let px = r.x - r.w / 2; px < r.x + r.w / 2 - 4; px += 13) c.fillRect(px, r.y + r.h / 2 - 16 + (px % 5), 4, 2);
  } else if (["tourney", "throne", "feast", "tour"].includes(t)) {
    if (t === "tourney") { // Turnierplatz: Himmel, Tribüne, Sand
      box(c, 0, 0, w, h, "#8fc4ea"); box(c, 0, 14, w, 18, "#7a4a2a"); box(c, 0, 30, w, 2.5, "#5e3820");
      for (let i = 0; i < w; i += 16) { poly2(c, [[i, 6], [i + 8, 13], [i + 16, 6], [i + 16, 14], [i, 14]], i % 32 ? "#c0392b" : "#f4f0e4"); }
      box(c, 0, f - 6, w, h, "#d8b06a");
    } else {
      box(c, 0, 0, w, h, STONE[t === "feast" ? 1 : 0]);
      for (let y = 6; y < h; y += 8) { box(c, 0, y, w, .6, "#0003"); for (let px = (y % 16) ? 0 : 9; px < w; px += 18) box(c, px, y - 8, .6, 8, "#0003"); }
      box(c, 0, f, w, h - f, "#6b4a32"); box(c, 0, f, w, 1.2, "#b98a5c");
      for (const px of [w * .08, w * .92]) { stroke(c, [[px, 26], [px, 34]], "#3a2a20", 2); dot(c, px, 24, 6, "#ff9a3044"); dot(c, px, 24, 2.6, "#ffb020"); }
      banner(c, w * .22, "#a8242e"); banner(c, w * .78, "#23508a");
    }
    if (t === "throne") {
      poly2(c, [[w / 2 - 20, h], [w / 2 - 7, f - 4], [w / 2 + 7, f - 4], [w / 2 + 20, h]], "#a8242e");
      box(c, w / 2 - 11, f - 36, 22, 32, "#8a1f2e"); poly2(c, [[w / 2 - 11, f - 36], [w / 2, f - 45], [w / 2 + 11, f - 36]], "#c9a227"); box(c, w / 2 - 13, f - 4, 26, 4, "#6b6258");
    } else if (t === "tour") { // Rüstung im Ständer, Gemälde, Kordel
      box(c, w / 2 - 13, 8, 26, 20, "#c9a227"); box(c, w / 2 - 11, 10, 22, 16, "#7ec0e8"); poly2(c, [[w / 2 - 9, 26], [w / 2 - 2, 15], [w / 2 + 4, 26]], "#fff");
      knight(c, w - 16, f, "#7a7a82"); box(c, w - 24, f, 16, 3, "#4a3a2a");
    }
  } else { // Kaufhaus: helle Wände, Lichtdecke, glänzender Boden
    box(c, 0, 0, w, h, { atrium: "#eee6d2", boutique: "#f4e2e8", foodcourt: "#f7ebcb", rush: "#f9e2d6" }[t]);
    box(c, 0, 0, w, 4, "#fff"); for (let px = 8; px < w; px += 18) { dot(c, px, 4, 6, "#fff8c055"); box(c, px - 3, 3, 6, 2, "#ffd76a"); }
    box(c, 0, f, w, h - f, "#c9bda8"); for (let px = 0; px < w; px += 12) box(c, px, f, 6, h - f, "#d9cfbc");
    if (t === "atrium") {
      box(c, 0, 29, w * .36, 3.5, "#9a8a6a"); box(c, w * .64, 29, w * .36, 3.5, "#9a8a6a");
      for (let px = 3; px < w * .36; px += 7) { box(c, px, 22, 1, 7, "#8aa8c0"); box(c, w - px, 22, 1, 7, "#8aa8c0"); }
      stroke(c, [[w * .14, f], [w * .5, 31]], "#5a6272", 7); stroke(c, [[w * .14, f - 7], [w * .5, 24]], "#2a2f3a", 1.6);
      box(c, w * .66, f - 6, w * .26, 6, "#b9c2ca"); box(c, w * .68, f - 5, w * .22, 2, "#6ab8ff");
    } else if (t === "boutique") {
      for (const [px, col] of [[14, "#c0392b"], [30, "#2c6fb0"]]) { dot(c, px, f - 25, 3, "#e8d8c8"); poly2(c, [[px - 3, f - 21], [px + 3, f - 21], [px + 7, f - 5], [px - 7, f - 5]], col); box(c, px - .6, f - 5, 1.2, 5, "#777"); }
      box(c, w - 46, 20, 40, 1.4, "#8a6a3a"); ["#e05a4a", "#3d8a55", "#e8b23a", "#8a5ac8", "#2c6fb0", "#222"].forEach((col, i) => poly2(c, [[w - 44 + i * 6.5, 21], [w - 39 + i * 6.5, 21], [w - 38 + i * 6.5, 36], [w - 45 + i * 6.5, 36]], col));
    } else if (t === "foodcourt") {
      box(c, 4, f - 17, 36, 17, "#c0392b"); box(c, 4, f - 19, 36, 3, "#eee"); box(c, 6, 9, 32, 11, "#2a2a32"); c.fillStyle = "#ffd23f"; c.font = "bold 7px monospace"; c.textAlign = "center"; c.fillText("BURGER", 22, 17);
    } else {
      box(c, w / 2 - 22, 8, 44, 12, "#d6263a"); c.fillStyle = "#fff"; c.font = "bold 9px monospace"; c.textAlign = "center"; c.fillText("-70 %", w / 2, 17);
      box(c, w / 2 - 14, f - 11, 28, 11, "#8a5a36"); box(c, w / 2 - 14, f - 12, 28, 2, "#b98a5c");
    }
  }
  c.restore();
}

// Tribüne, zwei Reiter mit Lanzen, Schranke; der Blaue fliegt aus dem Sattel
function joust(c, w, h, t, k) {
  const col = i => FOLK[(k + i) % FOLK.length], seats = Math.max(11, w / 13 | 0);
  for (let i = 0; i < seats; i++) { const px = 8 + i * (w - 16) / (seats - 1), up = Math.max(0, Math.sin(t * 5 + i * 1.7)); stroke(c, [[px, 30], [px, 25]], col(i), 6); head(c, px, 21 - up * 2, k + i); if (i % 3 === 0) stroke(c, [[px, 27], [px + 4, 22 - up * 5]], "#eebd96", 1.4); }
  box(c, 0, 30, w, 2.5, "#5e3820");
  const p = (t * .3) % 1, go = Math.min(1, p / .62), hit = p > .62;
  for (const [d, hcol, plume] of [[1, "#6a3a22", "#d6263a"], [-1, "#565c6c", "#2c6fb0"]]) {
    const px = w / 2 - d * (10 + (1 - go) * (w / 2 - 34)), gal = hit ? 0 : Math.sin(t * 16 + d), hy = h - 16 + Math.abs(gal) * 1.2;
    for (const [leg, ph] of [[-9, 0], [-5, 2], [6, 1], [10, 3]]) stroke(c, [[px + d * leg, hy], [px + d * (leg + (hit ? 0 : Math.sin(t * 16 + ph) * 3.5)), h - 4]], hcol, 2.4);
    c.fillStyle = hcol; c.beginPath(); c.ellipse(px, hy - 3, 13, 6.5, 0, 0, 7); c.fill();
    box(c, px - 7, hy - 6, 14, 8, plume); // Schabracke
    poly2(c, [[px + d * 7, hy - 6], [px + d * 14, hy - 17], [px + d * 20, hy - 12], [px + d * 17, hy - 9], [px + d * 12, hy - 3]], hcol);
    stroke(c, [[px - d * 12, hy - 5], [px - d * 17, hy + 2 + gal]], hcol, 2.5);
    const fall = hit && d < 0 ? Math.min(1, (p - .62) * 4) : 0;
    c.save(); c.translate(px - d * fall * 15, hy - 8 + fall * 13); c.rotate(-d * fall * 1.5);
    stroke(c, [[0, 0], [0, -8]], "#c9d0da", 6.5); dot(c, 0, -12, 3.8, "#dfe4ec"); box(c, -3, -13, 6, 1.3, "#222"); stroke(c, [[0, -15], [-d * 4, -19]], plume, 2.4);
    if (!hit) stroke(c, [[0, -5], [d * 25, -7]], "#8a5a36", 2);
    c.restore();
  }
  box(c, 0, h - 9, w, 2, "#f4f0e4"); for (let px = 4; px < w; px += 14) box(c, px, h - 9, 7, 2, "#c0392b");
  if (hit && p < .75) { c.fillStyle = "#ffe45c"; c.font = "bold 16px monospace"; c.textAlign = "center"; c.fillText("✸", w / 2, h - 24); for (let i = 0; i < 6; i++) stroke(c, [[w / 2 + Math.cos(i) * 9, h - 29 + Math.sin(i) * 9], [w / 2 + Math.cos(i) * 14, h - 29 + Math.sin(i) * 14]], "#8a5a36", 1.4); }
}
// Der Burghof wechselt sein Programm: Turnier, Schwertkampf, Hoffest, Führung
const PROGRAM = 13; // Sekunden je Nummer
function drawCourt(c, r) {
  const k = r.seed * 7 | 0, w = r.w / 1.6, h = r.h / 1.6, t = time + r.seed, col = i => FOLK[(k + i) % FOLK.length];
  c.save(); c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(1.6, 1.6);
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  const act = Math.floor(time / PROGRAM) % 4;
  if (r.panic > 0) {
    for (let i = 0; i < 14; i++) person(c, ((i * w / 14 + t * (i % 2 ? 42 : -35)) % w + w) % w, h - 3 - (i % 3) * 4, col(i), k + i, .7 + Math.sin(t * 18 + i) * .3);
    c.fillStyle = "#d6263a"; c.font = "bold 14px monospace"; c.textAlign = "center"; c.fillText("!!!", w / 2, 18);
  } else if (act === 0) { // Turnier
    for (let i = 0; i < w; i += 16) poly2(c, [[i, 6], [i + 8, 13], [i + 16, 6], [i + 16, 14], [i, 14]], i % 32 ? "#c0392b" : "#f4f0e4");
    box(c, 0, 30, w, 6, "#7a4a2a");
    joust(c, w, h, t, k);
  } else if (act === 1) { // Schwertkampf im Ring
    for (let i = 0; i < 12; i++) { const side = i < 6 ? 12 + i * 11 : w - 12 - (i - 6) * 11; person(c, side, h - 6, col(i), k + i, Math.max(0, Math.sin(t * 4 + i)) * .8); }
    const s = Math.sin(t * 5), step = Math.sin(t * 1.3) * 14;
    knight(c, w / 2 - 13 + step, h - 4, "#d6263a", s, 1); knight(c, w / 2 + 13 + step, h - 4, "#2c6fb0", -s, -1);
    if (s > .85) { c.fillStyle = "#ffe45c"; c.font = "bold 11px monospace"; c.textAlign = "center"; c.fillText("✦ KLING", w / 2 + step, h - 34); }
    for (const px of [w * .3, w * .7]) banner(c, px, "#a8242e");
  } else if (act === 2) { // Hoffest mit König, Gauklern und Tafel
    for (const px of [w * .2, w * .8]) banner(c, px, "#23508a");
    box(c, w / 2 - 10, h - 44, 20, 30, "#8a1f2e"); stroke(c, [[w / 2, h - 16], [w / 2, h - 28]], "#c0392b", 9); head(c, w / 2, h - 33, k); poly2(c, [[w / 2 - 5, h - 36], [w / 2 - 5, h - 42], [w / 2 - 2, h - 38], [w / 2, h - 43], [w / 2 + 2, h - 38], [w / 2 + 5, h - 42], [w / 2 + 5, h - 36]], "#ffd23f");
    box(c, w * .28, h - 16, w * .44, 3.5, "#8a5a36"); for (let px = w * .3; px < w * .7; px += 16) { c.fillStyle = "#c87a3a"; c.beginPath(); c.ellipse(px, h - 18, 5, 2.6, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 2; i++) { const jx = (i ? w * .85 : w * .14) + Math.sin(t * .9 + i * 3) * 14, hop = Math.abs(Math.sin(t * 6 + i)) * 7; person(c, jx, h - 4 - hop, i ? "#44a86a" : "#8a5ac8", k + i + 2, .6); for (let n = 0; n < 3; n++) dot(c, jx + Math.sin(t * 7 + n * 2.1) * 8, h - 34 - hop - Math.abs(Math.cos(t * 7 + n * 2.1)) * 9, 1.9, ["#ffd23f", "#d6263a", "#6ab8ff"][n]); }
  } else { // Führung: die Touristen erobern den Hof
    for (let i = 0; i < 9; i++) { const px = ((t * 9 + i * 19) % (w + 30)) - 10; person(c, px, h - 5 - (i % 2) * 5, col(i), k + i); box(c, px - 4, h - 31 - (i % 2) * 5, 8, 1.8, "#e8e2c8"); camera(c, px + 3, h - 20 - (i % 2) * 5, t * .8 + i * .3); }
    const lead = ((t * 9 + 9 * 19) % (w + 30)) - 10; person(c, lead, h - 5, "#222", k + 5); stroke(c, [[lead + 4, h - 17], [lead + 6, h - 42]], "#777", 1); poly2(c, [[lead + 6, h - 42], [lead + 18, h - 39], [lead + 6, h - 34]], "#ffd23f");
    knight(c, w * .08, h - 5, "#d6263a", 0, 1); knight(c, w * .92, h - 5, "#d6263a", 0, -1);
  }
  c.restore();
}

function drawHall(c, r) {
  if (r.court) return drawCourt(c, r);
  const w = r.w / ZOOM, h = r.h / ZOOM, t = time + r.seed, k = r.seed * 7 | 0, f = h - 8;
  c.save(); c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(ZOOM, ZOOM);
  c.beginPath(); c.rect(0, 0, w, h); c.clip();
  const col = i => FOLK[(k + i) % FOLK.length];
  if (r.panic > 0) { // alles rennt durcheinander
    for (let i = 0; i < r.n + 2; i++) person(c, ((i * w / 6 + t * (i % 2 ? 38 : -31)) % w + w) % w, h - 3, col(i), k + i, .7 + Math.sin(t * 18 + i) * .3);
    c.fillStyle = "#d6263a"; c.font = "bold 12px monospace"; c.textAlign = "center"; c.fillText("!!", w / 2, 16);
  } else if (r.type === "tourney") {
    joust(c, w, h, t, k);
  } else if (r.type === "throne") {
    const wave = Math.sin(t * 2.5);
    stroke(c, [[w / 2 - 4, f - 2], [w / 2 - 3, f - 12], [w / 2 + 3, f - 12], [w / 2 + 4, f - 2]], "#2d3550", 3); stroke(c, [[w / 2, f - 12], [w / 2, f - 22]], "#c0392b", 9);
    stroke(c, [[w / 2 - 4, f - 20], [w / 2 - 10, f - 24 - wave * 3]], "#eebd96", 2); head(c, w / 2, f - 27, k); box(c, w / 2 - 3, f - 27, 6, 4.5, "#e8e2d8"); // Bart
    poly2(c, [[w / 2 - 5, f - 30], [w / 2 - 5, f - 36], [w / 2 - 2, f - 32], [w / 2, f - 37], [w / 2 + 2, f - 32], [w / 2 + 5, f - 36], [w / 2 + 5, f - 30]], "#ffd23f");
    knight(c, w / 2 - 25, f, "#d6263a", 0, 1); knight(c, w / 2 + 25, f, "#d6263a", 0, -1);
    for (const [i, px] of [[0, 16], [1, 30]]) { person(c, px + Math.sin(t * .7 + i) * 1.5, h - 2, col(i), k + i + 1); camera(c, px + 3, h - 19, t + i * .4); }
    const bow = Math.max(0, Math.sin(t * 1.3)); c.save(); c.translate(w - 22, h - 2); c.rotate(-bow * .5); person(c, 0, 0, col(3), k + 4); c.restore();
  } else if (r.type === "feast") {
    for (let i = 0; i < 5; i++) { const px = 24 + i * (w - 48) / 4, up = Math.max(0, Math.sin(t * 2.2 + i * 1.9)); knight(c, px, f - 4, ["#d6263a", "#23508a", "#2f7a45", "#c9a227", "#6a3a8a"][i], 0, i % 2 ? -1 : 1); stroke(c, [[px, f - 17], [px + 7, f - 17 - up * 9]], "#eebd96", 1.8); box(c, px + 5.5, f - 22 - up * 9, 4, 5, "#c9a227"); }
    box(c, 14, f - 9, w - 28, 3.5, "#8a5a36"); box(c, 18, f - 6, 3, 8, "#5e3c24"); box(c, w - 21, f - 6, 3, 8, "#5e3c24");
    for (let px = 26; px < w - 24; px += 20) { c.fillStyle = "#c87a3a"; c.beginPath(); c.ellipse(px, f - 11, 6, 3, 0, 0, 7); c.fill(); dot(c, px + 8, f - 11, 2, "#d6263a"); }
    const jx = w / 2 + Math.sin(t * .8) * w * .3, hop = Math.abs(Math.sin(t * 6)) * 5; // Hofnarr
    person(c, jx, h - 1 - hop, "#8a5ac8", k + 2, .6); poly2(c, [[jx - 5, h - 23 - hop], [jx - 7, h - 31 - hop], [jx, h - 25 - hop], [jx + 7, h - 31 - hop], [jx + 5, h - 23 - hop]], "#44a86a");
    for (let i = 0; i < 3; i++) dot(c, jx + Math.sin(t * 7 + i * 2.1) * 8, h - 34 - hop - Math.abs(Math.cos(t * 7 + i * 2.1)) * 8, 1.8, ["#ffd23f", "#d6263a", "#6ab8ff"][i]);
  } else if (r.type === "tour") {
    for (let i = 0; i < 4; i++) { const px = 34 + i * 17 + Math.sin(t * .5 + i) * 2; person(c, px, f + 3, col(i), k + i); box(c, px - 4, f - 23, 8, 1.8, "#e8e2c8"); camera(c, px + 3, f - 14, t * .8 + i * .3); }
    person(c, 16, f + 3, "#222", k + 5); stroke(c, [[20, f - 9], [22, f - 30]], "#777", 1); poly2(c, [[22, f - 30], [33, f - 27], [22, f - 23]], "#ffd23f"); // Führerin mit Fähnchen
    for (let px = 8; px < w - 30; px += 22) { box(c, px, h - 11, 2, 10, "#c9a227"); stroke(c, [[px + 1, h - 10], [px + 12, h - 6], [px + 23, h - 10]], "#a8242e", 1.8); }
  } else if (r.type === "atrium") {
    for (let i = 0; i < 4; i++) { const p = (t * .09 + i / 4) % 1; person(c, w * .14 + p * w * .36, f - p * (f - 31), col(i), k + i); }
    for (let i = 0; i < 3; i++) { const px = i < 2 ? 10 + i * 22 + Math.sin(t * .4 + i) * 5 : w - 26; person(c, px, 29, col(i + 2), k + i + 2); box(c, px + 5, 20, 5, 6, col(i)); }
    person(c, w * .6, h - 2, col(4), k); person(c, w - 8, h - 2, col(1), k + 3, Math.max(0, Math.sin(t * 2)));
    for (let i = 0; i < 7; i++) { const p = (t * .8 + i / 7) % 1; dot(c, w * .79 + (i - 3) * p * 5, f - 6 - Math.sin(p * Math.PI) * 13, 1.1, "#8ad0ff"); }
  } else if (r.type === "boutique") {
    const p = (t * .12) % 2, mx = 46 + (p < 1 ? p : 2 - p) * (w - 100);
    person(c, mx, h - 2, "#d6263a", k, .3); box(c, mx - 4, h - 25, 8, 2, "#222");            // Model auf dem Laufsteg
    person(c, w - 26, f + 3, col(1), k + 2, Math.max(0, Math.sin(t * 2.6))); person(c, w - 10, f + 3, col(3), k + 3);
    box(c, w - 6, f - 9, 6, 8, "#c0392b"); person(c, 50, f, col(2), k + 4); camera(c, 53, f - 14, t);
  } else if (r.type === "foodcourt") {
    person(c, 22, f - 14, "#fafafa", k + 1, Math.max(0, Math.sin(t * 6)) * .5); box(c, 18.5, f - 40, 7, 4, "#fff"); box(c, 4, f - 17, 36, 17, "#c0392b");
    for (const [i, px] of [[0, 48], [1, 61]]) person(c, px, h - 3, col(i), k + i + 2);
    for (const tx of [w - 48, w - 17]) { for (const d of [-1, 1]) { const up = Math.max(0, Math.sin(t * 3 + tx + d)); person(c, tx + d * 11, f - 1, col(tx + d > w - 30 ? 3 : 5), k + d + 3); dot(c, tx + d * 6, f - 13 - up * 5, 2, "#c87a3a"); } box(c, tx - 8, f - 9, 16, 2.5, "#8a5a36"); box(c, tx - 1, f - 7, 2, 8, "#5e3c24"); }
  } else if (r.type === "rush") {
    const tug = Math.sin(t * 9);
    for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, px = w / 2 + d * (16 + (i >> 1) * 15) + tug * d * 1.5 + Math.sin(t * 4 + i) * 2; person(c, px, f + 2 + (i >> 1), col(i), k + i, .2 + Math.max(0, Math.sin(t * 7 + i * 2)) * .6); }
    box(c, w / 2 - 5 + tug * 3, f - 22, 10, 8, "#2a2f3a"); box(c, w / 2 - 3.5 + tug * 3, f - 20.5, 7, 5, "#6ab8ff");
    if ((t * .8) % 1 > .7) { c.fillStyle = "#d6263a"; c.font = "bold 7px monospace"; c.textAlign = "center"; c.fillText("MEINS!", w / 2, 29); }
  }
  c.restore();
}

// Fassade vor den Sälen: große Öffnung, im Schloss mit Rundbogen
function drawArches(c, b, rooms, pattern) {
  const castle = CITIES[curCity].id === "castle";
  const open = r => [r.x - r.w * .47, r.y - r.h * .45, r.w * .94, r.h * .9, castle ? [30, 30, 2, 2] : 3];
  const wall = new Path2D();
  wall.rect(b.x, b.y + 4, b.w - 2, H - b.y - 4);
  for (const r of rooms) wall.roundRect(...open(r));
  c.save();
  c.globalAlpha = .9; c.fillStyle = b.color; c.fill(wall, "evenodd");
  c.globalAlpha = .3; c.fillStyle = pattern; c.fill(wall, "evenodd");
  c.restore();
  for (const r of rooms) {
    c.beginPath(); c.roundRect(...open(r));
    c.strokeStyle = castle ? "#6b6258" : "#5a6272"; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = castle ? "#f4f2ec" : "#dfe6ee"; c.lineWidth = 1.2; c.stroke();
  }
}
