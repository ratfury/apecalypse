"use strict";
/* ---------- Menüplakat: brennende Stadt hinter den beiden Affen (img/apes.webp aus tools/apes.mjs) ---------- */
const poster = $("poster"), posterCity = poster.querySelector("canvas"), sparks = $("sparks");
let posterSize = "";
function paintPoster() {
  const k = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
  if (posterSize === w + "x" + h || !w || !h) return;
  posterSize = w + "x" + h; posterCity.width = w; posterCity.height = h;
  const c = posterCity.getContext("2d"), u = Math.max(h, w * .6) / 100; // u: ein Hundertstel der Bildhöhe
  let seed = 11; const r = (a = 0, b = 1) => { seed = (seed * 1664525 + 1013904223) >>> 0; return a + seed / 4294967296 * (b - a); };
  const fill = (pts, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fill(); };
  const ink = (a, b, dx, dy, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + dx * .5 + r(-.3, .3) * u, b + dy * .5 + r(-.3, .3) * u, a + dx, b + dy); c.stroke(); };
  const base = h * (w > h ? .8 : .56), sunX = w > h ? w * .3 : w * .5, sunY = h * (w > h ? .46 : .3);
  const sky = c.createLinearGradient(0, 0, 0, base); [["#081416", 0], ["#17393d", .25], ["#3c716e", .6], ["#a86a3a", .85], ["#e8842e", 1]].forEach(([a, b]) => sky.addColorStop(b, a));
  c.fillStyle = sky; c.fillRect(0, 0, w, h); c.lineCap = "round";
  // glühende Scheibe hinter Kong
  const glow = c.createRadialGradient(sunX, sunY, 0, sunX, sunY, 62 * u); glow.addColorStop(0, "#ffb45ad0"); glow.addColorStop(.35, "#e2702c70"); glow.addColorStop(1, "#e2702c00"); c.fillStyle = glow; c.fillRect(0, 0, w, h);
  c.fillStyle = "#f0a050"; c.beginPath(); c.arc(sunX, sunY, 27 * u, 0, 7); c.fill();
  // Himmel in Tuschestrichen
  for (let i = 0; i < 5200; i++) {
    const a = r(-.05, 1) * w, b = Math.pow(r(), 1.2) * base * .95, d = Math.hypot(a - sunX, b - sunY) / u, wave = Math.sin(a / u * .07 + b / u * .21) + r(-.7, .7), lit = d < 46 && r() < .6;
    ink(a, b, r(1.2, 4.2) * u, (Math.cos(a / u * .05) * .5 + r(-.25, .25)) * u, r(.07, .2) * u, wave > 0 ? (lit ? "#3a1c1260" : "#04101270") : lit ? "#ffd08a60" : "#8fc0ba3c");
  }
  // zerschossene Häuser in drei Reihen
  const rows = [[30, 24, ["#4a6f6a", "#96683e"], "#2c4a4a", 9], [40, 34, ["#20393c", "#5c3c28"], "#0e1e21", 12], [25, 26, ["#091417", "#1c1512"], "#04090b", 15]];
  rows.forEach(([rise, vary, tone, dark, wide], n) => {
    for (let a = -4 * u; a < w + 4 * u;) {
      const bw = r(.65, 1.35) * wide * u, top = base - (rise + r(-.5, .5) * vary) * u * (n === 2 ? .8 : 1.15), lean = r() < .16 ? r(-.06, .06) : 0;
      c.save(); c.translate(a + bw / 2, h); c.rotate(lean); c.translate(-bw / 2, -h);
      // Dach: meist gerade, oft mit einem großen ausgebissenen Stück
      const roof = [], broken = r() < .55, from = r(-.1, .5), upto = from + r(.35, .65), deep = r(5, 13) * u, kind = r(), steps = 16;
      for (let i = 0; i <= steps; i++) { const t = i / steps, q = broken && t > from && t < upto ? Math.sin((t - from) / (upto - from) * Math.PI) : 0; roof.push([bw * t, top + (q ? deep * Math.pow(q, .6) + r(-.9, .9) * u : 0)]); }
      if (!broken) { // Aufbauten: Staffelgeschoss, Wassertank, Dachantenne mit drei Stäben (mit einem sähe sie aus wie ein Kreuz)
        c.fillStyle = tone[0];
        if (kind < .4) { c.fillRect(bw * .18, top - 3.4 * u, bw * .64, 4 * u); c.fillRect(bw * .34, top - 6.4 * u, bw * .32, 4 * u); c.fillRect(bw * .49, top - 13 * u, .4 * u, 8 * u); }
        else if (kind < .7) { for (const q of [.3, .44, .58]) c.fillRect(bw * q, top - 2.6 * u, .35 * u, 3 * u); c.fillRect(bw * .26, top - 6 * u, bw * .38, 3.8 * u); fill([[bw * .24, top - 6 * u], [bw * .45, top - 7.8 * u], [bw * .66, top - 6 * u]], dark); }
        else { c.fillRect(bw * .7, top - 8 * u, .35 * u, 8 * u); [[7.6, 1.6], [6.5, 2.2], [5.4, 2.8]].forEach(([q, l]) => c.fillRect(bw * .7 + (.35 - l) * u / 2, top - q * u, l * u, .25 * u)); c.fillRect(bw * .12, top - 1.6 * u, bw * .3, 2 * u); }
      }
      const g = c.createLinearGradient(0, top, 0, base); g.addColorStop(0, tone[0]); g.addColorStop(1, tone[1]);
      c.save(); c.beginPath(); roof.forEach(([p, q], i) => i ? c.lineTo(p, q) : c.moveTo(p, q)); c.lineTo(bw, h + 9); c.lineTo(0, h + 9); c.closePath(); c.fillStyle = g; c.fill(); c.clip();
      fill([[bw * .62, top - u], [bw, top - u], [bw, h + 9], [bw * .62, h + 9]], dark + "a0");
      const step = 2.3 * u, cw = bw / Math.max(3, Math.round(bw / (2 * u)));
      for (let y = top + 3 * u; y < h; y += step) for (let p = cw * .28; p < bw - cw * .4; p += cw) { const on = r() < (n === 2 ? .13 : .1); c.fillStyle = on ? r() < .5 ? "#ffb347" : "#ff7a22" : dark; c.fillRect(p, y, cw * .46, step * .5); if (on) { c.fillStyle = "#ff8c2a26"; c.fillRect(p - cw * .25, y - step * .25, cw * .95, step); } }
      for (let i = 0; i < bw / u * 9; i++) { const p = r() * bw; ink(p, r(top, base), r(-.3, .3) * u, r(1, 5) * u, r(.08, .26) * u, p > bw * .55 || r() < .5 ? "#02080a55" : n === 2 ? "#4e7a7a30" : "#a9d0c838"); }
      for (let i = 0, m = r() < .65 ? 1 + (r() * 2 | 0) : 0; i < m; i++) { // Bananenkrater mit Glutrand
        const p = r() * bw, y = r(top + 14 * u, base), s = r(1.4, 3) * u, ring = []; for (let q = 0; q < 13; q++) { const t = q / 13 * 6.283, z = s * r(.75, 1.2); ring.push([p + Math.cos(t) * z, y + Math.sin(t) * z]); }
        const heat = c.createRadialGradient(p, y, s * .3, p, y, s * 2.2); heat.addColorStop(0, "#ff7a1ac0"); heat.addColorStop(1, "#ff5a0a00"); c.fillStyle = heat; c.fillRect(p - s * 2.3, y - s * 2.3, s * 4.6, s * 4.6);
        fill(ring, "#0a0a0c"); c.strokeStyle = "#ffa23c"; c.lineWidth = .28 * u; c.stroke();
        for (let q = 0; q < 4; q++) ink(p + r(-s, s), y - s, r(-.3, .3) * u, s * r(.5, 1), .22 * u, "#5a4a40");
      }
      c.restore();
      c.strokeStyle = n ? "#f09a52c0" : "#ffd090b0"; c.lineWidth = .26 * u; c.lineJoin = "round"; c.beginPath(); roof.forEach(([p, q], i) => i ? c.lineTo(p, q) : c.moveTo(p, q)); c.stroke();
      if (broken) for (let i = 0; i < 4; i++) { const p = bw * r(Math.max(.05, from + .08), Math.min(.95, upto - .08)); ink(p, top + deep + u, r(-1.2, 1.2) * u, -r(2.5, 5.5) * u, .2 * u, dark); } // Moniereisen
      if (r() < .34) for (let i = 0; i < 34; i++) { const t = r(), p = bw * .5 + r(-1, 1) * 3.4 * u * (1 - t), y = top + 4 * u - t * 9 * u; c.fillStyle = [["#ff5a1a", "#e8341c"], ["#ff8c1a", "#ffb02a"], ["#ffe45c", "#ffb02a"]][r() * 3 | 0][i & 1]; c.beginPath(); c.arc(p, y, r(.25, 1.05) * u * (1 - t * .75), 0, 7); c.fill(); } // Punktfeuer wie im Spiel
      c.restore(); a += bw * r(.82, 1.06);
    }
    const veil = c.createLinearGradient(0, base - 26 * u, 0, h); veil.addColorStop(0, "#e2702c00"); veil.addColorStop(1, ["#e8842e70", "#b8501c50", "#05090a"][n]); c.fillStyle = veil; c.fillRect(0, 0, w, h);
  });
  // Trümmerkante vorn
  const heap = [[0, h]]; for (let a = 0; a <= w; a += 1.7 * u) heap.push([a, h - (3 + 4 * Math.abs(Math.sin(a / u * .06)) + r() * 3.4) * u]); heap.push([w, h]); fill(heap, "#040708");
  const edge = c.createRadialGradient(w / 2, h * .45, Math.min(w, h) * .35, w / 2, h * .5, Math.hypot(w, h) * .6); edge.addColorStop(0, "#00000000"); edge.addColorStop(1, "#020607d8"); c.fillStyle = edge; c.fillRect(0, 0, w, h);
}
// Glutfunken steigen auf, solange Menü oder Lobby offen sind
const posterOn = () => !$("menu").hidden || !$("lobby").hidden, calmMotion = matchMedia("(prefers-reduced-motion: reduce)");
let sparkAt = 0;
function drawSparks(t) {
  requestAnimationFrame(drawSparks);
  if (poster.hidden === posterOn()) poster.hidden = !posterOn();
  if (poster.hidden || document.hidden || calmMotion.matches || t - sparkAt < 32) return;
  sparkAt = t; paintPoster();
  const w = innerWidth, h = innerHeight, c = sparks.getContext("2d"); if (sparks.width !== w || sparks.height !== h) { sparks.width = w; sparks.height = h; } else c.clearRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const v = .04 + hash(i) * .07, k = (t / 1000 * v + hash(i + 70)) % 1, px = (hash(i + 30) + Math.sin(t / 1400 + i) * .012 + k * .07) * w, py = h * (1.02 - k * 1.05), s = (1 + hash(i + 9) * 2.2) * (1 - k * .6);
    c.globalAlpha = Math.min(1, k * 8) * (1 - k) * (.6 + .4 * Math.sin(t / 90 + i * 3)); c.fillStyle = i % 3 ? "#ff8c2a" : "#ffd27a"; c.beginPath(); c.arc(px, py, s, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
paintPoster(); addEventListener("resize", () => setTimeout(paintPoster, 120)); requestAnimationFrame(drawSparks);
