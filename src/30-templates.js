/* ---------- the colouring templates, drawn here as SVG ----------
   Every shape is filled white and outlined, and later shapes cover earlier ones, like stickers. That keeps every area closed.
   Drawn on 800 x 600; the sheet shows x = 25..775. Lines meant to reach the edge of the sheet run past it. */
const TPL=(()=>{
  const N=' fill="none"',D=' fill="'+LINE+'"';
  const c=(x,y,r,a)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+(a||'')+'/>';
  const e=(x,y,rx,ry,a)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+(a||'')+'/>';
  const p=(d,a)=>'<path d="'+d+'"'+(a||'')+'/>';
  const r=(x,y,w,h,rad,a)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(rad||0)+'"'+(a||'')+'/>';
  const mir=s=>s+'<g transform="translate(800,0) scale(-1,1)">'+s+'</g>';
  const clip=(id,shape,inner)=>'<clipPath id="'+id+'">'+shape+'</clipPath><g clip-path="url(#'+id+')">'+inner+'</g>';
  const sun=(x,y,rad)=>{let s='';for(let i=0;i<8;i++){const a=i*Math.PI/4,k=Math.cos(a),l=Math.sin(a);
    s+=p('M'+(x+k*(rad+14)).toFixed(1)+' '+(y+l*(rad+14)).toFixed(1)+' L'+(x+k*(rad+40)).toFixed(1)+' '+(y+l*(rad+40)).toFixed(1),N);}
    return s+c(x,y,rad);};
  const cloud=(x,y)=>'<g transform="translate('+x+','+y+')">'+p('M0 0 q-40 0 -40 -35 q0 -35 40 -35 q10 -40 55 -40 q45 0 55 40 q45 0 45 35 q0 35 -45 35Z')+'</g>';
  const star=(x,y,rad)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?rad*.45:rad;
    d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1);}return p(d+'Z');};
  const bird=(x,y)=>p('M'+x+' '+y+' q14 -18 28 0 q14 -18 28 0',N);

  const T={};
  T.fish=
    p('M-10 520 Q200 480 400 520 T810 520 V610 H-10Z')+
    p('M100 530 Q70 470 100 420 Q130 370 105 320 Q150 370 135 420 Q115 470 140 530Z')+
    p('M650 525 Q630 480 655 440 Q675 400 660 370 Q700 400 690 440 Q675 480 695 525Z')+
    p('M560 300 L700 200 Q670 300 700 400Z')+
    p('M330 190 Q400 100 500 200Z')+p('M360 410 Q400 480 460 400Z')+
    e(380,300,210,120)+
    p('M270 198 Q330 300 270 402',N)+p('M400 180 Q450 300 400 420',N)+p('M490 198 Q530 300 490 402',N)+
    p('M330 320 Q380 300 400 340 Q360 370 330 320Z')+
    c(232,270,22)+c(228,272,9,D)+p('M176 325 Q198 342 222 330',N)+
    c(120,180,22)+c(165,105,15)+c(105,85,10);

  T.butterfly=
    cloud(120,120)+cloud(600,150)+
    mir(p('M400 290 C330 120 130 90 120 220 C115 300 260 340 400 310Z')+p('M400 310 C300 320 180 360 200 450 C215 520 340 500 400 340Z')+
      c(225,215,38)+c(318,250,18)+c(275,430,27)+p('M392 182 Q372 120 332 112',N)+c(330,108,9))+
    e(400,325,22,95)+p('M380 300 H420 M379 340 H421 M383 380 H417',N)+c(400,208,30)+
    c(389,203,4,D)+c(411,203,4,D)+p('M388 217 Q400 228 412 217',N)+
    p('M-10 560 Q200 520 400 560 T810 560 V610 H-10Z');

  T.house=
    sun(680,105,50)+cloud(150,140)+
    p('M-10 470 Q400 430 810 470 V610 H-10Z')+p('M370 490 Q360 540 300 610 H510 Q450 540 440 490Z')+
    r(95,380,36,110)+c(113,320,78)+
    r(480,140,45,100)+r(240,260,320,230)+p('M205 272 L400 118 L595 272Z')+c(400,212,27)+p('M373 212 H427 M400 185 V239',N)+
    p('M370 490 V390 Q370 350 405 350 Q440 350 440 390 V490Z')+c(425,425,6,D)+
    r(270,300,70,70)+p('M305 300 V370 M270 335 H340',N)+r(470,300,70,70)+p('M505 300 V370 M470 335 H540',N)+
    c(650,470,22)+c(690,455,26)+c(725,472,20);

  T.flower=(()=>{let s=sun(130,110,48)+cloud(590,140)+p('M-10 520 Q400 470 810 520 V610 H-10Z')+
      p('M391 300 Q379 420 391 522 H411 Q399 420 411 300Z')+
      p('M394 440 Q300 380 245 430 Q305 490 394 440Z')+p('M406 410 Q500 340 560 390 Q500 455 406 410Z');
    for(let a=0;a<360;a+=45)s+='<g transform="rotate('+a+' 400 215)">'+e(400,118,42,62)+'</g>';
    return s+c(400,215,60)+c(380,203,6,D)+c(420,203,6,D)+p('M378 228 Q400 250 422 228',N)+
      p('M640 500 q-10 -45 0 -60 q10 15 0 60 M660 500 q5 -40 25 -50 q-5 25 -25 50 M620 500 q-5 -40 -25 -50 q5 25 25 50',N);})();

  T.rocket=(()=>{const body='M400 50 C330 120 320 250 335 440 H465 C480 250 470 120 400 50Z';
    return star(150,330,34)+star(660,120,40)+star(640,420,28)+star(250,90,22)+star(110,520,24)+
      c(140,150,58)+c(120,135,14)+c(160,170,10)+
      p('M350 440 Q335 520 400 585 Q465 520 450 440Z')+p('M376 440 Q370 500 400 540 Q430 500 424 440Z')+
      mir(p('M332 330 Q250 380 248 480 L336 432Z'))+
      p(body)+clip('rk',p(body),p('M290 175 Q400 140 510 175',N)+p('M290 392 H510',N))+
      c(400,265,44)+c(400,265,28);})();

  T.car=
    sun(130,105,48)+cloud(520,130)+
    p('M-10 480 Q200 300 420 480Z')+p('M330 480 Q590 330 810 480Z')+
    p('M-10 470 H810 V610 H-10Z')+r(50,535,90,18)+r(250,535,90,18)+r(450,535,90,18)+r(650,535,90,18)+
    p('M150 440 V370 Q150 340 190 335 L270 325 Q310 240 370 235 H500 Q560 240 600 330 L650 340 Q690 350 690 390 V440 Q690 455 675 455 H165 Q150 455 150 440Z')+
    p('M430 235 V455',N)+
    p('M295 325 Q325 265 372 260 H420 V325Z')+p('M440 260 H495 Q535 265 568 325 H440Z')+
    r(452,345,34,12,6)+e(668,382,13,18)+
    c(270,455,58)+c(270,455,24)+c(570,455,58)+c(570,455,24);

  T.cat=
    e(400,558,310,42)+
    c(160,505,52)+clip('ya',c(160,505,52),p('M100 480 Q160 520 220 470 M105 520 Q160 560 215 520 M130 450 Q150 520 140 570',N))+
    p('M520 470 Q640 480 630 380 Q625 330 590 340 Q570 350 585 380 Q600 430 520 430Z')+
    e(400,420,130,140)+e(400,450,70,90)+e(340,548,46,25)+e(460,548,46,25)+
    mir(p('M280 190 L270 70 L370 130Z')+p('M294 165 L290 102 L340 135Z'))+
    c(400,220,130)+
    mir(e(350,210,18,24)+e(350,214,8,14,D)+p('M330 262 L250 248 M330 278 L250 290',N))+
    p('M388 255 H412 L400 272Z')+p('M400 272 Q400 296 374 294 M400 272 Q400 296 426 294',N)+
    p('M400 96 V130 M370 104 L376 134 M430 104 L424 134',N);

  T.snail=
    sun(670,110,50)+cloud(160,130)+
    p('M-10 500 H810 V610 H-10Z')+
    p('M170 300 L150 222 M225 295 L242 216',N)+
    p('M140 500 Q110 500 120 440 L140 340 Q150 290 200 290 Q250 290 255 340 L260 420 Q500 440 640 430 Q720 440 735 500Z')+
    c(150,205,21)+c(146,205,8,D)+c(243,199,21)+c(239,199,8,D)+p('M150 395 Q178 418 205 395',N)+
    c(470,325,150)+c(480,337,100)+c(490,349,52)+
    p('M610 540 q-10 -40 0 -55 q10 15 0 55 M90 560 q-10 -40 0 -55 q10 15 0 55 M330 560 q-10 -40 0 -55 q10 15 0 55',N);

  T.boat=
    sun(665,115,50)+cloud(130,130)+bird(250,200)+bird(560,250)+
    r(396,80,10,272)+p('M406 82 L468 101 L406 120Z')+
    p('M416 125 L600 330 H416Z')+p('M386 150 L220 330 H386Z')+
    p('M190 350 H630 L570 470 H250Z')+c(320,385,14)+c(400,385,14)+c(480,385,14)+
    p('M-10 440 Q40 410 90 440 T190 440 T290 440 T390 440 T490 440 T590 440 T690 440 T790 440 T890 440 V610 H-10Z')+
    p('M-10 530 Q40 500 90 530 T190 530 T290 530 T390 530 T490 530 T590 530 T690 530 T790 530 T890 530',N);

  T.turtle=(()=>{const dome='M180 410 Q180 200 370 200 Q560 200 560 410Z';
    return sun(130,105,48)+cloud(560,130)+
      p('M-10 488 H810 V610 H-10Z')+
      p('M195 400 L140 432 L205 428Z')+r(245,400,62,92,26)+r(470,400,62,92,26)+
      p('M520 380 Q570 340 580 300 L640 360 Q590 420 520 420Z')+e(615,325,62,50)+
      p(dome)+clip('tu',p(dome),p('M320 290 L370 265 L420 290 V345 L370 370 L320 345Z')+
        p('M320 290 L200 230 M370 265 V170 M420 290 L540 230 M420 345 L510 430 M320 345 L230 430 M370 370 V430',N))+
      r(150,400,440,36,18)+
      c(635,312,9,D)+p('M628 346 Q648 356 664 342',N)+
      p('M700 545 q-10 -40 0 -55 q10 15 0 55 M90 550 q-10 -40 0 -55 q10 15 0 55',N);})();

  T.balloon=(()=>{const env='M400 60 C250 60 200 180 200 250 C200 340 320 400 350 440 H450 C480 400 600 340 600 250 C600 180 550 60 400 60Z';
    return sun(690,100,46)+cloud(120,170)+cloud(610,330)+bird(130,300)+bird(200,350)+
      p('M-10 560 Q200 510 400 560 T810 560 V610 H-10Z')+
      '<g transform="translate(48,18) scale(.88)">'+p(env)+
      clip('ba',p(env),p('M330 40 C260 150 280 330 370 460',N)+p('M470 40 C540 150 520 330 430 460',N))+
      r(350,440,100,22,6)+p('M360 462 L372 512 M440 462 L428 512',N)+p('M362 512 H438 L430 572 H370Z')+p('M366 540 H434',N)+'</g>';})();

  T.frog=
    sun(130,100,46)+
    p('M-10 420 Q40 395 90 420 T190 420 T290 420 T390 420 T490 420 T590 420 T690 420 T790 420 T890 420 V610 H-10Z')+
    r(668,250,10,200)+e(673,235,15,42)+r(718,300,10,150)+e(723,286,13,36)+
    e(400,505,290,62)+p('M440 525 L566 556',N)+
    '<g transform="rotate(-22 255 460)">'+e(255,460,72,40)+'</g><g transform="rotate(22 545 460)">'+e(545,460,72,40)+'</g>'+
    e(400,400,150,110)+e(400,425,95,75)+e(338,502,38,18)+e(462,502,38,18)+
    e(400,270,140,95)+
    mir(c(320,188,50)+c(323,192,22,D)+c(385,262,4,D))+
    p('M300 292 Q400 362 500 292',N)+
    c(610,130,13,D)+e(596,112,16,9)+e(626,112,16,9);

  const order=['fish','butterfly','house','flower','rocket','car','cat','snail','boat','turtle','balloon','frog'],svg={},url={};
  for(const k of order){svg[k]='<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 0 750 600" width="'+W+'" height="'+H+'"><g fill="#fff" stroke="'+LINE+'" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">'+T[k]+'</g></svg>';
    url[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg[k]);}
  return {order,svg,url};
})();

/* Templates that came from KidsPad (55-kidspad.js) live here: XT maps "kp:" + name to {id, type, rev, pos, img, thumb, gone}.
   img is the file as it arrived (SVG or PNG), thumb a small view for the picker. They are pictures like the built-in ones:
   the areas are found from the pixels, so any black-on-white line drawing works. gone = KidsPad no longer offers it;
   it is kept only as long as one of the child's pictures still colours it in. */
const XT=new Map();
const tplHas=k=>!!(TPL.svg[k]||XT.has(k));
function tplImage(k){return TPL.url[k]?loadImage(TPL.url[k]):blobImage(XT.get(k).img);}
/* draws a template onto a white sheet of w x h; a picture of another shape is fitted in whole, not stretched */
function tplDraw(c,im,w,h){
  const iw=im.naturalWidth||im.width||0,ih=im.naturalHeight||im.height||0;c.fillStyle='#fff';c.fillRect(0,0,w,h);
  if(!(iw>0&&ih>0)||Math.abs(iw/ih-w/h)<.01){c.drawImage(im,0,0,w,h);return;}
  const k=Math.min(w/iw,h/ih);c.drawImage(im,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k);
}
