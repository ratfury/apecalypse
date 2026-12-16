"use strict";
/* ---------- Kernschmelze: Das Kraftwerk hinter der Stadt fliegt in die Luft ---------- */
// Alles hängt nur an fate.t und fate.x, so sieht es online auf beiden Seiten gleich aus.
// vor 0: Kraftwerk mit Warnlicht; bei 0 die Explosion; danach brennende Ruine mit Rauchpilz
const PLANT_Y = 262; // Dachkante des Reaktorblocks
const FOOT = H + 110;
// Platz am Horizont, an dem die Häuser davor am niedrigsten sind, und wie weit das Kraftwerk höher rücken muss, damit man den Reaktor sieht
function plantSpot() {
  const roof = px => Math.min(...[-44, -22, 0, 22, 44].map(d => roofAt(px + d))), at = [215, 250, 285, 675, 710, 745].reduce((a, b) => roof(b) > roof(a) ? b : a);
  return { x: at, lift: clamp(PLANT_Y + 52 - roof(at), 0, 100) };
}
function coolingTower(px, s, night, t, broken) {
  const top = 250 - 40 * s, crack = broken ? seg(t, .25, .7) : 0;
  for (let i = 0; i < 9; i++) { const f = (time * .09 + i / 9) % 1, q = (16 + f * 44) * s; circle(px + Math.sin(i * 2 + f * 5) * 12 + f * (40 + wind * .5), top - f * 130, q, `rgba(${t > 0 ? night ? "120,220,90" : "205,255,170" : night ? "150,160,190" : "255,255,255"},${.5 * (1 - f)})`); }
  x.save();
  if (crack) { // der Rand bricht zackig weg
    x.beginPath(); x.moveTo(px - 60, FOOT); x.lineTo(px - 60, top + 62 * crack);
    for (const [a, b] of [[-30, 70], [-18, 46], [-8, 74], [4, 52], [14, 30], [24, 38], [34, 4], [60, 0]]) x.lineTo(px + a * s, top + b * crack * s);
    x.lineTo(px + 60, FOOT); x.clip();
  }
  const tower = () => { x.moveTo(px - 46 * s, FOOT); x.bezierCurveTo(px - 26 * s, 380, px - 24 * s, 300, px - 32 * s, top); x.lineTo(px + 32 * s, top); x.bezierCurveTo(px + 24 * s, 300, px + 26 * s, 380, px + 46 * s, FOOT); };
  path(grad(px - 40 * s, 0, px + 40 * s, 0, night ? ["#8a94a8", "#59627a", "#2c3348"] : ["#f0eee8", "#bfc2c8", "#7f8696"]), tower);
  x.save(); x.beginPath(); tower(); x.clip(); rect(px - 50, top + 14, 100, 9, "#d6404c"); rect(px - 50, top + 34, 100, 9, "#d6404c"); x.restore();
  if (!crack) { x.fillStyle = night ? "#39415a" : "#8d93a0"; x.beginPath(); x.ellipse(px, top, 32 * s, 5, 0, 0, 7); x.fill(); }
  x.restore();
}
function reactorBlock(px, side, night, t) {
  const c = night ? ["#7c8598", "#4d566c", "#2a3146"] : ["#dcdad2", "#b0b2b6", "#7c8290"], gone = t > 0, blink = t < 0 && Math.sin(t * 14) > 0;
  // rot-weißer Schornstein, knickt nach der Explosion um
  const fall = seg(t, .15, 1.5), sx = px - side * 30;
  x.save(); x.translate(sx, PLANT_Y + 8); x.rotate(-side * fall * fall * 1.75);
  if (fall < 1) { for (let i = 0; i < 7; i++) rect(-6, -126 + i * 18, 12, 18.5, i % 2 ? night ? "#9aa0b4" : "#f4f2ec" : night ? "#8a2c3c" : "#d6404c"); rect(2, -126, 4, 126, "#00000030"); rect(-9, -84, 18, 3, c[2]); rect(-9, -40, 18, 3, c[2]); if (blink) circle(0, -130, 4, "#ff3a3a"); }
  x.restore();
  // Maschinenhaus und Reaktorblock
  rect(px - side * 62 - 44, PLANT_Y + 46, 88, H, grad(0, PLANT_Y + 46, 0, 420, [c[1], c[2]]));
  for (let i = 0; i < 7; i++) rect(px - side * 62 - 38 + i * 12, PLANT_Y + 56, 7, 12, night && !gone ? "#ffe08a" : "#2a3040");
  const hall = [[-46, 0], [46, 0]], ruin = [[-46, 22], [-38, 8], [-31, 26], [-22, 34], [-12, 48], [4, 52], [16, 40], [24, 30], [31, 36], [38, 12], [46, 18]];
  if (gone) { const g = x.createRadialGradient(px, PLANT_Y + 34, 2, px, PLANT_Y + 34, 62), f = .85 + .15 * Math.sin(time * 19); g.addColorStop(0, "#fff0a0"); g.addColorStop(.35, "#ff8a2a"); g.addColorStop(1, "#ff3c0000"); x.save(); x.globalAlpha *= f; circle(px, PLANT_Y + 34, 62, g); x.restore(); }
  path(grad(px - 46, 0, px + 46, 0, c), () => { x.moveTo(px - 46, FOOT); for (const [a, b] of gone ? ruin : hall) x.lineTo(px + a, PLANT_Y + b); x.lineTo(px + 46, FOOT); });
  rect(px - 46, PLANT_Y + 62, 92, 4, "#00000028"); rect(px - 46, PLANT_Y + 92, 92, 4, "#00000028");
  if (gone) return;
  rect(px - 49, PLANT_Y - 5, 98, 7, c[2]);
  path(c[1], () => { x.moveTo(px - 25, PLANT_Y - 4); x.quadraticCurveTo(px, PLANT_Y - 30, px + 25, PLANT_Y - 4); }); // Kuppel über dem Reaktor
  trefoil(px, PLANT_Y + 34, 13);
  if (t > -2) { const k = seg(t, -2, 0), g = x.createRadialGradient(px, PLANT_Y, 2, px, PLANT_Y, 70); g.addColorStop(0, "#d8ff6a"); g.addColorStop(1, "#6aff3a00"); x.save(); x.globalAlpha *= k * (.7 + .3 * Math.sin(t * 22)); circle(px, PLANT_Y, 70, g); x.restore(); } // es glüht immer stärker
}
function drawBlast(px, t, seed, night) {
  const drift = t * (3 + wind * .06), cap = seg(t, .2, 3.2), capY = PLANT_Y - 20 - 150 * cap, hot = 1 - seg(t, 1.2, 5);
  const tint = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * hot)).join();
  const smoke = night ? [[58, 66, 62], [84, 98, 76]] : [[86, 88, 80], [132, 142, 108]];
  // Rauchsäule und Pilzkopf, anfangs von innen glühend
  for (let i = 0; i < 22; i++) { const u = (i / 22 + t * .16) % 1, y = PLANT_Y + 26 + (capY - PLANT_Y - 26) * u; if (u > cap * 1.4) continue; circle(px + drift * u + Math.sin(i * 2.4 + t * 1.5) * 8, y, 13 + u * 9 + hash(i + seed) * 7, `rgba(${tint(smoke[i % 2], i % 2 ? [255, 138, 42] : [196, 60, 24])},.82)`); }
  if (t > .2) for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 17; i++) {
    const a = i / 17 * Math.PI * 2 + t * .25, r = (20 + 48 * cap) * (layer ? .62 : 1);
    circle(px + drift + Math.cos(a) * r * 1.25, capY + Math.sin(a) * r * .46 - layer * 12 * cap, (15 + hash(i + seed) * 12) * (.5 + .7 * cap), `rgba(${tint(smoke[layer], layer ? [255, 196, 84] : [214, 78, 28])},.9)`);
  }
  // Feuerball
  for (let i = 0; i < 34; i++) {
    const u = (t - hash(i + seed) * .45) / (.9 + hash(i + 70) * .9); if (u <= 0 || u >= 1) continue;
    const a = hash(i + 20) * 6.28, d = (18 + hash(i + 40) * 66) * Math.sqrt(u);
    x.save(); x.globalAlpha *= 1 - u * u; circle(px + Math.cos(a) * d, PLANT_Y + 14 + Math.sin(a) * d * .75 - u * 62, (9 + hash(i + 55) * 18) * (.5 + u), u < .25 ? "#fffbe0" : u < .5 ? "#ffd84a" : u < .75 ? "#ff8a2a" : "#b8361c"); x.restore();
  }
  // Druckwelle
  if (t < 1.1) { const u = t / 1.1; x.strokeStyle = `rgba(255,246,208,${.8 * (1 - u)})`; x.lineWidth = 7 * (1 - u) + 1; x.beginPath(); x.ellipse(px, PLANT_Y + 10, 30 + u * 330, 12 + u * 120, 0, 0, 7); x.stroke(); }
  // Trümmer mit Rauchfahne und der Reaktordeckel, der sich überschlägt
  for (let i = 0; i < 20; i++) {
    const vx = (hash(i + seed + 5) - .5) * 300, vy = -90 - hash(i + 11) * 190, at = s => [px + vx * s, PLANT_Y + 10 + vy * s + 75 * s * s];
    if (at(t)[1] > 480) continue;
    for (let k = 1; k < 6; k++) { const s = t - k * .07; if (s > 0) circle(...at(s), 4.5 - k * .6, k < 3 && t < 1.4 ? "#ffb04a90" : "#6a6a6070"); }
    const [a, b] = at(t); x.save(); x.translate(a, b); x.rotate(t * 7 + i); rect(-4, -3, 8 + i % 3 * 2, 6, ["#c9c6bc", "#8a8f9c", "#d6404c", "#5a5f6c"][i % 4]); x.restore();
  }
  const lid = PLANT_Y - 6 - 225 * t + 72 * t * t;
  if (lid < 480) { x.save(); x.translate(px + 26 * t * Math.sign(W / 2 - px), lid); x.rotate(t * 3.4); for (const [dy, c] of [[4, "#4a5062"], [0, "#b9bcc4"]]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, dy, 30, 8, 0, 0, 7); x.fill(); } rect(-8, -5, 16, 5, "#d6404c"); x.restore(); }
  // Flammen in der Ruine
  for (let i = 0; i < 12; i++) { const u = (time * .9 + hash(i + 3)) % 1; x.save(); x.globalAlpha *= 1 - u; circle(px - 28 + hash(i + 33) * 56 + Math.sin(time * 4 + i) * 3, PLANT_Y + 40 - u * 46, 8 * (1 - u * .6), u < .35 ? "#ffe27a" : u < .7 ? "#ff8a2a" : "#c8401c"); x.restore(); }
}
// hinter der Stadt gezeichnet, vor dem Horizont
function drawFateSky() {
  if (fate?.kind !== "reactor") return;
  const t = fate.t, px = fate.x, side = px > W / 2 ? 1 : -1, night = phase === "night", out = 1 - seg(t, 16, 18);
  x.save(); x.globalAlpha = seg(t, 0, 1.5) * out; rect(0, 0, W, H, grad(0, 0, 0, H, ["#5aff3a00", "#7dff4a44", "#b8ff5a77"])); x.restore();
  x.save(); x.translate(0, -fate.lift); x.globalAlpha = seg(t, -WARN, -WARN + .8) * out;
  coolingTower(px + side * 168, .8, night, t, false); coolingTower(px + side * 96, 1, night, t, true);
  reactorBlock(px, side, night, t);
  if (t > 0) drawBlast(px, t, fate.seed, night);
  x.restore();
  if (t > 0 && t < .9) { const g = x.createRadialGradient(px, PLANT_Y, 10, px, PLANT_Y, 520), k = 1 - t / .9; g.addColorStop(0, "#ffffff"); g.addColorStop(.25, "#fff2b0d0"); g.addColorStop(1, "#ffd06000"); x.save(); x.translate(0, -fate.lift); x.globalAlpha = k; circle(px, PLANT_Y, 520, g); x.restore(); }
}
