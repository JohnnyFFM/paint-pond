/* ---------- clearing the HyperOS window handle ----------
   HyperOS/MIUI draws a small "floating window" handle (•••) at the top of an app and only drops it
   once the window's state changes. Asking the browser for real fullscreen on the first touch forces
   that change, so the handle does not stick around. The call needs a user gesture, which the first
   touch is; it is passive, so drawing is not affected, and it is harmless where the API is missing. */
function goFullscreenOnFirstTouch(){
  let done=false;
  const events=['pointerdown','touchstart','mousedown'];
  const off=()=>{for(const ev of events)document.removeEventListener(ev,go,true);};
  function go(){
    if(done)return;done=true;off();
    const el=document.documentElement,req=el.requestFullscreen||el.webkitRequestFullscreen;
    if(req)try{const p=req.call(el);if(p&&p.catch)p.catch(()=>{});}catch(e){}
  }
  for(const ev of events)document.addEventListener(ev,go,{capture:true,passive:true});
}
