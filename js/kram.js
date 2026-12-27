"use strict";
/* ---------- Kleinkram, selbst gezeichnet: Treibgut, Werkzeug, Warnzeichen (früher Emojis) ---------- */
// Jedes Teil sitzt um den Nullpunkt in einem Feld von 24 Einheiten; stuff() setzt es an seinen Platz
const bit = (c, draw, w = 1.3) => { x.beginPath(); draw(); x.closePath(); x.lineJoin = "round"; x.strokeStyle = INK; x.lineWidth = w * 2; x.stroke(); x.fillStyle = c; x.fill(); };
const shape = (c, pts, w) => bit(c, () => pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)), w);
const slab = (c, a, b, w, h, r = 1, o) => bit(c, () => x.roundRect(a, b, w, h, r), o);
const rod = (pts, c, w) => { line(pts, INK, w + 2); line(pts, c, w); };
const STUFF = {
  cow() {
    for (const a of [-8, -5, 3, 6]) slab(a % 2 ? "#d9d4cc" : "#f6f2ea", a, 2, 2.4, 8, .5, .9);
    line([[-10, -4], [-12, 2]], INK, 1.6); slab("#f6f2ea", -10.5, -6, 19, 10, 4); circle(1, 4.4, 2, "#f2a0a8");
    x.fillStyle = "#3a3038"; x.beginPath(); x.ellipse(-5, -3, 3.6, 2.6, .3, 0, 7); x.ellipse(3, 0, 3, 2.2, -.4, 0, 7); x.fill();
    line([[8, -10], [6.6, -12]], "#e8d8a8", 1.6); line([[11, -10], [12.4, -12]], "#e8d8a8", 1.6);
    slab("#f6f2ea", 6, -10.5, 7, 8, 2.6); slab("#f2a0a8", 6.6, -5.4, 6.4, 3.6, 1.6, .7); circle(8.2, -8, .8, INK); circle(11.2, -8, .8, INK);
  },
  sofa() {
    rect(-9, 6, 2.4, 3.4, INK); rect(6.6, 6, 2.4, 3.4, INK); slab("#b8433c", -9, -7, 18, 11, 3); line([[0, -6], [0, 0]], "#7c2a2c", 1);
    slab("#e0645a", -8, -1, 16, 5, 1.4, .8); slab("#cf5048", -12, -3, 4.6, 10, 2); slab("#cf5048", 7.4, -3, 4.6, 10, 2); rect(-7, 4, 14, 3, "#9c3634");
  },
  car() {
    shape("#3f8fd0", [[-12, 5], [-12, -1], [-7, -2.4], [-4, -8], [5, -8], [8.4, -2], [12, -.6], [12, 5]]); shape("#cfeaf6", [[-5.2, -2.6], [-3, -6.4], [.2, -6.4], [.2, -2.6]], .5); shape("#cfeaf6", [[1.8, -2.6], [1.8, -6.4], [4.3, -6.4], [6.4, -2.6]], .5);
    rect(-11.4, 1.6, 23, 1, "#ffffff70"); for (const a of [-6.6, 6.8]) { circle(a, 5, 3.6, INK); circle(a, 5, 1.7, "#c4ccd6"); } circle(11, .6, 1, "#ffe45c");
  },
  bike() {
    for (const a of [-7, 7]) { x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); x.arc(a, 3.4, 4.8, 0, 7); x.stroke(); x.strokeStyle = "#c4ccd6"; x.lineWidth = .8; x.stroke(); }
    const f = [[-7, 3.4], [-2.6, -4], [4.6, -4], [0, 3.4], [-7, 3.4]]; rod(f, "#46b06a", 1.4); rod([[0, 3.4], [-3.2, -6.4]], "#46b06a", 1.4); rod([[7, 3.4], [4, -7.6], [7, -8.4]], "#46b06a", 1.4); line([[-5.6, -7], [-1.2, -7]], INK, 2.6);
  },
  tv() {
    line([[-4, -13], [0, -8], [5, -13]], INK, 1.5); slab("#8a5a3a", -11, -8, 22, 16, 2.4); slab("#8fd8e6", -9, -5.8, 13.4, 11.4, 2.4, .8); line([[-7, -1], [-4, -4]], "#fff", 1.4);
    circle(7.6, -3.4, 1.5, "#ffd23f"); circle(7.6, 1, 1.5, "#e8dcc8"); rect(-8, 8.8, 3, 2.4, INK); rect(5, 8.8, 3, 2.4, INK);
  },
  toilet() {
    slab("#f4f8fb", -9, -11, 6.6, 12, 1.4); rect(-7.4, -9.6, 3.4, 1.3, "#9fb0bd"); shape("#dfe8ee", [[-6, 2], [4, 2], [2, 10], [-5, 10]]);
    bit("#f4f8fb", () => { x.moveTo(-8, -1); x.lineTo(10, -1); x.quadraticCurveTo(10, 6, 2, 6); x.lineTo(-8, 6); }); slab("#c7d6e0", -4, -3, 14.4, 2.6, 1.2, .8);
  },
  chair() { rod([[-5, -11], [-5, 11]], "#b87a3c", 2); rod([[6, 2], [6, 11]], "#b87a3c", 2); slab("#d8964c", -7, -11, 4.4, 9, 1); slab("#d8964c", -7, -1, 15, 4, 1); },
  rocket() {
    shape("#ff9a3d", [[-2.6, 7], [0, 13], [2.6, 7]], .6); shape("#d8403a", [[-3.6, 1], [-7.6, 8.6], [-3, 7]]); shape("#d8403a", [[3.6, 1], [7.6, 8.6], [3, 7]]);
    bit("#dfe5ec", () => { x.moveTo(-4, 7); x.lineTo(-4, -4); x.quadraticCurveTo(-3, -9.6, 0, -12); x.quadraticCurveTo(3, -9.6, 4, -4); x.lineTo(4, 7); }); circle(0, -2.4, 2, "#3a7ac0"); rect(-4, 4, 8, 1.6, "#d8403a");
  },
  plaster() { x.rotate(-.7); slab("#e8b48c", -11, -4, 22, 8, 4); rect(-3.6, -4, 7.2, 8, "#f8d8b8"); for (const [a, b] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) circle(a, b, .7, "#a8744e"); },
  wrench() { x.rotate(.75); slab("#b9c4d0", -2.2, -5, 4.4, 16, 1.6); bit("#dbe3ea", () => { x.arc(0, -7, 5.4, -1.1, Math.PI + 1.1); x.lineTo(-1.8, -6.4); x.lineTo(1.8, -6.4); }); },
  hammer() { x.rotate(.6); slab("#c98a4a", -1.7, -4, 3.4, 15, 1.2); shape("#8d99a8", [[-8, -10], [5, -10], [9, -6.4], [5, -4], [-8, -4]]); rect(-7.4, -9.2, 3, 4.4, "#c9d3de"); },
  boom() { for (const [c, r] of [["#ff7a22", 12], ["#ffd23f", 8], ["#fff6d8", 4.4]]) shape(c, Array.from({ length: 18 }, (_, i) => { const a = i * Math.PI / 9, q = r * (i % 2 ? .56 : .86 + hash(i) * .2); return [Math.cos(a) * q, Math.sin(a) * q]; }), c === "#ff7a22" ? 1 : .01); },
  banana() { x.translate(0, -1); x.rotate(-.4); drawBanana(9); },
  skull() {
    bit("#ff5a6e", () => { x.moveTo(-5, 9.6); x.lineTo(-5.4, 5); x.bezierCurveTo(-13, 0, -9, -10.4, 0, -10.4); x.bezierCurveTo(9, -10.4, 13, 0, 5.4, 5); x.lineTo(5, 9.6); });
    shape(INK, [[-6.6, -2], [-1.6, -.4], [-2.6, 3], [-6, 2.2]], .01); shape(INK, [[6.6, -2], [1.6, -.4], [2.6, 3], [6, 2.2]], .01); line([[-1.8, 6.4], [-1.8, 9]], INK, 1.2); line([[1.8, 6.4], [1.8, 9]], INK, 1.2);
  },
  slime() { bit("#d8ee30", () => { x.moveTo(0, -11); x.bezierCurveTo(3, -5, 8, -1, 8, 4); x.bezierCurveTo(8, 12.6, -8, 12.6, -8, 4); x.bezierCurveTo(-8, -1, -3, -5, 0, -11); }); line([[-4.4, 1.4], [-1.8, 4], [-4.4, 4]], INK, 1.3); line([[4.4, 1.4], [1.8, 4], [4.4, 4]], INK, 1.3); line([[-2.4, 7.4], [2.4, 7.4]], INK, 1.3); },
};
function stuff(name, px, py, size) { x.save(); x.translate(px, py); x.scale(size / 24, size / 24); STUFF[name](); x.restore(); }
