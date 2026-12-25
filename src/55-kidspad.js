/* ---------- "off to the photos": handing the picture to KidsPad ----------
   KidsPad, the children's home screen on the tablet, takes pictures at an address on the tablet itself and shows them under "Photos".
   This is the only address besides the app's own that is ever contacted: when the button is tapped, and to see whether KidsPad is there
   and which colouring templates it has. On any other device nobody answers; the button then stays hidden and nothing else happens. */
const KP={base:'http://127.0.0.1:47816',there:false,asking:false,busy:false,sync:false,last:0};
function kpFetch(path,opt,ms){const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
  return fetch(KP.base+path,Object.assign({cache:'no-store',credentials:'omit',signal:c.signal},opt)).finally(()=>clearTimeout(t));}
async function kpAsk(){
  if(KP.there||KP.asking)return;KP.asking=true;
  try{const r=await kpFetch('/pictures',{method:'GET'},1500);
    if(r.status===204){KP.there=true;document.body.classList.add('kp');$('bSend').hidden=false;fit();}}catch(e){}
  KP.asking=false;
}
/* ---------- colouring templates from KidsPad ----------
   Parents add templates in KidsPad; it offers them at the same address:
     GET /templates        {"templates":[{"id":"fire-truck","type":"svg","rev":"3f9a"}, ...]}   in the order to show them
     GET /templates/<id>   the file itself, SVG or PNG (the format is described in TEMPLATES.md)
   id: lowercase letters, digits and hyphens. rev: any short text that changes when the file changes.
   Each file is fetched once and kept on the tablet. A template KidsPad no longer lists disappears from the picker,
   but stays as long as one of the child's pictures colours it in. Nothing of this is ever sent anywhere. */
const KP_ID=/^[a-z0-9][a-z0-9-]{0,63}$/,KP_MAX=8*1024*1024;
async function kpTemplates(){
  if(!KP.there||KP.sync||Date.now()-KP.last<20000)return;KP.sync=true;KP.last=Date.now();let changed=false;
  try{
    const r=await kpFetch('/templates',{method:'GET'},4000);if(r.status!==200)return;
    const j=await r.json(),want=new Map();
    for(const t of (j&&Array.isArray(j.templates)?j.templates:[]).slice(0,200))
      if(t&&KP_ID.test(t.id)&&(t.type==='svg'||t.type==='png')&&!want.has('kp:'+t.id))want.set('kp:'+t.id,{name:t.id,type:t.type,rev:String(t.rev||'').slice(0,64),pos:want.size});
    for(const x of XT.values())if(!want.has(x.id)&&!x.gone){x.gone=1;await DB.tPut(x);changed=true;}
    for(const [id,t] of want){const cur=XT.get(id);
      if(cur&&cur.rev===t.rev&&cur.type===t.type){if(cur.gone||cur.pos!==t.pos){cur.gone=0;cur.pos=t.pos;await DB.tPut(cur);changed=true;}continue;}
      try{const f=await kpFetch('/templates/'+t.name,{method:'GET'},20000);if(f.status!==200)continue;
        const buf=await f.arrayBuffer();if(!buf.byteLength||buf.byteLength>KP_MAX)continue;
        const img=new Blob([buf],{type:t.type==='svg'?'image/svg+xml':'image/png'}),im=await blobImage(img);     // a file that is no picture stops here
        const cv=document.createElement('canvas');cv.width=400;cv.height=320;const c=cv.getContext('2d',{alpha:false});c.imageSmoothingQuality='high';tplDraw(c,im,400,320);
        const thumb=await toBlob(cv,'image/png');cv.width=cv.height=0;if(im.close)im.close();if(!thumb)continue;
        const x={id,type:t.type,rev:t.rev,pos:t.pos,img,thumb,gone:0};await DB.tPut(x);XT.set(id,x);changed=true;
      }catch(e){}}
    const gone=[...XT.values()].filter(x=>x.gone);
    if(gone.length){const used=new Set((await DB.all()).map(p=>p.tpl));if(PIC)used.add(PIC.tpl);
      for(const x of gone)if(!used.has(x.id)){await DB.tDel(x.id);XT.delete(x.id);}}
  }catch(e){}
  finally{KP.sync=false;}
  if(changed&&!$('gal').hidden&&!BUSY){BUSY=true;try{await galBuild();}finally{BUSY=false;}}
}
async function kpSend(){
  if(KP.busy)return;KP.busy=true;const b=$('bSend');b.classList.add('busy');let ok=false;
  try{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d',{alpha:false});
    c.fillStyle='#fff';c.fillRect(0,0,W,H);c.drawImage(P.prev,0,0);c.drawImage(P.ln,0,0);       // colour on white, outlines on top
    const blob=await toBlob(cv,'image/jpeg',.92);cv.width=cv.height=0;
    if(blob){const r=await kpFetch('/pictures',{method:'POST',headers:{'Content-Type':'image/jpeg'},body:blob},20000);ok=r.status===201;}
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
