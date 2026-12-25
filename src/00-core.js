'use strict';
/* Paint Pond: a painting app for small children. No text anywhere, everything is kept on the device. */
const VERSION='0.1.6',BUILT='2026-12-25 11:06 UTC';
const W=1500,H=1200;                    // the sheet in canvas pixels, whatever the screen
const $=id=>document.getElementById(id);
const COLORS=['#e53935','#fb8c00','#fdd835','#8bc34a','#2e7d32','#4fc3f7','#1e56c8','#8e44ad','#f06292','#f6c7a0','#7a4f35','#2b2b2b','#9e9e9e','#ffffff'];
const TOOLS={pencil:{w:8},marker:{w:26},brush:{w:60,live:1},eraser:{w:76},fill:{}};
const LINE='#3b2f2f';                   // outlines of the templates and of the symbols

/* what is remembered between starts besides the pictures: the open picture, the pen and the colour */
const ST={cur:0,tool:'marker',col:0};
try{Object.assign(ST,JSON.parse(localStorage.getItem('paintpond')||'{}'));}catch(e){}
if(!TOOLS[ST.tool])ST.tool='marker';if(!(ST.col>=0&&ST.col<COLORS.length))ST.col=0;
function stSave(){try{localStorage.setItem('paintpond',JSON.stringify(ST));}catch(e){}}

/* ---------- soft sounds, made in the browser ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC;}
function tone(f,d,o){const a=ac();if(!a||a.state!=='running')return;o=o||{};
  const t=a.currentTime+(o.at||0),os=a.createOscillator(),g=a.createGain();
  os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.vol||.12,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  os.connect(g);g.connect(a.destination);os.start(t);os.stop(t+d+.03);}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28,31];
const SFX={
  color(i){tone(392*Math.pow(2,SCALE[i%12]/12),.22,{type:'triangle',vol:.11});},
  tool(){tone(660,.09,{type:'triangle',vol:.09});tone(880,.1,{type:'triangle',vol:.07,at:.05});},
  fill(){tone(300,.26,{to:620,vol:.13});},
  undo(){tone(620,.2,{to:300,vol:.11});},
  nope(){tone(180,.12,{type:'triangle',vol:.07});},
  open(){tone(523,.12,{type:'triangle',vol:.08});tone(784,.16,{type:'triangle',vol:.08,at:.08});},
  page(){tone(784,.1,{type:'triangle',vol:.08});tone(523,.14,{type:'triangle',vol:.08,at:.07});},
  sent(){[523,659,784,1047].forEach((f,i)=>tone(f,.2,{type:'triangle',vol:.1,at:i*.09}));},
  del(){tone(400,.3,{to:110,type:'triangle',vol:.12});}
};
