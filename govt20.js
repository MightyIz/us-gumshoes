/* US Gumshoes v1.001 - Govt Card for every state, DC and the territories.
   The facts and leaders come from the Government and Leaders tabs of the sheet (US.govt in us-data.js). Neutral and kid-friendly: no party labels.
   New governors switch over by themselves on the day they take office (the "next" entry). */
(function(){
"use strict";
var COUNTRIES = US.govt;
var TYPES = {
 state:{n:"State", e:"🗺️", d:"One of the 50 states. Each state has its own governor, lawmakers, courts and laws, and also follows the laws of the whole country."},
 district:{n:"Federal District", e:"🏛️", d:"Washington, DC is the capital of the whole country. It is not part of any state. It has a mayor and a council, and Congress can overrule its laws."},
 territory:{n:"US Territory", e:"🏝️", d:"A place that belongs to the United States but is not a state. It has its own governor and lawmakers. People there cannot vote for president in the big November election while they live there."},
 commonwealth:{n:"US Commonwealth", e:"🤝", d:"A US territory with its own constitution (a rulebook it wrote for itself). It has a governor and lawmakers, but it is not a state."}
};
var TERMS = {
 hs:{n:"Governor", e:"🧑‍💼", d:"The leader of a state or territory. The governor signs new laws, makes a plan for spending money and helps out in emergencies. Voters choose the governor."},
 mayor:{n:"Mayor", e:"🧑‍💼", d:"The leader of a city. In Washington, DC the mayor does many of the jobs that a governor does in a state."},
 leg:{n:"Lawmakers (legislature)", e:"📜", d:"The people voters choose to talk about and vote on new laws."},
 ch:{n:"Chambers", e:"🚪", d:"Most states split their lawmakers into two groups, called chambers. Both groups must agree before an idea becomes a law."},
 cap:{n:"Capitol building", e:"🏛️", d:"The building where the lawmakers meet. CapitOl with an O is the building. CapitAl with an A is the city."},
 house:{n:"US House seats", e:"🪑", d:"How many people this place sends to the US House of Representatives in Washington, DC. States with more people get more seats. Every state also gets two US senators."}
};
function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
function css(){
  if (document.getElementById("gv-css")) return;
  var s = document.createElement("style"); s.id = "gv-css";
  s.textContent =
  "#gv{position:fixed;inset:0;z-index:9500;background:rgba(20,24,34,.72);display:flex;align-items:flex-end;justify-content:center}"+
  "#gv .gv-card{background:#fbf6e8;color:#2a2a30;width:100%;max-width:520px;max-height:94vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 20px;box-shadow:0 -6px 24px rgba(0,0,0,.4);-webkit-overflow-scrolling:touch}"+
  "#gv h2{margin:0;font-size:20px;display:flex;align-items:center;gap:8px}"+
  "#gv .gv-sub{margin:2px 0 10px;font-size:12px;color:#6a6350}"+
  "#gv .gv-top{display:flex;align-items:center;justify-content:space-between;gap:8px}"+
  "#gv .gv-upd{border:2px solid #1c3a5c;background:#fff;color:#1c3a5c;border-radius:999px;padding:0 12px;height:40px;font:inherit;font-weight:700;font-size:13px;cursor:pointer;flex:none;margin-left:auto}"+
  "#gv .gv-x{border:none;background:#1c3a5c;color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;flex:none}"+
  "#gv .gv-chips{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 4px}"+
  "#gv .gv-chip{border:2px solid #1c3a5c;background:#fff;color:#1c3a5c;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;min-height:44px}"+
  "#gv .gv-chip.big{background:#1c3a5c;color:#fff;font-size:17px}"+
  "#gv .gv-chip[aria-expanded=true]{outline:3px solid #f2b705}"+
  "#gv .gv-def{background:#fff4c9;border-left:5px solid #f2b705;border-radius:8px;padding:9px 11px;margin:6px 0;font-size:14px;line-height:1.4}"+
  "#gv .gv-def b{display:block;margin-bottom:2px}"+
  "#gv .gv-sec{margin:14px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6a6350;font-weight:800}"+
  "#gv .gv-row{display:flex;gap:8px;align-items:flex-start;margin:6px 0;font-size:14px}"+
  "#gv .gv-term{border:none;background:none;padding:0;font:inherit;font-weight:800;color:#1c3a5c;text-decoration:underline dotted;cursor:pointer;text-align:left;min-width:128px;flex:none}"+
  "#gv .gv-box{background:#fff;border-radius:12px;padding:10px 12px;margin:6px 0;font-size:15px;line-height:1.45;box-shadow:0 1px 3px rgba(0,0,0,.12)}"+
  "#gv .gv-box h3{margin:0 0 4px;font-size:14px;color:#1c3a5c}"+
  "#gv .gv-party{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border-radius:10px;padding:8px 10px;margin:5px 0;font-size:14px;box-shadow:0 1px 2px rgba(0,0,0,.1)}"+
  "#gv .gv-party small{display:block;color:#6a6350;font-size:11px}"+
  "#gv .gv-pill{border:none;border-radius:999px;padding:6px 10px;font:inherit;font-size:12px;font-weight:800;color:#fff;cursor:pointer;flex:none;min-height:32px}"+
  "#gv .gv-pill.L{background:#0b7a75}#gv .gv-pill.C{background:#b8570f}#gv .gv-pill.I{background:#5b5f6b}#gv .gv-pill.N{background:#7a6a3a}"+
  "#gvl{position:fixed;inset:0;z-index:9500;background:rgba(20,24,34,.72);display:flex;align-items:flex-end;justify-content:center}"+
  "#gvl .gv-card{background:#fbf6e8;color:#2a2a30;width:100%;max-width:520px;max-height:94vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 20px;box-shadow:0 -6px 24px rgba(0,0,0,.4)}"+
  "#gvl h2{margin:0;font-size:20px}#gvl .gv-sub{margin:2px 0 10px;font-size:12px;color:#6a6350}#gvl .gv-top{display:flex;align-items:center;justify-content:space-between;gap:8px}"+
  "#gvl .gv-x{border:none;background:#1c3a5c;color:#fff;width:40px;height:40px;border-radius:50%;font-size:18px;cursor:pointer;flex:none}"+
  "#gvl .gvl-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}"+
  "#gvl .gvl-b{border:2px solid #1c3a5c;background:#fff;color:#1c3a5c;border-radius:12px;padding:8px 10px;min-height:44px;font:inherit;font-weight:700;font-size:14px;cursor:pointer;text-align:left}"+
  "#gv .gv-pname{border:none;background:none;padding:0;font:inherit;font-weight:700;color:#1c3a5c;text-decoration:underline dotted;cursor:pointer;text-align:left}"+
  "#gv .gv-pname[aria-expanded=true]{background:#fff4c9}"+
  "#gvl .gv-fl{font-size:1.5em;line-height:1;vertical-align:middle;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}"+
  "#gv .gv-sub .gv-fl{font-size:26px;margin-right:2px}"+
  "#gv .gv-pr{color:#6a6350;font-style:italic;font-size:12px;margin-left:4px}"+
  "#gv .gv-nm{font-weight:800}"+
  "#gv .gv-note{font-size:12px;color:#6a6350;margin:6px 0 0;line-height:1.4}";
  document.head.appendChild(s);
}
var open = null;
function defHTML(o){ return '<div class="gv-def" role="note"><b>'+esc(o.e?o.e+" ":"")+esc(o.n)+'</b>'+esc(o.d)+'</div>'; }
var FL = null;
function flagOf(c){
  if (!FL){ FL = {}; try { CITIES.forEach(function(x){ if (x && x.country && x.flag && !FL[x.country]) FL[x.country] = x.flag; }); } catch(e){} }
  return FL[c] || "";
}
function today(){ var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
var MON = ["January","February","March","April","May","June","July","August","September","October","November","December"];
function fmtDate(iso){ var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso||""); return m ? MON[+m[2]-1]+" "+(+m[3])+", "+m[1] : ""; }
function personHTML(p){ return '<span class="gv-nm">'+esc(p[0])+'</span>'+(p[1]?'<span class="gv-pr">('+esc(p[1])+')</span>':''); }
function termBtn(key,label){ return '<button type="button" class="gv-term" data-d="'+key+'" aria-expanded="false">'+esc(label)+'</button>'; }
function build(country){
  var g = COUNTRIES[country], T = TYPES[g.type], st = US.states[country], now = g.next && today() >= g.next[2] ? g.next : g.leader, dc = g.title === "Mayor";
  var row = function(k, label, html){ return html ? '<div class="gv-row">'+termBtn(k,label)+'<span>'+html+'</span></div>' : ""; };
  var h = '<div class="gv-card" role="document">';
  h += '<div class="gv-top"><div><h2>🏛️ Govt Card</h2><p class="gv-sub"><span class="gv-fl">'+esc(flagOf(country))+'</span> '+esc(country)+' · tap the blue words for what they mean</p></div><button type="button" class="gv-x" aria-label="Close Govt Card">✕</button></div>';
  h += '<div class="gv-sec">What kind of place is it?</div><div class="gv-chips"><button type="button" class="gv-chip big" data-d="t:'+g.type+'" aria-expanded="false">'+T.e+' '+esc(T.n)+'</button></div><div id="gv-defslot"></div>';
  h += '<div class="gv-sec">Who is in charge?</div>';
  h += row(dc?"mayor":"hs", g.title, personHTML(now) + (g.next && now !== g.next ? '<br><small>Next: '+personHTML(g.next)+', starting '+esc(fmtDate(g.next[2]))+'</small>' : ''));
  h += row("leg", "Lawmakers", esc(g.leg)) + row("ch", "Chambers", esc(g.chambers)) + row("cap", dc?"Where they meet":"Capitol", esc(g.building));
  h += row("house", "In Congress", /^\d+$/.test(g.seats) ? '<b>'+g.seats+'</b> US House seat'+(g.seats==="1"?"":"s")+' and <b>2</b> US senators' : esc(g.seats));
  h += '<div class="gv-box"><h3>⭐ What makes this government unique</h3>'+esc(g.unique)+'</div>';
  h += '<div class="gv-box"><h3>📇 Quick facts</h3>Capital: <b>'+esc(st.capital)+'</b><br>'+(g.type==="state"?"Joined the country":"History")+': <b>'+esc(st.joined)+'</b><br>Nickname: <b>'+esc(st.nick)+'</b></div>';
  h += '<p class="gv-note">Leaders checked in December 2026. Leaders change, so check the news with a grown-up.</p></div>';
  return h;
}
function lookup(d){ var p = d.split(":"); return p[0]==="t" ? TYPES[p[1]] : TERMS[d]; }
function toggle(btn, ov){
  var slotHost = btn.closest(".gv-row") || null;
  var key = btn.getAttribute("data-d"), was = btn.getAttribute("aria-expanded")==="true";
  [].forEach.call(ov.querySelectorAll("[aria-expanded=true]"), function(b){ b.setAttribute("aria-expanded","false"); });
  [].forEach.call(ov.querySelectorAll(".gv-def"), function(n){ n.remove(); });
  if (was) return;
  btn.setAttribute("aria-expanded","true");
  var o = lookup(key); if (!o) return;
  var tmp = document.createElement("div"); tmp.innerHTML = defHTML(o);
  var node = tmp.firstChild;
  if (slotHost) slotHost.parentNode.insertBefore(node, slotHost.nextSibling);
  else ov.querySelector("#gv-defslot").appendChild(node);
}
function close(quiet){
  var ov = document.getElementById("gv"); if (ov) ov.remove();
  if (quiet===true) return;
  var back = fromList; fromList = false;
  if (back) return openList();
  if (open && open.focus) { try{ open.focus(); }catch(e){} } open = null;
}
function closeList(quiet){
  var ov = document.getElementById("gvl"); if (ov) ov.remove();
  if (quiet===true) return;
  if (open && open.focus) { try{ open.focus(); }catch(e){} } open = null;
}
function openList(){
  css(); closeList(true); close(true); fromList = false; if (!open) open = document.activeElement;
  var names = Object.keys(COUNTRIES).sort(function(a,b){ return a.localeCompare(b); });
  var ov = document.createElement("div"); ov.id = "gvl";
  ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-label","Choose a state for its Govt Card");
  var h = '<div class="gv-card" role="document"><div class="gv-top"><div><h2>🏛️ Govt Cards</h2><p class="gv-sub">Tap a state to see how it is governed</p></div><button type="button" class="gv-x" aria-label="Close list">✕</button></div><div class="gvl-grid">';
  names.forEach(function(n){ h += '<button type="button" class="gvl-b" data-c="'+esc(n)+'"><span class="gv-fl">'+esc(flagOf(n))+'</span> '+esc(n)+'</button>'; });
  h += '</div></div>';
  ov.innerHTML = h;
  ov.addEventListener("click", function(e){
    if (e.target===ov) return closeList();
    if (e.target.closest(".gv-x")) return closeList();
    var b = e.target.closest(".gvl-b"); if (b) openGovt(b.getAttribute("data-c"), true);
  });
  document.body.appendChild(ov);
  var x = ov.querySelector(".gv-x"); if (x) x.focus();
}
function addToolbarBtn(){
  if (document.getElementById("tb-govt")) return true;
  var f = document.querySelector('.toolbar button[onclick="openFlags()"]'); if (!f) return false;
  var b = document.createElement("button"); b.id = "tb-govt"; b.type = "button";
  b.setAttribute("aria-label","Government cards"); b.title = "Government cards"; b.setAttribute("aria-haspopup","dialog");
  b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/></svg>';
  b.addEventListener("click", function(){ open = b; openList(); });
  f.parentNode.insertBefore(b, f.nextSibling); return true;
}
var fromList = false;
function openGovt(country, viaList){
  var c = (typeof country==="string") ? {country:country} : ((typeof CITIES!=="undefined" && typeof S!=="undefined" && S) ? CITIES[S.city] : null);
  if (!c || !COUNTRIES[c.country]) return;
  css(); closeList(true); close(true); fromList = !!viaList; open = document.activeElement;
  var ov = document.createElement("div"); ov.id = "gv";
  ov.setAttribute("role","dialog"); ov.setAttribute("aria-modal","true"); ov.setAttribute("aria-label","Government card for "+c.country);
  ov.innerHTML = build(c.country);
  ov.addEventListener("click", function(e){
    if (e.target===ov) return close();
    var x = e.target.closest(".gv-x"); if (x) return close();
    var b = e.target.closest("[data-d]"); if (b) toggle(b, ov);
  });
  document.addEventListener("keydown", function esc2(e){ if (e.key==="Escape"){ document.removeEventListener("keydown", esc2); close(); } });
  document.body.appendChild(ov);
  var x = ov.querySelector(".gv-x"); if (x) x.focus();
}
function btn(c){
  if (!c || !COUNTRIES[c.country]) return "";
  return '<button type="button" class="pc-gov" aria-label="Government card for '+esc(c.country)+'" onclick="event.stopPropagation();openGovt()">🏛️</button>';
}
window.openGovt = openGovt;
window.openGovtList = openList;
if (!addToolbarBtn()) document.addEventListener("DOMContentLoaded", addToolbarBtn);
window.ggGovtBtn = btn;
window.GG_GOVT = {types:TYPES, terms:TERMS, countries:COUNTRIES};
})();
