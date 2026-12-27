"use strict";
/* ---------- CrazyGames-SDK ---------- */
let sdk = null, sdkPlaying = false, sdkMute = false;
const sdkReady = !(CG && window.CrazyGames) ? Promise.resolve() : (async () => {
  try {
    const s = window.CrazyGames.SDK;
    await s.init();
    sdk = s;
    const apply = st => sdkMute = !!st?.muteAudio;
    apply(s.game.settings); s.game.addSettingsChangeListener?.(apply);
    if (!store.get("gt-lang")) { try { lang = fromLocale(s.user.systemInfo.locale); labels(); } catch {} }
    s.game.loadingStop?.();
  } catch { /* ohne SDK läuft das Spiel normal */ }
})();
function reportPlaying() {
  const p = state === "play" && !attract && !paused; // die Vorführung zählt nicht als Spielen
  if (!sdk || p === sdkPlaying) return;
  sdkPlaying = p;
  try { p ? sdk.game.gameplayStart() : sdk.game.gameplayStop(); } catch {}
}

/* ---------- Ton ---------- */
let ac, bus, gate, woken = 0; // gate: letzte Stufe vor dem Lautsprecher, js/music.js schließt sie bei „Ton aus“
// Browser geben den Ton erst nach einer Eingabe frei, und das Handy nimmt ihn bei Sperrbildschirm, Anruf oder App-Wechsel wieder weg.
// Darum sieht jede Eingabe nach, ob er noch läuft, nicht nur die erste.
function wakeAudio() {
  try {
    // iPhone: „playback“ ist auch bei stumm geschaltetem Klingelton zu hören; bei Ton aus läuft fremde Musik weiter
    if (navigator.audioSession) navigator.audioSession.type = sound ? "playback" : "ambient";
    if (!ac) {
      ac = new AudioContext(); bus = ac.createGain();
      const limit = ac.createDynamicsCompressor(), out = ac.createGain(); gate = ac.createGain(); limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12;
      out.gain.value = .75; // gleicht die Anhebung aus, die der Begrenzer von sich aus macht
      bus.connect(limit).connect(out).connect(gate).connect(ac.destination);
      loadSounds(); // js/klang.js
      startMusic(limit); // js/music.js; über den Begrenzer: Ein Knall drückt die Musik kurz weg
    }
    bus.gain.value = touchUI ? 1.8 : 1; // kleine Lautsprecher brauchen mehr Pegel, die Spitzen fängt der Begrenzer ab
    if (ac.state !== "running") { woken = performance.now(); ac.resume().catch(() => {}); const kick = ac.createBufferSource(); kick.buffer = ac.createBuffer(1, 1, ac.sampleRate); kick.connect(ac.destination); kick.start(); }
  } catch {}
}
// iPhone: erst das Loslassen zählt als Eingabe. Ein schon beim Aufsetzen des Fingers angelegter AudioContext bleibt stumm.
for (const ev of ["touchend", "pointerup", "mouseup", "click", "keydown"]) addEventListener(ev, wakeAudio, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else wakeAudio(); });
// Solange der Ton steht, nichts ansammeln: Sonst käme beim Aufwachen alles auf einmal
const audible = () => sound && !sdkMute && ac && (ac.state === "running" || performance.now() - woken < 400);
