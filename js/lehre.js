"use strict";
/* ---------- Einführung: drei kurze Hinweise im ersten Match ---------- */
// Erst werfen, dann springen, dann das Ziel. Weiter geht es, sobald der Spieler es selbst getan hat. Wer schon gespielt hat, sieht nichts davon.
// Unten im Bild auf den Häusern, im Hochformat im Himmel unter der Waffenanzeige. Zu zweit an einer Tastatur bleibt es bei der Anleitung im Menü.
for (const [l, t] of Object.entries({
  de: { throw: "Mit der Maus zielen, Taste halten, loslassen. Oder Leertaste.", touch_throw: "Ins Bild tippen zum Zielen. Bananenknopf halten und loslassen.", jump: "Mit A oder D aufs Nachbardach springen. Sitzende Ziele leben kürzer.", touch_jump: "Mit den Pfeilen links aufs Nachbardach springen. Sitzende Ziele leben kürzer.", goal: "Wer in zwei Minuten öfter trifft, gewinnt. Achte auf den Wind." },
  en: { throw: "Aim with the mouse, hold the button, let go. Or use Space.", touch_throw: "Touch the picture to aim. Hold the banana button, then let go.", jump: "Press A or D to jump to the next roof. Sitting targets don't last.", touch_jump: "Use the arrows on the left to jump to the next roof. Sitting targets don't last.", goal: "Most hits in two minutes wins. Mind the wind." },
  fr: { throw: "Vise avec la souris, maintiens le bouton, relâche. Ou Espace.", touch_throw: "Touche l'image pour viser. Maintiens le bouton banane, puis relâche.", jump: "Saute sur le toit voisin avec ← ou →. Une cible assise ne fait pas long feu.", touch_jump: "Saute sur le toit voisin avec les flèches de gauche. Une cible assise ne fait pas long feu.", goal: "Le plus de coups au but en deux minutes gagne. Attention au vent." },
  es: { throw: "Apunta con el ratón, mantén el botón y suelta. O usa Espacio.", touch_throw: "Toca la imagen para apuntar. Mantén el botón del plátano y suelta.", jump: "Salta al tejado vecino con A o D. Un blanco sentado dura poco.", touch_jump: "Salta al tejado vecino con las flechas de la izquierda. Un blanco sentado dura poco.", goal: "Gana quien más acierte en dos minutos. Ojo con el viento." },
  zh: { throw: "用鼠标瞄准，按住左键，再松开。也可以用空格键。", touch_throw: "点画面瞄准。按住香蕉按钮，再松开。", jump: "按 A 或 D 跳到旁边的屋顶。坐着不动活不久。", touch_jump: "用左边的箭头跳到旁边的屋顶。坐着不动活不久。", goal: "两分钟内命中更多的一方获胜。注意风向。" },
})) for (const k in t) TEXTS[l]["lehre_" + k] = t[k];
const LESSONS = ["throw", "jump", "goal"];
const lesson = { n: wins || store.get("gt-lehre") === "1" ? 3 : 0, t: 0, done: 0, h: 50 }; // n: Nummer des Hinweises, t: so lange steht er schon, done: so lange ist er schon befolgt, h: Höhe samt Abstand
const lessonBox = document.createElement("div"); lessonBox.id = "lehre"; lessonBox.hidden = true;
lessonBox.append(document.createElement("b"), document.createElement("span")); $("wrap").append(lessonBox);
function teach(dt) {
  if (lesson.n > 2) { lessonBox.hidden = true; return; }
  const g = (mode === "ai" || mode === "online") && !attract && state === "play" && gorillas.find(isLocal);
  // Meldungen haben Vorrang, wenn für beide kein Platz ist
  const sky = tall?.hud && !tall.lean, card = msg && (sky ? !tall.room : tall?.lean || msg.y > H / 2);
  lessonBox.hidden = !g || paused || g.dead || !!card;
  if (lessonBox.hidden) return;
  const key = LESSONS[lesson.n], touch = "lehre_touch_" + key, line = tr(touchUI && TEXTS[lang][touch] ? touch : "lehre_" + key);
  if (lessonBox.lastChild.textContent !== line) { lessonBox.lastChild.textContent = line; lessonBox.firstChild.textContent = `${lesson.n + 1}/3`; }
  lessonBox.classList.toggle("sky", !!sky); lessonBox.style.top = sky ? `${(tall.sky ?? 134) * tall.s}px` : "";
  lesson.h = lessonBox.offsetHeight + 6;
  lesson.t += dt;
  if (lesson.done || (key === "throw" ? bananas.some(b => b.owner === g.p) : key === "jump" ? g.jump : lesson.t > 6)) lesson.done += dt;
  // Springen drängt sich nicht auf: Nach zwölf Sekunden geht es auch ohne weiter
  if (lesson.done > 1.2 || (key === "jump" && lesson.t > 12)) { lesson.n++; lesson.t = lesson.done = 0; if (lesson.n === 3) store.set("gt-lehre", "1"); }
}
setInterval(() => teach(.1), 100);
