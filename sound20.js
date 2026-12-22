/* ============================================================
 * @file     sound20.js
 * @added    v1.209  (comments added 2026-12-21, no code changes)
 * @purpose  Make sound work on phones: iPhones mute Web Audio with the silent switch and suspend it after interruptions. Unlocks audio on every tap and warns once if it is muted.
 * @depends  Web Audio via GGM (the game's sound system), an inline silent WAV (SIL)
 * @hooks    taps/clicks on the page
 * @exposes  window.ggSoundUnlock()
 * @gotcha   warn() shows its notice only once (warned flag).
 * ============================================================ */
/* sound20.js (v1.209): make sound work on phones. iPhones mute Web Audio when the silent switch is on and suspend it after interruptions; this unlocks audio on every tap and warns once if it is still blocked */
(function(){
  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
  var SIL = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=", sil = null, warned = false;
  /* warn: tell the player once that sound may be muted (silent switch) */
  function warn(){
    if (warned || document.getElementById("gg-snd")) return; warned = true;
    var d = document.createElement("div"); d.id = "gg-snd";
    d.style.cssText = "position:fixed;left:10px;right:10px;top:calc(env(safe-area-inset-top,0px) + 10px);z-index:100002;background:#fff8e1;color:#1a1208;border:3px solid #1a1208;border-radius:14px;box-shadow:3px 3px 0 #1a1208;padding:10px 12px;font:800 14px/1.3 system-ui,sans-serif";
    d.innerHTML = '🔇 No sound yet? Check that the phone is not on silent (flip the side switch), turn the volume up, then tap here. <button type="button" style="margin-left:6px;padding:6px 10px;border:3px solid #1a1208;border-radius:10px;background:#ffd23a;font-weight:900">Got it</button>';
    d.onclick = function(){ d.remove(); unlock(); };
    document.body.appendChild(d); setTimeout(function(){ if (d.isConnected) d.remove(); }, 12000);
  }
  /* unlock: resume the audio context and play the silent WAV so iOS lets sound through */
  function unlock(){
    try { if (typeof ggmEnsure === "function") ggmEnsure(); } catch (e) {}
    try { if (!sil){ sil = new Audio(SIL); sil.loop = true; sil.volume = .02; sil.setAttribute("playsinline", ""); } var p = sil.play(); if (p && p.catch) p.catch(function(){}); } catch (e) {}
    try { var c = GGM && GGM.ctx; if (c){ if (c.state !== "running") c.resume(); var b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } } catch (e) {}
    setTimeout(function(){ try { if (GGM && GGM.ctx && GGM.ctx.state !== "running" && GGM.sfxOn !== false) warn(); } catch (e) {} }, 1200);
  }
  ["pointerdown", "touchend", "click"].forEach(function(t){ document.addEventListener(t, unlock, {capture: true, passive: true}); });
  document.addEventListener("visibilitychange", function(){ if (!document.hidden) setTimeout(unlock, 100); });
  window.ggSoundUnlock = unlock;
})();
