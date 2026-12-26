"use strict";
// Service Worker: legt das Spiel für den Offline-Betrieb ab. deploy-pages.py ersetzt VERSION und FILES bei jedem Bau.
const VERSION = "0b7cbbc+lokal-0f05948";
const FILES = ["./", "index.html", "manifest.webmanifest", "audio/musik.mp3", "css/apecalypse.ttf", "css/style.css", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "img/apes.webp", "js/ai.js", "js/arms.js", "js/attract.js", "js/backdrop.js", "js/balloon.js", "js/castle.js", "js/cities.js", "js/city.js", "js/combat.js", "js/config.js", "js/dodge.js", "js/draw.js", "js/fate.js", "js/flyers.js", "js/foundry.js", "js/gloss.js", "js/halls.js", "js/i18n.js", "js/input.js", "js/maiden.js", "js/main.js", "js/martians.js", "js/match.js", "js/missile.js", "js/modules.js", "js/music.js", "js/netstate.js", "js/online.js", "js/pause.js", "js/platform.js", "js/poster.js", "js/progress.js", "js/pwa.js", "js/quips.js", "js/reactor.js", "js/render.js", "js/repair.js", "js/residents.js", "js/scenes.js", "js/terrain.js", "js/touch.js", "js/travel.js", "js/update.js", "js/visitors.js", "js/weapons.js", "vendor/phaser-LICENSE.md", "vendor/phaser.min.js"];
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
