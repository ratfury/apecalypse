"use strict";
/* ---------- Hintergrundmusik ---------- */
// Schleichende Agentenmusik ohne Kick und Bass: Den Krach machen die Einschläge. Eine Schleife von 28 Takten. Die Datei hat vorn und hinten eine halbe Sekunde Überlappung, damit der Vorlauf von MP3 nicht zu hören ist.
// Erzeugt mit promo/musik/agent.py, geschnitten mit promo/musik/schleife.py. Geladen wird erst nach der ersten Eingabe: Vorher darf ohnehin nichts klingen, und das Spiel startet schneller.
const LOOP = { file: "audio/musik.mp3", from: .5, len: 56, loud: .2, phone: .5 }; // kleine Lautsprecher brauchen mehr Pegel
let music = store.get("gt-mus", "1") === "1", tune = null;
for (const [l, t] of Object.entries({ de: "Ohne Musik", en: "No music", fr: "Sans musique", es: "Sin música", zh: "无音乐" })) TEXTS[l].nomus = t;
function startMusic(out) {
  if (tune) return;
  const gain = ac.createGain(), door = ac.createBiquadFilter(); gain.gain.value = 0; door.type = "lowpass"; door.frequency.value = 900;
  door.connect(gain).connect(out); tune = { gain, door, node: null, busy: false, retry: 0 };
}
async function loadMusic() {
  tune.busy = true;
  try {
    const r = await fetch(LOOP.file); if (!r.ok) throw 0;
    const node = ac.createBufferSource(); node.buffer = await ac.decodeAudioData(await r.arrayBuffer());
    node.loop = true; node.loopStart = LOOP.from; node.loopEnd = LOOP.from + LOOP.len; node.connect(tune.door); node.start(0, LOOP.from); tune.node = node;
  } catch { tune.retry = performance.now() + 20000; } // kein Netz oder als Datei geöffnet: Das Spiel läuft auch ohne
  tune.busy = false;
}
// Im Match volle Musik; in Menü, Pause und am Matchende leiser und dumpf, wie durch die Clubtür
function mixMusic() {
  if (!tune || ac.state !== "running") return;
  gate.gain.setTargetAtTime(sound && !sdkMute ? 1 : 0, ac.currentTime, .015); // Ton aus heißt sofort aus: Auch schon angestoßene Geräusche klingen nicht nach
  const on = sound && music && !sdkMute, live = (state === "play" || state === "scene") && !paused, t = ac.currentTime;
  if (on && !tune.node && !tune.busy && performance.now() > tune.retry) loadMusic();
  tune.gain.gain.setTargetAtTime(on ? (touchUI ? LOOP.phone : LOOP.loud) * (live ? 1 : .6) : 0, t, on ? .25 : .04);
  tune.door.frequency.setTargetAtTime(live ? 18000 : 900, t, .2);
}
setInterval(mixMusic, 150);
