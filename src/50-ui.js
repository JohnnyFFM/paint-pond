/* ---------- colours, pens, the gallery and the finger on the sheet ---------- */
const svgI=(s,vb)=>'<svg viewBox="0 0 '+(vb||64)+' '+(vb||64)+'" stroke="'+LINE+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none">'+s+'</svg>';
const IC={
  pencil:'<g transform="rotate(45 32 32)"><rect x="26" y="2" width="12" height="42" rx="2" fill="var(--ink)"/><path d="M26 44 L32 60 L38 44Z" fill="#f3d9b1"/><path d="M29.8 54 L32 60 L34.2 54Z" fill="var(--ink)"/></g>',
  marker:'<g transform="rotate(45 32 32)"><rect x="21" y="0" width="22" height="40" rx="5" fill="#fff"/><path d="M21 12 V5 Q21 0 26 0 H38 Q43 0 43 5 V12Z" fill="var(--ink)"/><path d="M25 40 H39 L36 50 H28Z" fill="#cfd8dc"/><path d="M28 50 H36 L34 61 H30Z" fill="var(--ink)"/></g>',
  brush:'<g transform="rotate(45 32 32)"><rect x="28" y="-4" width="8" height="32" rx="4" fill="#c98b4f"/><rect x="24" y="27" width="16" height="10" fill="#cfd8dc"/><path d="M24 37 H40 Q44 52 32 66 Q20 52 24 37Z" fill="var(--ink)"/></g>',
  eraser:'<g transform="rotate(-35 32 32)"><rect x="6" y="19" width="52" height="26" rx="6" fill="#f48fb1"/><path d="M26 19 H12 Q6 19 6 25 V39 Q6 45 12 45 H26Z" fill="#fff"/></g>',
  fill:'<g transform="rotate(-24 30 34)"><path d="M12 22 H48 L43 54 Q30 60 17 54Z" fill="#cfd8dc"/><ellipse cx="30" cy="22" rx="18" ry="6" fill="var(--ink)"/><path d="M12 22 Q30 -2 48 22"/></g><path d="M54 36 Q63 50 54 55 Q45 50 54 36Z" fill="var(--ink)"/>',
  undo:'<path d="M24 10 L6 28 L24 46 V35 H38 Q47 35 47 43 Q47 51 38 51 H28 V61 H38 Q59 61 59 43 Q59 24 38 24 H24Z" fill="#ffd54f"/>',
  gallery:'<rect x="16" y="6" width="42" height="34" rx="4" fill="#fff" transform="rotate(9 37 23)"/><rect x="6" y="18" width="48" height="40" rx="4" fill="#fff"/><circle cx="19" cy="30" r="5" fill="#fdd835"/><path d="M9 55 L25 37 L35 47 L41 41 L51 55Z" fill="#8bc34a"/>',
  back:'<path d="M30 8 L6 32 L30 56 V43 H58 V21 H30Z" fill="#ffd54f"/>',
  trash:'<path d="M17 23 H47 L44 58 H20Z" fill="#fff"/><rect x="12" y="14" width="40" height="9" rx="3" fill="#fff"/><path d="M26 14 V8 H38 V14 M26 30 V51 M32 30 V51 M38 30 V51"/>',
  send:'<path d="M27 1 H37 V11 H45 L32 24 L19 11 H27Z" fill="#ffd54f"/><rect x="7" y="29" width="50" height="32" rx="5" fill="#ff8a65"/><rect x="15" y="36" width="34" height="19" rx="2" fill="#fff"/><circle cx="23" cy="42" r="3" fill="#fdd835"/><path d="M17 54 L28 44 L35 50 L40 46 L47 54Z" fill="#8bc34a"/>',
  sheet:'<path d="M22 20 V44 M10 32 H34" stroke-width="5" stroke="#9bd0c8"/>'
};
const FROG='<g stroke="#2b2b2b" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">'+
  '<circle cx="176" cy="170" r="66" fill="#6cc24a"/><circle cx="336" cy="170" r="66" fill="#6cc24a"/><ellipse cx="256" cy="300" rx="180" ry="140" fill="#6cc24a"/>'+
  '<circle cx="176" cy="168" r="42" fill="#fff"/><circle cx="336" cy="168" r="42" fill="#fff"/>'+
  '<circle cx="183" cy="174" r="19" fill="#2b2b2b" stroke="none"/><circle cx="329" cy="174" r="19" fill="#2b2b2b" stroke="none"/>'+
  '<circle cx="128" cy="318" r="24" fill="#f48fb1" stroke="none"/><circle cx="384" cy="318" r="24" fill="#f48fb1" stroke="none"/>'+
  '<path d="M156 326 Q256 412 356 326" fill="none"/><circle cx="238" cy="268" r="5" fill="#2b2b2b"/><circle cx="274" cy="268" r="5" fill="#2b2b2b"/></g>';
function iconSvg(mask){const blobs=[[92,104,76,'#e53935'],[424,96,68,'#fdd835'],[66,404,62,'#1e56c8'],[444,414,72,'#f06292'],[262,52,40,'#fb8c00']];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><defs><radialGradient id="bg" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#3fd0c0"/><stop offset="1" stop-color="#0f6f73"/></radialGradient></defs>'+
    '<rect width="512" height="512" fill="url(#bg)"/><g transform="translate(256 256) scale('+(mask?.66:1)+') translate(-256 -256)">'+
    blobs.map(b=>'<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+b[3]+'" stroke="#2b2b2b" stroke-width="10"/>').join('')+
    '<g transform="translate(256 286) scale(.9) translate(-256 -256)">'+FROG+'</g></g></svg>';}

let PIC=null,BUSY=true,PEN='marker';
const IN={act:null};
const drawing=()=>!!(IN.act&&IN.act.draw);

function setColor(i,quiet){
  ST.col=i;document.documentElement.style.setProperty('--ink',COLORS[i]);
  [...$('cols').children].forEach((b,k)=>b.classList.toggle('on',k===i));
  if(ST.tool==='eraser')setTool(PEN,true);
  stSave();if(!quiet)SFX.color(i);
}
function setTool(t,quiet){
  ST.tool=t;if(t!=='eraser')PEN=t;
  for(const b of $('tools').querySelectorAll('[data-tool]'))b.classList.toggle('on',b.dataset.tool===t);
  stSave();if(!quiet)SFX.tool();
}
function fit(){
  const s=$('stage').getBoundingClientRect(),m=Math.round(Math.min(s.width,s.height)*.018)+4;
  let w=s.width-2*m,h=w*H/W;if(h>s.height-2*m){h=s.height-2*m;w=h*W/H;}
  const p=$('paper');p.style.width=Math.max(10,w)+'px';p.style.height=Math.max(10,h)+'px';
}

function uiInit(){
  const cols=$('cols'),tools=$('tools');
  COLORS.forEach((c,i)=>{const b=document.createElement('button');b.className='col';b.style.setProperty('--c',c);
    b.addEventListener('click',()=>{if(!drawing())setColor(i);});cols.appendChild(b);});
  for(const t of ['pencil','marker','brush','fill','eraser']){const b=document.createElement('button');b.className='tb';b.dataset.tool=t;b.innerHTML=svgI(IC[t]);
    b.addEventListener('click',()=>{if(!drawing())setTool(t);});tools.appendChild(b);}
  const gap=document.createElement('div');gap.className='gap';tools.appendChild(gap);
  const mk=(id,ic,fn)=>{const b=document.createElement('button');b.className='tb act';b.id=id;b.innerHTML=svgI(IC[ic]);b.addEventListener('click',()=>{if(!drawing()&&!BUSY)fn();});tools.appendChild(b);return b;};
  mk('bUndo','undo',()=>{if(undoStep())SFX.undo();else SFX.nope();});
  mk('bGal','gallery',galOpen);
  mk('bSend','send',kpSend).hidden=true;                         // only shown when KidsPad answers (55-kidspad.js)
  $('gBack').innerHTML=svgI(IC.back);$('gBack').addEventListener('click',()=>{if(!BUSY){SFX.page();$('gal').hidden=true;}});
  $('gFrog').innerHTML='<svg viewBox="60 80 392 380">'+FROG+'</svg>';
  $('gVer').textContent=VERSION;
  for(const s of document.querySelectorAll('.strip'))s.addEventListener('wheel',e=>{s.scrollLeft+=e.deltaY||e.deltaX;},{passive:true});
  setTool(ST.tool,true);if(ST.tool!=='eraser')PEN=ST.tool;setColor(ST.col,true);
  inputInit();
}

/* ---------- the finger on the sheet ----------
   Only one finger paints. A touch that has not moved yet (a hand lying on the glass) gives way to the next touch;
   a touch that is painting keeps the sheet to itself until it lifts. A resting hand therefore leaves no mark. */
function inputInit(){
  const el=$('paper');let rect=null;
  const pos=e=>({x:(e.clientX-rect.left)*W/rect.width,y:(e.clientY-rect.top)*H/rect.height});
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();ac();
    if(BUSY||(e.pointerType==='mouse'&&e.button!==0)||drawing())return;
    rect=P.cv.getBoundingClientRect();const q=pos(e);
    IN.act={id:e.pointerId,x:q.x,y:q.y,cx:e.clientX,cy:e.clientY,t:e.timeStamp,far:0,draw:false,tool:ST.tool};
    try{el.setPointerCapture(e.pointerId);}catch(x){}
  });
  el.addEventListener('pointermove',e=>{
    const a=IN.act;if(!a||e.pointerId!==a.id)return;
    let evs=e.getCoalescedEvents?e.getCoalescedEvents():null;if(!evs||!evs.length)evs=[e];
    for(const v of evs){
      if(!a.draw){a.far=Math.max(a.far,Math.hypot(v.clientX-a.cx,v.clientY-a.cy));
        if(a.tool==='fill'||a.far<5)continue;
        a.draw=true;strokeBegin(a.x,a.y,a.tool,COLORS[ST.col],a.t);}
      const q=pos(v);strokeMove(q.x,q.y,v.timeStamp);}
  });
  const end=(e,lifted)=>{
    const a=IN.act;if(!a||e.pointerId!==a.id)return;IN.act=null;
    if(a.draw){strokeEnd();return;}
    if(!lifted||e.timeStamp-a.t>600||a.far>14)return;            // not a tap: a hand that lay there, or a touch the system took away
    if(a.tool==='fill'){if(fillAt(a.x,a.y,COLORS[ST.col]))SFX.fill();else SFX.nope();}
    else{strokeBegin(a.x,a.y,a.tool,COLORS[ST.col],a.t);strokeEnd();}
  };
  el.addEventListener('pointerup',e=>end(e,true));
  el.addEventListener('pointercancel',e=>end(e,false));
  el.addEventListener('lostpointercapture',e=>end(e,false));
}
function dropTouch(){if(drawing())strokeEnd();IN.act=null;}

/* ---------- the gallery: fresh sheets on top, the children's own pictures below ---------- */
let galUrls=[];
function tile(cls,src){const d=document.createElement('button');d.className='tile '+cls;
  if(src){const im=document.createElement('img');im.src=src;im.draggable=false;im.alt='';d.appendChild(im);}return d;}
async function galBuild(){
  for(const u of galUrls)URL.revokeObjectURL(u);galUrls=[];
  const top=$('gNew'),own=$('gPics');top.textContent='';own.textContent='';
  const blank=tile('new');blank.innerHTML=svgI(IC.sheet,44);blank.addEventListener('click',()=>newPic(''));top.appendChild(blank);
  for(const k of TPL.order){const t=tile('new',TPL.url[k]);t.addEventListener('click',()=>newPic(k));top.appendChild(t);}
  const kp=$('gKp'),xs=[...XT.values()].filter(x=>!x.gone&&x.thumb).sort((a,b)=>a.pos-b.pos);kp.textContent='';       // the templates the parents sent through KidsPad
  for(const x of xs){const u=URL.createObjectURL(x.thumb);galUrls.push(u);const t=tile('new',u);t.addEventListener('click',()=>newPic(x.id));kp.appendChild(t);}
  kp.hidden=!xs.length;$('gal').classList.toggle('kpt',xs.length>0);
  for(const rec of await DB.all()){
    if(!rec.thumb)continue;const u=URL.createObjectURL(rec.thumb);galUrls.push(u);
    const t=tile('pic'+(PIC&&rec.id===PIC.id?' cur':''),u);t.addEventListener('click',()=>openPic(rec));
    const del=document.createElement('span');del.className='del';del.innerHTML=svgI(IC.trash);t.appendChild(del);
    let timer=0;const stop=()=>{clearTimeout(timer);del.classList.remove('hold');};
    del.addEventListener('pointerdown',e=>{e.stopPropagation();if(BUSY)return;ac();del.classList.add('hold');
      timer=setTimeout(async()=>{stop();BUSY=true;SFX.del();await DB.del(rec.id);
        if(PIC&&PIC.id===rec.id){PIC={id:Date.now(),tpl:'',put:0};await loadSheet('',null);ST.cur=PIC.id;ST.curTpl='';stSave();}
        await galBuild();BUSY=false;},1500);});
    for(const ev of ['pointerup','pointerleave','pointercancel'])del.addEventListener(ev,stop);
    del.addEventListener('click',e=>e.stopPropagation());
    own.appendChild(t);}
}
async function galOpen(){
  if(BUSY)return;BUSY=true;SFX.open();
  try{await flush();await galBuild();$('gNew').scrollLeft=0;$('gKp').scrollLeft=0;$('gPics').scrollLeft=0;$('gal').hidden=false;}finally{BUSY=false;}
}
async function openPic(rec){
  if(BUSY)return;BUSY=true;SFX.page();
  try{await flush();if(!PIC||PIC.id!==rec.id){PIC={id:rec.id,tpl:rec.tpl||'',put:0};await loadSheet(PIC.tpl,rec.img);ST.cur=PIC.id;ST.curTpl=PIC.tpl;stSave();}
    $('gal').hidden=true;}finally{BUSY=false;}
}
async function newPic(tpl){
  if(BUSY)return;BUSY=true;SFX.page();
  try{await flush();PIC={id:Date.now(),tpl,put:0};await loadSheet(tpl,null);ST.cur=PIC.id;ST.curTpl=tpl;stSave();$('gal').hidden=true;}finally{BUSY=false;}
}
