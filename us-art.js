/* ============================================================
 * @file     us-art.js
 * @added    US v1.001
 * @purpose  Drawings for the US version: a landscape for every state (flight, walk and Buddy scenes) and a
 *           "Greetings from ..." postcard for every city. All of it is drawn by code, no pictures.
 * @depends  US (us-data.js), US_MAP (us-map.js), US_FLAGS (us-flags.js)
 * @exposes  window.US_ART = {scapes, postcard(city)}
 * @gotcha   Landscapes are 520 wide, y = 0 is the ground and up is negative. Same shape as the world game's GG_SCAPES:
 *           {g: [ground color, darker ground color], b: svg}.
 * ============================================================ */
(function(){
"use strict";
function rng(seed){ var s = seed % 233280; return function(){ s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
function hash(t){ var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
function R(x, y, w, h, f){ return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + f + '"/>'; }
function P(pts, f){ return '<polygon points="' + pts.map(function(p){ return p.map(function(v){ return Math.round(v * 10) / 10; }).join(","); }).join(" ") + '" fill="' + f + '"/>'; }
function C(x, y, r, f){ return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + f + '"/>'; }

/* ---- pieces ---- */
var piece = {
  peak: function(x, r){ var h = 46 + r() * 26, w = 44 + r() * 20, m = x + w * .95; return P([[x, 0], [m, -h], [x + w * 2, 0]], "#7d8ba8") + P([[m, -h], [x + w * 2, 0], [m + 8, 0]], "#5f6c8a") + P([[m - w * .3, -h * .69], [m, -h], [m + w * .33, -h * .69], [m + 7, -h * .6], [m - 5, -h * .66]], "#f6fafc"); },
  hill: function(x, r, f){ var h = 18 + r() * 14, w = 90 + r() * 50; return '<ellipse cx="' + (x + w / 2).toFixed(1) + '" cy="0" rx="' + (w / 2 + 14).toFixed(1) + '" ry="' + h.toFixed(1) + '" fill="' + f + '"/>'; },
  mesa: function(x, r){ var h = 30 + r() * 24, w = 46 + r() * 34; return P([[x, 0], [x + 9, -h * .45], [x + 12, -h], [x + w - 12, -h], [x + w - 8, -h * .45], [x + w, 0]], "#c4623a") + P([[x + 11, -h * .72], [x + w - 11, -h * .72], [x + w - 10, -h * .56], [x + 10, -h * .56]], "#e08a5a") + P([[x + w - 12, -h], [x + w - 8, -h * .45], [x + w, 0], [x + w - 16, 0], [x + w - 18, -h]], "#9c4526"); },
  volcano: function(x, r){ var h = 54 + r() * 10; return P([[x, 0], [x + 62, -h], [x + 78, -h], [x + 150, 0]], "#5d6b58") + P([[x + 78, -h], [x + 150, 0], [x + 90, 0]], "#465243") + P([[x + 60, -h], [x + 80, -h], [x + 75, -h + 12], [x + 70, -h + 7], [x + 65, -h + 14]], "#ff7a3d") + C(x + 72, -h - 9, 7, "rgba(230,230,235,.8)") + C(x + 81, -h - 18, 9, "rgba(230,230,235,.6)"); },
  pine: function(x, r){ var h = 24 + r() * 16; return R(x + 6, -5, 3, 5, "#6b4a2b") + P([[x, -5], [x + 7.5, -h * .62], [x + 15, -5]], "#2c6b46") + P([[x + 2, -h * .42], [x + 7.5, -h], [x + 13, -h * .42]], "#3a8157"); },
  tree: function(x, r, f){ var h = 14 + r() * 8; return R(x + 7, -h, 4, h, "#6b4a2b") + C(x + 5, -h - 4, 7, f) + C(x + 13, -h - 4, 7, f) + C(x + 9, -h - 10, 8, f); },
  palm: function(x, r){ var h = 30 + r() * 14, t = x + 14; return P([[x + 9, 0], [x + 13, 0], [t + 1.5, -h], [t - 1.5, -h]], "#9a7046") + [[-15, 3], [-12, -7], [0, -11], [12, -7], [15, 3]].map(function(d){ return P([[t, -h - 1], [t + d[0] * .55, -h + d[1] - 4], [t + d[0], -h + d[1]], [t + d[0] * .5, -h + d[1] + 1]], "#2f9e5b"); }).join(""); },
  cactus: function(x, r){ var h = 24 + r() * 12; return R(x + 7, -h, 6, h, "#3f8f55") + R(x, -h * .7, 5, h * .3, "#3f8f55") + R(x, -h * .45, 9, 4, "#3f8f55") + R(x + 15, -h * .85, 5, h * .35, "#4fa365") + R(x + 11, -h * .55, 9, 4, "#4fa365"); },
  cypress: function(x, r){ var h = 34 + r() * 14; return P([[x + 4, 0], [x + 9, -h], [x + 12, -h], [x + 17, 0]], "#6d5a48") + C(x + 5, -h, 8, "#5f8f55") + C(x + 16, -h - 2, 9, "#527f4a") + [2, 8, 15, 20].map(function(d){ return R(x + d, -h + 3, 1.5, 10, "#a9b894"); }).join(""); },
  barn: function(x){ return R(x, -18, 30, 18, "#b8392f") + P([[x - 3, -18], [x + 5, -28], [x + 25, -28], [x + 33, -18]], "#7d2620") + R(x + 10, -12, 10, 12, "#f4ead2") + R(x + 36, -32, 11, 32, "#cfd6dd") + '<ellipse cx="' + (x + 41.5) + '" cy="-32" rx="5.5" ry="5" fill="#a9b4bf"/>'; },
  corn: function(x, r){ var s = ""; for (var i = 0; i < 9; i++) s += R(x + i * 6, -9 - r() * 3, 2.5, 12, "#5a9a3c") + R(x + i * 6, -10, 2.5, 4, "#f2c94c"); return s; },
  windmill: function(x){ return P([[x + 6, 0], [x + 10, -34], [x + 12, -34], [x + 16, 0]], "#8b8f99") + C(x + 11, -36, 8, "rgba(240,240,240,.9)") + C(x + 11, -36, 2.5, "#b8392f"); },
  lighthouse: function(x){ return P([[x + 2, 0], [x + 5, -42], [x + 15, -42], [x + 18, 0]], "#f7f4ec") + P([[x + 3, -12], [x + 17, -12], [x + 16.4, -20], [x + 3.7, -20]], "#cc3b33") + P([[x + 4.2, -29], [x + 15.7, -29], [x + 15.2, -36], [x + 4.7, -36]], "#cc3b33") + R(x + 5, -50, 10, 8, "#ffe27a") + P([[x + 3, -50], [x + 10, -57], [x + 17, -50]], "#34415e"); },
  sail: function(x, r){ var c = r() > .5 ? "#fff" : "#ffd9a0"; return R(x, -5, 24, 5, "#7a4a2c") + P([[x + 12, -7], [x + 12, -30], [x + 26, -7]], c) + P([[x + 10, -7], [x + 10, -24], [x, -7]], "#f0ece0"); },
  house: function(x, r){ var f = ["#e7d3b0", "#d8e3ea", "#f0c9b4", "#cfe0c4"][Math.floor(r() * 4)], w = 18 + r() * 8; return R(x, -13, w, 13, f) + P([[x - 2, -13], [x + w / 2, -23], [x + w + 2, -13]], "#8b4a3b") + R(x + w / 2 - 2, -8, 5, 8, "#5b3a2c") + R(x + 3, -9, 4, 4, "#ffe9a8"); },
  steeple: function(x){ return R(x, -16, 24, 16, "#f7f4ec") + P([[x - 2, -16], [x + 12, -25], [x + 26, -16]], "#5f6c8a") + R(x + 8, -34, 8, 18, "#f7f4ec") + P([[x + 7, -34], [x + 12, -50], [x + 17, -34]], "#5f6c8a") + R(x + 10, -9, 5, 9, "#5b3a2c"); },
  dome: function(x){ return R(x, -16, 48, 16, "#efe8d8") + R(x + 14, -26, 20, 10, "#e2d8c2") + '<path d="M' + (x + 14) + ' -26 a10 13 0 0 1 20 0z" fill="#d9b65a"/>' + R(x + 23, -46, 2, 8, "#b98f33") + [4, 10, 36, 42].map(function(d){ return R(x + d, -13, 3, 13, "#cfc3a6"); }).join(""); },
  block: function(x, r, tall){ var w = 14 + r() * 12, h = (tall ? 34 : 18) + r() * (tall ? 34 : 14), f = ["#6d86b8", "#5a74a6", "#8a7bb0", "#b07f6a"][Math.floor(r() * 4)], s = R(x, -h, w, h, f); for (var y = -h + 4; y < -4; y += 6) for (var i = x + 3; i < x + w - 3; i += 5) if (r() > .4) s += R(i, y, 2, 2.5, "#ffe9a8"); return s; }
};
/* ---- lands: ground colors, far row, near row ---- */
var land = {
  rockies: {g: ["#6aa35a", "#4f8443"], far: ["peak"], near: ["pine", "pine", "house", "pine", "block"]},
  redrock: {g: ["#d99a5f", "#b87a45"], far: ["mesa"], near: ["cactus", "house", "mesa2", "block"]},
  desert:  {g: ["#e0b878", "#c49a5a"], far: ["mesa", "hillTan"], near: ["cactus", "cactus", "block", "house", "cactus"]},
  plains:  {g: ["#a9b84f", "#8b9a3a"], far: ["hillGold"], near: ["barn", "corn", "windmill", "house", "corn"]},
  lakes:   {g: ["#5fae5c", "#488c47"], far: ["hillGreen"], near: ["pine", "house", "sail", "tree", "block", "barn"]},
  hills:   {g: ["#58a552", "#40853c"], far: ["hillGreen", "hillBlue"], near: ["tree", "house", "steeple", "tree", "block"]},
  fall:    {g: ["#7fa04c", "#647f38"], far: ["hillGreen"], near: ["maple", "steeple", "maple", "house", "maple"]},
  coast:   {g: ["#7fae6a", "#5f8d4e"], far: ["hillBlue"], near: ["lighthouse", "house", "sail", "steeple", "tree"]},
  bayou:   {g: ["#6f9a4c", "#4f7a3a"], far: ["hillGreen"], near: ["cypress", "house", "cypress", "block", "tree"]},
  beach:   {g: ["#f0d79a", "#d6b872"], far: [], near: ["palm", "block", "palm", "house", "sail"]},
  island:  {g: ["#7cc06a", "#5a9e4c"], far: ["volcano", "hillGreen"], near: ["palm", "palm", "house", "palm", "sail"]},
  tropics: {g: ["#7cc06a", "#5a9e4c"], far: ["hillGreen"], near: ["palm", "house", "palm", "sail", "palm", "block"]},
  evergreen: {g: ["#4f9a5a", "#3a7a44"], far: ["peak", "hillBlue"], near: ["pine", "pine", "block", "pine", "house"]},
  city:    {g: ["#6fa86a", "#55894f"], far: [], near: ["tall", "tall", "block", "tall", "tree"]},
  capital: {g: ["#6fb060", "#559048"], far: [], near: ["dome", "tree", "block", "tree", "block"]}
};
var LAND = {
  "Alabama": "hills", "Alaska": "evergreen", "Arizona": "redrock", "Arkansas": "hills", "California": "beach", "Colorado": "rockies", "Connecticut": "fall", "Delaware": "coast", "Florida": "beach", "Georgia": "hills", "Hawaii": "island",
  "Idaho": "rockies", "Illinois": "city", "Indiana": "plains", "Iowa": "plains", "Kansas": "plains", "Kentucky": "hills", "Louisiana": "bayou", "Maine": "coast", "Maryland": "coast", "Massachusetts": "coast", "Michigan": "lakes", "Minnesota": "lakes",
  "Mississippi": "bayou", "Missouri": "hills", "Montana": "rockies", "Nebraska": "plains", "Nevada": "desert", "New Hampshire": "fall", "New Jersey": "city", "New Mexico": "desert", "New York": "city", "North Carolina": "coast", "North Dakota": "plains",
  "Ohio": "lakes", "Oklahoma": "plains", "Oregon": "evergreen", "Pennsylvania": "fall", "Rhode Island": "coast", "South Carolina": "beach", "South Dakota": "plains", "Tennessee": "hills", "Texas": "desert", "Utah": "redrock", "Vermont": "fall",
  "Virginia": "hills", "Washington": "evergreen", "West Virginia": "fall", "Wisconsin": "lakes", "Wyoming": "rockies", "District of Columbia": "capital"
};
function scape(state){
  var L = land[LAND[state] || "tropics"], r = rng(hash(state) + 11), s = "", x = -20 - r() * 30, i = Math.floor(r() * 5);
  if (L.far.length) while (x < 520){ var f = L.far[Math.floor(r() * L.far.length)];
    s += f === "peak" ? piece.peak(x, r) : f === "mesa" ? piece.mesa(x, r) : f === "volcano" ? piece.volcano(x, r) : piece.hill(x, r, {hillGreen: "#7fb872", hillBlue: "#8fa9c4", hillGold: "#d3c56a", hillTan: "#d3a56a"}[f]);
    x += {peak: 74, mesa: 92, volcano: 190}[f] + r() * 26 || 96 + r() * 26; }
  x = -6;
  while (x < 510){ var n = L.near[i++ % L.near.length];
    s += n === "maple" ? piece.tree(x, r, ["#d9602b", "#e8a02c", "#c23b2b"][Math.floor(r() * 3)]) : n === "tree" ? piece.tree(x, r, "#4a9a4f") : n === "mesa2" ? piece.cactus(x, r) : n === "tall" ? piece.block(x, r, true) : piece[n](x, r);
    x += ({barn: 52, corn: 56, dome: 54, steeple: 30, palm: 28, sail: 32, house: 30, cypress: 28, windmill: 24, lighthouse: 26}[n] || 24) + r() * 8; }
  return {g: L.g, b: s};
}
var scapes = {}; Object.keys(US.states).forEach(function(n){ scapes[n] = scape(n); });

/* ---- postcards ---- */
var shapes = {};
function shape(state){ // the state's outline from the map, with its size
  if (shapes[state]) return shapes[state];
  var m = US_MAP.svg.match(new RegExp('data-name="' + state.replace(/\./g, "\\.") + '"[^>]*? d="([^"]+)"')), d = m ? m[1] : "", n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), b = [1e9, 1e9, -1e9, -1e9];
  for (var i = 0; i + 1 < n.length; i += 2){ b[0] = Math.min(b[0], n[i]); b[1] = Math.min(b[1], n[i + 1]); b[2] = Math.max(b[2], n[i]); b[3] = Math.max(b[3], n[i + 1]); }
  return shapes[state] = {d: d, b: b};
}
var SKY = [["#2f86c9", "#ffe3a3"], ["#e8603c", "#ffd98a"], ["#23808a", "#ffe9b8"], ["#7a4fa8", "#ffc38a"], ["#1f5f9e", "#ffd1b0"]];
function esc(t){ return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
function postcard(c){
  var h = hash(c.name), sk = SKY[h % SKY.length], id = "upc" + h, sc = scapes[c.country], sh = shape(c.country), p = US_MAP.airport[c.name];
  var w = sh.b[2] - sh.b[0], ht = sh.b[3] - sh.b[1], k = Math.min(196 / w, 98 / ht), tx = 128 - (sh.b[0] + w / 2) * k, ty = 96 - (sh.b[1] + ht / 2) * k, px = p.x * k + tx, py = p.y * k + ty;
  var name = c.short, size = Math.min(42, 232 / (name.length * .56)), star = "M0 -9 2.6 -2.9 9 -2.8 4 1.3 5.7 7.6 0 4 -5.7 7.6 -4 1.3 -9 -2.8 -2.6 -2.9Z", T = 'text-anchor="middle" paint-order="stroke" stroke-linejoin="round"';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-label="Greetings from ' + esc(name) + ', ' + esc(c.country) + '"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + sk[0] + '"/><stop offset=".85" stop-color="' + sk[1] + '"/></linearGradient><clipPath id="' + id + 'c"><rect x="8" y="8" width="240" height="240" rx="12"/></clipPath></defs>' +
    '<rect width="256" height="256" rx="18" fill="#fbf3df"/><g clip-path="url(#' + id + 'c)"><rect x="8" y="8" width="240" height="240" fill="url(#' + id + ')"/>' +
    [0, 30, 60, 90, 120, 150].map(function(a){ return '<path d="M128 232 L108 -90 L148 -90Z" fill="#fff" opacity=".1" transform="rotate(' + (a - 75) + ' 128 232)"/>'; }).join("") +
    '<path d="' + sh.d + '" transform="translate(' + (tx + 3).toFixed(2) + ' ' + (ty + 4).toFixed(2) + ') scale(' + k.toFixed(4) + ')" fill="#1b1a2e" opacity=".35"/>' +
    '<path d="' + sh.d + '" transform="translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + k.toFixed(4) + ')" fill="#fff6dc" stroke="#1b1a2e" stroke-width="' + (2.4 / k).toFixed(2) + '" stroke-linejoin="round"/>' +
    '<g transform="translate(-' + (h % 200) + ' 226)">' + sc.b + '</g><rect x="8" y="225" width="240" height="24" fill="' + sc.g[0] + '"/><rect x="8" y="225" width="240" height="3" fill="' + sc.g[1] + '"/>' +
    '<g transform="translate(' + px.toFixed(1) + ' ' + py.toFixed(1) + ')"><path d="' + star + '" fill="#e8322c" stroke="#fff" stroke-width="1.6"/></g>' +
    '<text x="128" y="36" ' + T + ' font-family="GG Baloo,system-ui,sans-serif" font-weight="700" font-style="italic" font-size="19" fill="#fff" stroke="#1b1a2e" stroke-width="4">Greetings from</text>' +
    '<text x="128" y="' + (160 + size * .42).toFixed(1) + '" ' + T + ' font-family="GG Bangers,Impact,system-ui,sans-serif" letter-spacing="1" font-size="' + size.toFixed(1) + '" fill="#ffd23f" stroke="#1b1a2e" stroke-width="7">' + esc(name) + '</text>' +
    '<text x="128" y="244" ' + T + ' font-family="GG Baloo,system-ui,sans-serif" font-weight="700" font-size="13" letter-spacing="1.5" fill="#fff" stroke="#1b1a2e" stroke-width="3.5">' + esc(c.country.toUpperCase()) + '</text></g></svg>';
}
window.US_ART = {scapes: scapes, postcard: postcard};
})();
