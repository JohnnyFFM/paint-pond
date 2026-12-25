/* ---------- saving all the time, starting up ----------
   The app can be put away or closed at any moment, so every stroke is saved shortly after it ends,
   and at once when the app leaves the screen. There is no save button. */
let saveT=0,chain=Promise.resolve(),SEQ=0;
function flush(){clearTimeout(saveT);return chain=chain.then(doSave,doSave);}
async function doSave(){
  if(!P.dirty||!PIC)return;P.dirty=false;const pic=PIC,seq=++SEQ;
  try{const [img,thumb]=await Promise.all([toBlob(P.prev,'image/png'),toBlob(thumbCanvas(),'image/jpeg',.86)]);
    if(!img||!thumb)throw new Error('no picture');
    if(pic.put>seq)return;                                       // a newer state went out in the meantime (saveSync)
    pic.put=seq;await DB.put({id:pic.id,t:Date.now(),tpl:pic.tpl,img,thumb});
  }catch(e){if(pic===PIC)P.dirty=true;}
}
function saveSync(){                                              // when the app leaves the screen there is no time to wait
  dropTouch();if(!P.dirty||!PIC)return;P.dirty=false;clearTimeout(saveT);PIC.put=++SEQ;
  try{DB.put({id:PIC.id,t:Date.now(),tpl:PIC.tpl,img:urlBlob(P.prev.toDataURL('image/png')),thumb:urlBlob(thumbCanvas().toDataURL('image/jpeg',.86))});}
  catch(e){P.dirty=true;}
}

async function boot(){
  if(location.hash==='#icon'||location.hash==='#iconm'){document.body.className='icon';document.body.innerHTML=iconSvg(location.hash==='#iconm');return;}
  paintInit();uiInit();fit();
  window.addEventListener('resize',fit);
  if(window.ResizeObserver)new ResizeObserver(fit).observe($('stage'));
  for(const ev of ['contextmenu','dragstart','selectstart','gesturestart','dblclick'])document.addEventListener(ev,e=>e.preventDefault());
  document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault();},{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)saveSync();else kpAsk().then(kpTemplates);});
  window.addEventListener('pagehide',saveSync);
  window.addEventListener('blur',dropTouch);
  P.onchange=()=>{clearTimeout(saveT);saveT=setTimeout(flush,450);};

  await DB.open();
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
  for(const x of await DB.tAll())if(x&&x.id&&x.img)XT.set(x.id,x);         // templates that came from KidsPad earlier
  let rec=ST.cur?await DB.get(ST.cur):null;
  if(!rec&&!ST.cur){const all=await DB.all();rec=all[0]||null;}
  if(rec)PIC={id:rec.id,tpl:rec.tpl||'',put:0};
  else PIC={id:ST.cur||Date.now(),tpl:ST.cur?ST.curTpl||'':'',put:0};   // a sheet that was taken out but not painted on yet comes back empty
  await loadSheet(PIC.tpl,rec?rec.img:null);
  ST.cur=PIC.id;ST.curTpl=PIC.tpl;stSave();
  BUSY=false;document.body.classList.add('ready');kpAsk().then(kpTemplates);

  // new versions are fetched in the background and used from the next start on; the page never reloads by itself
  if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
boot();
