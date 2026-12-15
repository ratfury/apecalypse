"use strict";
/* ---------- Online (WebRTC über PeerJS) ---------- */
// Der Gastgeber (Kong) rechnet das Spiel. Der Gast (Bruno) schickt Eingaben und zeigt den Stand an.
let peer = null, conn = null, me = 0, room = "", outbox = [], shareOn = false, netN = 0, lastAim = "", lastAsk = {};
const PREFIX = "apecalypse-";
const isGuest = () => mode === "online" && me === 1;
function share(name, args) { if (shareOn) outbox.push([name, args]); }
function send(data) { if (conn?.open) conn.send(data); }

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
  const p = peer; peer = conn = null; shareOn = false; outbox = []; me = 0; room = "";
  if (p) { p.destroy(); try { sdk?.game.leftRoom(); } catch {} }
}
function netError(text) { leaveOnline(); state = "menu"; msg = null; mode = "online"; lobby(text, { join: true }); }
function roomUpdate(joinable) { try { sdk?.game.updateRoom({ roomId: room, isJoinable: joinable, inviteParams: { room } }); } catch {} }
function inviteUrl() {
  try { const l = sdk?.game.inviteLink({ room }); if (l) return l; } catch {}
  const u = new URL(location.href); u.searchParams.set("room", room); return u.href;
}

function openPeer(id) {
  if (!window.Peer) { netError("noLib"); return null; }
  const p = id ? new Peer(id) : new Peer();
  p.on("error", e => { if (peer === p) netError(e.type === "peer-unavailable" ? "noRoom" : ["netFail", { e: e.type }]); });
  return p;
}
function hostRoom() {
  leaveOnline(); state = "menu"; mode = "online"; me = 0;
  room = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[n % 32]).join("");
  lobby("opening", { join: true });
  if (!(peer = openPeer(PREFIX + room))) return;
  peer.on("open", () => {
    $("link").value = inviteUrl();
    lobby(["waiting", { c: room }], { invite: true, join: true });
    roomUpdate(true);
  });
  peer.on("connection", c => {
    if (conn) { c.on("open", () => c.close()); return; } // Raum voll
    conn = c;
    c.on("data", d => hostData(c, d));
    c.on("close", () => { if (conn === c) netError("fled"); });
  });
}
async function hostData(c, d) {
  if (conn !== c || !d) return;
  if (d.hello !== undefined) {
    const guest = String(d.hello).slice(0, 16), own = await myName();
    names[0] = own || "Kong"; names[1] = guest || "Bruno";
    send({ names: [...names] });
    roomUpdate(false);
    $("lobby").hidden = true; shareOn = true; newMatch();
    return;
  }
  const g = gorillas[1];
  if (!g || state !== "play") return;
  if (Number.isFinite(d.angle) && Number.isFinite(d.power)) { g.angle = clamp(d.angle, 0, 180); g.power = clamp(d.power, 1, 100); }
  if (Number.isInteger(d.weapon) && WEAPONS[d.weapon]) g.weapon = d.weapon;
  const act = { fire: () => fire(g), jl: () => jump(g, -1), jr: () => jump(g, 1), shield: () => hostage(g) };
  if (Object.hasOwn(act, d.act)) act[d.act]();
}
function joinRoom(code) {
  code = String(code).trim().toUpperCase();
  if (!/^[A-Z2-9]{8}$/.test(code)) { mode = "online"; lobby("badCode", { join: true }); return; }
  leaveOnline(); state = "menu"; mode = "online"; me = 1; room = code; gorillas = []; msg = null;
  lobby("connecting");
  if (!(peer = openPeer())) return;
  peer.on("open", () => {
    const c = conn = peer.connect(PREFIX + code, { reliable: true });
    c.on("open", async () => send({ hello: await myName() }));
    c.on("data", d => { if (conn === c) guestData(d); });
    c.on("close", () => { if (conn === c) netError("hostGone"); });
  });
  setTimeout(() => { if (isGuest() && room === code && !gorillas.length) netError("noConn"); }, 15000);
}

// Host → Gast: 20-mal pro Sekunde der Spielstand plus alles, was dazwischen passiert ist
function netTick() {
  if (!shareOn || ++netN % 3) return;
  send({ ev: outbox, s: { martians, slime, gorillas, bananas, blaze, heli, flyers, ghost, graves, wind, left, score, civ, civBy, fate, sudden, shake, sunHurt, sunMood, state, endT } });
  outbox = [];
}
const REPLAY = {
  tone, boom, say, crater, darken, crumble, addPart: p => { if (gore || !["blood", "limb", "head"].includes(p.kind)) parts.push({ ...p }); },
  spray: (px, py, n, kind, spd) => { if (gore || (kind !== "blood" && kind !== "limb")) spray(px, py, n, kind, spd); },
  city: (seed, ci) => buildCity(seed, CITIES[ci] ? ci : 0),
  heap: px => rubbleHeap(px),
  collapse, char,
  start: p => { phase = p === "day" ? "day" : "night"; parts = []; stains = []; msg = null; $("lobby").hidden = true; },
};
function guestData(d) {
  if (d.names) { names[0] = String(d.names[0]); names[1] = String(d.names[1]); return; }
  if (!d.s) return;
  for (const [name, args] of d.ev) if (Object.hasOwn(REPLAY, name)) REPLAY[name](...args);
  const aim = gorillas[1] && state === "play" ? { angle: gorillas[1].angle, power: gorillas[1].power, weapon: gorillas[1].weapon } : null;
  const n = d.s, was = gorillas[1]?.reload || 0;
  ({ martians, slime, gorillas, bananas, blaze, heli, flyers, ghost, graves, wind, left, civ, civBy, fate, sudden, shake, sunHurt, sunMood, state, endT } = n);
  score[0] = n.score[0]; score[1] = n.score[1];
  if (aim && aim.weapon === 3 && gorillas[1].reload > was + 1) aim.weapon = gorillas[1].lastW ?? 9; // gerade abgefeuert
  if (aim) Object.assign(gorillas[1], aim); // eigenes Zielen nicht vom Netz zurücksetzen lassen
}
function guestUpdate(dt) {
  time += dt;
  if (msg && (msg.t -= dt) <= 0) msg = null;
  shake = Math.max(0, shake - dt);
  for (const b of bananas) { step(b, dt); if (!b.rest) b.rot += dt * 12; contrail(b); }
  const g = gorillas[1];
  if (g && state === "play" && !g.dead) {
    steer(g, dt);
    const aim = `${g.angle.toFixed(1)}/${g.power.toFixed(1)}`;
    if (aim !== lastAim && ++netN % 3 === 0) { lastAim = aim; send({ angle: g.angle, power: g.power }); }
  }
  fateFx(); blazeFx(); updateParts(dt);
}
function ask(act, g) {
  const now = performance.now();
  if (g.dead || now - (lastAsk[act] || 0) < 150) return;
  lastAsk[act] = now;
  send({ act, angle: g.angle, power: g.power, weapon: g.weapon });
}

$("online").onclick = () => { try { ac ||= new AudioContext(); ac.resume(); } catch {} hostRoom(); };
$("join").onclick = () => { try { ac ||= new AudioContext(); ac.resume(); } catch {} joinRoom($("code").value); };
$("cancel").onclick = showMenu;
$("copy").onclick = async () => { $("link").select(); try { await navigator.clipboard.writeText($("link").value); copyKey = "copied"; } catch { copyKey = "copyself"; } labels(); };

// Start über Einladungslink, Freundesliste oder "Instant Multiplayer"
