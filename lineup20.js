/* ============================================================
 * @file     lineup20.js
 * @added    v1.203  (comments added 2026-12-21, no code changes)
 * @purpose  Rebuilds each case's 6 suspects so the 5 decoys look like the thief and share items/hobbies/vehicles. One or two clues should never name the thief; all five together should.
 * @depends  globals: SUSPECTS (all 40, each with slug/hat/scarf/item/hobby/vehicle), S, start, render, pickShadow
 * @hooks    wraps start(): after a new case begins, replaces S.sus (shuffled lineup), S.thiefIdx and S.shadow, then render()
 * @exposes  window.ggGen(value, kind) generic form of a clue; window.__ggBuildLineup(); window.__ggLineupStats(lineup, thief)
 * @gotcha   The whole file is inside try/catch; on any error it logs 'lineup20' and the game keeps the original lineup.
 * @gotcha   The thief is the 'the-velvet-shadow' suspect 25% of the time (if that suspect exists), otherwise a random suspect.
 * @gotcha   'scarf' in the data means the outfit (coat / cloak / suit / shirt kinds), not just a scarf.
 * ============================================================ */
(function(){
/* WHOLE FILE is guarded: a failure here must never stop the game from loading */
try{
/* K: the five traits compared for each suspect (hat, outfit/scarf, item, hobby, vehicle) */
var K=["hat","scarf","item","hobby","vehicle"];
/* FAM: word families used to group look-alike outfits and hats (coat/cloak/suit/shirt, hat/headphones) so 'red coat' and 'blue jacket' count as the same kind */
var FAM={scarf:[[/(coat|jacket|parka|cardigan|blazer)$/,"coat"],[/(cloak|cape)$/,"cloak"],[/(suit|jumpsuit|wetsuit)$/,"suit"],[/(shirt|smock|pajamas)$/,"shirt"]],hat:[[/(hat|cap|helmet|sombrero|nightcap)$/,"hat"],[/(headphones|earmuffs)$/,"headphones"]]};
/* generic form of a clue: colors dropped, and for hats/outfits the kind of thing (hat, coat, ...) so look-alike suspects really are look-alikes */
function gen(v,k){ var t=String(v).replace(/\b(red|blue|green|yellow|purple|white|black|gray|brown|orange|pink|teal|tan|navy|khaki|starry)\s+/g,"").replace(/^(a|an)\s+/,""); var f=FAM[k]; if(f) for(var i=0;i<f.length;i++) if(f[i][0].test(t)) return f[i][1]; return t; }
/* Expose gen so other files can compare clues by kind */
window.ggGen=gen;
/* vague: true when a trait is too vague to match exactly (the thief's exact value is shared by fewer than 2 suspects but its generic kind is shared by 2+). Then matching is by kind, not exact value */
function vague(L,T,k){
  var v=T[k]; if(k==="item"||k==="hobby"||v==="no hat"||L.length<3) return false;
  var ex=0,gn=0,g=gen(v,k); L.forEach(function(s){ if(s[k]===v) ex++; if(s[k]!=="no hat"&&gen(s[k],k)===g) gn++; });
  return ex<2&&gn>=2;
}
/* fits: does suspect s match the thief T on trait k (by kind when the trait is vague, otherwise exact)? */
function fits(L,T,s,k,vg){ var v=T[k]; if(vg[k]) return v!=="no hat"&&s[k]!=="no hat"&&gen(s[k],k)===gen(v,k); return s[k]===v; }
/* SUBS: all 31 non-empty combinations of the 5 traits (bitmask 1..31) */
var SUBS=[]; (function(){ for(var m=1;m<32;m++){ var a=[]; for(var i=0;i<5;i++) if(m&(1<<i)) a.push(K[i]); SUBS.push(a); } })();
/* stats: for each clue count n (1..5), the share of n-trait combinations that leave exactly ONE suspect matching (i.e. would single out the thief). Returns array indexed 1..5 */
function stats(L,T){
  var vg={}; K.forEach(function(k){ vg[k]=vague(L,T,k); });
  var tot=[0,0,0,0,0,0], iso=[0,0,0,0,0,0];
  SUBS.forEach(function(ks){
    var n=ks.length, rem=0;
    L.forEach(function(s){ if(ks.every(function(k){ return fits(L,T,s,k,vg); })) rem++; });
    tot[n]++; if(rem===1) iso[n]++;
  });
  var o=[]; for(var n=1;n<=5;n++) o[n]=iso[n]/tot[n]; return o;
}
/* cost: how far a lineup is from the target (lower is better). Heavily penalises 1-clue and 2-clue isolation, wants ~20% isolation at 3 clues, 70%+ at 4, and 100% at 5 */
function cost(st){ return 8*st[1]+5*st[2]+2*Math.abs(st[3]-.2)+4*Math.max(0,.7-st[4])+20*(1-st[5]); }
/* rnd / shuffle: small random helpers (shuffle is Fisher-Yates, in place) */
function rnd(n){ return Math.floor(Math.random()*n); }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=rnd(i+1),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
/* build: choose the thief, pick 5 look-alike decoys, then randomly reassign item/hobby/vehicle (up to 30 attempts x 160 tries) keeping the lowest-cost lineup. Returns {lineup, thief, cost} */
function build(){
  var all=SUSPECTS.slice(), shadow=all.filter(function(x){ return x.slug==="the-velvet-shadow"; })[0];
  var T=(shadow&&Math.random()<.25)?shadow:all[rnd(all.length)];
  var cand=all.filter(function(x){ return x.slug!==T.slug; });
  /* sim: similarity of decoy c to the thief (hat, outfit, vehicle, item, hobby, plus random jitter so lineups vary) */
  function sim(c){ var s=0; if(c.hat===T.hat||(c.hat!=="no hat"&&T.hat!=="no hat"&&gen(c.hat,"hat")===gen(T.hat,"hat"))) s++; if(gen(c.scarf,"scarf")===gen(T.scarf,"scarf")) s++; if(c.vehicle===T.vehicle||gen(c.vehicle,"vehicle")===gen(T.vehicle,"vehicle")) s+=.5; if(c.item===T.item) s+=.5; if(c.hobby===T.hobby) s+=.5; return s+Math.random()*1.4; }
  cand.sort(function(a,b){ return sim(b)-sim(a); });
  function hm(c){ return c.hat===T.hat||(c.hat!=="no hat"&&T.hat!=="no hat"&&gen(c.hat,"hat")===gen(T.hat,"hat")); }
  function om(c){ return gen(c.scarf,"scarf")===gen(T.scarf,"scarf"); }
  var thief=Object.assign({},T,{out:false});
  /* pool: every item/hobby/vehicle value in the game, used for random reassignment */
  var pool={item:[],hobby:[],vehicle:[]};
  SUSPECTS.forEach(function(s){ ["item","hobby","vehicle"].forEach(function(k){ if(pool[k].indexOf(s[k])<0) pool[k].push(s[k]); }); });
  var best=null;
  /* OUTER LOOP: pick 5 decoys by similarity; require 1-3 hat look-alikes and 1-3 outfit look-alikes (relaxed on the last attempt) */
  for(var att=0;att<30;att++){
    var sc=cand.map(function(c){ return {c:c,v:sim(c)+Math.random()*1.4}; }).sort(function(a,b){ return b.v-a.v; });
    var dec=sc.slice(0,5).map(function(x){ return Object.assign({},x.c,{out:false}); });
    var h=dec.filter(hm).length, o=dec.filter(om).length;
    if(att<29&&(h<1||h>3||o<1||o>3)) continue;
    /* INNER LOOP: randomly reassign item/hobby/vehicle for the decoys (42% copy thief, 18% keep, 25% borrow from another decoy, 15% random), score with cost, keep the best; stop early if cost < 0.3 */
    for(var it=0;it<160;it++){
      var d2=dec.map(function(x){
        var o2=Object.assign({},x);
        ["item","hobby","vehicle"].forEach(function(k){
          var r=Math.random();
          if(r<.42) o2[k]=T[k]; else if(r<.6) o2[k]=x[k]; else if(r<.85) o2[k]=dec[rnd(5)][k]; else o2[k]=pool[k][rnd(pool[k].length)];
        });
        return o2;
      });
      var L=[thief].concat(d2), c=cost(stats(L,thief));
      ["item","hobby","vehicle"].forEach(function(k){ var m=d2.filter(function(x){ return x[k]===T[k]; }).length; c+=3*Math.max(0,m-3)+3*Math.max(0,1-m); });
      if(!best||c<best.c) best={c:c,L:L};
      if(c<.3) break;
    }
    if(best&&best.c<.8) break;
  }
  return {lineup:best.L,thief:thief,cost:best.c};
}
/* Expose build/stats for testing in the console */
window.__ggBuildLineup=build; window.__ggLineupStats=stats;
/* HOOK start: after the game creates a case, swap in the engineered lineup (shuffled), recompute the thief index and shadow, and redraw */
if(typeof start==="function"){
  var _s=start;
  start=function(){
    var r=_s.apply(this,arguments);
    try{
      if(S&&S.sus){
        var b=build(), sus=shuffle(b.lineup.slice());
        S.sus=sus; S.thiefIdx=sus.indexOf(b.thief); S.shadow=pickShadow();
        render();
      }
    }catch(e){ try{ console.warn("lineup20",e); }catch(_){} }
    return r;
  };
}
}catch(e){ try{ console.warn("lineup20",e); }catch(_){} }
})();
