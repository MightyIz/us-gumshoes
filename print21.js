/* ============================================================
 * @file     print21.js
 * @added    v1.227 (flight pack v1.229)  (comments added 2026-12-21, no code changes)
 * @purpose  Printables hub with 5 sections (This case / Rewards / Games / Events / Tools): rank certificates, badge stickers, passport visa pages, Wall of Fame, wanted posters, flag coloring, mystery country cards, bingo, match-up cards, government sort, cold cases, party kit, road trip pack, Flight Simulator pack.
 * @depends  window.ggTrophy (trophy20.js: addPrintable and H canvas helpers); CITIES, SUSPECTS, TREASURES, BUDDY_FACTS, GG_GOVT, ggFlagURL, ggSimAirport
 * @hooks    registers each printable through ggTrophy.addPrintable (P)
 * @exposes  window.ggPrint21 = {pool, coldCase, makers}
 * @gotcha   Stops silently if trophy20.js did not load (first line returns).
 * @gotcha   pool(scope, n, setNo) picks countries deterministically from a seed, so 'Set 1..5' always gives the same cards.
 * @gotcha   Flag line-art and the flag images come from window.ggFlagURL (flags20.js); without it flagImg resolves to null and flags are skipped.
 * ============================================================ */
/* Global Gumshoes v1.227 — Printables hub: 5 sections (This case / Rewards / Games / Events / Tools).
   Adds: rank certificates, badge stickers, passport visa pages, Wall of Fame, wanted posters, flag coloring,
   mystery country cards, bingo, match-up cards, government sort, cold cases, party kit, road trip pack.
   Every page is drawn on a canvas (1700x2200), so no emoji are needed (works on Windows too). */
(function(){
"use strict";
var T = window.ggTrophy; if (!T || !T.addPrintable || !T.H) return;
var H = T.H, W = H.W, HT = H.H, HEAD = H.HEAD, BODY = H.BODY, SCRIPT = H.SCRIPT, mk = H.mk, rr = H.rr, fit = H.fit;
/* CONTS / colour constants shared by all pages */
var CONTS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];
var NAVY = "#1f2f66", GOLD = "#d9a21b", RED = "#c23a3a", INK = "#3a2f1a";

/* NOTE: helpers return plain data or Promises of images; drawing is on 2D canvases */
/* ---------- helpers ---------- */
function cities(){ return (typeof CITIES !== "undefined") ? CITIES : []; }
function cityOf(country){ var r = null; cities().forEach(function(c){ if (c.country === country) r = c; }); return r; }
function seedOf(s){ return H.hstr(String(s)); }
function shuffle(a, seed){ var r = H.rng(seed), b = a.slice(); for (var i = b.length - 1; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = b[i]; b[i] = b[j]; b[j] = t; } return b; }
function cont(c){ try { return continentOf(c.country); } catch (e) { return null; } }
function code(c){ var f = c.flag || ""; if (f.length < 4) return ""; return String.fromCharCode(f.charCodeAt(1) - 0xDDE6 + 65, f.charCodeAt(3) - 0xDDE6 + 65); }
var flagCache = {};
function flagImg(c){
  var k = code(c); if (!k || !window.ggFlagURL) return Promise.resolve(null);
  if (!flagCache[k]) flagCache[k] = H.loadImg(window.ggFlagURL(k));
  return flagCache[k];
}
function allFlags(list){ return Promise.all(list.map(flagImg)); }
function gv(c){ var G = window.GG_GOVT || {}, g = (G.countries || {})[c.country] || {}, l = (G.leaders || {})[c.country] || {}, t = (G.types || {})[g.t] || {};
  return {g: g, type: t.n || "", def: t.d || "", tkey: g.t || "", hs: g.hs || "", hg: g.hg || "", leg: g.leg || "", hsName: l.hs ? l.hs[0] : "", hgName: l.hg ? l.hg[0] : ""}; }
function popTxt(n){ if (!n) return ""; if (n >= 1e6) return (Math.round(n / 1e5) / 10) + " million people"; return Math.round(n / 1000) + " thousand people"; }
function stem(c){ var s = c.country.replace(/^the /i, ""); return s.length > 5 ? s.slice(0, 5) : s; }
function hide(t, c){
  t = String(t || ""); var names = [c.country, c.name, (c.countryPron || "")].filter(Boolean);
  names.forEach(function(n){ t = t.split(n).join("___"); });
  try { t = t.replace(new RegExp("\\b" + stem(c).replace(/[^\w]/g, "") + "\\w*", "ig"), "___"); } catch (e) {}
  return t;
}
function buddyFact(c, hidden){ var f = (typeof BUDDY_FACTS !== "undefined" && BUDDY_FACTS[c.country]) || ""; return hidden ? hide(f, c) : f; }
function facts(c, hidden){ return (c.facts || []).map(function(f){ return hidden ? hide(f, c) : f; }); }
function para(x, t, x0, y, w, lh, maxLines){
  var words = String(t || "").split(" "), line = "", n = 0;
  for (var i = 0; i < words.length; i++){
    var tst = line ? line + " " + words[i] : words[i];
    if (x.measureText(tst).width > w && line){ if (maxLines && n + 1 >= maxLines){ x.fillText(line + "…", x0, y); return y + lh; } x.fillText(line, x0, y); y += lh; n++; line = words[i]; } else line = tst;
  }
  if (line){ x.fillText(line, x0, y); y += lh; }
  return y;
}
function paragraph(x, t, x0, y, w, size, color, lh, maxLines, weight){ x.font = (weight || "") + " " + size + "px " + BODY; x.fillStyle = color || INK; x.textAlign = "left"; return para(x, t, x0, y, w, lh || Math.round(size * 1.3), maxLines); }
function put(x, t, x0, y, w, size, font, color, align, weight){ x.textAlign = align || "left"; x.fillStyle = color || INK; fit(x, t, w, size, font || BODY, weight); x.fillText(t, x0, y); }
function drawFlag(x, im, cx, cy, w, h){
  if (im){ var s = Math.min(w / im.width, h / im.height), dw = im.width * s, dh = im.height * s; x.drawImage(im, cx - dw / 2, cy - dh / 2, dw, dh); x.lineWidth = 3; x.strokeStyle = "#111"; x.strokeRect(cx - dw / 2, cy - dh / 2, dw, dh); return; }
  x.fillStyle = "#eee"; x.fillRect(cx - w / 2, cy - h / 2, w, h); x.strokeStyle = "#111"; x.lineWidth = 3; x.strokeRect(cx - w / 2, cy - h / 2, w, h);
}
function toUrls(cvs){ return cvs.map(function(cv){ return cv.toDataURL("image/jpeg", .92); }); }
function logo(){ return H.logoImg(); }
function page(title, sub, lg){ var cv = mk(), x = cv.getContext("2d"); H.head(x, lg, title, sub); return [cv, x]; }
function cut(x, a, b, w, h, r){ x.save(); x.setLineDash([14, 12]); x.lineWidth = 3; x.strokeStyle = "#777"; rr(x, a, b, w, h, r || 18); x.stroke(); x.restore(); }
function footer(x, t){ x.font = "italic 30px " + BODY; x.fillStyle = "#8a7a50"; x.textAlign = "center"; x.fillText(t, W / 2, HT - 95); }

/* scope choices: where do the countries come from? */
/* SETS / SCOPE: the choices shown in the print dialog (which set, and where countries come from) */
var SETS = [["1", "Set 1"], ["2", "Set 2"], ["3", "Set 3"], ["4", "Set 4"], ["5", "Set 5"]];
var SCOPE = [["world", "Whole world (mixed)"], ["visited", "Countries I have visited"]].concat(CONTS.map(function(c){ return [c, c]; }));
/* pool: n countries for a scope, chosen deterministically from a seed */
function pool(scope, n, setNo){
  var all = cities().filter(function(c){ return c.country; }), seed = seedOf("p|" + scope + "|" + setNo), list;
  if (scope === "visited"){ var v = {}; H.visited().forEach(function(k){ v[k] = 1; }); list = all.filter(function(c){ return v[c.country]; }); }
  else if (scope === "world") list = all;
  else list = all.filter(function(c){ return cont(c) === scope; });
  list = shuffle(list, seed);
  if (list.length < n){ var have = {}; list.forEach(function(c){ have[c.country] = 1; }); list = list.concat(shuffle(all.filter(function(c){ return !have[c.country]; }), seed + 1)); }
  return list.slice(0, n);
}
/* members: every country in a scope */
function members(scope){
  var all = cities().filter(function(c){ return c.country; });
  if (scope === "visited"){ var v = {}; H.visited().forEach(function(k){ v[k] = 1; }); return sorted(all.filter(function(c){ return v[c.country]; })); }
  if (scope === "world") return sorted(all);
  return sorted(all.filter(function(c){ return cont(c) === scope; }));
}
function scopeLabel(scope){ return scope === "world" ? "World" : scope === "visited" ? "My countries" : scope; }
function sorted(list){ return list.slice().sort(function(a, b){ return a.country < b.country ? -1 : 1; }); }

/* ---------- 1. Rank certificates ---------- */
/* certPage: one rank certificate page */
function certPage(rk, n, nm){
  var cv = mk(), x = cv.getContext("2d"); H.paper(x); H.frame(x, NAVY, GOLD);
  H.ctr(x, "GLOBAL GUMSHOES", 300, 1200, 90, HEAD, RED);
  H.ctr(x, "CERTIFICATE OF PROMOTION", 470, 1400, 130, HEAD, NAVY);
  H.ctr(x, "This is to certify that", 650, 1300, 56, BODY, INK, "italic");
  H.ctr(x, nm, 830, 1300, 190, SCRIPT, NAVY);
  x.fillStyle = NAVY; x.fillRect(300, 870, 1100, 5);
  H.ctr(x, "has been promoted to the rank of", 1000, 1300, 56, BODY, INK, "italic");
  H.ctr(x, rk[1].toUpperCase(), 1220, 1350, 210, HEAD, GOLD);
  x.lineWidth = 6; x.strokeStyle = NAVY; x.strokeText(rk[1].toUpperCase(), W / 2, 1220);
  H.ctr(x, n > 0 ? "for solving " + n + " case" + (n === 1 ? "" : "s") + " and keeping the world safe" : "for joining the team and keeping the world safe", 1340, 1350, 52, BODY, INK);
  H.seal(x, 450, 1700, 120);
  x.font = "34px " + BODY; x.fillStyle = "#8a7a50"; x.textAlign = "left"; x.fillText("Signed", 850, 1790); x.fillStyle = NAVY; x.fillRect(850, 1740, 650, 4);
  x.font = "76px " + SCRIPT; x.fillStyle = NAVY; x.fillText("Chief Pennywhistle", 870, 1725);
  H.ctr(x, "Date: ____ / ____ / ________", 2000, 1000, 44, BODY, INK);
  return cv;
}
function makeCerts(o){
  var nm = H.detName(), R = H.RANKS, mine = H.rankOf(H.career().solved || 0), list = o.rank === "all" ? R : o.rank === "mine" ? [mine] : [R[+o.rank]];
  return Promise.resolve(toUrls(list.map(function(rk){ return certPage(rk, rk[0], nm); })));
}

/* ---------- 2. Badge stickers ---------- */
/* badgeDisc: draw one round badge sticker */
function badgeDisc(x, cx, cy, r, top, mid, bot, col){
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = col[0]; x.fill(); x.lineWidth = 12; x.strokeStyle = col[1]; x.stroke();
  x.beginPath(); x.arc(cx, cy, r - 22, 0, 7); x.lineWidth = 4; x.strokeStyle = "#fff"; x.stroke();
  H.star(x, cx, cy - r * .08, r * .30, r * .13, col[2]);
  x.textAlign = "center"; x.fillStyle = "#fff"; fit(x, top, r * 1.0, 28, HEAD); x.fillText(top, cx, cy - r * .52);
  fit(x, mid, r * 1.2, 34, HEAD); x.fillText(mid, cx, cy + r * .42); fit(x, bot, r * .95, 22, BODY, "bold"); x.fillText(bot, cx, cy + r * .66);
  x.restore();
}
/* badgeList: all badges to print (ranks, badges, tiers) */
function badgeList(){
  var out = [], R = H.RANKS, B = H.BADGES, TI = H.TIERS;
  var tc = [["#8c5a2b", "#5e3a17", "#f0c590"], ["#7a8794", "#4d5964", "#e8eef4"], ["#c89012", "#8a5f0a", "#fff3b8"]];
  R.forEach(function(r){ out.push(["RANK", r[1].toUpperCase(), r[0] + "+ cases", ["#1f2f66", "#0b1740", "#e6b422"]]); });
  B.forEach(function(b, i){ out.push(["POINTS", b[1].toUpperCase(), b[0] + " pts", tc[Math.min(2, Math.floor(i / 2))]]); });
  H.CONTS.forEach(function(c){ TI.forEach(function(t, i){ out.push([t[1].toUpperCase(), c[0].toUpperCase(), t[0] + "+ countries", tc[i]]); }); });
  return out;
}
function makeBadges(){
  var list = badgeList(), per = 20, cvs = [];
  return logo().then(function(lg){
    for (var p = 0; p * per < list.length; p++){
      var a = page("BADGE STICKERS", "Print on sticker paper, or cut out and tape on. Stick one on every time you earn it!", lg), x = a[1];
      list.slice(p * per, p * per + per).forEach(function(b, i){ var col = i % 4, row = Math.floor(i / 4); badgeDisc(x, 270 + col * 387, 590 + row * 330, 150, b[0], b[1], b[2], b[3]); });
      cvs.push(a[0]);
    }
    return toUrls(cvs);
  });
}

/* ---------- 3. Passport visa pages ---------- */
function makeVisas(o){
  var list = members(o.scope);
  if (!list.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(list)]).then(function(r){
    var lg = r[0], fl = r[1], cvs = [];
    for (var p = 0; p * 4 < list.length; p++){
      var a = page("VISA PAGES", scopeLabel(o.scope) + " · page " + (p + 1) + " of " + Math.ceil(list.length / 4) + " · Cut along the dotted lines to build a passport book", lg), x = a[1];
      for (var i = 0; i < 4; i++){ var k = p * 4 + i, c = list[k]; if (!c) break;
        var g = gv(c), x0 = 100 + (i % 2) * 770, y0 = 360 + Math.floor(i / 2) * 880, w = 730, h = 850;
        x.fillStyle = "#fffdf3"; rr(x, x0, y0, w, h, 22); x.fill(); cut(x, x0, y0, w, h, 22);
        drawFlag(x, fl[k], x0 + w / 2, y0 + 150, 420, 250);
        put(x, c.country, x0 + w / 2, y0 + 345, w - 60, 62, HEAD, NAVY, "center");
        x.font = "italic 34px " + BODY; x.fillStyle = "#8a7a50"; x.textAlign = "center"; x.fillText("(" + (c.countryPron || "") + ")", x0 + w / 2, y0 + 392);
        x.textAlign = "left"; x.font = "bold 34px " + BODY; x.fillStyle = NAVY;
        x.fillText("Capital: " + c.name + (c.pron ? "  (" + c.pron + ")" : ""), x0 + 40, y0 + 450, w - 80);
        x.fillText("Government: " + g.type, x0 + 40, y0 + 498, w - 80);
        x.fillText("Head of state: " + (g.hsName || (g.hs ? g.hs.replace(/ \(.*/, "") : "")), x0 + 40, y0 + 546, w - 80);
        x.fillStyle = "#e9eefc"; rr(x, x0 + 30, y0 + 575, w - 60, 150, 14); x.fill();
        paragraph(x, "Buddy says: " + buddyFact(c, false), x0 + 48, y0 + 616, w - 96, 28, INK, 36, 4);
        x.setLineDash([16, 12]); x.lineWidth = 4; x.strokeStyle = "#b9a870"; rr(x, x0 + w - 270, y0 + h - 118, 240, 90, 12); x.stroke(); x.setLineDash([]);
        x.font = "26px " + BODY; x.fillStyle = "#b9a870"; x.textAlign = "center"; x.fillText("stamp here", x0 + w - 150, y0 + h - 66);
        x.textAlign = "left"; x.fillStyle = INK; x.font = "26px " + BODY; x.fillText("Date visited: ________", x0 + 40, y0 + h - 66);
      }
      cvs.push(a[0]);
    }
    return toUrls(cvs);
  });
}

/* ---------- 4. Wall of Fame ---------- */
function makeWall(){
  var c = H.career(), nm = H.detName(), n = c.solved || 0, r = H.rankOf(n), tot = H.pts(c), hist = (c.history || []).filter(function(h){ return h.won; }).slice(-14).reverse();
  var cv = mk(), x = cv.getContext("2d"); H.paper(x); H.frame(x, NAVY, GOLD);
  H.ctr(x, "WALL OF FAME", 330, 1300, 220, HEAD, NAVY);
  H.ctr(x, nm, 560, 1300, 170, SCRIPT, RED); x.fillStyle = NAVY; x.fillRect(330, 590, 1040, 5);
  H.ctr(x, r[1] + " · " + n + " case" + (n === 1 ? "" : "s") + " solved · " + tot + " points · " + H.stamps().length + " passport stamps", 690, 1300, 50, BODY, INK);
  H.ctr(x, "TREASURES I BROUGHT HOME", 830, 1200, 70, HEAD, GOLD);
  x.textAlign = "left"; x.font = "42px " + BODY; x.fillStyle = INK;
  if (!hist.length){ H.ctr(x, "No solved cases yet. Your first one goes here!", 960, 1200, 46, BODY, "#8a7a50", "italic"); }
  hist.forEach(function(h, i){ var col = i % 2, row = Math.floor(i / 2), tx = (h.loot ? h.loot : (h.name || "Case")).replace(/^the /i, "The "); x.fillStyle = GOLD; H.star(x, 210 + col * 760, 950 + row * 100, 20, 9, GOLD); x.fillStyle = INK; fit(x, tx, 640, 42, BODY); x.fillText(tx, 250 + col * 760, 962 + row * 100); });
  H.ctr(x, "BADGES", 1760, 1200, 70, HEAD, GOLD);
  var b = H.BADGES, got = b.filter(function(q){ return tot >= q[0]; });
  H.ctr(x, got.length ? got.map(function(q){ return q[1]; }).join("  ·  ") : "Your first badge is waiting!", 1840, 1300, 44, BODY, INK);
  var cc = {}; H.visited().forEach(function(k){ try { var ct = continentOf(k); if (ct) cc[ct] = (cc[ct] || 0) + 1; } catch (e) {} });
  H.ctr(x, H.CONTS.map(function(q){ return q[0] + " " + (cc[q[0]] || 0); }).join("  ·  "), 1930, 1300, 38, BODY, "#6a6350");
  H.ctr(x, "Hang me on the wall!", 2040, 800, 40, BODY, "#8a7a50", "italic");
  return Promise.resolve(toUrls([cv]));
}

/* ---------- 5. Wanted posters ---------- */
function suspects(){ return (typeof SUSPECTS !== "undefined") ? SUSPECTS : []; }
/* drawPoster: one wanted poster, scaled to the box (k = width / 1500) */
function drawPoster(x, x0, y0, w, h, s, im){
  var k = w / 1500;
  x.fillStyle = "#f2dfa6"; rr(x, x0, y0, w, h, 22 * k); x.fill(); x.lineWidth = 10 * k; x.strokeStyle = "#5a3a12"; x.stroke();
  x.lineWidth = 3 * k; rr(x, x0 + 22 * k, y0 + 22 * k, w - 44 * k, h - 44 * k, 14 * k); x.stroke();
  put(x, "WANTED", x0 + w / 2, y0 + 230 * k, w - 100 * k, 260 * k, HEAD, "#5a1a10", "center");
  put(x, "FOR STEALING TREASURES", x0 + w / 2, y0 + 310 * k, w - 100 * k, 66 * k, HEAD, "#5a3a12", "center");
  var bx = x0 + w * .2, by = y0 + 360 * k, bw = w * .6, bh = h * .46;
  x.fillStyle = "#d8c283"; x.fillRect(bx, by, bw, bh); x.lineWidth = 8 * k; x.strokeStyle = "#5a3a12"; x.strokeRect(bx, by, bw, bh);
  if (im){ var s2 = Math.min((bw - 30 * k) / im.width, (bh - 30 * k) / im.height); x.imageSmoothingEnabled = false; x.drawImage(im, bx + (bw - im.width * s2) / 2, by + (bh - im.height * s2) / 2, im.width * s2, im.height * s2); x.imageSmoothingEnabled = true; }
  put(x, s.name.toUpperCase(), x0 + w / 2, by + bh + 120 * k, w - 100 * k, 120 * k, HEAD, "#5a1a10", "center");
  var yy = by + bh + 175 * k; x.fillStyle = INK; x.textAlign = "center";
  [["Wears " + s.hat + " and " + s.scarf], ["Carries " + s.item], ["Loves " + s.hobby + " · Rides " + s.vehicle]].forEach(function(t, i){ fit(x, t[0], w - 140 * k, 44 * k, BODY, "bold"); x.fillText(t[0], x0 + w / 2, yy + i * 58 * k); });
  put(x, "REWARD: a very proud Chief Pennywhistle", x0 + w / 2, y0 + h - 70 * k, w - 140 * k, 48 * k, HEAD, "#5a3a12", "center");
}
function makeWanted(o){
  var all = suspects(), list = o.who === "all" ? all : all.filter(function(s){ return s.slug === o.who; });
  return Promise.all(list.map(function(s){ var im = (typeof SUS_IMG !== "undefined" && SUS_IMG[s.slug]) || null; return H.img(im && (im.h || im.i)); })).then(function(ims){
    var cvs = [];
    if (o.layout === "4"){
      for (var p = 0; p * 4 < list.length; p++){ var cv = mk(), x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, HT);
        for (var i = 0; i < 4; i++){ var k = p * 4 + i; if (!list[k]) break; drawPoster(x, 60 + (i % 2) * 830, 60 + Math.floor(i / 2) * 1070, 780, 1030, list[k], ims[k]); }
        cvs.push(cv); }
    } else list.forEach(function(s, i){ var cv = mk(), x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, HT); drawPoster(x, 100, 100, 1500, 2000, s, ims[i]); cvs.push(cv); });
    return toUrls(cvs);
  });
}

/* ---------- 6. Flag coloring ---------- */
/* lineArt: turn a flag image into black-outline line art for coloring */
function lineArt(im){
  var w = 300, h = 200, c = document.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
  var s = Math.min(w / im.width, h / im.height), dw = im.width * s, dh = im.height * s; x.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
  var d = x.getImageData(0, 0, w, h), a = d.data, out = x.createImageData(w, h), o = out.data;
  function df(i, j){ return Math.abs(a[i] - a[j]) + Math.abs(a[i + 1] - a[j + 1]) + Math.abs(a[i + 2] - a[j + 2]); }
  for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++){
    var i = (yy * w + xx) * 4, e = 0; if (xx < w - 1) e = Math.max(e, df(i, i + 4)); if (yy < h - 1) e = Math.max(e, df(i, i + w * 4));
    var v = e > 90 ? 0 : 255; o[i] = o[i + 1] = o[i + 2] = v; o[i + 3] = 255;
  }
  x.putImageData(out, 0, 0); return {c: c, x0: (w - dw) / 2, y0: (h - dh) / 2, w: dw, h: dh};
}
function makeColoring(o){
  var list = o.scope === "world" ? sorted(pool("world", 30, +o.set)) : members(o.scope);
  if (!list.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(list)]).then(function(r){
    var lg = r[0], fl = r[1], cvs = [];
    for (var p = 0; p * 6 < list.length; p++){
      var a = page("COLOR THE FLAGS", scopeLabel(o.scope) + " · page " + (p + 1) + " · Look up each flag in the game, then color it in!", lg), x = a[1];
      for (var i = 0; i < 6; i++){ var k = p * 6 + i, c = list[k]; if (!c) break;
        var cx = 100 + (i % 2) * 770, cy = 370 + Math.floor(i / 2) * 590, im = fl[k];
        if (im){ var L = lineArt(im), sc = 2.4; x.imageSmoothingEnabled = false; x.drawImage(L.c, cx + 5, cy + 10, 300 * sc, 200 * sc); x.imageSmoothingEnabled = true;
          x.lineWidth = 6; x.strokeStyle = "#111"; x.strokeRect(cx + 5 + L.x0 * sc, cy + 10 + L.y0 * sc, L.w * sc, L.h * sc); }
        put(x, c.country, cx + 365, cy + 535, 700, 48, HEAD, NAVY, "center"); }
      cvs.push(a[0]);
    }
    return toUrls(cvs);
  });
}

/* ---------- 7. Mystery country cards ---------- */
function makeMystery(o){
  var list = pool(o.scope, 18, +o.set); if (!list.length) return Promise.resolve([]);
  return logo().then(function(lg){
    var cvs = [], keyRows = [];
    for (var p = 0; p * 9 < list.length; p++){
      var a = page("MYSTERY COUNTRY CARDS", "Cut out the cards. Read the clues, guess the country, then check the answer page!", lg), x = a[1];
      for (var i = 0; i < 9; i++){ var k = p * 9 + i, c = list[k]; if (!c) break; var g = gv(c), x0 = 95 + (i % 3) * 505, y0 = 360 + Math.floor(i / 3) * 595, w = 485, h = 575;
        keyRows.push((k + 1) + ". " + c.country);
        x.fillStyle = "#fffdf3"; rr(x, x0, y0, w, h, 20); x.fill(); cut(x, x0, y0, w, h, 20);
        x.fillStyle = NAVY; rr(x, x0 + 15, y0 + 15, w - 30, 70, 12); x.fill(); put(x, "MYSTERY COUNTRY #" + (k + 1), x0 + w / 2, y0 + 64, w - 60, 38, HEAD, "#fff", "center");
        x.textAlign = "left"; var yy = y0 + 125; x.fillStyle = INK;
        var lines = ["Continent: " + (cont(c) || "?"), "Capital starts with: " + c.name.charAt(0), "People: " + (popTxt(c.pop) || "?"), "Government: " + g.type, (g.hs ? g.hs.replace(/ \(.*/, "") : "Leader") + " is the head of state"];
        x.font = "bold 28px " + BODY; lines.forEach(function(t){ yy = para(x, t, x0 + 28, yy, w - 56, 34, 2) + 6; });
        var bf = buddyFact(c, true); if (bf){ x.fillStyle = "#e9eefc"; rr(x, x0 + 20, yy, w - 40, y0 + h - yy - 20, 12); x.fill(); paragraph(x, "Buddy: " + bf, x0 + 32, yy + 38, w - 64, 25, INK, 31, 5); } }
      cvs.push(a[0]);
    }
    var b = page("ANSWER PAGE", "No peeking until you have guessed!", lg), y = b[1]; y.font = "46px " + BODY; y.fillStyle = INK; y.textAlign = "left";
    keyRows.forEach(function(t, i){ y.fillText(t, 140 + (i % 2) * 760, 440 + Math.floor(i / 2) * 90); }); cvs.push(b[0]);
    return toUrls(cvs);
  });
}

/* ---------- 8. Bingo ---------- */
function makeBingo(o){
  var n = +o.cards, pl = pool(o.scope, 40, +o.set); if (!pl.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(pl)]).then(function(r){
    var lg = r[0], fl = r[1], fm = {}; pl.forEach(function(c, i){ fm[c.country] = fl[i]; });
    var cvs = [];
    for (var k = 0; k < n; k++){
      var a = page("COUNTRY BINGO", scopeLabel(o.scope) + " · Card " + (k + 1) + " · Buddy reads a clue. Find the flag and mark it!", lg), x = a[1];
      var pick = shuffle(pl, seedOf("b|" + o.set + "|" + k)).slice(0, 24), cells = pick.slice(0, 12).concat([null], pick.slice(12));
      cells.forEach(function(c, i){ var cx = 100 + (i % 5) * 300, cy = 385 + Math.floor(i / 5) * 330, w = 290, h = 320;
        x.lineWidth = 4; x.strokeStyle = NAVY; x.fillStyle = (i === 12) ? "#fff3b8" : "#fff"; rr(x, cx, cy, w, h, 12); x.fill(); x.stroke();
        if (!c){ H.star(x, cx + w / 2, cy + h / 2 - 20, 80, 36, GOLD); put(x, "FREE", cx + w / 2, cy + h - 40, w - 30, 50, HEAD, NAVY, "center"); return; }
        drawFlag(x, fm[c.country], cx + w / 2, cy + 110, 230, 150); put(x, c.country, cx + w / 2, cy + 260, w - 24, 36, HEAD, NAVY, "center", "bold"); });
      x.font = "italic 34px " + BODY; x.fillStyle = INK; x.textAlign = "center"; x.fillText("Win with 5 in a row: across, down or corner to corner!", W / 2, 2088);
      cvs.push(a[0]);
    }
    for (var p = 0; p < 2; p++){
      var b = page("CALLER SHEET", "Read one clue at a time. The answer is in brackets. Tick each one you called.", lg), y = b[1];
      pl.slice(p * 20, p * 20 + 20).forEach(function(c, i){ var yy = 395 + i * 88; y.fillStyle = INK; y.textAlign = "left"; y.lineWidth = 3; y.strokeStyle = NAVY; y.strokeRect(105, yy - 34, 36, 36);
        var cl = buddyFact(c, true) || (hide(facts(c, false)[0] || "", c)); y.font = "27px " + BODY; fit(y, cl + "  [" + c.country + "]", 1400, 27, BODY); y.fillText(cl + "  [" + c.country + "]", 160, yy); });
      cvs.push(b[0]);
    }
    return toUrls(cvs);
  });
}

/* ---------- 9. Match-up cards ---------- */
function makeMatch(o){
  var pl = pool(o.scope, 12, +o.set); if (!pl.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(pl)]).then(function(r){
    var lg = r[0], fl = r[1], A = [], B = [];
    pl.forEach(function(c, i){
      if (o.kind === "cap"){ A.push({t: c.country, s: c.countryPron}); B.push({t: c.name, s: c.pron, tag: "capital"}); }
      else if (o.kind === "land"){ var pn = (c.places && c.places[0] && c.places[0].name) || c.name; A.push({t: c.country, s: c.countryPron}); B.push({t: pn, s: "in " + c.name, tag: "landmark"}); }
      else { A.push({t: c.country, s: c.countryPron}); B.push({flag: fl[i]}); }
    });
    var cards = shuffle(A.concat(B), seedOf("m|" + o.set)), cvs = [];
    for (var p = 0; p * 12 < cards.length; p++){
      var a = page("MATCH-UP CARDS", "Cut out all 24 cards, mix them face down, and find the matching pairs!", lg), x = a[1];
      cards.slice(p * 12, p * 12 + 12).forEach(function(cd, i){ var x0 = 100 + (i % 3) * 505, y0 = 365 + Math.floor(i / 3) * 430, w = 485, h = 410;
        x.fillStyle = cd.flag ? "#fff" : (cd.tag ? "#e9f5ea" : "#e9eefc"); rr(x, x0, y0, w, h, 20); x.fill(); cut(x, x0, y0, w, h, 20);
        if (cd.flag) drawFlag(x, cd.flag, x0 + w / 2, y0 + h / 2, 400, 270);
        else { var lines = String(cd.t).split(" "); put(x, cd.t, x0 + w / 2, y0 + h / 2 - 10, w - 50, 64, HEAD, NAVY, "center"); x.font = "italic 30px " + BODY; x.fillStyle = "#6a6350"; x.textAlign = "center"; x.fillText(cd.s || "", x0 + w / 2, y0 + h / 2 + 50, w - 50); if (cd.tag){ x.font = "bold 26px " + BODY; x.fillStyle = "#1c7a45"; x.fillText(cd.tag.toUpperCase(), x0 + w / 2, y0 + 60); } } });
      cvs.push(a[0]);
    }
    return toUrls(cvs);
  });
}

/* ---------- 10. Government sort ---------- */
function makeSort(o){
  var pl = pool(o.scope, 24, +o.set).filter(function(c){ return gv(c).tkey; }); if (!pl.length) return Promise.resolve([]);
  var types = [], seen = {}; pl.forEach(function(c){ var g = gv(c); if (!seen[g.tkey]){ seen[g.tkey] = 1; types.push(g); } });
  return Promise.all([logo(), allFlags(pl)]).then(function(r){
    var lg = r[0], fl = r[1], cvs = [];
    for (var p = 0; p * 6 < types.length; p++){
      var a = page("SORT HEADERS", "Lay these on the table. Sort the country cards under the right government type!", lg), x = a[1];
      types.slice(p * 6, p * 6 + 6).forEach(function(g, i){ var x0 = 100 + (i % 2) * 770, y0 = 370 + Math.floor(i / 2) * 570, w = 730, h = 550;
        x.fillStyle = "#fffdf3"; rr(x, x0, y0, w, h, 24); x.fill(); cut(x, x0, y0, w, h, 24);
        x.fillStyle = NAVY; rr(x, x0 + 20, y0 + 20, w - 40, 120, 14); x.fill(); put(x, g.type, x0 + w / 2, y0 + 100, w - 80, 56, HEAD, "#fff", "center");
        paragraph(x, g.def, x0 + 44, y0 + 205, w - 88, 34, INK, 44, 8); });
      cvs.push(a[0]);
    }
    for (var q = 0; q * 12 < pl.length; q++){
      var b = page("COUNTRY CARDS", "Cut out. Which type of government does each country have?", lg), y = b[1];
      pl.slice(q * 12, q * 12 + 12).forEach(function(c, i){ var k = q * 12 + i, g = gv(c), x0 = 100 + (i % 3) * 505, y0 = 365 + Math.floor(i / 3) * 430, w = 485, h = 410;
        y.fillStyle = "#fff"; rr(y, x0, y0, w, h, 20); y.fill(); cut(y, x0, y0, w, h, 20);
        drawFlag(y, fl[k], x0 + w / 2, y0 + 105, 260, 150); put(y, c.country, x0 + w / 2, y0 + 235, w - 40, 46, HEAD, NAVY, "center");
        y.font = "26px " + BODY; y.fillStyle = INK; y.textAlign = "center"; y.fillText((g.hs ? g.hs.replace(/ \(.*/, "") : "") + (g.hsName ? ": " + g.hsName : ""), x0 + w / 2, y0 + 290, w - 30); y.fillText(g.leg ? g.leg.replace(/ \(.*/, "") : "", x0 + w / 2, y0 + 335, w - 30); });
      cvs.push(b[0]);
    }
    var c2 = page("ANSWER KEY", "Check your sort!", lg), z = c2[1], yy = 400;
    types.forEach(function(g){ z.font = "bold 42px " + BODY; z.fillStyle = NAVY; z.textAlign = "left"; z.fillText(g.type, 120, yy); yy += 52; z.font = "34px " + BODY; z.fillStyle = INK;
      yy = para(z, pl.filter(function(c){ return gv(c).tkey === g.tkey; }).map(function(c){ return c.country; }).join(", "), 150, yy, 1400, 44, 6) + 26; });
    cvs.push(c2[0]);
    return toUrls(cvs);
  });
}

/* ---------- 11. Cold cases ---------- */
/* ATT: suspect attributes and the verb used when describing them in cold-case clues */
var ATT = [["hat", "wore"], ["scarf", "was wearing"], ["item", "carried"], ["hobby", "loves"], ["vehicle", "got away on"]];
/* coldCase: build case number `no` deterministically (thief, 5-city route, clues) */
function coldCase(no){
  var seed = seedOf("cold|" + no), S = suspects(), all = cities(), r = H.rng(seed), tries = 0, thief, line, clues;
  do {
    var sh = shuffle(S, seed + tries); thief = sh[0]; line = sh.slice(0, 6); line = shuffle(line, seed + 99 + tries); clues = [];
    var rest = line.filter(function(q){ return q !== thief; }), order = shuffle(ATT.slice(), seed + 7 + tries);
    for (var i = 0; i < order.length && rest.length; i++){ var a = order[i][0]; clues.push(order[i]); rest = rest.filter(function(q){ return q[a] === thief[a]; }); if (!rest.length) break; }
    tries++;
  } while (clues.length > 4 && tries < 40);
  var route = shuffle(all.filter(function(c){ return gv(c).tkey; }), seed + 3).slice(0, 5);
  var tr = null; if (typeof TREASURES !== "undefined"){ var ts = TREASURES.filter(function(t){ return t.country === route[0].country; }); tr = ts[0] || null; }
  return {thief: thief, line: line, clues: clues, route: route, treasure: tr, seed: seed};
}
function makeCold(o){
  var cs = coldCase(+o.no), route = cs.route; if (!route[0]) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(route), Promise.all(cs.line.map(function(s){ var im = (typeof SUS_IMG !== "undefined" && SUS_IMG[s.slug]) || null; return H.img(im && (im.h || im.i)); })), H.img(cs.treasure && cs.treasure.icon && (typeof TREASURE_ICONS !== "undefined") ? TREASURE_ICONS[cs.treasure.icon] : null)]).then(function(r){
    var lg = r[0], fl = r[1], ims = r[2], ti = r[3], cvs = [], tn = cs.treasure ? cs.treasure.name.replace(/^the /i, "The ") : "A priceless treasure";
    var a = page("COLD CASE #" + o.no, "Solve it on paper. No screen needed!", lg), x = a[1];
    x.textAlign = "left"; x.font = "bold 50px " + BODY; x.fillStyle = RED; x.fillText("THE CASE", 130, 440);
    var y = paragraph(x, tn + (cs.treasure ? " (" + cs.treasure.kept + ")" : "") + " has been stolen from " + route[0].name + ", " + route[0].country + "!", 130, 510, 1150, 46, INK, 60);
    if (ti) x.drawImage(ti, 1330, 400, 220, 220);
    y = paragraph(x, "The thief ran from country to country. At every stop, Buddy found a clue about the NEXT country. Circle the right answer for each clue. The last country is where the thief is hiding!", 130, Math.max(y, 640) + 20, 1440, 40, INK, 54);
    x.fillStyle = "#f2f5ff"; rr(x, 110, y + 10, 1480, 360, 18); x.fill(); x.font = "bold 46px " + BODY; x.fillStyle = NAVY; x.fillText("WITNESS REPORT: the thief...", 140, y + 75);
    x.font = "44px " + BODY; x.fillStyle = INK; cs.clues.forEach(function(c, i){ x.fillText("• " + c[1] + " " + cs.thief[c[0]] + ".", 160, y + 145 + i * 62); });
    y += 400; x.font = "bold 50px " + BODY; x.fillStyle = RED; x.fillText("THE SUSPECTS", 130, y + 50);
    cs.line.forEach(function(s, i){ var cx = 110 + (i % 3) * 495, cy = y + 90 + Math.floor(i / 3) * 400; x.lineWidth = 4; x.strokeStyle = NAVY; rr(x, cx, cy, 470, 380, 16); x.stroke();
      if (ims[i]){ var ph = 230, pw = ph * ims[i].width / ims[i].height; x.imageSmoothingEnabled = false; x.drawImage(ims[i], cx + (470 - pw) / 2, cy + 12, pw, ph); x.imageSmoothingEnabled = true; }
      put(x, s.name, cx + 235, cy + 285, 440, 38, HEAD, NAVY, "center"); x.font = "24px " + BODY; x.fillStyle = INK; x.textAlign = "center"; x.fillText(s.hat + ", " + s.scarf, cx + 235, cy + 322, 440); x.fillText(s.item + " · " + s.hobby + " · " + s.vehicle, cx + 235, cy + 352, 440); });
    cvs.push(a[0]);
    var b = page("TRAIL CLUES", "Cold Case #" + o.no + " · Circle the country each clue points to.", lg), z = b[1], yy = 390;
    for (var k = 1; k < route.length; k++){
      var rc = route[k], opts = shuffle([rc].concat(shuffle(cities().filter(function(c){ return c !== rc; }), cs.seed + k * 13).slice(0, 3)), cs.seed + k * 31);
      z.fillStyle = "#fffdf3"; rr(z, 100, yy, 1500, 400, 18); z.fill(); z.lineWidth = 4; z.strokeStyle = NAVY; z.stroke();
      z.font = "bold 44px " + BODY; z.fillStyle = RED; z.textAlign = "left"; z.fillText("Clue " + k, 130, yy + 60);
      var fa = facts(rc, true); z.font = "35px " + BODY; z.fillStyle = INK; var ty = para(z, "The capital starts with the letter " + rc.name.charAt(0) + ". " + (fa[0] || "") + " " + (fa[1] || ""), 130, yy + 115, 1440, 46, 4);
      opts.forEach(function(c, i){ z.font = "bold 40px " + BODY; z.fillStyle = NAVY; z.fillText(String.fromCharCode(65 + i) + ") " + c.country, 130 + (i % 2) * 740, yy + 300 + Math.floor(i / 2) * 60, 700); });
      yy += 430;
    }
    cvs.push(b[0]);
    var c3 = page("CASE CLOSED?", "Cold Case #" + o.no + " · Write your answers, then check the back of the page!", lg), w = c3[1];
    w.textAlign = "left"; w.font = "bold 46px " + BODY; w.fillStyle = NAVY; w.fillText("1. The thief started in: " + route[0].country, 130, 440);
    for (var j = 1; j < route.length; j++) w.fillText((j + 1) + ". Clue " + j + " answer: ____________________", 130, 440 + j * 100);
    w.fillText("The thief is: ______________________________", 130, 1010); w.fillText("The thief is hiding in: ______________________", 130, 1110);
    w.save(); w.translate(W / 2, 1750); w.rotate(Math.PI); w.fillStyle = "#6a6350"; w.font = "34px " + BODY; w.textAlign = "center"; w.fillText("ANSWERS (upside down): " + route.slice(1).map(function(c){ return c.country; }).join(" → ") + " · Thief: " + cs.thief.name, 0, 0); w.restore();
    w.font = "italic 34px " + BODY; w.fillStyle = "#8a7a50"; w.textAlign = "center"; w.fillText("Answers are printed upside down at the bottom.", W / 2, 2050);
    cvs.push(c3[0]);
    return toUrls(cvs);
  });
}

/* ---------- 12. Party kit ---------- */
function makeParty(){
  return logo().then(function(lg){
    var cvs = [], S = suspects();
    var a = mk(), x = a.getContext("2d"); H.paper(x); H.frame(x, NAVY, GOLD);
    H.ctr(x, "YOU ARE INVITED!", 380, 1300, 190, HEAD, RED); H.ctr(x, "Detective Party", 560, 1300, 150, SCRIPT, NAVY);
    if (lg) x.drawImage(lg, W / 2 - 150, 640, 300, 300);
    H.ctr(x, "A crime has happened. Can you crack the case?", 1060, 1350, 56, BODY, INK, "italic");
    ["For: ", "Date: ", "Time: ", "Place: ", "RSVP: "].forEach(function(t, i){ H.blank(x, t, 250, 1240 + i * 110, 1200, ""); });
    H.ctr(x, "Come dressed as a detective! Hats, trench coats and magnifying glasses welcome.", 1900, 1350, 44, BODY, INK); cvs.push(a);
    var b = page("WHO STOLE THE CAKE?", "A party mystery for the whole room. Read the clues out loud!", lg), y = b[1], pick = shuffle(S, 777).slice(0, 4), thief = pick[0];
    var attr = ATT[Math.floor(H.rng(5)() * 5)]; var uniq = ATT.filter(function(q){ return pick.slice(1).every(function(s){ return s[q[0]] !== thief[q[0]]; }); })[0] || ATT[0];
    paragraph(y, "The birthday cake has vanished from the kitchen! Someone left in a hurry. Four party guests were seen near the kitchen. Use the clues to find the cake thief.", 130, 440, 1440, 40, INK, 54);
    shuffle(pick, 31).forEach(function(s, i){ var cy = 640 + i * 230; y.lineWidth = 4; y.strokeStyle = NAVY; rr(y, 110, cy, 1480, 210, 16); y.stroke(); put(y, s.name, 140, cy + 70, 800, 54, HEAD, NAVY); y.font = "34px " + BODY; y.fillStyle = INK; y.textAlign = "left"; y.fillText(s.hat + " · " + s.scarf + " · " + s.item, 140, cy + 125, 1100); y.fillText("Loves " + s.hobby + " · " + s.vehicle, 140, cy + 170, 1100);
      y.strokeStyle = RED; rr(y, 1330, cy + 70, 60, 60, 10); y.stroke(); y.font = "28px " + BODY; y.fillStyle = RED; y.fillText("Not me!", 1400, cy + 110); });
    paragraph(y, "CLUE: There are crumbs on the floor, and the thief " + uniq[1] + " " + thief[uniq[0]] + ". Cross out every guest who does not match!", 130, 1620, 1440, 42, INK, 56, 4, "bold");
    y.save(); y.translate(W / 2, 2000); y.rotate(Math.PI); y.font = "34px " + BODY; y.fillStyle = "#6a6350"; y.textAlign = "center"; y.fillText("Answer: " + thief.name, 0, 0); y.restore(); cvs.push(b[0]);
    var c = page("DETECTIVE ID BADGES", "Cut out, write a name, and pin or tape one on every guest.", lg), z = c[1];
    for (var i = 0; i < 8; i++){ var x0 = 110 + (i % 2) * 760, y0 = 380 + Math.floor(i / 2) * 440, w = 720, h = 410; z.fillStyle = "#fff"; rr(z, x0, y0, w, h, 24); z.fill(); cut(z, x0, y0, w, h, 24);
      z.fillStyle = NAVY; rr(z, x0 + 14, y0 + 14, w - 28, 90, 14); z.fill(); put(z, "JUNIOR DETECTIVE", x0 + w / 2, y0 + 82, w - 80, 56, HEAD, "#fff", "center"); if (lg) z.drawImage(lg, x0 + 24, y0 + 130, 190, 190);
      z.font = "30px " + BODY; z.fillStyle = INK; z.textAlign = "left"; z.fillText("Name:", x0 + 240, y0 + 200); z.fillStyle = NAVY; z.fillRect(x0 + 240, y0 + 280, w - 280, 4); z.font = "italic 26px " + BODY; z.fillStyle = "#6a6350"; z.fillText("Global Gumshoes Agency", x0 + 240, y0 + 340); }
    cvs.push(c[0]);
    var d = mk(), q = d.getContext("2d"); H.paper(q); H.frame(q, NAVY, GOLD);
    H.ctr(q, "OFFICIAL GUMSHOE GRADUATE", 460, 1400, 140, HEAD, NAVY); H.ctr(q, "This certifies that", 650, 1300, 56, BODY, INK, "italic");
    q.fillStyle = NAVY; q.fillRect(330, 900, 1040, 5); H.ctr(q, "solved the case at the Detective Party and is now an official junior gumshoe!", 1060, 1350, 54, BODY, INK); H.seal(q, W / 2, 1450, 130);
    H.ctr(q, "Chief Pennywhistle", 1830, 1000, 80, SCRIPT, NAVY); cvs.push(d);
    return toUrls(cvs);
  }).then(function(u){ return makeBadges().then(function(bu){ return u.concat(bu.slice(0, 1)); }); });
}

/* ---------- 13. Road trip pack ---------- */
/* ISPY: road-trip 'I spy' items */
var ISPY = ["Red car", "Truck", "Bridge", "Cow", "Horse", "Tunnel", "Bus", "Motorcycle", "Water tower", "Windmill", "Train", "Airplane", "School bus", "Police car", "Mountain", "River", "Church", "Flag", "Barn", "Lake", "Fire truck", "Bicycle", "Cloud shaped like something", "Stop sign", "Gas station", "Yellow car", "Tractor", "Road work sign", "Dog in a car", "Rainbow"];
function makeTrip(o){
  var days = +o.days, pl = pool(o.scope, days, +o.set); if (!pl.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(pl)]).then(function(r){
    var lg = r[0], fl = r[1], cvs = [], key = [];
    var a = page("ROAD TRIP I-SPY", "Tick each one when you spot it. First to 10 wins!", lg), x = a[1];
    ISPY.forEach(function(t, i){ var cx = 130 + (i % 2) * 760, cy = 400 + Math.floor(i / 2) * 110; x.lineWidth = 4; x.strokeStyle = NAVY; x.strokeRect(cx, cy - 40, 50, 50); x.font = "42px " + BODY; x.fillStyle = INK; x.textAlign = "left"; x.fillText(t, cx + 80, cy); }); cvs.push(a[0]);
    var b = page("ALPHABET GAME", "Find a word on a sign, truck or license plate for each letter, A to Z.", lg), y = b[1];
    for (var i = 0; i < 26; i++){ var cx = 130 + (i % 2) * 760, cy = 430 + Math.floor(i / 2) * 120; y.font = "bold 56px " + HEAD; y.fillStyle = RED; y.textAlign = "left"; y.fillText(String.fromCharCode(65 + i), cx, cy); y.fillStyle = NAVY; y.fillRect(cx + 70, cy + 6, 620, 3); }
    cvs.push(b[0]);
    pl.forEach(function(c, d){
      var g = gv(c), s = page("COUNTRY OF THE DAY #" + (d + 1), scopeLabel(o.scope) + " · Read, learn, then take the quiz!", lg), z = s[1];
      drawFlag(z, fl[d], 450, 560, 560, 340); put(z, c.country, 1130, 480, 520, 84, HEAD, NAVY, "center"); z.font = "italic 38px " + BODY; z.fillStyle = "#6a6350"; z.textAlign = "center"; z.fillText("(" + (c.countryPron || "") + ")", 1130, 540);
      z.font = "bold 36px " + BODY; z.fillStyle = INK; z.fillText("Capital: " + c.name, 1130, 610); z.fillText(popTxt(c.pop), 1130, 660);
      z.textAlign = "left"; var yy = 800; z.font = "bold 42px " + BODY; z.fillStyle = RED; z.fillText("DID YOU KNOW?", 130, yy); yy += 60;
      facts(c, false).slice(0, 4).forEach(function(f){ yy = paragraph(z, "• " + f, 130, yy, 1440, 36, INK, 46, 3) + 10; });
      var bf = buddyFact(c, false); if (bf){ z.fillStyle = "#e9eefc"; rr(z, 110, yy + 10, 1480, 170, 16); z.fill(); paragraph(z, "Buddy says: " + bf, 140, yy + 70, 1420, 34, INK, 44, 3); yy += 210; }
      var others = shuffle(cities().filter(function(q){ return q !== c; }), seedOf("t|" + c.country)), caps = shuffle([c].concat(others.slice(0, 2)), seedOf("tc|" + c.country)), tys = [], tk = {}; tys.push(g.type); tk[g.type] = 1;
      shuffle(Object.keys((window.GG_GOVT || {}).types || {}), seedOf("tt|" + c.country)).forEach(function(k){ var n = GG_GOVT.types[k].n; if (tys.length < 3 && !tk[n]){ tys.push(n); tk[n] = 1; } }); tys = shuffle(tys, seedOf("ty|" + c.country));
      z.font = "bold 42px " + BODY; z.fillStyle = RED; z.fillText("QUIZ", 130, yy + 40); yy += 100;
      z.font = "38px " + BODY; z.fillStyle = INK; z.fillText("1) What is the capital?   " + caps.map(function(q, i){ return String.fromCharCode(65 + i) + ") " + q.name; }).join("    "), 130, yy, 1440); yy += 80;
      z.fillText("2) What kind of government?   " + tys.map(function(q, i){ return String.fromCharCode(65 + i) + ") " + q; }).join("   "), 130, yy, 1440); yy += 80;
      z.fillText("3) Draw this country's flag on the back!", 130, yy);
      key.push((d + 1) + ". " + c.country + ": 1) " + String.fromCharCode(65 + caps.indexOf(c)) + " (" + c.name + ")  2) " + String.fromCharCode(65 + tys.indexOf(g.type)) + " (" + g.type + ")");
      cvs.push(s[0]);
    });
    var k2 = page("ROAD TRIP ANSWERS", "No peeking until the quiz is done!", lg), w = k2[1]; w.font = "34px " + BODY; w.fillStyle = INK; w.textAlign = "left"; key.forEach(function(t, i){ w.fillText(t, 130, 430 + i * 70, 1440); }); cvs.push(k2[0]);
    return toUrls(cvs);
  });
}

/* NOTE: below this line each printable is registered with ggTrophy.addPrintable */
/* ---------- registration ---------- */
var who = [["all", "All 40 suspects"]].concat(suspects().map(function(s){ return [s.slug, s.name]; }));
var P = T.addPrintable;
P({key: "rankcert", cat: "rewards", icon: "📜", title: "Rank certificates", desc: "A fancy certificate for any rank, signed by Chief Pennywhistle. Print the next one to hand out when you get promoted!", opts: [{id: "rank", label: "Which rank?", def: "mine", choices: [["mine", "My rank now"], ["all", "All 5 ranks"], ["0", "Rookie"], ["1", "Detective"], ["2", "Senior Detective"], ["3", "Chief"], ["4", "Master Gumshoe"]]}], make: makeCerts, file: "gumshoe-rank-certificates"});
P({key: "badges", cat: "rewards", icon: "🏅", title: "Badge stickers", desc: "Round badges for every rank, point badge and continent level. Print on sticker paper, or cut out and tape.", make: makeBadges, file: "gumshoe-badge-stickers"});
P({key: "visas", cat: "rewards", icon: "🛂", title: "Passport visa pages", desc: "Four countries to a page with the flag, capital, government, leader, Buddy's fact and a spot for a stamp. Cut and staple into a passport book.", opts: [{id: "scope", label: "Which countries?", def: "visited", choices: SCOPE}], make: makeVisas, file: "gumshoe-visa-pages"});
P({key: "wall", cat: "rewards", icon: "🖼️", title: "Wall of Fame poster", desc: "Your name, rank, points, passport stamps, badges and the treasures you brought home, on one poster for the wall.", make: makeWall, file: "gumshoe-wall-of-fame"});
P({key: "wanted", cat: "rewards", icon: "🕵️", title: "Wanted posters", desc: "Old-west style posters with the real suspect art. One per page, or four small ones to a page.", opts: [{id: "who", label: "Which suspect?", choices: who}, {id: "layout", label: "Size", choices: [["1", "One per page"], ["4", "Four per page"]]}], make: makeWanted, file: "gumshoe-wanted-posters"});
P({key: "coloring", cat: "games", icon: "🎨", title: "Flag coloring pages", desc: "Outlines of real flags to color in, six to a page, with the country name.", opts: [{id: "scope", label: "Which flags?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeColoring, file: "gumshoe-flag-coloring"});
P({key: "mystery", cat: "games", icon: "❓", title: "Mystery country cards", desc: "18 cards with clues but no name. Guess the country! Answer page included.", opts: [{id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeMystery, file: "gumshoe-mystery-cards"});
P({key: "bingo", cat: "games", icon: "🎱", title: "Country bingo", desc: "Flag bingo cards plus a caller sheet with clues for Buddy (or a grown-up) to read.", opts: [{id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "cards", label: "How many cards?", def: "4", choices: [["2", "2 cards"], ["4", "4 cards"], ["6", "6 cards"]]}, {id: "set", label: "Mix", choices: SETS}], make: makeBingo, file: "gumshoe-country-bingo"});
P({key: "match", cat: "games", icon: "🃏", title: "Match-up cards", desc: "A 24-card memory game. Find the pairs!", opts: [{id: "kind", label: "What matches?", choices: [["flag", "Flag and country"], ["cap", "Country and capital"], ["land", "Country and landmark"]]}, {id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeMatch, file: "gumshoe-match-cards"});
P({key: "sort", cat: "games", icon: "🏛️", title: "Government sort", desc: "Sort country cards under the right type of government. Uses the Govt Card info. Answer key included.", opts: [{id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeSort, file: "gumshoe-government-sort"});
P({key: "cold", cat: "events", icon: "🗂️", title: "Cold case files", desc: "A whole case on paper: briefing, suspects, trail clues and an upside-down answer. Each number is a different case.", opts: [{id: "no", label: "Case number", choices: [["1", "Cold Case 1"], ["2", "Cold Case 2"], ["3", "Cold Case 3"], ["4", "Cold Case 4"], ["5", "Cold Case 5"], ["6", "Cold Case 6"]]}], make: makeCold, file: "gumshoe-cold-case"});
P({key: "party", cat: "events", icon: "🎉", title: "Detective party kit", desc: "Invitation, a \"Who stole the cake?\" mystery, ID badges for guests, a graduation certificate and badge stickers.", make: makeParty, file: "gumshoe-party-kit"});
P({key: "trip", cat: "events", icon: "🚗", title: "Road trip pack", desc: "I-Spy, an alphabet game, and a Country of the Day page with facts and a quiz for each day of the trip.", opts: [{id: "days", label: "How many days?", def: "5", choices: [["3", "3 days"], ["5", "5 days"], ["7", "7 days"], ["10", "10 days"]]}, {id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeTrip, file: "gumshoe-road-trip"});

/* ---------- 14. Flight Simulator pack (v1.229) ---------- */
function makeFlight(o){
  var pl = pool(o.scope, 12, +o.set).filter(function(c){ return window.ggSimAirport && ggSimAirport(c.name); });
  if (!pl.length) return Promise.resolve([]);
  return Promise.all([logo(), allFlags(pl)]).then(function(r){
    var lg = r[0], fl = r[1], cvs = [], i, k;
    var lp = page("PILOT'S FLIGHT LOG", "Write down every city you fly over in Flight Simulator.", lg), y = lp[1];
    var cols = [["Date", 110, 220], ["City", 330, 380], ["Airport code", 710, 270], ["What I saw from the air", 980, 610]];
    y.fillStyle = NAVY; rr(y, 110, 400, 1480, 80, 12); y.fill();
    cols.forEach(function(c){ put(y, c[0], c[1] + 14, 453, c[2] - 20, 36, HEAD, "#fff"); });
    for (i = 0; i < 15; i++){ var ry = 480 + i * 100; y.strokeStyle = "#8a7a50"; y.lineWidth = 3; y.strokeRect(110, ry, 1480, 100); cols.forEach(function(c){ y.beginPath(); y.moveTo(c[1], ry); y.lineTo(c[1], ry + 100); y.stroke(); }); }
    paragraph(y, "Tip: type the 4-letter airport code in the sim, under Free Flight > Departure.", 130, 2060, 1440, 34, "#6a6350", 44);
    cvs.push(lp[0]);
    for (var pg = 0; pg < pl.length; pg += 6){
      var cp = page("PRE-FLIGHT CARDS", "Cut out a card, then fly to it in Flight Simulator.", lg), z = cp[1];
      for (i = 0; i < 6 && pg + i < pl.length; i++){
        k = pg + i; var c = pl[k], a = ggSimAirport(c.name), x0 = 110 + (i % 2) * 760, y0 = 385 + Math.floor(i / 2) * 560, w = 720, h = 525;
        z.fillStyle = "#fff"; rr(z, x0, y0, w, h, 24); z.fill(); cut(z, x0, y0, w, h, 24);
        drawFlag(z, fl[k], x0 + 120, y0 + 85, 160, 100);
        put(z, c.name, x0 + 220, y0 + 80, w - 250, 54, HEAD, NAVY); put(z, c.country, x0 + 220, y0 + 125, w - 250, 32, BODY, INK);
        z.fillStyle = NAVY; rr(z, x0 + 30, y0 + 170, w - 60, 120, 16); z.fill();
        put(z, a.i, x0 + w / 2, y0 + 262, w - 100, 96, HEAD, "#ffd23a", "center");
        var ny = paragraph(z, a.n + (a.a ? " (" + a.a + ")" : ""), x0 + 36, y0 + 335, w - 72, 32, INK, 40, 2, "bold");
        var ci = CITIES.indexOf(c), spp = window.ggSimSpots ? ggSimSpots(ci) : [], pk = window.ggSimPick ? ggSimPick(ci) : -1, sp1 = spp[pk] || null;
        var pls = sp1 ? sp1.name : "the city", fy = Math.max(y0 + 392, ny + 14);
        var fy2 = paragraph(z, "Fly over: " + pls, x0 + 36, fy, w - 72, 30, INK, 36, 2);
        if (sp1){ z.font = "26px " + BODY; z.fillStyle = "#6a6350"; z.textAlign = "left"; z.fillText("about " + sp1.text, x0 + 36, fy2 - 4); }
        ["Took off", "Flew over it", "Landed"].forEach(function(t, j){ var bx = x0 + 36 + j * 225; z.lineWidth = 4; z.strokeStyle = NAVY; z.strokeRect(bx, y0 + 474, 36, 36); z.font = "28px " + BODY; z.fillStyle = INK; z.textAlign = "left"; z.fillText(t, bx + 46, y0 + 503); });
      }
      cvs.push(cp[0]);
    }
    return toUrls(cvs);
  });
}
P({key: "flight", cat: "tools", icon: "✈️", title: "Flight Simulator pack", desc: "A pilot's flight log plus cut-out pre-flight cards with each city's nearest airport code, ready to type into Microsoft Flight Simulator.", opts: [{id: "scope", label: "Which countries?", def: "world", choices: SCOPE}, {id: "set", label: "Mix", choices: SETS}], make: makeFlight, file: "gumshoe-flight-sim-pack"});
window.ggPrint21 = {pool: pool, coldCase: coldCase, makers: {certs: makeCerts, badges: makeBadges, visas: makeVisas, wall: makeWall, wanted: makeWanted, coloring: makeColoring, mystery: makeMystery, bingo: makeBingo, match: makeMatch, sort: makeSort, cold: makeCold, party: makeParty, trip: makeTrip, flight: makeFlight}};
})();
