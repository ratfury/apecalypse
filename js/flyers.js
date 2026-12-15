"use strict";
/* ---------- Flugzeug und Heißluftballon fliegen vorbei ---------- */
let flyers = [], flyT = 10;
const BALLOONS = [["#e0463a", "#ffd23f"], ["#3a8ae0", "#ffffff"], ["#3da86a", "#ffe24a"], ["#9a4ac8", "#ffd2f0"]];
function spawnFlyer() {
  const dir = Math.random() < .5 ? 1 : -1;
  if (Math.random() < .5) flyers.push({ kind: "plane", dir, x: dir > 0 ? -140 : W + 140, y: rnd(36, 100), vx: dir * rnd(95, 135), vy: 0, down: false, b: Math.random() * 4 | 0, rot: 0 });
  else flyers.push({ kind: "balloon", dir, x: dir > 0 ? -60 : W + 60, y: rnd(70, 140), base: 0, vx: dir * rnd(14, 24), vy: 0, down: false, look: Math.random() * BALLOONS.length | 0, age: 0, rot: 0 });
  flyers[flyers.length - 1].base = flyers[flyers.length - 1].y;
}
function updateFlyers(dt) {
  if (isGuest()) return;
  if ((flyT -= dt) <= 0 && !CITIES[curCity].space) { flyT = rnd(9, 22); if (flyers.length < 2) spawnFlyer(); }
  flyers = flyers.filter(f => {
    f.age = (f.age || 0) + dt;
    if (!f.down) {
      f.x += (f.vx + (f.kind === "balloon" ? wind * .3 : 0)) * dt;
      if (f.kind === "balloon") f.y = f.base + Math.sin(f.age * .8) * 5;
      return f.x > -220 && f.x < W + 220;
    }
    f.vy += (f.kind === "plane" ? 200 : 140) * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * (f.kind === "plane" ? 3 * f.dir : .8);
    if (Math.random() < .6) spray(f.x, f.y, 1, "smoke", 30);
    const low = f.kind === "balloon" ? f.y + 52 : f.y + 6;
    if (solid(f.x, low) || low > H - 6) {
      explode(f.x, Math.min(low, H - 8), f.kind === "plane" ? 54 : 26);
      say(f.kind === "plane" ? "planeT" : "balloonT", f.kind === "plane" ? "planeB" : "balloonB");
      return false;
    }
    return true;
  });
}
// liefert true, wenn das Geschoss einen Flieger erwischt hat
function hitFlyer(b) {
  for (const f of flyers) {
    if (f.down) continue;
    const hit = f.kind === "plane" ? Math.abs(b.x - f.x) < 36 && Math.abs(b.y - f.y) < 12 : Math.hypot(b.x - f.x, b.y - (f.y + 4)) < 26 || (Math.abs(b.x - f.x) < 9 && b.y > f.y + 26 && b.y < f.y + 52);
    if (!hit) continue;
    f.down = true; f.vy = 0; boom(); spray(b.x, b.y, 30, "fire");
    if (f.kind === "balloon") { umbrella({ x: f.x - 4, y: f.y + 40 }); umbrella({ x: f.x + 4, y: f.y + 40 }); f.vx *= .3; } // die Passagiere schweben mit Schirm davon
    return true;
  }
  return false;
}
function drawFlyers() {
  for (const f of flyers) f.kind === "plane" ? drawPlane(f) : drawBalloon(f);
}
function drawPlane(f) {
  const d = f.dir;
  if (!f.down) { // Stoffbanner mit Faltenwurf hinter dem Flugzeug
    const bx = f.x - d * 56, n = 14, bw = 132, wave = i => Math.sin(time * 5 - i * .45) * 2.4, at = i => bx - d * bw * i / n;
    for (const y of [-9, 11]) line([[f.x - d * 36, f.y - 1], [bx, f.y + y + wave(0)]], "#3a3a44", .8);
    const cloth = () => { x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(at(i), f.y - 9 + wave(i)); x.lineTo(at(n) + d * 7, f.y + 1 + wave(n)); for (let i = n; i >= 0; i--) x.lineTo(at(i), f.y + 11 + wave(i)); x.closePath(); };
    cloth(); x.fillStyle = "#fff6dc"; x.fill();
    x.save(); x.clip();
    for (let i = 0; i < n; i++) rect(Math.min(at(i), at(i + 1)), f.y - 14, bw / n + .5, 30, Math.cos(time * 5 - i * .45) > 0 ? `rgba(120,80,30,${Math.cos(time * 5 - i * .45) * .2})` : `rgba(255,255,255,${-Math.cos(time * 5 - i * .45) * .5})`);
    x.restore();
    cloth(); x.strokeStyle = "#c0303c"; x.lineWidth = 1.6; x.stroke(); line([[bx, f.y - 10 + wave(0)], [bx, f.y + 12 + wave(0)]], "#5a3a26", 2);
    const s = tr(["banners", f.b]); let size = 11; x.textAlign = "center"; x.font = `900 ${size}px ${FONT}`; while (size > 6 && x.measureText(s).width > bw - 22) x.font = `900 ${--size}px ${FONT}`;
    x.fillStyle = "#b01f2e"; x.fillText(s, bx - d * (bw / 2 - 4), f.y + 5 + wave(7));
  }
  x.save(); x.translate(f.x, f.y); if (f.down) x.rotate(f.rot); x.scale(d * 1.15, 1.15);
  const shape = (c, draw) => { path(c, draw); x.strokeStyle = INK; x.lineWidth = 1.2; x.lineJoin = "round"; x.stroke(); }, red = grad(0, -16, 0, 4, ["#ff7a6a", "#d0303c", "#86182a"]);
  shape("#8f99ad", () => { x.moveTo(2, -4); x.lineTo(-5, -13); x.lineTo(-11, -13); x.lineTo(-8, -4); });              // hintere Tragfläche
  shape(red, () => { x.moveTo(-22, -3); x.lineTo(-33, -17); x.quadraticCurveTo(-37, -18, -38, -16); x.lineTo(-34, -1); }); // Seitenleitwerk
  shape(grad(0, -8, 0, 9, ["#ffffff", "#f0f3f8", "#a4aec2"]), () => { x.moveTo(-37, -2); x.bezierCurveTo(-22, -8, -8, -9, 10, -8); x.bezierCurveTo(24, -7, 30, -3, 30, 1); x.bezierCurveTo(29, 7, 18, 9, 6, 8.5); x.bezierCurveTo(-10, 8, -26, 4, -37, -2); });
  x.save(); x.clip(); path("#d0303c", () => { x.moveTo(-40, -1); x.quadraticCurveTo(-8, 5, 32, 2); x.lineTo(32, 5); x.quadraticCurveTo(-8, 8.5, -40, 2); }); x.restore();
  shape(grad(0, -13, 0, -5, ["#dff4ff", "#5aa8e0"]), () => { x.moveTo(-6, -8); x.quadraticCurveTo(-2, -14, 6, -13.5); x.quadraticCurveTo(13, -13, 17, -7); }); // Kanzel
  circle(4, -9, 2.7, "#eebd96"); path("#6a4632", () => x.arc(4, -9.6, 2.9, Math.PI, 0)); line([[2, -9.4], [7, -9.4]], "#222", 1.3); line([[-1, -11], [2, -12.6]], "#ffffff", 1.2); // Pilot mit Fliegerhaube
  for (let i = 0; i < 4; i++) { circle(-11 - i * 5, -2.4, 1.7, "#2a3f6e"); circle(-11.5 - i * 5, -2.9, .6, "#bfe6ff"); }
  shape(red, () => { x.moveTo(-26, 0); x.lineTo(-39, 4); x.lineTo(-43, 3); x.lineTo(-34, -2); });
  shape(grad(0, 2, 0, 20, ["#f4f6fa", "#b4bdce", "#7b869c"]), () => { x.moveTo(12, 3); x.lineTo(-1, 19); x.quadraticCurveTo(-6, 21, -11, 19); x.lineTo(-5, 3); });
  line([[-3, 18], [-9, 18]], "#d0303c", 2.4);
  shape("#59637a", () => { x.moveTo(29, -2.5); x.quadraticCurveTo(35, -1, 35, .8); x.quadraticCurveTo(35, 2.5, 29, 4); });
  x.fillStyle = "#e8eef622"; x.beginPath(); x.ellipse(33, .8, 2.6, 14, 0, 0, 7); x.fill(); const sp = Math.cos(time * 40); line([[33, .8 - 13 * sp], [33, .8 + 13 * sp]], "#2a2d36cc", 2);
  if (phase !== "day") { circle(-6, 19, 4, "#ff303044"); circle(-6, 19, 1.6, "#ff5050"); if (time % 1 < .3) { circle(-36, -17, 5, "#ffffff55"); circle(-36, -17, 1.7, "#fff"); } }
  x.restore();
}
function drawBalloon(f) {
  const [c1, c2] = BALLOONS[f.look], sway = Math.sin((f.age || 0) * 1.3) * .045;
  x.save(); x.translate(f.x, f.y); x.rotate(f.down ? Math.sin(f.rot) * .25 : sway);
  const slack = f.down ? .66 + Math.max(0, Math.sin(time * 6)) * .06 : 1;
  // Hülle: Tropfenform aus gewölbten Stoffbahnen
  x.save(); x.scale(1, slack);
  const hull = () => { x.beginPath(); x.moveTo(-8, 27); x.bezierCurveTo(-15, 20, -29, 10, -29, -6); x.bezierCurveTo(-29, -23, -16, -33, 0, -33); x.bezierCurveTo(16, -33, 29, -23, 29, -6); x.bezierCurveTo(29, 10, 15, 20, 8, 27); x.closePath(); };
  hull(); x.fillStyle = c1; x.fill();
  x.save(); hull(); x.clip();
  // eine Bahn ist der Streifen zwischen zwei Nähten, die oben und unten zusammenlaufen
  const seam = k => x.bezierCurveTo(k * 38, -24, k * 38, 8, k * 8, 27);
  const seamUp = k => x.bezierCurveTo(k * 38, 8, k * 38, -24, 0, -33);
  for (const [from, to] of [[-1, -.62], [-.28, .28], [.62, 1]]) { x.fillStyle = c2; x.beginPath(); x.moveTo(0, -33); seam(from); x.lineTo(to * 8, 27); seamUp(to); x.fill(); }
  x.strokeStyle = "#00000038"; x.lineWidth = .9;
  for (const k of [-1, -.62, -.28, .28, .62, 1]) { x.beginPath(); x.moveTo(0, -33); seam(k); x.stroke(); }
  for (const [y, c] of [[-3, "#ffffffd0"], [1, "#00000040"]]) { x.strokeStyle = c; x.lineWidth = 2.6; x.beginPath(); x.moveTo(-32, y - 4); x.quadraticCurveTo(0, y + 8, 32, y - 4); x.stroke(); } // Zierband
  const ball = x.createRadialGradient(-11, -18, 2, -2, -6, 40); ball.addColorStop(0, "#ffffff80"); ball.addColorStop(.25, "#ffffff18"); ball.addColorStop(.65, "#00000010"); ball.addColorStop(1, "#00000080");
  x.fillStyle = ball; x.fillRect(-32, -36, 64, 66);
  if (!f.down && phase !== "day") { const lit = x.createRadialGradient(0, 27, 2, 0, 20, 36); lit.addColorStop(0, "#ffd070a0"); lit.addColorStop(1, "#ffd07000"); x.fillStyle = lit; x.fillRect(-32, -20, 64, 50); } // von innen beleuchtet
  x.restore();
  hull(); x.strokeStyle = "#1a1020"; x.lineWidth = 1.2; x.stroke();
  x.fillStyle = "#ffffffc0"; x.beginPath(); x.ellipse(-14, -20, 3.2, 8, .6, 0, 7); x.fill();
  circle(0, -32.5, 2.6, "#3b2a1a"); // Ventilkappe
  x.restore();
  const by = 40, neck = 27 * slack;
  rect(-8, neck - 1, 16, 3.4, c2); rect(-8, neck + 2, 16, 1.2, "#1a1020");
  for (const [top, foot] of [[-8, -9], [-3, -4], [3, 4], [8, 9]]) line([[top, neck + 2], [foot, by]], "#3a2a20", .8);
  if (!f.down) { // Brenner mit lodernder Flamme
    rect(-4, by - 7, 8, 2.4, "#8a93a6");
    const tall = 8 + Math.sin(time * 17) * 2 + Math.sin(time * 29);
    const halo = x.createRadialGradient(0, by - 11, 1, 0, by - 11, 15); halo.addColorStop(0, "#ffb02080"); halo.addColorStop(1, "#ffb02000"); circle(0, by - 11, 15, halo);
    for (const [c, w, h] of [["#ff7a10", 3.4, 1], ["#ffd23a", 2.2, .72], ["#fff6d0", 1.1, .42]]) { x.fillStyle = c; x.beginPath(); x.moveTo(-w, by - 7); x.quadraticCurveTo(-w, by - 7 - tall * h * .6, Math.sin(time * 23), by - 7 - tall * h); x.quadraticCurveTo(w, by - 7 - tall * h * .6, w, by - 7); x.fill(); }
    for (const [dx, i] of [[-4.5, 1], [4.5, 3]]) { // Fahrgäste, einer winkt
      rect(dx - 2.6, by - 3, 5.2, 4, shirtOf(i)); circle(dx, by - 5.5, 3, "#eebd96"); circle(dx - 1, by - 5.8, .6, "#222"); circle(dx + 1, by - 5.8, .6, "#222");
      rect(dx - 3, by - 8.8, 6, 2, i === 1 ? "#5a3a22" : "#e8c23a");
    }
    line([[6.5, by - 2], [11, by - 9 + Math.sin(time * 6) * 3]], "#eebd96", 1.4);
  }
  // Weidenkorb mit Flechtwerk, Polsterrand und Sandsäcken
  const wicker = x.createLinearGradient(-10, 0, 10, 0); wicker.addColorStop(0, "#c8905a"); wicker.addColorStop(.45, "#9a6438"); wicker.addColorStop(1, "#5a3418");
  x.fillStyle = wicker; x.beginPath(); x.moveTo(-11, by); x.lineTo(11, by); x.lineTo(9, by + 12); x.quadraticCurveTo(0, by + 14, -9, by + 12); x.fill();
  for (let row = 0; row < 3; row++) for (let i = -9 + (row % 2) * 2; i < 9; i += 4) rect(i, by + 3 + row * 3, 2, 1.6, "#00000040");
  line([[-11, by], [11, by]], "#3a2010", 3.6); line([[-11, by - .6], [11, by - .6]], "#d8a878", 1.6);
  for (const d of [-1, 1]) { line([[d * 10, by + 1], [d * 12.5, by + 7]], "#3a2a20", .7); x.fillStyle = "#c8b890"; x.beginPath(); x.ellipse(d * 12.8, by + 9.5, 2.6, 3.4, d * .2, 0, 7); x.fill(); }
  x.restore();
}
const shirtOf = i => SHIRT[i % SHIRT.length];
