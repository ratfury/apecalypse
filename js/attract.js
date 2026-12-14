"use strict";
/* ---------- Bildschirmschoner: Computer gegen Computer ---------- */
const IDLE = 30, AGAIN = 6; // Sekunden bis zum Start bzw. bis zum nächsten Vorführ-Match
let attract = false, lastInput = performance.now(), overSince = 0;
function startAttract() {
  attract = true; mode = "cpu"; names[0] = "Kong"; names[1] = "Bruno";
  keys.clear(); drags.clear(); charge = null; $("menu").hidden = true;
  newMatch();
}
function stopAttract() { attract = false; mode = "ai"; showMenu(); }
// Jeder Klick oder Tastendruck beendet die Vorführung, ohne gleich etwas auszulösen
function wake(e) {
  lastInput = performance.now();
  if (!attract) return;
  if (e.type === "pointerdown" && e.target.closest("#bar")) { if (e.target.id === "home") { attract = false; mode = "ai"; } return; }
  e.stopImmediatePropagation(); e.preventDefault(); stopAttract();
}
addEventListener("pointerdown", wake, true);
addEventListener("keydown", wake, true);
addEventListener("pointermove", () => lastInput = performance.now());
setInterval(() => {
  const now = performance.now();
  if (attract) {
    if (state !== "match") overSince = 0;
    else if (!overSince) overSince = now;
    else if (now - overSince > AGAIN * 1000) { overSince = 0; newMatch(); }
  } else if ((state === "menu" || state === "match") && $("lobby").hidden && mode !== "online" && !document.hidden && now - lastInput > IDLE * 1000) startAttract();
}, 500);
