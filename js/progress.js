"use strict";
/* ---------- Fortschritt: Waffen kommen nach und nach ---------- */
// Reihenfolge, in der Siege gegen den Computer Waffen freischalten (Nummern wie in WEAPONS)
const ORDER = [0, 9, 2, 11, 4, 5, 1, 10, 3, 12, 6, 8, 7, 13]; // der Bananen-Mehrfachwerfer ist die stärkste und kommt zuletzt
const LAST = CITIES.length - 1; // letztes Level; die Waffen sind schon vorher alle da
// Testmodus für die Levelübergänge: index.html?test (mit &level=7 ab Level 7). Gegen den Computer dauert ein Match
// 10 Sekunden und beginnt mit 9:0; der echte Spielstand wird nicht überschrieben. Nur beim lokalen Start.
const TEST = new URLSearchParams(location.search).has("test") && (location.protocol === "file:" || /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname));
// Die Level wurden umsortiert (gt-map = Fassung der Reihenfolge): Wer schon weiter war, bleibt in seiner Stadt.
// Wer im alten Krankenhaus oder Kaufhaus stand, hatte alles bis Kairo oder Skopje geschafft und spielt dahinter weiter.
{
  const MOVED = { 1: [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 12, 13, 14, 15, 16], 2: [0, 1, 2, 4, 5, 6, 8, 9, 10, 11, 12, 13, 13, 13, 14, 15, 16] }[store.get("gt-map", 1)];
  if (MOVED) { const w = +store.get("gt-wins", 0) || 0; if (w > 0) store.set("gt-wins", MOVED[Math.min(w, MOVED.length - 1)]); store.set("gt-map", 3); }
}
let wins = Math.max(0, Math.min(LAST, +store.get("gt-wins", 0) || 0));
{ // zum Ausprobieren: index.html?level=5 (Paris, 5 Waffen) oder ?wins=3; gilt nur für diesen Aufruf, bis man gewinnt
  const q = new URLSearchParams(location.search), lv = q.has("level") ? +q.get("level") - 1 : q.has("wins") ? +q.get("wins") : null;
  if (lv !== null && !isNaN(lv)) wins = Math.max(0, Math.min(LAST, lv | 0));
}
// Wer schon vor den neuen Waffen gespielt hat, behält alles, was in der alten Reihenfolge freigeschaltet war
if (store.get("gt-arms") == null) store.set("gt-arms", [0, 9, 2, 4, 5, 1, 3, 6, 8, 7].slice(0, Math.max(0, +store.get("gt-wins", 0) || 0) + 1).join());
// Der Mehrfachwerfer kam früher schon als siebte Waffe: Wer ihn hatte, behält ihn (und alles andere bis dahin)
if (store.get("gt-order") !== "2") {
  const w = +store.get("gt-wins", 0) || 0;
  if (w > 0) store.set("gt-arms", [...new Set([...String(store.get("gt-arms")).split(","), ...[0, 9, 2, 11, 4, 5, 13, 1, 10, 3, 12, 6, 8, 7].slice(0, w + 1)].map(Number))].join());
  store.set("gt-order", "2");
}
const KEPT = String(store.get("gt-arms")).split(",").map(Number);
const unlocked = () => ORDER.filter((w, i) => i <= wins || KEPT.includes(w));
// gegen den Computer: nur freigeschaltete Waffen (Bruno hat dieselben); zu zweit und online alle. Waffe 1 ist immer die einzelne Banane
const arsenal = () => mode === "ai" ? unlocked() : ORDER;
const startWeapon = () => 0;
function pickWeapon(g, slot) {
  const a = arsenal();
  if (slot >= 0 && slot < a.length) { g.weapon = a[slot]; tone(500, 700, .06, "square", .03); }
}
function cycleWeapon(g, step = 1) {
  const a = arsenal(), i = a.indexOf(g.weapon);
  g.weapon = a[((i < 0 ? 0 : i) + step + a.length) % a.length];
  tone(500, 700, .06, "square", .03);
}
const slotOf = g => Math.max(0, arsenal().indexOf(g.weapon)) + 1;
// Sieg gegen Bruno: liefert die Nachricht für den Endbildschirm
let pendingScene = null;
function wonAgainstBruno() {
  if (wins >= LAST) return "allUnlocked";
  wins++; if (!TEST) store.set("gt-wins", wins);
  pendingScene = CITIES[wins].scene || (TRAVEL[CITIES[wins].id] ? "travel" : null); // Reise dorthin läuft vor dem nächsten Match
  labels();
  return ORDER[wins] === undefined || KEPT.includes(ORDER[wins]) ? ["newLevel", { c: ["cities", wins] }] : ["unlocked", { w: ["weapons", ORDER[wins]] }];
}
