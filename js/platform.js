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
let ac, bus, woken = 0;
// Browser geben den Ton erst nach einer Eingabe frei, und das Handy nimmt ihn bei Sperrbildschirm, Anruf oder App-Wechsel wieder weg.
// Darum sieht jede Eingabe nach, ob er noch läuft, nicht nur die erste.
function wakeAudio() {
  try {
    // iPhone: „playback“ ist auch bei stumm geschaltetem Klingelton zu hören; bei Ton aus läuft fremde Musik weiter
    if (navigator.audioSession) navigator.audioSession.type = sound ? "playback" : "ambient";
    if (!ac) {
      ac = new AudioContext(); bus = ac.createGain();
      const limit = ac.createDynamicsCompressor(), out = ac.createGain(); limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = .002; limit.release.value = .12;
      out.gain.value = .75; // gleicht die Anhebung aus, die der Begrenzer von sich aus macht
      bus.connect(limit).connect(out).connect(ac.destination);
      startMusic(limit); // js/music.js; über den Begrenzer: Ein Knall drückt die Musik kurz weg
    }
    bus.gain.value = touchUI ? 5 : 1; // kleine Lautsprecher brauchen mehr Pegel, die Spitzen fängt der Begrenzer ab
    if (ac.state !== "running") { woken = performance.now(); ac.resume().catch(() => {}); const kick = ac.createBufferSource(); kick.buffer = ac.createBuffer(1, 1, ac.sampleRate); kick.connect(ac.destination); kick.start(); }
  } catch {}
}
// iPhone: erst das Loslassen zählt als Eingabe. Ein schon beim Aufsetzen des Fingers angelegter AudioContext bleibt stumm.
for (const ev of ["touchend", "pointerup", "mouseup", "click", "keydown"]) addEventListener(ev, wakeAudio, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else wakeAudio(); });
// Solange der Ton steht, nichts ansammeln: Sonst käme beim Aufwachen alles auf einmal
const audible = () => sound && !sdkMute && ac && (ac.state === "running" || performance.now() - woken < 400);
function tone(f0, f1, dur, type = "square", vol = .08) {
  share("tone", [f0, f1, dur, type, vol]);
  if (!audible()) return;
  if (touchUI && type === "sine" && f0 < 200) { f0 *= 3; f1 *= 3; } // so tiefe Töne gibt ein Handy gar nicht wieder
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur);
}
function boom(vol = .35) {
  share("boom", [vol]);
  if (!audible()) return;
  const n = ac.sampleRate * .6 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = "lowpass"; f.frequency.value = 700; g.gain.value = vol;
  s.connect(f).connect(g).connect(bus); s.start();
}
const dirge = () => [196, 196, 196, 233, 220, 196].forEach((f, i) => setTimeout(() => tone(f, f * .97, .3, "sawtooth", .05), 500 + i * 280));
