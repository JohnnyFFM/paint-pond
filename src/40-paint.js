/* ---------- the sheet: colour layer, outlines on top, strokes, filling, undo ----------
   cv   the colour layer the child paints on (always opaque, white where nothing is)
   ln   the outlines of the template, lying on top, never painted on
   prev a copy of cv as it was before the stroke in progress: undo, filling and saving read from it, so cv itself is only drawn to */
const P={cv:null,ctx:null,ln:null,lctx:null,prev:null,pctx:null,ink:null,ictx:null,
  tpl:'',lab:null,box:null,masks:new Map(),undo:[],undoPx:0,dirty:false,s:null,onchange:null};
const UNDO_MAX=24,UNDO_PX=11e6;         // at most this many steps and this many saved pixels (4 bytes each)

function paintInit(){
  P.cv=$('paint');P.cv.width=W;P.cv.height=H;P.ctx=P.cv.getContext('2d',{alpha:false});
  P.ln=$('lines');P.ln.width=W;P.ln.height=H;P.lctx=P.ln.getContext('2d');
  P.prev=document.createElement('canvas');P.prev.width=W;P.prev.height=H;P.pctx=P.prev.getContext('2d',{alpha:false,willReadFrequently:true});
  P.ink=document.createElement('canvas');P.ictx=P.ink.getContext('2d');
  for(const c of [P.ctx,P.pctx]){c.fillStyle='#fff';c.fillRect(0,0,W,H);}
}
function loadImage(src){return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('image'));im.src=src;});}
async function blobImage(b){
  if(window.createImageBitmap)try{return await createImageBitmap(b);}catch(e){}
  const u=URL.createObjectURL(b);try{return await loadImage(u);}finally{setTimeout(()=>URL.revokeObjectURL(u),2000);}
}
function dropUndo(){for(const u of P.undo)u.cv.width=u.cv.height=0;P.undo=[];P.undoPx=0;}

/* Puts a picture on the sheet: tpl = template ('' for none), blob = the saved colour layer or null for a fresh sheet. */
async function loadSheet(tpl,blob){
  dropUndo();P.masks.clear();P.s=null;P.tpl=tplHas(tpl)?tpl:'';P.lab=null;P.box=null;P.dirty=false;
  let im=null,lines=null;if(blob)try{im=await blobImage(blob);}catch(e){}
  if(P.tpl)try{lines=await tplImage(P.tpl);}catch(e){P.tpl='';}                     // a template that cannot be read leaves a plain sheet
  P.pctx.fillStyle='#fff';P.pctx.fillRect(0,0,W,H);if(im)P.pctx.drawImage(im,0,0,W,H);
  P.ctx.drawImage(P.prev,0,0);
  P.lctx.clearRect(0,0,W,H);
  if(P.tpl){
    const o=document.createElement('canvas');o.width=W;o.height=H;const oc=o.getContext('2d',{willReadFrequently:true});
    tplDraw(oc,lines,W,H);
    const img=oc.getImageData(0,0,W,H),d=img.data,line=new Uint8Array(W*H);
    const lr=parseInt(LINE.slice(1,3),16),lg=parseInt(LINE.slice(3,5),16),lb=parseInt(LINE.slice(5,7),16),top=255-(lr*.3+lg*.59+lb*.11);
    for(let i=0,p=0;p<W*H;i+=4,p++){                        // white becomes clear, dark becomes outline
      const a=Math.min(255,d[i+3]*(255-(d[i]*.3+d[i+1]*.59+d[i+2]*.11))/top);
      d[i]=lr;d[i+1]=lg;d[i+2]=lb;d[i+3]=a;if(a>110)line[p]=1;}
    P.lctx.putImageData(img,0,0);
    const g=REG.label(line,W,H,160);P.lab=g.lab;P.box=g.box;o.width=o.height=0;
  }
}

/* the colour of one area as a picture: strokes drawn with it as their paint stay inside that area */
function areaInk(r,color){
  const b=P.box,x=b[r*4],y=b[r*4+1],w=b[r*4+2]-x+1,h=b[r*4+3]-y+1;
  let m=P.masks.get(r);
  if(!m){m=document.createElement('canvas');m.width=w;m.height=h;const mc=m.getContext('2d'),img=mc.createImageData(w,h),d=img.data,lab=P.lab;
    for(let j=0;j<h;j++){let p=(y+j)*W+x,i=j*w*4+3;for(let k=0;k<w;k++,p++,i+=4)if(lab[p]===r)d[i]=255;}
    mc.putImageData(img,0,0);
    if(P.masks.size>=6){const k=P.masks.keys().next().value;P.masks.get(k).width=0;P.masks.delete(k);}
    P.masks.set(r,m);}
  const c=P.ictx;P.ink.width=w;P.ink.height=h;c.drawImage(m,0,0);c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,w,h);
  return {x,y,w,h};
}
function areaAt(x,y){return P.lab?P.lab[Math.min(H-1,Math.max(0,y|0))*W+Math.min(W-1,Math.max(0,x|0))]:0;}

/* ---------- strokes ---------- */
function strokeBegin(x,y,tool,color,t){
  const T=TOOLS[tool],col=tool==='eraser'?'#fff':color,c=P.ctx,r=areaAt(x,y);
  const s=P.s={w:T.w,cur:T.w,live:!!T.live,ox:0,oy:0,lx:x,ly:y,mx:x,my:y,t:t||0,moved:false,x0:x,y0:y,x1:x,y1:y};
  c.lineCap='round';c.lineJoin='round';
  if(r){const a=areaInk(r,col);s.ox=a.x;s.oy=a.y;c.setTransform(1,0,0,1,a.x,a.y);c.strokeStyle=c.fillStyle=c.createPattern(P.ink,'no-repeat');}
  else c.strokeStyle=c.fillStyle=col;
}
function strokeMove(x,y,t){
  const s=P.s;if(!s)return;const dx=x-s.lx,dy=y-s.ly,d=Math.hypot(dx,dy);if(d<1.5)return;
  if(s.live){const v=d/Math.max(1,(t||0)-s.t),aim=s.w*(1.12-.62*Math.min(1,v/3.2));s.cur+=(aim-s.cur)*.25;}   // the brush thins out when it is fast
  const nx=(s.lx+x)/2,ny=(s.ly+y)/2,c=P.ctx;
  c.lineWidth=s.cur;c.beginPath();c.moveTo(s.mx-s.ox,s.my-s.oy);c.quadraticCurveTo(s.lx-s.ox,s.ly-s.oy,nx-s.ox,ny-s.oy);c.stroke();
  s.mx=nx;s.my=ny;s.lx=x;s.ly=y;s.t=t||0;s.moved=true;
  if(x<s.x0)s.x0=x;if(x>s.x1)s.x1=x;if(y<s.y0)s.y0=y;if(y>s.y1)s.y1=y;
}
function strokeEnd(){
  const s=P.s;if(!s)return;const c=P.ctx;P.s=null;
  if(s.moved){c.lineWidth=s.cur;c.beginPath();c.moveTo(s.mx-s.ox,s.my-s.oy);c.lineTo(s.lx-s.ox,s.ly-s.oy);c.stroke();}
  else{c.beginPath();c.arc(s.lx-s.ox,s.ly-s.oy,s.w/2,0,7);c.fill();}                                             // a tap leaves a dot
  c.setTransform(1,0,0,1,0,0);
  const m=s.w*.6+3;commit(s.x0-m,s.y0-m,s.x1+m,s.y1+m,false);
}

/* Keeps how the part x0,y0..x1,y1 looked before (for undo), then brings prev up to date.
   fromPrev: the change was made in prev and has to be shown on cv; otherwise it was drawn on cv. */
function commit(x0,y0,x1,y1,fromPrev,before){
  x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(W,Math.ceil(x1));y1=Math.min(H,Math.ceil(y1));
  const w=x1-x0,h=y1-y0;if(w<=0||h<=0)return;
  if(before)before.x=x0,before.y=y0;
  else{before={x:x0,y:y0,cv:document.createElement('canvas')};before.cv.width=w;before.cv.height=h;
    before.cv.getContext('2d',{alpha:false}).drawImage(P.prev,x0,y0,w,h,0,0,w,h);}
  P.undo.push(before);P.undoPx+=w*h;
  while(P.undo.length>1&&(P.undo.length>UNDO_MAX||P.undoPx>UNDO_PX)){const u=P.undo.shift();P.undoPx-=u.cv.width*u.cv.height;u.cv.width=u.cv.height=0;}
  if(fromPrev)P.ctx.drawImage(P.prev,x0,y0,w,h,x0,y0,w,h);else P.pctx.drawImage(P.cv,x0,y0,w,h,x0,y0,w,h);
  P.dirty=true;if(P.onchange)P.onchange();
}
function snap(x0,y0,w,h){const cv=document.createElement('canvas');cv.width=w;cv.height=h;cv.getContext('2d',{alpha:false}).drawImage(P.prev,x0,y0,w,h,0,0,w,h);return {x:x0,y:y0,cv};}
function undoStep(){
  const u=P.undo.pop();if(!u)return false;
  P.undoPx-=u.cv.width*u.cv.height;P.ctx.drawImage(u.cv,u.x,u.y);P.pctx.drawImage(u.cv,u.x,u.y);u.cv.width=u.cv.height=0;
  P.dirty=true;if(P.onchange)P.onchange();return true;
}

/* Filling: on a template the whole area between the outlines, on a free drawing everything of about the same colour that hangs together. */
function fillAt(x,y,color){
  x=Math.min(W-1,Math.max(0,x|0));y=Math.min(H-1,Math.max(0,y|0));
  const r=areaAt(x,y);
  if(r){const a=areaInk(r,color);P.ctx.drawImage(P.ink,a.x,a.y);commit(a.x,a.y,a.x+a.w,a.y+a.h,false);return true;}
  const img=P.pctx.getImageData(0,0,W,H),d=img.data,s=(y*W+x)*4;
  const cr=parseInt(color.slice(1,3),16),cg=parseInt(color.slice(3,5),16),cb=parseInt(color.slice(5,7),16);
  if(Math.abs(d[s]-cr)+Math.abs(d[s+1]-cg)+Math.abs(d[s+2]-cb)<12)return false;                               // already that colour
  const f=REG.flood(d,W,H,x,y,96,2),w=f.x1-f.x0+1,h=f.y1-f.y0+1,before=snap(f.x0,f.y0,w,h),m=f.mask;
  for(let j=f.y0;j<=f.y1;j++){let p=j*W+f.x0,i=p*4;for(let k=0;k<w;k++,p++,i+=4)if(m[p]){d[i]=cr;d[i+1]=cg;d[i+2]=cb;}}
  P.pctx.putImageData(img,0,0,f.x0,f.y0,w,h);
  commit(f.x0,f.y0,f.x1+1,f.y1+1,true,before);return true;
}

/* ---------- what gets saved ---------- */
function thumbCanvas(){const t=document.createElement('canvas');t.width=400;t.height=320;const c=t.getContext('2d',{alpha:false});
  c.imageSmoothingQuality='high';c.drawImage(P.prev,0,0,400,320);c.drawImage(P.ln,0,0,400,320);return t;}
const toBlob=(cv,type,q)=>new Promise(res=>cv.toBlob(res,type,q));
function urlBlob(u){const i=u.indexOf(','),bin=atob(u.slice(i+1)),a=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);
  return new Blob([a],{type:u.slice(5,u.indexOf(';'))});}
