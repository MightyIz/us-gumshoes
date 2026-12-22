/* US Gumshoes v1.001 - state flag pictures wherever the text has a flag.
   Phones have no emoji for state flags, so the game writes a black flag plus hidden letters ("us" + state code)
   and this file swaps in the picture from us-flags.js. The Stars and Stripes emoji is swapped too.
   US flag artwork: country-flag-icons by Nikolay Kuchumov (MIT license). */
(function(){
"use strict";
var SVG = {"US":"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 513 342\"><path fill=\"#FFF\" d=\"M0 0h513v342H0z\"/><g fill=\"#D80027\"><path d=\"M0 0h513v26.3H0zM0 52.6h513v26.3H0zM0 105.2h513v26.3H0zM0 157.8h513v26.3H0zM0 210.5h513v26.3H0zM0 263.1h513v26.3H0zM0 315.7h513V342H0z\"/></g><path fill=\"#2E52B2\" d=\"M0 0h256.5v184.1H0z\"/><g fill=\"#FFF\"><path d=\"m47.8 138.9-4-12.8-4.4 12.8H26.2l10.7 7.7-4 12.8 10.9-7.9 10.6 7.9-4.1-12.8 10.9-7.7zM104.1 138.9l-4.1-12.8-4.2 12.8H82.6l10.7 7.7-4 12.8 10.7-7.9 10.8 7.9-4-12.8 10.7-7.7zM160.6 138.9l-4.3-12.8-4 12.8h-13.5l11 7.7-4.2 12.8 10.7-7.9 11 7.9-4.2-12.8 10.7-7.7zM216.8 138.9l-4-12.8-4.2 12.8h-13.3l10.8 7.7-4 12.8 10.7-7.9 10.8 7.9-4.3-12.8 11-7.7zM100 75.3l-4.2 12.8H82.6L93.3 96l-4 12.6 10.7-7.8 10.8 7.8-4-12.6 10.7-7.9h-13.4zM43.8 75.3l-4.4 12.8H26.2L36.9 96l-4 12.6 10.9-7.8 10.6 7.8L50.3 96l10.9-7.9H47.8zM156.3 75.3l-4 12.8h-13.5l11 7.9-4.2 12.6 10.7-7.8 11 7.8-4.2-12.6 10.7-7.9h-13.2zM212.8 75.3l-4.2 12.8h-13.3l10.8 7.9-4 12.6 10.7-7.8 10.8 7.8-4.3-12.6 11-7.9h-13.5zM43.8 24.7l-4.4 12.6H26.2l10.7 7.9-4 12.7L43.8 50l10.6 7.9-4.1-12.7 10.9-7.9H47.8zM100 24.7l-4.2 12.6H82.6l10.7 7.9-4 12.7L100 50l10.8 7.9-4-12.7 10.7-7.9h-13.4zM156.3 24.7l-4 12.6h-13.5l11 7.9-4.2 12.7 10.7-7.9 11 7.9-4.2-12.7 10.7-7.9h-13.2zM212.8 24.7l-4.2 12.6h-13.3l10.8 7.9-4 12.7 10.7-7.9 10.8 7.9-4.3-12.7 11-7.9h-13.5z\"/></g></svg>"};
var RI = /\uD83C\uDFF4(?:\uDB40[\uDC61-\uDC7A]){4}\uDB40\uDC7F|\uD83C\uDDFA\uD83C\uDDF8/g;
function code(s){ return s.length < 12 ? "US" : String.fromCharCode(s.charCodeAt(7) - 0xDC20, s.charCodeAt(9) - 0xDC20); }
window.ggFlagCode = function(s){ RI.lastIndex = 0; var m = RI.exec(String(s)); RI.lastIndex = 0; return m ? code(m[0]) : ""; };
function uri(c){ return (window.US_FLAGS && US_FLAGS[c]) || (SVG[c] ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(SVG[c]) : ""); }
window.ggFlagURL = function(c){ return uri(String(c).toUpperCase()); };   /* v1.227: for printables (canvas) */
window.GG_SVGFLAGS = true;
var st = document.createElement("style");
st.textContent = "img.ggfl{display:inline-block;height:1em;width:1.5em;vertical-align:-.12em;object-fit:contain;box-shadow:0 0 0 1px rgba(0,0,0,.25);border-radius:1px}";
document.head.appendChild(st);
function swap(node){
  var t = node.nodeValue; if (!t || !RI.test(t)) { RI.lastIndex = 0; return; } RI.lastIndex = 0;
  var p = node.parentNode; if (!p) return; var tag = p.nodeName;
  if (/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|svg|text|tspan)$/i.test(tag) || (p.closest && p.closest("svg,select"))) return;
  var frag = document.createDocumentFragment(), last = 0, m;
  while ((m = RI.exec(t))){
    var c = code(m[0]), u = uri(c);
    if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
    if (u){ var im = document.createElement("img"); im.className = "ggfl"; im.alt = c === "US" ? "US flag" : c + " flag"; im.setAttribute("data-fl", c); im.src = u; im.draggable = false; frag.appendChild(im); }
    else frag.appendChild(document.createTextNode(m[0]));
    last = m.index + m[0].length;
  }
  RI.lastIndex = 0;
  if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
  p.replaceChild(frag, node);
}
function scan(root){
  if (!root) return;
  if (root.nodeType === 3) return swap(root);
  if (root.nodeType !== 1 && root.nodeType !== 11) return;
  var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
  while ((n = w.nextNode())) list.push(n);
  list.forEach(swap);
}
var busy = false;
var mo = new MutationObserver(function(muts){
  if (busy) return; busy = true;
  try { muts.forEach(function(m){
    if (m.type === "characterData") swap(m.target);
    else [].forEach.call(m.addedNodes, function(n){ scan(n); });
  }); } finally { busy = false; }
});
function start(){ scan(document.body); mo.observe(document.body, {childList:true, subtree:true, characterData:true}); }
if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
window.ggFlagImg = function(c){ var u = uri(String(c).toUpperCase()); return u ? '<img class="ggfl" alt="" src="'+u+'">' : ""; };
})();
