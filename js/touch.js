"use strict";
/* ---------- Handy: Daumenknöpfe, gleiche Bedienung wie auf der Tastatur ---------- */
// ◀ ▶ springen · ▲ ▼ Winkel · Wurfknopf halten lädt die Stärke, loslassen wirft. Zielen geht auch mit dem Finger im Bild (input.js).
let touchUI = matchMedia("(pointer: coarse)").matches;
addEventListener("pointerdown", e => { if (e.pointerType === "touch") touchUI = true; }, true);

// welcher Affe gemeint ist, entscheidet sich beim Drücken
const padOwner = side => mode === "2p" ? gorillas[side] : gorillas.find(isLocal);
function padButton(side, k) {
  const b = document.createElement("button");
  b.className = k === "f" ? "throw" : "arrow"; b.dataset.k = k;
  if (k === "f") b.append(onCanvas(sheet(48, 48), () => { x.translate(24, 21); x.rotate(-.35); drawBanana(17); }));
  else b.innerHTML = `<svg viewBox="0 0 24 24" style="transform:rotate(${{ jl: -90, jr: 90, u: 0, d: 180 }[k]}deg)"><path d="M12 5 20 17.5H4z"/></svg>`;
  let code = null;
  const up = () => { if (code) { release(code); code = null; b.classList.remove("held"); } };
  b.addEventListener("pointerdown", e => { e.preventDefault(); const g = padOwner(side); if (!g || code) return; b.setPointerCapture(e.pointerId); code = keysOf(g)[0][k][0]; press(code); b.classList.add("held"); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up);
  b.addEventListener("contextmenu", e => e.preventDefault());
  return b;
}
function makePad(side, rows) {
  const pad = document.createElement("div"); pad.className = `pad side${side}`; pad.hidden = true;
  for (const r of rows) { const row = document.createElement("div"); row.append(...r.map(k => padButton(side, k))); pad.append(row); }
  document.body.append(pad);
  return pad;
}
// allein: links springen, rechts zielen und werfen · zu zweit: jeder hat alles auf seiner Seite
const solo = [makePad(0, [["jl", "jr"]]), makePad(1, [["u", "d"], ["f"]])], duo = [0, 1].map(s => makePad(s, [["u", "d"], ["jl", "jr"], ["f"]]));
setInterval(() => {
  const on = touchUI && state === "play" && !paused && !attract && gorillas.some(isLocal), two = mode === "2p";
  for (const p of solo) p.hidden = !on || two;
  for (const p of duo) p.hidden = !on || !two;
}, 200);
