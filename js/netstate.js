"use strict";
/* ---------- Spielstand fürs Netz: nur schicken, was der Gast nicht selbst ausrechnen kann ---------- */
// Der Gastgeber führt mit, was der Gast gerade vor sich hat (Schatten), und rechnet es mit derselben Vorhersage weiter wie dieser.
// Geschickt wird nur, was davon abweicht. Einmal pro Sekunde geht jedes Objekt vollständig hinüber:
// Der Gast kann ein paar Bilder vor- oder nachgehen oder kurz gehangen haben, das weiß der Schatten nicht.
const NET = { every: 1 / 20, beat: 20, rate: 40 * 1024 }; // Takt, genauer Abgleich alle 20 Takte, Obergrenze in Byte pro Sekunde (Playgama erlaubt 64 KB)
const LISTS = ["martians", "slime", "gorillas", "bananas", "blaze", "flyers", "graves", "heli", "ghost", "fate", "sudden", "rooms", "swim"];
const SCALARS = ["wind", "left", "score", "civ", "civBy", "shake", "sunHurt", "sunMood", "state", "endT"];
// Nur für die Rechnung beim Gastgeber oder beim Zeichnen gesetzt
const HOSTONLY = new Set(["px", "py", "best", "seen", "navT", "dive", "level", "ran", "sec", "moveT", "lastX", "fled", "wet", "burstT", "stride", "face", "tick", "hit", "lit", "spread", "gen", "next", "at", "base", "speed", "scare", "tiltV", "cdT", "rooms", "swim"]);
// So weit darf ein Wert danebenliegen, bevor er sofort nachgeschickt wird
const SLACK = { x: 1.5, y: 1.5, vx: 6, vy: 6, rot: .5, tilt: .03, burn: .1, age: .12, t: .12, fall: 3, left: .15, shake: .06, sunMood: .15, endT: .1, heat: .5, up: .1, open: .15, rest: .15,
  cd: .1, throwT: .08, jumpCd: .15, hostage: .15, shield: .1, blessT: .15, poison: .15, reload: .3, deadT: .15 };
const FADES = ["throwT", "cd", "shield", "jumpCd", "hostage", "blessT", "poison", "reload"];

const newStand = () => ({ s: {}, l: Object.fromEntries(LISTS.map(k => [k, new Map()])) });
let netIds = new WeakMap(), netId = 0;
const idOf = o => { if (!netIds.has(o)) netIds.set(o, ++netId); return netIds.get(o); };
const short = (k, v) => typeof v === "number" && k !== "seed" ? Math.round(v * 100) / 100 : v;
const one = o => o ? [o] : [];
const things = () => ({ martians, slime, gorillas, bananas, blaze, flyers, graves, heli: one(heli), ghost: one(ghost), fate: one(fate), sudden: one(sudden),
  rooms: fate?.kind === "fire" ? fate.rooms : [], swim: fate?.swim || [] });

// Wie es ohne neue Nachricht weitergeht; läuft beim Gast und im Schatten des Gastgebers gleich
function foresee(st, dt) {
  const { s, l } = st, sink = (o, k) => { if (o[k] > 0) o[k] = Math.max(0, o[k] - dt); };
  sink(s, "shake"); sink(s, "sunMood"); sink(s, "endT");
  if (s.state === "play" && !l.sudden.size) sink(s, "left");
  for (const g of l.gorillas.values()) {
    for (const k of FADES) sink(g, k);
    if (g.dead) { if (s.state === "play") g.deadT -= dt; } else if (g.jump) {
      const j = g.jump; j.t += dt;
      const { k, peak } = jumpArc(j);
      g.x = j.x0 + (j.x1 - j.x0) * k; g.y = (1 - k) * (1 - k) * j.y0 + 2 * k * (1 - k) * peak + k * k * j.y1;
    }
  }
  for (const b of l.bananas.values()) for (let i = 0; i < 5; i++) step(b, dt / 5); // gleiche Schrittweite wie in update()
  for (const f of [...l.flyers.values(), ...l.heli.values()]) {
    if (f.down) { if (f.kind !== "balloon") f.vy += 200 * dt; else f.fall += dt; if (f.kind === "plane") f.rot += dt * 3 * f.dir; }
    f.x += f.vx * dt; f.y += f.vy * dt; if (f.age !== undefined) f.age += dt; sink(f, "burn");
  }
  for (const m of l.martians.values()) { m.t += dt; m.up = Math.min(1, m.up + dt * 2); sink(m, "open"); }
  for (const o of l.slime.values()) { if (o.rest) { sink(o, "rest"); continue; } o.age += dt; o.vy += G * grav() * dt; o.x += o.vx * dt; o.y += o.vy * dt; }
  for (const k of ["blaze", "ghost", "fate", "rooms", "sudden"]) for (const o of l[k].values()) o.t += dt;
}

const TURNS = ["jump", "dead", "rest", "down", "drill", "free", "donk", "bounces"]; // hier knickt die Bahn: dann sofort den genauen Ort dazu
const same = (k, a, b) => {
  if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) <= (SLACK[k] ?? 0);
  if (k === "jump" && a && b) return a.x0 === b.x0 && a.x1 === b.x1 && a.y1 === b.y1; // die Zeit läuft auf beiden Seiten mit
  return a === b || (typeof a === "object" && JSON.stringify(a) === JSON.stringify(b));
};
const copy = v => v && typeof v === "object" ? (Array.isArray(v) ? [...v] : { ...v }) : v;
// Unterschied zwischen wirklichem Stand und Schatten; der Schatten ist danach auf dem Stand des Gastes nach dieser Nachricht
function netDiff(sh, beat) {
  const real = { wind, left, score, civ, civBy, shake, sunHurt, sunMood, state, endT }, out = {}, s = {};
  for (const k of SCALARS) if (!(beat % NET.beat) || !same(k, real[k], sh.s[k])) s[k] = sh.s[k] = copy(short(k, real[k]));
  if (Object.keys(s).length) out.s = s;
  const all = things(), l = {};
  for (const name of LISTS) {
    const had = sh.l[name], now = new Set(), d = {};
    for (const o of all[name]) {
      const id = idOf(o), old = had.get(id), c = {}, whole = !old || !((beat + id) % NET.beat) || TURNS.some(k => k in o && !same(k, o[k], old[k])); now.add(id);
      for (const k in o) {
        if (HOSTONLY.has(k) || (name === "gorillas" && k === "lift") || (old && name === "gorillas" && o.p === 1 && (k === "angle" || k === "power"))) continue; // sein Zielen kennt der Gast selbst
        if (name === "bananas" && k === "rot" && old) continue;
        if (whole || !same(k, o[k], old[k])) c[k] = copy(short(k, o[k]));
      }
      if (!old) { had.set(id, Object.fromEntries(Object.entries(c).map(([k, v]) => [k, copy(v)]))); d[id] = c; }
      else if (Object.keys(c).length) { for (const k in c) old[k] = copy(c[k]); d[id] = c; }
    }
    for (const id of had.keys()) if (!now.has(id)) { had.delete(id); d[id] = 0; }
    if (Object.keys(d).length) l[name] = d;
  }
  if (Object.keys(l).length) out.l = l;
  return out;
}
function netApply(st, d) {
  Object.assign(st.s, d.s);
  for (const name of LISTS) for (const [id, c] of Object.entries(d.l?.[name] || {})) {
    const map = st.l[name], old = map.get(+id);
    if (c === 0) map.delete(+id); else if (old) Object.assign(old, c); else map.set(+id, c);
  }
}
// Stand des Gastes in die Spielvariablen legen
function netShow(st) {
  const list = k => [...st.l[k].entries()].sort((a, b) => a[0] - b[0]).map(e => e[1]), first = k => list(k)[0] || null;
  ({ wind, left, civ, civBy, shake, sunHurt, sunMood, state, endT } = st.s);
  score[0] = st.s.score[0]; score[1] = st.s.score[1];
  martians = list("martians"); slime = list("slime"); gorillas = list("gorillas"); bananas = list("bananas"); blaze = list("blaze"); flyers = list("flyers"); graves = list("graves");
  heli = first("heli"); ghost = first("ghost"); sudden = first("sudden"); fate = first("fate");
  if (fate) { fate.rooms = list("rooms"); fate.swim = list("swim"); }
}
