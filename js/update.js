"use strict";
/* ---------- Update ---------- */
function update(dt) {
  if (isGuest()) return guestUpdate(dt);
  if (mode === "online" && state === "play" && wire.away?.()) { time += dt; netAgain ??= netN; return lagging(); } // der Gegner ist kurz weg: Das Spiel wartet
  time += dt;
  if (msg && (msg.t -= dt) <= 0) msg = null;
  shake = Math.max(0, shake - dt); sunMood = Math.max(0, sunMood - dt);
  if (ghost) ghost.t += dt;
  endT = Math.max(0, endT - dt);

  if (state === "play") {
    if (!sudden && (left -= dt) <= 0) { left = 0; if (score[0] === score[1]) tieBreak(); else endMatch(); }
    if (sudden?.kind !== "wind" && (windT -= dt) <= 0) { windT = 12; wind = Math.round(rnd(-60, 60) * (CITIES[curCity].wind ?? 1)); }
    if (!CITIES[curCity].space && !heli && (heliT -= dt) <= 0) { heli = { x: -60, y: rnd(50, 130), vx: rnd(35, 60), down: false, vy: 0 }; heliT = rnd(10, 25); }
  }

  for (const g of gorillas) {
    g.throwT = Math.max(0, g.throwT - dt); g.cd = Math.max(0, g.cd - dt); updateMissile(g, dt);
    g.shield = Math.max(0, g.shield - dt); g.jumpCd = Math.max(0, g.jumpCd - dt); g.hostage = Math.max(0, g.hostage - dt); g.blessT = Math.max(0, (g.blessT || 0) - dt); g.poison = Math.max(0, (g.poison || 0) - dt);
    if (g.dead) { if (state === "play" && (g.deadT -= dt) <= 0) resurrect(g); continue; }
    if (state === "play") {
      steer(g, dt);
      updateSalvo(g, dt);
      if (isAI(g)) { aiDodge(g); aiMove(g, dt); }
      const foe = gorillas[1 - g.p];
      if (isAI(g) && !g.cd && !g.jump && g.x > 10 && g.x < W - 10 && !foe.dead && !foe.jump) { aiAim(g); fire(g); g.cd = g.cdMax = Math.max(g.cd, aiPause()); }
    }
    if (g.jump) { fly(g, dt); continue; }
    if (!solid(g.x - 8, g.y + 1) && !solid(g.x, g.y + 1) && !solid(g.x + 8, g.y + 1) && g.y < H) {
      g.vy += G * grav() * 2 * dt;
      for (let d = g.vy * dt; d > 0 && g.y < H && !solid(g.x, g.y + 1); d--) { g.y++; g.fall++; }
    } else {
      g.vy = 0;
      if (g.fall > 70 / grav() && !g.shield) kill(g, true);
      g.fall = 0;
    }
  }

  if (heli) {
    if (heli.down) {
      heli.vy += 200 * dt; heli.x += heli.vx * dt; heli.y += heli.vy * dt;
      if (Math.random() < .6) spray(heli.x, heli.y, 1, "smoke", 30);
      if (solid(heli.x, heli.y + 8) || heli.y > H - 6) { const h = heli; heli = null; explode(h.x, h.y, 46); say("newsT", "newsB"); }
    } else { heli.x += heli.vx * dt; if (heli.x > W + 80) heli = null; }
  }

  for (const b of bananas) { b.px = b.x; b.py = b.y; }
  bananas.forEach(contrail);
  updatePending(dt);
  if (state === "play" || state === "match") updateFlyers(dt); // der Luftverkehr hält nicht an, wenn das Match vorbei ist
  if (state === "play") { updateRepair(dt); updateMartians(dt); updateFate(dt); updateBlaze(dt); }
  const spawned = [], flying = bananas;
  bananas = bananas.filter(b => {
    culprit = b.owner;
    for (let i = 0; i < 5; i++) {
      step(b, dt / 5);
      trackShot(b);
      if (!b.rest) b.rot += dt / 5 * 12;
      if (Math.hypot(b.x - SUN.x, b.y - SUN.y) < SUN.r - 5 && !sunHurt && !CITIES[curCity].space) { sunHurt = true; tone(500, 90, .5, "sawtooth"); say("ouch", phase === "night" ? "moon" : "sun"); }
      if (Math.hypot(b.x - SUN.x, b.y - SUN.y) < 95) sunMood = .4;
      hitMartians(b);
      if (hitFlyer(b)) return false;
      if (heli && !heli.down && Math.abs(b.x - heli.x) < 30 && Math.abs(b.y - heli.y) < 16) { heli.down = true; boom(); spray(b.x, b.y, 30, "fire"); return false; }
      if (b.w === 11 && !tick(b)) { report(impact(b)); return false; }
      const g = gorillas.find(g => !g.shield && hits(g, b.x, b.y) && (g.p !== b.owner || b.age > .35) && !(b.donk > b.age));
      if (g) { if (b.w === 8) bulletGorilla(g, b); else if (b.w === 10) singe(g, b.owner, 1); else if (b.w === 11) { donk(g, b); continue; } else { kill(g, false, b.owner); impact(b); } return false; }
      if (b.w === 4 && !b.mini && b.age > .3 && b.vy > 0) { spawned.push(...split(b)); return false; }
      if (b.drill) {
        b.drill -= Math.hypot(b.vx, b.vy) * dt / 5;
        if (b.drill <= 0 || !solid(b.x, b.y)) { b.drill = 0; report(impact(b)); return false; }
      } else if (b.free) { if (!solid(b.x, b.y)) b.free = false; }
      else if (!b.rest && b.age > .08 && solid(b.x, b.y)) {
        if (b.w === 8) { bulletHit(b); return false; }
        if (b.w === 10) { flameHit(b); return false; }
        if (!hitWall(b)) return false;
      }
      if (inWater(b)) { spray(b.x, b.y, 8, "star", 130); tone(500, 120, .2, "sine", .07); return false; }
      if (b.y > H || b.x < -300 || b.x > W + 300 || b.age > (WEAPONS[b.w].life || 12)) return false;
    }
    return true;
  });
  culprit = null;
  for (const b of flying) if (!bananas.includes(b)) noteShot(b);
  bananas.push(...spawned);
  fruitSalad();

  const sharing = shareOn; shareOn = false; // Partikel rechnet jede Seite selbst
  fateFx(); blazeFx(); updateParts(dt);
  shareOn = sharing;
  netTick(dt);
}
// Springer fallen vor der Fassade bis auf die Straße
function moveJumper(p, dt) {
  if (p.running) { p.x += p.vx * dt; return; }
  p.vy += G * grav() * 1.2 * dt;
  if (p.style === "brolly" && p.vy > 42) { p.vy = 42; p.vx += wind * .4 * dt; }
  p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.y < H - 9) return;
  p.y = H - 9;
  if (p.style === "splat" && gore) {
    for (let i = 0; i < 12 * gore; i++) stains.push({ x: p.x + rnd(-14, 14), y: H - rnd(1, 5), r: rnd(1, 3.5) });
    p.life = 0; tone(120, 40, .2, "sine", .2);
  } else { p.running = true; p.vx = p.x < W / 2 ? -75 : 75; p.life = 4; tone(300, 500, .1, "square", .03); }
}
function updateParts(dt) {
  for (const r of windows) if (r.panic > 0) r.panic -= dt;
  for (const p of parts) {
    p.life -= dt;
    if (p.kind === "jumper") { moveJumper(p, dt); continue; }
    if (p.rest) continue;
    p.vy += (p.kind === "flash" ? 0 : p.kind === "smoke" ? -22 : p.kind === "fire" ? 60 : G * grav() * 1.6) * dt;
    const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
    if (p.kind !== "flash" && p.kind !== "fire" && p.kind !== "smoke" && p.kind !== "star" && p.vy > 0 && solid(nx, ny)) {
      if (p.kind === "blood") { stains.push({ x: nx, y: ny, r: p.size }); p.life = 0; }
      else if (p.kind === "tenant") { if (gore) { for (let i = 0; i < 14; i++) stains.push({ x: nx + rnd(-12, 12), y: ny + rnd(-2, 3), r: rnd(1, 4) }); } tone(120, 40, .2, "sine", .2); p.life = 0; }
      else if (Math.abs(p.vy) > 90) { p.vy *= -.35; p.vx *= .6; if (gore && (p.kind === "limb" || p.kind === "head")) stains.push({ x: nx, y: ny, r: 4 }); }
      else p.rest = true;
    } else { p.x = nx; p.y = ny; p.rot += p.vx * dt * .05; }
  }
  parts = parts.filter(p => p.life > 0 && p.y < H + 20);
  if (stains.length > 900) stains.splice(0, stains.length - 900);
}
