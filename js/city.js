"use strict";
/* ---------- Tageszeit ---------- */
// Tag und Nacht wechseln sich von Match zu Match ab (Dämmerung bleibt für spätere Zwecke erhalten)
const SKY = { day: ["#3f8fd8", "#bfe3f5"], dusk: ["#3b2a66", "#f08a4b"], night: ["#0b0a2a", "#3a2550"] };
let phase = store.get("gt-phase", "night") === "day" ? "day" : "night"; // das nächste Match beginnt mit dem Gegenteil
const nextPhase = () => { phase = phase === "day" ? "night" : "day"; store.set("gt-phase", phase); return phase; };

/* ---------- Stadt ---------- */
function addBuilding(px, w, fixed) {
    if (CITIES[curCity].modular) return addModule(px, w);
    const th = CITIES[curCity], h = fixed || rnd(th.h[0], th.h[1]) | 0, y = H - h;
    const base = pick(th.base);
    cx.fillStyle = base; cx.fillRect(px, y, w - 2, h);
    const shade = cx.createLinearGradient(px, 0, px + w, 0);
    shade.addColorStop(0, "#ffffff2e"); shade.addColorStop(.35, "#ffffff00"); shade.addColorStop(1, "#00000066");
    cx.fillStyle = shade; cx.fillRect(px, y, w - 2, h);
    cx.fillStyle = "#00000024";
    for (let by = y + 8; by < H; by += 8) cx.fillRect(px, by, w - 2, 1); // Mauerfugen
    cx.fillStyle = th.roof; cx.fillRect(px, y, w - 2, 6); // Dachgesims, plastisch
    cx.fillStyle = "#ffffff90"; cx.fillRect(px, y, w - 2, 2); cx.fillStyle = "#00000060"; cx.fillRect(px, y + 6, w - 2, 2);
    const gloss = cx.createLinearGradient(px, y, px + w, y + w * .9);
    gloss.addColorStop(.18, "#ffffff00"); gloss.addColorStop(.3, "#ffffff2c"); gloss.addColorStop(.42, "#ffffff00");
    cx.fillStyle = gloss; cx.fillRect(px, y, w - 2, h);
    if (th.merlons) { cx.fillStyle = "#f4f2ec"; for (let mx = px + 3; mx < px + w - 10; mx += 16) cx.fillRect(mx, y, 9, 10); }
    if (th.snow) { // Schneehaube mit Zipfeln und Eiszapfen
      cx.fillStyle = "#f6f9fc"; cx.fillRect(px, y, w - 2, 5);
      for (let sx = px + 4; sx < px + w - 8; sx += rnd(7, 13)) { cx.beginPath(); cx.arc(sx, y + 5, rnd(3, 5), 0, Math.PI); cx.fill(); }
      cx.fillStyle = "#cfe6f4";
      for (let sx = px + 6; sx < px + w - 8; sx += rnd(11, 20)) { cx.beginPath(); cx.moveTo(sx, y + 8); cx.lineTo(sx + 2.4, y + 8); cx.lineTo(sx + 1.2, y + 8 + rnd(5, 12)); cx.fill(); }
    }
    cx.fillStyle = "#0006"; cx.fillRect(px, y + 3, w - 2, 4);
    // Säle (Schloss, Kaufhaus) sind so breit wie das Haus und doppelt so hoch wie ein Zimmer
    const cols = th.big ? 1 : Math.max(1, Math.round((w - 6) / 64)), rw = Math.floor((w - 6) / cols), tall = th.room || 47;
    for (let wy = y + 10; wy + tall + 1 <= H; wy += tall + 5)
      for (let c = 0; c < cols; c++) {
        const room = { big: th.big, x: px + 2 + c * rw + rw / 2, y: wy + tall / 2, w: rw - 4, h: tall, floor: Math.max(1, (H - wy) / (tall + 5) | 0), type: pick(th.types || ["sleep", "eat", "love", "study", "tv", "sleep", "eat", "study", "tv", "empty"]), seed: Math.random() * 10, flip: Math.random() < .5, panic: 0 };
        room.n = { empty: 0, eat: 2, love: 2, knight: 2, tourist: 2, banquet: 2, tree: 2, surgery: 2, blood: 2, revive: 2, waiting: 3, fashion: 2, escalator: 2, perfume: 2, food: 2, sale: 2 }[room.type] ?? (th.big ? 4 : 1);
        room.alive = room.n > 0;
        paintRoom(room);
        windows.push(room);
      }
    buildings.push({ x: px, w, y, color: base });
}
// gleicher Startwert = gleiche Stadt bei beiden Spielern
function buildCity(seed = Math.random() * 2 ** 32 >>> 0, ci = curCity) {
  curCity = ci;
  share("city", [seed, ci]);
  const real = Math.random;
  let a = seed;
  Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  cx.setTransform(RES, 0, 0, RES, 0, 0);
  cx.globalCompositeOperation = "source-over";
  cx.clearRect(0, 0, CW, H);
  buildings = []; windows = [];
  let px = 0;
  if (CITIES[curCity].id === "castle") { buildCastle(); px = W; }
  if (CITIES[curCity].id === "mars") { buildMars(); px = W; }
  while (px < W) {
    const [lo, hi] = CITIES[curCity].bw || [108, 142];
    let w = rnd(lo, hi) | 0; if (W - px - w < lo) w = W - px;
    addBuilding(px, w);
    px += w;
  }
  if (CITIES[curCity].id === "luna") addTubes();
  Math.random = real;
  snapshotCity();
  refreshMask();
}
