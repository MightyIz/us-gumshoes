/* ============================================================
 * @file     fly21.js
 * @added    v1.231  (comments added 2026-12-21, no code changes)
 * @purpose  Fly It: the nearest airport for every city (ICAO and IATA codes, distance) and the spots to fly to, for Microsoft Flight Simulator (PC, Xbox, PS5). Tracks flights in the career and awards pilot ranks.
 * @depends  globals: CITIES, S; localStorage 'gg-career' (flights map); window.ggSimSpots uses city.places
 * @hooks    none
 * @exposes  window.ggSimSpots, ggSimPick, ggSimAirport, ggSimTotal, ggSimCount, ggSimLine, ggSimFlown, ggSimPause, ggFlyCard, GG_AIRPORTS, GG_SIM_RANKS
 * @gotcha   AP (airports) and PC (per-city place coordinates) are parallel to CITIES: index i in PC is the same city as CITIES[i]. Adding a city without adding to both breaks Fly It for later cities.
 * @gotcha   ggSimPause clicks the in-game clock button #gg-clk-b to pause the timed game while the player flies.
 * @gotcha   Rank thresholds are in RANKS: 0 Passenger, 1 Student Pilot, 5 Private, 10 Commercial, 25 Captain, 50 Ace, 100 Legend of the Skies (counts distinct flights).
 * ============================================================ */
/* v1.231: Fly It - nearest airport for every city, for Microsoft Flight Simulator (PC, Xbox, PS5) */
(function(){
/* AP: airport per city {c city, i ICAO, a IATA, n name, mi miles from downtown} */
var AP = US.airports; /* from the Cities tab, see us-data.js */
/* PC: per city, up to three [lat, lon] pairs for places to fly to (parallel to CITIES order) */
var PC = []; /* US version: the sheet has no coordinates for places yet, so the card names the place without them */
var BY = {}; AP.forEach(function(a){ BY[a.c] = a; });
/* RANKS: [flights needed, title, emoji] */
var RANKS = [[0,"Passenger","🧳"],[1,"Student Pilot","🎓"],[5,"Private Pilot","🛩️"],[10,"Commercial Pilot","✈️"],[25,"Captain","👨‍✈️"],[50,"Ace Pilot","🏅"],[100,"Legend of the Skies","🌟"]];
/* E: HTML-escape text */
function E(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(m){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]; }); }
function sv(){ try { return typeof S !== "undefined" ? S : null; } catch(e){ return null; } }
function cr(){ try { var c = JSON.parse(localStorage.getItem("gg-career") || "{}"); return c && typeof c === "object" ? c : {}; } catch(e){ return {}; } }
function flights(){ var f = cr().flights; return f && typeof f === "object" ? f : {}; }
function total(){ return Object.keys(flights()).length; }
/* rank / nextRank: current pilot rank for n flights, and the next one to earn */
function rank(n){ var r = RANKS[0]; RANKS.forEach(function(x){ if (n >= x[0]) r = x; }); return r; }
function nextRank(n){ var r = null; RANKS.forEach(function(x){ if (!r && x[0] > n) r = x; }); return r; }
function ll(la, lo){ return Math.abs(la).toFixed(3) + "\u00b0 " + (la < 0 ? "S" : "N") + ", " + Math.abs(lo).toFixed(3) + "\u00b0 " + (lo < 0 ? "W" : "E"); }
/* PUBLIC: ggSimSpots(idx) -> up to 3 {name, lat, lon} fly-to spots for city idx; ggSimPick(idx) picks one (stable, from the index) */
window.ggSimSpots = function(idx){ var c = CITIES[idx], p = PC[idx]; if (!c || !p) return []; return (c.places || []).slice(0, 3).map(function(x, j){ return {name: x.name, lat: p[j * 2], lon: p[j * 2 + 1], text: ll(p[j * 2], p[j * 2 + 1])}; }); };
window.ggSimPick = function(idx){ var c = CITIES[idx], n = c && c.places ? c.places.length : 0; return n ? (idx * 7 + 3) % n : -1; };
window.ggSimAirport = function(cityName){ return BY[cityName] || null; };
window.ggSimTotal = total;
window.ggSimCount = function(){ var s = sv(); return s && s.flown ? Object.keys(s.flown).length : 0; };
window.ggSimLine = function(){
  var n = total(), r = rank(n), nx = nextRank(n);
  return '<div class="tr-stat" style="margin:6px 0"><b>' + r[2] + ' ' + E(r[1]) + '</b>' + n + ' sim flight' + (n === 1 ? '' : 's') + (nx ? ' · ' + (nx[0] - n) + ' more to ' + E(nx[1]) : ' · top pilot rank!') + '</div>';
};
/* PUBLIC: ggSimFlown records that the player flew from this city's airport (career flights map) and handles a rank-up */
window.ggSimFlown = function(){
  var s = sv(); if (!s) return; var c = CITIES[s.city], a = BY[c.name]; if (!a) return;
  s.flown = s.flown || {};
  if (s.flown[a.i]) return;
  s.flown[a.i] = 1;
  try { var cc = cr(); cc.flights = cc.flights || {}; if (!cc.flights[a.i]) cc.flights[a.i] = new Date().toISOString().slice(0, 10); localStorage.setItem("gg-career", JSON.stringify(cc)); } catch(e){}
  var n = total(), r = rank(n);
  if (window.ggBuddyToast) ggBuddyToast("Woof! Great flying over " + c.name + "! That is flight number " + n + ". You are a " + r[1] + "!", "happy", 6000);
  if (typeof render === "function") render();
};
window.ggSimPause = function(){ var b = document.getElementById("gg-clk-b"); if (b) b.click(); };
/* PUBLIC: ggFlyCard(idx) builds the Fly It card (airport, distance, place to fly to, simulator steps) for city idx */
window.ggFlyCard = function(idx){
  var c = CITIES[idx], a = c && BY[c.name]; if (!a) return "";
  var s = sv(), done = !!(s && s.flown && s.flown[a.i]);
  var pl = (c.places && c.places.length) ? c.places : [], pi = ggSimPick(idx), p = pi >= 0 ? pl[pi] : null, sp = ggSimSpots(idx);
  var timed = s && s.timer && s.timer.run && !s.timer.paused;
  var where = a.mi ? 'about ' + a.mi + ' miles away' : 'close to the city';
  return '<div class="card gg-sim"><h3>✈️ Fly it in Flight Simulator</h3>' +
    '<p>Nearest airport: <b>' + E(a.n) + '</b>, ' + where + '.</p>' +
    '<div class="gg-icao" aria-label="Airport code ' + E(a.i.split("").join(" ")) + '">' + E(a.i) + '</div>' +
    '<p class="muted" style="text-align:center">Type this code in the sim' + (a.a ? ' (airline code ' + E(a.a) + ')' : '') + '</p>' +
    '<ol><li>Start <b>Free Flight</b>.</li><li>Tap <b>Departure</b> and search <b>' + E(a.i) + '</b>.</li>' +
    '<li>Take off and fly over ' + (p ? '<b>' + E(p.name) + '</b>' + (sp[pi] ? ' <span class="muted">(about ' + E(sp[pi].text) + ')</span>' : '') : 'the city') + ' in ' + E(c.short) + '. Then land!</li></ol>' +
    (sp.length ? '<details class="gg-spots" open><summary>The 3 spots to fly over</summary><ul>' + sp.map(function(x){ return '<li><b>' + E(x.name) + '</b><br><span class="muted">' + E(x.text) + '</span></li>'; }).join('') + '</ul><p class="muted">Locations are close, not exact. Look around the spot from the air.</p></details>' : '') +
    (a.x ? '<p class="muted">' + E(a.x) + '</p>' : '') +
    (timed ? '<button type="button" class="btn alt" onclick="ggSimPause()">⏸ Pause the clock while you fly</button>' : '') +
    (done ? '<p class="gg-simdone">✅ Flown! ' + rank(total())[2] + ' ' + E(rank(total())[1]) + '</p>'
          : '<button type="button" class="btn" onclick="ggSimFlown()">✅ I flew it! (+5 points)</button>') +
    '</div>';
};
var css = document.createElement("style");
css.textContent = ".gg-sim ol{margin:6px 0 10px 22px;padding:0}.gg-sim li{margin:4px 0}.gg-icao{font:900 46px/1.1 Impact,system-ui;letter-spacing:6px;text-align:center;background:#0e1730;color:#ffd23a;border:3px solid #111;border-radius:14px;padding:8px 6px;margin:8px 0 2px}.gg-spots{margin:6px 0 10px}.gg-spots summary{font-weight:800;cursor:pointer;padding:6px 0}.gg-spots ul{margin:4px 0 4px 18px;padding:0}.gg-spots li{margin:6px 0}.gg-simdone{font-weight:800;text-align:center;font-size:18px}";
document.head.appendChild(css);
window.GG_AIRPORTS = AP;
window.GG_SIM_RANKS = RANKS;
})();
