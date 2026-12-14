"use strict";
addEventListener("load", async () => {
  await sdkReady;
  let code = new URLSearchParams(location.search).get("room");
  try { code = sdk?.game.getInviteParam("room") || code; sdk?.game.addJoinRoomListener(p => p?.room && joinRoom(p.room)); } catch {}
  if (code) joinRoom(code);
  else if (sdk?.game.isInstantMultiplayer) hostRoom();
  else restart(); // ohne Menü sofort gegen den Computer
});
// Browser starten Ton erst nach der ersten Eingabe
for (const ev of ["pointerdown", "keydown"]) addEventListener(ev, () => { try { ac ||= new AudioContext(); ac.resume(); } catch {} }, { once: true });

labels();
if (CG) $("gore").remove();
buildCity();
const webgl = !!document.createElement("canvas").getContext("webgl");
const game = new Phaser.Game({
  type: webgl ? Phaser.WEBGL : Phaser.CANVAS, // Phaser verlangt bei eigener Zeichenfläche eine feste Wahl
  canvas: cv, width: W * RES, height: H * RES,
  scene: GameScene, banner: false,
  scale: { mode: Phaser.Scale.NONE },
  audio: { noAudio: true }, // Töne macht js/platform.js selbst
  input: { keyboard: false, mouse: false, touch: false, gamepad: false } // Eingabe: js/input.js
});
