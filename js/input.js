"use strict";
/* ---------- Eingabe ---------- */
const keys = new Set(), drags = new Map(); // je Finger ein Affe, so geht Touch auch zu zweit
let charge = null; // linke Maustaste gehalten: Stärke steigt von 20 auf 100
const KEYS = [{ l: "KeyA", r: "KeyD", u: "KeyW", d: "KeyS", f: ["Space"], jl: "KeyQ", jr: "KeyE", s: "KeyF", w: "KeyX" }, { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown", f: ["Enter", "NumpadEnter"], jl: "Comma", jr: "Period", s: "Slash", w: "KeyM" }];
// allein: WASD bewegt, Pfeiltasten zielen, Leertaste wirft. Zu zweit teilt man sich die Tastatur wie in KEYS.
const SOLO = { l: "ArrowLeft", r: "ArrowRight", u: "ArrowUp", d: "ArrowDown", f: ["Space", "Enter", "NumpadEnter"], jl: "KeyA", jr: "KeyD", s: "KeyF", w: "KeyX" };
const keysOf = g => mode === "2p" ? [KEYS[g.p]] : !isLocal(g) ? [] : [SOLO];
function steer(g, dt) {
  if (charge?.p === g.p) {
    g.power = Math.min(100, 20 + (charge.t += dt) * 60); // bleibt oben stehen
  }
  for (const k of keysOf(g)) {
    // links/rechts kippt den Zeiger immer in Pfeilrichtung, auch für den rechten Affen
    g.angle = clamp(g.angle + (keys.has(k.l) - keys.has(k.r)) * (g.p ? -1 : 1) * 50 * dt, 0, 180);
    g.power = clamp(g.power + (keys.has(k.u) - keys.has(k.d)) * 40 * dt, 1, 100);
    if (k.f.some(f => keys.has(f))) fire(g);
    if (keys.has(k.jl)) jump(g, -1);
    if (keys.has(k.jr)) jump(g, 1);
    if (keys.has(k.s)) hostage(g);
  }
}
const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
function aimAt(e) {
  const d = drags.get(e.pointerId), g = gorillas[d.p], p = pos(e);
  const dx = (p.x - d.x) * (d.p ? -1 : 1), dy = d.y - p.y, len = Math.hypot(dx, dy);
  if (len < 8) return false;
  g.angle = clamp(Math.atan2(dy, dx) * 180 / Math.PI, 0, 180);
  g.power = clamp(len / 2.2, 1, 100);
  return true;
}
// Die Maus zielt: Winkel = Richtung vom Affen zum Zeiger. Zu zweit zählt die Bildhälfte.
const mousePlayer = s => mode === "online" ? me : mode === "2p" && s.x > W / 2 ? 1 : 0;
function mouseAim(g, s) {
  const dx = (s.x - g.x) * (g.p ? -1 : 1), dy = g.y - 40 - s.y;
  g.angle = dy < 0 ? (dx < 0 ? 180 : 0) : Math.atan2(dy, dx) * 180 / Math.PI;
}
cv.addEventListener("contextmenu", e => e.preventDefault());
cv.addEventListener("pointerdown", e => {
  if (state === "match") {
    if (endT) return;
    if (mode !== "online") restart(); else if (!isGuest()) newMatch(); // nächstes Match; das Menü erreicht man oben über „Menü“
    return;
  }
  if (state !== "play") return;
  const s = pos(e);
  // Tipp auf den Waffennamen: linke Hälfte zurück, rechte vor
  for (const g of gorillas) if (isLocal(g) && s.y > H - 66 && s.y < H - 8) {
    const from = g.p ? W - 246 : 8;
    if (s.x >= from && s.x < from + 238) { cycleWeapon(g, s.x < from + 119 ? -1 : 1); return; }
  }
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
  if (e.pointerType === "mouse") { const s = pos(e), g = gorillas[charge ? charge.p : mousePlayer(s)]; if (g) mouseAim(g, s); }
  else if (drags.has(e.pointerId)) aimAt(e);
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
  const g = gorillas[d.p], p = pos(e), len = Math.hypot(p.x - d.x, p.y - d.y);
  if (len >= 8) { drags.set(e.pointerId, d); aimAt(e); drags.delete(e.pointerId); fire(g); }
  else if (Math.abs(p.x - g.x) < 28 && Math.abs(p.y - (g.y - 20)) < 32) hostage(g);
  else if (Math.abs(p.x - g.x) < 170) jump(g, Math.sign(p.x - g.x));
});
cv.addEventListener("pointercancel", e => { drags.delete(e.pointerId); charge = null; });
addEventListener("keydown", e => {
  if (state === "play" && !e.repeat) for (const g of gorillas) {
    const digit = /^(?:Digit|Numpad)([0-9])$/.exec(e.code);
    if (digit && isLocal(g) && (mode !== "2p" || !g.p)) pickWeapon(g, (+digit[1] + 9) % 10);
    if (keysOf(g).some(k => k.w === e.code)) cycleWeapon(g);
  }
  if (state !== "play" || !KEYS.some(k => [k.l, k.r, k.u, k.d, k.jl, k.jr, k.s, k.w, ...k.f].includes(e.code))) return;
  e.preventDefault(); keys.add(e.code);
});
addEventListener("keyup", e => keys.delete(e.code));
// R startet jederzeit ein neues Spiel (im Menü im zuletzt gewählten Modus), aber nie online
addEventListener("keydown", e => {
  if (e.code !== "KeyR" || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === "INPUT") return;
  restart();
});
function restart() {
  if (mode === "online") return;
  try { ac ||= new AudioContext(); ac.resume(); } catch {}
  keys.clear(); drags.clear(); charge = null;
  $("menu").hidden = true; $("lobby").hidden = true;
  names[0] = "Kong"; names[1] = "Bruno";
  newMatch();
}
addEventListener("blur", () => { keys.clear(); charge = null; });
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
function showMenu() { leaveOnline(); if (mode === "online") mode = "ai"; state = "menu"; msg = null; keys.clear(); drags.clear(); charge = null; $("menu").hidden = false; }
$("home").onclick = () => { showMenu(); $("home").blur(); };
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => {
  try { ac ||= new AudioContext(); ac.resume(); } catch {}
  mode = b.dataset.mode; names[0] = "Kong"; names[1] = "Bruno";
  $("menu").hidden = true; b.blur(); newMatch();
});
