"use strict";
const W = 960, H = 540, CW = 1320, STREET = 22, G = 260, DURATION = 120, COOLDOWN = .6;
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
const store = { get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };

// CrazyGames-Version (build-crazygames.py setzt window.CG): Gewalt ist fest ausgeschaltet
const CG = !!window.CG;
let gore = CG ? 0 : +store.get("gt-gore", 2), sound = store.get("gt-snd", "1") === "1";
let mode = "ai", state = "menu", wind = 0, left = DURATION, windT = 0, heliT = 0, mask;
let gorillas = [], buildings = [], windows = [], parts = [], stains = [], graves = [];
let bananas = [], heli = null, ghost = null, msg = null, shake = 0, civ = 0, endT = 0, sunMood = 0, sunHurt = false, aiShots = 0, time = 0, blessing = 0;
const score = [0, 0], names = ["Kong", "Bruno"];
