"use strict";
/* ---------- Burgfräulein im Turm des Märchenschlosses ---------- */
// Sie wohnt in einem ganz normalen Zimmer (windows) und teilt dessen Schicksal. Alle 26 Sekunden lässt sie den Zopf herunter,
// ein Ritter klettert daran hoch und rutscht kurz vor dem Ziel wieder ab.
const ROUND = 26, DOWN = 3, SLIP = 17, FELL = 18.4, UP = 22.5;
function bower(mid, y) {
  const r = castleRoom(mid, y, 26, 33, "maiden", { arch: [13, 13, 2, 2], n: 1, maiden: true }), left = mid - 13, top = y - 16.5;
  cx.fillStyle = "#b9b2a0"; cx.beginPath(); cx.roundRect(left - 3.5, top - 3.5, 33, 39, [16, 16, 2, 2]); cx.fill();
  cx.save(); cx.beginPath(); cx.roundRect(left, top, 26, 33, r.arch); cx.clip();
  const warm = cx.createRadialGradient(mid, y + 2, 2, mid, y, 24); warm.addColorStop(0, "#d98a52"); warm.addColorStop(.6, "#7a3040"); warm.addColorStop(1, "#2a1224");
  cx.fillStyle = warm; cx.fillRect(left, top, 26, 33);
  for (const d of [-1, 1]) { cx.fillStyle = d < 0 ? "#a02c46" : "#7c1f38"; cx.beginPath(); cx.moveTo(mid + d * 14, top); cx.lineTo(mid + d * 3, top); cx.quadraticCurveTo(mid + d * 7, y, mid + d * 13, y + 9); cx.lineTo(mid + d * 14, y + 9); cx.fill(); } // Vorhänge
  cx.restore();
  cx.fillStyle = "#d8d2c2"; cx.fillRect(left - 5, y + 15, 36, 4.5); cx.fillStyle = "#00000055"; cx.fillRect(left - 5, y + 19.5, 36, 1.5); // Sims
  windows.push(r);
}
function drawMaiden() {
  const r = windows.find(w => w.maiden);
  if (!r || !r.n) return;
  const { x: px, y: py } = r, t = (time + r.seed * 3) % ROUND, scared = r.panic > 0, sill = py + 15, foot = Math.max(sill + 12, Math.min(H - 93, sill + 190));
  const let_ = seg(t, .6, DOWN + .6) * (1 - seg(t, UP, UP + 2.4)), long = (foot - sill) * let_, bounce = t < DOWN + 2 && t > DOWN ? Math.sin((t - DOWN) * 9) * 3 * (DOWN + 2 - t) : 0;
  const hold = t > 5 && t < SLIP, climb = hold ? clamp((t - 5) / (SLIP - 5), 0, 1) * .86 + Math.abs(Math.sin(t * 2.6)) * .012 : 0;
  // Zopf: quillt über das Sims und hängt vor dem Turm, je länger, desto mehr packt ihn der Wind
  const at = k => [px + 10 + 13 * Math.min(1, k * 5) + (wind * .12 + Math.sin(time * 1.5 - k * 2.6) * 3.4 + (hold ? Math.sin(t * 2.6) * 2 : 0)) * k * k * let_, sill + k * (long + bounce)];
  if (long > 3) {
    const n = Math.max(2, Math.round(long / 5)), pts = []; for (let i = 0; i <= n; i++) pts.push(at(i / n));
    line([[px + 4, sill - 12], [px + 9, sill - 2], ...pts], INK, 8.4); line([[px + 4, sill - 12], [px + 9, sill - 2], ...pts], "#b97a12", 6.6);
    for (let i = 0; i < n; i++) { // Flechtwerk: Strähnen abwechselnd von links und rechts
      const [a, b] = pts[i], d = i % 2 ? 1 : -1;
      x.save(); x.translate(a + d * .9, b + 2.5); x.rotate(d * .75); x.fillStyle = "#f2c53a"; x.beginPath(); x.ellipse(0, 0, 3.9, 2, 0, 0, 7); x.fill(); x.fillStyle = "#fff0a0"; x.beginPath(); x.ellipse(-.6, -.6, 2, .7, 0, 0, 7); x.fill(); x.restore();
    }
    const [ex, ey] = pts[n]; // Schleife und Quaste
    for (const d of [-2.4, 0, 2.4]) line([[ex, ey], [ex + d, ey + 8 + Math.sin(time * 3 + d) * .8]], "#e0a820", 2.2);
    poly([[ex, ey], [ex - 5.5, ey - 3], [ex - 5.5, ey + 3]], "#c22a4a"); poly([[ex, ey], [ex + 5.5, ey - 3], [ex + 5.5, ey + 3]], "#c22a4a"); circle(ex, ey, 1.6, "#ff7a90");
  }
  // sie selbst, lehnt auf dem Sims und schaut nach unten
  const hx = px + (scared ? Math.sin(time * 24) * 1.2 : Math.sin(time * .9) * 1.1 + 1), hy = sill - 14 + Math.sin(time * 2) * .5, look = scared ? 0 : let_ > .4 ? 1 : 0;
  x.fillStyle = "#d89a1c"; x.beginPath(); x.ellipse(hx - .4, hy + 2, 7.2, 8.6, 0, 0, 7); x.fill(); x.strokeStyle = INK; x.lineWidth = 1; x.stroke(); // Haar hinter dem Kopf
  path("#3f7fa8", () => { x.moveTo(px - 8, sill); x.quadraticCurveTo(px - 8, sill - 8, px - 1, sill - 8); x.lineTo(px + 3, sill - 8); x.quadraticCurveTo(px + 9, sill - 8, px + 9, sill); }); rect(px - 3, sill - 8, 7, 1.8, "#f4e6c8");
  circle(hx, hy, 4.8, "#f3cba6");
  x.fillStyle = "#f2c53a"; x.beginPath(); x.arc(hx, hy - .6, 5.3, Math.PI * .98, Math.PI * 2.02); x.quadraticCurveTo(hx + 1, hy - 3.6, hx - 5.2, hy - .4); x.fill(); // Pony
  line([[hx - 3.8, hy - 4.6], [hx - 2.4, hy - 7.4], [hx - .9, hy - 5.4], [hx + .3, hy - 8], [hx + 1.5, hy - 5.4], [hx + 3, hy - 7.4], [hx + 4, hy - 4.6]], "#ffe45c", 1.3); // Krönchen
  const blink = time % 3.7 < .13;
  for (const d of [-1.8, 2]) blink ? line([[hx + d - 1, hy + .6], [hx + d + 1, hy + .6]], INK, .8) : (circle(hx + d, hy + .6 + look * .3, 1.15, "#fff"), circle(hx + d + look * .3, hy + .8 + look * .6, .75, "#1c4a6a"));
  circle(hx - 3, hy + 2.3, .9, "#f0907a88"); circle(hx + 3.2, hy + 2.3, .9, "#f0907a88");
  if (scared) circle(hx + .2, hy + 3, 1.4, "#6a1420"); else line([[hx - 1.2, hy + 2.8], [hx + .2, hy + 3.2], [hx + 1.5, hy + 2.8]], "#b8324a", .9);
  if (scared) for (const d of [-1, 1]) line([[px + d * 7, sill - 4], [px + d * 11, sill - 14 + Math.sin(time * 20 + d) * 3]], "#f3cba6", 2);
  else line([[px - 7, sill - 4], [px - 2, sill - .6], [px + 8, sill - 1 - (long > 3 && t > UP ? Math.sin(time * 14) * 2 : 0)]], "#f3cba6", 2.2);
  if (long > 20 && let_ > .95) suitor(t, climb, at, foot);
  const words = scared ? null : t < 4.5 ? 0 : t > SLIP && t < SLIP + 3 ? 1 : null;
  if (words !== null) speech(px, sill - 62, tr(["maid", words * 3 + (Math.floor((time + r.seed * 3) / ROUND) % 3)]));
}
// Der Freier: kleiner Ritter mit Federbusch
function suitor(t, climb, at, foot) {
  if (t <= 3.6 || t >= UP) return;
  const falls = t > SLIP && t < FELL, k = t < 5 ? 1 : t < SLIP ? 1 - climb : falls ? Math.min(1, .14 + ((t - SLIP) / (FELL - SLIP)) ** 2 * .86) : 1;
  const [bx, by] = at(k), reach = Math.sin(t * 5.2) * 3, sits = t >= FELL, y = k === 1 ? foot : by;
  x.save(); x.translate(k === 1 ? at(1)[0] + 10 : bx + 5, y); if (falls) x.rotate((t - SLIP) * 3.4);
  const steel = "#9fb0ba";
  path("#a8243c", () => { x.moveTo(0, -11); x.quadraticCurveTo(8 + Math.sin(time * 7) * 1.5, -6, 7 + wind * .02, 1); x.lineTo(1, -2); }); // Umhang
  if (sits) { line([[0, -3], [5, -2], [8, -1]], INK, 4); line([[0, -3], [5, -2], [8, -1]], steel, 2.6); } else for (const d of [-1, 1]) { const leg = hold(k) ? [[0, -4], [-3, -1 + reach * d * .4], [-5, 2 + reach * d * .5]] : [[0, -4], [d * 2, 0]]; line(leg, INK, 4); line(leg, steel, 2.6); }
  line([[0, -11], [0, -4]], INK, 7); line([[0, -11], [0, -4]], steel, 5.2); rect(-2.4, -8.6, 4.8, 3.6, "#c22a4a");
  if (hold(k)) for (const d of [-1, 1]) { const arm = [[0, -10], [-3, -13 - reach * d * .5], [-5, -16 - reach * d]]; line(arm, INK, 3.4); line(arm, steel, 2.1); }
  else if (falls) for (const d of [-1, 1]) line([[0, -10], [d * 7, -14 + Math.sin(time * 26 + d) * 3]], steel, 2.4);
  else { line([[0, -10], [-4, sits ? -15 : -7]], steel, 2.4); line([[0, -10], [4, -7]], steel, 2.4); }
  circle(0, -15, 4.2, INK); circle(0, -15, 3.4, "#c3d0d6"); rect(-3, -15.8, 6, 1.5, INK); line([[0, -19], [2, -22], [5, -21]], "#e23a4a", 2.2); // Helm mit Feder
  if (sits) for (let i = 0; i < 3; i++) { const a = time * 4 + i * 2.1; text("★", Math.cos(a) * 7, -20 + Math.sin(a) * 2, 7, "#ffe45c"); } // Sternchen sehen
  x.restore();
  if (falls) text("AAAH!", bx + 14, by - 18, 10);
  function hold(k) { return k < 1 && !falls; }
}
function speech(px, py, s) { // Sprechblase, bleibt am linken Rand im Bild
  x.font = `700 10px ${FONT}`;
  const w = x.measureText(s).width + 12, left = Math.max(4, px - w / 2);
  x.beginPath(); x.roundRect(left, py, w, 16, 6); x.moveTo(px - 3, py + 15); x.lineTo(px + 1, py + 23); x.lineTo(px + 6, py + 15); x.fillStyle = "#f6efe0"; x.strokeStyle = INK; x.lineWidth = 2.4; x.lineJoin = "round"; x.stroke(); x.fill();
  x.textAlign = "center"; x.fillStyle = "#22161c"; x.fillText(s, left + w / 2, py + 11.6);
}
// je Sprache drei Sätze beim Herunterlassen und drei nach dem Absturz
for (const [l, t] of Object.entries({
  de: ["Der Aufzug ist kaputt.", "Bitte einzeln klettern!", "Nur Prinzen. Keine Affen.", "Der Nächste, bitte!", "Spliss. Schon wieder.", "Das war Nummer 43."],
  en: ["The lift is broken.", "One at a time, please!", "Princes only. No apes.", "Next, please!", "Split ends. Again.", "That was number 43."],
  fr: ["L'ascenseur est en panne.", "Un seul à la fois !", "Princes seulement. Pas de singes.", "Au suivant !", "Encore des fourches.", "C'était le numéro 43."],
  es: ["El ascensor no funciona.", "¡De uno en uno!", "Solo príncipes. Monos no.", "¡El siguiente!", "Otra vez puntas abiertas.", "Ese era el número 43."],
  zh: ["电梯坏了。", "请一个一个爬！", "只限王子，猩猩免进。", "下一位！", "又分叉了。", "这是第43个。"],
})) TEXTS[l].maid = t;
