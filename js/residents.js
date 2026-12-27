"use strict";
const ZOOM = 1.34; // Möbel und Menschen werden in kleinen Maßen gezeichnet und vergrößert
const box = (c, px, py, w, h, color) => { c.fillStyle = color; c.fillRect(px, py, w, h); };
const dot = (c, px, py, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); };
function stroke(c, pts, color, w) { c.strokeStyle = color; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); }
// Möbel und Tapete sind fest ins Haus gemalt, die Menschen bewegen sich darüber
function paintRoom(r) {
  if (r.alien) return paintForge(r);
  if (r.big) return paintHall(r);
  const c = cx, w = r.w / ZOOM, h = r.h / ZOOM;
  c.save(); c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(ZOOM, ZOOM);
  box(c, -1.5, -1.5, w + 3, h + 3, "#211a22");
  const wall = { sleep: "#3d4670", eat: "#e8c58a", love: "#a8506a", study: "#8fb3a0", tv: "#4a4060", empty: "#1b1830", surgery: "#8cc9c0", blood: "#e6eff3", ward: "#dbe6ec", waiting: "#c9d9e8", revive: "#eadede", fashion: "#f0e2d2", escalator: "#ece4cc", perfume: "#f6dde9", food: "#f7ebcb", sale: "#f9e2d6", fitting: "#e3d6ea", fire: "#d9b88e", tree: "#e6d2b0", knight: "#8a8478", tourist: "#d8c8a8", banquet: "#9a5a4a", astro: "#303a54", greenhouse: "#2e4a44" }[r.type];
  box(c, 0, 0, w, h, wall);
  for (let i = 4; i < w; i += 7) box(c, i, 0, 1.5, h - 5, "#ffffff12"); // Tapetenstreifen
  box(c, 0, h - 5, w, 5, "#6b4a32"); box(c, 0, h - 5, w, 1, "#b98a5c");  // Dielen
  if (r.flip) { c.translate(w, 0); c.scale(-1, 1); }
  const lamp = px => { stroke(c, [[px, 0], [px, 5]], "#222", .7); dot(c, px, 7, 6, "#ffe9a030"); box(c, px - 3, 5, 6, 3, "#ffd76a"); };
  const picture = (px, py) => { box(c, px, py, 9, 7, "#caa04a"); box(c, px + 1, py + 1, 7, 5, "#7ec0e8"); box(c, px + 1, py + 4, 7, 2, "#4f8a4a"); };
  if (MILD && r.type === "love") {
    box(c, 3, h - 19, 30, 8, "#6a3f8a"); box(c, 3, h - 11, 30, 6, "#8a58ac"); picture(w - 12, 6);
  } else if (r.type === "sleep" || r.type === "love") {
    box(c, 3, h - 16, 3, 11, "#4a2f20"); box(c, 5, h - 10, Math.min(30, w - 8), 5, "#7a5238"); box(c, 5, h - 13, Math.min(30, w - 8), 3, "#eee8dc");
    box(c, 7, h - 15, 8, 3, "#fff");
    if (r.type === "love") { picture(w - 14, 6); dot(c, w - 6, h - 12, 5, "#ff8aa030"); box(c, w - 8, h - 14, 4, 4, "#ff6b88"); box(c, w - 7, h - 10, 2, 5, "#333"); }
    else { box(c, w - 13, 5, 10, 11, "#141a38"); dot(c, w - 8, 9, 2.2, "#dfe3ee"); stroke(c, [[w - 8, 5], [w - 8, 16]], "#ccc", .6); }
  } else if (r.type === "eat") {
    lamp(w / 2); picture(3, 6);
    box(c, w / 2 - 9, h - 14, 18, 2.5, "#8a5a36"); box(c, w / 2 - 1.5, h - 12, 3, 7, "#5e3c24");
    box(c, w / 2 - 6, h - 15.5, 5, 1.5, "#fff"); box(c, w / 2 + 2, h - 15.5, 5, 1.5, "#fff"); box(c, w / 2 - 1, h - 19, 2, 5, "#2f7a45");
  } else if (r.type === "study") {
    for (let i = 0; i < 3; i++) { box(c, w - 15, 6 + i * 8, 13, 1.2, "#5e3c24"); for (let k = 0; k < 5; k++) box(c, w - 14 + k * 2.4, 1 + i * 8 + (k % 2), 1.8, 5 - (k % 2), ["#c0392b", "#2c6fb0", "#e0a030", "#3d8a55"][(i + k) % 4]); }
    box(c, 9, h - 15, 17, 2, "#8a5a36"); box(c, 23, h - 13, 2, 8, "#5e3c24"); stroke(c, [[22, h - 15], [22, h - 21], [18, h - 23]], "#333", 1); dot(c, 17, h - 21, 4, "#fff4b040");
  } else if (r.type === "tv") {
    box(c, 3, h - 18, 4, 13, "#7a2f3a"); box(c, 5, h - 11, 17, 6, "#a8404c");
    box(c, w - 13, h - 13, 11, 8, "#3a2a20"); box(c, w - 14, h - 25, 13, 11, "#111");
    if (w > 46) picture(w / 2 - 6, 5);
  } else if (r.type === "surgery") {
    box(c, 5, h - 12, 30, 2.5, "#b9c2ca"); box(c, 18, h - 10, 3, 6, "#7a838c"); box(c, 12, h - 4, 17, 1.5, "#7a838c");
    stroke(c, [[16, 0], [16, 6]], "#999", .8); dot(c, 16, 8, 6, "#fffbe0"); dot(c, 16, 8, 3.5, "#fff"); dot(c, 16, 8, 11, "#fffbe022");
    box(c, w - 12, h - 24, 10, 8, "#10161c"); box(c, w - 8, h - 16, 2, 11, "#6a737c"); box(c, w - 14, h - 8, 12, 3, "#6a737c");
    box(c, w - 12, h - 21, 10, .6, "#1c3a28");
  } else if (r.type === "blood") {
    box(c, 3, h - 10, 12, 2, "#2f6b8a"); box(c, 3, h - 18, 3, 9, "#2f6b8a"); box(c, 6, h - 8, 2, 4, "#555");
    box(c, w - 14, h - 14, 12, 2, "#9aa4ac"); box(c, w - 11, h - 12, 2, 7, "#7a838c");
    stroke(c, [[w - 4, 3], [w - 4, h - 5]], "#8a949c", .8); box(c, w - 7, 4, 6, 7, "#d9e2e8"); box(c, w - 6.5, 7, 5, 3.5, "#b3122a");
    box(c, 14, 4, 8, 6, "#fff"); box(c, 16.5, 5, 3, 3, "#d33"); box(c, 17.2, 4.4, 1.6, 4.8, "#d33");
  } else if (r.type === "ward") {
    box(c, 3, h - 16, 3, 11, "#c8d0d8"); box(c, 5, h - 10, Math.min(30, w - 8), 4, "#f4f8fa"); box(c, 5, h - 12, Math.min(30, w - 8), 2.5, "#9ec4dc"); box(c, 7, h - 14, 8, 3, "#fff");
    stroke(c, [[w - 8, 3], [w - 8, h - 5]], "#8a949c", .8); box(c, w - 11, 4, 6, 8, "#d9e2e8"); box(c, w - 10.5, 8, 5, 3.5, "#d8c04a");
    box(c, w - 18, 4, 7, 1, "#10161c");
    box(c, w - 18, 8, 7, 6, "#10161c"); box(c, w - 18, 11, 7, .6, "#1c3a28");
  } else if (r.type === "waiting") {
    for (const px of [3, 14, 25]) { box(c, px, h - 11, 9, 2.5, "#3a6a9a"); box(c, px, h - 18, 2.5, 9, "#3a6a9a"); box(c, px + 1, h - 8, 1.5, 3, "#555"); box(c, px + 7, h - 8, 1.5, 3, "#555"); }
    dot(c, w - 7, 7, 4.5, "#fff"); dot(c, w - 7, 7, 3.6, "#dfe5ea"); stroke(c, [[w - 7, 7], [w - 7, 4.5]], "#333", .5); stroke(c, [[w - 7, 7], [w - 5.4, 7.5]], "#333", .5);
    box(c, w - 8, h - 9, 5, 4, "#7a4a2a"); dot(c, w - 5.5, h - 12, 4, "#3d8a4a");
  } else if (r.type === "revive") {
    box(c, 4, h - 12, 22, 2.5, "#b9c2ca"); box(c, 7, h - 10, 2.5, 6, "#7a838c"); box(c, 20, h - 10, 2.5, 6, "#7a838c");
    box(c, w - 13, h - 17, 11, 9, "#c83a3a"); box(c, w - 11, h - 15, 7, 3, "#222"); dot(c, w - 9, h - 10.5, 1, "#ffd23f");
    box(c, w - 12, 4, 10, 7, "#10161c"); box(c, w - 12, 7.5, 10, .6, "#d33");
  } else if (r.type === "fashion") {
    box(c, 2, 5, w - 4, 1, "#8a6a3a");
    [[9, "#c0392b"], [20, "#2c6fb0"], [31, "#3d8a55"]].forEach(([px, col], i) => { if (px < w - 3) { box(c, px - .5, h - 7, 1, 7, "#555"); box(c, px - 4, h - 8.5, 8, 1, "#555"); box(c, px - 2, h - 25, 4, 10, col); c.fillStyle = col; c.beginPath(); c.moveTo(px - 2, h - 16); c.lineTo(px + 2, h - 16); c.lineTo(px + 4.5, h - 9); c.lineTo(px - 4.5, h - 9); c.fill(); dot(c, px, h - 27.5, 2.4, "#e8dccc"); } });
  } else if (r.type === "escalator") {
    stroke(c, [[3, h - 4], [w - 3, 9]], "#6f747d", 6); stroke(c, [[3, h - 4], [w - 3, 9]], "#9aa0aa", 4);
    stroke(c, [[3, h - 18], [w - 3, -2]], "#222", 1.4); for (let i = 0; i <= 5; i++) { const f = i / 5; stroke(c, [[3 + f * (w - 6), h - 18 - f * (h - 4 - 20 + 2 - 4)], [3 + f * (w - 6), h - 4 - f * (h - 13)]], "#8a8f9840", .6); }
    c.fillStyle = "#c83a3a"; c.font = "bold 6px monospace"; c.fillText("▲", w - 9, h - 4);
  } else if (r.type === "perfume") {
    box(c, 3, h - 12, 21, 7, "#e8c860"); box(c, 3, h - 12, 21, 1.3, "#f6e4a0");
    [[6, "#e85a9a", 6], [11, "#6ab8ff", 8], [16, "#b07ae8", 5], [20, "#ffcf4a", 7]].forEach(([px, col, bh]) => { box(c, px, h - 12 - bh, 3, bh, col); box(c, px + .7, h - 14 - bh, 1.6, 2, "#ddd"); });
    box(c, w - 12, 5, 10, 14, "#e8f0f4"); box(c, w - 11, 6, 8, 12, "#bfe0f0"); stroke(c, [[w - 11, 9], [w - 6, 6]], "#fff", .7);
  } else if (r.type === "food") {
    box(c, 3, h - 11, w - 6, 6, "#f4f0e8"); box(c, 3, h - 11, w - 6, 1.2, "#cfc8bc");
    box(c, w - 17, h - 24, 14, 13, "#8fd4e8"); box(c, w - 17, h - 24, 14, 1.2, "#d8f4ff"); for (let i = 0; i < 3; i++) dot(c, w - 14 + i * 4, h - 20 - i * 2, 1, "#ffffff90");
    for (let i = 0; i < 4; i++) { stroke(c, [[5 + i * 6, 0], [5 + i * 6, 6 + (i % 2) * 2]], "#555", .5); box(c, 3.8 + i * 6, 6 + (i % 2) * 2, 2.5, 6, "#b0453a"); }
  } else if (r.type === "sale") {
    box(c, 4, h - 10, w - 8, 2.5, "#8a5a36"); box(c, 6, h - 8, 2, 5, "#5e3c24"); box(c, w - 8, h - 8, 2, 5, "#5e3c24");
    for (let i = 0; i < 9; i++) dot(c, 8 + i * 3.4, h - 12.5 - (i % 3), 2.6, ["#e05a4a", "#3d7fd9", "#e8b23a", "#44a86a", "#c85ac8"][i % 5]);
    box(c, w / 2 - 9, 3, 18, 8, "#d62a2a"); c.fillStyle = "#fff"; c.font = "bold 6px monospace"; c.textAlign = "center"; c.fillText("-50%", w / 2, 9.3); c.textAlign = "left";
  } else if (r.type === "fitting") {
    box(c, 3, 3, 15, h - 7, "#8a4a9a"); box(c, 3, 3, 15, 1.5, "#5a2f6a"); for (let i = 0; i < 4; i++) box(c, 5 + i * 3.4, 5, .8, h - 11, "#00000022");
    box(c, w - 14, 5, 11, h - 14, "#e8f0f4"); box(c, w - 13, 6, 9, h - 16, "#bfe0f0"); stroke(c, [[w - 13, 9], [w - 8, 6]], "#fff", .7);
    stroke(c, [[w - 20, 5], [w - 20, 9]], "#555", .6); box(c, w - 24, 9, 8, 7, "#e8b23a");
  } else if (r.type === "knight") {
    for (let i = 0; i < w; i += 9) box(c, i, 8 + (i % 18), 7, .6, "#0003");
    poly2(c, [[w / 2 - 6, 4], [w / 2 + 6, 4], [w / 2 + 6, 12], [w / 2, 17], [w / 2 - 6, 12]], "#c0392b"); box(c, w / 2 - .8, 5, 1.6, 10, "#ffd23f");
  } else if (r.type === "tourist") {
    box(c, w / 2 - 8, 5, 16, 11, "#caa04a"); box(c, w / 2 - 7, 6, 14, 9, "#bfe3f5"); poly2(c, [[w / 2 - 5, 15], [w / 2, 8], [w / 2 + 5, 15]], "#eef0f4");
    stroke(c, [[2, h - 12], [w - 2, h - 12]], "#c9a227", .8); box(c, 2, h - 13, 1.4, 8, "#c9a227"); box(c, w - 3.4, h - 13, 1.4, 8, "#c9a227");
  } else if (r.type === "banquet") {
    box(c, 5, h - 13, w - 10, 2.5, "#8a5a36"); box(c, 8, h - 11, 2, 6, "#5e3c24"); box(c, w - 10, h - 11, 2, 6, "#5e3c24");
    dot(c, w / 2, h - 15, 3.5, "#c87a3a"); dot(c, w / 2 - 8, h - 14.5, 1.6, "#e04a4a"); dot(c, w / 2 + 8, h - 14.5, 1.6, "#ffd23f");
    stroke(c, [[5, 3], [5, 10]], "#555", .8); dot(c, 5, 11, 2, "#ffb020"); stroke(c, [[w - 5, 3], [w - 5, 10]], "#555", .8); dot(c, w - 5, 11, 2, "#ffb020");
  } else if (r.type === "astro") {
    dot(c, 9, 11, 6.5, "#0a0c18"); dot(c, 9, 11, 5, "#141a38"); dot(c, 7, 9, 1, "#fff"); dot(c, 11, 13, 1.6, "#2a78d0");
    box(c, w - 15, h - 16, 13, 11, "#4a5470"); for (let i = 0; i < 6; i++) dot(c, w - 12 + (i % 3) * 4, h - 13 + (i / 3 | 0) * 4, 1, ["#35d46a", "#ff4a4a", "#ffd23f"][i % 3]);
  } else if (r.type === "greenhouse") {
    box(c, 2, 3, w - 4, 2, "#c86ad8"); c.fillStyle = "#c86ad822"; c.fillRect(2, 5, w - 4, h - 16);
    box(c, 3, h - 11, w - 6, 6, "#6a4a30"); for (let px = 6; px < w - 5; px += 6) { stroke(c, [[px, h - 11], [px, h - 16 - (px % 5)]], "#4aba5a", 1.2); dot(c, px, h - 17 - (px % 5), 2.2, "#3da84a"); if (px % 12 === 6) dot(c, px + 1.5, h - 14, 1.4, "#e04a4a"); }
  } else if (r.type === "fire") {
    box(c, 3, h - 21, 17, 17, "#6a5a52"); box(c, 5, h - 15, 13, 11, "#1c1412"); box(c, 2, h - 22.5, 19, 2, "#4a3c36");
    box(c, 6, h - 12, 3, 8, "#4a2f20"); box(c, 13, h - 12, 3, 8, "#4a2f20");
    stroke(c, [[16, h - 22], [16, h - 17]], "#c0392b", 2.2); box(c, 14.8, h - 19, 2.4, 2, "#fff");
    box(c, w - 17, h - 15, 13, 10, "#8a3a3a"); box(c, w - 17, h - 21, 4, 16, "#8a3a3a"); box(c, w - 6, h - 10, 4, 5, "#6a2a2a");
    stroke(c, [[w - 12, 4], [w - 12, 9]], "#333", .6); box(c, w - 16, 9, 8, 5, "#e8c8a8");
  } else if (r.type === "tree") {
    box(c, w / 2 - 1.5, h - 7, 3, 3, "#6a4a2a");
    for (let k = 0; k < 3; k++) poly2(c, [[w / 2 - 9 + k * 2, h - 7 - k * 7], [w / 2, h - 16 - k * 7], [w / 2 + 9 - k * 2, h - 7 - k * 7]], "#2f7a45");
    c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(w / 2, h - 31, 2, 0, 7); c.fill();
    [[w / 2 - 4, h - 11, "#e04a4a"], [w / 2 + 4, h - 15, "#4a8ae0"], [w / 2 - 2, h - 20, "#e8c23a"], [w / 2 + 2, h - 25, "#e04a4a"]].forEach(([a, b, col]) => dot(c, a, b, 1.3, col));
    box(c, 4, h - 8, 7, 5, "#c0392b"); box(c, 6.8, h - 8, 1.4, 5, "#ffd23f"); box(c, w - 12, h - 7, 6, 4, "#3a7ad9"); box(c, w - 10, h - 7, 1.4, 4, "#fff");
  } else { box(c, 4, h - 11, 8, 6, "#8a6a42"); box(c, 7, h - 16, 7, 5, "#a07c4e"); stroke(c, [[w - 8, h - 5], [w - 8, h - 18]], "#2f6b3a", 1.5); dot(c, w - 8, h - 19, 4, "#3d8a4a"); }
  c.restore();
  // Rahmen und Fensterbank
  c.strokeStyle = "#d8cdbb"; c.lineWidth = 1.5; c.strokeRect(r.x - r.w / 2 - 1, r.y - r.h / 2 - 1, r.w + 2, r.h + 2);
  box(c, r.x - r.w / 2 - 2, r.y + r.h / 2 + 1, r.w + 4, 2.5, "#b9ad9a");
}
const poly2 = (c, pts, color) => { c.fillStyle = color; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); };
const HAIR = ["#2b1a10", "#8a4b1f", "#e0b84a", "#1a1a1a", "#b23a2a", "#9a9aa2"], SHIRT = ["#3d7fd9", "#e05a4a", "#44a86a", "#e8b23a", "#8a5ac8", "#eee"];
function head(c, px, py, i) { dot(c, px, py - 1.4, 3.6, HAIR[i % HAIR.length]); dot(c, px, py, 3.1, "#eebd96"); dot(c, px - 1.1, py - .3, .55, "#222"); dot(c, px + 1.1, py - .3, .55, "#222"); }
function heart(c, px, py, z, color) { c.fillStyle = color; c.beginPath(); c.moveTo(px, py + 2 * z); c.bezierCurveTo(px - 4 * z, py - z, px - z, py - 3.5 * z, px, py - z); c.bezierCurveTo(px + z, py - 3.5 * z, px + 4 * z, py - z, px, py + 2 * z); c.fill(); }
function drawResidents(c, r) {
  if (r.alien) return drawForge(c, r);
  if (r.big) return drawHall(c, r);
  if (r.maiden) return; // js/maiden.js
  const w = r.w / ZOOM, h = r.h / ZOOM, t = time + r.seed, k = r.seed * 7 | 0;
  c.save();
  if (r.round || r.arch) { c.beginPath(); c.roundRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, r.arch || r.h / 2); c.clip(); }
  c.translate(r.x - r.w / 2, r.y - r.h / 2); c.scale(ZOOM, ZOOM);
  if (r.flip) { c.translate(w, 0); c.scale(-1, 1); }
  const shirt = i => SHIRT[(k + i) % SHIRT.length], skin = "#eebd96";
  const standing = (px, i, wave) => {
    const a = wave ? Math.sin(t * 18 + i) * 3 : 0;
    stroke(c, [[px - 2, h - 5], [px, h - 11], [px + 2, h - 5]], "#2d3550", 2.2); stroke(c, [[px, h - 11], [px, h - 18]], shirt(i), 4.5);
    stroke(c, [[px - 6, h - 22 + a], [px, h - 17], [px + 6, h - 22 - a]], skin, 1.6); head(c, px, h - 22, k + i);
    dot(c, px, h - 20.8, 1.1, "#5a1a1a"); // Mund offen
  };
  if (r.panic > 0) {
    for (let i = 0; i < r.n; i++) standing(w / 2 + (i ? 9 : -6) + Math.sin(t * 9 + i * 3) * 4, i, true);
    c.fillStyle = "#fff"; c.font = "bold 10px monospace"; c.textAlign = "center"; c.fillText("!", w / 2 + 1, 10);
  } else if (r.type === "sleep") {
    const b = Math.sin(t * 1.6);
    head(c, 11, h - 17, k); stroke(c, [[9.8, h - 17.3], [12.2, h - 17.3]], skin, 1.6); stroke(c, [[9.8, h - 17], [12.2, h - 17]], "#222", .6);
    c.fillStyle = shirt(0); c.beginPath(); c.ellipse(24, h - 13, 12, 3.5 + b * .8, 0, Math.PI, 0); c.fill(); box(c, 13, h - 13.5, 23, 2, shirt(0));
    c.fillStyle = "#fff"; c.font = "bold 7px monospace";
    for (let i = 0; i < 3; i++) { const f = (t * .35 + i / 3) % 1; c.globalAlpha = 1 - f; c.save(); c.translate(15 + f * 10, h - 20 - f * 13); if (r.flip) c.scale(-1, 1); c.fillText("z", 0, 0); c.restore(); }
    c.globalAlpha = 1;
  } else if (MILD && r.type === "love") {
    const lean = Math.sin(t) * .6;
    for (const [px, i, d] of [[13, 0, 1], [22, 2, -1]]) {
      stroke(c, [[px, h - 11], [px + 4, h - 10], [px + 4, h - 5]], "#2d3550", 2.4); stroke(c, [[px, h - 11], [px + d * 1.2, h - 18]], shirt(i), 4.5); head(c, px + d * (2 + lean), h - 22, k + i);
    }
    const f = (t * .3) % 1; c.globalAlpha = 1 - f; heart(c, 17.5, h - 28 - f * 7, .8, "#ff5c7a"); c.globalAlpha = 1;
  } else if (r.type === "love") {
    const sway = Math.sin(t * 3) * 1.3;
    head(c, 11 + sway * .3, h - 18, k); head(c, 17.5 - sway * .5, h - 17.5, k + 2);
    c.fillStyle = "#d9455f"; c.beginPath(); c.moveTo(9, h - 11); c.quadraticCurveTo(18 + sway * 2, h - 19, 24, h - 15 - Math.abs(sway) * 2); c.quadraticCurveTo(30 - sway * 2, h - 17, 35, h - 11); c.fill();
    for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; c.globalAlpha = 1 - f; heart(c, 15 + Math.sin(f * 6 + i) * 5, h - 22 - f * 12, .8 + f * .4, "#ff5c7a"); }
    c.globalAlpha = 1;
  } else if (r.type === "eat") {
    for (let i = 0; i < r.n; i++) {
      const px = w / 2 + (i ? 13 : -13), d = i ? -1 : 1, f = Math.max(0, Math.sin(t * 3 + i * 2));
      stroke(c, [[px - d * 3, h - 5], [px - d * 3, h - 18]], "#5e3c24", 1.5); stroke(c, [[px, h - 5], [px + d * 3, h - 9], [px - d, h - 9]], "#2d3550", 2.2);
      stroke(c, [[px, h - 10], [px, h - 17]], shirt(i), 4.5); head(c, px + d * f, h - 21 + f, k + i);
      stroke(c, [[px, h - 15], [px + d * 4, h - 13 - f * 2], [px + d * (7 - f * 5), h - 15 - f * 5]], skin, 1.5);
    }
  } else if (r.type === "study") {
    const nod = Math.sin(t * .9), page = (t * .4) % 1;
    stroke(c, [[4, h - 5], [4, h - 19]], "#5e3c24", 1.5); stroke(c, [[7, h - 5], [11, h - 10], [6, h - 10]], "#2d3550", 2.2);
    stroke(c, [[6, h - 11], [8, h - 18]], shirt(0), 4.5); head(c, 10, h - 21.5 + nod * .8, k);
    c.strokeStyle = "#222"; c.lineWidth = .5; c.strokeRect(9, h - 22.8 + nod * .8, 2, 1.8); c.strokeRect(11.5, h - 22.8 + nod * .8, 2, 1.8); // Brille
    box(c, 13, h - 17, 8, 2, "#fff"); if (page < .15) stroke(c, [[17, h - 17], [17 + Math.cos(page / .15 * 3.14) * 4, h - 20]], "#fff", 1);
    stroke(c, [[8, h - 16], [13, h - 14], [15, h - 16.5]], skin, 1.5);
  } else if (r.type === "tv") {
    const color = ["#6ab8ff", "#ffd76a", "#8affb0", "#ff8aa0", "#ffffff"][(t * 2.2 | 0) % 5];
    box(c, w - 13, h - 24, 11, 9, color); box(c, w - 10 + (t * 9 % 5), h - 20, 3, 4, "#0006");
    c.fillStyle = color + "22"; c.beginPath(); c.moveTo(w - 13, h - 24); c.lineTo(8, h - 28); c.lineTo(8, h - 5); c.lineTo(w - 13, h - 15); c.fill();
    const f = Math.max(0, Math.sin(t * 2.4));
    stroke(c, [[10, h - 11], [18, h - 11], [19, h - 5]], "#2d3550", 2.4); stroke(c, [[10, h - 12], [9, h - 18]], shirt(0), 4.5); head(c, 10, h - 22, k);
    box(c, 13, h - 14, 4, 4, "#e63946"); dot(c, 15, h - 14.5, 2, "#fff0b0");
    stroke(c, [[10, h - 16], [15, h - 15 - f], [11 + (1 - f) * 4, h - 20 + (1 - f) * 5]], skin, 1.5);
  }
  else if (r.type === "surgery") {
    const cut = Math.sin(t * 5);
    c.fillStyle = "#e8f4f2"; c.beginPath(); c.ellipse(21, h - 15, 12, 3.2, 0, Math.PI, 0); c.fill(); box(c, 9, h - 15, 24, 2, "#e8f4f2");
    head(c, 8, h - 15.5, k); box(c, 6.4, h - 16.2, 3.4, 1.6, "#9ad");      // Kopf des Patienten, Maske
    const sx = 30;
    stroke(c, [[sx - 2, h - 5], [sx, h - 11], [sx + 2, h - 5]], "#2d6a5a", 2.4); stroke(c, [[sx, h - 11], [sx, h - 19]], "#3a9a86", 5);
    head(c, sx, h - 23.5, k + 1); box(c, sx - 3.4, h - 24.6, 6.8, 3.2, "#9ad"); box(c, sx - 3.6, h - 27.8, 7.2, 2.4, "#2d8a74"); // Maske und Haube
    stroke(c, [[sx - 1, h - 18], [sx - 7, h - 16], [sx - 11 + cut * 1.2, h - 14.5 + cut * .8]], skin, 1.6);
    box(c, sx - 12.5 + cut * 1.2, h - 15.5 + cut * .8, 2.6, .8, "#dfe3e8");
    if ((t * 1.3 | 0) % 4 === 0) dot(c, 18 + cut, h - 15, .8, "#b3122a");
    const bx = w - 11 + (t * 9 % 10); c.strokeStyle = "#35d46a"; c.lineWidth = .7; c.beginPath(); c.moveTo(w - 12, h - 20.5); c.lineTo(bx, h - 20.5); c.lineTo(bx + 1, h - 23); c.lineTo(bx + 2, h - 18.5); c.stroke();
  } else if (r.type === "blood") {
    const fill = (t * .12) % 1;
    stroke(c, [[7, h - 5], [11, h - 9], [7, h - 9]], "#2d3550", 2.3); stroke(c, [[6, h - 10], [8, h - 17]], "#7aa8d8", 4.5); head(c, 8.5, h - 21, k);
    stroke(c, [[8, h - 15], [14, h - 13.5], [20, h - 13.5]], skin, 1.6);
    const nx = 28;
    stroke(c, [[nx - 2, h - 5], [nx, h - 11], [nx + 2, h - 5]], "#e8eef2", 2.4); stroke(c, [[nx, h - 11], [nx, h - 19]], "#f4f6f8", 5);
    head(c, nx, h - 23.5, k + 2); box(c, nx - 3, h - 27.6, 6, 2, "#f4f6f8");
    stroke(c, [[nx, h - 17], [nx - 5, h - 15], [nx - 8, h - 13.8]], skin, 1.6);
    box(c, 18.5, h - 14.4, 6.5, 1.3, "#dfe3e8");                                 // Spritze
    box(c, 14.5, h - 14.2, 4.5, 1.4, "#b3122a"); box(c, w - 14, h - 11.4, 3, 2.2, "#dde"); box(c, w - 14, h - 9.6 - fill * 2, 3, fill * 2 + .4, "#b3122a"); // Blutröhrchen füllt sich
    c.strokeStyle = "#b3122a"; c.lineWidth = .6; c.beginPath(); c.moveTo(14.5, h - 13.4); c.quadraticCurveTo(w - 6, h - 4, w - 5, 11); c.stroke();
  } else if (r.type === "ward") {
    const b = Math.sin(t * 1.4), drip = (t * .9) % 1;
    head(c, 9.5, h - 17, k); box(c, 6.6, h - 20.3, 6, 1.6, "#fff"); stroke(c, [[9, h - 17], [11, h - 17]], "#222", .6); // Verband
    c.fillStyle = "#f0f6f8"; c.beginPath(); c.ellipse(22, h - 12.3, 12, 3.2 + b * .5, 0, Math.PI, 0); c.fill(); box(c, 11, h - 12.6, 23, 2, "#9ec4dc");
    stroke(c, [[w - 8, 12], [w - 8, 12 + drip * 6]], "#d8c04a", .5); dot(c, w - 8, 12 + drip * 6, .6, "#d8c04a");
    const f = Math.sin(t * .6); if (f > .85) stroke(c, [[16, h - 13], [20, h - 19 + Math.sin(t * 14) * 1.5]], skin, 1.5); // winkt schwach
    const bx = w - 17 + (t * 8 % 7); c.strokeStyle = "#35d46a"; c.lineWidth = .6; c.beginPath(); c.moveTo(w - 18, h - 25); c.lineTo(bx, h - 25); c.lineTo(bx + .8, h - 27); c.lineTo(bx + 1.6, h - 23.5); c.stroke();
  } else if (r.type === "waiting") {
    for (let i = 0; i < r.n; i++) {
      const px = 7.5 + i * 11, nod = Math.sin(t * .8 + i * 2), cough = i === 1 && ((t * .35) % 1) > .85;
      stroke(c, [[px - 1, h - 6], [px + 3, h - 10], [px - 1, h - 10]], "#2d3550", 2.2); stroke(c, [[px - 1, h - 10], [px - 1.5, h - 17]], shirt(i), 4.2); head(c, px - 1 + (cough ? 1 : 0), h - 21 + nod * .5 + (cough ? 1.5 : 0), k + i);
      if (i === 0) { box(c, px + 1.5, h - 16.5, 5, 3.4, "#fff"); box(c, px + 3.8, h - 16.5, .5, 3.4, "#aab"); stroke(c, [[px - 1, h - 15], [px + 2, h - 14]], skin, 1.4); }
      if (i === 2) { stroke(c, [[px - 1, h - 15], [px + 1, h - 14], [px + 2.5, h - 18 + nod]], skin, 1.4); dot(c, px + 2.7, h - 18.5 + nod, 1, "#ccd"); }
      if (cough) { c.fillStyle = "#fff"; c.font = "bold 5px monospace"; c.fillText("*hust*", px - 5, h - 28); }
    }
  } else if (r.type === "revive") {
    const pump = Math.abs(Math.sin(t * 7)), cycle = (t * .3) % 1, shock = cycle > .86;
    c.fillStyle = shock ? "#f6f2e0" : "#e8f0f4"; c.beginPath(); c.ellipse(15 + (shock ? .6 : 0), h - 15 - (shock ? 1.6 : 0), 11, 3, 0, Math.PI, 0); c.fill(); box(c, 4, h - 15, 22, 2, "#e8f0f4");
    head(c, 7, h - 15.5 - (shock ? 1.6 : 0), k + 3);
    const dx = 26;
    stroke(c, [[dx - 2, h - 5], [dx, h - 11], [dx + 2, h - 5]], "#2d6a5a", 2.4); stroke(c, [[dx, h - 11], [dx - 1 - pump * .4, h - 19 + pump * 1.2]], "#3a9a86", 5);
    head(c, dx - 1 - pump * .4, h - 23.5 + pump * 1.2, k + 4); box(c, dx - 4.3 - pump * .4, h - 27.2 + pump * 1.2, 6.6, 2.2, "#2d8a74");
    stroke(c, [[dx - 1, h - 17.5 + pump], [dx - 9, h - 17 + pump * 2.5], [dx - 11, h - 15.5 + pump * 3]], skin, 1.7);
    if (shock) { c.fillStyle = "#ffe45c"; c.font = "bold 8px monospace"; c.textAlign = "center"; c.fillText("ZACK!", w / 2, 9); poly2(c, [[14.5, h - 27], [10, h - 22.6], [12.6, h - 22.6], [11.4, h - 18.6], [16, h - 23.4], [13.4, h - 23.4]], "#ffe45c"); c.globalAlpha = .25; box(c, 0, 0, w, h, "#fff"); c.globalAlpha = 1; }
    c.strokeStyle = shock ? "#ffe45c" : "#d33"; c.lineWidth = .7; c.beginPath(); c.moveTo(w - 12, 7.5); c.lineTo(w - 2, 7.5); c.stroke();  // Monitor: Nulllinie
  }
  else if (r.type === "fashion") {
    const sway = Math.sin(t * .7), bag = Math.sin(t * 1.6) * .6;
    stroke(c, [[12, h - 5], [13, h - 11], [15, h - 5]], "#2d3550", 2.3); stroke(c, [[13, h - 11], [13 + sway * .4, h - 18]], shirt(0), 4.5); head(c, 13 + sway * .6 + 1, h - 22, k);
    stroke(c, [[13, h - 16], [17, h - 17 + bag], [20.5, h - 20 - Math.max(0, sway) * 2]], skin, 1.5);
    box(c, 10, h - 13 + bag, 4, 5, "#c0392b"); stroke(c, [[11, h - 13 + bag], [12, h - 15], [13, h - 13 + bag]], "#8a1a1a", .6);
    const px = 27 + Math.sin(t * .5) * 3.5, d = Math.cos(t * .5) > 0 ? 1 : -1;
    stroke(c, [[px - 2, h - 5], [px, h - 11], [px + 2, h - 5]], "#2d3550", 2.3 + Math.sin(t * 6) * .0); stroke(c, [[px, h - 11], [px, h - 18]], shirt(2), 4.5); head(c, px + d * .8, h - 22, k + 2);
    if (Math.sin(t * .5) > .9) { c.fillStyle = "#333"; c.font = "bold 5px monospace"; c.fillText("hm?", px - 4, h - 28); }
  } else if (r.type === "escalator") {
    const span = w - 6;
    for (let i = 0; i < 2; i++) {
      const f = (t * .12 + i * .5) % 1, px = 3 + f * span + 1, py = h - 4 - f * (h - 13);
      stroke(c, [[px - 1.5, py], [px, py - 5], [px + 1.5, py]], "#2d3550", 2.1); stroke(c, [[px, py - 5], [px, py - 12]], shirt(i), 4.4); head(c, px, py - 16, k + i);
      stroke(c, [[px, py - 10], [px + 3, py - 8.5]], skin, 1.3);
      if (i === 0) box(c, px + 2, py - 8, 3, 4, "#2c6fb0");
    }
  } else if (r.type === "perfume") {
    const f = ((t * .6) % 1), puff = f < .6;
    const sx = 8, tx = 30;
    stroke(c, [[sx - 2, h - 5], [sx, h - 11], [sx + 2, h - 5]], "#2d3550", 2.3); stroke(c, [[sx, h - 11], [sx, h - 18]], shirt(1), 4.5); head(c, sx - .5 + (puff ? -1 : 0), h - 22, k + 1);
    stroke(c, [[sx, h - 16], [sx + 4, h - 17], [sx + 8, h - 19]], skin, 1.4);
    box(c, sx + 8, h - 21, 3, 4, "#e85a9a");
    const nx = tx; stroke(c, [[nx - 2, h - 5], [nx, h - 11], [nx + 2, h - 5]], "#222", 2.3); stroke(c, [[nx, h - 11], [nx, h - 18]], "#f0f0f0", 4.5); head(c, nx + 1, h - 22, k + 3); box(c, nx - 3, h - 27.4, 6, 1.6, "#222");
    stroke(c, [[nx, h - 16], [nx - 7, h - 18], [nx - 12 + Math.sin(t * 10) * 1.5, h - 20]], skin, 1.4); box(c, nx - 14.5, h - 22, 2.4, 3.4, "#6ab8ff");
    if (puff) for (let i = 0; i < 4; i++) { const g = (f * 1.6 + i * .25) % 1; c.globalAlpha = (1 - g) * .6; dot(c, nx - 15 - g * 12, h - 21 + Math.sin(i * 3) * 2, 1.5 + g * 3, "#6ab8ff"); }
    c.globalAlpha = 1;
    if (puff) { c.fillStyle = "#333"; c.font = "bold 5px monospace"; c.fillText("*pfft*", nx - 18, h - 29); }
  } else if (r.type === "food") {
    const chop = Math.max(0, Math.sin(t * 8)), claw = Math.sin(t * 3);
    const cx0 = 11; stroke(c, [[cx0 - 2, h - 5], [cx0, h - 11], [cx0 + 2, h - 5]], "#2d3550", 2.3); stroke(c, [[cx0, h - 11], [cx0, h - 18]], shirt(0), 4.5); head(c, cx0 + 1, h - 22, k);
    stroke(c, [[cx0, h - 16], [cx0 + 5, h - 17], [cx0 + 10, h - 19 + Math.sin(t * 1.1)]], skin, 1.4);
    const bx = 24; stroke(c, [[bx - 2, h - 5], [bx, h - 11], [bx + 2, h - 5]], "#fff", 2.3); stroke(c, [[bx, h - 11], [bx, h - 18]], "#fafafa", 5); head(c, bx - 1, h - 22, k + 2); box(c, bx - 3.4, h - 28.6, 6.8, 3.6, "#fff");
    stroke(c, [[bx, h - 16], [bx - 4, h - 15 - chop * 4], [bx - 8, h - 14 - chop * 2]], skin, 1.5); stroke(c, [[bx - 8, h - 14 - chop * 2], [bx - 10, h - 11]], "#dde", 1);
    box(c, w - 12, h - 14 + Math.sin(t * 2) * 1.2, 5, 2, "#d33"); stroke(c, [[w - 8, h - 14 + claw], [w - 5, h - 16 + claw]], "#d33", 1);
  } else if (r.type === "sale") {
    const tug = Math.sin(t * 9), mid = w / 2 + 2;
    for (const [i, side] of [[0, -1], [1, 1]]) {
      const px = mid + side * (9 + tug * side * 1.2);
      stroke(c, [[px - 2, h - 5], [px, h - 11], [px + 2, h - 5]], "#2d3550", 2.3); stroke(c, [[px, h - 11], [px - side * 1.5, h - 18]], shirt(i + 1), 4.5); head(c, px - side * 2, h - 22, k + i);
      stroke(c, [[px - side * 1, h - 16], [px + side * -3, h - 17.5], [mid, h - 18]], skin, 1.5);
    }
    box(c, mid - 3, h - 20, 6, 5, "#e8b23a"); box(c, mid - 3, h - 20, 6, 1.2, "#c98a1a");
    if (((t * .8) % 1) > .75) { c.fillStyle = "#c0392b"; c.font = "bold 5px monospace"; c.fillText("MEINS!", mid - 9, h - 28); }
  } else if (r.type === "fitting") {
    const outfit = [["#e05a4a", "#2c6fb0"], ["#3d8a55", "#e8b23a"], ["#8a5ac8", "#eee"]][(t * .5 | 0) % 3], turn = Math.sin(t * 2.2);
    head(c, 11, h - 24, k + 1); stroke(c, [[11, h - 21], [11, h - 12]], outfit[0], 5.5 + turn * .6);
    stroke(c, [[10, h - 9], [10, h - 4]], skin, 1.4); stroke(c, [[12.5, h - 9], [12.5, h - 4]], skin, 1.4); box(c, 8.5, h - 12, 5, 3, outfit[1]);
    box(c, 14, h - 10 + Math.max(0, turn) * 0, 3, 2, "#ffffff"); // Schuhkarton
  }
  else if (r.type === "fire") {
    const fl = Math.sin(t * 11), fl2 = Math.sin(t * 17 + 1);
    c.globalAlpha = .9; dot(c, 8, h - 8, 3 + fl * .5, "#ff8c1a"); dot(c, 11.5, h - 8.5, 3.6 + fl2 * .6, "#ffcf4a"); dot(c, 15, h - 8, 2.8 - fl * .4, "#ff6a1a"); dot(c, 11.5, h - 11 - fl2, 1.6, "#ffe9a0"); c.globalAlpha = 1;
    c.fillStyle = "#ff8c1a18"; c.beginPath(); c.arc(11.5, h - 9, 16, 0, 7); c.fill();
    const px = w - 11; stroke(c, [[px - 1, h - 5], [px + 3, h - 8], [px - 2, h - 8]], "#2d3550", 2.2); stroke(c, [[px, h - 9], [px + 1, h - 16]], shirt(0), 4.5); head(c, px, h - 20, k);
    box(c, px - 4, h - 16, 8, 6, "#c0392b66"); // Decke
    stroke(c, [[px, h - 14], [px - 4, h - 12.5], [px - 6, h - 12]], skin, 1.5); box(c, px - 8.5, h - 14, 3, 3.2, "#e8e8e8");
    const s = (t * .5) % 1; c.globalAlpha = 1 - s; stroke(c, [[px - 7, h - 15 - s * 5], [px - 6, h - 18 - s * 5]], "#fff", .7); c.globalAlpha = 1; // Dampf der Tasse
  } else if (r.type === "tree") {
    const blink = (t * 3 | 0) % 3, mum = Math.sin(t * 1.5);
    [[-5, 12], [4, 15], [-2, 20], [3, 25], [-3, 27]].forEach(([dx, dy], i) => dot(c, w / 2 + dx, h - dy, 1.1, ["#ff4a4a", "#4aa8ff", "#ffe24a"][(i + blink) % 3]));
    const mx = 8; stroke(c, [[mx - 1, h - 5], [mx, h - 11], [mx + 2, h - 5]], "#2d3550", 2.2); stroke(c, [[mx, h - 11], [mx + 1, h - 18]], shirt(1), 4.5); head(c, mx + 1, h - 22, k + 1);
    stroke(c, [[mx + 1, h - 16], [mx + 6, h - 19 - Math.max(0, mum) * 3], [mx + 11, h - 21 - Math.max(0, mum) * 3]], skin, 1.5); dot(c, mx + 12, h - 21 - Math.max(0, mum) * 3, 1.1, "#e8c23a");
    const kx = w - 10; stroke(c, [[kx - 1, h - 5], [kx, h - 8], [kx + 1, h - 5]], "#2d3550", 1.8); stroke(c, [[kx, h - 8], [kx, h - 12]], shirt(3), 3.6); head(c, kx, h - 15, k + 3);
    stroke(c, [[kx, h - 11], [kx - 3, h - 9.5], [kx - 4.5, h - 8]], skin, 1.2); if (mum > .7) { c.fillStyle = "#c0392b"; c.font = "bold 5px monospace"; c.fillText("Oh!", kx - 6, h - 20); }
  }
  else if (r.type === "knight") {
    const clash = Math.sin(t * 4);
    for (const [px, d, col] of [[w / 2 - 10, 1, "#c9d0da"], [w / 2 + 10, -1, "#8a94a8"]]) {
      stroke(c, [[px - 3, h - 5], [px, h - 11], [px + 3, h - 5]], col, 2.4); stroke(c, [[px, h - 11], [px, h - 18]], col, 5); dot(c, px, h - 22, 3.6, col); box(c, px - 2.6, h - 22.6, 5.2, 1.1, "#222"); stroke(c, [[px, h - 25.5], [px - d * 3, h - 29]], "#d33", 1.5);
      stroke(c, [[px, h - 16], [px + d * 4, h - 17], [px + d * (10 + clash), h - 21 - clash * 2]], "#eef0f4", 1.1);
    }
    if (clash > .9) { c.fillStyle = "#ffe45c"; c.font = "bold 7px monospace"; c.textAlign = "center"; c.fillText("✦", w / 2, h - 23); }
  } else if (r.type === "tourist") {
    for (let i = 0; i < r.n; i++) {
      const px = 10 + i * 17 + Math.sin(t * .6 + i * 3) * 2;
      stroke(c, [[px - 2, h - 5], [px, h - 11], [px + 2, h - 5]], "#2d3550", 2.2); stroke(c, [[px, h - 11], [px, h - 18]], shirt(i + 2), 4.5); head(c, px, h - 22, k + i); box(c, px - 3.6, h - 26, 7.2, 1.6, "#e8e2c8");
      stroke(c, [[px, h - 16], [px + 4, h - 19], [px + 5, h - 21]], skin, 1.3); box(c, px + 3.5, h - 23, 4, 2.8, "#222");
      if (((t * .5 + i * .5) % 1) > .9) dot(c, px + 6, h - 22, 4, "#ffffffcc"); // Blitz
    }
  } else if (r.type === "banquet") {
    for (let i = 0; i < r.n; i++) {
      const px = 9 + i * 19, d = i ? -1 : 1, lift = Math.max(0, Math.sin(t * 2.5 + i * 2));
      stroke(c, [[px, h - 12], [px, h - 19]], shirt(i), 4.5); head(c, px, h - 23, k + i);
      stroke(c, [[px, h - 17], [px + d * 4, h - 16], [px + d * 6, h - 16 - lift * 8]], skin, 1.5); box(c, px + d * 5, h - 19 - lift * 8, 3, 3.5, "#c9a227");
    }
  } else if (r.type === "astro") {
    const bx = w / 2 - 3 + Math.sin(t * .7) * 5, by = h - 20 + Math.sin(t * 1.1) * 4;
    c.save(); c.translate(bx, by); c.rotate(Math.sin(t * .5) * .5);
    stroke(c, [[0, 3], [-3, 9]], "#eef0f4", 2.6); stroke(c, [[0, 3], [4, 8]], "#eef0f4", 2.6); stroke(c, [[0, -4], [0, 3]], "#eef0f4", 6); stroke(c, [[-6, 0], [0, -3], [7, -5]], "#eef0f4", 2);
    head(c, 0, -8, k); c.strokeStyle = "#bfe6ff"; c.lineWidth = .8; c.beginPath(); c.arc(0, -8, 5.2, 0, 7); c.stroke(); c.restore();
    c.save(); c.translate(w - 8 + Math.sin(t) * 3, 8 + Math.cos(t * 1.3) * 2); c.rotate(t); c.strokeStyle = "#ffe135"; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 0, 3, .5, 2.9); c.stroke(); c.restore();
  } else if (r.type === "greenhouse") {
    const px = w / 2 + Math.sin(t * .5) * 9, pour = Math.sin(t * 2) > 0;
    stroke(c, [[px - 2, h - 9], [px, h - 14], [px + 2, h - 9]], "#2d3550", 2); stroke(c, [[px, h - 14], [px, h - 21]], "#e8eef2", 4.5); head(c, px, h - 25, k);
    stroke(c, [[px, h - 19], [px + 6, h - 18]], skin, 1.4); box(c, px + 5, h - 20, 4, 3.5, "#8a94a8");
    if (pour) for (let i = 0; i < 3; i++) dot(c, px + 10 + i, h - 17 + ((t * 8 + i * 3) % 5), .7, "#6ab8ff");
  }
  c.restore();
}
// Backsteine für die durchscheinende Außenmauer
const bricks = (() => {
  const t = document.createElement("canvas"); t.width = 32; t.height = 20;
  const c = t.getContext("2d");
  c.fillStyle = "#f4e6d6";
  c.fillRect(0, 0, 32, 1.5); c.fillRect(0, 10, 32, 1.5); c.fillRect(0, 0, 1.5, 10); c.fillRect(16, 10, 1.5, 10);
  return t;
})();
// Die Mauer liegt halbdurchsichtig vor den Zimmern, nur die Fenster sind ganz klar
function drawWalls(c) {
  const pattern = c.createPattern(bricks, "repeat");
  pattern.setTransform(new DOMMatrix().scale(1 / RES));
  for (const b of buildings) {
    const rooms = windows.filter(r => r.x >= b.x && r.x < b.x + b.w);
    if (b.alien) continue; // das Hüttenwerk ist offen
    if (b.modular) { // Stationsmodule: keine Mauer, nur runde Fensterrahmen
      for (const r of rooms) {
        c.beginPath(); c.roundRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, r.h / 2);
        c.strokeStyle = "#5a6276"; c.lineWidth = 4; c.stroke(); c.strokeStyle = "#eef2f8"; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = "#ffffff55"; c.lineWidth = 2; c.beginPath(); c.arc(r.x - r.w / 2 + r.h / 2, r.y, r.h * .34, 3.4, 4.4); c.stroke();
      }
      continue;
    }
    if (b.castle) { // Die Mauern sind schon gemalt, nur die Fensterbögen kommen davor
      for (const r of rooms) {
        if (r.court) continue;
        c.beginPath(); c.roundRect(r.x - r.w / 2, r.y - r.h / 2, r.w, r.h, r.arch);
        c.strokeStyle = "#8f887a"; c.lineWidth = 4.5; c.stroke(); c.strokeStyle = "#f6f3ea"; c.lineWidth = 2; c.stroke();
        c.fillStyle = "#c9c4b6"; c.fillRect(r.x - r.w / 2 - 4, r.y + r.h / 2, r.w + 8, 4);
      }
      continue;
    }
    if (rooms[0]?.big) { drawArches(c, b, rooms, pattern); continue; }
    const wall = new Path2D();
    wall.rect(b.x, b.y + 4, b.w - 2, H - b.y - 4);
    for (const r of rooms) wall.rect(r.x - r.w * .31, r.y - r.h * .34, r.w * .62, r.h * .66);
    c.save();
    c.globalAlpha = .42; c.fillStyle = b.color; c.fill(wall, "evenodd");
    c.globalAlpha = .3; c.fillStyle = pattern; c.fill(wall, "evenodd");
    c.restore();
    for (const r of rooms) {
      const wx = r.x - r.w * .31, wy = r.y - r.h * .34, ww = r.w * .62, wh = r.h * .66;
      c.strokeStyle = "#e9dfcd"; c.lineWidth = 1.6; c.strokeRect(wx, wy, ww, wh);
      c.lineWidth = .7; c.globalAlpha = .55; c.beginPath(); c.moveTo(r.x, wy); c.lineTo(r.x, wy + wh); c.stroke();
      c.beginPath(); c.moveTo(wx + ww * .08, wy + wh * .55); c.lineTo(wx + ww * .3, wy + wh * .08); c.stroke(); c.globalAlpha = 1; // Glanz
      c.fillStyle = "#cfc4b4"; c.fillRect(wx - 2, wy + wh, ww + 4, 2.2);
    }
  }
}
// Drei Flächen in Anzeigefeinheit: outline = die Stadt, life = Bewohner (bewegt), front = Mauern und Glanz davor.
// outline und front ändern sich nur bei Schäden und dann nur im getroffenen Ausschnitt.
const likeLife = () => { const c = document.createElement("canvas"); c.width = life.width; c.height = life.height; return c; };
const outline = likeLife(), front = likeLife();
let cutRooms = new Set(); // Zimmer, bei denen ein Stück fehlt: Nur dort müssen die Bewohner zugeschnitten werden
const ROOM_RIM = 8; // so weit ragen Bewohner höchstens aus dem Zimmer
function drawFront() {
  const o = outline.getContext("2d"), c = front.getContext("2d"), area = dirtyArea();
  for (const q of [o, c]) { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.beginPath(); q.rect(...area); q.clip(); q.clearRect(...area); }
  o.setTransform(VIEW, 0, 0, VIEW, 0, 0); o.drawImage(city, 0, 0, CW, H);
  buildSheen(area);
  c.setTransform(VIEW, 0, 0, VIEW, 0, 0); drawWalls(c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(sheen, 0, 0);
  c.globalCompositeOperation = "destination-in"; c.drawImage(outline, 0, 0);
  for (const q of [o, c]) q.restore();
  cutRooms = new Set(windows.filter(r => {
    const x0 = Math.max(0, r.x - r.w / 2 | 0), x1 = Math.min(CW, r.x + r.w / 2), y0 = Math.max(0, r.y - r.h / 2 | 0), y1 = Math.min(H, r.y + r.h / 2);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) if (mask[j * CW + i] < 250) return true;
    return false;
  }));
}
function drawLife() {
  const c = life.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, life.width, life.height);
  c.setTransform(VIEW, 0, 0, VIEW, 0, 0);
  const seen = windows.filter(r => r.n > 0 && r.x - r.w / 2 < W + 20), cut = seen.filter(r => cutRooms.has(r));
  for (const r of seen) drawResidents(c, r);
  if (!cut.length) return;
  c.save(); c.beginPath(); // ein gemeinsamer Ausschnitt, damit sich nichts doppelt abzieht
  for (const r of cut) c.rect(r.x - r.w / 2 - ROOM_RIM, r.y - r.h / 2 - ROOM_RIM, r.w + 2 * ROOM_RIM, r.h + 2 * ROOM_RIM);
  c.clip(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-in"; c.drawImage(outline, 0, 0);
  c.restore();
}
