"use strict";
/* ---------- Phaser / WebGL ---------- */
// Häuser, Bewohner und Figuren werden auf Canvas gemalt und als Texturen an die Grafikkarte gegeben.
// Explosionen, Feuer, Rauch, Schutt und Blut sind echte Phaser-Sprites.
const GPU_PARTS = new Set(["flash", "fire", "smoke", "rubble", "blood"]);

function canvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

class GameScene extends Phaser.Scene {
  create() {
    const layer = (key, source, depth) => {
      const tex = this.textures.addCanvas(key, source);
      return { tex, ctx: source.getContext("2d"), img: this.add.image(0, 0, key).setOrigin(0).setDepth(depth) };
    };
    this.sky = layer("sky", canvas(W * VIEW, H * VIEW), 0);
    this.cityLayer = layer("city", outline, 1);
    this.lifeLayer = layer("life", life, 2);
    this.frontLayer = layer("front", front, 2);
    this.cityLayer.img.setTint(0xe0e2d6); for (const l of [this.lifeLayer, this.frontLayer]) l.img.setTint(0xdcdfd4); // leicht ins Blaugrün gedämpft, passend zum Plakat
    this.world = layer("world", canvas(W * VIEW, H * VIEW), 3);
    this.hud = layer("hud", canvas(W * VIEW, H * VIEW), 5);
    this.makeShapes();
    this.pool = [];
    this.acc = 0; this.frameNo = 0;
  }

  // weiße Grundformen, die später eingefärbt werden
  makeShapes() {
    const shape = (key, size, paint) => { const t = this.textures.createCanvas(key, size, size); paint(t.context, size / 2); t.refresh(); };
    shape("dot", 64, (c, r) => { c.fillStyle = "#fff"; c.beginPath(); c.arc(r, r, r - 1, 0, 7); c.fill(); });
    shape("square", 8, c => { c.fillStyle = "#fff"; c.fillRect(0, 0, 8, 8); });
    shape("ring", 128, (c, r) => { c.strokeStyle = "#fff"; c.lineWidth = 4; c.beginPath(); c.arc(r, r, r - 3, 0, 7); c.stroke(); });
    shape("glow", 128, (c, r) => { const g = c.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, "#fffbe0"); g.addColorStop(.4, "#ffae2bcc"); g.addColorStop(1, "#ff3c0000"); c.fillStyle = g; c.fillRect(0, 0, 2 * r, 2 * r); });
  }

  update(_, delta) {
    if (paused) { reportPlaying(); return; } // das letzte Bild bleibt stehen
    this.acc += Math.min(.1, delta / 1000);
    while (this.acc >= 1 / 60) { if (state !== "menu") update(1 / 60); else time += 1 / 60; this.acc -= 1 / 60; }
    reportPlaying();
    this.render();
  }

  paint(layer, fn) {
    x = layer.ctx;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W * VIEW, H * VIEW);
    x.setTransform(VIEW, 0, 0, VIEW, 0, 0);
    fn();
    layer.tex.refresh();
  }

  render() {
    const n = this.frameNo++, changed = cityDirty;
    // selten Bewegtes seltener hochladen
    const blast = fate?.kind === "reactor" && fate.t > -.1 && fate.t < 4.5; // die Explosion am Horizont soll nicht ruckeln
    if (n % (VIEW < RES && !fate ? 8 : 4) === 3 || n === 0 || blast) this.paint(this.sky, drawSky); // sonst reicht es, damit das Sonnenbaby blinzeln kann
    if (changed) { drawFront(); this.cityLayer.tex.refresh(); this.frontLayer.tex.refresh(); cityDirty = false; }
    if (changed || n % 4 === 1) { drawLife(); this.lifeLayer.tex.refresh(); }
    this.paint(this.world, drawWorld);
    const blank = state === "menu" || !!tall?.hud; // hochkant stehen die Anzeigen auf der Tafel (js/weite.js), dann bleibt diese Ebene leer
    if (changed || n % 4 === 2) { if (!blank || !this.blank) this.paint(this.hud, drawHud); this.blank = blank; }
    renderWide(); // js/weite.js
    this.sprites();
    const dx = shake ? rnd(-9, 9) * shake * VIEW : 0, dy = shake ? rnd(-9, 9) * shake * VIEW : 0;
    for (const l of [this.cityLayer, this.lifeLayer, this.frontLayer, this.world]) l.img.setPosition(dx, dy);
    this.offset = [dx, dy];
  }

  sprites() {
    let used = 0;
    const [ox, oy] = this.offset || [0, 0];
    const add = (key, px, py, size, tint, alpha = 1, glow = false) => {
      const s = this.pool[used] ||= this.add.image(0, 0, key).setDepth(4);
      used++;
      s.setTexture(key).setPosition(px * VIEW + ox, py * VIEW + oy).setDisplaySize(size * VIEW, size * VIEW).setTint(tint).setAlpha(alpha)
        .setBlendMode(glow ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL).setVisible(true);
    };
    if (state !== "menu") for (const p of parts) {
      if (p.kind === "blood") add("dot", p.x, p.y, p.size * 1.4, 0xc0101f);
      else if (p.kind === "rubble") add("square", p.x + p.size / 2, p.y + p.size / 2, p.size, 0x77706a);
      else if (p.kind === "smoke") add("dot", p.x, p.y, p.size * (3.2 - Math.min(2, p.life)) * 2, 0x4d4a55, Math.max(0, Math.min(.45, p.life * .4)));
      else if (p.kind === "fire") {
        const d = Math.max(0, p.size * Math.min(1.6, p.life * 2) * 2);
        add("dot", p.x, p.y, d, pick([0xffe45c, 0xff8c1a, 0xe8341c]));
        add("glow", p.x, p.y, d * 2.6, 0xffffff, .35, true);
      } else if (p.kind === "flash") {
        const k = 1 - p.life / .3, a = Math.max(0, Math.min(1, 1 - k));
        add("glow", p.x, p.y, p.size * 3.4, 0xffffff, a, true);
        add("ring", p.x, p.y, p.size * (.5 + k * 1.8) * 2, 0xffffff, a);
      }
    }
    for (let i = used; i < this.pool.length; i++) this.pool[i].setVisible(false);
  }
}
