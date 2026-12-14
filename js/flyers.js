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
  if (!f.down) { // Banner hinter dem Flugzeug
    const bx = f.x - d * 46, n = 8, bw = 118, wave = i => Math.sin(time * 5 - i * .6) * 1.8;
    line([[f.x - d * 30, f.y + 2], [bx, f.y + 2 + wave(0)]], "#444", .8);
    x.fillStyle = "#fffbe8"; x.beginPath();
    for (let i = 0; i <= n; i++) x.lineTo(bx - d * bw * i / n, f.y - 7 + wave(i));
    for (let i = n; i >= 0; i--) x.lineTo(bx - d * bw * i / n, f.y + 11 + wave(i));
    x.fill();
    text(tr(["banners", f.b]), bx - d * bw / 2, f.y + 3 + wave(4), 9, "#b03030");
  }
  x.save(); x.translate(f.x, f.y); if (f.down) x.rotate(f.rot); x.scale(d, 1);
  x.fillStyle = "#e8edf2"; x.beginPath(); x.ellipse(0, 0, 30, 7, 0, 0, 7); x.fill();                 // Rumpf
  x.fillStyle = "#c0392b"; x.beginPath(); x.moveTo(-26, -2); x.lineTo(-38, -14); x.lineTo(-31, -14); x.lineTo(-20, -2); x.fill(); // Seitenleitwerk
  rect(-36, 0, 14, 2.4, "#c0392b");
  x.fillStyle = "#c9d3dc"; x.beginPath(); x.moveTo(-4, 3); x.lineTo(10, 3); x.lineTo(-2, 16); x.lineTo(-10, 16); x.fill(); // Tragfläche
  x.fillStyle = "#6fd0ff"; for (let i = 0; i < 4; i++) x.fillRect(-12 + i * 6, -4, 4, 3);
  rect(28, -2, 4, 4, "#444");
  const sp = time * 40; x.fillStyle = "#33333388"; x.fillRect(31, -9 + Math.sin(sp) * 1, 2, 18);        // Propeller
  if (phase !== "day") { circle(-4, 14, 1.4, "#ff3030"); if (time % 1 < .3) circle(-36, -13, 1.6, "#fff"); }
  x.restore();
}
function drawBalloon(f) {
  const [c1, c2] = BALLOONS[f.look], R = 23, sag = f.down ? Math.max(.45, 1 - f.age * .0) : 1;
  x.save(); x.translate(f.x, f.y); if (f.down) x.rotate(Math.sin(f.rot) * .25);
  const s = f.down ? .62 + Math.max(0, Math.sin(time * 6)) * .06 : 1;
  x.save(); x.scale(1, s);
  x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = c1; x.fill(); x.clip();
  x.fillStyle = c2; for (const dx of [-14, 0, 14]) { x.beginPath(); x.ellipse(dx, 0, 5.5, R, 0, 0, 7); x.fill(); }
  x.fillStyle = "#ffffff22"; x.beginPath(); x.ellipse(-8, -8, 6, 10, -.5, 0, 7); x.fill();
  x.restore();
  const by = 40;
  line([[-15, 14], [-6, by]], "#444", .9); line([[15, 14], [6, by]], "#444", .9); line([[0, 20], [0, by]], "#444", .6);
  rect(-8, by, 16, 10, "#8a5a36"); rect(-8, by, 16, 2, "#a8744a");
  if (!f.down) {
    const flame = Math.sin(time * 14) * 1.5; x.fillStyle = "#ffb020"; x.beginPath(); x.ellipse(0, by - 8, 2, 4 + flame, 0, 0, 7); x.fill();
    for (const [dx, i] of [[-3.5, 1], [3.5, 3]]) { circle(dx, by - 3, 2.6, "#eebd96"); rect(dx - 1.6, by - .5, 3.2, 2, shirtOf(i)); }
    line([[3.5, by - 1], [7, by - 7 + Math.sin(time * 6) * 3]], "#eebd96", 1.2);                // winkt
  }
  x.restore();
}
const shirtOf = i => SHIRT[i % SHIRT.length];
