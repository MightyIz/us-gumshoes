/* ============================================================
 * @file     humor20.js
 * @added    v1.140  (comments added 2026-12-21, no code changes)
 * @purpose  Silly airport announcements (PA banner) and Buddy puns / hints while a case is running.
 * @depends  globals: S (game state), doFly, doVisit, clueKey; optional window.ggBuddyToast(text, mood, ms)
 * @hooks    wraps doFly (50% chance of a PA banner after a flight) and doVisit (25% pun at a place; 'wrong city' nudge when a witness has no clue)
 * @exposes  nothing on window
 * @gotcha   FC (flight captions) is declared below but not referenced anywhere in this file.
 * @gotcha   Every hook is wrapped in try/catch so a joke can never break a flight or a visit.
 * ============================================================ */
(function(){
  /* STYLES: yellow banner (#gg-pa) that slides in from the top; z-index 99990 sits above normal screens */
  var css=document.createElement("style");
  css.textContent="#gg-pa{position:fixed;left:8px;right:8px;top:8px;z-index:99990;max-width:460px;margin:0 auto;background:#fff8e1;color:#1a1208;border:3px solid #1a1208;border-radius:12px;box-shadow:4px 4px 0 #1a1208;padding:8px 12px;font-size:clamp(12px,3.6vw,15px);font-weight:700;animation:gg-pa-in .35s ease-out}@keyframes gg-pa-in{from{transform:translateY(-120%)}to{transform:none}}";
  document.head.appendChild(css);
  /* pk: pick one random item from an array */
  function pk(a){return a[Math.floor(Math.random()*a.length)];}
  /* PA: airport announcement jokes shown in the banner */
  var PA=[
    "Attention passengers: the pilot has lost his hat. If found, please return it. He is wearing a spare hat. It is also lost.",
    "Flight announcement: today's snack is one (1) peanut. Please share.",
    "Please do not feed the pigeons in the terminal. They already have tickets.",
    "Will the owner of a very large suitcase please come get it? It has started to wander.",
    "Gate change! Gate 7 is now Gate 12. Gate 12 is now a sandwich shop.",
    "Lost and found has found a left shoe. It would like to be found by a right shoe.",
    "Passengers are reminded that luggage may not be sat upon, even if it is comfy.",
    "Good news: we are on time! Bad news: the clocks are not."
  ];
  /* PUNS: Buddy's dog puns, shown as Buddy toasts */
  var PUNS=[
    "That clue was un-fur-gettable!","I'm on the scent, and it's paws-itively close!","Don't let this case get you down. Let's keep sniffing!",
    "Ruff day? Not for us! We're hound-ing the thief!","Nice work, partner. You're the best thing since sliced bone!","I'd follow this trail anywhere. Even to the vet. Okay, not the vet."
  ];
  /* say2: show a Buddy toast if window.ggBuddyToast exists (text, mood, milliseconds); silently does nothing otherwise */
  function say2(t,m,ms){try{if(window.ggBuddyToast)return window.ggBuddyToast(t,m||"happy",ms||5000);}catch(e){}}
  /* pa: show one random announcement banner (replaces any open one), auto-hides after 6.5s, tap to dismiss */
  function pa(){
    var o=document.getElementById("gg-pa"); if(o)o.remove();
    var d=document.createElement("div"); d.id="gg-pa"; d.textContent="📢 "+pk(PA);
    document.body.appendChild(d); setTimeout(function(){try{d.remove();}catch(e){}},6500);
    d.onclick=function(){d.remove();};
  }
  /* mid: true while a case is in progress and the player is not yet at the final city */
  function mid(){return S&&!S.over&&S.step<S.route.length-1;}
  /* HOOK doFly: keep the original, run it, then 50% of the time show an announcement 1.2s later (only mid-case) */
  var _df=doFly;
  doFly=function(){
    var r=_df.apply(this,arguments);
    try{ if(mid()&&Math.random()<.5) setTimeout(pa,1200); }catch(e){}
    return r;
  };
  /* FC: flight caption ideas (unused in this file) */
  var FC=["Fasten your seatbelts. And your hats!","Please keep arms, legs and magnifying glasses inside the plane.","Sky snack: one cloud, lightly toasted.","Buddy is asleep on the wing. (Just kidding. Mostly.)","Turbulence ahead: please hold your pretzels.","We are now flying at a height of very high."];
  /* HOOK doVisit: after visiting a place, sometimes (25%) show a Buddy pun; and if the witness had no clue and we are NOT in the thief's city, Buddy hints we may be in the wrong city */
  var _dv=doVisit;
  doVisit=function(){
    var r=_dv.apply(this,arguments);
    try{ if(mid()&&S.screen==="place"&&!document.getElementById("gg-sight")&&Math.random()<.25) setTimeout(function(){say2(pk(PUNS),"happy",5000);},1500);
      var cl=S.clues&&S.clues[clueKey(S.place)]; if(cl&&cl.lines&&cl.lines[0].kind==="none"&&S.city!==S.route[S.step]) setTimeout(function(){say2(pk(["Hmm, nobody here has seen our thief. Are we in the wrong city, partner?","My nose says this isn't on the trail. Check your notes!"]),"thinking",6000);},1200); }catch(e){}
    return r;
  };
})();
