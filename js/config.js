"use strict";
const W = 960, H = 540, CW = 1320, STREET = 22, G = 260, DURATION = 120, COOLDOWN = .6;
// Zielen geht bis 45 Grad unter die Waagerechte, für Gegner weiter unten. Steiler träfe man nur das eigene Dach.
const MIN_ANGLE = -45;
const $ = id => document.getElementById(id);
const cv = $("c");
let x = null, cityDirty = true; // Zeichenziel der aktuellen Ebene
const RES = 2;
const city = document.createElement("canvas"); city.width = CW * RES; city.height = H * RES;
const life = document.createElement("canvas"); life.width = CW * RES; life.height = H * RES; // Bewohner
const cx = city.getContext("2d", { willReadFrequently: true });
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = window.GAME_STORE ?? { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// CG: CrazyGames-Version mit deren SDK. PG: Playgama-Paket mit deren Bridge (playgama/). PUBLIC: veröffentlichte Fassung (alle drei Pakete). Die Build-Skripte setzen das.
// Veröffentlicht ist Splatter aus, und es gibt keinen Knopf dafür. An geht er nur mit ?splatter in der Adresse (?splatter=1: etwas weniger).
const CG = !!window.CG, PG = !!window.PG, PUBLIC = CG || PG || !!window.PUBLIC;
const SPLATTER = (q => q.has("splatter") ? q.get("splatter") === "" ? 2 : clamp(q.get("splatter") | 0, 0, 2) : null)(new URLSearchParams(location.search));
const FAITH = !PG; // Playgama erlaubt keine religiösen Bezüge: dort ohne Grabkreuze, Minarette und Heiligenschein, Sätze in playgama/worte.js. Die Statue in Rio und das Kreuz in Skopje bleiben als Wahrzeichen überall stehen
const MILD = (CG || PG) && !SPLATTER; // CrazyGames und Playgama ohne Splatter: niemand kommt zu Schaden, auch mildere Sätze
let gore = SPLATTER ?? (PUBLIC ? 0 : +store.get("gt-gore", 2)), sound = store.get("gt-snd", "1") === "1";
let mode = "ai", state = "menu", wind = 0, left = DURATION, windT = 0, heliT = 0, mask;
let gorillas = [], buildings = [], windows = [], parts = [], stains = [], graves = [];
let bananas = [], heli = null, ghost = null, msg = null, shake = 0, civ = 0, endT = 0, sunMood = 0, sunHurt = false, time = 0, blessing = 0;
const score = [0, 0], names = ["Kong", "Bruno"];
let tall = null; // Hochformat und Quadrat: Lage des Spielfelds, gesetzt in js/weite.js
