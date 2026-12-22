/* ============================================================
 * @file     time21.js
 * @added    v1.228  (comments added 2026-12-21, no code changes)
 * @purpose  Play by time: pick 5/10/20/30/45/60/90 minutes in the Crime Center; the case gets as many stops as fit (about 7 min per stop at Rookie, 8.5 Detective, 10 Chief, plus time for the arrest). Shows a clock pill, warnings, and an end note.
 * @depends  globals: S, UI, render, CITIES; DOM #gg-clock, #gg-tmp; localStorage 'gg-mins'
 * @hooks    none directly: other files call the ggTime* functions
 * @exposes  window.ggTimePlan, ggTimeInit, ggTimeBegin, ggTimePick, ggTimeLabel, ggTimeLeftMin, ggTimeEndNote, ggTimeBossNote, ggTimeCard
 * @gotcha   Picking the same length again turns the timer off (ggTimePick toggles; UI.mins = 0).
 * @gotcha   The clock counts real time in tick(), ignoring gaps over 1.5s (so a paused/backgrounded tab does not drain it).
 * @gotcha   stopsFor(): for games under 20 minutes the arrest reserve is 35% of the time instead of 5 minutes.
 * ============================================================ */
/* Global Gumshoes v1.228 — Play by time. Pick 5/10/20/30/45/60/90 minutes in the Crime Center: the case gets as many
   stops as fit (about 7 min per stop at Rookie, 8.5 Detective, 10 Chief, plus 5 min for the arrest), short games
   give a bit more clue, and a real countdown clock runs from "Take the case". Pause button, Buddy warnings,
   and the thief escapes if time runs out. Clock state lives in S.timer so it is saved with the game. */
(function(){
"use strict";
/* SETTINGS: storage key, allowed lengths, minutes per stop by level */
var KEY = "gg-mins", OPTS = [5, 10, 20, 30, 45, 60, 90], PACE = {rookie: 7, detective: 8.5, chief: 10}, cur = null;
/* load / save: remember the chosen length in localStorage (try/catch so private mode does not break) */
function load(){ try { var v = +localStorage.getItem(KEY); return OPTS.indexOf(v) >= 0 ? v : 0; } catch (e) { return 0; } }
function save(v){ try { localStorage.setItem(KEY, String(v || 0)); } catch (e) {} }
/* stopsFor: how many stops fit in `mins` minutes for a level (see @gotcha for the arrest reserve) */
function stopsFor(level, mins, poolLen){ var p = PACE[level] || 8.5, rs = mins < 20 ? mins * 0.35 : 5, n = Math.ceil((mins - rs) / p);   /* rs = minutes kept for the arrest: 5, or 35% in very short games */ return Math.max(2, Math.min(12, poolLen || 12, n)); }
function sv(){ return (typeof S !== "undefined" && S) ? S : null; }
try { if (typeof UI !== "undefined" && UI.mins == null) UI.mins = load(); } catch (e) {}

/* PUBLIC: ggTimePlan(level, poolLen) -> {mins, stops} or null when no time limit is chosen */
window.ggTimePlan = function(level, poolLen){ var m = UI.mins; if (!m) return null; return {mins: m, stops: stopsFor(level, m, poolLen)}; };
window.ggTimeInit = function(tp){
  var s = sv(); if (!s) return;
  if (!tp){ delete s.timer; return; }
  s.timer = {total: tp.mins * 60000, left: tp.mins * 60000, run: false, last: 0, paused: false, fired: {}, stops: tp.stops};
  s.hours = Math.round(s.hours * Math.max(1, tp.stops / 4));      /* story hours scale with the number of stops */
  s.clueBoost = tp.stops <= 3 ? .2 : tp.stops === 4 ? .1 : 0;       /* witnesses notice more in short games */
  s.clueCap = tp.stops <= 3 ? 3 : 0;                                /* up to 3 suspect clues per city when there are few cities */
};
window.ggTimeBegin = function(){ var s = sv(); if (s && s.timer && !s.timer.run){ s.timer.run = true; s.timer.last = Date.now(); cur = s.timer; } };
window.ggTimePick = function(m){ UI.mins = (UI.mins === m) ? 0 : m; save(UI.mins); render(); };
window.ggTimeLabel = function(){ return UI.mins ? " · " + UI.mins + " min" : ""; };
window.ggTimeLeftMin = function(){ var s = sv(); return s && s.timer ? Math.max(0, Math.floor(s.timer.left / 60000)) : 0; };
window.ggTimeEndNote = function(){ var s = sv(); if (!s || !s.timer) return ""; var l = Math.max(0, Math.round(s.timer.left / 1000)); return '<p>⏱️ You finished with <b>' + Math.floor(l / 60) + ' min ' + (l % 60) + ' s</b> left on the clock!</p>'; };
window.ggTimeBossNote = function(){ var s = sv(); if (!s || !s.timer) return ""; return '<p><b>⏱️ The clock: ' + Math.round(s.timer.total / 60000) + ' minutes.</b> It starts when you take the case. Tap ⏸ to pause it.</p>'; };
/* PUBLIC: ggTimeCard(t) builds the time picker card shown in the Crime Center */
window.ggTimeCard = function(t){
  var lvl = (t && t.level) || "rookie", m = UI.mins || 0, h = "";
  OPTS.forEach(function(o){ h += '<button type="button" class="tm-b' + (m === o ? " on" : "") + '" aria-pressed="' + (m === o) + '" onclick="ggTimePick(' + o + ')">' + o + '<small>min</small></button>'; });
  h += '<button type="button" class="tm-b tm-n' + (m ? "" : " on") + '" aria-pressed="' + (!m) + '" onclick="ggTimePick(' + (m || 0) + ')">No<small>clock</small></button>';
  var note = m ? "About <b>" + stopsFor(lvl, m, 99) + " stops</b> for a " + (({rookie: "Rookie", detective: "Detective", chief: "Chief"})[lvl] || "") + " tour, plus time for the arrest. A real clock counts down. Short games give extra clues!" : "Pick a time to play with a real countdown clock, or play with no clock.";
  return '<div class="card tm-card"><h3 style="margin:0 0 6px">⏱️ How much time do you have?</h3><div class="tm-row">' + h + '</div><div class="tm-note">' + note + '</div></div>';
};

/* NOTE: the style element below is created at load time */
/* ---------- styles ---------- */
var st = document.createElement("style");
st.textContent = ".tm-card{margin:10px 0}.tm-row{display:flex;gap:6px;flex-wrap:wrap}.tm-b{flex:1 1 0;min-width:44px;border:3px solid #111;border-radius:12px;background:#fff;color:#111;font:800 22px/1 inherit;padding:8px 2px;box-shadow:2px 2px 0 #111}.tm-b small{display:block;font-size:12px;font-weight:700}.tm-b.on{background:#ffd23a}" +
  ".tm-note{font-size:14px;margin-top:8px}" +
  "#gg-clock{position:fixed;left:0;right:0;margin:0 auto;width:fit-content;bottom:8px;z-index:9400;display:flex;align-items:center;gap:6px;background:#0e1730;color:#fff;border:3px solid #ffd23a;border-radius:14px;padding:4px 10px;font:800 20px/1.1 system-ui;box-shadow:2px 2px 0 #000;font-variant-numeric:tabular-nums}" +
  "#gg-clock button{border:2px solid #ffd23a;background:#2d4373;color:#fff;border-radius:10px;font-size:18px;padding:2px 8px}#gg-clock.low{background:#7a1c1c}#gg-clock.crit{background:#b01010;animation:ggtm .8s infinite}@keyframes ggtm{50%{transform:scale(1.07)}}" +
  "#gg-tmp{position:fixed;inset:0;z-index:99980;background:#0b1228;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;font:800 28px system-ui;text-align:center;padding:20px}#gg-tmp button{font:800 24px system-ui;padding:14px 26px;border-radius:14px;border:3px solid #ffd23a;background:#2d4373;color:#fff}";
document.head.appendChild(st);

/* ---------- the clock ---------- */
/* fmt: milliseconds -> m:ss */
function fmt(ms){ var s = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(s / 60); return m + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
/* pill: show/hide/update the clock pill (#gg-clock) */
function pill(on, t){
  var p = document.getElementById("gg-clock");
  if (!on){ if (p) p.remove(); return; }
  if (!p){ p = document.createElement("div"); p.id = "gg-clock"; p.innerHTML = '<span id="gg-clk-t"></span><button type="button" aria-label="Pause the clock" id="gg-clk-b">⏸</button>'; document.body.appendChild(p); p.querySelector("button").onclick = function(){ var s = sv(); if (s && s.timer){ s.timer.paused = true; tick(); } }; }
  document.getElementById("gg-clk-t").textContent = "⏱ " + fmt(t.left);
  p.className = t.left <= Math.min(120000, t.total * .2) ? "crit" : t.left <= Math.min(300000, t.total * .4) ? "low" : "";   /* scaled so 5 and 10 minute games do not start red */
}
/* overlay: the temporary dim overlay (#gg-tmp) used for time warnings */
function overlay(on){
  var o = document.getElementById("gg-tmp");
  if (!on){ if (o) o.remove(); return; }
  if (o) return;
  o = document.createElement("div"); o.id = "gg-tmp"; o.innerHTML = '<div>⏸ Clock paused</div><div style="font-size:18px;font-weight:600">The case is hidden while the clock is stopped.</div><button type="button">▶ Resume</button>';
  document.body.appendChild(o); o.querySelector("button").onclick = function(){ var s = sv(); if (s && s.timer){ s.timer.paused = false; s.timer.last = Date.now(); } overlay(false); tick(); };
}
/* warn: show a time warning message */
function warn(t){
  [[600000, "Ten minutes left on the clock, partner!", "thinking"], [300000, "Five minutes left! Let's make sure we have a warrant.", "excited"], [120000, "Two minutes! Hurry!", "excited"], [60000, "One minute left! Last chance to catch the thief!", "excited"]].forEach(function(w){
    if (w[0] >= t.total * .8 && !t.fired[w[0]]) t.fired[w[0]] = 1;   /* no 'ten minutes left' warning in a game that is only ten minutes long */
    if (t.left <= w[0] && !t.fired[w[0]]){ t.fired[w[0]] = 1; try { if (window.ggBuddyToast) ggBuddyToast(w[1], w[2], 5000); } catch (e) {} }
  });
}
/* tick (runs on a timer): subtract elapsed real time from s.timer.left and update the pill, warnings and time-up */
function tick(){
  var s = sv(), t = s && s.timer;
  if (!t || !s.begun || s.over || !t.run){ pill(false); overlay(false); return; }
  if (t !== cur){ cur = t; t.paused = true; t.last = Date.now(); }   /* a loaded save waits for the player to press Resume */
  pill(true, t);
  if (t.paused){ overlay(true); return; }
  overlay(false);
  var now = Date.now(), d = Math.min(now - t.last, 1500); t.last = now; t.left -= d;
  pill(true, t); warn(t);
  if (t.left <= 0){ t.left = 0; s.over = {won: false, timeUp: true}; try { ggmLose(); } catch (e) {} pill(false); render(); }
}
setInterval(function(){ try { tick(); } catch (e) {} }, 500);
document.addEventListener("visibilitychange", function(){ var s = sv(); if (document.hidden && s && s.timer && s.timer.run && !s.over && s.begun){ s.timer.paused = true; } });
})();
