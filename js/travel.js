"use strict";
/* ---------- Reisen zwischen den Städten: Flugzeug, Schiff oder Zug ---------- */
// Eine durchgehende Einstellung: links zieht die alte Stadt davon, rechts kommt die neue ins Bild.
// Aufruf zum Ansehen: index.html?level=5&scene=travel (Reise nach Level 5)
// Burg, Mond und Mars haben ihre eigenen Sequenzen in scenes.js.
// Nach Singapur mit dem Schiff: Vor der Skyline von New York fliegt kein Flugzeug
const TRAVEL = { sg: "ship", ldn: "plane", par: "train", ber: "train", haj: "train", tyo: "plane", dxb: "plane", rio: "ship", cai: "plane", skp: "plane", winter: "train" };
const TRIP = 9; // Sekunden
const PEAKSNOW = ["#ffffff", "#c9dbef"];

const wrapX = (v, span) => ((v % span) + span) % span;
const oval = (px, py, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(px, py, rx, ry, 0, 0, 7); x.fill(); };
function heaven(stops, sunX, sunY) {
  rect(0, 0, W, H, grad(0, 0, 0, 430, stops));
  const g = x.createRadialGradient(sunX, sunY, 10, sunX, sunY, 210);
  g.addColorStop(0, "#fff6c8ee"); g.addColorStop(.18, "#ffe08a88"); g.addColorStop(1, "#ffd06000");
  circle(sunX, sunY, 210, g); circle(sunX, sunY, 32, "#fffbe0");
}
// Wolke mit schattiger Unterseite und hellem Rand
function puff(px, py, s, alpha = 1) {
  x.save(); x.translate(px, py); x.scale(s, s); x.globalAlpha = alpha;
  const blobs = [[-42, 6, 20], [-18, -6, 29], [16, -12, 33], [46, 3, 22], [10, 8, 26]];
  for (const [a, b, r] of blobs) circle(a, b + 7, r, "#b7cbe8");
  for (const [a, b, r] of blobs) circle(a, b, r, "#eef4fd");
  for (const [a, b, r] of blobs) circle(a - 3, b - 5, r * .66, "#ffffff");
  x.restore();
}
function cloudBand(t, speed, n, y0, spread, s, alpha) {
  for (let i = 0; i < n; i++) puff(wrapX(i * 313 - t * speed * (1 + i % 3 * .3), W + 340) - 170, y0 + i * 71 % spread, s * (.75 + i % 3 * .2), alpha);
}
// Höhenzug, der sich nahtlos verschieben lässt
function ridge(off, base, amp, top, bottom) {
  x.fillStyle = grad(0, base - amp, 0, base + 80, [top, bottom]); x.beginPath(); x.moveTo(0, H);
  for (let px = 0; px <= W + 8; px += 8) { const u = (px + off) * .0062; x.lineTo(px, base - amp * (.55 + .3 * Math.sin(u) + .15 * Math.sin(u * 2.7 + 1))); }
  x.lineTo(W, H); x.fill();
}
// Stadt: Wahrzeichen im Dunst, davor bunte Häuser in den Farben der Stadt, um dx verschoben
function cityView(i, dx, base) {
  if (dx < -W || dx > W) return;
  const c = CITIES[i];
  x.save(); x.translate(dx, 0);
  x.save(); x.translate(0, base - 470);
  if (c.id === "winter") for (const [px, top, w] of [[230, 170, 170], [470, 215, 170], [740, 150, 190]]) peak(px, top, w, "#8fa8c2", "#748eac", PEAKSNOW, .34); // Alpen
  still("lm" + c.id, () => x.drawImage(landmarkArt(c.id, false), 0, 0, W, H));
  if (c.id === "winter") path(grad(0, 320, 0, 470, ["#f6fafd", "#cddbe8"]), () => { x.moveTo(60, H); x.bezierCurveTo(170, 320, 330, 318, 500, 326); x.bezierCurveTo(680, 318, 800, 330, 900, H); }); // verschneiter Hang, auf dem die Tannen stehen
  x.restore();
  for (let k = 0, px = 170; px < 800; k++) {
    const w = 38 + (k * 29 + i * 7) % 26, h = 38 + (k * 53 + i * 31) % (Math.abs(px - 480) < 90 ? 34 : 96), y = base - h, col = c.base[k % c.base.length];
    rect(px, y, w, h + 40, col);
    rect(px, y, w, h + 40, grad(px, 0, px + w, 0, ["#ffffff38", "#00000000", "#00000055"]));
    rect(px - 2, y - 5, w + 4, 6, c.roof); rect(px - 2, y + 1, w + 4, 2, "#00000040");
    for (let wy = y + 9; wy < base - 8; wy += 15) for (let wx = px + 6; wx < px + w - 9; wx += 13) {
      rect(wx, wy, 7, 9, (wx * 7 + wy * 13 | 0) % 5 < 2 ? "#ffe08a" : "#27305a"); rect(wx, wy, 7, 2, "#ffffff55");
    }
    px += w + 4;
  }
  x.restore();
}
function tree(px, py, s) {
  x.save(); x.translate(px, py); x.scale(s, s);
  oval(0, 2, 26, 6, "#00000030");
  path("#6a4632", () => { x.moveTo(-4, 0); x.lineTo(-2, -34); x.lineTo(3, -34); x.lineTo(5, 0); });
  for (const [a, b, r, c] of [[-14, -40, 17, "#2f6a40"], [13, -42, 18, "#2f6a40"], [0, -56, 22, "#3f8a4c"], [-8, -52, 14, "#57a85c"], [-11, -58, 7, "#8ccc74"]]) circle(a, b, r, c);
  x.restore();
}
function birds(t, px, py) {
  for (let i = 0; i < 4; i++) { const bx = px + i * 38 + Math.sin(t + i) * 9, by = py + i % 2 * 18 + Math.cos(t * 1.4 + i) * 6, f = Math.sin(t * 8 + i) * 6; line([[bx - 10, by - f], [bx, by], [bx + 10, by - f]], "#2c3550", 2.2); }
}

// Kreuzfahrtschiff; Nullpunkt an der Wasserlinie, die Affen stehen an der Reling
function liner(px, py, t) {
  x.save(); x.translate(px, py + Math.sin(t * 2) * 4); x.rotate(Math.sin(t * 2 + 1) * .016); x.scale(1.35, 1.35);
  line([[-150, -34], [-150, -150]], "#7a828f", 3); line([[-150, -150], [-40, -96]], "#3b4152", 1); line([[-150, -150], [-182, -34]], "#3b4152", 1);
  for (let k = 0; k < 6; k++) { const a = .1 + k * .14, fx = mix(-150, -40, a), fy = mix(-150, -96, a); poly([[fx, fy], [fx + 11, fy + 5], [fx + 1 + Math.sin(t * 7 + k) * 2, fy + 15]], ["#e8333f", "#ffd23a", "#3d9adf"][k % 3]); }
  for (const [dx, i] of [[-40, 0], [45, 1]]) {
    for (let k = 0; k < 8; k++) { const a = wrapX(t * .6 + k / 8 + i * .07, 1), r = 9 + a * 26; circle(dx + 16 - a * 190, -152 - a * 62, r, `rgba(150,150,172,${.5 * (1 - a)})`); circle(dx + 12 - a * 190, -157 - a * 62, r * .7, `rgba(240,238,246,${.75 * (1 - a)})`); }
    path(grad(dx - 2, 0, dx + 38, 0, ["#9a1526", "#ff5a6c", "#d82c40", "#6e101e"]), () => { x.moveTo(dx - 2, -92); x.lineTo(dx + 5, -150); x.lineTo(dx + 37, -150); x.lineTo(dx + 36, -92); });
    rect(dx + 4, -154, 34, 12, grad(dx + 4, 0, dx + 38, 0, ["#2a2d36", "#6a7080", "#15171d"])); rect(dx + 2, -128, 34, 7, "#ffffffdd");
  }
  const white = (y, h) => grad(0, y, 0, y + h, ["#ffffff", "#e8edf6", "#aeb8ca"]);
  path(white(-96, 34), () => x.roundRect(-92, -96, 176, 34, [12, 22, 0, 0]));
  path(white(-66, 42), () => x.roundRect(-132, -66, 254, 42, [8, 26, 0, 0]));
  for (let i = 0; i < 9; i++) { rect(-78 + i * 17, -88, 11, 13, "#1d3060"); rect(-78 + i * 17, -88, 11, 4, "#8fd0ff"); }
  for (let i = 0; i < 10; i++) { circle(-114 + i * 24, -45, 7, "#8a93a8"); circle(-114 + i * 24, -45, 5.4, "#1d3060"); circle(-116 + i * 24, -47, 1.8, "#bfe6ff"); }
  rect(-96, -100, 186, 5, "#c9d0dd");
  for (const bx of [-118, 84]) { path(grad(0, -82, 0, -64, ["#ffb04a", "#d8641c"]), () => { x.moveTo(bx - 4, -78); x.lineTo(bx + 34, -78); x.quadraticCurveTo(bx + 28, -62, bx + 4, -64); }); rect(bx - 4, -82, 38, 5, "#f4f6fa"); }
  actor(0, -150, -30, 1.2); actor(1, 150, -34, 1.2);
  for (let i = -178; i <= 182; i += 18) line([[i, -34], [i, -18]], "#f4f6fa", 1.8);
  line([[-180, -34], [186, -34]], "#ffffff", 3); line([[-180, -26], [186, -26]], "#c9d0dd", 1.5);
  const hull = () => { x.moveTo(-188, -18); x.lineTo(224, -24); x.quadraticCurveTo(200, 24, 158, 50); x.lineTo(-152, 50); x.quadraticCurveTo(-184, 30, -188, -18); };
  path(grad(0, -24, 0, 50, ["#4a5474", "#222840", "#12162a"]), hull);
  x.save(); x.beginPath(); hull(); x.clip();
  rect(-200, 30, 440, 24, grad(0, 30, 0, 50, ["#d82c40", "#7a1422"])); rect(-200, 28, 440, 3, "#ffffffcc");
  path("#ffffff22", () => { x.moveTo(-190, -16); x.lineTo(226, -22); x.lineTo(214, -6); x.lineTo(-186, 2); });
  for (let i = -170; i < 190; i += 40) line([[i, -20], [i + 4, 48]], "#00000030", 1);
  x.restore();
  line([[-186, -16], [222, -22]], "#ffd23a", 3);
  for (let i = 0; i < 11; i++) { circle(-148 + i * 25, -1, 4, "#c9a227"); circle(-148 + i * 25, -1, 2.8, "#ffe9a0"); }
  text("MS BANANA", 40, 21, 17, "#ffe45c");
  circle(186, 4, 4, "#aeb8ca"); line([[186, 6], [186, 24]], "#aeb8ca", 3); line([[176, 18], [186, 26], [196, 18]], "#aeb8ca", 3);
  x.restore();
}
function sea(t, top, colors, foam, speed, amp) {
  x.fillStyle = grad(0, top - amp, 0, H, colors); x.beginPath(); x.moveTo(0, H);
  const crest = px => top + Math.sin((px + t * speed) * .034) * amp + Math.sin((px + t * speed * 1.6) * .083) * amp * .35;
  for (let px = 0; px <= W + 12; px += 12) x.lineTo(px, crest(px));
  x.lineTo(W, H); x.fill();
  for (let px = 0; px < W; px += 12) if (Math.sin((px + t * speed) * .034) < -.8) line([[px, crest(px) + 1], [px + 12, crest(px + 12) + 1]], foam, 2.5);
  for (let i = 0; i < 16; i++) { const px = wrapX(i * 149 - t * speed * 1.3, W + 80) - 40, py = top + 22 + i * 37 % Math.max(30, H - top - 40); line([[px, py], [px + 14 + i % 4 * 9, py]], foam, 1.6); }
}

// Schnellzug: Triebkopf mit spitzer Nase und zwei Wagen, hinter je einem Fenster sitzt ein Affe
function train(px, py, t, rolling) {
  x.save(); x.translate(px, py + (rolling ? Math.sin(t * 38) * .7 : 0)); x.scale(1.35, 1.35);
  oval(-20, -1, 320, 7, "#00000040");
  const body = grad(0, -98, 0, -16, ["#dfe5ee", "#ffffff", "#f2f4f9", "#98a2b8"]), red = grad(0, -38, 0, -28, ["#ff5a6c", "#b01c2e"]);
  const wheels = dx => {
    rect(dx - 14, -19, 56, 7, "#2a2e38");
    for (const d of [dx, dx + 28]) { circle(d, -10, 11, "#1a1c24"); circle(d, -10, 8, "#6a7386"); circle(d, -10, 3, "#dfe5ee"); const a = rolling ? t * 17 : 0; for (const o of [0, 1.57]) line([[d - Math.cos(a + o) * 7, -10 - Math.sin(a + o) * 7], [d + Math.cos(a + o) * 7, -10 + Math.sin(a + o) * 7]], "#2a2e38", 1.4); }
  };
  const pane = (wx, w) => { path("#8a93a8", () => x.roundRect(wx - 2, -82, w + 4, 40, 9)); path(grad(0, -80, 0, -44, ["#16244a", "#3a62a0"]), () => x.roundRect(wx, -80, w, 36, 8)); };
  const glare = (wx, w) => path("#ffffff33", () => { x.moveTo(wx + w * .12, -80); x.lineTo(wx + w * .42, -80); x.lineTo(wx + w * .18, -44); x.lineTo(wx, -44); x.lineTo(wx, -64); });
  [-338, -134].forEach((cx0, i) => {
    wheels(cx0 + 24); wheels(cx0 + 138);
    path(body, () => x.roundRect(cx0, -96, 196, 80, 13));
    path("#c5ccda", () => x.roundRect(cx0 + 12, -102, 172, 9, 5));
    rect(cx0, -37, 196, 9, red); rect(cx0, -26, 196, 2, "#23407a");
    for (const wx of [cx0 + 10, cx0 + 152]) { pane(wx, 34); glare(wx, 34); }
    const wx = cx0 + 60; pane(wx, 76);
    x.save(); x.beginPath(); x.roundRect(wx, -80, 76, 36, 8); x.clip(); rect(wx, -80, 76, 36, "#ffe9b055"); actor(i, wx + 38, -12 + Math.sin(t * 5 + i * 2), 1.25); x.restore();
    glare(wx, 76);
    rect(cx0 + 196, -74, 8, 50, grad(cx0 + 196, 0, cx0 + 204, 0, ["#23262f", "#6a7080", "#23262f"]));
  });
  line([[-250, -100], [-228, -122], [-250, -142]], "#3b4152", 2.5); line([[-266, -142], [-234, -142]], "#3b4152", 3.5); // Stromabnehmer
  wheels(96); wheels(182);
  const nose = () => { x.moveTo(70, -96); x.lineTo(166, -96); x.bezierCurveTo(232, -94, 276, -56, 284, -32); x.quadraticCurveTo(286, -16, 262, -16); x.lineTo(70, -16); };
  path(body, nose);
  x.save(); x.beginPath(); nose(); x.clip(); rect(70, -37, 230, 9, red); rect(70, -26, 230, 2, "#23407a"); path("#ffffff88", () => { x.moveTo(70, -92); x.lineTo(166, -92); x.quadraticCurveTo(220, -90, 250, -62); x.quadraticCurveTo(214, -82, 166, -84); x.lineTo(70, -84); }); x.restore();
  path(grad(190, -86, 250, -46, ["#3a62a0", "#0d1633"]), () => { x.moveTo(190, -86); x.quadraticCurveTo(230, -80, 254, -52); x.lineTo(200, -52); x.quadraticCurveTo(190, -54, 190, -62); });
  line([[198, -81], [226, -62]], "#ffffffaa", 2);
  for (let k = 0; k < 2; k++) { pane(84 + k * 46, 36); glare(84 + k * 46, 36); }
  stencil("APE RAIL", 126, -18, 10);
  const beam = x.createRadialGradient(276, -30, 2, 276, -30, 80); beam.addColorStop(0, "#fff6b0cc"); beam.addColorStop(1, "#fff6b000");
  circle(276, -30, 80, beam); oval(272, -30, 5, 4, "#fffbe0");
  x.restore();
}

SCENES.travel = {
  dur: TRIP,
  cues: [
    [.5, () => { const v = TRAVEL[CITIES[wins].id]; if (v === "ship") tone(110, 100, .9, "sawtooth", .08); else if (v === "train") { tone(660, 660, .18, "square", .05); setTimeout(() => tone(520, 520, .3, "square", .05), 200); } else tone(200, 520, 1.1, "sawtooth", .04); }],
    [7, () => tone(880, 880, .25, "triangle", .08)],
  ],
  draw(t) {
    const to = CITIES[wins], how = TRAVEL[to.id] || "plane", from = Math.max(0, wins - (["hosp", "mall"].includes(CITIES[wins - 1]?.id) ? 2 : 1)); // abgereist wird aus der Stadt, nicht aus dem Krankenhaus
    const go = seg(t, .6, 7.4), dist = go * 2200; // Strecke: erst anfahren, dann abbremsen
    if (how === "ship") {
      heaven(["#27498f", "#6f8fd0", "#f7b98a", "#ffd9a0"], 790, 300);
      cloudBand(t, 16, 5, 80, 130, 1, .95);
      cityView(from, -dist * .55, 392); cityView(wins, (2200 - dist) * .55, 392);
      birds(t, wrapX(700 - t * 60, W + 200) - 100, 150);
      sea(t, 388, ["#4f93b8", "#245a86"], "#dff3ff77", 40, 5);
      for (let i = 0; i < 22; i++) rect(790 - 34 + Math.sin(t * 3 + i * 2) * 20 - i, 394 + i * 6, 60 - i * 2 + i % 3 * 8, 2, "#ffe7a0aa"); // Sonne auf dem Wasser
      const sx = mix(400, 520, go);
      liner(sx, 434, t);
      sea(t, 468, ["#2f74a4", "#10335a"], "#f0fbffbb", 190, 9);
      for (let i = 0; i < 26; i++) { const k = wrapX(t * 1.7 + i * .137, 1); circle(sx + 285 - k * 90 - i % 5 * 6, 468 - Math.sin(k * Math.PI) * (26 + i % 4 * 8), 3.5 - k * 2, "#f4fcffdd"); } // Gischt am Bug
      for (let i = 0; i < 30; i++) { const k = wrapX(t * .8 + i * .091, 1); oval(sx - 250 - k * 260, 472 + i % 5 * 5, 16 + k * 16, 4, `rgba(240,251,255,${.6 * (1 - k)})`); } // Kielwasser
    } else if (how === "train") {
      heaven(["#3f7fce", "#8cc0ea", "#ffe0b0", "#ffe9c4"], 800, 110);
      cloudBand(t, 18, 5, 90, 110, .9, .95);
      for (let i = 0; i < 6; i++) peak(wrapX(i * 270 - dist * .12, 1620) - 300, 190 + i * 37 % 80, 210, i % 2 ? "#9ab4d4" : "#8aa6ca", i % 2 ? "#7f9bc0" : "#7090b8", PEAKSNOW, .26);
      cityView(from, -dist * .55, 390); cityView(wins, (2200 - dist) * .55, 390);
      ridge(dist * .8, 420, 54, "#7fbc62", "#4c8a48");
      for (let i = 0; i < 9; i++) tree(wrapX(i * 213 - dist * 1.2, 1917) - 100, 424 + i * 7 % 14, .75 + i % 3 * .14);
      rect(0, 436, W, 104, grad(0, 436, 0, H, ["#6fae55", "#2f5e38"]));
      for (let i = 0; i < 9; i++) { const px = wrapX(i * 240 - dist * 2.5, 2160) - 200; line([[px, 478], [px, 262]], "#59606e", 5); line([[px, 272], [px + 34, 272]], "#59606e", 3); }
      line([[0, 272], [W, 272]], "#3b415299", 1.5);
      path("#8d8088", () => { x.moveTo(-10, 500); x.lineTo(0, 470); x.lineTo(W, 470); x.lineTo(W + 10, 500); });
      for (let i = 0; i < 90; i++) rect(wrapX(i * 37.7 - dist * 2.5, W + 40) - 20, 474 + i * 11 % 22, 4, 3, i % 2 ? "#a89ca4" : "#6a5e66");
      for (let i = 0; i < 30; i++) rect(wrapX(i * 36 - dist * 2.5, 1080) - 60, 472, 13, 10, "#4a3a34");
      rect(0, 471, W, 4, "#e8ecf4"); rect(0, 475, W, 2, "#59606e");
      const tx = mix(450, 525, go), rolling = t > .6 && t < 7.4;
      train(tx, 473, t, rolling);
      if (rolling) for (let i = 0; i < 9; i++) { const px = wrapX(i * 131 - t * 900, W + 200) - 100; line([[px, 320 + i * 17 % 120], [px + 60 + i % 3 * 30, 320 + i * 17 % 120]], "#ffffff55", 2); }
      for (let i = 0; i < 14; i++) { const px = wrapX(i * 97 - dist * 4.5, 1358) - 190; for (const [a, b, r, c] of [[0, 0, 22, "#2c5a34"], [20, 8, 17, "#376c3a"], [-19, 9, 16, "#376c3a"]]) circle(px + a, 540 + b - i % 3 * 8, r, c); }
    } else {
      const up = seg(t, .6, 2.4), down = seg(t, 6, 8.4), h = up * (1 - down);
      heaven(["#1d4fa8", "#4f8fdc", "#a8d4f4", "#ffe6c0"], 810, 100);
      for (let i = 0; i < 6; i++) peak(wrapX(i * 270 - dist * .1, 1620) - 300, 260 + i * 37 % 70, 220, i % 2 ? "#9ab4d4" : "#8aa6ca", i % 2 ? "#7f9bc0" : "#7090b8", PEAKSNOW, .26);
      cloudBand(t, 45, 6, 130, 200, .8, .9);
      cityView(from, -dist * .55, 440); cityView(wins, (2200 - dist) * .55, 440);
      ridge(dist * .9, 462, 30, "#7fbc62", "#3f7a44");
      rect(0, 452, W, 88, grad(0, 452, 0, H, ["#5f9a50", "#2c5434"]));
      for (const [dx, edge] of [[-dist * 1.4, 0], [(2200 - dist) * 1.4, 1]]) {
        if (dx > W || dx < -W) continue;
        rect(dx, 462, W, 40, grad(0, 462, 0, 502, ["#6a687a", "#3e3c4c"]));
        for (let i = 0; i < 11; i++) rect(dx + i * 90 + edge * 20, 480, 45, 4, "#f4efd8");
        for (let i = 0; i < 25; i++) { const on = (i + (t * 6 | 0)) % 3 === 0; circle(dx + i * 40, 463, on ? 4 : 2.5, on ? "#fff6a0" : "#c9a227"); circle(dx + i * 40, 501, 2.5, "#c9a227"); }
        const towerX = dx + (edge ? 830 : 90);
        rect(towerX - 9, 350, 18, 112, grad(towerX - 9, 0, towerX + 9, 0, ["#f4f6fa", "#9aa3b5"]));
        path("#c3cad8", () => { x.moveTo(towerX - 28, 328); x.lineTo(towerX + 28, 328); x.lineTo(towerX + 18, 352); x.lineTo(towerX - 18, 352); });
        rect(towerX - 25, 332, 50, 10, "#2a4a7a"); rect(towerX - 30, 323, 60, 6, "#d6263a"); line([[towerX, 323], [towerX, 304]], "#59606e", 2); circle(towerX, 303, 3, t % 1 < .5 ? "#ff5a6e" : "#7a2a36");
      }
      const px = mix(350, 500, go), py = mix(318, 228 + Math.sin(t * 2.4) * 8, h);
      oval(px, 488, 250 * (1 - h * .5), 9 * (1 - h * .5), `rgba(0,0,0,${.32 * (1 - h)})`);
      for (let i = 0; i < 24; i++) { const k = (i + 1) / 24; circle(px - 255 - k * 330, py + 12 - (py - 200) * k * .2 + Math.sin(i + t * 3) * 2, 7 + k * 15, `rgba(255,255,255,${.55 * h * (1 - k)})`); } // Kondensstreifen
      airliner(px, py, 1.7, true);
      cloudBand(t, 420 * h, 3, 455, 60, 1.1, .65 * h);
    }
    const title = `${tr(["cities", from])}  ➜  ${tr(["cities", wins])}`;
    if (t < 7) { x.save(); x.globalAlpha = fade(t, .2, 7); x.font = `400 26px ${TITLE}`; const w = x.measureText(title).width + 56; plate(W / 2 - w / 2, 28, w, 48, 24, "255,122,26"); text(title, W / 2, 61, 26, "#ffffff"); x.restore(); }
    caption(tr("trip_" + to.id), fade(t, 2.2, TRIP));
  },
};

// Spruch zum Reiseziel
Object.assign(TEXTS.de, {
  trip_sg: "Seeweg nach Singapur. Seekrank sein spart das Essen.",
  trip_ldn: "Economy, Mittelsitz. Bruno darf die Armlehne nicht haben.",
  trip_par: "Unter dem Kanal durch. Endlich Dunkelheit ohne Stromrechnung.",
  trip_ber: "Paris–Berlin, direkt. Die Koffer reisen getrennt, vermutlich für immer.",
  trip_haj: "Nach Hannover: 3 Stunden Verspätung. Niemand hat es eilig.",
  trip_tyo: "Langstrecke. Der Bordfilm ist eine Doku über Abrissbirnen.",
  trip_dxb: "Zollkontrolle: 400 Bananen als „Eigenbedarf“ durchgewunken.",
  trip_rio: "Drei Wochen auf See. Der Kapitän wirkt seit Tag zwei sehr müde.",
  trip_cai: "Notausgang ist hinten. Bei Affen an Bord auch vorne, links und oben.",
  trip_skp: "Kairo–Skopje. Im Frachtraum: noch eine Statue.",
  trip_winter: "Nachtzug in den Schnee. Geschlafen hat nur der Lokführer.",
});
Object.assign(TEXTS.en, {
  trip_sg: "By sea to Singapore. Being seasick saves on meals.",
  trip_ldn: "Economy, middle seat. Bruno does not get the armrest.",
  trip_par: "Under the Channel. Finally, darkness without a power bill.",
  trip_ber: "Paris to Berlin, direct. The luggage travels separately, probably forever.",
  trip_haj: "To Hanover: 3 hours late. Nobody is in a hurry.",
  trip_tyo: "Long haul. The inflight movie is about wrecking balls.",
  trip_dxb: "Customs waved through 400 bananas as “personal use”.",
  trip_rio: "Three weeks at sea. The captain has looked tired since day two.",
  trip_cai: "Emergency exit is at the back. With apes aboard, also front, side and roof.",
  trip_skp: "Cairo to Skopje. In the hold: yet another statue.",
  trip_winter: "Night train into the snow. Only the driver got any sleep.",
});
Object.assign(TEXTS.fr, {
  trip_sg: "Singapour par la mer. Le mal de mer, ça économise les repas.",
  trip_ldn: "Classe éco, siège du milieu. Bruno n’aura pas l’accoudoir.",
  trip_par: "Sous la Manche. Enfin le noir sans facture d’électricité.",
  trip_ber: "Paris–Berlin direct. Les valises voyagent à part, sans doute pour toujours.",
  trip_haj: "Vers Hanovre : 3 heures de retard. Personne n’est pressé.",
  trip_tyo: "Long-courrier. Le film à bord parle de boules de démolition.",
  trip_dxb: "La douane laisse passer 400 bananes : « consommation personnelle ».",
  trip_rio: "Trois semaines en mer. Le capitaine a l’air fatigué depuis le deuxième jour.",
  trip_cai: "Issue de secours à l’arrière. Avec des singes, aussi devant, sur les côtés et au toit.",
  trip_skp: "Le Caire–Skopje. En soute : encore une statue.",
  trip_winter: "Train de nuit vers la neige. Seul le conducteur a dormi.",
});
Object.assign(TEXTS.es, {
  trip_sg: "A Singapur por mar. Con mareo se ahorra en comidas.",
  trip_ldn: "Turista, asiento del medio. Bruno no se queda el reposabrazos.",
  trip_par: "Bajo el Canal. Por fin oscuridad sin factura de la luz.",
  trip_ber: "París–Berlín, directo. Las maletas viajan aparte, quizá para siempre.",
  trip_haj: "A Hannover: 3 horas de retraso. Nadie tiene prisa.",
  trip_tyo: "Vuelo largo. La película trata de bolas de demolición.",
  trip_dxb: "La aduana deja pasar 400 plátanos como «consumo propio».",
  trip_rio: "Tres semanas en alta mar. El capitán parece cansado desde el segundo día.",
  trip_cai: "Salida de emergencia atrás. Con simios a bordo, también delante, al lado y arriba.",
  trip_skp: "El Cairo–Skopie. En la bodega: otra estatua más.",
  trip_winter: "Tren nocturno a la nieve. Solo durmió el maquinista.",
});
Object.assign(TEXTS.zh, {
  trip_sg: "走海路去新加坡。晕船能省饭钱。",
  trip_ldn: "经济舱中间座。扶手可不归布鲁诺。",
  trip_par: "穿过海峡隧道。终于有了不花电费的黑暗。",
  trip_ber: "巴黎直达柏林。行李单独旅行，大概永远不回来了。",
  trip_haj: "开往汉诺威：晚点3小时。反正没人着急。",
  trip_tyo: "长途航班。机上电影讲的是拆楼铁球。",
  trip_dxb: "海关放行400根香蕉，理由是“自己吃”。",
  trip_rio: "海上三周。船长从第二天起就很累了。",
  trip_cai: "紧急出口在后面。有猩猩登机时，前面、侧面和屋顶也算。",
  trip_skp: "开罗飞往斯科普里。货舱里又是一座雕像。",
  trip_winter: "开往雪地的夜车。只有司机睡着了。",
});
