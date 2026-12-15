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
    g.angle = clamp(g.angle + (down(k.u) - down(k.d)) * 50 * dt, 0, 180);
    if (down(k.jl)) jump(g, -1);
    if (down(k.jr)) jump(g, 1);
    if (down(k.s)) hostage(g);
  }
}
const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
const PULL = 14, FULL = 180; // ab hier zählt das Ziehen; volle Kraft nach 180 Bildpunkten
// Geworfen wird entgegen der Zugrichtung, wie bei einer Schleuder
function slingAim(d, p) {
  const g = gorillas[d.p], dx = p.x - d.x, dy = p.y - d.y, len = Math.hypot(dx, dy);
  d.dx = dx; d.dy = dy; d.armed = len >= PULL;
  if (!d.armed) return;
  d.pulled = true;
  g.angle = clamp(Math.atan2(dy, -dx * facing(g)) * 180 / Math.PI, 0, 180);
  g.power = clamp(len / FULL * 100, 1, 100);
}
// Die Maus zielt: Winkel = Richtung vom Affen zum Zeiger. Zu zweit zählt die Bildhälfte.
const mousePlayer = s => mode === "online" ? me : mode === "2p" && s.x > W / 2 ? 1 : 0;
// Bloßes Überfahren zielt nie nach hinten, sonst zeigt die Waffe am Levelstart zufällig weg vom Gegner
function mouseAim(g, s, held = true) {
  const dx = (s.x - g.x) * facing(g), dy = g.y - 40 - s.y;
  if (!held && dx < 0) return;
  g.angle = dy < 0 ? (dx < 0 ? 180 : 0) : Math.atan2(dy, dx) * 180 / Math.PI;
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
  for (const g of gorillas) if (isLocal(g) && s.y > H - 66 && s.y < H - 8) {
    const from = g.p ? W - 246 : 8;
    if (s.x >= from && s.x < from + 238) { cycleWeapon(g, s.x < from + 119 ? -1 : 1); return; }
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
  drags.set(e.pointerId, { ...s, p: mode === "online" ? me : mode === "2p" && s.x > W / 2 ? 1 : 0 }); cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", e => {
  if (state !== "play") return;
  if (e.pointerType === "mouse") { const s = pos(e), g = gorillas[charge ? charge.p : mousePlayer(s)]; if (g && isLocal(g)) mouseAim(g, s, !!charge); }
  else if (drags.has(e.pointerId)) slingAim(drags.get(e.pointerId), pos(e));
});
cv.addEventListener("pointerup", e => {
  if (e.pointerType === "mouse" && e.button === 0 && charge) {
    const c = charge;
    charge = null;
    if (state === "play" && c.t > .12) fire(gorillas[c.p]); // ein kurzer Klick wirft nichts vor die eigenen Füße
    return;
  } const d = drags.get(e.pointerId);
  drags.delete(e.pointerId);
  if (!d || state !== "play") return;
  const g = gorillas[d.p], p = pos(e);
  slingAim(d, p);
  if (d.armed) fire(g);
  else if (!d.pulled && Math.abs(p.x - g.x) < 30 && Math.abs(p.y - (g.y - 20)) < 34) hostage(g); // Antippen: Schild; zurückgeschoben: abgebrochen
});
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
  try { ac ||= new AudioContext(); ac.resume(); } catch {}
  keys.clear(); drags.clear(); keyCharges.clear(); charge = null;
  $("menu").hidden = true; $("lobby").hidden = true;
  if (mode === "ai" && pendingScene) { const s = pendingScene; pendingScene = null; return playScene(s, restart); }
  names[0] = "Kong"; names[1] = "Bruno";
  newMatch();
}
addEventListener("blur", () => { keys.clear(); keyCharges.clear(); charge = null; });
let status = null, copyKey = "copy";
function labels() {
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  document.querySelectorAll("[data-t]").forEach(el => el.innerHTML = TEXTS[lang][el.dataset.t]);
  $("code").placeholder = tr("code");
  $("copy").textContent = tr(copyKey);
  $("status").textContent = tr(status);
  $("lang").textContent = "🌐 " + LABEL[lang];
  if ($("gore")) $("gore").textContent = `💀 ${tr("gore")}: ${tr(["gorelv", gore])}`;
  $("snd").textContent = `${sound ? "🔊" : "🔇"} ${tr("sound")}: ${tr(sound ? "on" : "off")}`;
  $("prog").textContent = tr(["prog", { n: Math.min(wins + 1, ORDER.length), m: ORDER.length }]);
}
$("lang").onclick = () => { lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; store.set("gt-lang", lang); labels(); $("lang").blur(); };
$("gore").onclick = () => { gore = (gore + 1) % 3; store.set("gt-gore", gore); if (!gore) { stains = []; parts = []; } labels(); $("gore").blur(); };
$("snd").onclick = () => { sound = !sound; store.set("gt-snd", sound ? "1" : "0"); labels(); $("snd").blur(); };
function showMenu() { cancelScene(); leaveOnline(); if (mode === "online") mode = "ai"; state = "menu"; msg = null; keys.clear(); drags.clear(); keyCharges.clear(); charge = null; $("menu").hidden = false; }
$("home").onclick = () => { showMenu(); $("home").blur(); };
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
  try { ac ||= new AudioContext(); ac.resume(); } catch {}
  mode = b.dataset.mode; b.blur(); restart();
});
