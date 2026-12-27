"use strict";
const boot = async () => {
  await sdkReady;
  let code = wire.launch ? wire.launch() : new URLSearchParams(location.search).get("room");
  try { code = sdk?.game.getInviteParam("room") || code; sdk?.game.addJoinRoomListener(p => p?.room && joinRoom(p.room)); } catch {}
  if (code) joinRoom(code);
  else if (sdk?.game.isInstantMultiplayer) hostRoom();
};
if (document.readyState === "complete") boot(); else addEventListener("load", boot); // im Playgama-Paket ist die Seite schon da, wenn das Spiel lädt

labels();
if (PUBLIC) $("gore").remove();
buildCity();
const webgl = !!document.createElement("canvas").getContext("webgl");
const game = new Phaser.Game({
  type: webgl ? Phaser.WEBGL : Phaser.CANVAS, // Phaser verlangt bei eigener Zeichenfläche eine feste Wahl
  canvas: cv, width: W * VIEW, height: H * VIEW,
  scene: GameScene, banner: false,
  scale: { mode: Phaser.Scale.NONE },
  audio: { noAudio: true }, // Töne macht js/platform.js selbst
  input: { keyboard: false, mouse: false, touch: false, gamepad: false } // Eingabe: js/input.js
});
