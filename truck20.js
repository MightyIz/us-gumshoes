/* ============================================================
 * @file     truck20.js
 * @added    v1.187  (comments added 2026-12-21, no code changes)
 * @purpose  Draws the police pickup truck with officers riding in the bed (used for the arrest / jail scenes). Returns an HTML string.
 * @depends  window.POLICE = array of officer sprites, each with a .src image (from police20.js)
 * @hooks    none (pure builder)
 * @exposes  window.ggTruck({n, order, cls}) -> HTML string. n = officers shown (default 4, capped at POLICE.length); order = array of POLICE indexes; cls = extra CSS class
 * @gotcha   Layer order matters: back SVG (bed + cab + wheels) < officer <img>s (.gg-trk-o) < front SVG (door panel with POLICE text) so officers look like they sit inside the bed.
 * @gotcha   Reads window.POLICE; the architecture notes (v1.055) say POLICE is not on window in some builds. If n comes out as 0, check that first.
 * ============================================================ */
(function(){
  /* STYLES: .gg-trk keeps a 260:120 shape; officers bob (gg-ob), wheels spin (gg-spin), roof lights flash red/blue (gg-fl) */
  var css = document.createElement("style");
  css.textContent = ".gg-trk{position:relative;aspect-ratio:260/120;width:100%}.gg-trk>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}" +
    ".gg-trk-o{position:absolute;left:3.5%;width:56%;bottom:31%;height:68%}" +
    ".gg-trk-o img{position:absolute;bottom:0;height:100%;width:auto;image-rendering:pixelated;animation:gg-ob .38s infinite alternate ease-in-out}" +
    ".gg-trk-o img:nth-child(2n){animation-delay:.19s}.gg-trk-o img:nth-child(3n){animation-delay:.09s}" +
    "@keyframes gg-ob{from{transform:translateY(0)}to{transform:translateY(-6%)}}" +
    ".gg-trk .gt-w{transform-box:fill-box;transform-origin:center;animation:gg-spin .5s linear infinite}@keyframes gg-spin{to{transform:rotate(360deg)}}" +
    ".gg-trk .gt-r{animation:gg-fl .4s steps(1) infinite}.gg-trk .gt-b{animation:gg-fl .4s steps(1) infinite reverse}@keyframes gg-fl{0%{opacity:1}50%{opacity:.15}}";
  document.head.appendChild(css);
  /* wheel: SVG group for one spinning wheel centered at x=cx (the CSS class gt-w makes it rotate) */
  function wheel(cx){ return '<g class="gt-w"><circle cx="' + cx + '" cy="96" r="15" fill="#222" stroke="#111" stroke-width="3"/><circle cx="' + cx + '" cy="96" r="6" fill="#bbb"/><rect x="' + (cx - 1.5) + '" y="82" width="3" height="28" fill="#777"/><rect x="' + (cx - 14) + '" y="94.5" width="28" height="3" fill="#777"/></g>'; }
  /* ggTruck: public builder. Spreads the n officers evenly across the truck bed (left %), alternating z-index so neighbors overlap */
  window.ggTruck = function(o){
    o = o || {}; var P = window.POLICE || [], n = Math.min(o.n || 4, P.length || 0), ord = o.order;
    if (!ord){ ord = []; for (var i = 0; i < P.length; i++) ord.push(i); }
    /* BACK layer: flat bed, cab with windows, blue stripe, roof lights (.gt-r red / .gt-b blue), two wheels */
    var back = '<svg viewBox="0 0 260 120" aria-hidden="true">' +
      '<rect x="6" y="78" width="150" height="14" fill="#555" stroke="#111" stroke-width="3"/>' +
      '<path d="M156 50 L176 32 H226 L240 56 H252 Q258 56 258 64 V90 H156Z" fill="#f4f4f4" stroke="#111" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M166 52 L182 37 H206 V52Z M212 52 V37 H224 L236 52Z" fill="#8fd0ff" stroke="#111" stroke-width="2"/>' +
      '<rect x="156" y="62" width="102" height="9" fill="#2c4a9a"/><rect x="250" y="70" width="8" height="6" fill="#ffd84a"/>' +
      '<rect x="186" y="24" width="14" height="8" rx="2" class="gt-r" fill="#ff2a2a"/><rect x="202" y="24" width="14" height="8" rx="2" class="gt-b" fill="#2a5aff"/>' + wheel(52) + wheel(212) + '</svg>';
    /* OFFICERS layer: one <img> per officer, evenly spaced across 66% of the width */
    var offs = ''; var span = 100 - 34;
    for (var k = 0; k < n; k++){ var left = n > 1 ? k * span / (n - 1) : span / 2; offs += '<img src="' + P[ord[k] % P.length].src + '" alt="Police officer" style="left:' + left.toFixed(1) + '%;z-index:' + (k % 2 ? 2 : 1) + '">'; }
    /* FRONT layer: door panel drawn OVER the officers (pointer-events off) with the POLICE lettering */
    var front = '<svg viewBox="0 0 260 120" aria-hidden="true" style="pointer-events:none"><rect x="4" y="56" width="154" height="36" rx="3" fill="#f4f4f4" stroke="#111" stroke-width="3"/><rect x="4" y="68" width="154" height="9" fill="#2c4a9a"/><text x="81" y="76" font-size="8" font-weight="900" fill="#fff" text-anchor="middle" font-family="Arial">POLICE</text></svg>';
    return '<div class="gg-trk ' + (o.cls || "") + '">' + back + '<div class="gg-trk-o">' + offs + '</div>' + front + '</div>';
  };
})();
