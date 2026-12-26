"use strict";
/* ---------- Marschflugkörper: sucht sich sein Ziel, braucht danach 30 Sekunden zum Nachladen ---------- */
// Er steigt in Wurfrichtung auf, fliegt über die Dächer und stürzt sich auf den Gegner, sobald der Weg frei ist.
// Der Wendekreis ist begrenzt: Wer im letzten Moment springt, kann ihm entkommen.
const CRUISE = { v: 340, turn: 3.4, boost: .22, fuel: 5.5, room: 46 };
const missileTarget = b => { const foe = state === "scene" ? null : gorillas[1 - b.owner]; return foe && !foe.dead ? foe : null; };
// Freie Sicht: auch etwas unterhalb der Linie darf nichts im Weg sein, sonst streift er Dachkanten
function clearShot(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9);
  for (let i = 1; i < n; i++) { const t = i / n, px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t; if (solid(px, py) || (n - i > 5 && solid(px, py + 13))) return false; }
  return true;
}
// höchstes Hindernis zwischen zwei Stellen
function skyline(x0, x1) {
  let top = H;
  for (let px = Math.max(2, Math.min(x0, x1)); px < Math.min(W - 2, Math.max(x0, x1)); px += 10) { let y = 0; while (y < top && !solid(px, y)) y += 5; top = Math.min(top, y); }
  return top;
}
function guide(b, dt) {
  const v = Math.hypot(b.vx, b.vy) || 1, foe = missileTarget(b);
  if (b.age > CRUISE.fuel) { b.vy += G * grav() * dt; return; } // Tank leer
  let a = Math.atan2(b.vy, b.vx);
  if (foe && b.age > CRUISE.boost) {
    if (!(b.navT > b.age)) { // Kurs zehnmal pro Sekunde neu bestimmen
      b.navT = b.age + .1; b.dive = clearShot(b.x, b.y, foe.x, foe.y - 22);
      b.level = b.dive ? 0 : Math.max(24, skyline(b.x, foe.x) - CRUISE.room);
    }
    const s = Math.sign(foe.x - b.x) || 1, to = b.dive ? Math.atan2(foe.y - 22 - b.y, foe.x - b.x) : Math.atan2(b.level - b.y, s * 70);
    const off = Math.atan2(Math.sin(to - a), Math.cos(to - a)), most = CRUISE.turn * dt;
    a += clamp(off, -most, most);
  }
  const speed = v + (CRUISE.v - v) * Math.min(1, 4 * dt);
  b.vx = Math.cos(a) * speed; b.vy = Math.sin(a) * speed;
}
// Nachladen. Nach dem Schuss ist wieder die Waffe von vorher in der Hand
const missileReady = g => !(g.reload > 0);
function loadMissile(g) { g.reload = WEAPONS[3].reload; g.weapon = g.lastW ?? 9; }
function updateMissile(g, dt) {
  if (!(g.reload > 0)) return;
  g.reload = Math.max(0, g.reload - dt);
  if (!g.reload && isLocal(g)) { tone(620, 930, .12, "triangle", .06); setTimeout(() => tone(930, 1240, .16, "triangle", .06), 110); }
}
// Fadenkreuz auf dem Opfer, solange einer unterwegs ist
function drawLock() {
  for (const b of bananas) {
    const foe = b.w === 3 && missileTarget(b); if (!foe || b.age > CRUISE.fuel) continue;
    const d = Math.hypot(b.x - foe.x, b.y - foe.y + 22), r = 25 + Math.min(40, d * .07), hot = d < 170 && time * 9 % 1 < .5;
    x.save(); x.translate(foe.x, foe.y - (foe.lift || 0) - 22); x.rotate(time * 1.3);
    for (const [c, w] of [[INK, 4.5], [hot ? "#ffe45c" : "#ff3b30", 2.2]]) { x.strokeStyle = c; x.lineWidth = w; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; x.beginPath(); x.arc(0, 0, r, a + .3, a + 1.27); x.stroke(); x.beginPath(); x.moveTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6)); x.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5)); x.stroke(); } }
    x.restore();
  }
}
// Ladeanzeige neben der Waffentafel, zur Mitte hin
function drawReload(g, px, py) {
  if (!(g.reload > 0)) return;
  const f = 1 - g.reload / WEAPONS[3].reload;
  px += g.p ? -118 : 244; py += 30;
  plate(px, py - 30, 112, 25, 10, "150,175,175");
  weaponIcon(3, px + 16, py - 17.5);
  x.fillStyle = "#00000099"; x.beginPath(); x.roundRect(px + 32, py - 21, 46, 7, 3.5); x.fill();
  x.fillStyle = "#ff8c1a"; x.beginPath(); x.roundRect(px + 32, py - 21, Math.max(5, 46 * f), 7, 3.5); x.fill();
  text(String(Math.ceil(g.reload)), px + 95, py - 12.5, 13, "#e8eef5");
}
