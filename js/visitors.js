"use strict";
/* ---------- Besucher vor dem Märchenschloss ---------- */
// Jede Figur schaut nach links zu den Affen; Nullpunkt zwischen den Füßen, etwa 85 hoch.
// at: Standplatz, row: 0 hinten, 1 vorn, s: Größe
const VISITORS = [
  { kind: "guide", at: 752, row: 0, s: 1.12, skin: ["#f6cfa8", "#d99c72"], hair: "#5a3420", top: ["#3f9a6a", "#256a48"], legs: "#39425e", shoe: "#6a4630", belly: 1 },
  { kind: "selfie", at: 846, row: 0, s: 1.2, skin: ["#a8704a", "#7a4a2e"], hair: "#1e1718", top: ["#f2ede0", "#c4bcae"], legs: "#4a6a9a", shoe: "#e8e8ee", belly: 0 },
  { kind: "map", at: 934, row: 0, s: 1.14, skin: ["#ffdcc0", "#e2a684"], hair: "#c2502a", top: ["#f2b632", "#c27f18"], legs: null, shoe: "#8a3a2a", belly: 0 },
  { kind: "kid", at: 847, row: 1, s: .78, skin: ["#ffdcbc", "#e0a880"], hair: "#d9a544", top: ["#e0503f", "#a42c28"], legs: "#3a5a9a", shorts: true, shoe: "#f4f4f4", belly: 0 },
  { kind: "dad", at: 796, row: 1, s: 1.2, skin: ["#ffcfa6", "#de956a"], hair: "#6a4a30", top: ["#2f8fc4", "#1c5f90"], legs: "#c8b48a", shorts: true, shoe: "#7a5232", belly: 7 },
  { kind: "granny", at: 900, row: 1, s: 1.08, skin: ["#f8d8c0", "#d8a78a"], hair: "#dfe2ea", top: ["#9a62b8", "#683a86"], legs: null, shoe: "#4a3a52", belly: 3 },
];
function visitor(v, px, base, t, i, walking) {
  const gait = Math.sin(t * 11 + i * 1.7), step = walking ? gait * 7 : 0, k = v.kind, breathe = Math.sin(t * 2.4 + i) * .5;
  const limb = (pts, c, w) => { line(pts, INK, w + 2.6); line(pts, c, w); };
  const shape = (c, fn, w = 1.5) => { path(c, fn); x.strokeStyle = INK; x.lineWidth = w; x.lineJoin = "round"; x.stroke(); };
  const skin = v.skin[0], flesh = grad(-9, 0, 9, 0, v.skin), cloth = grad(-11, 0, 12, 0, v.top);
  const hand = (a, b) => { circle(a, b, 3.5, INK); circle(a, b, 2.5, skin); };
  oval(px, base + 1, 17 * v.s, 3.6 * v.s, "#00000038");
  x.save(); x.translate(px, base - (walking ? Math.abs(gait) * 2.5 : 0)); x.scale(v.s, v.s); x.lineCap = "round";

  // Beine und Schuhe
  for (const d of [1, -1]) {
    const fx = d * 4.6 + d * step, kx = d * 4.4 + d * step * .3 - 1, bare = v.shorts || !v.legs;
    limb([[d * 3.6, -30], [kx, -16], [fx, -4]], bare ? v.skin[d > 0 ? 1 : 0] : v.legs, 5);
    if (v.shorts) limb([[d * 3.6, -30], [kx, -18]], v.legs, 7.5);
    if (k === "dad") { rect(fx - 2.7, -10, 5.4, 6, "#f8f8f4"); rect(fx - 2.7, -8.6, 5.4, 1, "#d6404c"); } // Socken in Sandalen
    shape(v.shoe, () => { x.moveTo(fx + 4, -4.5); x.lineTo(fx - 2, -5); x.quadraticCurveTo(fx - 8, -3.6, fx - 8, 0); x.lineTo(fx + 4, 0); }, 1.2);
    if (k === "dad") line([[fx - 5, -2.6], [fx + 3, -2.6]], "#f8f8f4", 1.2);
  }
  // was hinter dem Körper liegt
  if (k === "selfie" || k === "kid") { const c = k === "kid" ? ["#ffd23f", "#d39a1a"] : ["#e07a2a", "#a04a16"]; shape(grad(6, 0, 19, 0, c), () => x.roundRect(5, -56, 13, 23, 5)); rect(9, -46, 7.5, 8, "#00000026"); line([[9, -49], [16, -49]], "#00000055", 1); }
  if (k === "guide") { // Fähnchen, dem alle folgen müssen
    const w = Math.sin(t * 5) * 2.5; limb([[6, -53], [13, -66], [12, -81]], v.top[1], 4.6); line([[12, -76], [13, -118]], INK, 3); line([[12, -76], [13, -118]], "#d8c8a0", 1.5);
    shape("#ffd23f", () => { x.moveTo(13, -118); x.quadraticCurveTo(22, -122 + w, 33, -116 + w); x.lineTo(32, -103 + w); x.quadraticCurveTo(22, -108 + w, 13, -104); }, 1.3); circle(22, -111 + w * .7, 3.4, "#d6404c"); hand(12, -82);
  }
  if (k === "map" || k === "granny") limb([[6, -53], [12, -43], [k === "map" ? 2 : 11, -36]], skin, 4.2);
  if (k === "kid" || k === "dad" || k === "selfie") limb([[7, -53], [12, -43], [k === "selfie" ? 9 : 11, -34]], skin, 4.2);
  if (k === "granny") { line([[8, -38], [12, -27], [17, -38]], INK, 1.6); shape(grad(5, 0, 20, 0, ["#b8463a", "#6a1e22"]), () => x.roundRect(5, -28, 15, 12, 3)); rect(11, -27, 3, 3, "#ffd970"); } // Handtasche

  // Rumpf
  const b = v.belly, torso = () => {
    x.moveTo(-6, -58); x.quadraticCurveTo(-11, -57, -11 - b * .3, -50); x.quadraticCurveTo(-12 - b, -40, -9 - b * .6, -30);
    if (v.legs) x.lineTo(9, -30); else { x.quadraticCurveTo(-13, -22, -14 + step * .3, -14); x.quadraticCurveTo(0, -11, 14 + step * .3, -14); x.quadraticCurveTo(11, -24, 9, -31); }
    x.quadraticCurveTo(11, -42, 11, -50); x.quadraticCurveTo(11, -57, 6, -58); x.closePath();
  };
  shape(cloth, torso);
  x.save(); x.beginPath(); torso(); x.clip();
  if (k === "dad") for (let q = 0; q < 11; q++) { const a = [-13, 5, -3, -9, 9][q % 5] + hash(q) * 3, c = -55 + q * 2.4; for (let m = 0; m < 5; m++) circle(a + Math.cos(m * 1.257) * 2, c + Math.sin(m * 1.257) * 2, 1.35, q % 2 ? "#ffe45c" : "#ff8fa0"); circle(a, c, 1, "#fff"); }
  if (k === "granny") { for (let q = 0; q < 20; q++) circle(-14 + hash(q + 8) * 28, -55 + hash(q + 31) * 42, 1.4, q % 2 ? "#ffe9f4" : "#ffc24a"); rect(-16, -34, 32, 2.4, "#4a2462"); }
  if (k === "selfie") for (let y = -54; y < -30; y += 5) rect(-16, y, 32, 2.2, "#c8404a");
  if (k === "map") { rect(-16, -34, 32, 2.6, "#8a4a14"); for (let q = -12; q < 14; q += 6) line([[q * .6, -31], [q * 1.2, -12]], "#8a4a1455", 1); }
  if (k === "guide") { line([[-5, -58], [-4, -44], [1, -58]], "#ffd23f", 1.4); rect(-8, -45, 8, 6, "#fffdf2"); rect(-7, -43.5, 3, 3, "#8aa0c0"); rect(-3.4, -43, 2.6, 1, "#555"); }
  if (k === "kid") { circle(-2, -45, 5, "#fff"); stuff("banana", -2, -45, 9); }
  rect(4, -60, 12, 50, "#00000020"); // Schattenseite
  x.restore();
  if (v.legs) { rect(-9 - b * .5, -32.4, 18 + b * .5, 3, "#3a2a22"); rect(-4 - b * .3, -32.4, 3, 3, "#e0c060"); }
  if (k === "selfie" || k === "kid") line([[6, -57], [7.5, -44], [6, -35]], k === "kid" ? "#d39a1a" : "#a04a16", 2.4);

  // Kopf: Hals, Hinterhaar, Ohr, Gesicht
  const hy = breathe; x.translate(0, hy * .6);
  limb([[1, -57], [0, -62]], v.skin[1], 4.6);
  if (k === "map") shape(v.hair, () => { const sw = Math.sin(t * 3) * 1.5; x.moveTo(5, -80); x.bezierCurveTo(19, -80, 17 + sw, -62, 20 + sw, -54); x.bezierCurveTo(10 + sw, -56, 9, -64, 5, -70); });
  if (k === "granny") { shape(v.hair, () => x.ellipse(5, -84, 5.4, 4.8, 0, 0, 7)); }
  shape(flesh, () => { x.moveTo(7.6, -73); x.bezierCurveTo(8, -84, -8.6, -84, -9, -74); x.lineTo(-9.4, -71.4); x.quadraticCurveTo(-12.6, -68.6, -9.4, -68); x.bezierCurveTo(-9, -62, -5, -59.8, -1.5, -60); x.bezierCurveTo(4, -60.4, 7.4, -65, 7.6, -73); });
  circle(6.4, -70, 2.9, INK); circle(6.4, -70, 2, v.skin[1]);
  circle(-5.6, -66, 2.2, "#f0705038"); circle(3, -66, 2.4, "#f0705030");
  // Augen schauen zu den Affen, ab und zu ein Blinzeln
  const blink = (t * .6 + i * .31) % 1 > .95;
  for (const ex of [-6, .2]) {
    if (blink) line([[ex - 1.8, -71.5], [ex + 1.8, -71.5]], INK, 1.1);
    else { x.fillStyle = "#fff"; x.beginPath(); x.ellipse(ex, -71.6, 2.2, 2.7, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = .7; x.stroke(); circle(ex - .8, -71.6, 1.25, k === "map" ? "#2f7a5a" : "#3a2418"); circle(ex - 1.1, -72.1, .45, "#fff"); }
    line([[ex - 2.2, -76], [ex + 1.8, -76.6]], k === "granny" ? "#a8acb8" : v.hair, 1.3);
  }
  // staunender Mund
  x.fillStyle = "#6a1a20"; x.beginPath(); x.ellipse(-4, -64.2, 2.8, 1.7 + Math.max(0, Math.sin(t * 4 + i * 2)) * 1, 0, 0, 7); x.fill(); rect(-5.8, -65.8, 3.8, 1.1, "#fff");
  if (k === "dad") path(v.hair, () => { x.moveTo(-10, -66); x.quadraticCurveTo(-5, -69.6, 1, -66.2); x.quadraticCurveTo(-4, -66.6, -10, -66); }); // Schnauzer

  // Frisuren und Kopfbedeckungen
  if (k === "guide") { shape(v.hair, () => { x.moveTo(-8.6, -76); x.bezierCurveTo(-8, -88, 10, -88, 10, -74); x.bezierCurveTo(11, -66, 10, -61, 7, -59); x.quadraticCurveTo(8, -68, 5, -76); x.quadraticCurveTo(-2, -80, -8.6, -76); }); shape(grad(-9, 0, 10, 0, ["#e8e2d0", "#b4ac96"]), () => { x.moveTo(-9, -78); x.bezierCurveTo(-8, -90, 9, -90, 9, -79); x.lineTo(-9, -78); x.lineTo(-17, -76.4); x.quadraticCurveTo(-13, -79.6, -8, -80); }); }
  if (k === "selfie") { for (let q = 0; q < 11; q++) circle(-8 + q * 1.65, -80 - Math.sin(q / 10 * Math.PI) * 4.5, 4, INK); for (let q = 0; q < 11; q++) circle(-8 + q * 1.65, -80 - Math.sin(q / 10 * Math.PI) * 4.5, 3, q % 2 ? "#2e2422" : v.hair); x.strokeStyle = "#e8463c"; x.lineWidth = 2; x.beginPath(); x.arc(0, -73, 12.5, -2.6, -.1); x.stroke(); shape("#e8463c", () => x.roundRect(5, -75, 4.6, 8, 2), 1); }
  if (k === "map") { shape(v.hair, () => { x.moveTo(-8.8, -74); x.bezierCurveTo(-10, -87, 9, -88, 8.6, -72); x.quadraticCurveTo(6, -78, 0, -80); x.quadraticCurveTo(-5, -79, -8.8, -74); }); for (const ex of [-5.4, 1.4]) shape("#22283a", () => x.ellipse(ex, -82.4, 3.3, 2.2, -.1, 0, 7), 1); line([[-2, -82.6], [-1.8, -82.6]], INK, 1.4); } // Sonnenbrille ins Haar geschoben
  if (k === "granny") { shape(v.hair, () => { x.moveTo(-8.8, -75); x.bezierCurveTo(-10, -87, 10, -88, 8.8, -70); x.quadraticCurveTo(6, -77, 1, -79); x.quadraticCurveTo(-5, -80, -8.8, -75); }); for (const ex of [-6, .4]) { x.strokeStyle = "#8a2c4a"; x.lineWidth = 1.2; x.beginPath(); x.arc(ex, -71.4, 3.2, 0, 7); x.stroke(); } line([[3.6, -71.6], [6.6, -72]], "#8a2c4a", 1.1); }
  if (k === "kid") { shape(v.hair, () => { x.moveTo(-8.6, -75); x.bezierCurveTo(-12, -84, -5, -88, -2, -85); x.bezierCurveTo(2, -91, 12, -84, 8, -70); x.quadraticCurveTo(5, -77, 0, -78); x.lineTo(-3, -75); x.lineTo(-4.5, -79); }); for (const [a, c] of [[-7, -67.6], [-5, -68.6], [1.4, -67.8]]) circle(a, c, .5, "#b8683c"); } // Sommersprossen
  if (k === "dad") { path(v.hair, () => { x.moveTo(4, -78); x.lineTo(8.6, -76); x.lineTo(7.4, -68); x.lineTo(5, -72); }); shape(grad(-16, 0, 16, 0, ["#f8f0d4", "#bfae84"]), () => { x.ellipse(0, -78, 16, 3.6, -.05, 0, 7); }); shape(grad(-9, 0, 9, 0, ["#fff8e0", "#c8b88e"]), () => { x.moveTo(-8.6, -78.6); x.bezierCurveTo(-8, -91, 8, -91, 8.8, -79.4); x.quadraticCurveTo(0, -76.6, -8.6, -78.6); }); line([[-8.4, -80.4], [8.6, -81]], "#d6404c", 2.4); }

  // vorderer Arm und was die Hand hält
  const flash = (t * .9 + i * .37) % 1 > .93;
  let lens = null;
  if (k === "dad") { line([[4, -57], [-18, -55]], "#2a2430", 1.6); limb([[-7, -53], [-15, -45], [-21, -56]], skin, 4.8); limb([[-6, -54], [-9, -48]], v.top[0], 6.4); shape(grad(0, -66, 0, -54, ["#4a4e5c", "#191b22"]), () => x.roundRect(-30, -66, 14, 10.5, 2)); rect(-26, -68.4, 6, 3, "#2a2c36"); circle(-27, -60.6, 4.4, INK); circle(-27, -60.6, 3.3, "#3a6aa8"); circle(-28, -61.8, 1.1, "#d4f0ff"); hand(-19, -56); lens = [-29, -66]; }
  if (k === "granny") { limb([[-6, -53], [-14, -45], [-19, -57]], v.top[0], 4.6); shape("#22242e", () => x.roundRect(-25, -69, 8.6, 14, 1.8)); rect(-18.4, -67, 1, 10, "#8fd0ff"); circle(-22.4, -66, 1.1, "#8fb8e0"); hand(-19, -58); lens = [-25, -67]; }
  if (k === "selfie") { limb([[-6, -53], [-13, -47], [-17, -55]], skin, 4.6); limb([[-6, -54], [-9, -50]], v.top[0], 6.2); line([[-16, -54], [-33, -92]], INK, 3); line([[-16, -54], [-33, -92]], "#b8bcc8", 1.4); hand(-17, -56); x.save(); x.translate(-34, -95); x.rotate(-.3); shape("#22242e", () => x.roundRect(-7, -5, 14, 9, 1.6)); rect(-5.4, -3.4, 10.8, 5.8, "#8fd0ff"); circle(1, -.4, 1.7, "#7a4a2e"); x.restore(); lens = [-36, -98]; }
  if (k === "map") { shape("#f6f0da", () => { x.moveTo(-26, -51); x.lineTo(-18, -54); x.lineTo(-10, -50); x.lineTo(-1, -53); x.lineTo(0, -37); x.lineTo(-9, -34); x.lineTo(-17, -38); x.lineTo(-25, -35); }, 1.2); line([[-18, -53], [-17, -39]], "#b8ae90", .9); line([[-10, -50], [-9, -35]], "#b8ae90", .9); line([[-24, -45], [-18, -47], [-12, -42], [-3, -46]], "#d6404c", 1.2); circle(-4, -46, 1.7, "#d6404c"); rect(-16, -49, 4, 4, "#9ccf8a"); limb([[-6, -53], [-12, -44], [-11, -38]], skin, 4.2); hand(-11, -36); hand(1, -41); }
  if (k === "kid") { limb([[-6, -53], [-13, -46], [-15, -55]], skin, 4.4); limb([[-6, -54], [-9, -50]], v.top[0], 6); shape("#dca050", () => { x.moveTo(-18.5, -62); x.lineTo(-12, -62); x.lineTo(-15, -50); }, 1.1); shape("#ffb8cc", () => x.arc(-15.2, -65, 4.4, 0, 7), 1.1); shape("#fff4d8", () => x.arc(-15.6, -71, 3.7, 0, 7), 1.1); hand(-15, -56); }
  if (k === "guide") { limb([[-6, -53], [-14, -49], [-24, -55]], v.top[0], 4.8); hand(-26, -56); line([[-27, -56], [-32, -58]], INK, 3.2); line([[-27, -56], [-32, -58]], skin, 1.8); } // zeigt auf die Affen
  if (lens && flash) { const [a, c] = lens, g = x.createRadialGradient(a, c, 1, a, c, 22); g.addColorStop(0, "#ffffff"); g.addColorStop(.3, "#ffffffcc"); g.addColorStop(1, "#ffffff00"); circle(a, c, 22, g); for (const d of [0, 1.57]) line([[a - Math.cos(d) * 17, c - Math.sin(d) * 17], [a + Math.cos(d) * 17, c + Math.sin(d) * 17]], "#ffffffdd", 1.4); }
  x.restore();
}
// drängen von rechts ins Bild
function tourists(t, k) {
  VISITORS.forEach((v, i) => { const late = clamp(k * 1.25 - i % 3 * .12, 0, 1); visitor(v, mix(v.at + 260, v.at, late), v.row ? 524 : 503, t, i, late < 1); });
}
