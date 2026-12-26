"use strict";
/* ---------- Geräusche ---------- */
// Jedes Geräusch hat einen Namen und kommt aus einer Tondatei; im Code erzeugte Töne sind bei Playgama verboten.
// k = Tonhöhe, 1 ist normal. Erzeugt mit promo/musik/klang/klang.py, geschnitten mit schnitt.py.
// Name: [Datei, Lautstärke, Tonhöhe, Pause in ms bis zum nächsten gleichen, Verzögerung in s].
const KLANG = {
  wurf: ["wurf", .45], abschuss: ["abschuss", .5], marsch: ["marsch", .6], bazooka: ["bazooka", .75], klick: ["klick", .4], flamme: ["flamme", .35, 1, 90], brand: ["brand", .4, 1, 120], klack: ["klack", .4], prall: ["klack", .5], piep: ["piep", .3], donk: ["donk", .6], plopp: ["plopp", .5],
  schuss: ["schuss", .35, 1, 40], treffer: ["treffer", .5, 1, 50], boing: ["boing", .5], bohrer: ["bohrer", .5], zerlegen: ["zerlegen", .5], bereit: ["bereit", .4], waffe: ["waffe", .3], knopf: ["waffe", .3, .85], probe: ["bereit", .5],
  knall: ["knall", .85, 1, 40], beben: ["grossknall", .95], reaktor: ["grossknall", 1, .85], einsturz: ["einsturz", .8, 1, 150], rutsch: ["einsturz", .6, 1.12, 150], knirschen: ["knirschen", .6, 1, 200], broeckeln: ["knirschen", .45, 1.15, 200], puff: ["puff", .6], affe: ["affe", .8], welken: ["welken", .6], trauer: ["trauer", .45, 1, 500, .5], engel: ["engel", .45],
  sprung: ["sprung", .4], schild: ["schild", .5], trippeln: ["trippeln", .25, 1, 200], alarm: ["alarm", .4], ernst: ["alarm", .45, 1.15], wind: ["wind", .45], sturm: ["sturm", .4, 1, 250], welle: ["welle", .9], geiger: ["geiger", .35], spucke: ["spucke", .5], schleim: ["schleim", .6], quetsch: ["quetsch", .5], sonne: ["donk", .6, .7], platsch: ["platsch", .5], brenner: ["brenner", .2], sack: ["wurf", .35, .7],
  zaehlen: ["piep", .4], los: ["piep", .5, 1.6], raketenstart: ["raketenstart", .85], klappe: ["klappe", .6], landung: ["knirschen", .45, .85], gong: ["gong", .4], flugzeug: ["flugzeug", .55], pfeifen: ["pfeifen", .4], hupe: ["hupe", .4], schiff: ["schiff", .5], zug: ["zug", .4], abflug: ["flugzeug", .55], glocke: ["glocke", .4],
  geisel: ["quetsch", .4, 1.2], schrei: ["pfeifen", .3, 1, 150], sturz: ["pfeifen", .35, .85, 150], klatsch: ["schleim", .45], // nur in der blutigen Fassung
};
const takes = new Map(), lastAt = {}; // Datei → Tonpuffer
let voices = 0, raw = [...new Set(Object.values(KLANG).map(s => s[0]))].map(f => [f, fetch(`audio/klang/${f}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)]);
function loadSounds() { // sobald der Ton erlaubt ist
  for (const [f, data] of raw || []) data.then(d => d && ac.decodeAudioData(d)).then(b => {
    if (!b) return;
    const s = b.getChannelData(0); let i = 0; while (i < s.length && Math.abs(s[i]) < .01) i++; // Vorlauf der MP3 überspringen, sonst hinkt der Knall
    takes.set(f, { b, from: Math.max(0, i / b.sampleRate - .002) });
  }).catch(() => {});
  raw = null;
}
function play(name, k = 1) {
  const s = KLANG[name], t = s && takes.get(s[0]), now = performance.now();
  if (!t || !audible() || voices > 28 || now - (lastAt[name] ?? -1e9) < (s[3] ?? 25)) return;
  lastAt[name] = now;
  const n = ac.createBufferSource(), g = ac.createGain();
  n.buffer = t.b; n.playbackRate.value = (s[2] ?? 1) * k * (/^(piep|zaehlen|los|bereit|probe|engel|trauer|gong|glocke)$/.test(name) ? 1 : rnd(.94, 1.06)); g.gain.value = s[1]; // Wiederholtes klingt nie ganz gleich
  n.connect(g).connect(bus); voices++; n.onended = () => voices--; n.start(ac.currentTime + (s[4] ?? 0), t.from);
}
function sfx(name, k = 1) {
  share("sfx", [name, Math.round(k * 100) / 100]);
  play(name, k);
}
document.addEventListener("click", e => { const b = e.target.closest?.("button"); if (b && b.id !== "snd") play("knopf"); }); // Töne für die Bedienung
