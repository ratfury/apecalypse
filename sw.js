"use strict";
// Service Worker: legt das Spiel für den Offline-Betrieb ab. deploy-pages.py ersetzt VERSION und FILES bei jedem Bau.
const VERSION = "b4b7782";
const FILES = ["./", "index.html", "manifest.webmanifest", "audio/klang/abschuss.mp3", "audio/klang/affe.mp3", "audio/klang/alarm.mp3", "audio/klang/bazooka.mp3", "audio/klang/bereit.mp3", "audio/klang/bohrer.mp3", "audio/klang/boing.mp3", "audio/klang/brand.mp3", "audio/klang/brenner.mp3", "audio/klang/donk.mp3", "audio/klang/einsturz.mp3", "audio/klang/engel.mp3", "audio/klang/flamme.mp3", "audio/klang/flugzeug.mp3", "audio/klang/geiger.mp3", "audio/klang/glocke.mp3", "audio/klang/gong.mp3", "audio/klang/grossknall.mp3", "audio/klang/hupe.mp3", "audio/klang/klack.mp3", "audio/klang/klappe.mp3", "audio/klang/klick.mp3", "audio/klang/knall.mp3", "audio/klang/knirschen.mp3", "audio/klang/marsch.mp3", "audio/klang/pfeifen.mp3", "audio/klang/piep.mp3", "audio/klang/platsch.mp3", "audio/klang/plopp.mp3", "audio/klang/puff.mp3", "audio/klang/quetsch.mp3", "audio/klang/raketenstart.mp3", "audio/klang/schiff.mp3", "audio/klang/schild.mp3", "audio/klang/schleim.mp3", "audio/klang/schuss.mp3", "audio/klang/sprung.mp3", "audio/klang/spucke.mp3", "audio/klang/sturm.mp3", "audio/klang/trauer.mp3", "audio/klang/treffer.mp3", "audio/klang/trippeln.mp3", "audio/klang/waffe.mp3", "audio/klang/welken.mp3", "audio/klang/welle.mp3", "audio/klang/wind.mp3", "audio/klang/wurf.mp3", "audio/klang/zerlegen.mp3", "audio/klang/zug.mp3", "audio/musik.mp3", "css/apecalypse.ttf", "css/style.css", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "img/apes.webp", "js/ai.js", "js/arms.js", "js/attract.js", "js/backdrop.js", "js/balloon.js", "js/castle.js", "js/cities.js", "js/city.js", "js/combat.js", "js/config.js", "js/dodge.js", "js/draw.js", "js/fate.js", "js/flyers.js", "js/foundry.js", "js/gloss.js", "js/halls.js", "js/i18n.js", "js/input.js", "js/klang.js", "js/kram.js", "js/lehre.js", "js/maiden.js", "js/main.js", "js/martians.js", "js/match.js", "js/missile.js", "js/modules.js", "js/music.js", "js/netstate.js", "js/online.js", "js/pause.js", "js/platform.js", "js/poster.js", "js/progress.js", "js/pwa.js", "js/quips.js", "js/reactor.js", "js/render.js", "js/repair.js", "js/residents.js", "js/scenes.js", "js/terrain.js", "js/touch.js", "js/travel.js", "js/update.js", "js/visitors.js", "js/weapons.js", "js/weite.js", "vendor/phaser-LICENSE.md", "vendor/phaser.min.js"];
const CACHE = "apecalypse-" + VERSION;
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // Fremdes (Netzwerk-Bibliothek für Online) bleibt unberührt
  if (r.mode === "navigate") { // Startseite: erst Netz, damit Neues sofort kommt; ohne Netz aus dem Ablage
    e.respondWith(fetch(r).catch(() => caches.match("index.html", { cacheName: CACHE, ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r, { cacheName: CACHE, ignoreSearch: true }).then(hit => hit || fetch(r)));
});
