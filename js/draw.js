"use strict";
/* ---------- Zeichnen ---------- */
const FONT = '"Trebuchet MS","Avenir Next",ui-rounded,system-ui,sans-serif';
const circle = (px, py, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); };
const rect = (px, py, w, h, c) => { x.fillStyle = c; x.fillRect(px, py, w, h); };
function text(s, px, py, size = 14, c = "#fff", align = "center") {
  x.font = `800 ${size}px ${FONT}`; x.textAlign = align;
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
  const px = g.x, py = g.y - (g.lift || 0), fur = g.p ? "#6d4a3a" : "#4b4b57", skin = "#c9976f", dir = facing(g);
  const bob = Math.sin(time * 3 + g.p * 2), dark = g.p ? "#4a2f24" : "#2e2e39", light = g.p ? "#8d6350" : "#686878";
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
    circle(px + dir * 2 - 3, hy - 2, 2.2, "#fff"); circle(px + dir * 2 + 3, hy - 2, 2.2, "#fff");
    circle(px + dir * 3 - 3, hy - 2, 1.2, "#000"); circle(px + dir * 3 + 3, hy - 2, 1.2, "#000");
  }
  line([[px + dir * 2 - 6, hy - 6], [px + dir * 2, hy - 4], [px + dir * 2 + 6, hy - 6]], dark, 2.5); // böse Brauen
  circle(px + dir * 2 - 1.5, hy + 2, .9, "#3a2418"); circle(px + dir * 2 + 1.5, hy + 2, .9, "#3a2418");
  circle(px + dir * 2 - 3.6, hy - 2.7, .6, "#fff"); circle(px + dir * 2 + 2.4, hy - 2.7, .6, "#fff");
  if (beat) { circle(px + dir * 2, hy + 5.5, 3, "#3a1010"); rect(px + dir * 2 - 2, hy + 3, 4, 1.4, "#fff"); } // Gebrüll
  else line([[px + dir * 2 - 3, hy + 5.5], [px + dir * 2 + 3, hy + (up ? 6.5 : 5)]], "#3a2418", 1.2);
  }
  if (g.risen) { x.strokeStyle = "#ffe45c"; x.lineWidth = 2; x.beginPath(); x.ellipse(px, py - 52 + bob, 8, 2.5, 0, 0, 7); x.stroke(); } // Auferstandene tragen Heiligenschein
  if (state === "play") { rect(px - 14, py + 4, 28, 4, "#0008"); rect(px - 14, py + 4, 28 * (1 - Math.min(1, g.cd / g.cdMax)), 4, g.cd ? "#ff8c1a" : "#7dff6b"); rect(px - 14, py + 9, 28 * (1 - g.jumpCd / 2), 2, "#6bd5ff"); if (!g.shieldUsed) circle(px + 19, py + 7, 3, CG ? "#d9455f" : "#e8b48c"); } // Nachladen, Sprung, Schild bereit
  if (charge?.p === g.p || keyCharges.has(g.p)) {
    const bx = px - dir * 28;
    rect(bx - 4, py - 46, 8, 42, "#000a"); rect(bx - 2, py - 6 - 38 * g.power / 100, 4, 38 * g.power / 100, g.power > 75 ? "#ff4d4d" : "#ffe45c");
  }
  if (g.weapon === 8) {
    x.save(); x.translate(px + dir * 13, py - 24); x.scale(dir, 1); x.rotate(-g.angle * Math.PI / 180);
    rect(-5, -5, 13, 10, "#3a3f4a");
    const spin = g.burst > 0 ? time * 40 : 0;
    for (let i = 0; i < 3; i++) rect(8, Math.sin(spin + i * 2.1) * 3.2 - 1, 17, 2, "#9aa4b2");
    rect(22, -5, 2.5, 10, "#2a2d36");
    if (g.burst > 0 && Math.random() < .7) circle(29, 0, rnd(2.5, 5), pick(["#ffe45c", "#fff", "#ff8c1a"]));
    x.restore();
  }
  if (g.hostage > 0 && CG) {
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
    const j = g.jump, slow = Math.sqrt(grav()), k = Math.min(1, j.t / (.55 / slow)), peak = Math.max(30, Math.min(j.y0, j.y1) - 70 / slow);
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
    circle(hx + 4, hy - 2, 2.1, "#fff"); circle(hx + 4.8, hy - 2, 1.1, "#000");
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
  if (b.w === 0) { // Banane
    x.rotate(b.rot); drawBanana(13);
  } else if (b.w >= 4 && b.w !== 9) { // Bomben sind rund
    const r = b.mini ? 3.5 : b.w === 7 ? 8 : 6;
    x.rotate(b.rot); circle(0, 0, r + 1.2, INK); circle(0, 0, r, k.color); circle(r * .2, r * .25, r * .7, "#00000030"); circle(-r * .35, -r * .4, r * .32, "#ffffffd0"); rect(-1.5, -r - 3, 3, 4, "#333"); circle(0, -r - 4, 2, pick(["#ffe45c", "#fff"]));
  } else { // Raketen zeigen in Flugrichtung
    const z = b.w === 1 ? 1.5 : b.w === 2 ? .75 : 1;
    x.rotate(Math.atan2(b.vy, b.vx)); x.scale(z, z);
    circle(-11 - Math.random() * 4, 0, 3.5, pick(["#ffe45c", "#ff8c1a"]));
    rect(-9, -4, 16, 8, INK); rect(-8, -3, 14, 6, k.color); rect(-8, -2.4, 14, 1.6, "#ffffffb0"); x.fillStyle = "#c0392b"; x.beginPath(); x.moveTo(6, -3); x.lineTo(12, 0); x.lineTo(6, 3); x.fill();
    rect(-8, -6, 4, 12, b.w === 3 ? k.color : "#c0392b");
    if (b.w === 3) rect(-2, -8, 4, 16, "#9aa4b2");
  }
  x.restore();
}
function drawJumper(p) {
  const skin = "#eebd96", shirt = SHIRT[p.look % SHIRT.length], f = Math.sin(time * 20 + p.look), { x: px, y: py } = p;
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
  head(x, px, py - 8, p.look);
  if (!p.running && p.style !== "brolly") text("AAAH!", px, py - 16, 10);
}
// Verwelken: erst gelblich und krumm, dann braun, eingefallen, zuletzt ein Häufchen mit welken Blättern
const WILT = 2.4;
function drawWilt(p) {
  const age = WILT + 1.6 - p.life, k = Math.min(1, age / WILT), mixc = (a, b) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const fur = mixc(p.p ? "#6d4a3a" : "#4b4b57", "#8a7436"), skin = mixc("#c9976f", "#a8a060"), dir = p.p ? -1 : 1;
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
    else if (p.kind === "head") { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); circle(0, 0, 9, "#4b4b57"); circle(1, 2, 5, "#c9976f"); text("x x", 1, 2, 7); x.restore(); }
    else if (p.kind === "limb") { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); line([[-6, 0], [6, 0]], "#4b4b57", 6); circle(7, 0, 3, "#a3121f"); circle(7, 0, 1.2, "#fff"); x.restore(); }
    else { circle(p.x, p.y - 5, 3.5, "#e8b48c"); line([[p.x, p.y - 2], [p.x, p.y + 5]], "#5ad", 4); const f = Math.sin(time * 25) * 5; line([[p.x - 6, p.y - 3 + f], [p.x, p.y], [p.x + 6, p.y - 3 - f]], "#e8b48c", 2); text("AAAH!", p.x, p.y - 14, 10); }
  }
}
function drawGraves() {
  for (const gr of graves) {
    if (!solid(gr.x, gr.y + 2)) continue;
    rect(gr.x - 5, gr.y - 12, 10, 12, "#9a9aa8"); circle(gr.x, gr.y - 12, 5, "#9a9aa8"); text("†", gr.x, gr.y - 5, 9, "#222");
  }
}
function drawBackdrop() {
  const cloud = { day: "#ffffffb0", dusk: "#ffc7a066", night: "#8f8ac418" }[phase];
  for (let i = 0; i < 5; i++) {
    const w = 60 + (i * 37) % 50;
    const px = (((i * 223 + time * (4 + wind * .25 + i)) % (W + 240)) + W + 240) % (W + 240) - 120, py = 55 + (i * 61) % 130;
    x.fillStyle = cloud; x.beginPath();
    for (const [dx, dy, r] of [[0, 0, .3], [.3, -.12, .38], [.62, 0, .28], [.3, .06, .34]]) { x.moveTo(px + dx * w + r * w, py + dy * w); x.ellipse(px + dx * w, py + dy * w, r * w, r * w * .6, 0, 0, 7); }
    x.fill();
    for (const [dx, dy, r] of [[0, 0, .3], [.3, -.12, .38], [.62, 0, .28]]) glint(px + dx * w, py + dy * w + 3, r * w * .6, phase === "night" ? "18" : "c0", 3);
  }
  if (CITIES[curCity].id === "castle") return drawAlpine(); // Berge und Tannenwald statt Großstadt
  const layers = [[{ day: "#8fb6da", dusk: "#8a4f78", night: "#1d1842" }, 270, 53], [{ day: "#6e93bd", dusk: "#5c3262", night: "#161233" }, 350, 71]];
  layers.forEach(([color, top, step], l) => {
    if (l === 1) drawLandmark(CITIES[curCity].id, CITY_FAR[phase]);
    for (let i = 0, px = -20; px < W; i++, px += step) {
      const y = top + ((i * 97 + l * 31) % 90);
      rect(px, y, step - 6, H - y, color[phase]);
      if (i % 3 === 0) rect(px + step / 2 - 4, y - 18, 2, 18, color[phase]);
      if (phase !== "day") for (let k = 0; k < 6; k++) if ((i * 7 + k * 5 + l) % 4 === 0) rect(px + 8 + (k % 3) * 12, y + 10 + (k / 3 | 0) * 16, 3, 4, "#ffd76a55");
    }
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
  x.arc(ox, oy, R, dir > 0 ? -a : Math.PI, dir > 0 ? 0 : Math.PI + a); x.stroke();
  text(angle + "°", ox + dir * Math.cos(a / 2) * (R + 22), oy - Math.sin(a / 2) * (R + 22) + 4, 13, "#ffe45c");
  const pts = [[ox, oy]];
  for (let i = 0; i < 54; i++) { step(b, 1 / 60); if (b.free && !solid(b.x, b.y)) b.free = false; if (!b.free && b.age > .08 && solid(b.x, b.y)) break; pts.push([b.x, b.y]); }
  x.setLineDash([7, 8]); line(pts, "#000a", 5); line(pts, "#fff", 2.5); x.setLineDash([]);
}
// schwebt kurz über jedem Auferstandenen
function drawSilverback(g) {
  const px = 0, py = 0;
  x.save(); x.globalAlpha = Math.min(1, g.blessT);
  x.fillStyle = "#fff3a055"; x.beginPath(); x.moveTo(g.x - 5, g.y - 100); x.lineTo(g.x + 5, g.y - 100); x.lineTo(g.x + 24, g.y); x.lineTo(g.x - 24, g.y); x.fill();
  x.translate(g.x, Math.max(75, g.y - 110)); x.scale(.55, .55);
  line([[px - 38, py - 10], [px - 72, py + 8], [px - 82, py - 28]], "#3a3a46", 19); line([[px + 38, py - 10], [px + 72, py + 8], [px + 82, py - 28]], "#3a3a46", 19);
  x.fillStyle = "#3a3a46"; x.beginPath(); x.ellipse(px, py, 46, 40, 0, 0, 7); x.fill();
  x.fillStyle = "#c9ced8"; x.beginPath(); x.ellipse(px, py - 12, 36, 20, 0, 0, 7); x.fill(); // der silberne Rücken
  circle(px, py - 46, 27, "#3a3a46"); circle(px, py - 41, 17, "#c9976f");
  circle(px - 7, py - 47, 3, "#000"); circle(px + 7, py - 47, 3, "#000"); line([[px - 13, py - 54], [px + 13, py - 54]], "#222", 4);
  x.fillStyle = "#eee"; x.beginPath(); x.moveTo(px - 15, py - 33); x.lineTo(px + 15, py - 33); x.lineTo(px, py + 4); x.fill();
  x.strokeStyle = "#ffe45c"; x.lineWidth = 4; x.beginPath(); x.ellipse(px, py - 82, 24, 6, 0, 0, 7); x.stroke();
  for (const [dx, r] of [[-60, 18], [-32, 24], [0, 28], [32, 24], [60, 18]]) circle(px + dx, py + 36, r, "#fff");
  x.restore();
}
// Himmel, Welt und Anzeige sind eigene Ebenen; js/render.js stapelt sie in Phaser
function drawSky() {
  const sc = CITIES[curCity].sky?.[phase] || SKY[phase], sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, sc[0]); sky.addColorStop(1, sc[1]);
  rect(0, 0, W, H, sky);
  if (CITIES[curCity].space) return drawSpace(CITIES[curCity].id);
  if (phase === "night") for (let i = 0; i < 70; i++) rect((i * 137.5) % W, (i * 71.3) % 260, 1.5, 1.5, "#fff8");
  drawSun();
  drawBackdrop();
}
function drawWorld() {
  if (state !== "menu") drawSnow();
  if (state === "menu") return;
  drawGraves();
  drawCrews();
  gorillas.forEach(drawGorilla);
  if (heli) drawHeli(heli);
  drawFlyers();
  drawMartians();
  drawParts();
  for (const g of gorillas) if (g.poison > 0 && !g.dead) drawPoison(g);
  for (const g of gorillas) if (g.blessT && !g.dead) drawSilverback(g);
  for (const banana of bananas) {
    drawShot(banana);
    if (banana.y < 0) text("🚀 " + Math.round(-banana.y) + " m", clamp(banana.x, 40, W - 40), 14, 12);
  }
  for (const d of drags.values()) {
    const g = gorillas[d.p];
    if (!d.armed || !g || g.dead || state !== "play") continue;
    const len = Math.hypot(d.dx, d.dy), k = Math.min(len, FULL) / len * .34, hx = g.x + facing(g) * 14, hy = g.y - 34, px = hx + d.dx * k, py = hy + d.dy * k;
    line([[g.x - 8, g.y - 34], [px, py]], "#5a2a18", 3); line([[g.x + 8, g.y - 34], [px, py]], "#8a4628", 3);
    x.save(); x.translate(px, py); drawBanana(8); x.restore();
    circle(d.x, d.y, 9, "#ffffff30"); line([[d.x, d.y], [d.x + d.dx, d.y + d.dy]], "#ffffff55", 2); circle(d.x + d.dx, d.y + d.dy, 13, "#ffffff55"); // unter dem Finger
  }
  if (ghost && ghost.t >= 0 && ghost.t < 4) {
    const gy = ghost.y - ghost.t * 55;
    x.globalAlpha = Math.max(0, 1 - ghost.t / 4); circle(ghost.x, gy, 11, "#fff"); rect(ghost.x - 11, gy, 22, 16, "#fff"); circle(ghost.x - 4, gy - 2, 2, "#000"); circle(ghost.x + 4, gy - 2, 2, "#000");
    x.strokeStyle = "#ffe45c"; x.lineWidth = 2; x.beginPath(); x.ellipse(ghost.x, gy - 17, 10, 3, 0, 0, 7); x.stroke(); x.globalAlpha = 1;
  }
  if (state === "play") for (const g of gorillas) if (!g.dead && isLocal(g)) {
    drawAim(g);
    // Totenkopf über Nachbardächern, bei denen der Sprung tödlich wäre
    if (!g.jump) for (const d of [-1, 1]) { const to = neighbour(g, d); if (to && (to.y >= H - 4 || to.y - g.y > maxDrop())) text("☠", to.x, Math.min(H - 36, to.y - 8), 18, "#ff5a6e"); }
  }
}
// Glasplatte mit weicher Kante, Schatten und Lichtkante oben
function plate(px, py, w, h, r = 10, hue = "40,36,110") {
  x.save();
  x.shadowColor = "#000a"; x.shadowBlur = 6; x.shadowOffsetY = 2;
  const g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, `rgba(${hue},.86)`); g.addColorStop(1, "rgba(10,8,38,.9)");
  x.fillStyle = g; x.beginPath(); x.roundRect(px, py, w, h, r); x.fill();
  x.shadowColor = "transparent";
  // gewölbtes Glas: Glanz in der oberen Hälfte, Widerschein unten, erhabener Rand
  x.clip();
  const top = x.createLinearGradient(0, py, 0, py + h * .48); top.addColorStop(0, "rgba(255,255,255,.42)"); top.addColorStop(1, "rgba(255,255,255,.07)");
  x.fillStyle = top; x.beginPath(); x.roundRect(px + 3, py + 2, w - 6, h * .46, [r * .8, r * .8, r * .4, r * .4]); x.fill();
  const low = x.createLinearGradient(0, py + h * .65, 0, py + h); low.addColorStop(0, "rgba(160,150,255,0)"); low.addColorStop(1, "rgba(160,150,255,.28)");
  x.fillStyle = low; x.fillRect(px, py + h * .65, w, h * .35);
  const edge = x.createLinearGradient(0, py, 0, py + h); edge.addColorStop(0, "#ffffffee"); edge.addColorStop(.45, "#b3a9ff99"); edge.addColorStop(1, "#1d1580");
  x.strokeStyle = edge; x.lineWidth = 4; x.beginPath(); x.roundRect(px, py, w, h, r); x.stroke();
  x.restore();
}
function pill(px, py, h, s, size, hue) { x.font = `800 ${size}px ${FONT}`; const w = x.measureText(s).width + 20; plate(px, py, w, h, h / 2, hue); return w; }
function drawHud() {
  if (state === "menu") return;
  const who = p => mode === "cpu" || (mode === "ai" && p) ? names[p] + " (CPU)" : names[p];
  // Punktestand links und rechts
  for (const p of [0, 1]) {
    const px = p ? W - 168 : 8;
    plate(px, 6, 160, 36, 12, p ? "120,50,70" : "40,70,120");
    text(who(p), p ? px + 150 : px + 12, 29, 13, "#fff", p ? "right" : "left");
    text(String(score[p]), p ? px + 14 : px + 148, 33, 24, "#ffe45c", p ? "left" : "right");
  }
  const cw = pill(8, 46, 22, tr(["civ", { n: civ }]), 11, "90,30,50"); text(tr(["civ", { n: civ }]), 8 + cw / 2, 61, 11, "#ff9aa5");
  if (gorillas.length) {
    const t = Math.ceil(left), low = t <= 15, pulse = low ? 1 + Math.sin(time * 9) * .06 : 1;
    x.save(); x.translate(W / 2, 22); x.scale(pulse, pulse); x.translate(-W / 2, -22);
    plate(W / 2 - 44, 6, 88, 32, 16, low ? "150,30,40" : "40,36,110");
    text(`${t / 60 | 0}:${String(t % 60).padStart(2, "0")}`, W / 2, 29, 20, low ? "#ff8a96" : "#fff");
    x.restore();
    // Zielhilfe und Waffe unten
    for (const g of gorillas) if (isLocal(g)) {
      const px = g.p ? W - 246 : 8, py = H - 66, k = WEAPONS[g.weapon];
      plate(px, py, 238, 58, 14, g.p ? "120,50,70" : "40,36,110");
      x.save(); x.shadowColor = k.color; x.shadowBlur = 8; circle(px + 20, py + 18, 8, k.color); x.restore();
      circle(px + 17, py + 15, 2.6, "#ffffff90");
      text(`◀ ${slotOf(g)} · ${tr(["weapons", g.weapon])} ▶`, px + 36, py + 23, 14, k.color, "left");
      text(`${Math.round(g.angle)}°`, px + 16, py + 47, 14, "#fff", "left");
      const bx = px + 62, bw = 160, f = clamp((g.power - 1) / 99, 0, 1);
      x.fillStyle = "#00000099"; x.beginPath(); x.roundRect(bx, py + 38, bw, 12, 6); x.fill();
      const gg = x.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, "#4ade80"); gg.addColorStop(.6, "#ffe45c"); gg.addColorStop(1, "#ff4a4a");
      x.fillStyle = gg; x.beginPath(); x.roundRect(bx, py + 38, Math.max(8, bw * f), 12, 6); x.fill();
      x.fillStyle = "#ffffff55"; x.beginPath(); x.roundRect(bx + 2, py + 40, Math.max(4, bw * f - 4), 3, 2); x.fill();
      text(String(Math.round(g.power)), bx + bw / 2, py + 48.5, 10, "#fff");
    }
  }
  // Windanzeige
  const len = wind * 1.3;
  plate(W / 2 - 78, H - 34, 156, 26, 13);
  text(tr("wind"), W / 2 - 52, H - 16, 10, "#bfb8ff");
  if (wind) { const ax = W / 2 + 22; line([[ax - len / 2, H - 21], [ax + len / 2, H - 21]], "#ff5a6e", 3); line([[ax + len / 2 - Math.sign(wind) * 6, H - 26], [ax + len / 2, H - 21], [ax + len / 2 - Math.sign(wind) * 6, H - 16]], "#ff5a6e", 3); }
  else text("–", W / 2 + 22, H - 16, 12, "#bfb8ff");
  if (attract && time % 1.6 < 1.1) { plate(W / 2 - 110, H - 70, 220, 30, 15, "150,100,20"); text(tr("demo"), W / 2, H - 50, 13, "#fff6a8"); }
  if (msg) {
    const age = (msg.t0 ??= msg.t) - msg.t, pop = age < .3 ? 1 + (1 - age / .3) * .25 : 1, a = msg.t < .4 ? msg.t / .4 : Math.min(1, age / .12);
    x.font = `800 14px ${FONT}`;
    // Umbruch nach Breite; Chinesisch darf zwischen allen Zeichen umbrechen
    const rows = [];
    for (const item of msg.body) { // jeder Satz beginnt in einer neuen Zeile
      rows.push("");
      for (const w of tr(item).match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+\s*|\s+/g) || []) { if (rows.at(-1) && x.measureText(rows.at(-1) + w).width > 520) rows.push(""); rows[rows.length - 1] += w; }
    }
    // Nur so breit wie nötig, und dort, wo kein Affe darunter liegt
    const widest = Math.max(...rows.map(r => x.measureText(r).width));
    x.font = `900 22px ${FONT}`;
    const bw = Math.max(widest, x.measureText(tr(msg.title)).width) + 36, bh = 38 + rows.length * 17;
    msg.y ??= cardTop(bw, bh);
    const y = msg.y, mid = y + bh / 2;
    x.save(); x.globalAlpha = a * .93; x.translate(W / 2, mid); x.scale(pop, pop); x.translate(-W / 2, -mid);
    plate(W / 2 - bw / 2, y, bw, bh, 14, "30,26,90");
    x.textAlign = "center"; x.lineJoin = "round"; x.lineWidth = 5; x.strokeStyle = "#7a1020"; x.strokeText(tr(msg.title), W / 2, y + 26);
    const tg = x.createLinearGradient(0, y + 8, 0, y + 28); tg.addColorStop(0, "#fff6a8"); tg.addColorStop(1, "#ffb020"); x.fillStyle = tg; x.fillText(tr(msg.title), W / 2, y + 26);
    rows.forEach((r, i) => text(r.trim(), W / 2, y + 44 + i * 17, 14));
    x.restore();
  }
}
// Oben unter der Uhr, über der Waffenleiste oder dazwischen: die erste freie Höhe gewinnt
function cardTop(bw, bh) {
  const tops = [44, H - 72 - bh, (H - bh) / 2];
  const covered = y => gorillas.filter(g => !g.dead && Math.abs(g.x - W / 2) < bw / 2 + 24 && g.y > y - 6 && g.y - 70 < y + bh).length;
  return tops.reduce((best, y) => covered(y) < covered(best) ? y : best);
}
