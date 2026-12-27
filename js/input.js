"use strict";
/* ---------- Eingabe ---------- */
const keys = new Set(), drags = new Map(); // je Finger ein Affe, so geht Touch auch zu zweit
let charge = null; // linke Maustaste gehalten: Stärke steigt von 20 auf 100
// u/d Winkel, jl/jr Sprung, f halten lädt die Stärke, loslassen wirft
const KEYS = [{ u: ["KeyW"], d: ["KeyS"], f: ["Space"], jl: ["KeyA"], jr: ["KeyD"], s: ["KeyF"], w: ["KeyX"] },
  { u: ["ArrowUp"], d: ["ArrowDown"], f: ["Enter", "NumpadEnter"], jl: ["ArrowLeft"], jr: ["ArrowRight"], s: ["Slash"], w: ["KeyM"] }];
// allein: Pfeiltasten oder WASD. Zu zweit teilt man sich die Tastatur wie in KEYS.
const SOLO = { u: ["ArrowUp", "KeyW"], d: ["ArrowDown", "KeyS"], f: ["Space", "Enter", "NumpadEnter"], jl: ["ArrowLeft", "KeyA"], jr: ["ArrowRight", "KeyD"], s: ["KeyF"], w: ["KeyX"] };
const keysOf = g => mode === "2p" ? [KEYS[g.p]] : !isLocal(g) ? [] : [SOLO];
const down = list => list.some(c => keys.has(c));
const keyCharges = new Map(); // je Affe die laufende Ladung von Taste oder Wurfknopf
function steer(g, dt) {
  if (charge?.p === g.p) g.power = Math.min(100, 20 + (charge.t += dt) * 60); // bleibt oben stehen
  const c = keyCharges.get(g.p);
  if (c) g.power = Math.min(100, 20 + (c.t += dt) * 60);
  for (const k of keysOf(g)) {
    g.angle = clamp(g.angle + (down(k.u) - down(k.d)) * 50 * dt, MIN_ANGLE, 180);
    if (down(k.jl)) jump(g, -1);
    if (down(k.jr)) jump(g, 1);
    if (down(k.s)) hostage(g);
  }
}
const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
// Die Maus zielt: Winkel = Richtung vom Affen zum Zeiger. Zu zweit zählt die Bildhälfte.
const mousePlayer = s => mode === "online" ? me : mode === "2p" && s.x > W / 2 ? 1 : 0;
// Bloßes Überfahren zielt nie nach hinten, sonst zeigt die Waffe am Levelstart zufällig weg vom Gegner
function mouseAim(g, s, held = true) {
  const dx = (s.x - g.x) * facing(g), dy = g.y - 40 - s.y;
  if (!held && dx < 0) return;
  const a = Math.atan2(dy, dx) * 180 / Math.PI; // unter dem Affen nach vorn bis MIN_ANGLE, nach hinten unten bleibt es waagerecht
  g.angle = a < -90 ? 180 : Math.max(MIN_ANGLE, a);
}
cv.addEventListener("contextmenu", e => e.preventDefault());
const onDown = e => {
  if (state === "match") {
    nextMatch();
    return;
  }
  if (state !== "play") return;
  const s = pos(e);
  // Tipp auf den Waffennamen: linke Hälfte zurück, rechte vor
  for (const g of gorillas) if (isLocal(g)) {
    const b = weaponBox(g), m = e.pointerType === "mouse" ? 0 : 12; // Finger dürfen etwas danebentippen
    const nearApe = Math.abs(s.x - g.x) < 60 && Math.abs(s.y - (g.y - 20)) < 80; // dort will man zielen, auch wenn die Anzeige darunter liegt
    if (!nearApe && s.x >= b.x - m && s.x < b.x + b.w + m && s.y > b.y - m && s.y < b.y + b.h + m) { cycleWeapon(g, s.x < b.x + b.w / 2 ? -1 : 1); return; }
  }
  if (!isLocal(gorillas[mousePlayer(s)])) return; // beim Zuschauen steuert niemand
  if (e.pointerType === "mouse") {
    const g = gorillas[mousePlayer(s)];
    if (e.button === 2) { // Rechtsklick: eigener Affe = Schild, daneben = Sprung
      if (Math.abs(s.x - g.x) < 28 && Math.abs(s.y - (g.y - 20)) < 32) hostage(g);
      else jump(g, Math.sign(s.x - g.x) || 1);
    } else if (e.button === 0) { mouseAim(g, s); charge = { p: g.p, t: 0 }; cv.setPointerCapture(e.pointerId); }
    return;
  }
  // Finger im Bild: zielt dorthin, geworfen wird mit dem Wurfknopf (touch.js). Auf dem eigenen Affen: Schild
  const g = gorillas[mousePlayer(s)], own = Math.abs(s.x - g.x) < 30 && Math.abs(s.y - (g.y - 20)) < 34;
  drags.set(e.pointerId, { ...s, p: g.p, own }); cv.setPointerCapture(e.pointerId);
  if (!own) mouseAim(g, s);
};
cv.addEventListener("pointerdown", onDown);
cv.addEventListener("pointermove", e => {
  if (state !== "play") return;
  if (e.pointerType === "mouse") { const s = pos(e), g = gorillas[charge ? charge.p : mousePlayer(s)]; if (g && isLocal(g)) mouseAim(g, s, !!charge); }
  else {
    const d = drags.get(e.pointerId), s = pos(e);
    if (d && (d.moved ||= Math.hypot(s.x - d.x, s.y - d.y) > 24 || !d.own)) mouseAim(gorillas[d.p], s);
  }
});
cv.addEventListener("pointerup", e => {
  if (e.pointerType === "mouse" && e.button === 0 && charge) {
    const c = charge;
    charge = null;
    if (state === "play" && c.t > .12) fire(gorillas[c.p]); // ein kurzer Klick wirft nichts vor die eigenen Füße
    return;
  }
  const d = drags.get(e.pointerId);
  drags.delete(e.pointerId);
  if (d?.own && !d.moved && state === "play") hostage(gorillas[d.p]);
});
// Mausrad blättert durch die Waffen
let wheelAt = 0;
cv.addEventListener("wheel", e => {
  e.preventDefault();
  const g = state === "play" && !paused && gorillas.find(isLocal), now = performance.now();
  if (!g || !e.deltaY || now - wheelAt < 110) return;
  wheelAt = now; cycleWeapon(g, Math.sign(e.deltaY));
}, { passive: false });
cv.addEventListener("pointercancel", e => { drags.delete(e.pointerId); charge = null; });
// nächstes Match per Klick, Leertaste oder Enter; das Menü erreicht man oben über „Menü“
function nextMatch() {
  if (endT) return; // kurz warten, damit ein letzter Wurf nicht gleich weiterklickt
  if (mode !== "online") restart(); else if (!isGuest()) newMatch();
}
function press(code, repeat) {
  if (paused) return false;
  if (state === "match" && ["Space", "Enter", "NumpadEnter"].includes(code)) { if (!repeat) nextMatch(); return true; }
  if (state === "play" && !repeat) for (const g of gorillas) {
    const digit = /^(?:Digit|Numpad)([0-9])$/.exec(code);
    if (digit && isLocal(g) && (mode !== "2p" || !g.p)) pickWeapon(g, (+digit[1] + 9) % 10);
    if (keysOf(g).some(k => k.w.includes(code))) cycleWeapon(g);
    if (keysOf(g).some(k => k.f.includes(code))) keyCharges.set(g.p, { code, t: 0 });
  }
  if (state !== "play" || ![...KEYS, SOLO].some(k => Object.values(k).some(list => list.includes(code)))) return false;
  keys.add(code);
  return true;
}
function release(code) {
  keys.delete(code);
  for (const [p, c] of keyCharges) if (c.code === code) {
    keyCharges.delete(p);
    if (state === "play" && c.t > .12 && gorillas[p]) fire(gorillas[p]); // ein Antippen wirft nichts vor die eigenen Füße
  }
}
addEventListener("keydown", e => { if (press(e.code, e.repeat)) e.preventDefault(); });
addEventListener("keyup", e => release(e.code));
// R startet jederzeit ein neues Spiel (im Menü im zuletzt gewählten Modus), aber nie online
addEventListener("keydown", e => {
  if (e.code !== "KeyR" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT") return;
  restart();
});
function restart() {
  if (mode === "online") return;
  wakeAudio();
  keys.clear(); drags.clear(); keyCharges.clear(); charge = null;
  $("menu").hidden = true; $("lobby").hidden = true;
  if (mode === "ai" && pendingScene) { const s = pendingScene; pendingScene = null; return playScene(s, restart); }
  names[0] = "Kong"; names[1] = "Bruno";
  newMatch();
}
addEventListener("blur", () => { keys.clear(); keyCharges.clear(); charge = null; });
// Eigene Symbole statt Emojis: kantig wie die Knöpfe. Fläche in Schriftfarbe, .hot in Glutorange
const ICONS = {
  ton: `<path d="M2 9.2 7 8l5.5-4.6v17.2L7 16l-5-1.2z"/><path class="hot line" d="M15.6 8.4c1.9 2 1.9 5.2 0 7.2M18.6 5.4c3.7 3.8 3.7 9.4 0 13.2"/>`,
  ohneMusik: `<path d="M8 4.4 20 2v13.8a3.4 3 0 1 1-2.6-2.9V7.2L10.6 8.6v10a3.4 3 0 1 1-2.6-2.9z"/><path class="cut wide" d="M3.2 3.6 21 21.4"/><path class="hot line" d="M3.2 3.6 21 21.4"/>`,
  stumm: `<path d="M2 9.2 7 8l5.5-4.6v17.2L7 16l-5-1.2z"/><path class="hot line" d="m15.4 8.8 6.4 6.4m0-6.4-6.4 6.4"/>`,
  pause: `<path d="M5 3.6 10.4 3v18L5 20.4zM13.6 3l5.4.6v16.8l-5.4.6z"/>`,
  weiter: `<path class="hot" d="M5.5 2.8 20.5 12 5.5 21.2z"/>`,
  sprache: `<circle cx="12" cy="12" r="10"/><path class="cut" d="M2 12h20M12 2v20M12 2C6 7.5 6 16.5 12 22M12 2c6 5.5 6 14.5 0 20"/>`,
  gewalt: `<path d="M12 2.2c-5.4 0-9 3.5-9 8.2 0 3 1.5 5 3.6 6.2l.4 4.8h10l.4-4.8c2.1-1.2 3.6-3.2 3.6-6.2 0-4.7-3.6-8.2-9-8.2z"/><path class="cut" d="M10.3 18v3.4M13.7 18v3.4"/><path class="hole" d="m5.9 9.6 4.6 1.2-1.2 3-3.2-.8zm12.2 0-4.6 1.2 1.2 3 3.2-.8z"/>`,
  handy: `<path d="M6 1.8h12v20.4H6z"/><path class="hole" d="M8 4.6h8v12.8H8z"/><path class="hot line" d="M12 6.4v7m-2.8-2.6 2.8 2.8 2.8-2.8"/>`,
};
// Beschriftet einen Knopf mit Symbol; nur bei Änderung, sonst ginge ein Klick mitten im Austausch verloren
function face(el, icon, text) {
  if (el.dataset.face === icon + text) return;
  el.dataset.face = icon + text;
  el.innerHTML = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[icon]}</svg>`; el.append(text);
}
let status = null, copyKey = "copy";
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = TEXTS[lang][el.dataset.t]);
  $("menu").querySelector("h1").innerHTML = "<span>Ape</span><span>Calypse</span>" + (CG || PG ? "" : "<b>Beta</b>"); // zwei Zeilen wie auf einem Filmplakat; das Beta-Schild nicht bei CrazyGames und Playgama
  $("code").placeholder = tr("code");
  $("copy").textContent = tr(copyKey);
  $("status").textContent = tr(status);
  face($("lang"), "sprache", LABEL[lang]);
  if ($("gore")) face($("gore"), "gewalt", `${tr("gore")}: ${tr(["gorelv", gore])}`);
  if ($("install")) face($("install"), "handy", tr("install"));
  if (sound && !music) face($("snd"), "ohneMusik", tr("nomus")); else face($("snd"), sound ? "ton" : "stumm", `${tr("sound")}: ${tr(sound ? "on" : "off")}`);
  // Anleitung: am Rechner Maus und Tasten, mit dem Finger nur die Fingerbedienung, Schritt für Schritt. Es zählt das Gerät, nicht die Fenstergröße
  const rows = tr("help").split("<br>"), phone = [rows[0], ...rows[2].replace(/^[^:：]*[:：]\s*/, "").split(/\s*·\s*/), rows[6]];
  $("help").querySelector("summary").textContent = { de: "Steuerung", en: "Controls", fr: "Commandes", es: "Controles", zh: "操作说明" }[lang];
  $("help").querySelector("div").innerHTML = (touchUI ? phone : rows.filter((_, i) => i !== 2)).map(r => `<p>${r.replace(/[◀▶▲▼]/g, "$&\uFE0E")}</p>`).join("");
  $("prog").textContent = tr(["prog", { n: unlocked().length, m: ORDER.length }]);
}
$("lang").onclick = () => { lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; store.set("gt-lang", lang); labels(); $("lang").blur(); };
$("gore").onclick = () => { gore = (gore + 1) % 3; store.set("gt-gore", gore); if (!gore) { stains = []; parts = []; } labels(); $("gore").blur(); };
$("snd").onclick = () => { // an, ohne Musik, aus
  if (sound && music) music = false; else if (sound) sound = false; else sound = music = true;
  store.set("gt-snd", sound ? "1" : "0"); store.set("gt-mus", music ? "1" : "0"); wakeAudio(); sfx("probe"); labels(); $("snd").blur(); }; // ein Ton zur Probe
function showMenu() { cancelScene(); leaveOnline(); if (mode === "online") mode = "ai"; state = "menu"; msg = null; keys.clear(); drags.clear(); keyCharges.clear(); charge = null; $("menu").hidden = false; }
$("help").addEventListener("toggle", () => { if ($("help").open) $("help").scrollIntoView({ block: "start", behavior: "smooth" }); }); // sonst öffnet sich der Text auf dem Handy hinter der Leiste
$("home").onclick = () => { showMenu(); $("home").blur(); };
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
  wakeAudio();
  mode = b.dataset.mode; b.blur(); restart();
});
