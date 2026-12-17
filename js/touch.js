"use strict";
/* ---------- Handy: Daumenknöpfe, gleiche Bedienung wie auf der Tastatur ---------- */
// ◀ ▶ springen · ▲ ▼ Winkel · Wurfknopf halten lädt die Stärke, loslassen wirft. Zielen geht auch mit dem Finger im Bild (input.js).
let touchUI = matchMedia("(pointer: coarse)").matches;
addEventListener("pointerdown", e => { if (e.pointerType === "touch") touchUI = true; }, true);

// iPhone: Nur ein abgefangenes touchstart verhindert Lupe, Markierung und Zoom beim Halten; die Pointer-Ereignisse kommen trotzdem an
const noTouch = el => { for (const ev of ["touchstart", "touchmove", "touchend"]) el.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); };
noTouch(cv);
for (const ev of ["selectstart", "dragstart", "gesturestart"]) document.addEventListener(ev, e => { if (e.target.tagName !== "INPUT") e.preventDefault(); });
// welcher Affe gemeint ist, entscheidet sich beim Drücken
const padOwner = side => mode === "2p" ? gorillas[side] : gorillas.find(isLocal);
// Der Wurfknopf zeigt immer die gewählte Waffe
const throwIcons = [];
function showWeapon(icon, w, wait = 0) { // wait: so viele Sekunden lädt sie noch
  if (icon.w === w && icon.wait === wait) return;
  icon.w = w; icon.wait = wait;
  onCanvas(icon.c, () => { x.save(); x.translate(24, 24); if (w === 0) { x.translate(0, -3); x.rotate(-.35); drawBanana(17); } else { x.scale(1.95, 1.95); weaponIcon(w, 0, 0); } x.restore(); if (wait) { circle(24, 24, 24, "#000000a0"); text(String(wait), 24, 32, 24, "#fff"); } });
}
function padButton(side, k) {
  const b = document.createElement("button");
  b.className = k === "f" ? "throw" : "arrow"; b.dataset.k = k;
  if (k === "f") { const c = sheet(48, 48); b.append(c); throwIcons.push({ side, c, w: -1 }); showWeapon(throwIcons.at(-1), 0); }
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
// allein: links springen, rechts zielen und werfen · zu zweit: jeder hat alles auf seiner Seite
const solo = [makePad(0, [["jl", "jr"]]), makePad(1, [["u", "d"], ["f"]])], duo = [0, 1].map(s => makePad(s, [["u", "d"], ["jl", "jr"], ["f"]]));
setInterval(() => {
  const on = touchUI && state === "play" && !paused && !attract && gorillas.some(isLocal), two = mode === "2p";
  for (const p of solo) p.hidden = !on || two;
  for (const p of duo) p.hidden = !on || !two;
  if (on) for (const icon of throwIcons) { const g = padOwner(icon.side); if (g) showWeapon(icon, g.weapon, g.weapon === 3 ? Math.ceil(g.reload || 0) : 0); }
}, 100);
