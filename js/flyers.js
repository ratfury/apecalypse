"use strict";
/* ---------- Flugzeug und Heißluftballon (js/balloon.js) fliegen vorbei ---------- */
// noPlanes: Über New York fliegen nur Ballons
let flyers = [], flyT = 10;
function spawnFlyer() {
  const dir = Math.random() < .5 ? 1 : -1;
  if (!CITIES[curCity].noPlanes && Math.random() < .5) flyers.push({ kind: "plane", dir, x: dir > 0 ? -140 : W + 140, y: rnd(36, 100), vx: dir * rnd(95, 135), vy: 0, down: false, b: Math.random() * 4 | 0, rot: 0 });
  else flyers.push(newBalloon(Math.abs(wind) > 15 ? Math.sign(wind) : dir)); // startet mit dem Wind im Rücken
}
function updateFlyers(dt) {
  if (isGuest()) return;
  if ((flyT -= dt) <= 0 && !CITIES[curCity].space) { flyT = rnd(9, 22); if (flyers.length < 2) spawnFlyer(); }
  flyers = flyers.filter(f => {
    f.age = (f.age || 0) + dt;
    if (f.kind === "balloon") return updateBalloon(f, dt);
    if (!f.down) {
      f.x += f.vx * dt;
      return f.x > -220 && f.x < W + 220;
    }
    f.vy += 200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += dt * 3 * f.dir;
    if (Math.random() < .6) spray(f.x, f.y, 1, "smoke", 30);
    if (solid(f.x, f.y + 6) || f.y + 6 > H - 6) {
      explode(f.x, Math.min(f.y + 6, H - 8), 54);
      say("planeT", "planeB");
      return false;
    }
    return true;
  });
}
// liefert true, wenn das Geschoss einen Flieger erwischt hat
function hitFlyer(b) {
  for (const f of flyers) {
    if (f.down) continue;
    const hit = f.kind === "plane" ? Math.abs(b.x - f.x) < 36 && Math.abs(b.y - f.y) < 12 : Math.hypot(b.x - f.x, b.y - (f.y + 4)) < 26 || (Math.abs(b.x - f.x + Math.sin(f.tilt) * 46) < 10 && b.y > f.y + 26 && b.y < f.y + 52);
    if (!hit) continue;
    f.down = true; f.vy = 0; sfx("knall"); spray(b.x, b.y, 30, "fire");
    if (f.kind === "balloon") bailOut(f, b);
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
const shirtOf = i => SHIRT[i % SHIRT.length];
