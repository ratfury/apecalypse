"use strict";
/* ---------- Pause: Taste P oder Knopf unter dem Spielfeld ---------- */
let paused = false;
for (const [l, t] of Object.entries({
  de: { pause: "Pause", resume: "Weiter", pausehint: "Tippen oder P zum Weiterspielen" },
  en: { pause: "Pause", resume: "Resume", pausehint: "Tap or press P to resume" },
  fr: { pause: "Pause", resume: "Reprendre", pausehint: "Toucher ou appuyer sur P pour reprendre" },
  es: { pause: "Pausa", resume: "Seguir", pausehint: "Toca o pulsa P para seguir" },
  zh: { pause: "暂停", resume: "继续", pausehint: "点击或按 P 继续" },
})) Object.assign(TEXTS[l], t);
// online läuft das Spiel für den anderen weiter, die Vorführung endet ohnehin bei jeder Taste
const canPause = () => (state === "play" || state === "scene") && mode !== "online" && !attract;
const veil = document.createElement("div"); veil.id = "pauseveil"; veil.hidden = true;
const veilTitle = document.createElement("h1"), veilHint = document.createElement("p");
veil.append(veilTitle, veilHint); $("wrap").append(veil);
function showPause() {
  if (paused && !canPause()) paused = false; // Menü oder neues Match hebt die Pause auf
  $("pause").hidden = !canPause();
  $("pause").textContent = `${paused ? "▶" : "⏸"} ${tr(paused ? "resume" : "pause")}${touchUI ? "" : " (P)"}`;
  veil.hidden = !paused;
  veilTitle.textContent = `⏸ ${tr("pause")}`; veilHint.textContent = tr("pausehint");
}
function setPaused(on) {
  paused = on && canPause();
  if (paused) { keys.clear(); drags.clear(); keyCharges.clear(); charge = null; } // nichts bleibt gedrückt
  showPause();
}
veil.addEventListener("pointerdown", e => { e.stopPropagation(); setPaused(false); });
$("pause").onclick = () => { setPaused(!paused); $("pause").blur(); };
addEventListener("keydown", e => {
  if (e.code !== "KeyP" || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT" || !canPause()) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (!e.repeat) setPaused(!paused);
}, true);
setInterval(showPause, 200);
