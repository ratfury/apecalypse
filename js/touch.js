"use strict";
/* ---------- Handy: Daumenknöpfe, gleiche Bedienung wie auf der Tastatur ---------- */
// ◀ ▶ springen · ▲ ▼ Winkel · Wurfknopf halten lädt die Stärke, loslassen wirft · Schildknopf: Mieter vorhalten, einmal pro Leben.
// Zielen geht auch mit dem Finger im Bild (input.js).
let touchUI = matchMedia("(pointer: coarse)").matches;
addEventListener("pointerdown", e => { if (e.pointerType === "touch" && !touchUI) { touchUI = true; labels(); } }, true);
// Hinweise ohne Tasten: Auf dem Handy gibt es weder Leertaste noch P. tr() nimmt sie, sobald mit dem Finger gespielt wird
for (const [l, [tomenu, pausehint, skip]] of Object.entries({
  de: ["(Tippen: weiter)", "Tippen zum Weiterspielen", "Tippen: überspringen"], en: ["(Tap: next match)", "Tap to resume", "Tap to skip"],
  fr: ["(Toucher : suite)", "Toucher pour reprendre", "Toucher pour passer"], es: ["(Toca: siguiente)", "Toca para seguir", "Toca para saltar"], zh: ["（点击继续）", "点击继续", "点击跳过"],
})) Object.assign(TEXTS[l], { touch_tomenu: tomenu, touch_pausehint: pausehint, touch_skip: skip });

// iPhone: Nur ein abgefangenes touchstart verhindert Lupe, Markierung und Zoom beim Halten; die Pointer-Ereignisse kommen trotzdem an
const noTouch = el => { for (const ev of ["touchstart", "touchmove", "touchend"]) el.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); };
noTouch(cv);
for (const ev of ["selectstart", "dragstart", "gesturestart"]) document.addEventListener(ev, e => { if (e.target.tagName !== "INPUT") e.preventDefault(); });
// welcher Affe gemeint ist, entscheidet sich beim Drücken
const padOwner = side => mode === "2p" ? gorillas[side] : gorillas.find(isLocal);
// Der Wurfknopf zeigt immer die gewählte Waffe
const throwIcons = [], shields = [];
// Schild: ein Mieter (öffentlich ein Sofakissen) vor einem Wappenschild
const SHIELD_ICON = `<svg viewBox="0 0 24 24"><path d="M12 1.8 20.6 5v6.2c0 5.4-3.6 9.6-8.6 11.2-5-1.6-8.6-5.8-8.6-11.2V5z" fill="#d9ecff"/>${MILD
  ? '<rect x="6.6" y="8.4" width="10.8" height="7.6" rx="2.6" fill="#f28fb0" stroke-width="1.2"/><circle cx="12" cy="12.2" r=".9" fill="#a8466a" stroke="none"/>'
  : '<circle cx="12" cy="8.6" r="2.6" fill="#ffd2a8" stroke-width="1.1"/><path d="M7.4 17.2c.3-3.2 2.1-5.2 4.6-5.2s4.3 2 4.6 5.2z" fill="#4f8a3c" stroke-width="1.1"/>'}</svg>`;
function showWeapon(icon, w, wait = 0) { // wait: so viele Sekunden lädt sie noch
  if (icon.w === w && icon.wait === wait) return;
  icon.w = w; icon.wait = wait;
  onCanvas(icon.c, () => { x.save(); x.translate(24, 24); if (w === 0) { x.translate(0, -3); x.rotate(-.35); drawBanana(17); } else { x.scale(1.95, 1.95); weaponIcon(w, 0, 0); } x.restore(); if (wait) { circle(24, 24, 24, "#000000a0"); text(String(wait), 24, 32, 24, "#fff"); } });
}
function padButton(side, k) {
  const b = document.createElement("button");
  b.className = { f: "throw", s: "shield" }[k] || "arrow"; b.dataset.k = k;
  if (k === "s") { b.innerHTML = SHIELD_ICON; b.setAttribute("aria-label", tr("shieldT")); shields.push({ side, b }); }
  else if (k === "f") { const c = sheet(48, 48); b.append(c); throwIcons.push({ side, c, w: -1 }); showWeapon(throwIcons.at(-1), 0); }
  else b.innerHTML = `<svg viewBox="0 0 24 24" style="transform:rotate(${{ jl: -90, jr: 90, u: 0, d: 180 }[k]}deg)"><path d="M12 5 20 17.5H4z"/></svg>`;
  let code = null;
  const up = () => { if (code) { release(code); code = null; b.classList.remove("held"); } };
  b.addEventListener("pointerdown", e => { e.preventDefault(); const g = padOwner(side); if (!g || code) return; code = keysOf(g)[0][k][0]; press(code); try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add("held"); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up);
  b.addEventListener("contextmenu", e => e.preventDefault());
  return b;
}
function makePad(side, rows) {
  const pad = document.createElement("div"); pad.className = `pad side${side}`; pad.dataset.rows = rows.length; pad.hidden = true;
  for (const r of rows) { const row = document.createElement("div"); row.append(...r.map(k => padButton(side, k))); pad.append(row); }
  noTouch(pad);
  document.body.append(pad);
  return pad;
}
// allein: links ausweichen (Schild, springen), rechts zielen und werfen · zu zweit: jeder hat alles auf seiner Seite.
// Das Schild sitzt oben am Außenrand, dort verdeckt es auch auf kleinen Handys quer nichts vom Spielfeld.
const solo = [makePad(0, [["s"], ["jl", "jr"]]), makePad(1, [["u", "d"], ["f"]])], duo = [0, 1].map(s => makePad(s, [["s"], ["u", "d"], ["jl", "jr"], ["f"]]));
// Wie weit Daumenknöpfe links und rechts (auf kleinen Handys quer zu zweit) über der Waffenanzeige liegen, in Einheiten des Spielbilds (draw.js rückt sie ein)
const padCover = [0, 0];
function measureCover() {
  padCover[0] = padCover[1] = 0;
  const c = cv.getBoundingClientRect(), k = c.width / W;
  if (!k || tall?.hud) return;
  const top = c.top + 72 * k, bottom = c.top + 140 * k; // Höhe der Tafel, siehe weaponBox
  for (const pad of [...solo, ...duo]) if (!pad.hidden) for (const b of pad.querySelectorAll("button")) {
    const r = b.getBoundingClientRect();
    if (r.top >= bottom - 4 || r.bottom <= top + 4) continue; // ein paar Pixel Berührung am Rand zählen nicht
    if (pad.classList.contains("side0")) { if (r.right > c.left) padCover[0] = Math.max(padCover[0], (r.right - c.left + 6) / k); }
    else if (r.left < c.right) padCover[1] = Math.max(padCover[1], (c.right - r.left + 6) / k);
  }
}
setInterval(() => {
  const on = touchUI && state === "play" && !paused && !attract && gorillas.some(isLocal), two = mode === "2p";
  for (const p of solo) p.hidden = !on || two;
  for (const p of duo) p.hidden = !on || !two;
  measureCover();
  if (on) for (const icon of throwIcons) { const g = padOwner(icon.side); if (g) showWeapon(icon, g.weapon, g.weapon === 3 ? Math.ceil(g.reload || 0) : 0); }
  if (on) for (const { side, b } of shields) { const g = padOwner(side); if (g) { b.classList.toggle("on", g.hostage > 0); b.classList.toggle("used", g.shieldUsed && !(g.hostage > 0)); } }
}, 100);
