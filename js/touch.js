"use strict";
/* ---------- Handy: zwei Sprungpfeile; geworfen wird mit der Schleuder (input.js) ---------- */
let touchUI = matchMedia("(pointer: coarse)").matches;
addEventListener("pointerdown", e => { if (e.pointerType === "touch") touchUI = true; }, true);

function padButton(label, cls, key) {
  const b = document.createElement("button");
  b.textContent = label; b.className = cls;
  let code = null;
  const up = () => { if (code) { release(code); code = null; b.classList.remove("held"); } };
  b.addEventListener("pointerdown", e => { e.preventDefault(); b.setPointerCapture(e.pointerId); code = key(); press(code); b.classList.add("held"); });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(ev, up);
  b.addEventListener("contextmenu", e => e.preventDefault());
  return b;
}
// welcher Affe springt, entscheidet sich beim Drücken
function makePad(side, arrows) {
  const pad = document.createElement("div"); pad.className = `pad side${side}`; pad.hidden = true;
  const owner = () => (mode === "2p" ? gorillas[side] : gorillas.find(isLocal));
  for (const [label, k] of arrows) pad.append(padButton(label, "", () => keysOf(owner())[0][k][0]));
  document.body.append(pad);
  return pad;
}
// allein: ◀ links, ▶ rechts · zu zweit: jeder hat beide Pfeile auf seiner Seite
const L = ["◀", "jl"], R = ["▶", "jr"];
const solo = [makePad(0, [L]), makePad(1, [R])], duo = [makePad(0, [L, R]), makePad(1, [L, R])];
setInterval(() => {
  const on = touchUI && state === "play" && !paused && !attract && gorillas.some(isLocal), two = mode === "2p";
  for (const p of solo) p.hidden = !on || two;
  for (const p of duo) p.hidden = !on || !two;
}, 200);
