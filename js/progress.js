"use strict";
/* ---------- Fortschritt: Waffen kommen nach und nach ---------- */
// Reihenfolge, in der Siege gegen den Computer Waffen freischalten (Nummern wie in WEAPONS)
const ORDER = [0, 9, 2, 4, 5, 1, 3, 6, 8, 7];
const LAST = CITIES.length - 1; // letztes Level; die Waffen sind schon vorher alle da
// Testmodus für die Levelübergänge: index.html?test (mit &level=7 ab Level 7). Gegen den Computer dauert ein Match
// 10 Sekunden und beginnt mit 9:0; der echte Spielstand wird nicht überschrieben. Nur beim lokalen Start.
const TEST = new URLSearchParams(location.search).has("test") && (location.protocol === "file:" || /^(localhost|127\.|\[::1\]|192\.168\.|10\.)/.test(location.hostname));
let wins = Math.max(0, Math.min(LAST, +store.get("gt-wins", 0) || 0));
{ // zum Ausprobieren: index.html?level=4 (Paris, 4 Waffen) oder ?wins=3; gilt nur für diesen Aufruf, bis man gewinnt
  const q = new URLSearchParams(location.search), lv = q.has("level") ? +q.get("level") - 1 : q.has("wins") ? +q.get("wins") : null;
  if (lv !== null && !isNaN(lv)) wins = Math.max(0, Math.min(LAST, lv | 0));
}
// gegen den Computer: nur freigeschaltete Waffen (Bruno hat dieselben); zu zweit und online alle außer der Starterbanane
const arsenal = () => mode === "ai" ? ORDER.slice(0, Math.min(wins + 1, ORDER.length)) : ORDER.slice(1);
const startWeapon = () => mode === "ai" ? 0 : 9;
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
  return ORDER[wins] === undefined ? ["newLevel", { c: ["cities", wins] }] : ["unlocked", { w: ["weapons", ORDER[wins]] }];
}
