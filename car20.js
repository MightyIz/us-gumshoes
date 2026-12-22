/* ============================================================
 * @file     car20.js
 * @added    v1.152  (comments added 2026-12-21, no code changes)
 * @purpose  (live v1.213 engine sound) Walking cut scene becomes a Global Gumshoes car driving through the city (no person shown, so every player feels included). Includes a synthesized engine sound (startEngine/stopEngine, v1.213), exhaust puffs and a horn.
 * @depends  globals: walkScene, ggmStep, logo(size,'mark'), ggmReady / GGM / ggmBlip; DOM built by walkScene: #gg-walk, svg.gw-svg, #gw-man, #gw-prints, .gw-sub, #gw-far, #gw-near, #gw-lamps, #gw-tiles
 * @hooks    wraps walkScene (hides the walker, inserts the car, runs the 5s animation) and ggmStep (silences footsteps while #gg-walk is open)
 * @exposes  nothing
 * @gotcha   Relies on the element ids that walkScene creates (#gw-man, #gw-far, #gw-near ...). Renaming them in index.html would make the car silently not appear.
 * @gotcha   logoInner() renames the logo's gradient ids to cg-globe / cg-sea so they cannot clash with ids already on the page.
 * @gotcha   CAR holds 3 base64 PNG frames: 0 and 1 alternate as the wheels turn, 2 is the braking pose.
 * @gotcha   startEngine() builds Web Audio nodes (3 oscillators, low-pass filter, wobble LFO, road-noise and tyre-squeal noise) and stopEngine() fades and stops them; stopEngine also runs if the overlay is removed early, so no sound is left playing.
 * @gotcha   The whole animation is guarded by try/catch, so on any error the plain walking scene still plays.
 * ============================================================ */
/* car20.js (v1.152): the walking cut scene becomes a Global Gumshoes car driving through the city (no detective shown, so every player feels included) */
(function(){
  /* CAR: three base64 car images (wheel frame A, wheel frame B, braking), converted to data: URLs by .map() */
  var CAR = ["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"].map(function(b){ return "data:image/png;base64," + b; });
  /* NS: SVG namespace for createElementNS */
  var NS = "http://www.w3.org/2000/svg";
  /* HOOK ggmStep: skip the footstep sound while the walk/drive scene is open */
  try { var _gs = ggmStep; ggmStep = function(){ if (document.getElementById("gg-walk")) return; return _gs.apply(this, arguments); }; } catch (e) {}
  /* logoInner: the game logo mark as SVG inner markup, with ids renamed so it can sit inside the car door */
  function logoInner(){
    try { var s = logo(200,"mark").replace(/<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(/id="globe"/g, 'id="cg-globe"').replace(/url\(#globe\)/g, "url(#cg-globe)").replace(/id="sea"/g, 'id="cg-sea"').replace(/url\(#sea\)/g, "url(#cg-sea)"); return s; } catch (e) { return ""; }
  }
  /* STYLES: keep the 'Driving to ...' caption on one line */
  try { var st = document.createElement("style"); st.textContent = "#gg-walk .gw-sub{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:clamp(12px,3.5vw,16px)!important;padding:4px 8px!important;right:92px!important}"; document.head.appendChild(st); } catch (e) {}
  /* HOOK walkScene: let the original build the scene, then hide the walking person and footprints, change the caption to 'Driving to', and add the car */
  var _w = walkScene;
  walkScene = function(j, done){
    var r = _w.apply(this, arguments);
    try {
      var ov = document.getElementById("gg-walk"); if (!ov) return r;
      var svg = ov.querySelector("svg.gw-svg"), man = ov.querySelector("#gw-man"), prints = ov.querySelector("#gw-prints");
      if (!svg || !man) return r;
      man.style.display = "none"; if (prints) prints.style.display = "none";
      var sub = ov.querySelector(".gw-sub"); if (sub) sub.textContent = sub.textContent.replace(/^Walking to/, "Driving to");
      /* CAR GROUP: exhaust puffs layer + car image (126 x 71 at x12,y73) + logo on the door */
      var g = document.createElementNS(NS, "g"); g.setAttribute("id", "gw-car");
      g.innerHTML = '<g id="gw-puffs"></g><g id="gw-cb"><image id="gw-carimg" href="' + CAR[0] + '" x="12" y="73" width="126" height="71.4"/>' +
        '<svg x="70.4" y="102" width="26" height="26" viewBox="0 0 200 200">' + logoInner() + '</svg></g>';
      man.parentNode.insertBefore(g, man.nextSibling);
      var farG = ov.querySelector("#gw-far"), nearG = ov.querySelector("#gw-near"), lampG = ov.querySelector("#gw-lamps"), tilesG = ov.querySelector("#gw-tiles");
      var cb = g.querySelector("#gw-cb"), img = g.querySelector("#gw-carimg"), puffs = g.querySelector("#gw-puffs");
      /* ANIMATION STATE: T = scene length (5s); acc = distance driven; wf = wheel frame; horn flag; list = live exhaust puffs */
      var T = 5000, t0 = performance.now(), last = t0, acc = 0, wf = 0, wlast = 0, lastEng = 0, lastPuff = 0, horn = false, list = [], eng = null;
      /* startEngine: v1.213 engine sound - detuned saw/square oscillators through a low-pass filter with a putt-putt wobble, plus road noise and a tyre-squeal channel; returns the nodes so loop() can steer them */
      function startEngine(){
        var c = GGM.ctx, g = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(), mod = c.createGain();
        lp.type = "lowpass"; lp.Q.value = 2; g.gain.value = 0.0001;
        function osc(type, f, v){ var o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f; og.gain.value = v; o.connect(og); og.connect(mod); o.start(); return o; }
        var o1 = osc("sawtooth", 70, 1), o2 = osc("square", 140, .35), o3 = osc("sawtooth", 35, .8);
        mod.gain.value = .8; lfo.frequency.value = 7; lg.gain.value = .35; lfo.connect(lg); lg.connect(mod.gain); lfo.start();
        mod.connect(lp); lp.connect(g); g.connect(GGM.sfx);
        var ns = c.createBufferSource(); ns.buffer = ggmNoiseBuf(); ns.loop = true;
        var nf = c.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 900; nf.Q.value = .6; var ng = c.createGain(); ng.gain.value = 0.0001; ns.connect(nf); nf.connect(ng); ng.connect(GGM.sfx); ns.start();
        var sq = c.createBufferSource(); sq.buffer = ggmNoiseBuf(); sq.loop = true; var sf = c.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 2600; sf.Q.value = 6; var sg = c.createGain(); sg.gain.value = 0.0001; sq.connect(sf); sf.connect(sg); sg.connect(GGM.sfx); sq.start();
        return {o1: o1, o2: o2, o3: o3, lp: lp, lfo: lfo, g: g, ng: ng, sg: sg, ns: ns, sqn: sq};
      }
      /* stopEngine: fade the engine out quickly and stop all its oscillators and noise sources after 0.6s */
      function stopEngine(e){ try { var n = GGM.ctx.currentTime; e.g.gain.setTargetAtTime(0.0001, n, .05); e.ng.gain.setTargetAtTime(0.0001, n, .05); e.sg.gain.setTargetAtTime(0.0001, n, .05);
        setTimeout(function(){ try { [e.o1, e.o2, e.o3, e.lfo, e.ns, e.sqn].forEach(function(o){ o.stop(); }); } catch (x) {} }, 600); } catch (x) {} }
      /* sfx: true when sound is ready */
      function sfx(){ try { return typeof ggmReady === "function" && ggmReady(); } catch (e) { return false; } }
      /* loop (every frame): drive at speed 62 until 4.2s, then brake to a stop by 5s; parallax (far 0.25x, near 0.55x, lamps and road tiles 1x); swap wheel frame every 70ms; bob and brake tilt; exhaust puffs every 170ms (fade over 0.8s); engine blip every 140ms; two-tone horn after 4.3s */
      function loop(now){
        if (!document.body.contains(ov)){ if (eng && !eng.done){ eng.done = 1; stopEngine(eng); } return; }
        var t = now - t0, dt = Math.max(0, Math.min(100, now - last)); last = now;
        var spd = t < 4200 ? 62 : 62 * Math.max(0, 1 - (t - 4200) / 800);
        acc += dt * spd / 1000;
        if (farG) farG.setAttribute("transform", "translate(" + (-(acc * .25) % 560).toFixed(1) + " 0)");
        if (nearG) nearG.setAttribute("transform", "translate(" + (-(acc * .55) % 560).toFixed(1) + " 0)");
        if (lampG) lampG.setAttribute("transform", "translate(" + (-acc % 110).toFixed(1) + " 0)");
        if (tilesG) tilesG.setAttribute("transform", "translate(" + (-acc % 30).toFixed(1) + " 0)");
        var braking = t > 4200;
        if (spd > 2 && now - wlast > 70){ wlast = now; wf = 1 - wf; }
        img.setAttribute("href", braking ? CAR[2] : CAR[wf]);
        var bob = spd > 2 ? Math.sin(now / 70) * .5 : 0, tilt = braking ? -Math.min(1.6, (t - 4200) / 300) * Math.max(0, spd / 62) : 0;
        cb.setAttribute("transform", "translate(0 " + bob.toFixed(2) + ") rotate(" + tilt.toFixed(2) + " 75 144)");
        if (spd > 2 && now - lastPuff > 170){ lastPuff = now; var c = document.createElementNS(NS, "circle"); c.setAttribute("cx", 14); c.setAttribute("cy", 139); c.setAttribute("r", 2); c.setAttribute("fill", "#e8ecf4"); puffs.appendChild(c); list.push({e: c, x: 14, a: now}); }
        for (var i = list.length - 1; i >= 0; i--){ var p = list[i], age = now - p.a; p.x -= (spd * .5 + 8) * dt / 1000; if (age > 800){ p.e.remove(); list.splice(i, 1); continue; } p.e.setAttribute("cx", p.x.toFixed(1)); p.e.setAttribute("cy", (139 - age / 90).toFixed(1)); p.e.setAttribute("r", (2 + age / 220).toFixed(1)); p.e.setAttribute("opacity", (.8 * (1 - age / 800)).toFixed(2)); }
        // v1.213: a real engine sound: two detuned saw waves through a low-pass filter with a "putt-putt" wobble, plus road noise.
        // It revs up as the car pulls away, hums along, and drops and squeals a little when the car brakes.
        if (!eng && sfx()) eng = startEngine();
        if (eng){ try { var now2 = GGM.ctx.currentTime, k = spd / 62, base = 70 + 75 * k;
          eng.o1.frequency.setTargetAtTime(base, now2, .08); eng.o2.frequency.setTargetAtTime(base * 2.01, now2, .08); eng.o3.frequency.setTargetAtTime(base * .5, now2, .08);
          eng.lp.frequency.setTargetAtTime(380 + 900 * k, now2, .1); eng.lfo.frequency.setTargetAtTime(7 + 16 * k, now2, .1);
          eng.g.gain.setTargetAtTime(spd > 2 ? .0275 + .0125 * k : 0.0001, now2, .12);
          eng.ng.gain.setTargetAtTime(spd > 2 ? .00375 + .01 * k : 0.0001, now2, .1);
          if (braking && !eng.sq){ eng.sq = 1; eng.sg.gain.setTargetAtTime(.00625, now2, .02); eng.sg.gain.setTargetAtTime(0.0001, now2 + .45, .15); }
          if (t >= T - 100 && !eng.done){ eng.done = 1; stopEngine(eng); } } catch (e) {} }
        if (t > 4300 && !horn){ horn = true; if (sfx()){ try { var tt = GGM.ctx.currentTime + .02; ggmBlip(tt, 440, 440, .13, .1, "square"); ggmBlip(tt + .2, 523, 523, .18, .1, "square"); } catch (e) {} } }
        if (t < T + 400) requestAnimationFrame(loop);
      }
      /* Start the animation */
      requestAnimationFrame(loop);
    } catch (e) {}
    return r;
  };
})();
