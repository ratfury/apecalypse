"use strict";
/* ---------- Heißluftballon: alter Frontballon, der sich durch den Wind kämpft ---------- */
// verblichenes Segeltuch: Grundfarbe und helle Bahnen
const CANVAS = [["#74281d", "#bf9a62"], ["#27474a", "#b9ab82"], ["#3d3128", "#a94c24"], ["#303949", "#97382a"]];
function newBalloon(dir) {
  const y = rnd(80, 140);
  return { kind: "balloon", dir, x: dir > 0 ? -60 : W + 60, y, base: y, speed: rnd(20, 34), vx: dir * 24, vy: 0, down: false, fall: 0, look: Math.random() * CANVAS.length | 0, age: rnd(0, 9), rot: 0,
    tilt: 0, tiltV: 0, burn: 0, bags: 4, scare: 0, no: 13 * (1 + (Math.random() * 3 | 0)) };
}
// Der Brenner stößt ihn hoch, danach sackt er durch; Böen reißen am Korb, vor Geschossen wirft die Besatzung Ballast ab
function updateBalloon(f, dt) {
  if (f.down) return fallBalloon(f, dt);
  const gust = Math.sin(f.age * .9) * 13 + Math.sin(f.age * 2.3 + 1) * 8, want = f.dir * f.speed + wind * .25 + gust, pull = (want - f.vx) * .9;
  f.vx += pull * dt;
  if (f.burn > 0) { f.burn -= dt; f.vy -= 34 * dt; }
  else { f.vy += 13 * dt; if (f.y > f.base + 9 && f.vy > 0) { f.burn = rnd(.8, 1.4); if (state === "play") tone(120, 55, .7, "sawtooth", .03); } }
  f.vy *= Math.exp(-.45 * dt);
  f.x += f.vx * dt; f.y += f.vy * dt;
  if (f.y < 58) { f.y = 58; f.vy = Math.max(0, f.vy); }
  // Pendel: der Korb hinkt der Hülle hinterher
  f.tiltV += (pull * .085 + wind * .006 - f.tilt * 8 - f.tiltV * .9) * dt; f.tilt += f.tiltV * dt;
  f.scare = Math.max(0, f.scare - dt);
  if (!f.scare) for (const b of bananas) {
    const dx = f.x - b.x, dy = f.y + 14 - b.y, d = Math.hypot(dx, dy);
    if (d > 130 || dx * b.vx + dy * b.vy <= 0) continue;
    f.scare = 2.2; f.tiltV += Math.sign(dx || 1) * 1.6;
    if (f.bags) { f.bags--; f.vy -= 46; f.base = Math.max(70, f.base - 16); addPart({ kind: "sandbag", x: f.x - Math.sin(f.tilt) * 46 + (f.bags % 2 ? 12 : -12), y: f.y + 50, vx: f.vx, vy: 10, life: 9, rot: 0, size: 4 }); tone(260, 90, .25, "triangle", .06); }
    break;
  }
  return f.x > -220 && f.x < W + 220;
}
// getroffen: die Besatzung springt mit Schirm ab, die Hülle brennt und zischt als Fackel zu Boden
function bailOut(f, b) {
  const bx = f.x - Math.sin(f.tilt) * 46;
  umbrella({ x: bx - 4, y: f.y + 40 }); umbrella({ x: bx + 4, y: f.y + 40 });
  f.fall = 0; f.burn = 0; f.vx = f.vx * .6 + clamp(b.vx * .12, -60, 60); f.vy = -70; f.tiltV += (b.x < f.x ? 1 : -1) * 2;
}
function fallBalloon(f, dt) {
  f.fall += dt;
  const loose = Math.min(1, f.fall / 1.4); // je leerer die Hülle, desto schneller fällt er
  f.vy = Math.min(f.vy + (60 + 170 * loose) * dt, 210);
  f.vx += Math.sin(f.fall * 9) * 260 * (1 - loose * .7) * dt;
  f.x += f.vx * dt; f.y += f.vy * dt;
  f.tiltV += (Math.sin(f.fall * 11) * 22 - f.tilt * 12 - f.tiltV) * dt; f.tilt += f.tiltV * dt;
  if (Math.random() < .8) spray(f.x + rnd(-12, 12) * (1 - loose), f.y - rnd(0, 26), 1, Math.random() < .55 ? "fire" : "smoke", 40);
  const low = f.y + 52;
  if (!solid(f.x, low) && low < H - 6) return true;
  explode(f.x, Math.min(low, H - 8), 30);
  say("balloonT", "balloonB");
  return false;
}

/* ---------- Zeichnen ---------- */
// halbe Breite der Hülle: u = 0 an der Öffnung, 1 an der Spitze
const girth = u => u > .56 ? 30 * Math.sqrt(Math.max(0, 1 - ((u - .56) / .44) ** 2)) : 7 + 23 * Math.sin(u / .56 * Math.PI / 2) ** 1.15;
const shadeOf = (hex, k) => "#" + [1, 3, 5].map(i => clamp(Math.round(parseInt(hex.slice(i, i + 2), 16) * k), 0, 255).toString(16).padStart(2, "0")).join("");
function drawBalloon(f) {
  const [c1, c2] = CANVAS[f.look], t = f.age, hot = !f.down && f.burn > 0, night = phase !== "day", empty = f.down ? clamp(f.fall / 1.4, 0, 1) : 0;
  const lean = clamp(f.tilt * -34 + wind * .07, -12, 12), slack = 1 - empty * .72, spin = t * .22, N = 14;
  x.save(); x.translate(f.x, f.y); x.rotate(f.tilt);
  // Punkt auf der Hülle; die Luvseite flattert, leer wird sie zum lodernden Lappen
  const flap = u => Math.sin(t * 9 - u * 8) * (.5 + Math.abs(wind) * .012) * (1 - u) + empty * Math.sin(t * 24 - u * 7) * 7 * u;
  const at = (u, a) => [lean * u * u + girth(u) * slack * Math.sin(a) + flap(u), 27 - 61 * u * (1 + empty * .12)];
  const skin = () => { for (let i = 0; i <= 18; i++) x.lineTo(...at(i / 18, -Math.PI / 2)); for (let i = 18; i >= 0; i--) x.lineTo(...at(i / 18, Math.PI / 2)); };
  if (!f.down) { // Schleppseil mit Haken
    const drag = clamp(-f.vx * .35, -16, 16), rope = [];
    for (let i = 0; i <= 8; i++) { const k = i / 8; rope.push([8 + drag * k * k + Math.sin(t * 2.6 - k * 3) * 4 * k, 51 + k * 30]); }
    line(rope, "#1c140e", 1.6); line(rope, "#8a7048", .8);
    const [hx, hy] = rope[8]; x.strokeStyle = "#9aa6ac"; x.lineWidth = 1.5; x.beginPath(); x.arc(hx, hy + 3, 3, -1.4, 2.4); x.stroke();
  }
  for (let i = 0; i < N; i++) { // Stoffbahnen drehen sich langsam mit
    let a = (i / N * Math.PI * 2 + spin) % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2;
    const b = a + Math.PI * 2 / N, lo = Math.max(a, -Math.PI / 2), hi = Math.min(b, Math.PI / 2);
    if (lo >= hi) continue;
    const mid = (lo + hi) / 2, lit = .62 + .5 * Math.max(0, Math.cos(mid + .7)) + (hash(i + f.look * 20) - .5) * .16;
    x.beginPath(); for (let k = 0; k <= 14; k++) x.lineTo(...at(k / 14, lo)); for (let k = 14; k >= 0; k--) x.lineTo(...at(k / 14, hi)); x.closePath();
    x.fillStyle = shadeOf(i % 7 === 2 || i % 7 === 5 ? c2 : c1, lit); x.fill();
    if (a > -Math.PI / 2) { x.strokeStyle = "#0a0608a0"; x.lineWidth = .8; x.beginPath(); for (let k = 0; k <= 14; k++) x.lineTo(...at(k / 14, a)); x.stroke(); } // Naht
    if (i % 4 === 1) { // Flicken mit groben Stichen
      const u = .34 + hash(i + 3) * .34, w = .3; if (mid < -1.1 || mid > 1.1) continue;
      const q = [at(u, mid - w), at(u, mid + w), at(u + .13, mid + w), at(u + .12, mid - w)]; poly(q, shadeOf(i % 8 === 1 ? c2 : "#6a6458", lit * .86)); x.setLineDash([1.6, 1.6]); line([...q, q[0]], "#120c0cb0", .8); x.setLineDash([]);
    }
  }
  x.save(); x.beginPath(); skin(); x.closePath(); x.clip();
  for (const a0 of [spin + .35, spin + .35 + Math.PI]) { const c = Math.cos(a0), [ex, ey] = at(.52, a0); if (c > .12) { x.save(); x.translate(ex, ey + 8); x.scale(c, 1); x.font = `22px ${TITLE}`; x.textAlign = "center"; x.fillStyle = "#0c0809c8"; x.fillText(String(f.no), 0, 0); x.restore(); } } // Schablonenziffer
  const round = x.createRadialGradient(-12, -20, 3, -1, -6, 42); round.addColorStop(0, "#ffe9c040"); round.addColorStop(.35, "#00000000"); round.addColorStop(1, "#000000b8"); x.fillStyle = round; x.fillRect(-50, -46, 100, 80);
  x.fillStyle = grad(0, 4, 0, 28, ["#00000000", "#080405d8"]); x.fillRect(-40, 4, 80, 26); // rußige Öffnung
  if (hot) { const k = .75 + Math.sin(time * 31) * .25, lit = x.createRadialGradient(0, 26, 2, 0, 14, 44); lit.addColorStop(0, `rgba(255,190,90,${(night ? .95 : .7) * k})`); lit.addColorStop(.5, `rgba(255,120,30,${(night ? .45 : .22) * k})`); lit.addColorStop(1, "rgba(255,90,20,0)"); x.globalCompositeOperation = "lighter"; x.fillStyle = lit; x.fillRect(-40, -40, 80, 70); }
  if (f.down) { x.fillStyle = `rgba(14,8,8,${empty * .75})`; x.fillRect(-60, -60, 120, 100); }
  x.restore();
  x.beginPath(); skin(); x.closePath(); x.strokeStyle = INK; x.lineWidth = 1.6; x.lineJoin = "round"; x.stroke();
  if (f.down) for (let i = 0; i < 7; i++) { const u = .1 + i / 7 * .9, [fx, fy] = at(u, Math.sin(i * 2.4)), h = (9 + Math.sin(time * 21 + i * 2) * 4) * (1 - empty * .3); for (const [c, k] of [["#e8480c", 1], ["#ffb020", .65], ["#fff2b0", .32]]) path(c, () => { x.moveTo(fx - 4.5 * k, fy + 2); x.quadraticCurveTo(fx - 4 * k, fy - h * k * .6, fx - Math.sin(time * 13 + i) * 4, fy - h * k * 1.5); x.quadraticCurveTo(fx + 4 * k, fy - h * k * .6, fx + 4.5 * k, fy + 2); }); } // brennender Stoff
  else { // zerfetzter Wimpel im Wind
    const [tx, ty] = at(1, 0), w = Math.sign(wind - f.vx || 1), n = 6, up = [], lo = [];
    for (let i = 0; i <= n; i++) { const k = i / n, wv = Math.sin(t * 11 - k * 5) * 3 * k; up.push([tx + w * k * 19, ty - 11 + wv + k * 2]); lo.unshift([tx + w * k * (i === n ? 15 : 19), ty - 4 + wv - k * 2 + (i % 2) * k * 2]); }
    line([[tx, ty + 1], [tx, ty - 12]], INK, 2); poly([...up, ...lo], "#b8391f");
  }
  const by = 41;
  for (const [top, foot] of [[-7, -9], [-2.5, -3.5], [2.5, 3.5], [7, 9]]) line([[top * slack + flap(0), 27], [foot, by]], "#1c1410", 1);
  if (!f.down) {
    rect(-5, by - 8, 10, 3, "#2a3236"); rect(-5, by - 8, 10, 1, "#8f9ca0"); // Brenner
    const tall = hot ? 21 + Math.sin(time * 37) * 4 : 3.5 + Math.sin(time * 23);
    if (hot) { const halo = x.createRadialGradient(0, by - 14, 1, 0, by - 14, 24); halo.addColorStop(0, "#ffa030a8"); halo.addColorStop(1, "#ff802000"); circle(0, by - 14, 24, halo); }
    for (const [c, w, h] of hot ? [["#ff5a10", 4.4, 1], ["#ffb52a", 3, .76], ["#fff4cc", 1.5, .48]] : [["#3a7ad8", 1.6, 1], ["#bfe0ff", .8, .6]]) path(c, () => { x.moveTo(-w, by - 8); x.quadraticCurveTo(-w, by - 8 - tall * h * .6, Math.sin(time * 29) * 1.5, by - 8 - tall * h); x.quadraticCurveTo(w, by - 8 - tall * h * .6, w, by - 8); });
    // Besatzung mit Fliegerhaube: eine zieht am Brenner, die andere sucht mit dem Fernglas. Wird geschossen, gehen beide in Deckung
    const duck = f.scare > 1 ? 4 : 0, see = Math.sin(t * .7) > 0 ? 1 : -1;
    for (const [dx, coat] of [[-4.6, "#4a3a26"], [4.6, "#3a4438"]]) {
      rect(dx - 3, by - 3 + duck, 6, 5, coat); circle(dx, by - 6 + duck, 3.2, "#3a2416"); circle(dx + see * .6, by - 5.4 + duck, 2.3, "#d8a680"); line([[dx - 2.6, by - 6.8 + duck], [dx + 2.6, by - 6.8 + duck]], "#12161a", 1.6); circle(dx + see * 1.2, by - 6.8 + duck, 1, "#8fd0e0");
    }
    if (duck) for (const d of [-1, 1]) line([[d * 4.6, by + 1], [d * 8, by - 4]], "#4a3a26", 1.6);
    else { line([[-4, by - 2], [-2, by - 6 - (hot ? 1 : -1)]], "#4a3a26", 1.8); line([[5, by - 2], [5 + see * 4, by - 5.4]], "#3a4438", 1.8); line([[5 + see * 2.6, by - 6], [5 + see * 6, by - 6.6]], "#0e1214", 2.2); }
  }
  // Korb aus dunklem Geflecht mit Eisenrahmen
  const wicker = grad(-11, 0, 11, 0, ["#8a5c34", "#5e3c20", "#2a180c"]), basket = () => { x.moveTo(-11, by); x.lineTo(11, by); x.lineTo(9.4, by + 12); x.lineTo(-9.4, by + 12); };
  path(wicker, basket); x.strokeStyle = INK; x.lineWidth = 1.2; x.stroke();
  for (let row = 0; row < 3; row++) for (let i = -8 + (row % 2) * 2; i < 8; i += 4) rect(i, by + 3 + row * 3, 2, 1.5, "#0000005c");
  line([[-11.4, by], [11.4, by]], "#12100e", 3.4); line([[-11, by - .7], [11, by - .7]], "#8f9ca0", 1);
  for (const d of [-1, 1]) line([[d * 10.6, by], [d * 9.2, by + 12]], "#39434a", 1.4);
  for (let i = 0; i < f.bags; i++) { const d = i % 2 ? 1 : -1, bx = d * (12 + (i > 1 ? -5 : 0)), dy = i > 1 ? 4 : 0; line([[bx - d, by + 1], [bx, by + 6 + dy]], "#1c1410", .8); x.fillStyle = "#7d7050"; x.strokeStyle = INK; x.lineWidth = .8; x.beginPath(); x.ellipse(bx, by + 9 + dy, 2.7, 3.5, 0, 0, 7); x.fill(); x.stroke(); }
  x.restore();
}
