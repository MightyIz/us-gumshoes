/* ============================================================
 * @file     themes20.js
 * @added    v1.137 (themes) and v1.138 (motives for all 40 suspects)  (comments added 2026-12-21, no code changes)
 * @purpose  Gives each case a story theme when it starts (based on the stolen treasure) and shows the thief's motive when the right suspect is arrested.
 * @depends  globals: S (S.treasure.name, S.city, S.sus, S.thiefIdx), start, arrest, window.ggBuddyToast(text, mood, ms)
 * @hooks    wraps start() (theme toast about 0.9s after a case begins) and arrest(i) (motive toast 1.5s after arresting the thief)
 * @exposes  window.__ggTheme() picks the theme; window.__ggMotive(suspect) returns the motive line
 * @gotcha   TT maps a treasure name (lower-case) to a type: A = art or artifact, S = structure or landmark, N = natural wonder, W = wildlife. Treasures missing from TT fall back to keyword guesses in kind(), then to A.
 * @gotcha   The theme is chosen from the treasure name by hash, so the same treasure always gets the same theme.
 * @gotcha   S.city is an index into CITIES.
 * ============================================================ */
(function(){
/* THEMES: for each type (US.treasures kind: A art/artifact, S structure/landmark, N natural wonder), [title, story] pairs; {t} = treasure name, {c} = city */
var THEMES={
 A: [["The Midnight Museum Caper", "Breaking news from {c}! Overnight, the guards found an empty spot where {t} used to be, and a trail of clues."],
     ["The Vanishing Treasure", "Oh no! Someone swiped {t} from {c}, and the whole town is talking about it. It has to come home."],
     ["The Star-Spangled Swipe", "A piece of American history is missing! {c} wants {t} back where everyone can see it."]],
 S: [["The Vanishing Landmark", "Impossible, but true! {c} woke up to find {t} gone without a trace."],
     ["The Great Landmark Heist", "Someone pulled a cheeky trick on {c}: nobody can say how {t} got whisked away overnight."],
     ["The Main Street Mystery", "Tourists in {c} lined up for a photo, and {t} was gone! Only a big empty space was left."]],
 N: [["The Wonder Swipe", "America just lost a wonder! Park rangers near {c} looked everywhere for {t} and found only a mystery."],
     ["The Scenery Snatchers", "Visitors to {c} found a bare spot where {t} used to be. Someone is collecting the country's best scenery!"]]};
/* MOT: suspect slug -> motive sentence (finishes 'Name ...'), one per suspect */
var MOT={
 "the-velvet-shadow": "is the sneakiest collector in America and wants a treasure from every single state for a secret hideout.",
 "madame-marmalade": "wanted it as the centerpiece of her giant jam booth at the state fair.",
 "captain-cobblestone": "thought it would look grand on his harbor, right next to the lighthouse.",
 "professor-pinwheel": "wanted to see if it would spin in the prairie wind like a windmill.",
 "baron-bubble": "wanted to float it down the street in a giant bubble at the Thanksgiving parade.",
 "aunt-pepper": "wanted it to wow everyone at her family's Fourth of July cookout.",
 "zip-zephyr": "was racing from coast to coast and wanted a souvenir from every stop.",
 "dr-doodle": "wanted to draw it on the world's longest roadside mural and needed the real one to look at.",
 "chef-biscuit": "wanted it on top of his giant tower of biscuits and gravy.",
 "nimble-nell": "wanted to plant flowers all around it in her backyard garden.",
 "duke-dapper": "wanted to show it off at the fanciest party in New York City.",
 "misty-moonbeam": "believed it glowed best under the big desert sky and wanted it for her night show.",
 "kit-kaboodle": "had something from 49 states and needed just one more piece for the collection.",
 "gus-gizmo": "wanted to take it apart in his garage to see how it works.",
 "fiona-frost": "thought it would look best in her ice palace way up in Alaska.",
 "twitch": "got so jumpy that he grabbed it without thinking and jumped on his skateboard.",
 "coco-calypso": "wanted it to be the grand prize at her beach party.",
 "granny-gears": "wanted to fix it up with spare parts from her roadside repair shop.",
 "sir-sparkle": "wanted it to sparkle on stage at his big Las Vegas show.",
 "whisper": "was so quiet nobody noticed, and only wanted to keep it somewhere safe."
};
/* hash: simple stable number from a string */
function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
/* pick: theme {title, text} for the current case, or null on any problem */
function pick(){
  try{
    var t=S.treasure&&S.treasure.name, c=CITIES[S.city].name;
    if(!t) return null;
    var list=(THEMES[S.treasure.kind]||THEMES.A), th=list[hash(t)%list.length];
    return {title:th[0], text:th[1].replace("{t}",t).replace("{c}",c)};
  }catch(e){return null;}
}
/* motive: why this suspect did it; uses MOT, else a generic line built from their hobby */
function motive(s){
  if(!s) return "";
  var m=MOT[s.slug];
  if(m) return s.name+" "+m;
  var h=s.hobby?(" "+s.hobby):"";
  return s.name+" loves"+(h||" collecting cool things")+" and thought it would be perfect for the collection.";
}
/* Expose the helpers for testing in the console */
window.__ggMotive=motive; window.__ggTheme=pick;
/* HOOK start: remember the theme in S.theme and have Buddy announce it (9s toast) */
var _s=(typeof start==="function")?start:null;
if(_s){ start=function(){
  var r=_s.apply(this,arguments);
  try{ var p=pick(); if(p){ S.theme=p; setTimeout(function(){ try{ window.ggBuddyToast(p.title+": "+p.text,"thinking",9000); }catch(e){} },900); } }catch(e){}
  return r; }; }
/* HOOK arrest: when the arrested suspect is the thief, Buddy tells why they did it */
var _a=(typeof arrest==="function")?arrest:null;
if(_a){ arrest=function(i){
  var r=_a.apply(this,arguments);
  try{ if(S&&i===S.thiefIdx&&S.sus&&S.sus[i]){ var m=motive(S.sus[i]); setTimeout(function(){ try{ window.ggBuddyToast("Why they did it: "+m,"happy",9000); }catch(e){} },1500); } }catch(e){}
  return r; }; }
})();
