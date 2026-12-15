"use strict";
/* ---------- Als App installieren (PWA) ---------- */
// Android/Chrome bietet die Installation selbst an; auf dem iPhone geht es über Teilen → Zum Home-Bildschirm.
// Der Service Worker läuft nur auf der veröffentlichten Seite (https), nicht beim lokalen Entwickeln und nicht bei CrazyGames.
const INSTALL = {
  de: "📲 App installieren", en: "📲 Install app", fr: "📲 Installer l’app", es: "📲 Instalar app", zh: "📲 安装应用",
};
for (const l in INSTALL) TEXTS[l].install = INSTALL[l];
let installEvent = null;
const btn = $("install"); // fehlt in der CrazyGames-Version
if (btn) {
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvent = e; btn.hidden = false; });
  addEventListener("appinstalled", () => { installEvent = null; btn.hidden = true; });
  btn.onclick = async () => {
    if (!installEvent) return;
    installEvent.prompt(); await installEvent.userChoice.catch(() => {}); installEvent = null; btn.hidden = true;
  };
}
if (!window.CG && "serviceWorker" in navigator && (location.protocol === "https:" || location.search.includes("pwa"))) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
