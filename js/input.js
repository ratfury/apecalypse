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
cv.addEventListener("pointerdown", e => {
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
});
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
let status = null, copyKey = "copy";
const SMALL = matchMedia("(max-width: 700px), (max-height: 520px)"); // wie in css/style.css
SMALL.addEventListener("change", () => labels());
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = TEXTS[lang][el.dataset.t]);
  $("menu").querySelector("h1").innerHTML = "<span>Ape</span><span>Calypse</span>" + (CG || PG ? "" : "<b>Beta</b>"); // zwei Zeilen wie auf einem Filmplakat; das Beta-Schild nicht bei CrazyGames und Playgama
  $("code").placeholder = tr("code");
  $("copy").textContent = tr(copyKey);
  $("status").textContent = tr(status);
  $("lang").textContent = "🌐 " + LABEL[lang];
  if ($("gore")) $("gore").textContent = `💀 ${tr("gore")}: ${tr(["gorelv", gore])}`;
  $("snd").textContent = sound && !music ? `🔉 ${tr("nomus")}` : `${sound ? "🔊" : "🔇"} ${tr("sound")}: ${tr(sound ? "on" : "off")}`;
  // Anleitung: am Rechner alles, auf dem Handy nur die Fingerbedienung, Schritt für Schritt
  const rows = tr("help").split("<br>"), phone = [rows[0], ...rows[2].replace(/^[^:：]*[:：]\s*/, "").split(/\s*·\s*/), rows[6]];
  $("help").querySelector("summary").textContent = { de: "Steuerung", en: "Controls", fr: "Commandes", es: "Controles", zh: "操作说明" }[lang];
  $("help").querySelector("div").innerHTML = (SMALL.matches ? phone : rows).map(r => `<p>${r}</p>`).join("");
  $("prog").textContent = tr(["prog", { n: unlocked().length, m: ORDER.length }]);
}
$("lang").onclick = () => { lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; store.set("gt-lang", lang); labels(); $("lang").blur(); };
$("gore").onclick = () => { gore = (gore + 1) % 3; store.set("gt-gore", gore); if (!gore) { stains = []; parts = []; } labels(); $("gore").blur(); };
$("snd").onclick = () => { // an, ohne Musik, aus
  if (sound && music) music = false; else if (sound) sound = false; else sound = music = true;
  store.set("gt-snd", sound ? "1" : "0"); store.set("gt-mus", music ? "1" : "0"); wakeAudio(); tone(440, 880, .18, "triangle", .1); labels(); $("snd").blur(); }; // ein Ton zur Probe
function showMenu() { cancelScene(); leaveOnline(); if (mode === "online") mode = "ai"; state = "menu"; msg = null; keys.clear(); drags.clear(); keyCharges.clear(); charge = null; $("menu").hidden = false; }
$("help").addEventListener("toggle", () => { if ($("help").open) $("help").scrollIntoView({ block: "start", behavior: "smooth" }); }); // sonst öffnet sich der Text auf dem Handy hinter der Leiste
$("home").onclick = () => { showMenu(); $("home").blur(); };
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
  wakeAudio();
  mode = b.dataset.mode; b.blur(); restart();
});
