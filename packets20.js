/* ============================================================
 * @file     packets20.js
 * @added    v1.209  (comments added 2026-12-21, no code changes)
 * @purpose  Extra worksheet pages for the printable packet: Secret Code Lab (Caesar shift + A1Z26), Math Cipher, Crossword, Compass & directions, Passport stamps, Mini-missions, Chief's briefing, Team scoreboard, Job badges, Mugshot Wall of Fame, and the Parents' answer key.
 * @depends  window.ggTrophy (trophy20.js) with addPage and H (canvas helpers); random numbers from h.rng seeded per case
 * @hooks    registers pages through ggTrophy.addPage
 * @exposes  nothing (adds pages only)
 * @gotcha   Stops silently if trophy20.js did not load (the first line returns).
 * @gotcha   Pages are seeded by case + detective number, so each team member gets different puzzles but reprinting gives the same ones.
 * @gotcha   Each puzzle pushes its solution into h.ANS via note(), which the answer-key page prints.
 * ============================================================ */
/* packets20.js (v1.209): extra worksheet pages (secret code, math cipher, crossword, compass, passport stamps, mini-missions, briefing, scoreboard, badges, mugshot wall, answer key) added to the Trophy Room pack */
(function(){
  var T = window.ggTrophy; if (!T || !T.addPage || !T.H) return;
  var h = T.H, W = h.W, HH = h.H, HEAD = h.HEAD, BODY = h.BODY, SCRIPT = h.SCRIPT, rr = h.rr, fit = h.fit, wrap = h.wrap, blank = h.blank;
  /* AL: the alphabet used by the ciphers */
  var AL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  /* R: seeded random generator for this case and detective */
  function R(off){ return h.rng(h.caseSeed() + off + h.det() * 7919); }
  function pick(r, a){ return a[Math.floor(r() * a.length)]; }
  /* note: record a puzzle's answer for the parents' answer key */
  function note(title, lines){ h.ANS.push({det: h.det(), title: title, lines: lines}); }
  function lg(){ return h.logoImg(); }
  function page(title, sub){ return lg().then(function(l){ return h.sheet(title, sub, l); }); }
  function box(x, x0, y, w, hh, fill, stroke, lw){ x.fillStyle = fill; rr(x, x0, y, w, hh, 18); x.fill(); x.lineWidth = lw || 5; x.strokeStyle = stroke; rr(x, x0, y, w, hh, 18); x.stroke(); }
  function txt(x, t, cx, y, size, font, col, al){ x.font = size + "px " + font; x.fillStyle = col || "#1f2f66"; x.textAlign = al || "center"; x.fillText(t, cx, y); }
  /* letter boxes for a message, wrapped by word. Returns y after. mode: "caesar" | "num" */
  /* codeRows: draw a message as boxes (letters or numbers), wrapped by word; returns the y after it */
  function codeRows(x, msg, enc, y0, bw, gap, rowGap){
    var words = msg.split(" "), perRow = Math.floor(1460 / (bw + 6)), x0 = 120, cx = x0, y = y0;
    words.forEach(function(w){
      if (cx > x0 && cx + w.length * (bw + 6) > 1580){ cx = x0; y += rowGap; }
      for (var i = 0; i < w.length; i++){
        var c = w[i];
        txt(x, enc(c), cx + bw / 2, y + 44, Math.round(bw * .6), "800 " + BODY, "#c23a3a");
        x.strokeStyle = "#1f2f66"; x.lineWidth = 4; x.strokeRect(cx, y + 62, bw, bw + 6);
        cx += bw + 6;
      }
      cx += gap;
    });
    return y + rowGap;
  }

  /* ---------- Secret Code Lab (Caesar shift + A1Z26) ---------- */
  var MSG1 = ["KANGAROOS HOP IN AUSTRALIA", "THE NILE IS VERY LONG", "PENGUINS LIVE IN ANTARCTICA", "TOKYO IS IN JAPAN", "BRAZIL HAS THE AMAZON", "PARIS HAS THE EIFFEL TOWER", "EGYPT HAS THE PYRAMIDS", "CANADA LOVES MAPLE SYRUP", "PANDAS EAT BAMBOO", "ICELAND HAS GEYSERS", "THE SAHARA IS A DESERT", "KENYA HAS LIONS"];
  var MSG2 = ["GOOD DETECTIVES NEVER GIVE UP", "BUDDY SNIFFS OUT CLUES", "THE CHIEF BELIEVES IN YOU", "KEEP YOUR EYES OPEN", "TEAMWORK SOLVES CASES"];
  /* cipherSheet: Secret Code Lab page */
  function cipherSheet(){
    return page("SECRET CODE LAB", "The Chief sent two secret messages. Crack them!").then(function(a){
      var x = a[1], r = R(11), sh = 2 + Math.floor(r() * 4), m1 = pick(r, MSG1), m2 = pick(r, MSG2);
      var enc1 = function(c){ return AL[(AL.indexOf(c) + sh) % 26]; };
      box(x, 100, 470, 1500, 120, "#eaf0ff", "#1f2f66"); txt(x, "CODE 1: LETTER SHIFT", 850, 540, 56, HEAD, "#1f2f66");
      x.font = "34px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; wrap(x, "Every letter was moved " + sh + " place" + (sh > 1 ? "s" : "") + " FORWARD in the alphabet (A becomes " + AL[sh] + "). Move each letter BACK " + sh + " to read the message.", 110, 635, 1480, 46);
      // key strips
      for (var i = 0; i < 26; i++){ var cx = 190 + i * 52; x.strokeStyle = "#1f2f66"; x.lineWidth = 3; x.strokeRect(cx, 720, 52, 56); x.strokeRect(cx, 776, 52, 56); txt(x, AL[i], cx + 26, 762, 36, "800 " + BODY, "#1f2f66"); txt(x, AL[(i + sh) % 26], cx + 26, 818, 36, "800 " + BODY, "#c23a3a"); }
      txt(x, "real", 140, 762, 28, BODY, "#555"); txt(x, "coded", 140, 818, 28, BODY, "#c23a3a");
      codeRows(x, m1, enc1, 850, 80, 30, 190);
      var yb = 1250; box(x, 100, yb, 1500, 120, "#fdeceb", "#c23a3a"); txt(x, "CODE 2: NUMBER CODE", 850, yb + 70, 56, HEAD, "#c23a3a");
      x.font = "34px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; wrap(x, "A = 1, B = 2, C = 3 … Z = 26. Turn each number into its letter.", 110, yb + 165, 1480, 46);
      for (var k = 0; k < 26; k++){ var kx = 120 + k * 56; txt(x, AL[k], kx + 28, yb + 225, 28, "800 " + BODY, "#1f2f66"); txt(x, String(k + 1), kx + 28, yb + 258, 26, BODY, "#c23a3a"); }
      codeRows(x, m2, function(c){ return String(AL.indexOf(c) + 1); }, yb + 280, 74, 28, 175);
      note("Secret Code Lab", ["Code 1 (shift " + sh + "): " + m1, "Code 2: " + m2]);
      return a[0];
    });
  }

  /* ---------- Math Cipher ---------- */
  var MSG3 = ["FOLLOW THE CLUES", "TRUST YOUR NOSE", "CATCH THE THIEF", "WORK AS A TEAM", "NEVER GIVE UP", "SOLVE THE CASE"];
  function eq(r, n){
    var o = Math.floor(r() * 4), a, b;
    if (o === 0){ a = 1 + Math.floor(r() * (n - 1)); return a + " + " + (n - a); }
    if (o === 1){ a = n + 1 + Math.floor(r() * 20); return a + " − " + (a - n); }
    if (o === 2){ var f = []; for (var d = 2; d <= 9; d++) if (n % d === 0) f.push(d); if (f.length){ a = f[Math.floor(r() * f.length)]; return a + " × " + (n / a); } return (n + 3) + " − 3"; }
    var m = 2 + Math.floor(r() * 6); return (n * m) + " ÷ " + m;
  }
  /* mcipherSheet: Math Cipher page (solve sums to find letters) */
  function mcipherSheet(){
    return page("MATH CIPHER", "Solve each problem. The answer is a letter number!").then(function(a){
      var x = a[1], r = R(23), m = pick(r, MSG3), words = m.split(" ");
      box(x, 100, 470, 1500, 100, "#fff6d0", "#d9a21b");
      for (var k = 0; k < 26; k++){ var kx = 108 + k * 57.5; txt(x, AL[k], kx + 28, 515, 30, "800 " + BODY, "#1f2f66"); txt(x, String(k + 1), kx + 28, 553, 26, BODY, "#c23a3a"); }
      var y = 610, rowH = Math.min(310, Math.floor((2040 - y) / words.length));
      var ans = [];
      words.forEach(function(w, wi){
        var cw = Math.min(190, Math.floor(1460 / w.length)), x0 = 120 + Math.floor((1460 - cw * w.length) / 2);
        for (var i = 0; i < w.length; i++){
          var n = AL.indexOf(w[i]) + 1, cx = x0 + i * cw;
          x.strokeStyle = "#1f2f66"; x.lineWidth = 4; rr(x, cx + 6, y, cw - 12, rowH - 40, 14); x.stroke();
          txt(x, eq(r, n), cx + cw / 2, y + 62, Math.min(66, Math.round(cw * .36)), "800 " + BODY, "#c23a3a");
          x.fillStyle = "#c8cfe6"; x.fillRect(cx + 26, y + 92, cw - 52, 3);
          x.strokeStyle = "#1f2f66"; x.strokeRect(cx + cw / 2 - 40, y + 112, 80, 80);
        }
        y += rowH;
      });
      txt(x, "Write the letter in the box under each problem.", W / 2, 2085, 34, "italic " + BODY, "#555");
      note("Math Cipher", [m]);
      return a[0];
    });
  }

  /* ---------- Crossword ---------- */
  var CW = [["PARIS", "Capital of France"], ["ROME", "Capital of Italy"], ["CAIRO", "Capital of Egypt"], ["TOKYO", "Capital of Japan"], ["LIMA", "Capital of Peru"], ["OSLO", "Capital of Norway"], ["BERLIN", "Capital of Germany"], ["MADRID", "Capital of Spain"], ["LONDON", "Capital of England"], ["DELHI", "Capital of India"], ["NAIROBI", "Capital of Kenya"], ["ATHENS", "Capital of Greece"], ["OTTAWA", "Capital of Canada"],
    ["PANDA", "Black and white bear that eats bamboo"], ["KOALA", "Sleepy tree hugger from Australia"], ["CAMEL", "Desert animal with humps"], ["PENGUIN", "Bird that swims but cannot fly"], ["GIRAFFE", "Tallest animal"], ["ZEBRA", "Striped animal that looks like a horse"], ["TIGER", "Big striped cat"], ["LLAMA", "Fuzzy animal of the Andes"], ["KIWI", "Flightless bird of New Zealand"], ["ELEPHANT", "Biggest land animal"],
    ["ASIA", "Largest continent"], ["AFRICA", "Continent with the Sahara"], ["EUROPE", "Continent with France and Spain"], ["NILE", "Longest river in Africa"], ["AMAZON", "Giant South American rainforest"], ["SAHARA", "Biggest hot desert"], ["EVEREST", "Tallest mountain on Earth"], ["PACIFIC", "Biggest ocean"], ["ARCTIC", "Frozen ocean at the top of the world"], ["ISLAND", "Land surrounded by water"], ["VOLCANO", "Mountain that erupts"], ["EQUATOR", "Imaginary line around the middle of Earth"], ["GLOBE", "Round model of Earth"], ["FLAG", "Cloth that stands for a country"],
    ["COMPASS", "Tool that shows north"], ["MAP", "Drawing of places"], ["PASSPORT", "Travel book that gets stamps"], ["AIRPORT", "Where planes take off"], ["DETECTIVE", "Someone who solves mysteries"], ["CLUE", "A hint that helps solve a case"], ["THIEF", "Person who steals"], ["WARRANT", "Permission to arrest someone"], ["BUDDY", "Your dog partner"], ["CHIEF", "Boss at the Crime Center"], ["SUSPECT", "Person who might have done it"], ["WITNESS", "Person who saw what happened"], ["NORTH", "Direction at the top of most maps"], ["SOUTH", "Opposite of north"], ["EAST", "Where the sun rises"], ["WEST", "Where the sun sets"]];
  /* buildCross: place the crossword words on a grid */
  function buildCross(r){
    var pool = CW.slice(), n = pool.length, i, j, t;
    for (i = n - 1; i > 0; i--){ j = Math.floor(r() * (i + 1)); t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    var words = pool.slice(0, 22).sort(function(a, b){ return b[0].length - a[0].length; });
    var G = {}, placed = [], S = 21;
    function get(x, y){ return G[x + "," + y]; }
    function can(w, x, y, dx, dy){
      var cross = 0, k;
      if (get(x - dx, y - dy)) return -1; if (get(x + dx * w.length, y + dy * w.length)) return -1;
      for (k = 0; k < w.length; k++){
        var cx = x + dx * k, cy = y + dy * k, c = get(cx, cy);
        if (c){ if (c !== w[k]) return -1; cross++; }
        else { if (get(cx + dy, cy + dx) || get(cx - dy, cy - dx)) return -1; }
      }
      return cross;
    }
    function put(e, x, y, dx, dy){ for (var k = 0; k < e[0].length; k++) G[(x + dx * k) + "," + (y + dy * k)] = e[0][k]; placed.push({w: e[0], c: e[1], x: x, y: y, dx: dx, dy: dy}); }
    put(words[0], 5, 10, 1, 0);
    for (i = 1; i < words.length && placed.length < 13; i++){
      var e = words[i], best = null, bs = 0;
      for (var p = 0; p < placed.length; p++){
        var pw = placed[p]; if (pw.dx === 1) var ndx = 0, ndy = 1; else ndx = 1, ndy = 0;
        for (var a = 0; a < pw.w.length; a++) for (var b = 0; b < e[0].length; b++) if (pw.w[a] === e[0][b]){
          var px = pw.x + pw.dx * a, py = pw.y + pw.dy * a, sx = px - ndx * b, sy = py - ndy * b, c = can(e[0], sx, sy, ndx, ndy);
          if (c >= 1 && c > bs && sx >= 0 && sy >= 0 && sx + ndx * e[0].length <= S && sy + ndy * e[0].length <= S){ bs = c; best = [sx, sy, ndx, ndy]; }
        }
      }
      if (best) put(e, best[0], best[1], best[2], best[3]);
    }
    var minx = 99, miny = 99, maxx = 0, maxy = 0;
    placed.forEach(function(p){ minx = Math.min(minx, p.x); miny = Math.min(miny, p.y); maxx = Math.max(maxx, p.x + p.dx * (p.w.length - 1)); maxy = Math.max(maxy, p.y + p.dy * (p.w.length - 1)); });
    return {placed: placed, G: G, minx: minx, miny: miny, cols: maxx - minx + 1, rows: maxy - miny + 1};
  }
  /* crossSheet: Crossword page */
  function crossSheet(){
    return page("CROSSWORD", "Fill in the grid. Read the clues carefully!").then(function(a){
      var x = a[1], best = null, r = R(37);
      for (var t = 0; t < 40; t++){ var c = buildCross(r); var sc = c.placed.length * 10 - (c.cols * c.rows) / 8; if (!best || sc > best.sc){ best = c; best.sc = sc; } if (c.placed.length >= 11 && c.cols <= 15 && c.rows <= 15) { best = c; best.sc = 999; break; } }
      var c = best, cs = Math.min(96, Math.floor(1500 / c.cols), Math.floor(900 / c.rows)), gw = cs * c.cols, gh = cs * c.rows, gx = Math.round((W - gw) / 2), gy = 450;
      var num = {}, n = 0, starts = [];
      c.placed.slice().sort(function(p, q){ return (p.y - q.y) || (p.x - q.x); }).forEach(function(p){ var k = p.x + "," + p.y; if (!num[k]) num[k] = ++n; p.n = num[k]; });
      for (var key in c.G){ var xy = key.split(","), cx = gx + (+xy[0] - c.minx) * cs, cy = gy + (+xy[1] - c.miny) * cs; x.fillStyle = "#fff"; x.fillRect(cx, cy, cs, cs); x.strokeStyle = "#1f2f66"; x.lineWidth = 3; x.strokeRect(cx, cy, cs, cs); }
      c.placed.forEach(function(p){ var cx = gx + (p.x - c.minx) * cs, cy = gy + (p.y - c.miny) * cs; txt(x, String(p.n), cx + 5, cy + 22, 22, "800 " + BODY, "#c23a3a", "left"); });
      var ac = c.placed.filter(function(p){ return p.dx === 1; }).sort(function(p, q){ return p.n - q.n; }), dn = c.placed.filter(function(p){ return p.dy === 1; }).sort(function(p, q){ return p.n - q.n; });
      var y0 = Math.max(gy + gh + 50, 1400);
      function col(title, list, x0, color){
        txt(x, title, x0, y0, 44, HEAD, color, "left"); var y = y0 + 44; x.textAlign = "left";
        list.forEach(function(p){ x.font = "800 29px " + BODY; x.fillStyle = color; x.fillText(p.n + ".", x0, y + 28); x.font = "29px " + BODY; x.fillStyle = "#3a2f1a"; var lines = 0, ws = (p.c + " (" + p.w.length + ")").split(" "), ln = ""; ws.forEach(function(w2){ var tt = ln ? ln + " " + w2 : w2; if (x.measureText(tt).width > 660 && ln){ x.fillText(ln, x0 + 48, y + 28 + lines * 34); lines++; ln = w2; } else ln = tt; }); x.fillText(ln, x0 + 48, y + 28 + lines * 34); y += 38 + lines * 34; });
      }
      col("ACROSS →", ac, 110, "#1f2f66"); col("DOWN ↓", dn, 880, "#c23a3a");
      note("Crossword", ["ACROSS: " + ac.map(function(p){ return p.n + " " + p.w; }).join(", "), "DOWN: " + dn.map(function(p){ return p.n + " " + p.w; }).join(", ")]);
      return a[0];
    });
  }

  /* ---------- Compass & directions ---------- */
  var CITY = [["Paris", 48.9, 2.3], ["Cairo", 30.0, 31.2], ["Tokyo", 35.7, 139.7], ["Lima", -12.0, -77.0], ["Sydney", -33.9, 151.2], ["Cape Town", -33.9, 18.4], ["Moscow", 55.8, 37.6], ["Rio de Janeiro", -22.9, -43.2], ["Mexico City", 19.4, -99.1], ["New Delhi", 28.6, 77.2], ["Nairobi", -1.3, 36.8], ["Oslo", 59.9, 10.7], ["Buenos Aires", -34.6, -58.4], ["Beijing", 39.9, 116.4], ["Toronto", 43.7, -79.4], ["Madrid", 40.4, -3.7], ["Bangkok", 13.8, 100.5], ["Reykjavik", 64.1, -21.9], ["Lagos", 6.5, 3.4], ["Los Angeles", 34.1, -118.2]];
  /* dirsSheet: Compass & directions page */
  function dirsSheet(){
    return page("COMPASS & DIRECTIONS", "Use your World Map! Which way is it?").then(function(a){
      var x = a[1], r = R(41), cx = 1330, cy = 640, rad = 150;
      x.lineWidth = 6; x.strokeStyle = "#1f2f66"; x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.stroke(); x.fillStyle = "#fff6d0"; x.fill();
      [[0, -1, "N", "#c23a3a"], [1, 0, "E", "#1f2f66"], [0, 1, "S", "#1f2f66"], [-1, 0, "W", "#1f2f66"]].forEach(function(d){ x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + d[0] * (rad - 20), cy + d[1] * (rad - 20)); x.lineWidth = 12; x.strokeStyle = d[3]; x.stroke(); txt(x, d[2], cx + d[0] * (rad + 42), cy + d[1] * (rad + 42) + 18, 52, HEAD, d[3]); });
      x.font = "34px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; wrap(x, "North is UP on most maps. East is RIGHT, South is DOWN and West is LEFT.", 110, 520, 900, 46);
      x.font = "italic 36px " + BODY; x.fillStyle = "#c23a3a"; x.fillText("Remember: Never Eat Soggy Waffles", 110, 690); x.fillStyle = "#555"; x.font = "30px " + BODY; x.fillText("(North, East, South, West, going clockwise)", 110, 735);
      var G = window.GG_GEO, pool = G ? G.names().map(function(n){ return [n].concat(G.coords[n]); }) : CITY;
      var qs = [], used = {}, ans = [], nd = 0;
      for (var t = 0; t < 2000 && qs.length < 8; t++){
        var A = pick(r, pool), B = pick(r, pool); if (A === B) continue;
        var k = A[0] + B[0]; if (used[k]) continue;
        if (qs.length >= 6 && G){
          var C3 = pick(r, pool); if (C3 === A || C3 === B) continue;
          var d1 = G.dist(A[0], B[0]), d2 = G.dist(A[0], C3[0]); if (Math.abs(d1 - d2) < 2500) continue;
          used[k] = 1; qs.push(["far", A[0], B[0], C3[0], d1 > d2 ? B[0] : C3[0]]); continue; }
        var dy = A[1] - B[1], dx = A[2] - B[2], ax = Math.abs(dx) > 180 ? 360 - Math.abs(dx) : Math.abs(dx);
        var ask = r() < .5 ? "ns" : "ew";
        if (ask === "ns" && Math.abs(dy) > 14){ used[k] = 1; qs.push(["dir", A[0], B[0], dy > 0 ? "N" : "S"]); }
        else if (ask === "ew" && ax > 25 && Math.abs(dx) < 170){ used[k] = 1; qs.push(["dir", A[0], B[0], dx > 0 ? "E" : "W"]); }
      }
      var y = 880; txt(x, "WHICH WAY?", 110, y - 30, 56, HEAD, "#1f2f66", "left");
      qs.forEach(function(q, i){
        var yy = y + 20 + i * 140; box(x, 100, yy, 1500, 112, i % 2 ? "#fdeceb" : "#eaf0ff", i % 2 ? "#c23a3a" : "#1f2f66", 4);
        x.textAlign = "left"; x.font = "800 38px " + BODY; x.fillStyle = "#1f2f66";
        if (q[0] === "far"){
          x.font = "800 32px " + BODY; x.fillText((i + 1) + ". Starting in " + q[1] + ", which is FARTHER?", 130, yy + 48);
          [q[2], q[3]].forEach(function(nm, k2){ var bx = 130 + k2 * 650; x.beginPath(); x.arc(bx + 22, yy + 82, 16, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 4; x.strokeStyle = "#1f2f66"; x.stroke(); x.fillStyle = "#1f2f66"; x.font = "700 32px " + BODY; x.fillText(nm, bx + 52, yy + 94); });
          ans.push((i + 1) + "=" + q[4] + " (" + G.dist(q[1], q[2]) + " km vs " + G.dist(q[1], q[3]) + " km)"); return; }
        x.fillText((i + 1) + ".  Is " + q[1] + " ___ of " + q[2] + "?", 130, yy + 68);
        ["N", "E", "S", "W"].forEach(function(d, k2){ var bx = 1090 + k2 * 125; x.beginPath(); x.arc(bx + 40, yy + 56, 40, 0, 7); x.fillStyle = "#fff"; x.fill(); x.lineWidth = 5; x.strokeStyle = d === "N" ? "#c23a3a" : "#1f2f66"; x.stroke(); txt(x, d, bx + 40, yy + 72, 44, HEAD, d === "N" ? "#c23a3a" : "#1f2f66"); });
        ans.push((i + 1) + "=" + q[3]);
      });
      txt(x, "Bonus: find the place where you started your case. Which way will you fly first?", W / 2, 2085, 34, "italic " + BODY, "#555");
      note("Compass & Directions", [ans.join("  ")]);
      return a[0];
    });
  }

  /* ---------- Passport stamps ---------- */
  /* stampsSheet: Passport stamps page */
  function stampsSheet(){
    return page("PASSPORT STAMPS", "Design a stamp for every country you visit!").then(function(a){
      var x = a[1], shapes = ["circle", "rect", "oval", "circle", "rect", "oval"];
      for (var i = 0; i < 6; i++){
        var cx = 130 + (i % 2) * 760, cy = 470 + Math.floor(i / 2) * 520, w = 700, hh = 470;
        x.lineWidth = 5; x.strokeStyle = "#8b93b8"; x.setLineDash([14, 10]); rr(x, cx, cy, w, hh, 24); x.stroke(); x.setLineDash([]);
        var ccx = cx + w / 2, ccy = cy + 190; x.lineWidth = 10; x.strokeStyle = ["#1f4fb5", "#b32727", "#1c7a45"][i % 3];
        if (shapes[i] === "circle"){ x.beginPath(); x.arc(ccx, ccy, 140, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.arc(ccx, ccy, 118, 0, 7); x.stroke(); }
        else if (shapes[i] === "rect"){ rr(x, ccx - 190, ccy - 120, 380, 240, 18); x.stroke(); x.lineWidth = 4; rr(x, ccx - 170, ccy - 100, 340, 200, 12); x.stroke(); }
        else { x.beginPath(); x.ellipse(ccx, ccy, 200, 120, 0, 0, 7); x.stroke(); x.lineWidth = 4; x.beginPath(); x.ellipse(ccx, ccy, 176, 98, 0, 0, 7); x.stroke(); }
        blank(x, "Country:", cx + 20, cy + 380, w - 40); blank(x, "Date:", cx + 20, cy + 440, w - 40);
      }
      txt(x, "Draw a landmark, an animal or the flag from each country inside the stamp.", W / 2, 2085, 34, "italic " + BODY, "#555");
      return a[0];
    });
  }

  /* ---------- Mini-missions ---------- */
  var MISS = ["Find a country that starts with the letter B on the world map.", "Find the longest river you can see on the map.", "Find 3 countries that touch an ocean.", "Draw the flag of a country you visited today.", "Count the countries on one continent. How many?", "Find a country that has NO coast (landlocked).", "Name an animal that lives where the thief is going.", "Find two cities that are far apart. Which way is it from one to the other?", "Find the equator. Which continents does it cross?", "Find an island country. Write its name.", "Say hello in a language from your case.", "Name 3 countries that share a border with each other.", "Find a desert on the map. Which country is it in?", "Find the biggest country you can. How do you know?"];
  /* missionsSheet: Mini-missions page */
  function missionsSheet(){
    return page("MINI-MISSIONS", "Finish a mission, earn a star!").then(function(a){
      var x = a[1], r = R(53), pool = MISS.slice(), list = [];
      while (list.length < 9){ var i = Math.floor(r() * pool.length); list.push(pool.splice(i, 1)[0]); }
      list.forEach(function(m, i){
        var y = 470 + i * 175; box(x, 100, y, 1500, 150, i % 2 ? "#fdeceb" : "#eaf0ff", i % 2 ? "#c23a3a" : "#1f2f66", 4);
        x.strokeStyle = "#1f2f66"; x.lineWidth = 5; x.strokeRect(130, y + 40, 70, 70); x.font = "36px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; wrap(x, m, 240, y + 62, 1110, 44);
        x.font = "64px sans-serif"; x.fillStyle = "#ddd"; x.fillText("☆", 1480, y + 98);
      });
      return a[0];
    });
  }

  /* ---------- Chief's secret briefing (fill in the blanks) ---------- */
  /* briefingSheet: Chief's secret briefing (fill in the blanks) */
  function briefingSheet(){
    return page("CHIEF'S SECRET BRIEFING", "Fill in the blanks FIRST. Then read it out loud!").then(function(a){
      var x = a[1], cc = a[2], loot = (cc && cc.loot) || "a treasure";
      var rows = [["a silly noise", "!"], ["an adjective", ""], ["an animal", ""], ["a food", ""], ["a number", ""], ["a funny name", ""], ["a color", ""], ["a body part", ""]];
      txt(x, "WORDS TO FILL IN", 110, 520, 50, HEAD, "#c23a3a", "left");
      rows.forEach(function(rw, i){ blank(x, (i + 1) + ". " + rw[0] + ":", 110 + (i % 2) * 760, 600 + Math.floor(i / 2) * 85, 700); });
      box(x, 100, 980, 1500, 620, "#fff6d0", "#d9a21b");
      var story = "“Detective, this is Chief Pennywhistle. I have terrible news. A thief stole " + loot + "! They shouted ‘(1)’ and ran off wearing a (2) hat. Witnesses say the thief rides a giant (3) and eats (4) for breakfast. They have (5) hiding places and are known as ‘(6) the Terrible’. Look for a (7) coat and a very strange (8). Take Buddy and catch them!”";
      x.font = "47px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; wrap(x, story, 140, 1075, 1430, 66);
      txt(x, "DRAW THE THIEF YOU IMAGINE", 110, 1680, 46, HEAD, "#1f2f66", "left");
      x.lineWidth = 5; x.strokeStyle = "#1f2f66"; rr(x, 100, 1710, 1500, 340, 20); x.stroke();
      return a[0];
    });
  }

  /* ---------- Team scoreboard ---------- */
  /* scoreSheet: Team scoreboard page */
  function scoreSheet(){
    return page("TEAM SCOREBOARD", "Count your points. Beat your own record!").then(function(a){
      var x = a[1], n = Math.max(1, h.teamN()), roles = h.roles();
      var cols = [["Detective", 470], ["Job", 330], ["Clues", 200], ["Quiz ⭐", 230], ["Bonus", 270]], y0 = h.tbl(x, 100, 480, cols, n + 1, 130, "#1f2f66");
      for (var i = 0; i < n; i++){ if (h.teamN() > 1) txt(x, roles[i][0] + " " + roles[i][1], 100 + 470 + 165, y0 + i * 130 + 78, 28, "800 " + BODY, "#1f2f66"); }
      txt(x, "TEAM TOTAL", 285, y0 + n * 130 + 78, 44, HEAD, "#c23a3a");
      var y = y0 + (n + 1) * 130 + 80;
      box(x, 100, y, 1500, 380, "#eaf0ff", "#1f2f66"); txt(x, "TEAM GOALS", 850, y + 70, 54, HEAD, "#1f2f66");
      ["Everyone had a turn at every job", "Caught the thief before time ran out", "Got every quiz question right", "Cracked the secret code", "Finished the word search"].forEach(function(g, i2){ x.strokeStyle = "#1f2f66"; x.lineWidth = 5; x.strokeRect(150, y + 110 + i2 * 52, 38, 38); x.font = "34px " + BODY; x.textAlign = "left"; x.fillStyle = "#3a2f1a"; x.fillText(g, 210, y + 142 + i2 * 52); });
      y += 440; blank(x, "Hours left when we caught the thief:", 110, y + 40, 1480); blank(x, "Our team high-five rating (1-10):", 110, y + 130, 1480);
      txt(x, "🎉 CASE CLOSED! 🎉", W / 2, y + 290, 76, HEAD, "#c23a3a");
      return a[0];
    });
  }

  /* ---------- Job badges (cut out) ---------- */
  /* badgesSheet: cut-out job badges */
  function badgesSheet(){
    return page("JOB BADGES", "Cut them out and wear your job!").then(function(a){
      var x = a[1], roles = h.roles();
      roles.forEach(function(r, i){
        var cx = 430 + (i % 2) * 840, cy = 800 + Math.floor(i / 2) * 650, rad = 290;
        x.setLineDash([16, 12]); x.lineWidth = 5; x.strokeStyle = "#888"; x.beginPath(); x.arc(cx, cy, rad + 25, 0, 7); x.stroke(); x.setLineDash([]);
        x.beginPath(); x.arc(cx, cy, rad, 0, 7); x.fillStyle = ["#eaf0ff", "#fdeceb", "#e8f6e8", "#fff6d0"][i % 4]; x.fill(); x.lineWidth = 14; x.strokeStyle = ["#1f2f66", "#c23a3a", "#1c7a45", "#d9a21b"][i % 4]; x.stroke();
        x.beginPath(); x.arc(cx, cy, rad - 30, 0, 7); x.lineWidth = 4; x.stroke();
        x.font = "170px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.fillStyle = "#000"; x.fillText(r[0], cx, cy + 10);
        fit(x, r[1], 460, 66, HEAD); x.fillStyle = "#1f2f66"; x.fillText(r[1], cx, cy + 120); txt(x, "GLOBAL GUMSHOES", cx, cy - 175, 30, HEAD, "#c23a3a"); txt(x, "Name: ________________", cx, cy + 195, 30, BODY, "#555");
      });
      return a[0];
    });
  }

  /* ---------- Mugshot Wall of Fame sheet ---------- */
  /* wallSheet: Mugshot Wall of Fame page */
  function wallSheet(){
    return page("WALL OF FAME", "Every thief you catch gets a mugshot!").then(function(a){
      var x = a[1], w = h.J("gg-wall"), keys = Object.keys(w).sort(function(p, q){ return w[p].n - w[q].n; }).slice(-12), sus = (typeof SUS_IMG !== "undefined") ? SUS_IMG : {};
      return Promise.all(keys.map(function(k){ return h.img(sus[k] && (sus[k].m || sus[k].h)); })).then(function(pics){
        for (var i = 0; i < 12; i++){
          var cx = 110 + (i % 3) * 500, cy = 460 + Math.floor(i / 3) * 400, k = keys[i];
          x.fillStyle = "#fff"; x.fillRect(cx, cy, 460, 370); x.lineWidth = 5; x.strokeStyle = "#1f2f66"; x.strokeRect(cx, cy, 460, 370);
          if (k && pics[i]){ x.drawImage(pics[i], cx + 80, cy + 14, 300, 300); txt(x, "#" + String(w[k].n).padStart(3, "0") + "  " + w[k].name, cx + 230, cy + 350, 28, "800 " + BODY, "#1f2f66"); }
          else { x.setLineDash([12, 10]); x.strokeStyle = "#b9c3e6"; x.strokeRect(cx + 80, cy + 14, 300, 300); x.setLineDash([]); txt(x, "Draw or stick the next thief here", cx + 230, cy + 350, 24, "italic " + BODY, "#888"); }
        }
        return a[0];
      });
    });
  }

  /* ---------- Answer key (parents) ---------- */
  /* ansSheet: answer key for parents (uses everything recorded by note()) */
  function ansSheet(){
    return page("ANSWER KEY", "For parents: cipher, crossword and compass answers").then(function(a){
      var x = a[1], y = 500, roles = h.roles(), list = h.ANS.slice().sort(function(p, q){ return (p.det - q.det); });
      if (!list.length){ txt(x, "No puzzle pages were included.", W / 2, 700, 44, BODY, "#555"); return a[0]; }
      var lastDet = -1;
      list.forEach(function(e){
        if (e.det !== lastDet && h.teamN() > 1){ lastDet = e.det; y += 20; txt(x, "Packet " + (e.det + 1) + (roles[e.det] ? " · " + roles[e.det][1] : ""), 110, y, 44, HEAD, "#c23a3a", "left"); y += 56; }
        x.font = "800 34px " + BODY; x.fillStyle = "#1f2f66"; x.textAlign = "left"; x.fillText(e.title, 130, y); y += 44;
        e.lines.forEach(function(l){ x.font = "30px " + BODY; x.fillStyle = "#3a2f1a"; var words = l.split(" "), ln = ""; words.forEach(function(w2){ var tt = ln ? ln + " " + w2 : w2; if (x.measureText(tt).width > 1400 && ln){ x.fillText(ln, 160, y); y += 38; ln = w2; } else ln = tt; }); x.fillText(ln, 160, y); y += 44; });
        y += 14;
      });
      return a[0];
    });
  }

  T.addPage("cipher", "🔐 Secret Code Lab (shift + number code)", cipherSheet);
  T.addPage("mcipher", "➕ Math Cipher", mcipherSheet);
  T.addPage("cross", "🧩 Crossword", crossSheet);
  T.addPage("dirs", "🧭 Compass & Directions", dirsSheet);
  T.addPage("stamps", "🛂 Passport Stamp Designer", stampsSheet);
  T.addPage("missions", "🎯 Mini-Missions", missionsSheet);
  T.addPage("briefing", "📞 Chief's Secret Briefing (silly story)", briefingSheet);
  T.addPage("score", "🏆 Team Scoreboard", scoreSheet);
  T.addPage("badges", "🎖️ Job Badges (cut out)", badgesSheet);
  T.addPage("wall", "🖼️ Mugshot Wall of Fame", wallSheet);
  T.addPage("ans", "🔑 Answer key (parents, last page)", ansSheet);
})();
