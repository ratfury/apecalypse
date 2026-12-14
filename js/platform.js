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
let ac;
function tone(f0, f1, dur, type = "square", vol = .08) {
  share("tone", [f0, f1, dur, type, vol]);
  if (!sound || sdkMute || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function boom(vol = .35) {
  share("boom", [vol]);
  if (!sound || sdkMute || !ac) return;
  const n = ac.sampleRate * .6 | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = b; f.type = "lowpass"; f.frequency.value = 700; g.gain.value = vol;
  s.connect(f).connect(g).connect(ac.destination); s.start();
}
const dirge = () => [196, 196, 196, 233, 220, 196].forEach((f, i) => setTimeout(() => tone(f, f * .97, .3, "sawtooth", .05), 500 + i * 280));
