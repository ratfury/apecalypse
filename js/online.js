"use strict";
/* ---------- Online zu zweit ---------- */
// Der Gastgeber (Kong) rechnet das Spiel. Der Gast (Bruno) schickt Eingaben und zeigt den Stand an.
let me = 0, room = "", outbox = [], shareOn = false, lastAim = "", lastAsk = {};
const isGuest = () => mode === "online" && me === 1;
function share(name, args) { if (shareOn) outbox.push([name, args]); }
const send = data => wire.send(data);

async function myName() {
  try { const u = await sdk?.user?.getUser(); if (u?.username) return u.username.slice(0, 16); } catch {}
  return "";
}
function lobby(spec, parts = {}) {
  status = spec; copyKey = "copy"; labels();
  $("menu").hidden = true; $("lobby").hidden = false;
  $("invite").hidden = !parts.invite; $("joinrow").hidden = !parts.join;
}
function leaveOnline() {
  $("lobby").hidden = true;
  shareOn = false; outbox = []; me = 0; room = ""; netReset();
  wire.close();
}
function netError(text) { leaveOnline(); state = "menu"; msg = null; mode = "online"; lobby(text, { join: true }); }
function hostRoom() {
  leaveOnline(); state = "menu"; mode = "online"; me = 0;
  lobby("opening", { join: true });
  wire.host();
}
// Raum steht, jetzt fehlt nur noch der Gegner
function roomOpen(code, link, text = "waiting") {
  room = code; $("link").value = link;
  lobby([text, { c: code }], { invite: true, join: true });
}
async function hostData(d) {
  if (!d) return;
  if (d.hello !== undefined) {
    if (shareOn) return; // läuft schon
    const guest = String(d.hello).slice(0, 16), own = await myName();
    names[0] = own || "Kong"; names[1] = guest || "Bruno";
    if (names[0].toLowerCase() === names[1].toLowerCase()) names[1] = names[1].slice(0, 14) + " 2"; // sonst weiß niemand, wer gewonnen hat
    send({ names: [...names] });
    wire.full?.();
    $("lobby").hidden = true; netReset(); shareOn = true; newMatch();
    return;
  }
  if (Number.isInteger(d.again)) { netAgain = d.again; return; }
  const g = gorillas[1];
  if (!g || state !== "play") return;
  if (Number.isFinite(d.angle) && Number.isFinite(d.power)) { g.angle = clamp(d.angle, MIN_ANGLE, 180); g.power = clamp(d.power, 1, 100); }
  if (Number.isInteger(d.weapon) && WEAPONS[d.weapon]) g.weapon = d.weapon;
  const act = { fire: () => fire(g), jl: () => jump(g, -1), jr: () => jump(g, 1), shield: () => hostage(g) };
  if (Object.hasOwn(act, d.act)) act[d.act]();
}
function joinRoom(code) {
  code = String(code).trim().toUpperCase();
  if (!wire.code.test(code)) { mode = "online"; lobby("badCode", { join: true }); return; }
  leaveOnline(); state = "menu"; mode = "online"; me = 1; room = code; gorillas = []; msg = null;
  lobby("connecting");
  wire.join(code);
  setTimeout(() => { if (isGuest() && room === code && !gorillas.length) netError("noConn"); }, 15000);
}
const greet = async () => send({ hello: await myName() });

/* ---------- Direkt von Gerät zu Gerät (PeerJS) ---------- */
// Das Playgama-Paket tauscht diese Leitung gegen seine eigene aus (playgama/leitung.js)
let wire = (() => {
  const PREFIX = "apecalypse3-"; // Nummer hochzählen, wenn sich die Nachrichten ändern: Alte und neue Fassung treffen sich dann nicht
  let peer = null, conn = null;
  const update = joinable => { try { sdk?.game.updateRoom({ roomId: room, isJoinable: joinable, inviteParams: { room } }); } catch {} };
  const link = () => {
    try { const l = sdk?.game.inviteLink({ room }); if (l) return l; } catch {}
    const u = new URL(location.href); u.searchParams.set("room", room); return u.href;
  };
  const open = id => {
    if (!window.Peer) { netError("noLib"); return null; }
    const p = id ? new Peer(id) : new Peer();
    p.on("error", e => { if (peer === p) netError(e.type === "peer-unavailable" ? "noRoom" : ["netFail", { e: e.type }]); });
    return p;
  };
  return {
    code: /^[A-Z2-9]{8}$/,
    send(data) { if (conn?.open) conn.send(data); },
    close() { const p = peer; peer = conn = null; if (p) { p.destroy(); try { sdk?.game.leftRoom(); } catch {} } },
    full() { update(false); },
    host() {
      room = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]).join("");
      if (!(peer = open(PREFIX + room))) return;
      peer.on("open", () => { roomOpen(room, link()); update(true); });
      peer.on("connection", c => {
        if (conn) { c.on("open", () => c.close()); return; } // Raum voll
        conn = c;
        c.on("data", d => { if (conn === c) hostData(d); });
        c.on("close", () => { if (conn === c) netError("fled"); });
      });
    },
    join(code) {
      if (!(peer = open())) return;
      peer.on("open", () => {
        const c = conn = peer.connect(PREFIX + code, { reliable: true });
        c.on("open", greet);
        c.on("data", d => { if (conn === c) guestData(d); });
        c.on("close", () => { if (conn === c) netError("hostGone"); });
      });
    },
  };
})();

/* ---------- Gastgeber → Gast ---------- */
// Jede Nachricht: n = laufende Nummer, e = was passiert ist, d = Änderungen am Spielstand (js/netstate.js), f = der ganze Stand noch einmal.
// Was die Stadt verändert, merkt sich der Gastgeber: War der Gast kurz weg, bekommt er es nachgereicht.
const LASTING = new Set(["start", "city", "crater", "darken", "crumble", "collapse", "heap", "char"]), COARSE = new Set(["addPart", "spray", "sfx"]);
let shadow = null, stand = null, netN = 0, netT = 0, netBeat = 0, netPot = 0, netSaid = 0, netAgain = null, netLog = [], netHeard = 0, netAsked = 0;
function netReset() { shadow = newStand(); stand = newStand(); netN = netT = netBeat = netSaid = netHeard = netAsked = 0; netPot = NET.rate; netAgain = null; netLog = []; }
const coarse = v => typeof v === "number" ? Math.round(v * 100) / 100 : v && typeof v === "object" ? (Array.isArray(v) ? v.map(coarse) : Object.fromEntries(Object.entries(v).map(([k, o]) => [k, coarse(o)]))) : v;
function netTick(dt) {
  if (!shareOn) return;
  foresee(shadow, dt);
  netPot = Math.min(NET.rate, netPot + NET.rate * dt);
  if ((netT += dt) < NET.every - 1e-6) return;
  netT = 0;
  if (wire.away?.()) netAgain ??= netN; // wenn er wieder da ist, bekommt er den ganzen Stand
  if (wire.away?.() || netPot <= 0) { // Gegner kurz weg oder Leitung voll: Knall und Rauch verfallen, Schäden an der Stadt bleiben vorgemerkt
    outbox = outbox.filter(e => LASTING.has(e[0]) || e[0] === "say"); return;
  }
  const m = { n: ++netN };
  let ev = outbox.map(([k, a]) => COARSE.has(k) ? [k, coarse(a)] : [k, a]); outbox = [];
  for (const e of ev) { if (e[0] === "start") netLog = []; if (LASTING.has(e[0])) netLog.push([netN, e]); }
  if (netAgain !== null) { ev = netLog.filter(e => e[0] > netAgain).map(e => e[1]); shadow = newStand(); netAgain = null; m.f = 1; }
  if (ev.length) m.e = ev;
  Object.assign(m, netDiff(shadow, ++netBeat));
  if (!m.e && !m.s && !m.l && netBeat - netSaid < NET.beat) { netN--; return; } // nichts Neues; einmal pro Sekunde ein Lebenszeichen
  netSaid = netBeat;
  netPot -= JSON.stringify(m).length;
  send(m);
}
const REPLAY = {
  sfx: (n, k) => { if (Object.hasOwn(KLANG, n)) sfx(n, +k || 1); }, say, crater, darken, crumble, addPart: p => { if (gore || !["blood", "limb", "head"].includes(p.kind)) parts.push({ ...p }); },
  spray: (px, py, n, kind, spd) => { if (gore || (kind !== "blood" && kind !== "limb")) spray(px, py, n, kind, spd); },
  city: (seed, ci) => buildCity(seed, CITIES[ci] ? ci : 0),
  heap: px => rubbleHeap(px),
  collapse, char,
  start: p => { phase = p === "day" ? "day" : "night"; parts = []; stains = []; msg = null; $("lobby").hidden = true; },
};
function guestData(d) {
  if (d.names) { names[0] = String(d.names[0]); names[1] = String(d.names[1]); return; }
  if (!Number.isInteger(d.n)) return;
  netHeard = performance.now();
  if (!d.f && d.n !== netN + 1) { // Lücke: den ganzen Stand anfordern und bis dahin nichts Halbes anzeigen
    if (d.n > netN && netHeard - netAsked > 1000) { netAsked = netHeard; send({ again: netN }); }
    return;
  }
  if (d.f) stand = newStand();
  netN = d.n;
  for (const [name, args] of d.e || []) if (Object.hasOwn(REPLAY, name)) REPLAY[name](...args);
  const mine = gorillas[1], aim = mine && state === "play" && !(d.e || []).some(e => e[0] === "start") ? { angle: mine.angle, power: mine.power, weapon: mine.weapon } : null, was = mine?.reload || 0;
  netApply(stand, d); netShow(stand);
  if (aim && gorillas[1]) {
    if (aim.weapon === 3 && gorillas[1].reload > was + 1) aim.weapon = gorillas[1].lastW ?? 9; // gerade abgefeuert
    Object.assign(gorillas[1], aim); // eigenes Zielen nicht vom Netz zurücksetzen lassen
  }
}
const lagging = () => { msg = { title: "lagT", body: ["lagB"], t: .5, t0: .5 }; };
function guestUpdate(dt) {
  time += dt;
  if (msg && (msg.t -= dt) <= 0) msg = null;
  if (state === "play" && performance.now() - netHeard > 1500) { updateParts(dt); return lagging(); } // nichts zu hören: stehen bleiben statt ins Blaue zu rechnen
  foresee(stand, dt); netShow(stand);
  for (const b of bananas) { if (!b.rest) b.rot += dt * 12; contrail(b); }
  const g = gorillas[1];
  if (g && state === "play" && !g.dead) {
    steer(g, dt);
    const aim = `${g.angle.toFixed(1)}/${g.power.toFixed(1)}`;
    if (aim !== lastAim && (netT += dt) >= NET.every) { netT = 0; lastAim = aim; send({ angle: coarse(g.angle), power: coarse(g.power) }); }
  }
  fateFx(); blazeFx(); updateParts(dt);
}
function ask(act, g) {
  const now = performance.now();
  if (g.dead || now - (lastAsk[act] || 0) < 150) return;
  lastAsk[act] = now;
  send({ act, angle: g.angle, power: g.power, weapon: g.weapon });
}

$("online").onclick = () => { wakeAudio(); hostRoom(); };
$("join").onclick = () => { wakeAudio(); joinRoom($("code").value); };
$("cancel").onclick = showMenu;
$("copy").onclick = async () => { $("link").select(); try { await navigator.clipboard.writeText($("link").value); copyKey = "copied"; } catch { copyKey = "copyself"; } labels(); };

// Start über Einladungslink, Freundesliste oder "Instant Multiplayer"
for (const [l, t] of Object.entries({
  de: { lagT: "Verbindung hakt", lagB: "Warte auf den Gegner …" }, en: { lagT: "Bad connection", lagB: "Waiting for your opponent …" }, fr: { lagT: "Connexion instable", lagB: "En attente de l'adversaire …" },
  es: { lagT: "Mala conexión", lagB: "Esperando al rival …" }, zh: { lagT: "连接不稳定", lagB: "正在等待对手……" },
})) Object.assign(TEXTS[l], t);
