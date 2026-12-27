"use strict";
/* ---------- Zeichnen ---------- */
const FONT = '"Avenir Next Condensed","Roboto Condensed","Arial Narrow","sans-serif-condensed","Trebuchet MS",system-ui,sans-serif';
const TITLE = `"ApeCalypse","PingFang SC","Microsoft YaHei",${FONT}`; // eigene Plakatschrift (tools/font.mjs), nur Großbuchstaben
document.fonts?.load(`20px ${TITLE}`);
const circle = (px, py, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
const rect = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(px, py, w, h); };
function text(s, px, py, size = 14, c = "#fff", align = "center") {
  x.font = size >= 15 ? `400 ${size}px ${TITLE}` : `700 ${size}px ${FONT}`; x.textAlign = align;
  x.lineWidth = 4; x.strokeStyle = "#000c"; x.strokeText(s, px, py); x.fillStyle = c; x.fillText(s, px, py);
}
function line(pts, c, w) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }

// Kugel mit Lichthof, Verlauf und Glanzfleck
function orb(px, py, r, light, mid, edge, halo) {
  const glow = x.createRadialGradient(px, py, r * .8, px, py, r * 2.4); glow.addColorStop(0, halo + "66"); glow.addColorStop(1, halo + "00");
  circle(px, py, r * 2.4, glow);
  const body = x.createRadialGradient(px - r * .4, py - r * .45, 1, px, py, r); body.addColorStop(0, light); body.addColorStop(.5, mid); body.addColorStop(1, edge);
  circle(px, py, r, body);
  glint(px, py, r - 4, "b0", 3);
}
// Sonne oder Mond: ein pausbäckiges Baby. Es gluckst, wenn es knallt, und heult, wenn man es trifft.
const SUN = { x: W / 2, y: 76, r: 33 };
const CRY = 4; // Sekunden, dann hat es sich beruhigt und trägt nur noch das Pflaster
let cryFrom = null;
function drawSun() {
  if (!sunHurt) cryFrom = null; else cryFrom ??= time;
  const crying = sunHurt && time - cryFrom < CRY;
  const night = phase === "night", px = SUN.x, r = SUN.r, dead = gorillas.some(g => g.dead);
  const laugh = !crying && (sunMood > 0 || dead), sleep = night && !laugh && !crying;
  const py = SUN.y + Math.sin(time * 1.6) * 2;
  const oval = (ex, ey, rx, ry, c, turn = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(ex, ey, rx, ry, turn, 0, 7); x.fill(); };
  const curve = (ax, ay, mx, my, bx, by, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo(mx, my, bx, by); x.stroke(); };
  if (!night) for (let i = 0; i < 16; i++) { // weiche Strahlen, abwechselnd lang und kurz
    const a = i / 16 * 6.283 + time * .12, far = r + (i % 2 ? 11 : 18) + Math.sin(time * 3 + i) * 2;
    x.fillStyle = i % 2 ? "#ffb224" : "#ffd23f";
    x.beginPath(); x.moveTo(px + Math.cos(a - .15) * r * .9, py + Math.sin(a - .15) * r * .9);
    x.quadraticCurveTo(px + Math.cos(a) * far * 1.12, py + Math.sin(a) * far * 1.12, px + Math.cos(a + .15) * r * .9, py + Math.sin(a + .15) * r * .9); x.fill();
  }
  if (night) orb(px, py, r, "#ffffff", "#e6e9f6", "#a4aac8", "#dfe6ff"); else orb(px, py, r, "#fff6c4", "#ffd766", "#f59a22", "#ffd23f");
  oval(px, py + 3, r * .8, r * .76, night ? "#f2e6e8" : "#ffdcae"); // Babygesicht
  const skinLine = night ? "#9a7a86" : "#b5622a";
  // Haarlocke
  curve(px - 3, py - r + 6, px - 8, py - r - 11, px + 5, py - r - 6, skinLine, 3);
  curve(px + 5, py - r - 6, px + 11, py - r - 1, px + 4, py - r + 1, skinLine, 2.4);
  // Pausbacken
  for (const d of [-1, 1]) oval(px + d * r * .5, py + 11, 8, 5.5, night ? "#f0a8b8aa" : "#ff8a7ab0");
  // Augen: folgen der nächsten Banane
  const near = bananas.reduce((a, b) => !a || Math.hypot(b.x - px, b.y - py) < Math.hypot(a.x - px, a.y - py) ? b : a, null);
  const lx = near ? clamp((near.x - px) / 90, -1, 1) * 2.4 : Math.sin(time * .7) * 1.4, ly = near ? clamp((near.y - py) / 90, -1, 1) * 2 : 0;
  const blink = time % 4.2 < .14;
  for (const d of [-1, 1]) {
    const ex = px + d * 11.5, ey = py - 2;
    if (crying) { curve(ex - 6, ey - 3, ex, ey + 1, ex + 6, ey - 3 + d * 0, "#4a2410", 2.4); curve(ex - 5, ey + 1, ex, ey - 2, ex + 5, ey + 1, "#4a2410", 2); }
    else if (sleep || blink) curve(ex - 6, ey, ex, ey + 4.5, ex + 6, ey, "#4a2410", 2.2);
    else if (laugh) curve(ex - 6, ey + 1, ex, ey - 7, ex + 6, ey + 1, "#4a2410", 2.6);
    else {
      oval(ex, ey, 7.4, 8.2, "#fff"); oval(ex + lx, ey + ly + .5, 4.8, 5.4, "#4a2a18"); oval(ex + lx, ey + ly + 1, 2.6, 3, "#100804");
      circle(ex + lx - 1.8, ey + ly - 2, 1.9, "#fff"); circle(ex + lx + 1.6, ey + ly + 2.4, .9, "#fff");
      x.strokeStyle = "#8a4a2a"; x.lineWidth = 1.1; x.beginPath(); x.ellipse(ex, ey, 7.4, 8.2, 0, 3.3, 6.1); x.stroke(); // Lid
    }
    curve(ex - 5, ey - 11 + (crying ? -d * 3 : 0), ex, ey - 13.5, ex + 5, ey - 11 + (crying ? d * 3 : 0), skinLine + "aa", 1.6); // Brauen
  }
  curve(px - 3, py + 7, px, py + 10.5, px + 3, py + 7, skinLine, 1.7); // Stupsnase
  if (crying) { // Plärren mit Tränen
    oval(px, py + 19, 8.5, 7 + Math.sin(time * 16), "#7a1c22"); oval(px, py + 23, 5, 2.6, "#f0707a"); rect(px - 3, py + 12.5, 3, 3, "#fff");
    for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const k = (time * 1.6 + i * .5 + d * .2 + 1) % 1; oval(px + d * (16 + k * 12), py + 4 + k * k * 30, 2.6, 3.8, "#7fd4ff"); }
  } else if (laugh) { // Glucksen mit den ersten beiden Zähnchen
    const open = 8 + Math.abs(Math.sin(time * 14)) * 2.5;
    x.fillStyle = "#7a1c22"; x.beginPath(); x.moveTo(px - 11, py + 13); x.quadraticCurveTo(px, py + 15, px + 11, py + 13); x.quadraticCurveTo(px, py + 13 + open * 2, px - 11, py + 13); x.fill();
    oval(px, py + 13 + open * .72, 5, 2.4, "#f0707a"); rect(px - 4, py + 13.8, 3.4, 3.4, "#fff"); rect(px + .6, py + 13.8, 3.4, 3.4, "#fff");
  } else if (sleep) { // Schnuller und Schnarchen
    oval(px, py + 17, 8, 6, "#6ab8ff"); circle(px, py + 17 + Math.sin(time * 5) * .8, 3.2, "#2a78d0"); circle(px - 2.5, py + 14.5, 1.4, "#fff");
    for (let i = 0; i < 3; i++) { const k = (time * .35 + i / 3) % 1; x.globalAlpha = 1 - k; text("z", px + r + 6 + k * 22, py - 8 - k * 30, 9 + k * 9, "#dfe6ff"); x.globalAlpha = 1; }
  } else {
    curve(px - 7, py + 15, px, py + 22, px + 7, py + 15, "#9a3a2a", 2.2);
    oval(px + 2.5, py + 19.5, 2.6, 2, "#f0707a"); // Zungenspitze
  }
  if (sunHurt) { x.save(); x.translate(px + 14, py - 21); x.rotate(.5); rect(-9, -3.5, 18, 7, "#e8b890"); rect(-3, -3.5, 6, 7, "#d89a70"); x.restore(); } // Pflaster
}
const INK = "#100b16";
// Glanzlicht: heller Bogen oben links auf runden Körperteilen
function glint(px, py, r, a = "99", w = 1.8) { x.strokeStyle = "#ffffff" + a; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); x.arc(px, py, r, 3.5, 4.6); x.stroke(); }
// Wehendes Fell beim Sprung: kurze, weiche Strähnen entlang der Linie (ax,ay)-(bx,by)
function mane(ax, ay, bx, by, wx, wy, len, color, shine, speed) {
  x.lineCap = "round";
  for (let i = 0; i < 18; i++) {
    const t = i / 17, px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
    const l = len * (.8 + (i * 7 % 5) * .08), wave = Math.sin(time * speed - i * .55) * .8;
    x.strokeStyle = i % 4 === 1 ? shine : color; x.lineWidth = i % 4 === 1 ? .9 : 1.8;
    x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + wx * l * .5 - wy * wave, py + wy * l * .5 + wx * wave, px + wx * l, py + wy * l); x.stroke();
  }
}
function drawGorilla(g) {
  if (g.dead || (g.shield && Math.sin(time * 30) < -.3)) return;
  const px = g.x, py = g.y - (g.lift || 0), fur = g.p ? "#8c4a28" : "#40526e", skin = "#b08468", dir = facing(g);
  const bob = Math.sin(time * 3 + g.p * 2), dark = g.p ? "#4c2413" : "#1e2a3c", light = g.p ? "#c47d4c" : "#6f8bab";
  const up = g.throwT > 0;
  // beim Laufen, Springen und Klettern eine eigene Haltung
  const pose = g.jump ? "jump" : "stand";
  if (pose === "stand") drawStanding(); else drawMoving(g, pose, fur, dark, light, skin);
  if (state !== "scene" && CITIES[curCity].space) { // Helm auf Mond und Mars
    const hx = px + (g.jump ? 13 * (Math.sign(g.jump.x1 - g.jump.x0) || 1) : 0);
    x.fillStyle = "#bfe6ff2a"; x.strokeStyle = "#e8f6ffcc"; x.lineWidth = 1.4; x.beginPath(); x.arc(hx, py - 38, 15, 0, 7); x.fill(); x.stroke();
  }
  function drawStanding() {
  const calm = state === "play" || state === "match", foe = calm ? gorillas[1 - g.p] : null;
  // Brusttrommeln: wenn der Gegner liegt, sonst ab und zu aus Übermut
  const beat = calm && !up && (foe?.dead || (time + g.p * 3.7) % 9 < 1.1), thump = Math.sin(time * 22);
  const breath = Math.sin(time * 2.4 + g.p * 2) * .5 + .5;
  const blink = (time + g.p * 1.3) % 3.4 < .13;
  x.fillStyle = "#0004"; x.beginPath(); x.ellipse(px, py, 17, 3, 0, 0, 7); x.fill();
  const arm = pts => { line(pts, INK, 12); line(pts, dark, 10); line(pts, fur, 7); line(pts.map(([a, b]) => [a - 1.6, b - 1.6]), "#ffffff38", 2); circle(...pts.at(-1), 4.6, INK); circle(...pts.at(-1), 3.8, skin); };
  for (const d of [-1, 1]) { const leg = [[px + d * 6, py - 14], [px + d * 11, py - 3]]; line(leg, INK, 12); line(leg, dark, 10); }
  circle(px - 12, py - 2, 3.5, skin); circle(px + 12, py - 2, 3.5, skin);
  if (!beat) arm([[px - dir * 11, py - 28], [px - dir * 21, py - 19 + bob - breath], [px - dir * 17, py - 6 + bob]]);
  x.save(); x.translate(px, py - 9); x.scale(1 + breath * .035, 1 + breath * .045); x.translate(-px, -(py - 9));
  const body = x.createRadialGradient(px - 5, py - 29, 2, px, py - 21, 19); body.addColorStop(0, light); body.addColorStop(1, dark);
  x.fillStyle = body; x.beginPath(); x.moveTo(px - 15, py - 27); x.bezierCurveTo(px - 14, py - 40, px + 14, py - 40, px + 15, py - 27); x.bezierCurveTo(px + 13, py - 13, px + 8, py - 9, px, py - 9); x.bezierCurveTo(px - 8, py - 9, px - 13, py - 13, px - 15, py - 27); x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); glint(px - 2, py - 24, 11, "70", 2.6);
  x.fillStyle = skin; x.beginPath(); x.ellipse(px - 4, py - 25, 5, 4, .2, 0, 7); x.ellipse(px + 4, py - 25, 5, 4, -.2, 0, 7); x.fill(); // Brust
  line([[px, py - 28], [px, py - 14]], "#0004", 1);
  x.restore();
  if (beat) for (const d of [-1, 1]) { const hit = Math.max(0, thump * d) * 6; arm([[px + d * 11, py - 28], [px + d * (22 - hit), py - 17], [px + d * (12 - hit), py - 24]]); }
  else arm([[px + dir * 11, py - 28], [px + dir * 21, py - (up ? 42 : 19) - breath], [px + dir * 18, py - (up ? 52 : 6)]]);
  const hy = py - 38 + bob - breath * 1.2 - (beat ? 2 : 0);
  circle(px - 10, hy, 3, dark); circle(px + 10, hy, 3, dark);
  circle(px, hy - 3, 8.2, INK); circle(px, hy, 11.2, INK); circle(px, hy - 3, 7, fur); circle(px, hy, 10, fur); glint(px, hy - 1, 7.5, "88", 2.4);
  x.fillStyle = skin; x.beginPath(); x.ellipse(px + dir * 2, hy + 3, 7, 5.5, 0, 0, 7); x.fill();
  if (blink) for (const d of [-3, 3]) line([[px + dir * 2 + d - 2, hy - 2], [px + dir * 2 + d + 2, hy - 2]], INK, 1.3);
  else {
    circle(px + dir * 2 - 3, hy - 2, 2.2, "#ffb43a"); circle(px + dir * 2 + 3, hy - 2, 2.2, "#ffb43a");
    circle(px + dir * 3 - 3, hy - 2, 1.2, "#000"); circle(px + dir * 3 + 3, hy - 2, 1.2, "#000");
  }
  line([[px + dir * 2 - 6, hy - 6], [px + dir * 2, hy - 4], [px + dir * 2 + 6, hy - 6]], dark, 2.5); // böse Brauen
  circle(px + dir * 2 - 1.5, hy + 2, .9, "#3a2418"); circle(px + dir * 2 + 1.5, hy + 2, .9, "#3a2418");
  circle(px + dir * 2 - 3.6, hy - 2.7, .6, "#fff"); circle(px + dir * 2 + 2.4, hy - 2.7, .6, "#fff");
  if (beat) { circle(px + dir * 2, hy + 5.5, 3, "#3a1010"); rect(px + dir * 2 - 2, hy + 3, 4, 1.4, "#fff"); } // Gebrüll
  else line([[px + dir * 2 - 3, hy + 5.5], [px + dir * 2 + 3, hy + (up ? 6.5 : 5)]], "#3a2418", 1.2);
  }
  if (g.risen && !FAITH) text("★", px, py - 48 + bob, 11, "#ffe45c");
  else if (g.risen) { x.strokeStyle = "#ffe45c"; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py - 52 + bob, 8, 2.5, 0, 0, 7); x.stroke(); } // Auferstandene tragen Heiligenschein
  if (state === "play") { rect(px - 14, py + 4, 28, 4, "#0008"); rect(px - 14, py + 4, 28 * (1 - Math.min(1, g.cd / g.cdMax)), 4, g.cd ? "#ff8c1a" : "#7dff6b"); rect(px - 14, py + 9, 28 * (1 - g.jumpCd / 2), 2, "#6bd5ff"); if (!g.shieldUsed) circle(px + 19, py + 7, 3, MILD ? "#d9455f" : "#e8b48c"); } // Nachladen, Sprung, Schild bereit
  if (charge?.p === g.p || keyCharges.has(g.p)) {
    const bx = px - dir * 28;
    rect(bx - 4, py - 46, 8, 42, "#000a"); rect(bx - 2, py - 6 - 38 * g.power / 100, 4, 38 * g.power / 100, g.power > 75 ? "#ff4d4d" : "#ffe45c");
  }
  drawGear(g, px, py, dir);
  if (g.hostage > 0 && MILD) {
    const hx = px + dir * 18;
    x.fillStyle = "#d9455f"; x.beginPath(); x.moveTo(hx - 9, py - 36); x.quadraticCurveTo(hx, py - 31, hx + 9, py - 36); x.quadraticCurveTo(hx + 5, py - 22, hx + 9, py - 8); x.quadraticCurveTo(hx, py - 13, hx - 9, py - 8); x.quadraticCurveTo(hx - 5, py - 22, hx - 9, py - 36); x.fill();
    circle(hx, py - 22, 2, "#ffe45c");
  } else if (g.hostage > 0) {
    const hx = px + dir * 17, f = Math.sin(time * 22) * 4;
    circle(hx, py - 34, 5, "#e8b48c"); line([[hx, py - 29], [hx, py - 14]], "#5ad", 7); line([[hx - 3, py - 14], [hx - 4 + f, py - 4]], "#335", 3); line([[hx + 3, py - 14], [hx + 4 - f, py - 4]], "#335", 3);
    line([[hx - 9, py - 32 + f], [hx, py - 26], [hx + 9, py - 32 - f]], "#e8b48c", 2.5);
  }
}
// Seitenansicht im Knöchelgang, Sprung gestreckt, Klettern von hinten
function drawMoving(g, pose, fur, dark, light, skin) {
  const d = g.jump ? Math.sign(g.jump.x1 - g.jump.x0) || 1 : g.face || 1;
  const phase = (g.stride || 0) / 11, up = g.throwT > 0;
  const limb = (a, b, c, color, w) => { line([a, b, c], INK, w + 5); line([a, b, c], dark, w + 3); line([a, b, c], color, w); line([a, b, c].map(([p, q]) => [p - 1.4, q - 1.4]), "#ffffff30", 1.8); circle(c[0], c[1], w / 2 + .8, INK); circle(c[0], c[1], w / 2, skin); };
  // Flugrichtung aus der Sprungbahn: das Fell weht entgegen
  let wx = 0, wy = 0;
  if (g.jump?.t !== undefined) {
    const j = g.jump, slow = Math.sqrt(grav()), { k, peak } = jumpArc(j);
    const vx = Math.abs(j.x1 - j.x0), vy = 2 * (1 - k) * (peak - j.y0) + 2 * k * (j.y1 - peak), v = Math.hypot(vx, vy) || 1;
    wx = -vx / v; wy = -vy / v;
  }
  x.save(); x.translate(g.x, g.y - (g.lift || 0)); x.scale(d, 1); // ab hier schaut er immer nach rechts
  if (wx || wy) for (let i = 0; i < 4; i++) { // Luftzüge
    const off = (time * 3 + i * .27) % 1, sx = wx * (18 + off * 26) - wy * (i - 1.5) * 11, sy = -24 + wy * (18 + off * 26) + wx * (i - 1.5) * 11;
    line([[sx, sy], [sx + wx * 13, sy + wy * 13]], `rgba(255,255,255,${(1 - off) * .7})`, 1.6);
  }
  const torso = (cx0, cy0, rx, ry, tilt) => {
    const grad = x.createRadialGradient(cx0 - 3, cy0 - 5, 2, cx0, cy0, rx + 3); grad.addColorStop(0, light); grad.addColorStop(1, dark);
    x.fillStyle = grad; x.beginPath(); x.ellipse(cx0, cy0, rx, ry, tilt, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 1.5; x.stroke(); glint(cx0, cy0, Math.min(rx, ry) - 3, "70", 2.6);
  };
  const profile = (hx, hy) => {
    circle(hx - 3, hy - 4, 7.7, INK); circle(hx, hy, 10.2, INK); circle(hx - 3, hy - 4, 6.5, fur); circle(hx, hy, 9, fur); glint(hx, hy, 6.5, "88", 2.2); circle(hx - 4, hy - 1, 2.6, dark);
    x.fillStyle = skin; x.beginPath(); x.ellipse(hx + 6, hy + 3, 6, 4.8, .15, 0, 7); x.fill();
    circle(hx + 4, hy - 2, 2.1, "#ffb43a"); circle(hx + 4.8, hy - 2, 1.1, "#000");
    line([[hx, hy - 6], [hx + 8, hy - 3.5]], dark, 2.5); circle(hx + 10.5, hy + 1.5, .9, "#3a2418");
    line([[hx + 4, hy + 5.5], [hx + 10, hy + 5]], "#3a2418", 1.1);
  };
  if (pose === "climb") {
    const s = Math.sin(phase);
    limb([-7, -14], [-14, -9 - s * 4], [-9, -1 - s * 7], fur, 7); limb([7, -14], [14, -9 + s * 4], [9, -1 + s * 7], fur, 7);
    torso(0, -23, 13, 15, 0);
    limb([-9, -30], [-19, -33 - s * 5], [-11, -46 - s * 9], fur, 7); limb([9, -30], [19, -33 + s * 5], [11, -46 + s * 9], fur, 7);
    circle(-9, -40, 3, dark); circle(9, -40, 3, dark); circle(0, -40, 10, fur); circle(0, -43, 7, fur);
  } else {
    const air = pose === "jump", bob = air ? 0 : Math.abs(Math.sin(phase)) * 2.2;
    // Pfote beschreibt eine Ellipse: unten nach hinten, oben nach vorn
    const paw = (base, off, reach) => [base + Math.cos(phase + off) * reach, Math.min(-2, -2 + Math.sin(phase + off) * 7)];
    const leg = (off, color) => {
      const end = air ? [-17 + off, -7] : paw(-10, off, 8);
      limb([-8, -19 - bob], [(end[0] - 8) / 2 + 6, (end[1] - 19) / 2], end, color, 7);
    };
    const arm = (off, color, front) => {
      const end = front && up ? [22, -50] : air ? [22 - off, -38] : paw(14, off, 9);
      limb([7, -29 - bob], [(end[0] + 7) / 2 + (front && up ? 4 : -2), (end[1] - 29) / 2], end, color, 8);
    };
    if (!air) { x.fillStyle = "#0004"; x.beginPath(); x.ellipse(1, 0, 21, 3, 0, 0, 7); x.fill(); }
    leg(Math.PI, dark); arm(0, dark);
    // das Fell weht nach hinten und vom Rücken weg
    const flow = Math.hypot(wx - .15, wy - .75) || 1, fx = (wx - .15) / flow, fy = (wy - .75) / flow;
    if (air) mane(3, -34 - bob, -12, -23 - bob, fx, fy, 6.5, dark, light, 24);
    torso(-1, -24 - bob, 15, 11.5, -.45);
    leg(0, fur);
    if (air) mane(12, -42.5 - bob, 6, -37 - bob, fx, fy, 4.5, fur, light, 28);
    profile(13, -35 - bob);
    arm(Math.PI, fur, true);
  }
  x.restore();
}
// Banane: gebogene Sichel mit Stiel, brauner Spitze, Längskante und Glanz. r = halbe Länge
function drawBanana(r) {
  x.save(); x.scale(r / 10, r / 10); x.lineJoin = "round"; x.lineCap = "round";
  const body = () => { x.beginPath(); x.moveTo(-9, -4.5); x.bezierCurveTo(-6, 1, 3, 3.5, 10.5, -2); x.quadraticCurveTo(12.4, -.6, 11.6, 1); x.bezierCurveTo(5, 13.5, -10.5, 11, -11, -3.6); x.closePath(); };
  const peel = x.createLinearGradient(0, -2, 0, 9); peel.addColorStop(0, "#fff27a"); peel.addColorStop(.55, "#ffd91c"); peel.addColorStop(1, "#d99a08");
  body(); x.fillStyle = peel; x.fill(); x.strokeStyle = "#4a2f08"; x.lineWidth = 1.3; x.stroke();
  x.strokeStyle = "#c28a06"; x.lineWidth = .9; x.beginPath(); x.moveTo(-9.4, -2); x.bezierCurveTo(-6.5, 6.5, 3, 8, 10.6, -.6); x.stroke(); // Längskante
  x.strokeStyle = "#ffffff90"; x.lineWidth = 1.1; x.beginPath(); x.moveTo(-6.5, 4.5); x.bezierCurveTo(-3.5, 8, 1, 8.6, 4, 7.2); x.stroke(); // Glanz
  x.fillStyle = "#8a9a2a"; x.beginPath(); x.moveTo(-11, -3.6); x.lineTo(-11.6, -7.6); x.lineTo(-8.8, -8); x.lineTo(-9, -4.5); x.closePath(); x.fill(); x.strokeStyle = "#4a2f08"; x.lineWidth = 1; x.stroke(); // Stiel
  x.fillStyle = "#3a2408"; x.beginPath(); x.ellipse(11.3, -.5, 1.3, 1.8, .5, 0, 7); x.fill(); // Blütenrest
  x.restore();
}
function drawShot(b) {
  const k = WEAPONS[b.w];
  if (b.w === 8) { line([[b.x - b.vx * .022, b.y - b.vy * .022], [b.x, b.y]], "#ff8c1a", 2.5); line([[b.x - b.vx * .008, b.y - b.vy * .008], [b.x, b.y]], "#fff7c0", 2); return; }
  x.save(); x.translate(b.x, b.y);
  if (FLIGHT[b.w]) FLIGHT[b.w](b); // js/arms.js
  else if (b.w === 0) { // Banane
    x.rotate(b.rot); drawBanana(13);
  } else if (b.w >= 4 && b.w !== 9) { // Bomben sind rund
    const r = b.mini ? 3.5 : b.w === 7 ? 8 : 6;
    x.rotate(b.rot); circle(0, 0, r + 1.2, INK); circle(0, 0, r, k.color); circle(r * .2, r * .25, r * .7, "#00000030"); circle(-r * .35, -r * .4, r * .32, "#ffffffd0"); rect(-1.5, -r - 3, 3, 4, "#333"); circle(0, -r - 4, 2, pick(["#ffe45c", "#fff"]));
  } else { // Raketen zeigen in Flugrichtung
    const z = b.w === 1 ? 1.5 : b.w === 2 ? .75 : 1, long = 13 + Math.random() * 7, red = grad(0, -7, 0, 7, ["#ff7a6a", "#d8303a", "#7a1422"]);
    x.rotate(Math.atan2(b.vy, b.vx)); x.scale(z, z);
    for (const [c, w, l] of [["#ff5a1a", 4.2, 1], ["#ffb020", 2.9, .72], ["#fff6d0", 1.5, .42]]) path(c, () => { x.moveTo(-9, -w); x.quadraticCurveTo(-9 - long * l * .5, -w * .8, -9 - long * l, 0); x.quadraticCurveTo(-9 - long * l * .5, w * .8, -9, w); });
    const hull = () => { x.moveTo(-9, -3.6); x.lineTo(4, -3.8); x.quadraticCurveTo(10, -3, 14, 0); x.quadraticCurveTo(10, 3, 4, 3.8); x.lineTo(-9, 3.6); };
    const fin = d => { path(red, () => { x.moveTo(-3, 3 * d); x.lineTo(-9, 8.5 * d); x.lineTo(-12, 8.5 * d); x.lineTo(-9, 3 * d); }); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); };
    if (b.w === 3) { path("#9aa4b2", () => { x.moveTo(3, -3); x.lineTo(-3, -11); x.lineTo(-7, -11); x.lineTo(-3, -3); x.lineTo(-3, 3); x.lineTo(-7, 11); x.lineTo(-3, 11); x.lineTo(3, 3); }); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); }
    fin(-1); fin(1);
    path(k.color, hull); x.save(); x.clip(); rect(5, -5, 10, 10, red); rect(-7, -5, 2.4, 10, "#ffffffaa"); rect(-10, -5, 26, 10, grad(0, -4, 0, 4, ["#ffffffcc", "#ffffff22", "#00000060"])); x.restore();
    x.beginPath(); hull(); x.closePath(); x.strokeStyle = INK; x.lineWidth = 1.3; x.stroke();
    circle(0, -.2, 1.9, INK); circle(0, -.2, 1.3, "#8fd8ff");
  }
  x.restore();
}
function drawJumper(p) {
  const suit = CITIES[curCity].space, skin = suit ? "#eef2f8" : "#eebd96", shirt = suit ? "#eef2f8" : SHIRT[p.look % SHIRT.length], f = Math.sin(time * 20 + p.look), { x: px, y: py } = p;
  if (p.running) {
    line([[px - 4 * f, py + 8], [px, py + 2], [px + 4 * f, py + 8]], "#2d3550", 2.5);
    line([[px - 5 * f, py - 2], [px, py - 3], [px + 5 * f, py - 6]], skin, 2);
  } else {
    line([[px - 4, py + 8 + f], [px, py + 2], [px + 4, py + 8 - f]], "#2d3550", 2.5);
    if (p.style === "brolly") {
      line([[px, py - 2], [px + 4, py - 9], [px + 4, py - 20]], skin, 1.8);
      x.fillStyle = "#d9455f"; x.beginPath(); x.arc(px + 4, py - 19, 12, Math.PI, 0); x.fill();
    } else line([[px - 8, py - 7 + 4 * f], [px, py - 2], [px + 8, py - 7 - 4 * f]], skin, 2);
  }
  line([[px, py + 2], [px, py - 4]], shirt, 5);
  if (suit) rect(px - 2.5, py - 1, 5, 1.8, SHIRT[p.look % SHIRT.length]);
  head(x, px, py - 8, p.look);
  if (suit) bubble(px, py - 8.5, 6.4);
  if (!p.running && p.style !== "brolly") text("AAAH!", px, py - 16, 10);
}
// Verwelken: erst gelblich und krumm, dann braun, eingefallen, zuletzt ein Häufchen mit welken Blättern
const WILT = 2.4;
function drawWilt(p) {
  const age = WILT + 1.6 - p.life, k = Math.min(1, age / WILT), mixc = (a, b) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const fur = mixc(p.p ? "#8c4a28" : "#40526e", "#8a7436"), skin = mixc("#b08468", "#a8a060"), dir = p.p ? -1 : 1;
  const sink = 1 - k * .72, sag = k * 13 * dir, droop = k * 12;
  x.save(); x.translate(p.x, p.y); x.globalAlpha = Math.min(1, p.life / .8);
  x.fillStyle = "#6a5a2088"; x.beginPath(); x.ellipse(0, 0, 14 + k * 12, 3 + k, 0, 0, 7); x.fill();
  line([[-6, -14 * sink], [-12 - k * 5, -2]], fur, 8); line([[6, -14 * sink], [12 + k * 5, -2]], fur, 8);
  x.fillStyle = fur; x.beginPath(); x.ellipse(sag * .4, -22 * sink, 14 * (1 - k * .25), 15 * sink + 3, k * .25 * dir, 0, 7); x.fill();
  for (const d of [-1, 1]) line([[d * 10, -28 * sink], [d * (17 - k * 6), -18 * sink + droop * .4], [d * (15 - k * 2), -4]], fur, 6 - k * 3);
  const hx = sag, hy = -40 * sink + droop * .3 - 2;
  x.translate(hx, hy); x.rotate(k * .8 * dir);
  circle(0, 0, 10 * (1 - k * .2), fur);
  x.fillStyle = skin; x.beginPath(); x.ellipse(dir * 2, 3, 7 * (1 - k * .15), 5.5 * (1 - k * .3), 0, 0, 7); x.fill();
  for (const ex of [-3, 3]) { line([[dir * 2 + ex - 1.6, -3.4], [dir * 2 + ex + 1.6, -.6]], "#1a1208", 1.2); line([[dir * 2 + ex + 1.6, -3.4], [dir * 2 + ex - 1.6, -.6]], "#1a1208", 1.2); }
  line([[dir * 2 - 3, 6], [dir * 2 + 3, 5]], "#3a2418", 1.2);
  x.restore();
  // welke Blätter fallen ab
  for (let i = 0; i < 7; i++) {
    const f = clamp((age - .3 - i * .22) / 1.3, 0, 1);
    if (!f) continue;
    x.save(); x.globalAlpha = Math.min(1, p.life / .8); x.translate(p.x + (i - 3) * 6 + Math.sin(f * 7 + i) * 6, p.y - 40 * (1 - f) * (1 - (i % 3) * .2) - 2); x.rotate(f * 4 + i);
    x.fillStyle = ["#c8a22a", "#9a6a22", "#8a8a30"][i % 3]; x.beginPath(); x.ellipse(0, 0, 4.5, 2.2, 0, 0, 7); x.fill(); x.restore();
  }
}
function drawParts() {
  for (const s of stains) circle(s.x, s.y, s.r, "#8e0f18");
  for (const p of parts) {
    if (p.kind === "jumper") { drawJumper(p); continue; }
    if (p.kind === "wilt") { drawWilt(p); continue; }
    if (GPU_PARTS.has(p.kind)) continue;
    if (p.kind === "star") text("★", p.x, p.y, 12, "#ffe45c");
    else if (p.kind === "head") { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); circle(0, 0, 9, "#40526e"); circle(1, 2, 5, "#b08468"); text("x x", 1, 2, 7); x.restore(); }
    else if (p.kind === "sandbag") { x.fillStyle = "#7d7050"; x.strokeStyle = INK; x.lineWidth = 1; x.beginPath(); x.ellipse(p.x, p.y, 3.4, 4.4, p.rot, 0, 7); x.fill(); x.stroke(); }
    else if (p.kind === "limb") { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); line([[-6, 0], [6, 0]], "#40526e", 6); circle(7, 0, 3, "#a3121f"); circle(7, 0, 1.2, "#fff"); x.restore(); }
    else { circle(p.x, p.y - 5, 3.5, "#e8b48c"); line([[p.x, p.y - 2], [p.x, p.y + 5]], "#5ad", 4); const f = Math.sin(time * 25) * 5; line([[p.x - 6, p.y - 3 + f], [p.x, p.y], [p.x + 6, p.y - 3 - f]], "#e8b48c", 2); text("AAAH!", p.x, p.y - 14, 10); }
  }
}
function drawGraves() {
  graves.forEach((gr, i) => {
    if (!solid(gr.x, gr.y + 2)) return;
    x.save(); x.translate(gr.x, gr.y); x.rotate(Math.sin(gr.x * 3) * .09);
    path(INK, () => x.roundRect(-8.2, -20.2, 16.4, 21, [8.2, 8.2, 1, 1]));
    path(grad(-7, 0, 7, 0, ["#d9dce6", "#a6a9b8", "#6c6f82"]), () => x.roundRect(-7, -19, 14, 19, [7, 7, 0, 0]));
    x.strokeStyle = "#ffffff90"; x.lineWidth = 1; x.beginPath(); x.arc(0, -12, 5.4, 3.4, 4.8); x.stroke();
    if (FAITH) { rect(-1, -15.5, 2, 9, "#3b3d4e"); rect(-3.4, -13, 6.8, 2, "#3b3d4e"); }
    else { x.strokeStyle = "#3b3d4e"; x.lineWidth = 2.2; x.beginPath(); x.arc(1.5, -14.5, 5, .6, 2.6); x.stroke(); } // Banane
    line([[3.5, -6], [5, -3.5], [4, -1.5]], "#3b3d4e88", .8); // Kreuz und Riss
    for (const [a, h] of [[-8, 4], [-5.5, 6], [6, 5], [8.5, 3.5]]) line([[a, 1], [a + (a > 0 ? 1.2 : -1.2), -h]], "#4f9a52", 1.3);
    x.restore();
  });
}
// Übertragungshubschrauber mit Kameramann in der offenen Tür
function drawHeli(h) {
  x.save(); x.translate(h.x, h.y);
  if (h.down) x.rotate(Math.sin(time * 9) * .35 + .3);
  if (phase !== "day" && !h.down) { x.fillStyle = "#fff6c01c"; x.beginPath(); x.moveTo(14, 9); x.lineTo(70 + Math.sin(time) * 30, 150); x.lineTo(5 + Math.sin(time) * 30, 150); x.fill(); }
  const paint = x.createLinearGradient(0, -13, 0, 13); paint.addColorStop(0, "#ff6a5e"); paint.addColorStop(1, "#8e1a22");
  line([[-14, 13], [18, 13]], "#2a2d36", 2.5); line([[-7, 8], [-10, 13]], "#2a2d36", 2); line([[9, 8], [12, 13]], "#2a2d36", 2);
  x.fillStyle = paint; // Heckausleger und Leitwerk
  x.beginPath(); x.moveTo(-10, -5); x.lineTo(-44, -3); x.lineTo(-49, -14); x.lineTo(-52, -13); x.lineTo(-50, 2); x.lineTo(-10, 5); x.fill();
  x.beginPath(); x.moveTo(-17, -5); x.bezierCurveTo(-6, -14, 22, -13, 28, 0); x.bezierCurveTo(27, 8, 16, 10, 2, 10); x.bezierCurveTo(-10, 10, -17, 5, -17, -5); x.fill();
  x.fillStyle = "#bfe6ff"; x.beginPath(); x.moveTo(11, -9); x.bezierCurveTo(21, -8, 26, -3, 27, 1); x.lineTo(11, 2); x.fill();
  line([[14, -6], [20, -2]], "#fff", 1.2);
  rect(-8, -6, 14, 12, "#1b1c26");                                   // offene Tür
  circle(-2, -2, 3, "#e8b48c"); rect(-5, 1, 7, 5, "#3d6fa8");        // Kameramann
  rect(0, -3, 8, 4, "#15151a"); circle(8, -1, 1.8, "#6fd0ff"); if (time % 1 < .5) circle(2, -4, 1.2, "#ff2a2a");
  line([[-13, 6], [24, 6]], "#fff", 1.5);
  rect(0, -17, 3, 6, "#2a2d36");
  const spin = Math.abs(Math.cos(time * 28));
  x.fillStyle = "#dfe6f022"; x.beginPath(); x.ellipse(1.5, -17, 38, 4, 0, 0, 7); x.fill();
  line([[1.5 - 38 * spin, -17], [1.5 + 38 * spin, -17]], "#2a2d36", 2);
  const a = time * 35;
  line([[-50 - Math.cos(a) * 8, -8 - Math.sin(a) * 8], [-50 + Math.cos(a) * 8, -8 + Math.sin(a) * 8]], "#d8dde6", 1.5);
  circle(-50, -8, 1.8, "#2a2d36");
  x.restore();
}
// Winkelbogen und der erste Teil der Flugkurve (mit Wind). Der Rest bleibt Schätzsache.
function drawAim(g) {
  const angle = Math.round(g.angle), power = g.power;
  const b = launch(g, angle, power), ox = b.x, oy = b.y, dir = facing(g), a = angle * Math.PI / 180, R = 34;
  line([[ox, oy], [ox + dir * (R + 10), oy]], "#fff7", 1.5);
  line([[ox, oy], [ox + dir * Math.cos(a) * (R + 10), oy - Math.sin(a) * (R + 10)]], "#ffe45c", 2);
  x.strokeStyle = "#ffe45c"; x.lineWidth = 2; x.beginPath();
  const from = dir > 0 ? -a : Math.PI + a, to = dir > 0 ? 0 : Math.PI; // auch unter der Waagerechten der kurze Bogen
  x.arc(ox, oy, R, Math.min(from, to), Math.max(from, to)); x.stroke();
  text(angle + "°", ox + dir * Math.cos(a / 2) * (R + 22), oy - Math.sin(a / 2) * (R + 22) + 4, 13, "#ffe45c");
  const pts = [[ox, oy]];
  for (let i = 0; i < 54; i++) { step(b, 1 / 60); if (b.free && !solid(b.x, b.y)) b.free = false; if (!b.free && b.age > .08 && solid(b.x, b.y)) break; pts.push([b.x, b.y]); }
  x.setLineDash([7, 8]); line(pts, "#000a", 5); line(pts, "#fff", 2.5); x.setLineDash([]);
}
// schwebt kurz über jedem Auferstandenen
function drawSilverback(g) {
  const px = 0, py = 0;
  x.save(); x.globalAlpha = Math.min(1, g.blessT);
  if (FAITH) x.fillStyle = "#fff3a055"; else x.fillStyle = "#0000"; x.beginPath(); x.moveTo(g.x - 5, g.y - 100); x.lineTo(g.x + 5, g.y - 100); x.lineTo(g.x + 24, g.y); x.lineTo(g.x - 24, g.y); x.fill();
  x.translate(g.x, Math.max(75, g.y - 110)); x.scale(.55, .55);
  line([[px - 38, py - 10], [px - 72, py + 8], [px - 82, py - 28]], "#3a3a46", 19); line([[px + 38, py - 10], [px + 72, py + 8], [px + 82, py - 28]], "#3a3a46", 19);
  x.fillStyle = "#3a3a46"; x.beginPath(); x.ellipse(px, py, 46, 40, 0, 0, 7); x.fill();
  x.fillStyle = "#c9ced8"; x.beginPath(); x.ellipse(px, py - 12, 36, 20, 0, 0, 7); x.fill(); // der silberne Rücken
  circle(px, py - 46, 27, "#3a3a46"); circle(px, py - 41, 17, "#b08468");
  circle(px - 7, py - 47, 3, "#000"); circle(px + 7, py - 47, 3, "#000"); line([[px - 13, py - 54], [px + 13, py - 54]], "#222", 4);
  x.fillStyle = "#eee"; x.beginPath(); x.moveTo(px - 15, py - 33); x.lineTo(px + 15, py - 33); x.lineTo(px, py + 4); x.fill();
  if (!FAITH) { line([[px - 26, py - 58], [px + 26, py - 58]], "#f4f6fa", 6); circle(px, py - 62, 9, "#8fa0b8"); circle(px, py - 62, 6, "#e8f2ff"); return x.restore(); } // Doktor mit Stirnspiegel
  x.strokeStyle = "#ffe45c"; x.lineWidth = 4; x.beginPath(); x.ellipse(px, py - 82, 24, 6, 0, 0, 7); x.stroke();
  for (const [dx, r] of [[-60, 18], [-32, 24], [0, 28], [32, 24], [60, 18]]) circle(px + dx, py + 36, r, "#fff");
  x.restore();
}
// Himmel, Welt und Anzeige sind eigene Ebenen; js/render.js stapelt sie in Phaser
function drawWorld() {
  if (state !== "menu") drawSnow();
  if (state === "menu") return;
  drawRoofs();
  drawGraves();
  drawMaiden();
  drawCrews();
  gorillas.forEach(drawGorilla);
  if (heli) drawHeli(heli);
  drawFlyers();
  drawMartians();
  drawBlaze();
  drawParts();
  for (const g of gorillas) if (g.poison > 0 && !g.dead) drawPoison(g);
  for (const g of gorillas) if (g.blessT && !g.dead) drawSilverback(g);
  drawLock();
  for (const banana of bananas) {
    drawShot(banana);
    if (banana.y < 0 && !SALVO[banana.w] && !(tall && banana.y > -tall.top / tall.k)) { const px = clamp(banana.x, 48, W - 40); stuff("rocket", px - 24, 10, 15); text(Math.round(-banana.y) + " m", px - 13, 14, 12, "#fff", "left"); }
  }
  drawFate();
  if (ghost && ghost.t >= 0 && ghost.t < 4) {
    const gy = ghost.y - ghost.t * 55;
    x.globalAlpha = Math.max(0, 1 - ghost.t / 4); circle(ghost.x, gy, 11, "#fff"); rect(ghost.x - 11, gy, 22, 16, "#fff"); circle(ghost.x - 4, gy - 2, 2, "#000"); circle(ghost.x + 4, gy - 2, 2, "#000");
    if (FAITH) { x.strokeStyle = "#ffe45c"; x.lineWidth = 2; x.beginPath(); x.ellipse(ghost.x, gy - 17, 10, 3, 0, 0, 7); x.stroke(); }
    x.globalAlpha = 1;
  }
  if (state === "play") for (const g of gorillas) if (!g.dead && isLocal(g)) {
    drawAim(g);
    // Totenkopf über Nachbardächern, bei denen der Sprung tödlich wäre
    if (!g.jump) for (const d of [-1, 1]) { const to = neighbour(g, d); if (to && (to.y >= H - 4 || to.y - g.y > maxDrop())) stuff("skull", to.x, Math.min(H - 36, to.y - 8) - 6, 17); }
  }
}
// Stahlplatte mit schräg geschnittenen Ecken, Nieten und farbiger Glutkante (hue) unten
function plate(px, py, w, h, r = 10, hue = "150,175,175") {
  const k = Math.min(9, h * .3, r), shape = () => { x.beginPath(); x.moveTo(px + k, py); x.lineTo(px + w, py); x.lineTo(px + w, py + h - k); x.lineTo(px + w - k, py + h); x.lineTo(px, py + h); x.lineTo(px, py + k); x.closePath(); };
  x.save();
  x.shadowColor = "#000b"; x.shadowBlur = 7; x.shadowOffsetY = 2;
  x.fillStyle = grad(0, py, 0, py + h, ["rgba(52,70,73,.93)", "rgba(24,36,39,.93)", "rgba(10,17,19,.94)"]); shape(); x.fill();
  x.shadowColor = "transparent"; x.clip();
  x.fillStyle = "#ffffff0d"; x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py); x.lineTo(px + w, py + h * .3); x.lineTo(px, py + h * .55); x.fill(); // schräger Schliff
  x.fillStyle = `rgba(${hue},.2)`; x.fillRect(px, py + h * .55, w, h * .45); x.fillStyle = `rgb(${hue})`; x.fillRect(px, py + h - 2.6, w, 2.6);
  shape(); x.strokeStyle = "#05090a"; x.lineWidth = 3; x.stroke(); x.strokeStyle = "#a9c0c055"; x.lineWidth = 1; x.beginPath(); x.moveTo(px + 1.8, py + h); x.lineTo(px + 1.8, py + k + .6); x.lineTo(px + k + .6, py + 1.8); x.lineTo(px + w, py + 1.8); x.stroke();
  x.restore();
}
function pill(px, py, h, s, size, hue) { x.font = `700 ${size}px ${FONT}`; const w = x.measureText(s).width + 20; plate(px, py, w, h, h / 2, hue); return w; }
// kleines Bild der gewählten Waffe
function weaponIcon(w, px, py) { // auch groß auf dem Wurfknopf (touch.js)
  x.save(); x.translate(px, py);
  if (GEAR[w]) { x.rotate(-.5); const z = { 12: .4, 13: .5 }[w] || .62; x.scale(z, z); x.translate(w === 12 ? -6 : -9, 0); GEAR[w](false, true); }
  else if (w === 11) { x.rotate(.3); x.scale(1.15, 1.15); pineapple(false); }
  else { x.beginPath(); x.arc(0, 0, 12, 0, 7); x.clip(); const z = [.72, .48, .9, .62, 1, 1, 1, .8, 1, .68][w]; x.scale(z, z); if (w === 2) for (const d of [-7, 0, 7]) { x.save(); x.translate(2, d); drawShot({ x: 0, y: 0, vx: 1, vy: 0, w, rot: 0 }); x.restore(); } else drawShot({ x: 0, y: w >= 4 && w !== 9 ? 2 : 0, vx: 1, vy: -.6, w, rot: 0 }); }
  x.restore();
}
// Waffenanzeige oben unter dem Punktestand: Dort ist in jeder Stadt nur Himmel. Unten verschwanden die Affen dahinter, sobald die Häuser zerschossen waren.
// Auf dem Handy etwas größer; 1,17 ist das Höchste, bei dem sie noch über den Köpfen auf den höchsten Dächern bleibt (y = 144).
function weaponBox(g) {
  if (tall?.hud) { const b = wideBox(g), f = tall.s / tall.k; return { x: b.x * f, y: (b.y * tall.s - tall.top) / tall.k, w: b.w * f, h: b.h * f, s: b.s * f }; } // steht dann über dem Bild, js/weite.js
  const ov = touchUI ? padCover[g.p] : 0, x0 = 8 + ov, s = touchUI ? 1.17 : 1, w = 238 * s, h = 58 * s;
  return { x: g.p ? W - x0 - w : x0, y: 72, w, h, s };
}
// Springt gerade ein Affe dahinter vorbei, wird sie durchsichtig
const hidesApe = b => gorillas.some(o => !o.dead && o.x + 16 > b.x && o.x - 16 < b.x + b.w && o.y > b.y && o.y - 50 < b.y + b.h);
// Die einzelnen Anzeigen. Im normalen Bild setzt drawHud sie zusammen, im Hochformat drawBoard (js/weite.js)
function scorePlate(p, px, w) {
  plate(px, 6, w, 36, 12, p ? "200,92,40" : "84,132,170");
  let s = mode === "cpu" || (mode === "ai" && p) ? names[p] + " (CPU)" : names[p];
  const room = w - 34 - 14 * String(score[p]).length, wide = (t, n) => { x.font = `700 ${n}px ${FONT}`; return x.measureText(t).width; }; // lange Namen sollen nicht in die Punkte laufen
  let size = 13; while (size > 10 && wide(s, size) > room) size -= .5;
  while (s.length > 2 && wide(s, size) > room) s = s.replace(/.…?$/u, "…");
  text(s, p ? px + w - 10 : px + 12, 29, size, "#fff", p ? "right" : "left");
  text(String(score[p]), p ? px + 14 : px + w - 12, 33, 24, "#ffe45c", p ? "left" : "right");
}
function tollPill(p, wide) { // zivile Opfer unter dem Punktestand dessen, der sie verursacht hat
  const toll = tr(["civ", { n: civBy[p] }]); x.font = `700 11px ${FONT}`;
  const cw = x.measureText(toll).width + 20, px = p ? wide - 8 - cw : 8, w = pill(px, 46, 22, toll, 11, "90,30,50");
  text(toll, px + w / 2, 61, 11, "#ff9aa5");
}
function clockPlate(m) {
  const t = Math.ceil(left), low = t <= 15, pulse = low ? 1 + Math.sin(time * 9) * .06 : 1;
  x.save(); x.translate(m, 22); x.scale(pulse, pulse); x.translate(-m, -22);
  if (sudden) { const w = tall?.hud ? 100 : 168; plate(m - w / 2, 6, w, 32, 16, "170,20,40"); text(tr("suddenT"), m, 28, tall?.hud ? 11 : 15, "#ffe45c"); }
  else { plate(m - 44, 6, 88, 32, 16, low ? "230,60,30" : "150,175,175"); text(`${t / 60 | 0}:${String(t % 60).padStart(2, "0")}`, m, 29, 20, low ? "#ff8a96" : "#fff"); }
  x.restore();
}
function weaponPanel(g, box) { // Zielhilfe und Waffe
  const px = 0, py = 0, k = WEAPONS[g.weapon];
  x.save(); x.translate(box.x, box.y); x.scale(box.s, box.s); if (!tall?.hud && hidesApe(box)) x.globalAlpha = .45;
  plate(px, py, 238, 58, 14, g.p ? "200,92,40" : "84,132,170");
  circle(px + 20, py + 18, 12.5, "#00000066"); x.strokeStyle = k.color + "bb"; x.lineWidth = 1.4; x.beginPath(); x.arc(px + 20, py + 18, 12.5, 0, 7); x.stroke();
  weaponIcon(g.weapon, px + 20, py + 18);
  text(`◀\uFE0E ${slotOf(g)} · ${tr(["weapons", g.weapon])} ▶\uFE0E`, px + 36, py + 23, 14, k.color, "left");
  text(`${Math.round(g.angle)}°`, px + 16, py + 47, 14, "#fff", "left");
  drawReload(g, px, py);
  const bx = px + 62, bw = 160, f = clamp((g.power - 1) / 99, 0, 1);
  x.fillStyle = "#00000099"; x.beginPath(); x.roundRect(bx, py + 38, bw, 12, 6); x.fill();
  const gg = x.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, "#4ade80"); gg.addColorStop(.6, "#ffe45c"); gg.addColorStop(1, "#ff4a4a");
  x.fillStyle = gg; x.beginPath(); x.roundRect(bx, py + 38, Math.max(8, bw * f), 12, 6); x.fill();
  x.fillStyle = "#ffffff55"; x.beginPath(); x.roundRect(bx + 2, py + 40, Math.max(4, bw * f - 4), 3, 2); x.fill();
  text(String(Math.round(g.power)), bx + bw / 2, py + 48.5, 10, "#fff");
  x.restore();
}
function windPlate(m, y, w) {
  const len = clamp(wind * 1.3, -92, 92) * Math.min(1, w / 156), ax = m + w * .14;
  plate(m - w / 2, y, w, 26, 13);
  text(tr("wind"), m - w / 2 + 26, y + 18, 10, "#b4c8c6");
  if (wind) { line([[ax - len / 2, y + 13], [ax + len / 2, y + 13]], "#ff5a6e", 3); line([[ax + len / 2 - Math.sign(wind) * 6, y + 8], [ax + len / 2, y + 13], [ax + len / 2 - Math.sign(wind) * 6, y + 18]], "#ff5a6e", 3); }
  else text("–", ax, y + 18, 12, "#b4c8c6");
}
// Meldung um die Mitte m, höchstens max breit; place(Breite, Höhe) sagt, wo sie oben beginnt
function drawCard(m, max, place) {
  const age = (msg.t0 ??= msg.t) - msg.t, pop = age < .3 ? 1 + (1 - age / .3) * (tall?.hud ? .05 : .25) : 1, a = msg.t < .4 ? msg.t / .4 : Math.min(1, age / .12);
  x.font = `700 14px ${FONT}`;
  // Umbruch nach Breite; Chinesisch darf zwischen allen Zeichen umbrechen
  const rows = [];
  for (const item of msg.body) { // jeder Satz beginnt in einer neuen Zeile
    rows.push("");
    for (const w of tr(item).match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) { if (rows.at(-1) && x.measureText(rows.at(-1) + w).width > max) rows.push(""); rows[rows.length - 1] += w; }
  }
  const widest = Math.max(...rows.map(r => x.measureText(r).width)); // nur so breit wie nötig
  x.font = `400 22px ${TITLE}`;
  const full = x.measureText(tr(msg.title)).width, size = 22 * Math.min(1, (max + 20) / full);
  const bw = Math.max(widest, full * size / 22) + 36, bh = 38 + rows.length * 17, y = place(bw, bh), mid = y + bh / 2;
  x.save(); x.globalAlpha = a * .93; x.translate(m, mid); x.scale(pop, pop); x.translate(-m, -mid);
  plate(m - bw / 2, y, bw, bh, 14, "255,122,26");
  x.font = `400 ${size}px ${TITLE}`; x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 5; x.strokeStyle = "#0a0f10"; x.strokeText(tr(msg.title), m, y + 26);
  const tg = x.createLinearGradient(0, y + 8, 0, y + 28); tg.addColorStop(0, "#ffd98a"); tg.addColorStop(.5, "#ff9a3a"); tg.addColorStop(1, "#d9551a"); x.fillStyle = tg; x.fillText(tr(msg.title), m, y + 26);
  rows.forEach((r, i) => text(r.trim(), m, y + 44 + i * 17, 14));
  x.restore();
}
function drawHud() {
  if (state === "menu" || tall?.hud) return;
  for (const p of [0, 1]) scorePlate(p, p ? W - 168 : 8, 160);
  for (const p of [0, 1]) tollPill(p, W);
  if (gorillas.length) { clockPlate(W / 2); for (const g of gorillas) if (isLocal(g)) weaponPanel(g, weaponBox(g)); }
  windPlate(W / 2, H - 34, 156);
  if (attract && time % 1.6 < 1.1) { plate(W / 2 - 110, H - 70, 220, 30, 15, "150,100,20"); text(tr("demo"), W / 2, H - 50, 13, "#fff6a8"); }
  if (msg) drawCard(W / 2, 520, (bw, bh) => msg.y ??= cardTop(bw, bh)); // dort, wo kein Affe darunter liegt
}
// Oben unter der Uhr (breite Karten unter den Waffenanzeigen), unten über der Windanzeige oder dazwischen: die erste freie Höhe gewinnt
function cardTop(bw, bh) {
  const under = gorillas.filter(isLocal).map(weaponBox).filter(b => b.x < W / 2 + bw / 2 + 6 && b.x + b.w > W / 2 - bw / 2 - 6).map(b => b.y + b.h + 6);
  const tops = [Math.max(44, ...under), H - 72 - bh, (H - bh) / 2];
  const covered = y => gorillas.filter(g => !g.dead && Math.abs(g.x - W / 2) < bw / 2 + 24 && g.y > y - 6 && g.y - 70 < y + bh).length;
  return tops.reduce((best, y) => covered(y) < covered(best) ? y : best);
}
