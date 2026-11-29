/* ---------- "off to the photos": handing the picture to KidsPad ----------
   KidsPad, the children's home screen on the tablet, takes pictures at an address on the tablet itself and shows them under "Photos".
   This is the only address besides the app's own that is ever contacted, and only when the button is tapped (and once to see whether
   KidsPad is there). On any other device nobody answers; the button then stays hidden and nothing else happens. */
const KP={url:'http://127.0.0.1:47816/pictures',there:false,asking:false,busy:false};
function kpFetch(opt,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  return fetch(KP.url,Object.assign({cache:'no-store',credentials:'omit',signal:c.signal},opt)).finally(()=>clearTimeout(t));}
async function kpAsk(){
  if(KP.there||KP.asking)return;KP.asking=true;
  try{const r=await kpFetch({method:'GET'},1500);
    if(r.status===204){KP.there=true;document.body.classList.add('kp');$('bSend').hidden=false;fit();}}catch(e){}
  KP.asking=false;
}
async function kpSend(){
  if(KP.busy)return;KP.busy=true;const b=$('bSend');b.classList.add('busy');let ok=false;
  try{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{alpha:false});
    c.fillStyle='#fff';c.fillRect(0,0,W,H);c.drawImage(P.prev,0,0);c.drawImage(P.ln,0,0);       // colour on white, outlines on top
    const blob=await toBlob(cv,'image/jpeg',.92);cv.width=cv.height=0;
    if(blob){const r=await kpFetch({method:'POST',headers:{'Content-Type':'image/jpeg'},body:blob},20000);ok=r.status===201;}
  }catch(e){}
  b.classList.remove('busy');
  if(ok){SFX.sent();await kpFly(b);}
  else{SFX.nope();b.classList.add('shake');await new Promise(r=>setTimeout(r,600));b.classList.remove('shake');}
  KP.busy=false;
}
/* the picture shrinks and flies into the album on the button */
async function kpFly(b){
  const from=$('paper').getBoundingClientRect(),to=b.getBoundingClientRect(),t=thumbCanvas();
  t.id='fly';t.style.left=from.left+'px';t.style.top=from.top+'px';t.style.width=from.width+'px';t.style.height=from.height+'px';document.body.appendChild(t);
  const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2),s=to.width*.5/from.width;
  try{await t.animate([{transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1},{transform:'translate('+dx*.25+'px,'+(dy*.25-from.height*.12)+'px) scale(.55) rotate(-6deg)',opacity:1,offset:.4},
      {transform:'translate('+dx+'px,'+dy+'px) scale('+s+') rotate(8deg)',opacity:.85}],{duration:850,easing:'ease-in'}).finished;}catch(e){}
  t.remove();
  try{await b.animate([{transform:'scale(1)'},{transform:'scale(1.35)'},{transform:'scale(.92)'},{transform:'scale(1)'}],{duration:450,easing:'ease-out'}).finished;}catch(e){}
}
