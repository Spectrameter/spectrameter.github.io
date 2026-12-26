"use strict";
// The original collection and the audio-driven Aurora share the drop palette.
// The host owns time and scheduling: this module only paints supplied native frames.
// Slot 20 now has its own material and never schedules a crossfade.
const irisChapters=[15,11,12,20];
const originalArt = (() => {
let chapterID=0,drawBrick,drawAtelier;
const ramp=x=>{x=fit(x);return x*x*(3-2*x)};
/* Original physical brick instrument and cut-paper jazz portrait. No external assets. */
(() => {
'use strict';
const TAU=Math.PI*2;
const clamp=v=>Math.max(0,Math.min(1,+v||0));
function poly(c,pts,fill,stroke,width=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill,stroke,lw=1){c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke();}}
function line(c,pts,col,width=1){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=col;c.lineWidth=width;c.stroke();}
let paper,paperInk;
function grain(c,w,h,alpha=.08){if(!paper){paper=document.createElement('canvas');paper.width=paper.height=160;const p=paper.getContext('2d'),im=p.createImageData(160,160);for(let i=0;i<im.data.length;i+=4){let j=i/4;let v=((j*16807+((j*j)%137)*48271)%127);im.data[i]=75;im.data[i+1]=51;im.data[i+2]=29;im.data[i+3]=v<35?65:0;}p.putImageData(im,0,0);}paperInk||=c.createPattern(paper,'repeat');c.save();c.globalAlpha=alpha;c.fillStyle=paperInk;c.fillRect(0,0,w,h);c.restore();}
drawBrick=function(c,w,h,a={}){
 // Only the towers, cones, pads, lamps and needles move; the cabinet itself is a plate.
 const low=clamp(a.low),mid=clamp(a.mid),high=clamp(a.high),hit=clamp(a.hit),spark=clamp(a.spark),snap=clamp(a.snap);
 // By day on a warm white table, by night on a deep blue one: darker sides, a cool light along the edges, brighter lamps.
 const night=!state.light,own=night?'night ':'',k=night?{
  table:['#1d2838','#121924'],mat:['#0a0f17','#101823','#2c3d55'],outline:['#04070c55','#04070c66','#b4d4ff5c'],edge:'#a9ceff70',studShade:'#0a06033d',stud:'#d6e6ff70',foot:'#04070c59',
  yellow:['#f3c742','#cb9120','#8d5816'],red:['#f3745b','#c9452f','#852720'],blue:['#6397c6','#2f6492','#1c3d61'],ivory:['#f7ebca','#cdbd97','#8c7e5f'],teal:['#52b49c','#1f7f6c','#124c42'],ink:['#3d4759','#2a3648','#1a2330'],
  plate:'#efc24d',lip:'#94641a',panels:['#d8543d','#3a7093'],ring:['#7d5519','#131b24','#465159'],screw:['#f1e6c8','#4c483f'],bezel:'#ddd2b0',screen:'#0d1c20',dial:['#94641a','#f7ecd0','#b5a784'],
  cone:['#a3b0b8','#4d5b67','#1b242f'],coneLines:['#0b131d','#a9bccb66'],caps:['#ffb077','#a4e0ec'],shine:'#ffffff38',lamps:['#21393c','#8ff2cd','#ffd86a'],needle:'#2c3947',pad:['#fffbe0','#ffffff66'],grain:.03
 }:{
  table:['#f4eee3','#e4dac8'],mat:['#d5cbbb','#e9dfcd','#d1c4ae'],outline:['#473b301a','#473b3024','#ffffff55'],edge:'#ffffff38',studShade:'#46302125',stud:'#ffffff65',foot:'#4f40221b',
  yellow:['#f3ca45','#dfaa2d','#b98420'],red:['#f47a62','#dd513c','#ac392e'],blue:['#6f9dc4','#3d729e','#2e527a'],ivory:['#fff5d9','#e4d7b7','#c0b18e'],teal:['#5bb6a0','#278f7b','#1d695b'],ink:['#4c5360','#303744','#202733'],
  plate:'#f6d264',lip:'#c98b21',panels:['#e3654d','#4b819f'],ring:['#a97627','#202b35','#515c63'],screw:['#ede4cb','#5c584e'],bezel:'#e9e2c7',screen:'#243b40',dial:['#c98b21','#f7efda','#c4b99e'],
  cone:['#899297','#47535d','#222c38'],coneLines:['#111c2a','#81909a55'],caps:['#eea16e','#8fbec8'],shine:'#ffffff27',lamps:['#39504f','#80c9af','#f5c459'],needle:'#465462',pad:['#fff2b9','#ffffff55'],grain:.055
 };
 c.save();const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,k.table[0]);bg.addColorStop(1,k.table[1]);c.fillStyle=bg;c.fillRect(0,0,w,h);
 const s=Math.min(w/946,h/625);c.translate(w/2,h/2);c.scale(s,s);c.translate(-12,13);
 // A softly lit stage, with a printed circular mat anchoring the assembly.
 ellipse(c,12,169,391,105,k.mat[0]);ellipse(c,6,157,389,102,k.mat[1]);ellipse(c,6,157,346,82,null,k.mat[2],1.5);
 if(night)plate(c,'night mat',-385,50,790,216,c=>{
  // The mat catches the cool light on its near rim; the cabinet stands in its own soft shadow.
  const rim=c.createLinearGradient(0,162,0,240);rim.addColorStop(0,'#6f93c400');rim.addColorStop(1,'#6f93c45c');
  c.beginPath();c.ellipse(6,157,389,102,0,0,Math.PI);c.strokeStyle=rim;c.lineWidth=1.4;c.stroke();
  c.save();c.translate(34,168);c.scale(1,.215);const s=c.createRadialGradient(0,0,120,0,0,335);s.addColorStop(0,'#03060be0');s.addColorStop(.55,'#03060ba0');s.addColorStop(1,'#03060b00');ellipse(c,0,0,335,335,s);c.restore()
 });
 else{c.save();c.filter='blur(19px)';ellipse(c,34,168,290,60,'#786a5549');c.restore()}
 const P=(x,y,z)=>[(x-y)*.86,(x+y)*.37-z+77];
 function brick(c,x,y,z,dx,dy,dz,colors,studs=true){
  const A=P(x,y,z+dz),B=P(x+dx,y,z+dz),D=P(x,y+dy,z+dz),C=P(x+dx,y+dy,z+dz);
  poly(c,[B,P(x+dx,y,z),P(x+dx,y+dy,z),C],colors[2],k.outline[0],.7);
  poly(c,[D,C,P(x+dx,y+dy,z),P(x,y+dy,z)],colors[1],k.outline[1],.7);
  poly(c,[A,B,C,D],colors[0],k.outline[2],1);
  line(c,[D,C,B],k.edge,1.2);
  if(night&&colors!==ink)line(c,[B,P(x+dx,y,z)],k.edge,1.5);
  if(studs){const nx=Math.max(1,Math.round(dx/36)),ny=Math.max(1,Math.round(dy/36));for(let iy=0;iy<ny;iy++)for(let ix=0;ix<nx;ix++){
   const q=P(x+(ix+.5)*dx/nx,y+(iy+.5)*dy/ny,z+dz),rx=Math.min(11,dx/nx*.28),ry=rx*.47;
   ellipse(c,q[0]+2,q[1]+2,rx+2,ry+1,k.studShade);
   c.beginPath();c.ellipse(q[0],q[1]-3,rx,ry,0,0,Math.PI);c.lineTo(q[0]-rx,q[1]+1);c.ellipse(q[0],q[1]+1,rx,ry,0,Math.PI,0,true);c.closePath();c.fillStyle=colors[2];c.fill();
   ellipse(c,q[0],q[1]-4,rx,ry,colors[0],k.stud,.7);
   c.beginPath();c.ellipse(q[0]-1,q[1]-4.5,rx-2,Math.max(1,ry-1),0,Math.PI*1.05,Math.PI*1.7);c.strokeStyle=k.stud;c.lineWidth=.8;c.stroke();
  }}
 }
 const {yellow,red,blue,ivory,teal,ink}=k;
 // Two physical three-band meters. Thin layers stack above their matching sockets.
 for(const side of [-1,1]){
  const x0=side===1?213:-417,y0=side===1?-155:-22;
  const foot=P(x0+63,y0+26,0);ellipse(c,foot[0]+8,foot[1]+4,81,22,k.foot);
  brick(c,x0-5,y0-3,-7,137,48,13,ivory,false);
  for(let j=0;j<3;j++){
   const f=side>0?2-j:j;
   const level=[.56*low*low+.44*hit,.65*mid*mid+.35*snap,.62*high*high+.38*spark][f];
   const d=x0+j*44, layers=1+Math.min(8,Math.round((a.lift==null?level:.60*a.lift+.50*level)*8.5));
   const inks=side<0?[blue,teal,ivory]:[teal,yellow,red];
   plate(c,own+'tower'+d+'/'+layers,(d-y0-39)*.86-3,(d+y0)*.37-layers*16+59,74,layers*16+54,c=>{
    for(let m=0;m<layers;m++){
     const pal=m===layers-1&&layers>5?red:inks[Math.min(2,Math.floor(m/3))];
     brick(c,d,y0,6+m*16,39,39,15.6,pal,m===layers-1)
    }
   })
  }
 }
 // Printed front plates live in the same physical plane as their brick cabinet.
 function front(c,fn){c.save();const q=P(0,72.6,43);c.transform(.86,.37,0,-1,q[0],q[1]);fn();c.restore();}
 plate(c,own+'cabinet',-386,-304,718,552,c=>{
  // Four feet and a stout interlocking chassis.
  brick(c,-219,-67,-4,72,72,28,ink,false);brick(c,139,-67,-4,72,72,28,ink,false);brick(c,-219,80,-4,72,36,28,ink,false);brick(c,139,80,-4,72,36,28,ink,false);
  brick(c,-234,-81,22,468,216,21,blue,true);
  brick(c,-216,-72,43,432,144,173,yellow,true);
  // Behind the roof: a handle built from toy blocks, not an impossible floating arch.
  brick(c,-105,-55,216,36,36,62,red,true);brick(c,69,-55,216,36,36,62,red,true);brick(c,-105,-55,278,210,36,29,red,true);
  brick(c,-216,-72,216,72,72,25,ivory,true);brick(c,144,-72,216,72,72,25,teal,true);
  front(c,()=>{
   c.fillStyle=k.plate;c.fillRect(-212,4,424,160);
   c.fillStyle=k.lip;c.fillRect(-214,0,428,5);
   for(const x of [-145,145]){
    c.fillStyle=k.panels[x<0?0:1];c.fillRect(x-61,13,122,143);
    ellipse(c,x,81,54,54,k.ring[0]);ellipse(c,x-1,83,53,53,k.ring[1]);ellipse(c,x-2,85,47,47,k.ring[2]);
    for(const xx of [-53,53])for(const yy of [22,145]){ellipse(c,x+xx,yy,2,2,k.screw[0]);line(c,[[x+xx-1,yy],[x+xx+1,yy]],k.screw[1],.8);}
   }
   c.fillStyle=k.bezel;c.fillRect(-67,66,134,90);c.fillStyle=k.screen;c.fillRect(-58,83,116,63);
   for(const x of [-38,38]){ellipse(c,x,34,19,19,k.dial[0]);ellipse(c,x-1,36,17,17,k.dial[1]);ellipse(c,x-1,36,12,12,null,k.dial[2],1);}
  });
  brick(c,-198,80,43,396,54,15,ivory,false);
  // A small detachable shaker and two neat loose bricks establish scale.
  brick(c,280,9,0,72,36,25,red,true);brick(c,280,9,25,36,36,23,ivory,true);
  brick(c,-278,92,0,36,72,25,teal,true);
 });
 front(c,()=>{
  for(const x of [-145,145]){
   const r=38+hit*6.5;
   const g=c.createRadialGradient(x-9,95,3,x,84,r);g.addColorStop(0,k.cone[0]);g.addColorStop(.6,k.cone[1]);g.addColorStop(1,k.cone[2]);ellipse(c,x,84,r,r,g);
   ellipse(c,x,84,r-5,r-5,null,k.coneLines[0],2);ellipse(c,x,84,r-8,r-8,null,k.coneLines[1],1);
   ellipse(c,x,84,14+hit*10,14+hit*10,k.caps[x<0?0:1]);ellipse(c,x-3,89,10,7,k.shine);
  }
  for(const [ink,shown] of [[k.lamps[0],(j,v)=>j>=v],[k.lamps[1],(j,v)=>j<v&&j<5],[k.lamps[2],(j,v)=>j<v&&j>4]]){
   c.beginPath();for(let i=0;i<12;i++)for(let j=0;j<6;j++)if(shown(j,(i<4?low:i<8?mid:high)*6))c.rect(-50+i*8.5,89+j*8,5,5);
   c.fillStyle=ink;c.fill()
  }
  // Two fixed knobs whose dial angle follows band energy.
  [-38,38].forEach((x,i)=>{const th=(-.75+(i?mid:low)*1.5)*Math.PI;line(c,[[x,36],[x+Math.cos(th)*11,36+Math.sin(th)*11]],k.needle,3);});
 });
 // Front sequencer deck, with physically depressed pads driven by transients.
 for(const [from,to,pal,activity] of [[0,4,red,hit],[4,7,teal,snap],[7,10,yellow,spark]])
  plate(c,own+'pads'+from+(activity>.2),(from*38-311)*.86-3,(from*38-102)*.37+4,(to-from)*32.7+58,(to-from)*14.1+34,c=>{
   for(let i=from;i<to;i++){
    brick(c,-190+i*38,88,62,31,33,8,pal,false);
    const q=P(-174+i*38,104,70);ellipse(c,q[0],q[1],3,1.4,k.pad[activity>.2?0:1]);
   }
  },0,activity*8);
 c.restore();grain(c,w,h,k.grain);
};
drawAtelier=function(c,w,h,a={}){
 const low=clamp(a.low),mid=clamp(a.mid),high=clamp(a.high),hit=clamp(a.hit),spark=clamp(a.spark),snap=clamp(a.snap),t=+a.t||0;
 // By day on cream paper, by night on charcoal under a lamp: black lines that would vanish there are drawn in cream (rim).
 const night=!state.light,k=night?{
  ground:'#202126',shade:'#34363f',wall:'#96631f',light:'#dfa741',table:['#932f22','#75231b'],moon:'#f0ddaa',hatch:'#5f86bd',arcs:['#d99a35','#f0d99c'],
  coat:'#111216',shirt:'#e0cfa6',check:'#23292c',lapel:'#2c3f45',hair:'#34373d',shine:'#efe0bd',nose:'#bd8a3f',eyes:['#f7ebcd','#cfdcc6'],lips:['#a03424','#d07d58'],crease:'#8d6739',bead:'#e06a40',
  body:['#e0b356','#96601f'],fret:'#c9bb9a',hole:'#efcb78',strings:['#fbe5a6','#efe6cb'],scratch:'#8a5a24',glass:'#e6c987',seams:['#efddab','#ffe6a000','#7f9184'],rim:'#ecdcb6'
 }:{
  ground:'#e8ddc6',shade:'#cbbda2',wall:'#d7a649',light:'#e1b85f',table:['#b74636','#a23c32'],moon:'#e9d7aa',hatch:'#5575a1',arcs:['#db9c3e','#f4dfab'],
  coat:'#242728',shirt:'#e6ddc6',check:'#323a3a',lapel:'#374847',hair:'#404344',shine:'#e8dbc0',nose:'#d0a660',eyes:['#f9f0d9','#d9e2cb'],lips:['#af4231','#d38866'],crease:'#a37e53',bead:'#dd6845',
  body:['#e6c373','#b47c33'],fret:'#c4b99e',hole:'#f0d38c',strings:['#f7e3ad','#eee6cc'],scratch:'#9b6a32',glass:'#e4cf99',seams:['#ebceac','#f5d78e','#708177'],rim:'#242728'
 };
 c.save();c.fillStyle=k.ground;c.fillRect(0,0,w,h);
 const s=Math.min(w/1060,h/610);c.translate(w/2,h/2);c.scale(s,s);c.translate(-530,-305);
 const [ink,paperColor,blue,red,gold,green]=night?['#111216','#f0dfb8','#21509c','#c64a30','#cc9231','#3d7a6d']:['#242728','#f3e6c8','#254f8e','#c95239','#ce9b3f','#47746b'],rim=k.rim;
 // A deliberately asymmetric arrangement of torn planes, a night window and a table.
 poly(c,[[94,71],[457,40],[476,487],[74,505]],k.shade);
 poly(c,[[80,57],[446,48],[430,487],[91,481]],blue);
 poly(c,[[576,76],[922,63],[952,477],[606,500]],k.wall);
 poly(c,[[583,94],[888,82],[868,352],[604,385]],k.light);
 poly(c,[[108,440],[860,395],[964,544],[163,563]],k.table[0]);
 poly(c,[[109,440],[422,416],[455,557],[163,563]],k.table[1]);
 if(night){
  // The lamp over the table: its light falls on the wall and lies on the red cloth. Three cut stars for the window.
  poly(c,[[572,421],[860,395],[938,506],[640,536]],'#c04a31');
  poly(c,[[716,98],[757,96],[868,352],[646,380]],'#ecbc5c');
  line(c,[[742,-900],[738,30]],rim,1.6);
  poly(c,[[712,31],[764,28],[806,83],[664,90]],green);poly(c,[[737,29],[764,28],[806,83],[741,87]],'#2b5a52');poly(c,[[704,88],[766,85],[757,98],[716,100]],'#fff0bd');
  for(const [x,y,r] of [[272,88,7],[222,322,6],[205,70,4]])poly(c,[[x,y-r],[x+r*.3,y-r*.2],[x+r,y+1],[x+r*.2,y+r*.3],[x-1,y+r],[x-r*.3,y+r*.2],[x-r,y],[x-r*.2,y-r*.3]],k.moon);
 }
 // A moon sliver and tightly spaced marks in the blue window.
 ellipse(c,157,123,28,28,k.moon);ellipse(c,169,114,27,27,blue);
 for(let i=0;i<8;i++)line(c,[[112+i*8,283],[112+i*8,360+i*2]],k.hatch,1.2);
 // The paper shapes open from the string hand. Their tips respond to separate bands.
 for(let i=0;i<8;i++){
  const q=(i-3.5)*.178-.38,r=69+85*(i%2?high:mid)+96*(i%2?spark:snap);
  const x=735,y=313;
  poly(c,[[x,y],[x+r*Math.cos(q),y+r*Math.sin(q)],[x+(r-8)*Math.cos(q+.105),y+(r-8)*Math.sin(q+.105)]],[red,paperColor,blue,green][i%4])
 }
 for(let i=0;i<4;i++){
  const radius=39+22*i+23*hit+9*low;
  c.beginPath();c.arc(158,123,radius,.28,1.98);c.lineWidth=i===1?4:1.8;c.strokeStyle=i===2?k.arcs[0]:k.arcs[1];c.stroke()
 }
 // Cropped coat: black and white checks are bounded by a single tailored plane.
 poly(c,[[337,330],[464,314],[581,380],[622,549],[233,550],[264,398]],ink,night&&rim,2.2);
 poly(c,[[336,345],[401,374],[365,547],[242,547],[272,402]],k.shirt);
 c.save();poly(c,[[336,345],[401,374],[365,547],[242,547],[272,402]],null);c.clip();
 for(let y=360;y<550;y+=21)for(let x=244;x<405;x+=21)if((Math.floor(x/21)+Math.floor(y/21))%2===0){c.fillStyle=k.check;c.fillRect(x,y,10,10);}c.restore();
 poly(c,[[400,374],[446,351],[493,422],[465,548],[365,548]],green);
 poly(c,[[442,355],[475,339],[564,391],[598,542],[493,541]],k.lapel);
 poly(c,[[357,306],[447,295],[468,359],[407,395],[366,357]],gold);
 line(c,[[388,331],[409,369],[438,349]],ink,3);
 // Main head: two simultaneous viewpoints, joined by one carved nose.
 poly(c,[[305,123],[368,76],[447,97],[493,162],[468,276],[420,336],[339,313],[296,244]],paperColor);
 poly(c,[[394,94],[447,97],[493,162],[468,276],[420,336],[394,282],[410,205]],red);
 poly(c,[[305,123],[331,111],[342,190],[306,231],[296,244],[283,189]],gold);
 poly(c,[[316,117],[364,70],[438,79],[489,125],[484,174],[446,142],[402,123],[370,143],[349,123]],ink,night&&rim,2);
 poly(c,[[371,79],[410,69],[449,89],[414,106]],k.hair,night&&rim,2);
 line(c,[[328,107],[367,88],[391,94]],k.shine,2);
 // Ear, profile brow, and angular nose.
 poly(c,[[475,179],[506,174],[516,208],[494,246],[473,237]],gold,rim,2);
 line(c,[[488,191],[502,193],[498,218],[487,216]],ink,2.5);
 poly(c,[[389,151],[417,183],[399,227],[424,240],[393,249],[374,231]],k.nose);
 line(c,[[393,163],[384,221],[406,237],[392,240]],ink,3.5);
 // Almond eye drawn as unequal brush curves. Pupils articulate only with the melody.
 c.save();c.translate(347,183);c.rotate(-.13);c.beginPath();c.moveTo(-34,0);c.bezierCurveTo(-11,-19,13,-19,31,-1);c.bezierCurveTo(13,11,-14,14,-34,0);c.fillStyle=k.eyes[0];c.fill();c.strokeStyle=ink;c.lineWidth=3;c.stroke();ellipse(c,1+snap*4,0,7,10,ink);line(c,[[-35,-17],[-7,-28],[27,-19]],ink,5);c.restore();
 c.save();c.translate(446,181);c.rotate(.15);poly(c,[[-25,-5],[-3,-17],[24,-3],[7,12],[-18,9]],k.eyes[1],ink,2.5);ellipse(c,1,0,6,9,ink);line(c,[[-24,-22],[2,-29],[22,-18]],ink,4);c.restore();
 // The mouth opens with the bass; its two lip planes stay attached to the face.
 const mouth=3+mid*7+snap*7;
 poly(c,[[353,273],[379,263],[404,274],[381,280+mouth],[355,282+mouth]],ink);
 poly(c,[[355,272],[380,268],[399,274],[376,275]],k.lips[0]);
 poly(c,[[358,284+mouth],[382,281+mouth],[399,276],[384,292+mouth]],k.lips[1]);
 line(c,[[328,227],[336,246],[350,250]],k.crease,2);
 // Red earring: one fixed pivot, a restrained bright transient at its lower bead.
 line(c,[[497,232],[497,265]],rim,2);ellipse(c,497,273,8+spark*2,12,k.bead,rim,2);
 // The instrument is an invented angular guitar, all parts turn together.
 c.save();c.translate(664,386);c.rotate(-.12-snap*.046-.11*(a.lift??0));
 poly(c,[[-80,-49],[-47,-97],[3,-92],[38,-53],[59,-17],[77,35],[47,95],[-26,115],[-104,82],[-125,26]],ink,night&&rim,2.2);
 poly(c,[[-86,-44],[-46,-87],[1,-81],[26,-44],[47,-13],[63,33],[37,82],[-28,101],[-91,73],[-112,23]],gold);
 poly(c,[[-86,-44],[-46,-87],[-25,-32],[-41,29],[-91,73],[-112,23]],k.body[0]);
 poly(c,[[0,-82],[26,-44],[47,-13],[63,33],[37,82],[2,42],[-13,-13]],k.body[1]);
 // Tall fretboard crosses the ochre window.
 poly(c,[[-14,-25],[38,-217],[65,-211],[15,-10]],ink,night&&rim,1.6);
 poly(c,[[38,-217],[39,-254],[82,-242],[65,-211]],green,rim,2);
 for(let i=0;i<4;i++){ellipse(c,35+i*8,-248+i*3,3.3,3.3,paperColor);}
 for(let i=0;i<9;i++){const yy=-200+i*18,x=34-(i*4.5);line(c,[[x,yy],[x+21,yy+5]],k.fret,1);}
 ellipse(c,-22,8,24+hit*1.5,29+hit*1.5,ink);ellipse(c,-22,8,28,33,null,k.hole,2);
 poly(c,[[-51,58],[4,67],[1,76],[-55,67]],ink);
 // High frequencies make the actual strings vibrate around their anchors.
 for(let i=0;i<5;i++){const x=-37+i*7;c.beginPath();c.moveTo(43+i*3,-233);c.lineTo(x+18,-18);c.quadraticCurveTo(x+10+Math.sin(t*29+i)*high*2.8,24,x,65+i);c.strokeStyle=i%2?k.strings[0]:k.strings[1];c.lineWidth=.8;c.stroke();}
 line(c,[[-84,40],[-70,49],[-75,65]],k.scratch,2);
 c.restore();
 // The player's hands. Fingers pivot a few degrees on an onset instead of waving.
 c.save();c.translate(515,375);c.rotate(-.12*mid+.27*snap);c.translate(74,13);
 poly(c,[[-87,-18],[-43,-39],[-15,-14],[22,-9],[38,5],[31,18],[-13,9],[-30,25],[-71,14]],paperColor,ink,2.5);
 line(c,[[-19,-10],[17,4],[30,5]],ink,2);line(c,[[-24,1],[10,13]],ink,2);line(c,[[-43,-28],[-29,-5],[-30,12]],ink,2);c.restore();
 poly(c,[[707,219],[724,194],[751,188],[769,201],[757,216],[740,212],[733,237]],paperColor,ink,2.5);
 line(c,[[738,201],[748,211],[754,205]],ink,2);line(c,[[748,193],[759,203]],ink,2);
 // A small still-life glass balances the portrait without clutter.
 poly(c,[[827,380],[872,377],[867,426],[843,429]],k.glass,rim,2);line(c,[[839,391],[864,388]],red,3);line(c,[[854,428],[855,461],[839,465],[873,462]],rim,2);
 // A few deliberate dry-brush lines and paper seams.
 line(c,[[108,490],[205,486]],k.seams[0],1.4);line(c,[[614,97],[866,86]],k.seams[1],1.2);line(c,[[462,456],[480,513]],k.seams[2],2);
 c.restore();grain(c,w,h,.22);
};
})();

function chromaColor(a,i,base){
 const amount=Math.max(0,Math.min(1,a.heat||0));if(!amount)return base;
 const target=dropRGB[chosenDrop()][i];
 // All source materials use hex or HSL; convert directly, with no per-frame pixel readback.
 let rgb;
 if(base[0]==='#')rgb=[1,3,5].map(k=>parseInt(base.slice(k,k+2),16));
 else{
  let parts=base.match(/[-+]?[0-9]*\.?[0-9]+/g).map(Number),h=((parts[0]%360)+360)%360/60,s=parts[1]/100,l=parts[2]/100;
  let v=(1-Math.abs(2*l-1))*s,x=v*(1-Math.abs(h%2-1)),m=l-v/2;
  let channels=h<1?[v,x,0]:h<2?[x,v,0]:h<3?[0,v,x]:h<4?[0,x,v]:h<5?[x,0,v]:[v,0,x];
  rgb=channels.map(q=>(q+m)*255)
 }
 return '#'+target.map((v,k)=>Math.max(0,Math.min(255,Math.round(rgb[k]*(1-amount)+v*255*amount))).toString(16).padStart(2,'0')).join('')
}

function paintImpact(c,w,h,a){
 if(chapterID>=4||(!a.heat&&!a.rise))return;
 c.save();
 if(a.rise>0){fill(c,0,0,w,h,rgba('#030a24',a.rise*.65));c.restore();return}
 const p=dropLooks[chosenDrop()].colors,radius=Math.hypot(w,h)*.55;
 c.translate(w*.5,h*.5);c.globalCompositeOperation='lighter';
 // Narrow traveling filaments reveal the existing geometry without washing out its blacks.
 const count=chapterID===1?25:chapterID===2?18:32;
 for(let i=0;i<count;i++){
  let angle=i*Math.PI*2/count+.035*Math.sin(a.t*.8+i);
  let r=radius*(.19+.42*noiseV(i+8))*(1-.30*a.slam);
  let end=r+(.04+.27*a.slam+noiseV(i)*.11)*radius;
  let x=Math.cos(angle),y=Math.sin(angle);
  seg(c,r*x,r*y,end*x,end*y,rgba(p[i%4===0?2:0],a.heat*(.025+.18*a.slam+.065*a.hit)),.45+a.slam*.9)
 }
 if(a.age<30){
  c.beginPath();c.arc(0,0,radius*(.045+.034*a.age),0,Math.PI*2);
  c.strokeStyle=rgba(p[4],a.slam*a.heat*.48);c.lineWidth=.55+a.slam*1.2;c.stroke()
 }
 c.restore()
}

// Reduced geometry for devices without a WebGL context.
function auroraInk(c,w,h,a){
 const t=a.t,scale=Math.min(w,h)*.5,breathe=1+.13*Math.sin(.61*t)+.13*a.low;
 const day=state.light,ground=day?'#eef6f3':'#080c26';
 c.save();fill(c,0,0,w,h,ground);c.translate(w*.5,h*.5);
 const glow=c.createRadialGradient(0,0,0,0,0,scale*1.55);
 glow.addColorStop(0,day?'#ffffff':'#604085');glow.addColorStop(.25,day?'#cfe9e4':'#132f50');glow.addColorStop(1,ground);
 fill(c,-w,-h,2*w,2*h,glow);
 const tone=day?['#1f5fc8','#0a8f7c','#2a7fae','#c08a10','#1c8a4c']:['#5475ff','#42f4ce','#af65ff','#ff9b58','#fa49bd'];
 // Identical quadrant paths preserve both reflection axes at every phase.
 for(const sx of [-1,1])for(const sy of [-1,1]){
  c.save();c.scale(sx*scale,sy*scale);
  for(let j=0;j<38;j++){
   const r0=(.055+j*.055)*breathe;
   c.beginPath();
   for(let k=0;k<=64;k++){
    const angle=k*Math.PI/128;
    const wave=.17*Math.sin(6*angle+.65*t+j*.27)+.09*Math.cos(12*angle-.41*t+j*.43);
    const r=r0*(1+wave)+.045*Math.sin(18*angle+.5*t+j*.32)*Math.sin(2*angle);
    const x=r*Math.cos(angle),y=r*Math.sin(angle);
    if(k)c.lineTo(x,y);else c.moveTo(x,y);
   }
   c.strokeStyle=chromaColor(a,j%5,tone[j%5]);c.globalAlpha=(day?.55:.3)+.3*a.high;
   c.lineWidth=(j%4===0?1.8:.65)/scale;c.stroke();
  }
  c.restore();
 }
 c.globalAlpha=.7;c.fillStyle=day?'#14506b':'#a7e7f0';c.beginPath();c.arc(0,0,scale*(.012+.008*a.low),0,Math.PI*2);c.fill();c.restore()
}
function makeOptics(){
 let cv,gl,shader,loc,failed=false,viewportW,viewportH,material,palette,day;
 const src=`precision highp float;
uniform vec2 size;
uniform vec4 pulse; // integrated musical time, low, mid, treble
uniform vec3 edge;
uniform float type;
uniform vec4 show;
uniform vec3 chroma0,chroma1,chroma2,chroma3,chroma4;
uniform float day; // 1 = printed on pale paper
const float PI=3.14159265359;
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float sq(float a){return a*a;}
float fl(float x,float k){return 1./(1.+sq(k*x));}
vec3 film(float m){
 if(type<.5){vec3 tinted=mix(vec3(.96,.013,.48),vec3(.03,.88,.98),smoothstep(-.7,.71,sin(m)));return mix(tinted, vec3(.26,.042,.87),.6*(.5+.5*cos(1.42*m)));}
 vec3 x=0.5+0.5*cos(m+vec3(0.1,2.05,4.05));
 return .04+.96*x*x*(3.-2.*x);
}
// Reflected thin-film lobes on moving ridges.
vec3 lacquer(vec2 p,float t,float amp,float flash){
 float a=sin(2.51*p.y-0.54*t+cos(2.8*p.x+t*.33));
 float b=sin(p.x*3.7+t*.77+.67*a);
 float z=sin(3.2*p.y+t*.49+b*1.24)+.47*sin(4.2*p.x-1.86*p.y-0.96*t+.96*a)+.13*sin(9.*p.y-8.*p.x+.65*t+b);
 float r=z*1.22+.21*a+.14*b;
 float c=cos(r*PI);
 float n=.55+.45*sin(a*2.1+b*.98+t*.25);
 float m=3.2+2.4*a-1.25*b+2.45*r+.14*t+amp;
 vec3 ink=film(m);
 vec3 col=vec3(.008,.005,.036)+ink*(.065+.37*n)*(.56+.44*c);
 col+=film(m+1.7)*.72*fl(c-.49,7.);
 col+=mix(ink,vec3(1.),.22)*fl(c-.36,35.)*(.76+flash);
 col+=film(m-1.)*fl(c+.18,4.)*.52;
 col+=mix(ink,vec3(.7,.95,1.),.43)*fl(c+.16,26.)*.81;
 col+=film(m+2.6)*fl(c+.84,14.)*.42;
 col+=vec3(.72,.9,1.)*(.1+.58*n)*fl(c-.94,64.);
 col+=ink*.52*fl(c-.82,6.)+.18*film(m+.4)*max(0.,sin(54.*r))*smoothstep(.28,.96,c);
 return col;
}
uniform vec3 expression;
// Aurora: an original breathing mineral garden, reflected across both axes.
// Every evolving coordinate derives from integrated audio time and smooth bands.
vec3 aurora(vec2 p,float t,float low,float high,float spread,float punch){
 float mid=pulse.z;
 vec2 v=abs(p)/(1.+.12*sin(.61*t)+.15*low+.05*punch);
 float r=length(v),ang=atan(v.y,v.x+.00001);
 float growth=smoothstep(.08,.94,.37+.34*sin(.45*t+.65*mid)+.28*high+.19*show.z);
 // A slowly flexing crystal lattice inside the fluid contours. The triangle
 // edges derive from the same folded coordinate on every quadrant.
 vec2 facetUV=v*(3.7+1.9*mid)+.12*vec2(sin(v.y*6.+t*.48),cos(v.x*5.-t*.39));
 facetUV+=vec2(.26,-.19)*t;
 vec2 tile=fract(vec2(facetUV.x-.57735*facetUV.y,1.1547*facetUV.y));
 vec2 cut=min(tile,1.-tile);
 float bevel=min(min(cut.x,cut.y),abs(1.-tile.x-tile.y));
 float gem=smoothstep(.005,.34,bevel);
 float detail=clamp(min(size.x,size.y)/455.,.28,1.);
 float depth=log(.25+r)*2.6-.39*t;
 // Broad petals support nested branching ridges; the centre remains a lit seed.
 float petal=cos(4.*ang)+.32*cos(8.*ang)*sin(.33*t+depth);
 vec2 q=v*(2.05+.32*spread);
 q+=.27*vec2(sin(3.2*v.y+.42*t),cos(3.1*v.x-.37*t));
 float trunk=sin(q.x*2.2+sin(q.y*2.7-.31*t))+
             cos(q.y*2.3+sin(q.x*2.6+.28*t));
 float branch=sin(4.1*q.x+1.3*trunk+.36*t)*cos(4.3*q.y-1.1*trunk-.29*t);
 float sheet=depth+.35*petal+.38*trunk+.19*branch;
 float facets=abs(sin(3.7*sheet+.65*cos(q.x*3.-q.y*3.+.21*t)));
 float veins=sin((12.+3.*growth)*sheet+1.6*branch+.48*sin(7.*trunk));
 float micro=sin(29.*sheet+3.*branch+2.*trunk);
 float line=fl(veins,4.5+5.*detail);
 float etch=fl(micro,9.+5.*detail)*detail*(.3+.7*growth);
 float rim=fl(facets-.47,10.+13.*detail);
 float window=smoothstep(.13,.67,facets);
 float hue=2.1*sheet+1.2*trunk+.3*t+1.35*sin(.54*t)+growth*.67*gem;
 vec3 dye=film(hue);
 vec3 cool=mix(vec3(.035,.15,.65),vec3(.04,.82,.48),.5+.5*sin(hue+1.));
 dye=mix(dye,cool,.32);
 vec3 col=vec3(.009,.013,.038)+dye*(.06+.25*window);
 // Transparent planes change into fine fibres continuously across sections.
 col+=dye*(.15+.32*growth)*window*(.5+.5*cos(8.*sheet));
 col+=mix(dye,vec3(.64,.88,1.),.35)*line*(.48+.55*high)*(1.-.6*growth);
 col+=mix(dye,vec3(.82,.95,1.),.43)*rim*(.38+.68*growth);
 col+=film(hue+1.7)*etch*(.17+.26*high)*window;
 col+=vec3(.63,.9,.98)*fl(veins+.14,19.)*detail*(.10+.23*high);
 float prism=growth*window*smoothstep(.14,.58,r);
 vec3 frost=mix(vec3(.20,.54,1.),vec3(1.,.15,.55),.5+.5*sin(hue+3.*gem));
 col*=1.-prism*.35*(1.-gem);
 col+=prism*(frost*(.13+.40*gem)+mix(dye,vec3(.9,.98,1.),.4)*fl(bevel,30.+28.*detail)*(.24+.65*high));
 // Soft luminous core, with a small nested four-petal crown, never an eclipse.
 float core=exp(-r*5.5);
 col+=mix(vec3(.18,.18,.58),vec3(.65,.19,.32),.5+.5*sin(t*.47))*core*.6;
 col+=mix(vec3(.24,.85,.91),vec3(1.,.63,.28),.5+.5*sin(t*.39))*
      fl(r-(.105+.025*petal+.025*sin(.7*t)),35.)*.38;
 col+=vec3(.55,.85,1.)*exp(-r*32.)*(.4+.3*low);
 return col;
}
// The light ground: the same ridges as transparent inks on paper. Black becomes
// paper, colour becomes ink, and the crest of a ridge shines through like satin.
vec3 print(vec3 col,float rr,float aa,float t,float front){
 vec3 paper=vec3(.933,.965,.953),red=vec3(.84,.50,.74),green=vec3(.10,.68,.40),blue=vec3(.12,.42,.88),
      gold=vec3(.95,.70,.08),teal=vec3(.0,.66,.62),plum=vec3(.46,.42,.88);
 vec2 up=vec2(.16,.60),down=vec2(.50,.95);
 if(type<.5){paper=vec3(.969,.937,.980);red=vec3(1.,.36,.36);green=vec3(.05,.62,.62);blue=vec3(.42,.24,.86);
  gold=vec3(1.,.56,.12);teal=vec3(.12,.58,.95);plum=vec3(.86,.10,.66);up=vec2(.20,.64);down=vec2(.56,.94);}
 else if(type<2.5){paper=vec3(.914,.957,.969);red=vec3(.92,.10,.50);green=vec3(.0,.70,.66);blue=vec3(.16,.26,.72);
  gold=vec3(.96,.48,.34);teal=vec3(.0,.62,.74);plum=vec3(.70,.14,.68);up=vec2(.20,.68);down=vec2(.58,.96);}
 col=min(col,1.);
 float hi=max(col.r,max(col.g,col.b)),lo=min(col.r,min(col.g,col.b)),lum=dot(col,vec3(.23,.57,.20));
 // Where the hue lies between the six inks.
 vec3 one=max(col-max(col.gbr,col.brg),0.),two=max(min(col.gbr,col.brg)-col,0.);
 vec3 ink=(one.r*red+one.g*green+one.b*blue+two.r*teal+two.g*plum+two.b*gold+.003)/(hi-lo+.006);
 float v=mix(hi,lum*1.3,.5),pure=smoothstep(.12,.55,(hi-lo)/(hi+.01));
 if(type<.5)ink=mix(ink,gold,smoothstep(-.02,.16,col.r-col.b)*smoothstep(.46,.60,v));
 float body=(1.5*smoothstep(up.x,up.y,v)-1.15*smoothstep(down.x,down.y,v))*mix(.45,1.,pure);
 // The drop floods the paper with inks of its own; before it, the colour drains into one.
 body*=1.-show.x*.6*(1.-exp(-1.1*rr*rr));
 if(show.z>.0){
  float split=smoothstep(-.4,.6,sin(2.6*log(.042+rr)-t*.51+1.2*cos(aa*(type<.5?8.:5.)+.28*t))+.32*(col.r-col.b));
  float seam=smoothstep(.48,.91,.5+.5*sin(aa*3.+log(.08+rr)*3.1-t*.33));
  vec3 flood=mix(chroma1,chroma0,split);
  flood=mix(flood,chroma2,smoothstep(.46,.91,v)*(.22+.67*seam));
  flood=mix(flood,chroma3,.35*smoothstep(.22,.40,v)*(1.-smoothstep(.40,.62,v)));
  float rays=pow(.5+.5*cos((type>1.5?25.:32.)*aa+1.2*log(.08+rr)+t*.49),30.)*smoothstep(.18,1.18,rr)*(.15+.25*edge.x+.4*show.y);
  float heat=smoothstep(.28,.80,show.z);
  ink=mix(ink,max(flood*.84,.02),heat);
  body*=1.-heat*min(.9,rays+fl(rr-front,45.)*show.y); // the flash bares the paper
 }
 ink=mix(ink,mix(blue,teal,.35)*.75,show.x*.9);
 vec3 dry=paper*pow(ink,vec3(body));
 dry=mix(dry,vec3(1.),smoothstep(.55,.9,lo));
 return dry;
}
void main(){
 float t=pulse.x,low=pulse.y,mid=pulse.z,hi=pulse.w;
 float hit=edge.x, spark=edge.y, snap=edge.z;
 vec2 p=(2.*gl_FragCoord.xy-size)/min(size.x,size.y); // the whole figure shows in a wide and in a tall cell
 p*=1.-.054*expression.x;
 if(type<2.5)p*=spin((type<.5?.019:-.042)*expression.x+.032*expression.y);
 float rise=show.x,impact=show.y,heat=show.z,age=show.w;
 float rr=length(p), aa=type>2.5?atan(abs(p.y),abs(p.x)+.00001):atan(p.y,p.x);
 float front=age*.065+.045;
 float ripple=fl(rr-front,8.)*impact;
 float impulse=heat*(.06*hit+.10*max(0.,low-.58));
 p*=1.+.48*rise*rise-.15*impact-.08*ripple-.42*impulse;
 if(type<2.5)p*=spin(.08*rise-.065*impact-.048*ripple);
 float r=length(p), a=atan(p.y,p.x);
 vec3 col;
 if(type>2.5){col=aurora(p,t,low,hi,expression.y,expression.x);}
 else if(type<.5){
   // A continuous folded log-polar surface, scrolling through the mirrors.
   float l=log(.017+r)-.46*t-.16*(low-.72)-.036*hit;
   float u=a+.38*log(r+.11)+.12*t+.12*sin(2.8*log(r+.17)-t*.74)+.055*(mid-.55);
   float v=acos(clamp(cos(8.*u),-.999999,.999999))/PI;
   vec2 q=vec2(l*1.69+.26*cos(v*PI+1.33*l+t*.33),v*(.82+.085*expression.y)+.26*sin(l*3.+t*.34));
   q.y+=.39*cos(1.43*l+t*.40);q.x+=.25*sin(3.*v+1.58*l-t*.17);
   vec3 body=lacquer(q,t*.76,low,hi*.45+spark*.41);
   float veins=pow(.5+.5*cos(8.*u),12.);
   vec3 light=film(.8+sin(l*2.2)+t*.26);
   col=body*(.85+.23*mid+.14*hit)+(.05+.12*hit)*light*veins;
   col*=smoothstep(.011,.19,r)*(.55+.45*smoothstep(0.,.48,r));
   col+=light*(.16+hit*.22)*exp(-r*3.8)+vec3(.85,.9,1.)*fl(r,155.);

 }else if(type>1.5){
    // Five twisted blades, each with a bank of longitudinal fibres.
    vec2 uv=p-.14*vec2(sin(t*.68),cos(t*.82));
    float d=length(uv),l=log(.023+d)-.42*t-.11*(low-.8)-.025*hit;
    float angle=atan(uv.y,uv.x);
    float twist=angle+(1.62+.24*expression.y)*log(.17+d)-.67*t+.24*sin(l*2.17+t*.35)+.13*(mid-.6);
    float b=5.*twist+.68*sin(3.*angle+2.5*log(.13+d)-t*.76);
    float z=.5+.5*sin(b);
    float y=1.52*l+.38*cos(b)+.14*sin(b+2.5*l)+.5*angle/PI;
    float fins=.5+.5*sin(37.69911184*y);
    float hot=.5+.5*cos(b-1.86+sin(6.2831853*y));
    vec3 f=mix(vec3(.94,.018,.38),vec3(.00,.81,.94),smoothstep(.24,.81,hot));
    float arc=cos(b+.41*sin(6.2831853*y));
    col=vec3(.009,.015,.055)+mix(vec3(.18,.024,.32),f,z)*(.055+.31*z);
    col+=f*(.28+.84*hit)*pow(fins,3.)*(1.-z);
    col+=mix(vec3(.18,.022,.91),vec3(.0,.96,.85),z)*fl(arc-.25,6.);
    col+=vec3(.68,.98,1.)*fl(arc-.34,32.)*(.45+hi*.35+spark*.54);
    col+=vec3(1.,.045,.43)*(fl(arc+.54,9.)+.56*fl(arc+.77,28.));
    col+=f*(.72+.28*fins)*fl(arc-.92,15.);
    col+=.51*vec3(.36,.35,1.)*pow(.5+.5*cos(29.*arc-1.3*l),4.)*smoothstep(.0,.9,z);
    col*=smoothstep(.018,.21,d)*(.67+.33*smoothstep(.0,.54,d));
    col+=vec3(.4,.65,.99)*fl(d,21.)*(.34+hit*.27);

 }else{
   vec2 q=p*spin(.29+.35*sin(.26*t));
   q/=1.02+.24*(low-.68)+.035*hit;
   q=vec2(q.x+.18*sin(q.y*4.+t*.67),q.y+.21*sin(q.x*3.1+t*.48));
   q+=vec2(.2*cos(q.x*2.69-q.y*3.6-.72*t),.12*sin(q.y*2.24+t*.81+q.x*3.35));
   q+=.034*vec2(sin(q.y*6.3+t),cos(q.x*7.2+t))*(.2+mid);
   col=lacquer(q*1.07,t,low-.7,hi*.31+spark*.45);
   col*=.89+.27*mid;
 }
 col*=1.08-.22*min(1.,dot(p,p)*.48);
 col=1.-exp(-col*1.38);
 col*=vec3(1.085,1.04,1.145);
 col=pow(max(col,vec3(0.)),vec3(1.13));
 if(day>.5){gl_FragColor=vec4(print(col,rr,aa,t,front),1.);return;}
 // A dark, compressed intake. Only the artwork changes its exposure.
 float lum=dot(col,vec3(.23,.57,.20));
 col=mix(col,lum*vec3(.21,.46,1.12)*(.16+.84*exp(-1.1*rr*rr)),rise*.94);
 if(heat>.0){
   // Spectral material grading keeps the chapterID's ridges, cavities and fine highlights.
   // Palette fields travel with musical time; the drop envelope controls their strength.
   float structure=sin(2.6*log(.042+rr)-t*.51+1.2*cos(aa*(type<.5?8.:5.)+.28*t));
   float split=smoothstep(-.4,.6,structure+.32*(col.r-col.b));
   vec3 body=mix(chroma1,chroma0,split);
   float energy=lum*.68+.36*max(col.r,max(col.g,col.b));
   vec3 stage=mix(chroma3*.43,body,smoothstep(.065,.65,energy));
   // Accents occupy a minority of each ridge, preventing a uniform hue wash.
   float seam=smoothstep(.48,.91,.5+.5*sin(aa*3.+log(.08+rr)*3.1-t*.33));
   stage=mix(stage,chroma2,smoothstep(.46,.91,energy)*(.22+.67*seam));
   stage=mix(stage,chroma4,smoothstep(.79,1.01,energy)*.79);
   stage*=.30+.70*smoothstep(.035,.66,energy);
   float rays=pow(.5+.5*cos((type>1.5?25.:32.)*aa+1.2*log(.08+rr)+t*.49),30.);
   float sparkles=rays*smoothstep(.18,1.18,rr)*(.025+.12*hit+.20*impact);
   stage+=mix(chroma0,chroma2,seam)*sparkles;
   stage+=chroma4*fl(rr-front,45.)*impact*.24;
   stage+=chroma0*exp(-5.8*rr)*impact*.13;
   col=mix(col,stage,min(1.,heat));
 }
 col+=max(vec3(0.),col-.37)*expression.z*.49;
 gl_FragColor=vec4(col,1.);
}
`;
 function start(){
  viewportW=viewportH=0;material=palette=day=null;
  cv=document.createElement("canvas");
  // The destination is a second canvas. Preserve the offscreen color buffer
  // between compositor ticks to avoid synchronous reallocation on readback.
  gl=cv.getContext("webgl",{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
  if(!gl||!gl.createShader)return false;
  shader=gl.createProgram();
  function link(kind,s){
   let h=gl.createShader(kind);gl.shaderSource(h,s);gl.compileShader(h);
   if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));
   gl.attachShader(shader,h);gl.deleteShader(h);
  }
  link(gl.VERTEX_SHADER,'attribute vec2 q; void main(){gl_Position=vec4(q,0.,1.);}');
  link(gl.FRAGMENT_SHADER,src);gl.linkProgram(shader);
  if(!gl.getProgramParameter(shader,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(shader));
  gl.useProgram(shader);let idx=gl.getAttribLocation(shader,'q');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(idx);gl.vertexAttribPointer(idx,2,gl.FLOAT,false,0,0);
  loc=['size','pulse','edge','type','show','chroma0','chroma1','chroma2','chroma3','chroma4','expression','day'].map(s=>gl.getUniformLocation(shader,s));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true});
  cv.addEventListener('webglcontextrestored',()=>{failed=false;shader=null});
  return true
 }
 return (c,w,h,a,type,layer=null)=>{
  if(failed)return false;
  try{
   if(!shader&&!start()){failed=true;return false}
   let d=Math.min(devicePixelRatio||1,c.getTransform().a,2,Math.sqrt((economy?1100000:2000000)/(w*h))),W=Math.ceil(w*d),H=Math.ceil(h*d);
   // Different skins frame the same live chapterID at different sizes. Keep
   // one backing texture and draw just its lower-left viewport. Grow in
   // tiles, with a cap for alternating portrait and landscape windows.
   if(cv.width<W||cv.height<H){
    const tw=Math.ceil(W/128)*128,th=Math.ceil(H/128)*128;
    const grow=Math.max(tw,cv.width)*Math.max(th,cv.height)<=1800000;
    const x=grow?Math.max(tw,cv.width):tw,y=grow?Math.max(th,cv.height):th;
    if(cv.width!==x)cv.width=x;
    if(cv.height!==y)cv.height=y
   }
   // The program owns this context. Only submit static uniforms when
   // their value changes. start() invalidates the cache on context restore.
   if(W!==viewportW||H!==viewportH){
    gl.viewport(0,0,W,H);gl.uniform2f(loc[0],W,H);viewportW=W;viewportH=H
   }
   if(type!==material){gl.uniform1f(loc[3],type);material=type}
   if(state.light!==day){day=state.light;gl.uniform1f(loc[11],day?1:0)}
   gl.uniform4f(loc[1],a.t,a.low,a.mid,a.high);gl.uniform3f(loc[2],a.hit,a.spark,a.snap);
   gl.uniform4f(loc[4],a.rise,a.slam,a.heat,a.age);
   gl.uniform3f(loc[10],a.punch||0,a.spread||0,a.sheen||0);
   const colors=dropRGB[chosenDrop()];
   if(palette!==colors){
    for(let i=0;i<5;i++)gl.uniform3fv(loc[5+i],colors[i]);
    palette=colors
   }
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(layer){
    if(cv.parentNode!==layer){
     cv.style.cssText='position:absolute;left:0;bottom:0;top:auto;max-width:none;max-height:none;pointer-events:none';
     cv.tileKey=null; // cssText just dropped the size below
     layer.replaceChildren(cv)
    }
    const size=W+'/'+H+'/'+cv.width+'/'+cv.height;
    if(cv.tileKey!==size){
     cv.style.width=(100*cv.width/W)+'%';cv.style.height=(100*cv.height/H)+'%';cv.tileKey=size
    }
   }else c.drawImage(cv,0,cv.height-H,W,H,0,0,w,h);
   return true
  }catch(e){failed=true;console.warn('Optical fallback',e);return false}
 }
}
const Optics=makeOptics();
function fold2D(c,w,h,a,kind){
 const {t,low,mid,high,hit,spark}=a,pi=Math.PI;
 // On paper the darkest and the brightest colour change places.
 const ink=(i,base)=>!state.light?chromaColor(a,i,base):i===3?chromaColor(a,4,kind?'#e9f4f7':'#f7effa'):i===4?chromaColor(a,3,kind?'#0e2833':'#2c163f'):chromaColor(a,i,base);
 fill(c,0,0,w,h,ink(3,'#060219')); c.save();c.translate(w*.5,h*.5);
 const r=Math.hypot(w,h)*.52, z=Math.min(h,w)*(.55+.1*low);
 if(kind===2){
  c.rotate(-.43*t);
  c.lineCap='round';
  for(let k=0;k<5;k++){
   c.rotate(2*pi/5);
   for(let j=0;j<24;j++){
    let f=j/24,offset=f+.12*Math.sin(2*f+t*.67);
    let hue=188+125*f,tone=34+32*Math.pow(Math.sin(j*.41+t*.64),2);
    c.beginPath();
    for(let l=1;l<120;l++){
     let u=l/119,r0=r*u,b=1.84*Math.log(u+.018)+offset+.115*Math.sin(7*u-t+mid*.28);
     c.lineTo(r0*Math.cos(b),r0*Math.sin(b));
    }
    c.strokeStyle=ink(j%6===0?4:j%3===0?2:j%2?0:1,'hsl('+hue+' 94% '+tone+'%)');c.lineWidth=1.1+z*.006*(1+hit);c.stroke()
   }
  }
 }else if(kind===1){
  c.rotate(.24*Math.sin(t*.41)-.3);
  for(let j=0;j<24;j++){
   let v=j/24, y=(v-.5)*r*3,dh=r*.16,l=(j*29+t*9)%360;
   let g=fade(c,0,y-dh*.75,0,y+dh*.9,[[0,ink(3,'#070426')],[.3,ink(j%2?0:1,'hsl('+l+' 93% 43%)')],[.49,ink(4,'#d1fcff')],[.56,ink(2,'hsl('+(l+90)+' 100% 60%)')],[1,ink(3,'#160e45')]]);
   c.beginPath();c.moveTo(-r,y);
   for(let x=-r;x<=r+9;x+=8)c.lineTo(x,y+dh*(Math.sin(5*x/z+t+v*4)*.7+Math.cos(2*x/z+v*7-t*.55)*1.5));
   c.lineWidth=dh*.93;c.strokeStyle=g;c.stroke()
  }
 }else{
  let period=Math.PI/7;c.rotate(t*.12);
  for(let k=0;k<14;k++){
   c.save();c.rotate(k*period);if(k%2){c.rotate(period);c.scale(1,-1)}
   c.beginPath();c.moveTo(0,0);c.lineTo(r,-.6);c.lineTo(r,r*Math.tan(period)+.6);c.closePath();c.clip();
   for(let j=12;j>=0;j--){
    let n=j+(t*.9)%1,rr=.038*z*Math.pow(1.48,n)*(.85+low*.2+hit*.06);
    if(rr>r*2.3)continue;
    let hue=185+115*Math.sin((j-Math.floor(t*.9))*1.48+t*.6),bend=rr*(.27+.23*Math.sin(t*.76+n*1.4));
    let g=fade(c,rr*.36,0,rr*1.24,0,[[0,ink(3,'#070227')],[.41,ink(1,'hsl('+hue+(state.light?' 80% 80%)':' 92% 22%)'))],[.55,ink(j%3?0:2,'hsl('+hue+' 98% 55%)')],[.59,ink(4,'#dcfffe')],[.63,ink(2,'hsl('+(hue+84)+' 95% 53%)')],[.81,ink(3,'#13063d')],[.96,ink(1,'hsl('+hue+' 80% 40%)')],[1,ink(3,'#0b0121')]]);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(rr*.65,bend,rr*.65,-rr*.3,rr*1.18,-rr*.01);c.bezierCurveTo(rr*1.13,rr*.45,rr*.57,bend*.1,rr*.82,rr*.52);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=ink(4,'hsla('+hue+' 100% 80% / .82)');c.lineWidth=1+spark;c.stroke()
   }c.restore()
  }
 }c.restore();
}
function ray(c,x,y,u,v,col,width,power=1){
 c.save();c.globalCompositeOperation='lighter';
 for(let [b,weight] of [[13,.05],[4,.18],[1,.8],[.36,.94]]){
   c.globalAlpha=weight*power;seg(c,x,y,u,v,b<1?'#defaff':col,width*b)
 }c.restore()
}
function drawTunnel(c,w,h,a){
 const {t,low,mid,high,hit,spark,snap}=a,pi=Math.PI;
 const ink=(i,base)=>chromaColor(a,i,base);
 fill(c,0,0,w,h,ink(3,'#040411'));c.save();c.translate(w*.5,h*.5);
 const size=Math.min(w*.84,h), R=Math.hypot(w,h)*.61;
 c.rotate(.16*Math.sin(t*.56)+.095*Math.sin(t*.98));
 const cx=Math.sin(t*.87)*size*.072,cy=Math.cos(t*1.09)*size*.047;
 c.translate(cx,cy);
 const speed=t*4.7+.81*a.slam+(.086*hit+.26*low),n=Math.floor(speed);
 const colors=['#32ffdb','#2684ff','#a565ff','#fa277d','#fc5d22'];
 const colA=ink(0,colors[Math.floor((t*.45)%5)]),colB=ink(2,colors[Math.floor((t*.45+2)%5)]);
 aura(c,0,0,R*.95,colB,.16+snap*.15);
 const m=8,step=2*pi/m;
 for(let ring=29;ring>=-1;ring--){
  const j=ring+n, s=(ring+1+(speed-n)),d=31-s;
  const rad=size*(.067+1.35/Math.max(.67,d+.15)),inner=size*(.067+1.35/(d+1.15));
  if(rad<0)continue;
  const theta=step*.5+.14*Math.sin(t*.88+d*.12), lit=(ring-n+120)%5===0;
  c.save();c.rotate(theta);
  for(let b=0;b<m;b++){
   c.rotate(step);let L=Math.tan(step*.5), y0=inner,y1=rad;
   let seed=(ring-n)*130+17*b;
   c.beginPath();c.moveTo(-L*y0,y0);c.lineTo(L*y0,y0);c.lineTo(L*y1,y1);c.lineTo(-L*y1,y1);c.closePath();
   c.fillStyle=rgba(ink(3,noiseV(seed)>.48?'#15203d':'#321545'),.15+.54*noiseV(seed+4));c.fill();
   let sideCol=b%3?colA:colB;
   if(lit){ray(c,-L*y0,y0,L*y0,y0,sideCol,Math.max(.35,y0*.009),.53+hit*.32)}
   for(let p=0;p<8;p++){
    let r=noiseV(seed+p*7.3),l=(p-3.5)*L/4;
    if(r<.42)continue;
    let lineWidth=Math.max(.37,inner*.024*noiseV(seed+p*5.4));
    seg(c,l*y0,y0,l*y1,y1,rgba(r>.8?sideCol:ink(1,'#a3a6f2'),r>.8?.54:.09),lineWidth);
    if(r>.946)seg(c,l*y0,y0,l*y1,y1,ink(4,'#dbffff'),lineWidth*.27)
   }
   if(noiseV(seed+100)>.63)fill(c,-L*y0*.9,y0+.18*(y1-y0),L*y0*.5,(y1-y0)*.16,rgba(sideCol,.67))
  }c.restore()
 }
 // Extruded racing light rails, converging in depth at the same vanishing point.
 for(let j=0;j<60;j++){
   const q=noiseV(j+201)*6.283,ra=noiseV(j*5+400),v=(ra+t*(j%2?.59:.32))%1;
   let inner=size*(.075+.061/(1.075-v)),outer=inner+(v*v*R*.33+.02*size)*(.6+.9*hit);
   let x=Math.cos(q),y=Math.sin(q);
   ray(c,x*inner,y*inner,x*outer,y*outer,j%3?colA:colB,.2+v*v*1.16,(.18+v*.6)*(.8+.18*high))
 }
 const hot=size*(.097+.021*hit);
 aura(c,0,0,hot*2.5,colA,.4+spark*.18);
 c.save();c.rotate(.7854);c.scale(1,.99);
 fill(c,-hot*.57,-hot*.57,1.14*hot,1.14*hot,ink(3,'#070717'));
 for(let j=0;j<4;j++){c.rotate(pi/2);ray(c,-.57*hot,.57*hot,.57*hot,.57*hot,colA,hot*.034,.92)}c.restore();
 for(let j=0;j<2;j++){let x=(j?1:-1)*hot*.25;ray(c,x,-hot*.07,0,hot*.17,colB,hot*.056,.98)}
 c.restore()
}


const lakeMarks=Array.from({length:240},(_,j)=>{
 const p=noiseV(23+j),v=noiseV(j*8.71),u=noiseV(j*4.8),tone=(Math.floor(u*8)+.5)/8;
 return {p,v,len:.003+.082*u*u,width:.37+tone*1.4,on:rgba('#cc4c30',.28+.5*tone),off:rgba(j%3?'#233d43':'#fcf6e7',.16+.36*tone),
  nightOn:rgba('#e8553a',.34+.6*tone),nightOff:rgba(j%3?'#86a09f':'#f4e8d5',.12+.42*tone)}
});
// Lake, drawn in descending planes. The attack list stores time since each bass onset.
function drawInk(c,w,h,a,n,frames,energy){
 const {low,t,mid,high,hit,snap,spark}=a,pi=Math.PI;
 const water=h*.665,day=state.light;
 if(day)fill(c,0,0,w,h,fade(c,0,0,0,h,[[0,'#bcc3bf'],[.54,'#f8efdb'],[.76,'#e5deca'],[1,'#a3b7b7']]));
 // By night the sheet is a stone rubbing: ink pounded over damp paper, pale where the stone is worn.
 else plate(c,'rubbing',0,0,w,h,c=>{
  fill(c,0,0,w,water,fade(c,0,0,0,water,[[0,'#122126'],[.42,'#1c3036'],[.8,'#3a5254'],[1,'#466061']]));
  fill(c,0,water,w,h-water,fade(c,0,water,0,h,[[0,'#26393e'],[.35,'#192a30'],[1,'#0e1a1f']]));
  const s=h/560;
  for(let j=0;j<7000;j++){
   const x=noiseV(j+1300)*w,y=noiseV(j*1.7+4100)*h,X=x/s,Y=y/s;
   // Worn places come in drifts, never evenly.
   const worn=.5+.28*Math.sin(X*.011+Math.sin(Y*.017)*2.1)+.22*Math.sin(Y*.031-X*.006+1.4);
   if(noiseV(j+5200)>worn*worn*1.15)continue;
   const r=noiseV(j+7700)**4;
   fill(c,x,y,(.5+r*3.2)*s,(.5+r*1.5)*s,rgba(j%4?'#dfe3d6':'#071014',j%4?.05+.13*noiseV(j+9100):.3))
  }
 },0,0,true);
 let sx=w*.646,sy=h*(day?.343:.378), sun=h*(.111+.038*low+.01*hit);
 dot(c,sx,sy,sun,day?'#d7482c':'#e44a2b');
 for(let j=0;j<9;j++){
  let x=w*((noiseV(16+j)+t*.013)%1.4-.24);
  fill(c,x,h*(.2+.32*noiseV(19+j)),w*(.12+.46*noiseV(220+j)),1+noiseV(77+j)*1.55,day?'#fff7e276':j%3?'#0f1c21c4':'#c9d0cb2e')
 }
 // Fractal profile of successive ink washes.
 if(!day)plate(c,'carved ridges',0,h*.3,w,water-h*.3,c=>{
  // The same three ranges cut in stone: a pale line on each ridge, strokes that fall from it, dark mist at the foot.
  const s=h/560;c.lineCap=c.lineJoin='round';
  for(const [layer,off,top,foot,cut,wide] of [[0,.484,'#33484b','#24373b','#93a5a2',.8],[1,.548,'#263a3e','#1a2b30','#b4c1ba',1.1],[2,.55,'#14242a','#0f1c21','#e4dccb',1.7]]){
   const ridge=[];
   for(let i=0;i<=220;i++){
    let u=i/220,y=0,x=u+layer*2.77;
    for(let k=0;k<6;k++)y+=Math.sin(7.2*x*2**k+layer*3.4+Math.cos(x*12.1))*2**(-k*.83);
    let z=off+y*(layer===0?.064:.045);
    if(layer===2)z=.644-.26*(Math.pow(Math.abs(u-.54)*1.9,1.8))+.033*y;
    ridge.push([u*w,Math.min(water,z*h)])
   }
   c.beginPath();c.moveTo(0,water);for(const p of ridge)c.lineTo(...p);c.lineTo(w,water);c.closePath();
   c.fillStyle=fade(c,0,h*.38,0,water,[[0,top],[1,foot]]);c.fill();
   c.save();c.clip();c.fillStyle=cut;
   // Axe-cut strokes: straight wedges that hang from the ridge and follow the fall of each slope.
   for(let i=0;i<900;i++){
    const at=Math.min(214,Math.floor(noiseV(i+layer*777)*220)),[x,y]=ridge[at],fall=(ridge[at+5][1]-y)/(ridge[at+5][0]-x),deep=water-y;
    if(deep<8*s)continue;
    const tier=Math.floor(noiseV(i*2.3+layer*91)**1.7*5),start=tier*deep*.15+noiseV(at*3.1+tier)*9*s,len=(6+noiseV(i+510)*20)*s*(1-tier*.12);
    const lean=Math.max(-1,Math.min(1,fall*1.1))*.75+(fall<0?-.22:.22),side=(noiseV(i+400)-.5)*3*s,b=(.5+noiseV(i+61)*1.3)*wide*s,X=x+start*lean*.45+side;
    c.globalAlpha=(.16+.62*noiseV(at*.37+tier*17))*(1-tier*.17)*(.55+.45*noiseV(i+88));
    c.beginPath();c.moveTo(X-b*.5,y+start);c.lineTo(X+b*.5,y+start-.4*s);c.lineTo(X+len*lean,y+start+len);c.closePath();c.fill()
   }
   c.restore();c.strokeStyle=cut;
   for(let i=0;i<220;i++)if(ridge[i][1]<water-1){
    c.beginPath();c.moveTo(...ridge[i]);c.lineTo(...ridge[i+1]);
    c.lineWidth=wide*s*(1.05+.5*Math.sin(i*.31+layer)+.35*Math.sin(i*.83));c.stroke()
   }
   c.globalAlpha=1;fill(c,0,h*.5,w,water-h*.5,fade(c,0,h*.5,0,water,[[0,'#15252a00'],[1,layer===2?'#15252ae0':'#1c2f34b0']]))
  }
 });
 else plate(c,'ridges',0,h*.3,w,water-h*.3,c=>{
  for(const [layer,off,color] of [[0,.484,'#afafa5'],[1,.548,'#7c8987'],[2,.55,fade(c,0,h*.41,0,water,[[0,'#192f37'],[.7,'#334b4c'],[1,'#667877']])]]){
   c.beginPath();c.moveTo(0,water);
   for(let i=0;i<=220;i++){
    let u=i/220,y=0,x=u+layer*2.77;
    for(let k=0;k<6;k++)y+=Math.sin(7.2*x*2**k+layer*3.4+Math.cos(x*12.1))*2**(-k*.83);
    let z=off+y*(layer===0?.064:.045);
    if(layer===2)z=.644-.26*(Math.pow(Math.abs(u-.54)*1.9,1.8))+.033*y;
    c.lineTo(u*w,Math.min(water,z*h))
   }
   c.lineTo(w,water);c.closePath();c.fillStyle=color;c.fill()
  }
 });
 // The lake has 240 seeded highlights. Only their phase and reflection
 // vary with audio. Those that share an ink and a width are one stroke.
 const strokes=new Map();
 for(const q of lakeMarks){
  const x=w*q.v+Math.sin(t*.97+q.p*45+q.v*22)*h*.012,lit=Math.abs(w*q.v-sx)<sun*(.93-.73*q.p),ink=day?lit?q.on:q.off:lit?q.nightOn:q.nightOff;
  let s=strokes.get(ink);if(!s)strokes.set(ink,s=[q.width]);
  s.push(x,water+h*.34*q.p,x+w*q.len)
 }
 for(const [ink,s] of strokes){
  c.beginPath();for(let i=1;i<s.length;i+=3){c.moveTo(s[i],s[i+1]);c.lineTo(s[i+2],s[i+1])}
  c.strokeStyle=ink;c.lineWidth=s[0];c.stroke()
 }
 // A silent lake must not freeze a transient ripple from the last beat.
 for(let j=n;!a.quiet&&j>=Math.max(n-114,1);j--){
   if(energy[j].hit<.56||energy[j-1].hit>.5)continue;
   let age=fit(((frames[n].stamp??frames[n].t)-(frames[j].stamp??frames[j].t))/1.9), seed=(frames[j].stamp??frames[j].t)*60, x=w*(.16+.69*noiseV(seed)),y=h*(.74+noiseV(seed+18)*.2);
   for(let k=0;k<2;k++){
    let r=h*age*(.16+.046*k);c.beginPath();c.ellipse(x,y,r,r*.094,0,0,pi*2);
    c.strokeStyle=rgba(day?k?'#18333f':'#fffaf1':k?'#6d8f90':'#f4e8d5',.64*(1-age));c.lineWidth=1.14;c.stroke()
   }
 }
 // A single skiff and its tiny triangular sail.
 c.save();c.translate(w*((.356+t*.009)%1.22-.11),h*(.797-.009*low));c.scale(h/344,h/344);
 c.fillStyle=day?'#182f33':'#aebdb7';c.beginPath();c.moveTo(-30,-3);c.quadraticCurveTo(0,1,33,-5);c.lineTo(21,3);c.lineTo(-18,4);c.fill();
 seg(c,1,-2,1,-51,day?'#283637':'#d9ddd0',1.1);
 c.beginPath();c.moveTo(-1,-48);c.quadraticCurveTo(-2-8*mid,-23,-24,-10);c.lineTo(-1,-7);c.fillStyle=day?'#fff7df':'#f4e8d5';c.fill();
 c.restore();
 c.beginPath();
 for(let j=0;j<7;j++){
   const x=w*((.38+t*.029)%1.48-.30+noiseV(j+17)*.235),y=h*(.16+.17*noiseV(j+5)),f=1.7+2*Math.sin(t*3.6+j*1.5)+1.8*spark;
   c.moveTo(x-5,y-f);c.quadraticCurveTo(x-2,y-2,x,y);c.quadraticCurveTo(x+2,y-3,x+5,y-f)
 }
 c.strokeStyle=day?'#2d4143':'#d3d8cd';c.lineWidth=1.18;c.stroke()
}


// The lake remains unlit. The body travels along a jointed spine from the waterline.
const dragon=(()=>{
 // Black on paper by day. By night the same cuts print pale: every dark part gets a light contour (rim, hair).
 const day={soot:'#122b30',jade:'#29575a',fog:'#dae0cd',rice:'#fbf2da',red:'#b52b1b',gold:'#deb763',
  rim:'#122b30',hair:null,fin:'#122b30',under:'#c8af73',fold:'#214246',scale:'#9db6a0',lip:'#e15635',horn:'#b18b49',pearl:'#e79534',wash:'#496f71',whisker:['#fbf2da','#122b30']};
 const night={soot:'#0d191d',jade:'#3b7a71',fog:'#cfe0d2',rice:'#f4e8d5',red:'#b93a24',gold:'#d9c794',
  rim:'#dfe0cf',hair:'#b9cfc0',fin:'#a9c7b4',under:'#dcd3b8',fold:'#2a5a58',scale:'#b5dac6',lip:'#e44a2b',horn:'#8fae9c',pearl:'#e9d9ac',wash:'#1d4346',whisker:['#0d191d','#f4e8d5']};
 let soot,jade,fog,rice,red,gold,rim,hair,fin,under,fold,scale,lip,horn,pearl,wash,whisker;
 const paths=new Map();
 function shape(c,d,f,s,l=1){
   let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
 }
 function head(c,a){
   const {low,hit,spark,mid,snap,t}=a;
   const S=(...v)=>shape(c,...v);
   // Brush-hook horns, stepped antler tines and an ink mane.
   for(let j=0;j<2;j++){
    c.save();c.translate(j?9:-21,j?-11:2);c.rotate(j?.13:-.19);
    S('M-18-24 Q-56-62-83-76 L-107-116 Q-108-93-100-81 Q-130-92-151-118 Q-142-87-102-70 L-133-66 Q-119-60-88-63 Q-54-43-37-6Z',j?horn:soot,rim,2.4);
    S('M-30-25Q-59-63-92-72L-128-92',null,j?rice:gold,1.4);c.restore()
   }
   for(let i=0;i<13;i++){
    c.save();c.translate(-12+Math.sin(i*.54)*19,-24+i*5.7);c.rotate(1.05-i*.176+.07*Math.sin(t*5+i)+hit*.08);
    c.scale(.76+noiseV(i+35)*.88+low*.21,1);
    S('M3-12C-44-7-52 25-107-4 Q-86 23-63 15 Q-31 25 4 10Z',i%2?soot:jade,i%2&&hair,1.5);
    if(!hair||i%2===0)S('M-1 0Q-56 19-86 5',null,i%4?fog:gold,i%2?1.1:2.6);c.restore()
   }
   // The lower jaw rotates at the hinge. The two fangs move with their own jaw.
   c.save();c.translate(3,12);c.rotate(.17+.16*mid+.12*snap+.06*hit);
   S('M-17-3Q35 12 79-1L94-9Q92 16 75 18 Q32 32-13 18Z',soot,rim,3);
   S('M-12 0Q40 14 83 1 Q49 21-3 12Z',red);
   S('M20 6 Q67 2 88-20 Q72 1 51 4 L69-3Q54 9 25 9Z',lip);
   S('M63 6Q75 2 74-13L81 5Z M47 7L50 0L56 6Z',rice,soot,1);
   for(let j=0;j<6;j++){c.save();c.translate(46+j*7,18-j*.96);c.rotate(j*.17-.4+Math.sin(t*3+j)*.05);c.scale(1,.63+noiseV(j+8)*.67);
    S('M0-8Q5 24-12 48Q8 37 12-5Z',hair&&j%2?hair:hair?jade:soot);c.restore()}
   S('M-15 15Q45 27 83 11',null,gold,1.9);c.restore();
   S('M-62-9Q-18-56 16-32Q39-10 54-19L74-30Q91-44 102-26L98-12L107-6Q90 11 70 2Q48-4 38 5L21 1L2 22Q-33 42-69 19L-40 10Z',soot,rim,3);
   S('M-42-15Q-21-33 11-28L43-5 Q83-31 94-26L86-13Q41-9 36-1Q9-14-5 9L-37 20L-16 4L-47 7Z',jade);
   S('M-30 27Q0 24 16-1L51-6L75-9L88-6 Q42-6 30 4Q19 24-6 27Z',rice);
   S('M66 0Q69 10 62 22Q78 12 79 0Z M42 3L46 11L51 2Z M27 6L32 13L37 4Z',rice,soot,1);
   S('M68-22 Q96-48 104-25 Q96-34 83-22 Q81-16 72-16Z',gold);
   S('M88-18Q97-29 99-18Q94-11 88-18Z',rice);
   S('M-19-11 Q3-30 22-8Q11 6-5-3Z',rice,soot,2);
   dot(c,7,-11,8,gold);dot(c,10,-11,5.5,soot);dot(c,12,-14,2+spark,'#fffbed');
   S('M29-10Q12-24-12-22Q-29-23-43-43 Q-26-37-17-39 Q-6-39 0-31L-8-43Q21-30 29-10Z',rice,soot,2.2);
   S('M-44-47Q-25-27-11-31Q7-32 22-18 M-50 12Q-30 9-20-5 M-75 22Q-47 28-13 13',null,gold,1.8);
   S('M23-13 Q13-45-21-50 Q-52-57-73-86 Q-64-57-42-48L-57-49 Q-27-30 2-36Z',soot,hair,1.3);
   // Long split whiskers are drawn from their roots to hairline tips.
   for(let i=0;i<2;i++){
    const dy=13*Math.sin(t*2.9+i)+13*snap;
    c.beginPath();c.moveTo(85,-16);
    if(!i){c.bezierCurveTo(168,0,103,-79,163,-91+dy);c.bezierCurveTo(193,-100+dy,210,-55+dy,173,-61+dy)}
    else {c.bezierCurveTo(137,-33,171,66+dy,100,78+dy);c.bezierCurveTo(45,83+dy,10,34,-65,89+dy)}
    c.strokeStyle=whisker[0];c.lineWidth=4.2;c.stroke();c.strokeStyle=whisker[1];c.lineWidth=2.3;c.stroke()
   }
 }
 function paw(c,x,y,rot,scale){
   c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);
   shape(c,'M-12 0Q4 44 52 45L88 69L95 57L62 27Q33 26 14-13Z',jade,rim,3);
   shape(c,'M1 6Q21 34 55 35L88 63 M55 40L42 55L67 48L58 58L74 53',null,gold,1.8);
   for(let j=-1;j<=1;j++){
    c.save();c.translate(86,62);c.rotate(j*.64);
    shape(c,'M-5-3Q16-11 26 0L30 7Q17 0-4 6Z',soot,rim,2);
    shape(c,'M23 2Q36 4 30 20Q42 6 27-3Z',rice,soot,1.9);c.restore()
   }c.restore()
 }
 function lake(c,w,h,a){
  const driven=Number.isFinite(a.lift),lift=driven?fit(a.lift):0;
  if(driven?lift<=0:(!a.heat&&!a.rise))return;
  let {t,age,low,hit,spark,heat,rise}=a;
  ({soot,jade,fog,rice,red,gold,rim,hair,fin,under,fold,scale,lip,horn,pearl,wash,whisker}=state.light?day:night);
  const size=Math.min(h/600,w/865),crest=driven?lift:fit(heat/(state.fx===1?.42:.82)),Y=0;
  const speed=state.fx===1?.74:1,reach=driven?lift:(1-(1-fit((age+1)*speed/56))**3)*ramp(crest);
  c.save();c.translate(.506*w,.795*h);c.scale(size,size);
  c.lineJoin='round';c.lineCap='round';
  for(let j=0;j<5;j++){
   const time=driven?((t*.26+.2*j)%1):rise?(1-rise)*.55:((age*.013+.2*j)%1);
   c.beginPath();c.ellipse(0,Y,18+time*275,3+time*21,0,0,2*Math.PI);
   c.strokeStyle=rgba(j%2?soot:rice,(1-time)*(driven?ramp(lift/.15)*(.18+.45*lift+.16*hit):.7*rise+.86*heat));c.lineWidth=1.6+(1-time)*3;c.stroke()
  }
  if(!driven&&rise){c.restore();return}
  c.save();clipBox(c,{x:-650,y:-530,w:1300,h:532});
  // Loudness places the whole articulated pose relative to the lake, independent
  // of the age of a beat. The early bend reveals horns/head before the long neck;
  // the linear upper range leaves visible travel even near maximum loudness.
  const immersion=driven?18+250*(1-lift)+195*(1-lift)**12:365*(1-reach);
  c.translate(0,immersion);
  if(driven)c.scale(.94,.94);
  // Cubic spine. Tangents control the width of the body, dorsal fins, belly and overlapping scales.
  let dx=20*Math.sin(t*1.7)*reach,dy=14*Math.cos(t*2.27)-17*hit-12*low;
  const knots=[[-20,56],[102,4],[245,-48],[176,-121],[128,-172],[-130,-80],[-190+dx,-184],[-241+dx,-278],[-141+dx,-312+dy],[-31+dx,-294+dy]];
  const px=new Float64Array(109),py=new Float64Array(109),nx=new Float64Array(109),ny=new Float64Array(109);
  for(let k=0;k<=108;k++){
   const m=Math.min(2,Math.floor(k/36)),u=k/36-m,v=1-u;
   const A=knots[m*3],B=knots[m*3+1],C=knots[m*3+2],D=knots[m*3+3];
   const aa=v**3,bb=3*u*v*v,cc=3*u*u*v,dd=u**3;
   px[k]=A[0]*aa+B[0]*bb+C[0]*cc+D[0]*dd;py[k]=A[1]*aa+B[1]*bb+C[1]*cc+D[1]*dd
  }
  for(let i=0;i<=108;i++){
   const p=Math.max(0,i-1),q=Math.min(i+1,108),r=(14+12*Math.sin(i*.019)+4*Math.cos(i*.088)+1.9*low)/Math.hypot(px[q]-px[p],py[q]-py[p]);
   nx[i]=(py[q]-py[p])*r;ny[i]=(px[p]-px[q])*r
  }
  const at=(j,v)=>[px[j]+nx[j]*v,py[j]+ny[j]*v];
  const band=(x,y,paint)=>{
   c.beginPath();for(let i=0;i<=108;i++)c.lineTo(px[i]+nx[i]*x,py[i]+ny[i]*x);for(let i=108;i>=0;i--)c.lineTo(px[i]+nx[i]*y,py[i]+ny[i]*y);
   c.closePath();c.fillStyle=paint;c.fill()
  };
  const edge=(d,ink,width)=>{c.beginPath();for(let i=0;i<=108;i++)c.lineTo(px[i]+nx[i]*d,py[i]+ny[i]*d);c.strokeStyle=ink;c.lineWidth=width;c.stroke()};
  // The body covers the roots of the fins, so all fins of one ink are one shape.
  for(const ink of [fin,jade]){
   c.beginPath();
   for(let i=2;i<106;i+=2)if((i%6?fin:jade)===ink){c.moveTo(...at(i-2,.89));c.lineTo(...at(i,1.33+noiseV(i+7)*.53));c.lineTo(...at(i+1,.83));c.closePath()}
   c.fillStyle=ink;c.fill()
  }
  paw(c,...at(37,-.13),.21+.16*a.snap,.74);
  if(hair)band(-1.24,1.2,rim);
  band(-1.13,1.1,soot);band(-.74,.87,jade);band(-1.01,-.65,under);band(.34,.58,fold);
  edge(-.88,rice,1.65);edge(.9,gold,1.85);
  // Opaque, separate scale arcs share two stroke styles. Submit each style once.
  const scaleGold=new Path2D(),scaleJade=new Path2D(),belly=new Path2D();
  for(let i=2;i<108;i+=2){
    belly.moveTo(...at(i,-1.05));belly.lineTo(...at(i-1,-.62));
    for(let j=-1;j<=2;j++){
      const d=j*.34-.12,jj=i-(j&1),p=(i+3*j)%5===0?scaleGold:scaleJade;
      p.moveTo(...at(jj,d-.17));p.quadraticCurveTo(...at(jj+2,d),...at(jj,d+.17));
    }
  }
  c.strokeStyle=soot;c.lineWidth=1.6;c.stroke(belly);
  c.lineWidth=1.12;c.strokeStyle=scale;c.stroke(scaleJade);c.strokeStyle=gold;c.stroke(scaleGold);
  paw(c,...at(79,-.3),.015-.31*a.snap,1.08);
  c.save();c.translate(px[108],py[108]);c.rotate(-.21+Math.sin(t*2)*.08-.15*hit);
  head(c,a);
  // Yeouiju and its trail.
  let ox=145+10*Math.sin(t*3.1),oy=1+11*Math.cos(t*3);
  dot(c,ox,oy,20+spark*6,'#fff2cc51');dot(c,ox,oy,13,rice);dot(c,ox,oy,10,pearl);dot(c,ox-3,oy-3,4.5,'#fffad6');
  c.restore();c.restore();
  if(driven)c.globalAlpha*=ramp(lift/.18);
  const burst=driven?lift*(.09+.22*hit+.09*low):(1-ramp((age-6)/59))*(.52+.48*reach);
  for(let j=0;j<(driven?28:80);j++){
   let u=noiseV(j+41),k=((driven?t*.24:age/68)+noiseV(j+114)*.47)%1,sign=j%2?1:-1;
   let x=sign*(13+k*(102+178*u)),y=-(35+235*burst+hit*69)*(1-u*.71)*4*k*(1-k);
   if(k<.97)seg(c,x,y,x+sign*(1+6*burst),y+(.5-k)*13,rgba(j%4?rice:jade,crest*(driven?.3+.45*hit:.9)),1+3*noiseV(j))
  }
  for(let sign of [-1,1]){
   c.save();c.scale(sign,1);c.scale(.7+.61*burst+.24*low,.45+burst*1.8+hit*.32);
   const fine=1.5*size*Math.min(devicePixelRatio,2);
   c.drawImage(painted(state.light?'wash':'night wash',Math.ceil(260*fine),Math.ceil(110*fine),fine,fine,14*fine,86*fine,c=>{
   c.lineCap=c.lineJoin='round';
   for(let i=0;i<3;i++){
    c.save();c.translate(i*22,7*i);c.scale(1-i*.08,1-i*.23);
    shape(c,'M-8 0C57-11 41-78 117-62 Q154-52 127-27 Q133-44 116-37 Q108-22 87-14 Q148-30 188 6L43 9Z',i%2?jade:wash,rice,3);
    shape(c,'M2 1 Q32-1 62-37 Q103-84 132-48 Q119-55 106-38 Q98-49 90-35 Q89-26 77-32 Q50 9 7 5Z',rice);
    shape(c,'M3 5Q84-10 99-45 M29 6Q92-4 112-29',null,rice,1.72);c.restore()
   }}),-14,-86,Math.ceil(260*fine)/fine,Math.ceil(110*fine)/fine);
   c.restore()
  }
  c.restore()
 }
 return lake
})();

const TAU=Math.PI*2;
function ellipseStroke(c,x,y,rx,ry,ang,col,width=1,start=0,end=TAU){
 c.beginPath();c.ellipse(x,y,rx,ry,ang,start,end);c.strokeStyle=col;c.lineWidth=width;c.stroke()
}
function radialLight(c,x,y,rad,stops){
 const g=c.createRadialGradient(x,y,0,x,y,rad);
 for(let [a,s] of stops)g.addColorStop(a,s);
 dot(c,x,y,rad,g)
}
const vitreous=['#0a5669','#088a84','#50c3a5','#ecab52','#f7db84','#ca623d','#972e55','#5b3e89','#3050a3','#197499'];
// The same ten glasses with daylight behind them.
const daylit=['#1a8db0','#0fa596','#62cda4','#f3ab35','#fbd95c','#e76c40','#c8406f','#8059bd','#4169cb','#2b9fd0'];
// Leaded tracery grows outwards in three independent rings.
function glassPane(c,coords,color,edge='#101728',line=3.4){
 polygon(c,coords,color);c.lineWidth=line;c.strokeStyle=edge;c.stroke()
}
// Equal lancets of one ring, at the given angles. They share their inks, so each pane is one shape.
function lancets(c,angles,r,b,Y,col,lift){
 const J=[-b*.31,-Y-(r-Y)*.71],K=[0,-Y-(r-Y)*.29],A=[0,-Y],T=[0,-r],L=[-b,-Y-(r-Y)*.43],R=[b,L[1]];
 const day=state.light,hue=(day?daylit:vitreous)[col%10],lit=day?mixRGB(hue,'#ffffff',.46+lift*.2):mixRGB(hue,'#fff0ac',.23+lift*.27),edge=day?'#2c2a33':'#131627';
 const turns=angles.map(v=>[Math.cos(v),Math.sin(v)]);
 const trace=(points,closed)=>{
  c.beginPath();
  for(const [k,s] of turns){points.forEach(([x,y],i)=>i?c.lineTo(x*k-y*s,x*s+y*k):c.moveTo(x*k-y*s,x*s+y*k));if(closed)c.closePath()}
 };
 for(const [points,ink,line] of [[[A,L,J,T,R],hue,3.3],[[K,L,J],lit,2.25],[[J,T,R],day?mixRGB(hue,'#ffffff',.26):mixRGB(hue,'#fff5ce',.3),2],[[R,K,A],day?mixRGB(hue,'#3a1f5c',.16):mixRGB(hue,'#111732',.24),2]]){
  trace(points,true);c.fillStyle=ink;c.fill();c.lineWidth=line;c.strokeStyle=edge;c.stroke()
 }
 trace([A,J,T],false);c.strokeStyle=day?'#fff6d8':rgba('#ffdf95',.65);c.lineWidth=.94;c.stroke()
}
// The window by day: pale limestone with small panes let into it. The sun stands at the upper left, so
// every pane throws a pool of its colour on the stone below it to the right.
function cathedralByDay(g){
 const stone='#f9f3e2',lead='#33303a',ochre='#c48a2c',gold='#e9b95a';
 fill(g,-530,-375,1060,750,stone);
 const kite=(r,s=1)=>[[Math.cos(-.078)*r,Math.sin(-.078)*r*s],[r+32*s,0],[r*Math.cos(.078),r*Math.sin(.078)*s],[r-32*s,0]];
 const turn=(k,paint)=>{g.save();g.rotate(TAU*k/40);paint();g.restore()};
 const hueOf=(k,j)=>daylit[(k%5+j*2+7)%10];
 g.lineJoin=g.lineCap='round';
 // Dressed blocks between the panes.
 for(let k=0;k<40;k++)turn(k+.5,()=>{for(let j=-1;j<4;j++)polygon(g,kite(259+j*62),mixRGB(stone,'#eadfc4',(.1+.55*noiseV(k*3+j))*[1,1,.9,.6,.25][j+1]))});
 for(let k=0;k<40;k++)turn(k,()=>{for(let j=0;j<5;j++){const pts=kite(228+j*62);strokePts(g,pts.concat([pts[0]]),mixRGB('#e0d3b4',stone,j*.17),6)}});
 g.save();g.translate(9,11);g.globalAlpha=.2;
 for(let k=0;k<40;k++)turn(k+1,()=>{for(let j=1;j<5;j++)polygon(g,kite(228+j*62,.96),hueOf(k,j))});
 g.restore();
 for(let k=0;k<40;k++)turn(k+1,()=>{
  for(let j=0;j<5;j++){
   const r=228+j*62,pts=kite(r,.86),hue=hueOf(k,j),q=noiseV(k+j);
   glassPane(g,pts,mixRGB(hue,'#fffdf4',(j?.34:.6)+.3*q),mixRGB(lead,stone,j?.22:.6),j?2.3:1.6);
   polygon(g,[pts[3],pts[0],pts[1]],rgba('#ffffff',.22))
  }
  dot(g,276,0,7.4,lead);dot(g,276,0,5,k%2?'#3fb0bd':gold)
 });
 // Rings of brass set in the stone.
 for(let r of [193,202,211,244,254,263,290,298]){ellipseStroke(g,0,0,r,r,0,stone,6);ellipseStroke(g,.5,.7,r,r,0,'#8a5f1f',3);ellipseStroke(g,0,0,r,r,0,ochre,2)}
 for(let k=0;k<32;k++)lancets(g,[(k+1)*TAU/32],245,17,201,[0,8,5,9][k%4],.15);
 for(let side of [-1,1])for(let i=0;i<2;i++)for(let j=-3;j<=3;j++){
  const x=side*(282+65*i),y=j*84+42*i,pts=[[x-29,y],[x,y-42],[x+29,y],[x,y+42]],hue=daylit[(i+10+j*2+10)%10];
  g.save();g.translate(7,9);polygon(g,pts,rgba(mixRGB(hue,'#6b5a3c',.3),.34));g.restore();
  glassPane(g,pts,mixRGB(hue,'#ffffff',.16),lead,4.4);
  polygon(g,[pts[0],pts[1],[x,y]],rgba('#ffffff',.34));polygon(g,[pts[1],pts[2],[x,y]],rgba('#ffffff',.14));polygon(g,[pts[3],pts[2],[x,y]],rgba('#2c1f4a',.12));
  strokePts(g,[pts[0],pts[2]],lead,1.4);strokePts(g,[pts[1],pts[3]],lead,1.4);
  strokePts(g,pts.concat([pts[0]]),gold,1);
  dot(g,x,y,7.6,lead);dot(g,x,y,5.6,j%2?gold:'#17b79c')
 }
 // Clear quarries behind the rose, lit from the middle.
 const clear=g.createRadialGradient(0,0,20,0,0,200);clear.addColorStop(0,'#ffdf8a');clear.addColorStop(.6,'#fdfaee');clear.addColorStop(1,'#d6eef2');
 dot(g,0,0,200,clear);
 for(let k=0;k<20;k++)for(const s of [-1,1]){
  // Curved leads that cross into a net of lozenges.
  const pts=Array.from({length:19},(_,i)=>{const r=30+i*9.4,v=TAU*k/20+s*i*.052;return [r*Math.cos(v),r*Math.sin(v)]});
  strokePts(g,pts,rgba('#5d6f78',.42),1.1)
 }
 ellipseStroke(g,0,0,197,197,0,rgba('#4f8a99',.22),6)
}
// The fixed window around the rings.
function cathedral(g){
 fill(g,-500,-375,1000,750,'#0b1c2a');
 g.save();
 for(let k=0;k<40;k++){
  g.rotate(TAU/40);
  for(let j=0;j<5;j++){
   const r=228+j*62;
   const A=[Math.cos(-.078)*r,Math.sin(-.078)*r],B=[r+32,0],C=[r*Math.cos(.078),r*Math.sin(.078)],D=[r-32,0];
   glassPane(g,[A,B,C,D],mixRGB(vitreous[(k%5+j*2+7)%10],'#111735',.33+.32*noiseV(k+j)),'#0b1420',4)
  }
  let x=276;dot(g,x,0,7.4,'#111126');dot(g,x,0,4.6,k%2?'#468997':'#e8b55a')
 }
 for(let r of [193,202,211,244,254,263,290,298]){
   ellipseStroke(g,0,0,r,r,0,'#0d1922',6);ellipseStroke(g,0,0,r,r,0,'#d9b477',1.8)
 }
 for(let k=0;k<32;k++)lancets(g,[(k+1)*TAU/32],245,17,201,[0,8,5,9][k%4],.15);
 g.restore();
 g.lineJoin=g.lineCap='round';
 for(let side of [-1,1]){
  g.save();g.scale(side,1);
  for(let i=0;i<2;i++){
   const x=282+65*i;
   for(let j=-3;j<=3;j++){
    const y=j*84+42*i,points=[[x-29,y],[x,y-42],[x+29,y],[x,y+42]];
    glassPane(g,points,mixRGB(vitreous[(i+10+j*2+10)%10],'#0d1a26',.47),'#101d27',4);
    strokePts(g,points.concat([points[0]]),'#d5ae6d',.83);
    dot(g,x,y,6,j%2?'#ca9c53':'#0ab493')
   }
  }g.restore()
 }
 dot(g,0,0,200,'#101a2b')
}
function drawRosette(c,w,h,a){
  const {t,heat,high,spark,low,mid,hit,slam,snap,age}=a;
  const day=state.light,m=Math.min(w/615,h/537);
  c.save();fill(c,0,0,w,h,day?'#f9f3e2':'#091721');c.translate(w*.5,h*.5);c.scale(m,m);
  const W=Math.min(day?530:500,w/m*.5),H=Math.min(375,h/m*.5);
  plate(c,day?'cathedral by day':'cathedral',-W,-H,W*2,H*2,day?cathedralByDay:cathedral);
  const bloom=ramp(heat*1.5)*(.47+.53*ramp(age/32));
  // On the drop the clear glass behind the rose fills with gold.
  if(day&&bloom)radialLight(c,0,0,200,[[0,rgba('#ffd04e',.75*bloom)],[.62,rgba('#ffd84f',.75*bloom*bloom)],[1,rgba('#ffc02e',.68*bloom*bloom)]]);
  c.lineJoin='round';
  // Four-point glints at one distance from the centre, as one shape.
  const glints=(angles,y,r,col)=>{
   c.beginPath();
   for(const v of angles){const k=Math.cos(v),s=Math.sin(v);[[0,-r],[.105*r,-.13*r],[r*.66,0],[r*.105,r*.13],[0,r],[-.105*r,.13*r],[-r*.66,0],[-r*.105,-.13*r]].forEach(([p,q],i)=>{q+=y;i?c.lineTo(p*k-q*s,p*s+q*k):c.moveTo(p*k-q*s,p*s+q*k)});c.closePath()}
   c.fillStyle=col;c.fill()
  };
  for(let i=0;i<3;i++){
    c.save();
    c.rotate([.13,-.21,.23][i]*t+(.26+i*.18)*bloom*(i===1?-1:1));
    const n=[20,14,9][i],v=[high,mid,low][i],u=[spark,snap,hit][i];
    const r=[150,98,56][i]+v*19+u*9+[23,28,19][i]*bloom;
    const angles=Array.from({length:n},(_,j)=>(j+1)*TAU/n);
    [[8,0,9,1],[6,3,5,7],[3,4,5,2]][i].forEach((k,q)=>lancets(c,angles.filter((_,j)=>j%4===q),r+(q%2?0:6),[24,23,20][i]*(.76+.24*v+.27*bloom),[68,36,9][i],k,v+u*.4));
    if(i===0){
     c.beginPath();for(const v of angles){const x=192*Math.sin(v),y=-192*Math.cos(v);c.moveTo(x+3.7,y);c.arc(x,y,3.7,0,TAU)}c.fillStyle=day?'#c17a1d':'#f8be68';c.fill();
     if(spark+.4*heat>.3)glints(angles.filter((_,j)=>j%3===0||heat>.5),-193,3+spark*11+heat*5,day?'#b23a55':'#fff4cb')
    }
    if(i===1&&bloom>.1)glints(angles,-r-5,(5+spark*11)*bloom,day?'#e0662c':'#ffeab2');
    c.restore()
  }
  let eye=13+7*low+hit*7;
  dot(c,0,0,eye+5,day?'#2c2a33':'#1c2030');dot(c,0,0,eye+2,'#efb762');dot(c,0,0,eye,day?'#d23a5c':'#ad3656');
  glints([0],0,eye*.85,'#ffefbb');
  if(!day)c.globalCompositeOperation='lighter';
  if(!day)radialLight(c,0,0,90+120*bloom,[[0,rgba('#ffc369',.32+.39*heat)],[.44,rgba('#e5662e',.05+.23*heat)],[1,'#ee401000']]);
  if(heat&&age<62)ellipseStroke(c,0,0,36+age*4,36+age*4,0,rgba(day?'#ef4a2a':'#ffcd70',slam*.95),day?4:3);
  c.restore()
}

// Original coastal pixel world. Cached scenery, musical-time motion, no wall clock.
const drawCoast=(()=>{
 let canvas,sea,rail,foreground,day=false;const sets=[{},{}];
 // The same harbour on a clear morning, in 29 colours. `morning` says which one replaces an ink of the dusk.
 const M={ink:'#233a60',glass:'#3d6390',haze:'#7f9fc2',sky1:'#6db6ea',sky2:'#8fcbf2',sky3:'#b3def7',sky4:'#d6eff9',air:'#eef8f8',white:'#ffffff',cream:'#fff3d6',butter:'#ffe08c',mist:'#bfd6ee',
  sea1:'#97d8e8',sea2:'#6cc0e0',sea3:'#4ca4d3',sea4:'#3585bb',lime:'#a8d56e',leaf:'#69b069',wood:'#3d8660',pine:'#205a52',far:'#b0d9cf',hill:'#82c3a4',coral:'#e36a55',rose:'#f7bfb5',plum:'#c98391',sand:'#ead9b5',stone:'#b7a68d',lilac:'#d2c8ec',iris:'#9b93c8'};
 const morning=Object.fromEntries(Object.entries({
  mist:'#a397ba #9fc8cd #9ba8b7 #d5e7d5',far:'#7b82a6',hill:'#56698d',leaf:'#496c76 #264f61 #6f7892',wood:'#354f72 #183c50',pine:'#223e5b',lime:'#658885 #76899a',
  white:'#617898 #ffe5c8 #fff0cc #fff0c3 #e0d5c4 #b1a9ba #ffe1a4 #cfced0',cream:'#d4d4c6 #dbadb7 #edbdaf #f0dfbd #cdd5c4 #e5c1bd #e4cfb9 #fff0bd',butter:'#ffe5a5',
  sea1:'#99b0bd #547da0 #7896b3',sea2:'#3f6490',sea3:'#668bab',haze:'#ffcb9f #81979d #9c9da5 #85b9bf #607d8b #7e8d9e #818ca4 #92a7b2 #6a798e #9eaaa5 #b4b6af #6f8e9d',
  rose:'#eab9b0',sky3:'#8dabb5',sand:'#edc6aa #9b91a0 #a7a3ad #c68b94 #d4b5ae #aaa7b5 #b8c3bd #b9b0aa #e9dcc2',lilac:'#b4adbf',plum:'#a67991 #d9a7a4',stone:'#141d36 #8a9fa6 #526783 #586780 #b78c95 #bc9b9b',sky1:'#577c94',iris:'#81859f',
  coral:'#dd8f9c #cb7e91 #243b60 #9a7088 #f1b39e #304d67 #344863',
  ink:'#5e6472 #354e72 #526780 #5b6583 #75819a #2d405e #405474 #56748c #172c46 #263e58 #273f59 #344d68 #293e58 #293c57 #162640 #0e1d35 #1e344e #245d73 #274b69 #151f39 #334b73 #3b5b73 #1d2949',
  glass:'#425f7c #3f5878 #ffd49b #ffcf99 #446178 #4b7687 #e9c89b #92babe'
 }).flatMap(([k,list])=>list.split(' ').map(v=>[v,M[k]])));
 Object.assign(morning,{'#398a8f':M.leaf,'#66b7ad':M.lime,'#3f7d88':M.leaf,'#76a6ad':M.sea3});
 const tone=c=>day?morning[c]||c:c;
 const TAU=Math.PI*2,hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 const blend=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-t)+parseInt(b.slice(k,k+2),16)*t).toString(16).padStart(2,'0')).join('');
 // The moving pixels are few but thousands of commands for the canvas, so they are set by hand on
 // a copy of the scenery and handed over as one picture.
 const inks=new Map(),abgr=col=>{let v=inks.get(col);if(v===undefined){v=(0xff000000|parseInt(col.slice(5,7),16)<<16|parseInt(col.slice(3,5),16)<<8|parseInt(col.slice(1,3),16))>>>0;inks.set(col,v)}return v};
 function pixels(source,W,H){
  const image=new ImageData(W,H),px=new Uint32Array(image.data.buffer),still=new Uint32Array(source.getContext('2d').getImageData(0,0,W,H).data.buffer);
  return {
   globalAlpha:1,fillStyle:'#000000',
   clear(){px.set(still);this.globalAlpha=1},
   show(c){c.putImageData(image,0,0)},
   fillRect(x,y,w,h){
    const from=Math.max(0,x),to=Math.min(W,x+w),end=Math.min(H,y+h),ink=abgr(this.fillStyle),a=this.globalAlpha;
    for(let row=Math.max(0,y);row<end;row++)for(let i=row*W+from,stop=row*W+to;i<stop;i++){
     if(a>=1){px[i]=ink;continue}
     const old=px[i];let mix=255;
     for(let k=16;k>=0;k-=8)mix=mix<<8|Math.round((old>>>k&255)*(1-a)+(ink>>>k&255)*a);
     px[i]=mix>>>0
    }
   }
  }
 }
 function r(g,x,y,w,h,c){g.fillStyle=tone(c);g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
 function ln(g,x,y,X,Y,c){x=Math.round(x);y=Math.round(y);X=Math.round(X);Y=Math.round(Y);let dx=Math.abs(X-x),sx=x<X?1:-1,dy=-Math.abs(Y-y),sy=y<Y?1:-1,e=dx+dy;g.fillStyle=tone(c);for(let i=0;i<3000;i++){g.fillRect(x,y,1,1);if(x===X&&y===Y)break;let q=2*e;if(q>=dy){e+=dy;x+=sx}if(q<=dx){e+=dx;y+=sy}}}
 function polygon(g,points,c){const min=Math.floor(Math.min(...points.map(p=>p[1]))),max=Math.ceil(Math.max(...points.map(p=>p[1])));for(let y=min;y<=max;y++){const xs=[];for(let i=0,j=points.length-1;i<points.length;j=i++){let a=points[j],b=points[i];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)r(g,xs[i],y,xs[i+1]-xs[i]+1,1,c)}}
 function disk(g,x,y,rr,c){for(let j=-rr;j<=rr;j++){let k=Math.floor(Math.sqrt(rr*rr-j*j));r(g,x-k,y+j,k*2+1,1,c)}}
 // Flat colours that meet in a dither of dashes, as on a 16-bit screen.
 function bands(g,W,from,to,cols){
  const n=cols.length;
  for(let y=Math.round(from);y<to;y++){
   const u=(y-from)/(to-from)*n,i=Math.min(n-1,Math.floor(u)),f=(u-i-.62)/.38;r(g,0,y,W,1,cols[i]);
   if(f>0&&i<n-1){const step=f<.4?8:4,on=f<.75?2:3;if(f<.75?y%2:1)for(let x=(y>>1)%2*step/2-step;x<W;x+=step)r(g,x,y,on,1,cols[i+1])}
  }
 }
 function puffs(g,x,y,w,h,seed){
  // A tall bank behind and a low one before it, each with its shade on the lower right.
  const heap=(n,x,w,h,seed,rows)=>{for(const [dx,dy,k,c] of rows)for(let i=0;i<n;i++){
   const u=(i+.5)/n,rr=Math.max(1,Math.round(h*(.3+.7*Math.sin(Math.PI*u))*(.6+.4*hash(seed+i))*.5)),flat=Math.max(1.2,w/n*.8/rr),cx=Math.round(x+u*w)+dx,cy=Math.round(y-rr)+dy,q=Math.max(1,Math.round(rr*k));
   for(let j=-q;j<=q+rr;j++)if(cy+j<=y){const s=Math.floor(Math.sqrt(q*q-Math.min(j,0)**2)*flat);r(g,cx-s,cy+j,s*2+1,1,c)}
  }};
  heap(8,x+w*.04,w*.92,h*1.3,seed,[[1,0,1,M.mist],[0,-1,.93,M.sky4],[-1,-1,.82,M.white]]);
  heap(11,x-w*.02,w*1.04,h*.62,seed+40,[[1,-1,1.06,M.mist],[0,0,1,M.sky4],[-1,0,.86,M.white]]);
  r(g,x-w*.06,y,w*1.12,2,M.mist);r(g,x+w*.09,y+3,w*.76,1,M.sky4);
  for(let j=0;j<7;j++)r(g,x+w*(.08+.76*hash(seed+j+99)),y-1-h*.28*hash(seed+j+29),4+w*.06*hash(seed+j),1,j%2?M.mist:M.cream)
 }
 function tree(g,x,y,n){
  r(g,x,y,1,n,M.pine);disk(g,x,y-n,n,M.pine);disk(g,x,y-n-1,Math.max(1,n-1),M.wood);if(n>2)disk(g,x-1,y-n-2,Math.max(1,n-3),M.leaf);r(g,x-1,y-2*n,2,1,M.lime)
 }
 function cloud(g,x,y,w,h,seed){
  if(day)return puffs(g,x,y,w,h,seed);
  // Sculpted banks: stepped shadow bases, broad coral middles, luminous peach rims.
  const pieces=[];for(let i=0;i<18;i++){let u=i/17,hh=h*(.30+.68*Math.sin(Math.PI*u))*(.65+.35*hash(seed+i));pieces.push([x+u*w,y-hh,w*.12,hh])}
  for(const [xx,yy,ww,hh] of pieces){r(g,xx,yy+hh*.25,ww,hh*.83,'#a978a9');r(g,xx,yy+hh*.16,ww,hh*.72,'#e49ab7');r(g,xx+1,yy,ww-2,hh*.48,'#ffbfbe');r(g,xx+2,yy,ww-4,Math.max(1,hh*.12),'#ffe0c8')}
  r(g,x-w*.05,y,w*1.13,2,'#e8a1bb');r(g,x+w*.07,y+3,w*.83,1,'#d48eae');
  for(let j=0;j<12;j++){let xx=x+hash(seed+j+99)*w,yy=y-h*hash(seed+j+29)*.42;r(g,xx,yy,3+hash(seed+j)*w*.08,1,'#f6b4c2')}
 }
 function house(g,x,y,w,h,seed,scale){
  const wall=['#eab9b0','#d4d4c6','#8dabb5','#edc6aa','#b4adbf'][seed%5],shade=['#a67991','#8a9fa6','#577c94','#b78c95','#81859f'][seed%5];
  r(g,x+3,y+2,w,h,shade);r(g,x,y,w-3,h,wall);r(g,x-2,y-2,w+4,3,'#354e72');r(g,x-1,y-3,w+2,1,seed%3?'#dd8f9c':'#76a6ad');
  if(day){const roof=seed%3?M.coral:M.sea3;r(g,x-2,y-3,w+4,3,roof);r(g,x-1,y-4,w+2,1,seed%3?M.rose:M.sea1);for(let q=1;q<w+2;q+=3)r(g,x-2+q,y-2,1,2,seed%3?M.plum:M.sea4);r(g,x-2,y,w+4,1,M.ink)}
  r(g,x+w-4,y+1,1,h-1,'#425f7c');r(g,x,y+h-2,w,2,'#526780');
  for(let yy=3;yy<h-3;yy+=7)for(let xx=3;xx<w-3;xx+=6){let lit=hash(seed*51+xx+yy)>.24;r(g,x+xx,y+yy,3,4,'#3f5878');r(g,x+xx,y+yy,2,3,lit?'#ffdc9d':'#85b9bf');if(day){r(g,x+xx,y+yy,2,3,M.ink);if(lit)r(g,x+xx,y+yy,1,2,M.sea1)}else if(lit)r(g,x+xx,y+yy,2,1,'#fff0bf')}
  if(seed%3===0){r(g,x-1,y+h-6,w+2,1,'#e5c1bd');for(let xx=0;xx<w;xx+=4)r(g,x+xx,y+h-5,1,3,'#6a798e')}
  if(seed%4===0){r(g,x+w*.6,y-7,1,5,'#5b6583');ln(g,x+w*.6-3,y-6,x+w*.6+4,y-6,'#75819a')}
  if(seed%5===1){r(g,x+2,y-6,5,3,'#b8c3bd');r(g,x+2,y-6,5,1,'#e4cfb9')}
 }
 function backdrop(W,H){
  let q=document.createElement('canvas');q.width=W;q.height=H;let g=q.getContext('2d');g.imageSmoothingEnabled=false;
  const hz=Math.round(H*.53),stops=[[0,'#26697f'],[.25,'#6eb2b8'],[.57,'#b7c0ca'],[.81,'#edb1be'],[1,'#ffd3a8']];
  for(let y=0;y<hz;y++){let t=y/hz,j=0;while(j<stops.length-2&&t>stops[j+1][0])j++;let c=blend(stops[j][1],stops[j+1][1],(t-stops[j][0])/(stops[j+1][0]-stops[j][0]));r(g,0,y,W,1,c)}
  if(day)bands(g,W,0,hz,[M.sky1,M.sky2,M.sky3,M.sky4,M.air]);
  else for(let i=0;i<70;i++){let x=hash(i+40)*W,y=hash(i+300)*H*.25;r(g,x,y,1,1,i%5?'#aad2ce':'#ffe5c8');if(i%17===0){r(g,x-1,y,3,1,'#d5e7d5');r(g,x,y-1,1,3,'#d5e7d5')}}
  const sx=W*.76,sy=H*(day?.115:.39),sr=Math.round(H*(day?.05:.064));
  if(day){disk(g,sx,sy,sr+7,M.sky2);disk(g,sx,sy,sr+3,M.sky4);disk(g,sx,sy,sr,M.butter);disk(g,sx,sy,sr-2,M.cream);disk(g,sx,sy,sr-5,M.white)}
  else{disk(g,sx,sy,sr+2,'#f2b3b1');disk(g,sx,sy,sr,'#ffe4ac');for(let i=0;i<5;i++)r(g,sx-sr,sy+sr*.1+i*3,sr*2,1,i<2?'#ffd4a4':'#eeb1b1')}
  cloud(g,-W*.08,H*.15,W*.35,H*.065,2);cloud(g,W*.30,H*.145,W*.31,H*.073,80);cloud(g,W*.70,H*.21,W*.32,H*.07,25);
  cloud(g,W*.12,H*.31,W*.25,H*.032,133);cloud(g,W*.49,H*.37,W*.20,H*.032,209);
  for(let i=0;i<20;i++)r(g,hash(i+30)*W,H*(.40+hash(i+54)*.065),W*(.025+.05*hash(i)),1,day?i%2?M.white:M.sky4:i%2?'#f4b8b7':'#df9db0');
  // Distant violet headlands, then a thin harbor skyline.
  for(let k=0;k<3;k++){const pts=[[0,H*.59]];for(let x=0;x<=W+4;x+=4){let u=x/W;pts.push([x,H*(.50+k*.027-.045*Math.sin(u*8+k*1.7)-.018*Math.sin(u*21+k))])}pts.push([W,H*.63]);polygon(g,pts,['#a397ba','#7b82a6','#56698d'][k])}
  for(let i=0;i<75;i++){let x=W*(.42+hash(i+703)*.58),y=H*.544,hh=2+hash(i+45)*H*.033;const ww=2+hash(i+81)*4;r(g,x,y-hh,ww,hh,day&&i%3===1?M.sky4:'#617898');if(day)r(g,x+ww-1,y-hh,1,hh,M.mist);if(i%3===0)r(g,x+1,y-hh+2,1,1,'#ffcb9f')}
  for(let y=hz+7;y<H*.9;y++){let t=(y-hz)/(H*.9-hz);r(g,0,y,W,1,blend('#698bab','#233e72',Math.min(1,t)))}
  if(day)bands(g,W,hz+7,H*.9,[M.sea1,M.sea2,M.sea3,M.sea4]);
  r(g,0,hz+6,W,1,'#dbadb7');r(g,W*.55,hz+8,W*.45,1,'#99b0bd');
  // Warm path of sun on the otherwise indigo bay.
  for(let i=0;i<115;i++){let v=hash(i+211),x=sx+(hash(i+31)-.5)*W*(.035+v*.20),y=H*(.57+v*.26);r(g,x,y,2+hash(i+96)*9,1,(day?[M.white,M.cream,M.white,M.sea1]:['#b49fb4','#dbacb7','#efbcb5','#869bb3'])[i%4])}
  // Terrace wall follows the hills; individual homes sit on their own stepped plots.
  const land=[[0,H*.34],[W*.05,H*.365],[W*.12,H*.43],[W*.18,H*.46],[W*.25,H*.52],[W*.32,H*.57],[W*.39,H*.63],[W*.47,H*.70],[W*.49,H*.74],[0,H*.79]];
  polygon(g,land,'#354f72');
  if(day){
   // A green hill with light on its ridge and trees between the homes.
   const ridge=x=>{for(let i=1;i<9;i++)if(x<=land[i][0]||i===8){const [a,b]=[land[i-1],land[i]];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}};
   for(let x=0;x<W*.47;x++){const y=ridge(x),d=3+5*hash(x>>2);r(g,x,y,1,d,M.leaf);r(g,x,y,1,1,M.lime)}
   for(let i=0;i<46;i++){const x=W*.47*hash(i+811),y=ridge(x);tree(g,Math.round(x),Math.round(y+2+(H*.76-y)*hash(i+907)*.8),2+Math.floor(hash(i+77)*3))}
  }
  for(let row=0;row<5;row++){let ground=H*(.43+row*.065),limit=W*(.08+row*.085);ln(g,0,ground+H*.024,limit+10,ground+H*.024,'#6f7892');for(let x=-9,idx=0;x<limit;x+=17+hash(idx+row*80)*8,idx++){let seed=row*37+idx,ww=13+Math.floor(hash(seed+19)*11),hh=9+hash(seed+41)*H*.045;house(g,Math.round(x),Math.round(ground-hh),ww,Math.round(hh),seed,1)}}
  // High apartment roofs and balconies make the near town feel inhabited.
  house(g,W*.015,H*.54,W*.065,H*.17,36,1);house(g,W*.105,H*.605,W*.059,H*.11,22,1);house(g,W*.21,H*.65,W*.061,H*.084,8,1);
  for(let i=0;i<19;i++){let x=W*(.015+hash(i+33)*.39),y=H*(.69+hash(i+53)*.055);r(g,x,y,5,3,'#223e5b');r(g,x+1,y-2,3,3,'#496c76');r(g,x+1,y-2,2,1,'#658885')}
  polygon(g,[[0,H*.756],[W*.46,H*.728],[W*.50,H*.746],[0,H*.789]],'#9b91a0');ln(g,0,H*.76,W*.48,H*.735,'#edbdaf');ln(g,0,H*.78,W*.49,H*.752,'#526783');
  for(let i=0;i<14;i++){let x=W*(i*.035),y=H*(.76-i*.0018);r(g,x,y-8,1,8,'#2d405e');r(g,x-1,y-9,3,2,'#ffe1a4');r(g,x-2,y-8,5,1,'#bc9b9b')}
  // Breakwater, red lantern lighthouse, and a crane silhouette.
  const lx=W*.88,ly=H*.61;r(g,lx-24,ly+9,51,3,'#334b73');r(g,lx-25,ly+8,53,1,'#9ba8b7');r(g,lx-4,ly-9,7,18,'#e0d5c4');r(g,lx,ly-9,3,18,'#92a7b2');r(g,lx-4,ly+1,7,3,'#cb7e91');r(g,lx-5,ly-12,9,3,'#344863');r(g,lx-3,ly-16,5,4,'#ffe5a5');r(g,lx-5,ly-17,9,1,'#9a7088');r(g,lx-2,ly-19,3,2,'#d9a7a4');
  // Tiny shrine roof above the town, entirely original architecture.
  const tx=W*.065,ty=H*.365;r(g,tx-4,ty-9,8,9,'#c68b94');polygon(g,[[tx-10,ty-9],[tx-5,ty-11],[tx,ty-15],[tx+5,ty-11],[tx+10,ty-9]],'#304d67');r(g,tx-2,ty-7,4,6,'#ffcf99');
  // Near sea wall and railway stonework.
  r(g,0,H*.854,W,H*.146,day?M.stone:'#1d2949');r(g,0,H*.857,W,2,'#a7a3ad');r(g,0,H*.868,W,5,'#586780');
  for(let y=H*.88,row=0;y<H;y+=6,row++)for(let x=-row%2*8;x<W;x+=17){r(g,x,y,15,4,day?M.sand:['#354664','#3d4d69','#485570'][(Math.floor(x/17)+row+6)%3]);r(g,x,y,14,1,day?M.cream:'#55607b')}
  for(let x=0;x<W;x+=9)r(g,x,H*.925,5,8,'#141d36');r(g,0,H*.923,W,2,'#aaa7b5');r(g,0,H*.935,W,2,'#151f39');r(g,0,H*.946,W,1,'#818ca4');
  return q;
 }
 // Draw the detailed carriages just once at pixel scale. Translate the
 // completed sprite continuously instead of rounding every wheel and window.
 function railway(W,H){
  const car=Math.round(W*.245),ch=Math.max(23,Math.round(H*.108)),gap=3,total=(car+gap)*4;
  const sprite=document.createElement('canvas');sprite.width=total+6;sprite.height=ch+22;
  const g=sprite.getContext('2d'),front=total+2,x=2,y=13;
  for(let k=0;k<4;k++){let xx=Math.round(x+k*(car+gap));
   r(g,xx+5,y-3,car-10,3,'#6f8e9d');r(g,xx+7,y-3,car-14,1,'#cfced0');r(g,xx+2,y,car-4,ch,'#f0dfbd');r(g,xx,y+3,car,ch-7,'#cdd5c4');r(g,xx+1,y+2,car-2,2,'#fff0cc');
   r(g,xx,y+ch*.66,car,ch*.29,'#398a8f');r(g,xx,y+ch*.68,car,1,'#66b7ad');r(g,xx,y+ch*.87,car,2,'#245d73');r(g,xx+2,y+ch-2,car-4,2,'#b4b6af');r(g,xx+5,y+ch,car-10,3,'#293c57');
   const count=5,step=(car-14)/count;for(let j=0;j<count;j++){let wx=Math.round(xx+7+j*step),ww=Math.floor(step)-4,wh=Math.floor(ch*.40);r(g,wx,y+5,ww,wh,'#3b5b73');r(g,wx+1,y+6,ww-2,wh-2,j%3?'#e9c89b':'#92babe');if(day){r(g,wx+1,y+6,ww-2,wh-2,M.glass);for(let q=0;q<wh-2;q++)r(g,wx+ww*.32-q*.5+(j%2)*3,y+6+q,3,1,M.haze)}else r(g,wx+1,y+6,ww-2,1,'#fff0c3');r(g,wx+ww*.55,y+6,1,wh-1,'#607d8b');if(j%2){r(g,wx+3,y+wh+1,3,2,'#5e6472');r(g,wx+4,y+wh-1,2,3,'#5e6472')}}
   for(let d=0;d<2;d++){let dx=xx+3+d*(car-10);r(g,dx,y+4,4,ch-7,'#9eaaa5');r(g,dx+1,y+5,2,ch*.36,'#4b7687');r(g,dx+1,y+ch*.55,1,1,'#e9dcc2')}
   for(let j=0;j<2;j++){let bx=xx+car*(j?.78:.20);r(g,bx-5,y+ch+1,11,4,'#162640');r(g,bx-4,y+ch+3,3,2,'#0e1d35');r(g,bx+3,y+ch+3,3,2,'#0e1d35');r(g,bx-3,y+ch+3,1,1,'#7e8d9e');r(g,bx+4,y+ch+3,1,1,'#7e8d9e')}
   if(k<3)r(g,xx+car,y+ch*.4,gap,ch*.5,'#1e344e');
   if(k===1||k===2){let px=xx+car*.57;ln(g,px,y-4,px+5,y-10,'#293e58');ln(g,px+5,y-10,px+11,y-4,'#293e58');r(g,px+2,y-11,8,1,'#81979d')}
  }
  r(g,front-5,y+3,5,ch-7,'#3f7d88');r(g,front-5,y+5,4,ch*.35,'#274b69');r(g,front-3,y+ch*.69,3,2,'#fff0bd');r(g,front-3,y+ch*.85,2,1,'#f1b39e');
  return {sprite,total,period:W*1.5+total,y:Math.round(H*.922)-ch-4-y}

 }
 function wires(W,H){
  const img=document.createElement('canvas');img.width=W;img.height=H;
  const g=img.getContext('2d');
  // Catenary and close vegetation form the final, sharp ink-dark frame.
  for(let k=0;k<2;k++){let px=W*(k?.967:.033);r(g,px,H*.605,3,H*.35,'#172c46');r(g,px+1,H*.61,1,H*.31,'#446178');r(g,px-7,H*.61,24,2,'#263e58');ln(g,px+2,H*.64,px+14,H*.615,'#273f59');r(g,px+13,H*.613,2,6,'#9c9da5')}
  let lastX=0,lastY=H*.611;for(let x=4;x<=W+4;x+=4){let yy=H*(.611+.025*Math.sin(Math.PI*x/W));ln(g,lastX,lastY,x,yy,'#344d68');lastX=x;lastY=yy}
  for(let i=0;i<80;i++){let x=hash(i+250)*W,y=H*(.982+hash(i+390)*.02),hh=3+hash(i+59)*H*.028,wind=Math.round(Math.sin(i));ln(g,x,y,x-2+wind,y-hh,'#183c50');ln(g,x,y,x+3,y-hh*.7,'#264f61');if(i%7===0)r(g,x-3+wind,y-hh,3,1,'#76899a')}
  return img
 }
 const bursts=Array(7);
 function fireworks(g,W,H,a){
  if(!(a.heat>0))return;
  // By day the shells leave coloured smoke.
  const palettes=day?[[M.white,'#ef5a48','#f59a4c',M.butter],[M.white,'#d8488c','#ee86b4',M.rose],[M.white,'#5b55c9',M.sea4,M.iris]]:[['#fff6cf','#ffd079','#ed947c','#a56d91'],['#fff2da','#ffb4b1','#e87fae','#985c93'],['#edffed','#98ebdb','#61bccb','#557fae']];
  for(let k=0;k<7;k++){let age=(a.age||0)-k*20+17;if(age<0)continue;let cycle=Math.floor(age/154);age%=154;if(age>116)continue;
   const seed=k+cycle*19,cx=W*(.30+.59*hash(seed+71)),cy=H*(.15+.22*hash(seed+97)),pal=palettes[k%3];
   if(age<12){let yy=H*.57+(cy-H*.57)*age/12;r(g,cx,yy,1,3,pal[0]);r(g,cx,yy+4,1,6,pal[2]);continue}
   const u=(age-12)/104,rad=H*(.13+.045*hash(seed+63))*(1-Math.pow(1-u,3.5))*(a.lift==null?1:.55+.65*a.lift),fall=u*u*H*.135,fade=Math.min(1,(1-u)*2.1)*Math.min(1,a.heat*1.5);
   g.globalAlpha=fade;
   // A burst keeps its directions until the next launch. Group particles by ink.
   let rays=bursts[k];
   if(rays?.seed!==seed){
    rays=bursts[k]={seed,points:new Float32Array(64*3)};
    for(let i=0;i<64;i++){
     const th=i*TAU/64+seed*.38;
     rays.points[i*3]=Math.cos(th);rays.points[i*3+1]=Math.sin(th);rays.points[i*3+2]=.84+.16*hash(i+seed*81)
    }
   }
   const pts=rays.points;
   for(const tail of day?[5,3,1,0]:[7,5,3,2,1,0]){
    g.fillStyle=pal[tail>4?3:tail>1?2:tail?1:0];
    const offset=tail*(.7+u*1.4),base=cy+fall-tail*.38,dot=tail===0&&u<.25||day&&tail<4?2:1;
    for(let j=0;j<pts.length;j+=3){
     const d=rad*pts[j+2]-offset;if(d<0)continue;
     const x=Math.round(cx+pts[j]*d),y=Math.round(base+pts[j+1]*d);
     g.fillRect(x,y,dot,1);
     if(tail===1&&j%12===0&&u>.28)g.fillRect(x,y+Math.round(2+u*4),1,1)
    }
   }
   if(u<.19){disk(g,cx,cy,Math.max(1,Math.round(3*(1-u/.19))),pal[0]);r(g,cx-6,cy,13,1,pal[1]);r(g,cx,cy-6,1,13,pal[1])}
   g.globalAlpha=fade*.43;for(let j=0;j<13;j++){let yy=H*(.56+j*.019),xx=cx+(hash(j+seed*31)-.5)*j*2.4;r(g,xx,yy,2+j*.8,1,pal[j%3===0?0:2])}g.globalAlpha=1;
  }
 }
 return function drawCoast(c,w,h,a={}){
  if(w<=0||h<=0)return;
  const W=Math.min(960,Math.max(360,Math.ceil(170*w/h),Math.min(720,Math.round(w/1.6)))),H=Math.max(170,Math.round(W*h/w)),next=W+'/'+H;
  day=state.light;const set=sets[+day];
  if(!canvas)canvas=document.createElement('canvas');if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
  if(set.key!==next)Object.assign(set,{sea:pixels(backdrop(W,H),W,H),rail:railway(W,H),foreground:wires(W,H),key:next});
  ({sea,rail,foreground}=set);
  const g=sea,t=a.t||0;g.clear();
  for(let i=0;i<210;i++){let v=hash(i+501),x=(hash(i+351)*W+t*(.4+v*.8))%W,y=H*(.565+v*.283);if(x<W*.49&&y<H*(.79-x/W*.09))continue;let sh=.5+.5*Math.sin(t*1.4+i*2.3);r(g,x,y,2+v*9*hash(i+189),1,sh>.89?'#9fc8cd':sh>.58?'#668bab':i%3?'#3f6490':'#547da0')}
  const bx=W*(.63+.008*Math.sin(t*.13)),by=H*.70+Math.round(Math.sin(t*.8)*.6);polygon(g,[[bx-11,by],[bx+13,by],[bx+9,by+4],[bx-7,by+4]],'#243b60');r(g,bx-4,by-5,9,5,'#d4b5ae');r(g,bx-3,by-4,3,3,'#ffd49b');r(g,bx+5,by-13,1,13,'#405474');ln(g,bx+5,by-12,bx+11,by-6,'#b1a9ba');if(day)polygon(g,[[bx+4,by-13],[bx+4,by-2],[bx-6,by-2]],M.white);r(g,bx-6,by+6,17,1,'#7896b3');
  // Paired seabirds glide even during quiet musical passages.
  for(let i=0;i<4;i++){let x=(W*.55+i*18+t*(2+i*.2))%(W+30)-15,y=H*.44+Math.sin(t*.4+i)*3;ln(g,x-3,y-1,x,y,'#56748c');ln(g,x,y,x+3,y-1,'#56748c')}
  fireworks(g,W,H,a);
  const front=(W*.89+t*9)%rail.period;
  r(g,front+2,Math.round(H*.922)-1,11+(a.low||0)*5,1,'#b9b0aa');
  g.show(canvas.getContext('2d'));
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  const zoom=Math.max(w/W,h/H);
  c.translate((w-zoom*W)*.5,(h-zoom*H)*.5);c.scale(zoom,zoom);
  c.imageSmoothingEnabled=false;c.drawImage(canvas,0,0);
  c.imageSmoothingEnabled=true;c.drawImage(rail.sprite,front-rail.total-2,rail.y);
  c.imageSmoothingEnabled=false;c.drawImage(foreground,0,0);c.restore();
 }
})();

/* Tide — engraved ocean. All motion is a pure function of analysed sound. */
function tide(c,w,h,a,n,preparing=false){
 // Two printings from the same blocks: cream paper by day, an indigo night under a full moon.
 // paper = foam and light lines, ground = the sheet, sheet = the palest water, void = shade in the foam, lee = the sail in shadow.
 const day=state.light,T=day?tide._day||={}:tide._night||={},P=day?
  {ink:'#0c2943',blue:'#17517b',sea:'#2b82a1',mist:'#89bdbe',paper:'#fcf1d7',red:'#d94223',gold:'#c6a265',
   ground:'#fcf1d7',sheet:'#6ca7ac',void:'#b6d0c1',sail:'#fcf1d7',lee:'#e2cf9e',swell:'#fcf1d7',trough:'#17517b'}:
  {ink:'#041322',blue:'#11406a',sea:'#1a6783',mist:'#7dbdbd',paper:'#f8ebcc',red:'#d2492a',gold:'#6fa3b4',
   ground:'#0b2338',sheet:'#2f7f8f',void:'#b9d8cb',sail:'#efe2c2',lee:'#86a9ae',swell:'#79b7bd',trough:'#0a2b45'};
 const R=i=>{let v=Math.sin(i*127.13+42.19)*43758.5453;return v-Math.floor(v)};
 const clamp=x=>Math.max(0,Math.min(1,x||0));
 const t=a.t||0,b=clamp(a.low),m=clamp(a.mid),hi=clamp(a.high),impact=clamp(a.slam),rise=clamp(a.rise),heat=clamp(a.heat);
 const flow=t*.15, swell=(Math.sin(flow)*.5+.5)*b;
 const path=(ctx,d,fill,stroke,lw=1)=>{let p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke(p)}return p};
 const line=(ctx,d,col,width)=>path(ctx,d,null,col,width);
 const dot=(ctx,x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill()};
 // The night block: a wiped indigo sky, moon in thin cloud, moonlit snow, lamps on the shore, a path of light.
 const night=g=>{
  g.fillStyle=fade(g,0,0,0,341,[[0,P.ground],[.3,'#0e2b45'],[.72,'#194a66'],[1,'#3f7a8b']]);g.fillRect(0,0,1000,341);
  for(let j=0;j<112;j++){const y=4+j*3+R(j+60)*1.4;g.globalAlpha=.05+R(j+70)*.09;line(g,`M ${R(j+80)*160-160} ${y} Q 420 ${y+R(j+90)*3-1.5} ${860+R(j+95)*300} ${y}`,'#9cc9cf',.4+R(j+99)*.6)}
  for(let k=0;k<10;k++){let y=35+k*23+R(k)*7,x=410+R(k+15)*170;
   g.globalAlpha=.16+R(k+9)*.16;g.fillStyle=P.gold;g.fillRect(x,y,1000-x,2+R(k+5)*4);
   g.fillRect(x-75-R(k)*80,y+2,80+R(k)*140,.7)
  }
  for(let j=0;j<95;j++){
   const x=R(j+2100)*1000,y=8+R(j+2200)**1.4*250;
   if(Math.hypot(x-794,y-141)<128)continue;
   g.globalAlpha=.4+R(j+2300)*.55;dot(g,x,y,.45+R(j+2400)**3*1.15,P.paper)
  }
  for(const [r,k] of [[139,.04],[118,.07],[102,.11]]){g.globalAlpha=k;dot(g,794,141,r,'#b9dcd3')}
  g.globalAlpha=1;dot(g,795.6,142.4,91,P.red);dot(g,794,141,91,'#fbeecd');
  g.save();g.beginPath();g.arc(794,141,91,0,7);g.clip();
  for(let j=0;j<190;j++){g.globalAlpha=.10+R(j)*.2;line(g,`M 690 ${50+j} L 900 ${50+j+R(j+30)*.5}`,j%4?'#d6b583':'#fffaf0',.35+R(j+19)*.5)}
  g.restore();g.globalAlpha=1;
  path(g,'M 662 187 Q 742 176 806 182 Q 872 188 968 178 Q 918 192 860 192 Q 838 199 792 194 Q 728 190 662 187 Z','#1b4a65');
  path(g,'M 716 206 Q 770 199 822 204 Q 866 209 926 203 Q 880 214 826 211 Q 764 211 716 206 Z','#235670');
  path(g,'M 440 338 C 513 324 566 295 603 261 L 660 201 Q 665 194 672 204 L 712 247 Q 774 309 860 333 Z',fade(g,0,200,0,338,[[0,'#9cc3c6'],[.45,'#3f778c'],[1,'#2a5d76']]));
  path(g,'M 498 338 Q 591 292 660 204 Q 665 196 671 206 L 721 259 L 692 249 L 682 236 L 673 241 L 661 220 L 651 242 L 645 235 L 625 269 L 611 265 L 591 292 Z',fade(g,0,200,0,338,[[0,'#dfe6d6'],[.5,'#86b2bb'],[1,'#356b82']]));
  path(g,'M 664 213 L 658 256 L 676 279 L 672 252 L 693 279 L 684 254 L 714 281 L 700 253 L 738 299 L 770 323 L 727 310 L 690 284 L 713 318 L 649 301 L 629 319 L 587 330 L 805 339 L 858 335 Z',fade(g,0,205,0,338,[[0,'#fbf0d4'],[.4,'#d9e1d1'],[.72,'#79a7b1'],[1,'#2f6379']]));
  for(let j=0;j<32;j++){
   let x=552+j*8.2,y=330+R(j+733)*7,peakx=663+(x-660)*.11,peaky=228+Math.abs(j-14)*1.8;
   let mx=648+(x-650)*.44,my=269+Math.abs(j-14)*1.4;
   line(g,`M ${x} ${y} L ${mx+R(j+20)*8} ${my+12} L ${mx-3+R(j+43)*7} ${my} L ${peakx} ${peaky}`,j%3?(x<650?'#c6dad1':'#1f4f6b'):'#0f3550',.35+R(j+63)*.45)
  }
  for(let j=0;j<125;j++){
   let x=584+R(j+700)*190,y=292+R(j+1000)*39;
   if(Math.abs(x-663)<(y-228)*1.3)line(g,`M ${x} ${y} l ${3+R(j+33)*9} ${1+R(j)*2}`,j%4?'#164460':'#c6dad1',.35)
  }
  g.fillStyle=fade(g,0,312,0,341,[[0,'#6fa5ad00'],[1,'#6fa5adaa']]);g.fillRect(0,312,1000,29);
  path(g,'M 718 341 Q 758 327 788 329 L 819 314 L 846 320 L 865 303 L 878 309 L 894 296 L 929 306 L 941 299 L 969 308 L 1000 306 L 1000 354 Z','#0a2740');
  for(let j=0;j<38;j++){let x=744+j*7;line(g,`M ${x} 340 l ${10+R(j)*20} ${-9-R(j+1)*20}`,'#2f6880',.55)}
  line(g,'M 758 333 Q 775 328 788 329 L 819 314 L 846 320 L 865 303 L 878 309 L 894 296 L 929 306 L 941 299 L 969 308 L 1000 306','#7fb3b8',.9);
  g.fillStyle=fade(g,0,341,0,560,[[0,'#3a7385'],[.16,'#26596f'],[.55,'#143f59'],[1,'#0c2a43']]);g.fillRect(0,341,1000,219);
  for(let j=0;j<60;j++){let y=343+j*3.6;g.globalAlpha=j%3?.42:.6;line(g,`M 0 ${y} Q 360 ${y-4} 1000 ${y+R(j)*3}`,j%3?'#79b4bd':P.trough,j%3?.6:1)}
  for(let j=0;j<150;j++){
   const v=R(j+3100)**1.25,y=344+v*150,x=794+(R(j+3200)+R(j+3300)-1)*(18+v*135),n=(4+R(j+3400)*20)*(.6+v*.7);
   g.globalAlpha=(.95-Math.abs(x-794)/(50+v*110))*(1-v*.45);if(g.globalAlpha>.05)line(g,`M ${x-n/2} ${y} q ${n/2} ${R(j)*1.6-.8} ${n} 0`,'#fbeecd',.6+v*1.5)
  }
  for(let j=0;j<6;j++){const x=871+j*17+R(j+3500)*11,y=335.5-R(j+3600)*5;g.globalAlpha=.25;dot(g,x,y,2.8,'#ff8a4d');g.globalAlpha=1;dot(g,x,y,1,'#ffcf8c');g.globalAlpha=.55;line(g,`M ${x-2} 344 h 4 M ${x-1.4} 347.5 h 3.4`,'#ff9d5e',.8)}
  g.globalAlpha=1;
  g.save();g.translate(966,246);g.rotate(.02);path(g,'M -7 -10.6 Q 0 -11.3 7.2 -10.4 L 7 10.8 Q 0 10.3 -7.2 10.9 Z',P.red);
  line(g,'M -4 -7.5 H 4 M 0 -7.5 V -1.5 M -4 -4.6 V -1.5 H 4 V -4.6 M -4 1.8 H 4.2 M -4 1.8 V 7.8 H 4.2 V 1.8 M 0 1.8 V 7.8 M -4 4.8 H 4.2',P.paper,.95);g.restore()
 };
 if(!T.print){
  const bg=document.createElement('canvas');bg.width=1600;bg.height=896;let g=bg.getContext('2d');g.scale(1.6,1.6);
  if(!day)night(g);else{
  g.fillStyle=P.paper;g.fillRect(0,0,1000,560);
  // Long, restrained metallic cloud bands, broken like rubbed printing blocks.
  for(let k=0;k<10;k++){let y=35+k*23+R(k)*7,x=410+R(k+15)*170;
   g.globalAlpha=.15+R(k+9)*.13;g.fillStyle=P.gold;g.fillRect(x,y,1000-x,2+R(k+5)*4);
   g.fillRect(x-75-R(k)*80,y+2,80+R(k)*140,.7);
  }g.globalAlpha=1;
  dot(g,794,141,91,P.red);
  g.save();g.beginPath();g.arc(794,141,91,0,7);g.clip();
  for(let j=0;j<190;j++){g.globalAlpha=.06+R(j)*.12;line(g,`M 690 ${50+j} L 900 ${50+j+R(j+30)*.5}`,j%4?'#8c3026':P.paper,.35+R(j+19)*.5)}g.restore();
  // Distant volcanic silhouette, with asymmetric, engraved snowy ridges.
  path(g,'M 440 338 C 513 324 566 295 603 261 L 660 201 Q 665 194 672 204 L 712 247 Q 774 309 860 333 Z','#83a6a5');
  path(g,'M 498 338 Q 591 292 660 204 Q 665 196 671 206 L 721 259 L 692 249 L 682 236 L 673 241 L 661 220 L 651 242 L 645 235 L 625 269 L 611 265 L 591 292 Z',P.paper);
  path(g,'M 664 213 L 658 256 L 676 279 L 672 252 L 693 279 L 684 254 L 714 281 L 700 253 L 738 299 L 770 323 L 727 310 L 690 284 L 713 318 L 649 301 L 629 319 L 587 330 L 805 339 L 858 335 Z','#537b87');
  for(let j=0;j<32;j++){
   let x=552+j*8.2,y=330+R(j+733)*7,peakx=663+(x-660)*.11,peaky=228+Math.abs(j-14)*1.8;
   let mx=648+(x-650)*.44,my=269+Math.abs(j-14)*1.4;
   line(g,`M ${x} ${y} L ${mx+R(j+20)*8} ${my+12} L ${mx-3+R(j+43)*7} ${my} L ${peakx} ${peaky}`,j%3?P.paper:P.blue,.35+R(j+63)*.45);
  }
  for(let j=0;j<125;j++){
   let x=584+R(j+700)*190,y=292+R(j+1000)*39;
   if(Math.abs(x-663)<(y-228)*1.3)line(g,`M ${x} ${y} l ${3+R(j+33)*9} ${1+R(j)*2}`,j%4?P.blue:P.paper,.35);
  }
  path(g,'M 718 341 Q 758 327 788 329 L 819 314 L 846 320 L 865 303 L 878 309 L 894 296 L 929 306 L 941 299 L 969 308 L 1000 306 L 1000 354 Z',P.blue);
  for(let j=0;j<38;j++){let x=744+j*7;line(g,`M ${x} 340 l ${10+R(j)*20} ${-9-R(j+1)*20}`,P.mist,.55)}
  g.fillStyle='#90b8b7';g.fillRect(0,341,1000,219);
  for(let j=0;j<60;j++){let y=343+j*3.6;g.globalAlpha=.55;line(g,`M 0 ${y} Q 360 ${y-4} 1000 ${y+R(j)*3}`,j%3?P.paper:P.blue,j%3?.6:1)}g.globalAlpha=1;
  }
  T.print=bg;
  if(preparing)return false;
 }
 // Keep the original grain order and density, but warm it in bounded batches.
 if((tide._grainCount||0)<50000){
  if(!tide._grain){const tex=document.createElement('canvas');tex.width=1600;tex.height=896;tide._grain=tex}
  const q=tide._grain.getContext('2d'),start=tide._grainCount||0,end=preparing?Math.min(50000,start+5000):50000;
  for(let j=start;j<end;j++){let x=R(j*3)*1600,y=R(j*3+1)*896;q.fillStyle=j%3?'rgba(8,34,47,.045)':'rgba(255,251,226,.14)';q.fillRect(x,y,R(j+91)*1.8+.3,R(j+77)*.8+.3)}
  tide._grainCount=end;
  if(preparing)return false;
 }
 // Tide is composed on a 1000 x 560 plate. Keep the full plate and extend
 // the paper beyond its margins instead of pulling waves along one axis.
 const plateScale=Math.min(w/1000,h/560);
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();fill(c,0,0,w,h,P.ground);
 c.translate((w-1000*plateScale)*.5,(h-560*plateScale)*.5);c.scale(plateScale,plateScale);
 c.beginPath();c.rect(0,0,1000,560);c.clip();c.lineCap='round';c.lineJoin='round';c.drawImage(T.print,0,0,1000,560);
 // Subtle low tide / high tide lines travel only with the audio integral. One stroke per ink.
 c.lineJoin='bevel';
 for(const deep of [true,false]){
  c.beginPath();
  for(let j=0;j<25;j++)if((j%3===0)===deep){
   const y=350+j*7.4,amp=(2+j*.25)*(1+b*.4),phase=flow*.35+j*.7;
   c.moveTo(-20,y);for(let x=0;x<=1040;x+=20)c.lineTo(x,y+Math.sin(x*.018+phase)*amp)
  }
  c.strokeStyle=deep?P.trough:P.swell;c.lineWidth=deep?1.2:.7;c.stroke()
 }
 // The moon's path trembles on the same swell.
 if(!day){
  c.beginPath();
  for(let j=0;j<22;j++){const y=350+j*7.4,amp=(2+j*.25)*(1+b*.4),q=Math.sin(flow*(.8+R(j+3700))+j*2.1),x=794+q*(5+j*1.9),n=8+j*1.1+7*R(j+3800);for(const u of [-n,0,n])c[u===-n?'moveTo':'lineTo'](x+u,y+Math.sin((x+u)*.018+flow*.35+j*.7)*amp)}
  c.strokeStyle='#fbeecdd0';c.lineWidth=1.7;c.stroke()
 }
 c.lineJoin='round';
 // A boat rocks in steps far below a pixel, so each pose is painted once.
 const boat=(x,y,s,sway)=>{const lean=Math.round(sway*400)/400;plate(c,'boat'+day+x+lean,x-75*s,y-122*s,155*s,160*s,c=>{
  c.lineCap=c.lineJoin='round';c.translate(x,y);c.rotate(lean);c.scale(s,s);
  path(c,'M -58 4 Q -14 16 65 -5 L 51 9 Q 6 28 -44 17 Z',P.ink,P.paper,1.2);
  line(c,'M -48 6 Q 0 17 56 1',P.gold,2);
  line(c,'M 6 9 L 3 -110',P.ink,2.3);
  path(c,'M 0 -105 Q -23 -96 -43 -42 Q -25 -22 0 -16 Z',P.sail,P.ink,1.1);
  path(c,'M 9 -104 Q 35 -71 44 -29 Q 24 -33 9 -21 Z',P.lee,P.ink,.8);
  for(let j=0;j<8;j++){let yy=-92+j*9;line(c,`M ${-5-j*3.8} ${yy+3} Q -11 ${yy+7} 0 ${yy+5}`,P.blue,.7);line(c,`M 10 ${yy+4} L ${15+j*3.5} ${yy+9}`,P.blue,.6)}
  line(c,'M 3 -107 L -49 8 M 3 -107 L 57 1',P.ink,.7);
  for(let j=0;j<5;j++){dot(c,-25+j*13,8,2.4,P.ink);line(c,`M ${-25+j*13} 9 l 6 6`,P.ink,2)}
  if(!day){
   line(c,'M -50 6 L -55 -17',P.ink,1.8);
   dot(c,-55,-18,17,'#ff8a4d26');dot(c,-55,-18,10,'#ff8a4d4d');dot(c,-55,-18,4.6,'#ff9a5c');dot(c,-55,-18,2.7,'#ffe3b0');
   line(c,'M -64 25 h 15 M -60 30 h 13 M -57 35 h 6','#ff9a5ccc',1.7)
  }
 })};
 boat(841,386,0.7,Math.sin(flow*.7)*.025*b);boat(616,397,.36,-.08+Math.sin(flow)*.025*b);
 // A continuous, carved curling wave. Bass lifts the entire crest and opens its curl.
 const lift=17*b+13*swell+25*rise+28*impact+10*heat+34*(a.lift??0);
 c.save();c.translate(-5,15-lift*.65);c.scale(1+impact*.017,1+lift/300);
 const body='M -40 580 L -40 292 C 28 266 59 213 88 161 C 122 94 166 52 224 48 C 294 39 371 69 420 121 C 447 149 464 173 472 207 C 443 190 430 173 411 158 C 383 133 344 116 316 124 C 268 138 257 181 279 227 C 307 291 401 325 478 350 C 615 398 803 397 1050 479 L 1050 580 Z';
 if(!T.wave){
 const original=c, tile=document.createElement('canvas');tile.width=1680;tile.height=960;
 c=tile.getContext('2d');c.scale(1.6,1.6);c.lineCap='round';c.lineJoin='round';
 const clip=path(c,body,P.ink);
 c.save();c.clip(clip);
 path(c,'M -30 500 C 74 361 43 144 193 72 C 252 42 354 75 419 139 C 359 105 281 88 246 148 C 185 246 341 351 503 387 C 654 421 891 445 1040 531 L 1040 600 Z',P.blue);
 path(c,'M -40 497 C 63 368 55 190 135 114 C 169 79 216 62 256 66 C 175 102 164 182 185 249 C 218 356 397 409 579 445 L 1000 556 L -40 590 Z',P.sea);
 path(c,'M -40 468 Q 23 400 52 282 C 83 150 136 92 221 67 C 131 129 122 233 150 306 C 199 411 415 473 657 515 L 869 580 L -40 580 Z',day?P.sheet:fade(c,0,250,0,590,[[0,P.sheet],[.55,'#286f82'],[1,'#154a63']]));
 // By night the cream of the gouges is moonlight: full on the crest, spent in the trough.
 const glow=day?P.paper:fade(c,0,40,0,560,[[0,'#fbefd0'],[.2,'#d5e6d3'],[.46,'#7cc0bf'],[1,'#2c7c90']]),wake=day?P.paper:fade(c,0,240,0,590,[[0,'#b7dccf'],[.4,'#6fb3ba'],[1,'#3b8a9c']]);
 // Closely spaced sinuous striations echo the block cutter's gouges.
 for(let j=0;j<61;j++){
  const f=j/60;let sx=-90+f*183,sy=560;
  const d=`M ${sx} ${sy} C ${111+f*33} ${379-f*15} ${22+f*172} ${173-f*87} ${188+f*141} ${62+f*51} C ${287+f*16} ${30+f*116} ${358+f*62} ${93+f*32} ${470-f*4} ${203-f*23}`;
  line(c,d,j%5===0?P.ink:(j%2?glow:P.blue),j%5===0?1.8:.85);
 }
 for(let j=0;j<36;j++){
  let y=234+j*6.6;line(c,`M ${279+j*.7} ${y} C ${346+j*.5} ${y+111} ${569+j*3} ${y+92} 1040 ${y+233}`,j%4===0?P.ink:j%2?wake:P.blue,j%4===0?1.6:.75);
 }
 // Short broken gouges and flecks sit in the woodblock ink, not across the streamlines.
 for(let j=0;j<1100;j++){
  let x=R(j+9200)*1050,y=R(j+9700)*600;
  c.globalAlpha=.045+R(j+6)*.11;line(c,`M ${x} ${y} l ${2+R(j+9)*5} ${-.4-R(j+10)*1.4}`,j%3?P.paper:P.ink,.3+R(j)*.6);
 }c.globalAlpha=1;
 if(!day)path(c,body,null,'#6fb0b6',2.6);
 c.restore();c=original;T.wave=tile;
 if(preparing){c.restore();c.restore();return false}
 }
 c.drawImage(T.wave,0,0,1050,600);
 const ridge=(u)=>{let ang=3.45+u*2.95;return {x:258+185*Math.cos(ang),y:181+119*Math.sin(ang)}};
 // Overlapping ragged lather islands, each with its own size and direction.
 // The ivory silhouettes merge; celadon voids and short carved curls describe the foam.
 if(!T.foam){
 const original=c, tile=document.createElement('canvas');tile.width=1680;tile.height=480;c=tile.getContext('2d');c.scale(1.6,1.6);c.lineJoin='round';c.lineCap='round';
 for(let j=0;j<49;j++){
  const u=(j+R(j+377)*.9)/50,p=ridge(u),theta=3.45+u*2.95;
  const size=8+R(j+180)*10, normal={x:Math.cos(theta),y:Math.sin(theta)};
  const px=p.x+normal.x*(R(j+144)*8-2),py=p.y+normal.y*(R(j+145)*9-2);
  c.save();c.translate(px,py);c.rotate(theta+1.57);
  const points=[];
  for(let k=0;k<18;k++){
   const angle=k/18*Math.PI*2,rad=size*(.55+R(j*21+k)*.7);
   points.push([Math.cos(angle)*rad*1.25,Math.sin(angle)*rad]);
  }
  c.beginPath();c.moveTo((points[17][0]+points[0][0])/2,(points[17][1]+points[0][1])/2);
  for(let k=0;k<18;k++){let p0=points[k],p1=points[(k+1)%18];c.quadraticCurveTo(p0[0],p0[1],(p0[0]+p1[0])/2,(p0[1]+p1[1])/2)}
  c.closePath();c.fillStyle=P.paper;c.fill();c.strokeStyle=P.blue;c.lineWidth=.55;c.stroke();
  for(let z=0;z<3;z++){
   let x=(R(j*7+z+122)-.5)*size*1.6,y=(R(j*8+z+54)-.5)*size;
   path(c,`M ${x-4} ${y+3} Q ${x-6} ${y-3} ${x} ${y-4} Q ${x+5} ${y-3} ${x+2} ${y+2} Q ${x} ${y-1} ${x-4} ${y+3} Z`,z===1?P.mist:P.void);
   if(z===1)line(c,`M ${x-4} ${y+3} Q ${x-5} ${y-1} ${x-1} ${y-2}`,P.blue,.55);
  }
  c.restore();
 }
 c=original;T.foam=tile;
 if(preparing){c.restore();c.restore();return true}
 }
 c.drawImage(T.foam,0,0,1050,300);
 // Sparse asymmetric fronds; tapered wedges with split tips, not repeated outlined tubes.
 const crests=[.09,.145,.21,.265,.33,.405,.49,.57,.64,.715,.76,.835,.91,.96].map((u,j)=>{
  const p=ridge(u),ang=3.45+u*2.95+.2+R(j+500)*.65,len=10+R(j+44)*23+hi*5+impact*10,dx=Math.cos(ang)*len,dy=Math.sin(ang)*len;
  return {x:p.x,y:p.y,dx,dy,tx:p.x+dx,ty:p.y+dy,side:3+R(j+59)*5,hook:j%3!==0}
 });
 // Neighbours take turns, so the fronds that share a path do not touch.
 for(const first of [0,1]){
  const each=draw=>{c.beginPath();for(let j=first;j<crests.length;j+=2)draw(crests[j])};
  each(({x,y,dx,dy,tx,ty,side})=>{c.moveTo(x-side,y+4);c.quadraticCurveTo(x+dx*.6-side,y+dy*.35,tx-3,ty+2);c.quadraticCurveTo(tx+5,ty-5,tx+12,ty+1);c.quadraticCurveTo(tx+4,ty-1,tx+3,ty+5);c.quadraticCurveTo(x+dx*.75+side,y+dy*.6,x+side,y+5);c.closePath()});
  c.fillStyle=P.paper;c.fill();
  each(({x,y,dx,dy,tx,ty})=>{c.moveTo(x+1,y);c.quadraticCurveTo(x+dx*.6,y+dy*.5,tx+1,ty+3)});
  c.strokeStyle=P.mist;c.lineWidth=1.2;c.stroke();
  each(({x,y,dx,dy,tx,ty,side})=>{c.moveTo(x+dx*.55-side*.3,y+dy*.65);c.quadraticCurveTo(tx-2,ty-3,tx+9,ty)});
  c.strokeStyle=P.blue;c.lineWidth=.6;c.stroke();
  each(({x,y,dx,dy,hook})=>{if(!hook)return;const qx=x+dx*.52,qy=y+dy*.52;c.moveTo(qx-2,qy+2);c.quadraticCurveTo(qx-8,qy-12,qx+3,qy-16);c.quadraticCurveTo(qx-2,qy-11,qx+2,qy-5);c.lineTo(qx+4,qy+1);c.closePath()});
  c.fillStyle=P.paper;c.fill()
 }
 // Three interleaved sheets peel off the lip and fray into little hanging hooks.
 for(let j=0;j<6;j++){
  let x=410+j*11+R(j+5)*5,y=128+j*8;
  let len=18+R(j+930)*30+hi*7;
  path(c,`M ${x-10} ${y-10} Q ${x+29} ${y-3} ${x+24} ${y+len} Q ${x+18} ${y+len+8} ${x+16} ${y+len+2} Q ${x+22} ${y+len+5} ${x+19} ${y+len-5} Q ${x+17} ${y+9} ${x-8} ${y+2} Z`,P.paper);
  line(c,`M ${x-4} ${y-3} Q ${x+17} ${y+3} ${x+19} ${y+len-7}`,P.mist,1.1);
  line(c,`M ${x+8} ${y-2} Q ${x+29} ${y+12} ${x+22} ${y+len}`,P.blue,.7);
 }
 c.restore();
 // Flecks suspended above and inside the breaker, deterministic in energy time.
 const splash=clamp(a.spark)*.6+clamp(a.snap)*.4+impact*2+heat*.3;
 for(let j=0;j<105;j++){
  let v=R(j+600),u=R(j+900),p=ridge(u),phase=(flow*.12+R(j+88))%1;
  let distance=12+v*48+splash*(20+v*45);
  let x=p.x+(u-.34)*distance*2.1,y=p.y-distance*(.25+R(j+333))-(splash?Math.sin(phase*Math.PI)*splash*14:0);
  plate(c,'fleck'+day+j,-6,-6,12,12,c=>{
   const r=.8+R(j+457)*2.8;
   c.beginPath();c.ellipse(0,0,r*.62,r*1.6,-.7+u*2,0,TAU);c.fillStyle=P.paper;c.fill();c.strokeStyle=P.ink;c.lineWidth=.6;c.stroke()
  },x*(1+impact*.017)-5,y*(1+lift/300)+15-lift*.65)
 }
 // Foreground wavelets interlace with the main wave's trailing foot. Each one only slides.
 for(let k=0;k<4;k++){
  const yy=462+k*37,xx=390+k*167;
  plate(c,'wavelet'+day+k,xx-153,yy-22,456,584-yy,c=>{
   c.lineCap=c.lineJoin='round';
   let d=`M ${xx-150} 580 C ${xx-88} ${yy+32} ${xx-43} ${yy-15} ${xx} ${yy} C ${xx+52} ${yy+33} ${xx+134} ${yy+14} ${xx+225} ${yy+50} L ${xx+300} 580 Z`;
   path(c,d,k%2?P.blue:P.sea,P.ink,1.4);
   for(let j=0;j<10;j++)line(c,`M ${xx-116+j*4} 575 Q ${xx-33} ${yy-4+j*5} ${xx+20} ${yy+18+j*5} Q ${xx+110} ${yy+34+j*5} ${xx+215} ${yy+57+j*5}`,j%3?P.swell:P.ink,.75);
   for(let j=0;j<25;j++){
    let u=R(j+k*88+442),x=xx-65+u*185,y=yy+8+Math.sin(u*3.6)*13+(R(j+491)-.5)*7;
    let len=2+R(j+k*12+52)*10;
    line(c,`M ${x} ${y} q ${len*.4} ${-2-R(j)*3} ${len} ${R(j+82)*2}`,P.paper,.7+R(j+93)*2.2);
    if(j%3===0)line(c,`M ${x+2} ${y+3} q 3 -2 7 0`,P.mist,1.3);
   }
  },Math.sin(flow*.5+k)*b*10)
 }
 c.drawImage(tide._grain,0,0,1000,560);c.restore();
}

// Stationary aluminium highlights shine through the rotating flange windows.
// Only the winding pack, spoke print, guide rollers and lamps change between frames.
const tapeDeck=(()=>{
 const tau=Math.PI*2,black='#111414',orange='#fa5a26',cream='#e9e5d7';
 // The dark machine is a black deck with aluminium reels. The light one is a silver studio
 // machine: engraved black print, darker reels, a cream meter window and short cool shadows.
 const dark={
  key:'',metal:['#818480','#adb1ad','#f2f2ee','#bbbeba','#62655f','#dddfda','#939893','#d9d9d5','#fbfcf6','#adada9','#747875','#c7c8c4','#818480'],
  room:['#343636','#1a1b1c'],deck:[[0,'#363838'],[.4,'#292a2a'],[1,'#1a1b1d']],brush:['#0002','#fff1'],
  screw:['#141411','#ffffff58','#292722'],roll:['#0009','#161714','#747672','#070806','#deded870','#191a1990','#2a2a29'],
  vent:['#fefeee26','#080909'],well:['#0009','#141515'],block:[[0,'#838583'],[.05,'#3c3d3d'],[.92,'#1f2021'],[1,'#080808']],
  slot:'#070708',window:'#171818',print:'#bdbeb6',shadow:'#000d',drop:10,soft:22,under:'#0a0a09',back:'#111313',rim:'#888a86',ring:'#666961',
  tape:['#080909','#905835'],arm:['#090909','#898981'],pack:['#47281c','#ac7453','#17141488'],
  lamps:['#b6f7c9','#ffb441','#ff5123','#0f1010'],bulb:['#1c1c1c','#787870','#672c0e'],cue:['#f9be51','#ff4816'],glow:1
 },light={
  key:'light-',metal:['#868c8b','#a9afac','#dadeda','#adb3b0','#6d7473','#c5cac6','#8f9694','#c3c8c4','#e6e9e4','#a2a8a5','#767d7c','#b5bab7','#868c8b'],
  room:['#f2f3ed','#ced2c8'],deck:[[0,'#f2f3ed'],[.36,'#e9ebe3'],[.62,'#dfe2d8'],[1,'#ced2c8']],brush:['#4f5a5a1c','#ffffff70'],
  screw:['#6f7674','#fffffff0','#3a4040'],roll:['#465256a8','#2b302f','#8d9492','#4d5554','#f4f5f0','#3b424190','#202524'],
  vent:['#ffffffe0','#59615f'],well:['#46525630','#aab0a9'],block:[[0,'#ffffff'],[.05,'#eff1ea'],[.92,'#cdd2c9'],[1,'#a3aaa4']],
  slot:'#7d8580',window:'#f7ecd0',print:'#212827',shadow:'#46525699',drop:7,soft:12,under:'#8d9592',back:'#d3d7cd',rim:'#6d7473',ring:'#9ba29c',
  tape:['#3d2417','#a8663c'],arm:['#6b7371','#c9cec8'],pack:['#70402a','#3d2116','#2b150c59'],
  lamps:['#0a705e','#d58a10','#c93a0c','#d9cba6'],bulb:['#fbfbf6','#5b6361','#d9b9a0'],cue:['#e59a14','#e0420c'],glow:.6
 },kit=()=>state.light?light:dark;
 const radii=[90,109,127,151,180,201],circle=(c,x,y,r,f,s,w=1)=>{
  c.beginPath();c.arc(x,y,r,0,tau);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 };
 const rect=(c,x,y,w,h,r,color)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill()};
 const layers=new Map();
 function stamp(key,w,h,paint){
  key=kit().key+key;
  if(layers.has(key))return layers.get(key);
  let el=document.createElement('canvas');el.width=w;el.height=h;let c=el.getContext('2d');paint(c);
  layers.set(key,el);return el
 }
 const write=(c,t,x,y,size,col,weight=600,font='Arial')=>{c.font=weight+' '+size+'px '+font;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y)};
 function metal(c,x,y,phase=0){
  let cols=kit().metal;
  let g=typeof c.createConicGradient==='function'?c.createConicGradient(phase,x,y):null;
  if(!g)return '#c3c6bf';
  cols.forEach((col,i)=>g.addColorStop(i/12,col));return g
 }
 function screw(c,x,y,r,rot){
  const [well,edge,cut]=kit().screw;
  c.save();c.translate(x,y);c.rotate(rot);circle(c,0,0,r,well,edge,1.2);
  circle(c,0,0,r*.79,metal(c,0,0,.38));seg(c,-r*.56,0,r*.56,0,cut,Math.max(1.8,r*.28));c.restore()
 }
 function roll(c,x,y,r,a,rubber){
  const [shade,tyre,side,edge,lip,groove,hub]=kit().roll;
  if(kit().key){const g=c.createRadialGradient(x,y+3,r*.9,x,y+4,r+6);g.addColorStop(0,shade);g.addColorStop(1,shade.slice(0,7)+'00');circle(c,x,y+4,r+6,g)}
  else circle(c,x,y+3,r+4,shade);
  circle(c,x,y,r,rubber?tyre:side,edge,2);
  circle(c,x,y,r*(rubber?.72:.91),metal(c,x,y,.63),lip,1.1);
  circle(c,x,y,r*.54,null,groove,1.4);circle(c,x,y,r*.37,hub);if(a!==null)screw(c,x,y,r*.3,a)
 }
 function base(c){
  const k=kit();
  fill(c,0,0,1100,663,fade(c,0,0,0,663,k.deck));
  for(let j=0;j<663;j+=1.5)fill(c,0,j,1100,.55,k.brush[+(j%2>0)]);
  for(let j of [0,1]){
   c.save();if(j){c.translate(1100,0);c.scale(-1,1)}
   for(let i=0;i<2;i++)screw(c,27,i?633:26,8,1.15+i+j*1.77);
   for(let i=0;i<8;i++){rect(c,47,569+7*i,101,4,2,k.vent[0]);rect(c,47,568+7*i,101,4,2,k.vent[1])}
   c.restore()
  }
  if(k.key){
   // Engraving: a black cut with a white lower lip. The strip behind the lamps is part of the cream window.
   for(const [dy,col] of [[1,'#fffc'],[0,'#212827']]){
    c.beginPath();c.roundRect(11,10+dy,1078,643,9);c.lineWidth=1;c.strokeStyle=dy?col:'#21282770';c.stroke();
    write(c,'S U P P L Y',97.5,553+dy,10.5,col,700);write(c,'T A K E  -  U P',1002.5,553+dy,10.5,col,700);
    write(c,'T E N S I O N',190,643+dy,7.5,col,700);write(c,'T E N S I O N',910,643+dy,7.5,col,700)
   }
   for(const x of [160,880])for(let i=0;i<9;i++)seg(c,x+i*7.5,628,x+i*7.5,i%4?632:635,'#212827',1)
  }
  if(k.key){c.save();c.shadowColor=k.shadow;c.shadowOffsetY=6;c.shadowBlur=11;rect(c,405,520,290,115,13,k.well[1]);c.restore()}
  else rect(c,398,526,304,117,16,k.well[0]);rect(c,404,519,292,117,13,k.well[1]);
  rect(c,405,518,290,115,13,fade(c,0,518,0,633,k.block));
  for(let i=0;i<18;i++)rect(c,424,527+4*i,252,2,1,k.slot);
  rect(c,466,550,168,42,2,k.window);if(k.key){rect(c,436,604,228,17,3,'#7d8580');rect(c,437,605,226,16,2.5,k.window);rect(c,466,550,168,3,1,'#7a602c30')}drawSpectra(c,538,551,24);write(c,'2  T R A C K      /      3 8   c m / s',550,581,9.5,k.print,500);
  screw(c,420,619,5,.68);screw(c,680,619,5,2.7);
  for(let x of [365,735])roll(c,x,574,30,.42,true);
  for(let x of [294,806])roll(c,x,583,17,.34,false);
  for(let j=0;j<2;j++){
   let m=j?825:275;
   c.save();c.shadowColor=k.shadow;c.shadowOffsetY=k.drop;c.shadowBlur=k.soft;circle(c,m,262,253,k.under);c.restore();
   circle(c,m,260,252,k.back,k.rim,2);
   if(k.key){
    // The front flange shades the rim of the back one.
    const g=c.createRadialGradient(m,266,212,m,260,252);g.addColorStop(0,'#59646300');g.addColorStop(.6,'#5964631f');g.addColorStop(1,'#5964638c');circle(c,m,260,251,g)
   }
   for(let r of [77,132,188,218,242,248])circle(c,m,260,r,null,k.ring,1.1)
  }
 }
 function front(c){
  c.translate(265,265);
  circle(c,0,0,249,metal(c,0,0,-1.1),'#edece6',2);
  for(let r=83;r<=249;r+=1.35)circle(c,0,0,r,null,'#272a2929',.48);
  for(let r of [82,88,97,228,231,244])circle(c,0,0,r,null,'#28292588',1.5);
  for(let r of [89,98,226,232,245])circle(c,0,0,r,null,'#ffffffa0',1.15);
  circle(c,0,0,78,'#1d1d1b','#fbfaf3',2);
  circle(c,0,0,68,'#111313','#444740',3);
  circle(c,0,0,53,metal(c,0,0,.37),'#0c0c0b',2);
  for(let r=25;r<=51;r+=2)circle(c,0,0,r,null,'#3435354a',.9);
  circle(c,0,0,27,'#080908','#e7e6da',1);
  circle(c,0,0,19,metal(c,0,0,-.7),'#030403',2);
 }
 function hole(c){
   c.moveTo(104,-33);c.quadraticCurveTo(87,0,104,33);c.lineTo(155,119);
   c.quadraticCurveTo(174,144,193,106);c.bezierCurveTo(230,37,230,-37,193,-106);
   c.quadraticCurveTo(174,-144,155,-119);c.closePath()
 }
 function flangePrint(c){
  c.lineCap='round';c.lineJoin='round';
  c.translate(265,265);
  for(let i=0;i<3;i++){
   c.beginPath();hole(c);c.lineWidth=3.8;c.strokeStyle='#22242295';c.stroke();
   c.translate(0,1.8);c.beginPath();hole(c);c.lineWidth=1.6;c.strokeStyle='#f7f7ed';c.stroke();c.translate(0,-1.8);
   c.rotate(Math.PI/3);
   screw(c,89,0,5.7,i+1.14);
   c.save();c.translate(164,0);c.rotate(Math.PI/2);
   if(i===0){
    write(c,'SPECTRA',0,-3,15,'#191b1c',900,'Arial Black,Arial');
    write(c,'M A G N E T I C',0,20,8.3,black,800)
   }else if(i===1){
    fill(c,-33,-12,66,9,orange);fill(c,-33,0,66,3,black);write(c,'R  /  0 7',0,13,10,black,700)
   }else{
    for(let s=-5;s<=5;s++)fill(c,s*6,-12,1,s%5===0?16:9,black);
    write(c,'0       5      10',0,12,9,black,600)
   }
   c.restore();c.rotate(Math.PI/3);
   for(let k=0;k<20;k++){let z=k*tau/60;circle(c,60*Math.cos(z),60*Math.sin(z),1.32,'#858780')}
  }
  rect(c,-7,-47,14,94,6,'#0a0b0b');rect(c,-4.5,-45,9,90,4,'#323432');
  seg(c,-3,-40,-3,40,'#626461',1.3);
 }
 function flange(c,angle){
  const face=stamp('face',530,530,front);
  c.save();c.rotate(angle);c.beginPath();c.arc(0,0,250,0,tau);
  for(let i=0;i<3;i++){hole(c);c.rotate(tau/3)}
  // The aluminium lighting stays fixed; only the windows and printed details rotate.
  c.save();c.clip('evenodd');c.rotate(-angle);c.drawImage(face,-265,-265,530,530);c.restore();
  c.drawImage(stamp('flange-print',530,530,flangePrint),-265,-265,530,530);
  c.restore()
 }
 function winding(c){
  const r=Math.sqrt((95*95+219*219)/2);
  c.translate(221,221);
  if(kit().key){const g=c.createRadialGradient(0,7,r-12,0,6,r+24);g.addColorStop(0,'#3d463f99');g.addColorStop(.42,'#3d463f66');g.addColorStop(1,'#3d463f00');circle(c,0,5,r+25,g)}
  circle(c,0,0,r,kit().pack[0],kit().pack[1],2);
  for(let z=99;z<r;z+=2.5)circle(c,0,0,z,null,kit().pack[2],1.25);
  if(kit().key){
   // Tightly wound tape shines along two opposite sectors.
   const g=c.createConicGradient(-.75,0,0);for(const [s,col] of [[0,'#ffd2ac52'],[.09,'#ffd2ac00'],[.25,'#1c0d0740'],[.41,'#ffd2ac00'],[.5,'#ffd2ac40'],[.59,'#ffd2ac00'],[.75,'#1c0d0740'],[.91,'#ffd2ac00'],[1,'#ffd2ac52']])g.addColorStop(s,col);
   circle(c,0,0,r-1,g);for(const z of [118,131,146])circle(c,0,0,z,null,'#e9ad8230',1)
  }
 }
 function renderTapeDeck(c,w,h,a,n){
  const t=a.t||0,g=Math.min(w/1100,h/663),p=.5 /* Live input has no finite track position. */;
  const up=fit(.64*(a.lift??0)+.18*a.low+.18*a.hit+.1*a.heat+.15*a.rise);
  const k=kit();
  c.save();fill(c,0,0,w,h,fade(c,0,0,0,h,[[0,k.room[0]],[1,k.room[1]]]));
  c.translate((w-1100*g)/2,(h-663*g)/2);c.scale(g,g);
  c.drawImage(stamp('base',1100,663,base),0,0,1100,663);
  for(let j=0;j<2;j++){
   let m=j?825:275,sg=j?1:-1;
   const r=Math.sqrt(95*95+(j?p:1-p)*(219*219-95*95));
   let x=550+sg*(337+7*up),y=528-13*up;
   let d=Math.hypot(x-m,y-260),alpha=Math.atan2(y-260,x-m)-sg*Math.acos((r-25)/d);
   let nx=Math.cos(alpha),ny=Math.sin(alpha);
   let tapePath=[[m+r*nx,260+r*ny],[x+25*nx,y+25*ny],[x+sg*20,y+15],[550+sg*264,598],[550+sg*184,604],[550+sg*147,611]];
   strokePts(c,tapePath,k.tape[0],k.key?4.6:7);strokePts(c,tapePath,k.tape[1],2.8);
   seg(c,550+sg*282,524,x,y,k.arm[0],k.key?18:23);seg(c,550+sg*282,523,x,y,k.arm[1],15);
   plate(c,k.key+'roller',-31,-28,62,64,c=>roll(c,0,0,25,null,false),x,y);screw(c,x,y,7.5,t*5);
   plate(c,k.key+'pivot'+j,550+sg*282-10,513,20,20,c=>screw(c,550+sg*282,523,8,2));
   c.save();c.translate(m,260);
   // Live input has a fixed half-full pack, so its fine rings are reusable.
   c.drawImage(stamp('winding',442,442,winding),-221,-221,442,442);
   // Integrated angular speed for a changing tape radius, mirrored supply and take-up.
   let r0=j?95:219;
   let phase=.4+j*.9-t*324/(r+r0);
   flange(c,phase);c.restore()
  }
  // Head-block monitor lamps follow the actual short-window channel peaks.
  for(let j=0;j<2;j++){
   let level=fit((frames[n].stats[6+j]+45)/47);
   for(let i=0;i<12;i++){
    let x=550+(j?1:-1)*(9+8.6*i),col=k.lamps[i>9?2:i>6?1:0],on=level*12>i+.3;
    fill(c,x-3,609,6,7,on?col:k.lamps[3]);if(on&&up>.12)aura(c,x,612,9,col,up*.21*k.glow)
   }
  }
  for(let x of [451,649]){
   let col=k.cue[x<500?0:1],v=x<500?a.rise:a.heat;
   circle(c,x,569,9,k.bulb[0],k.bulb[1]);circle(c,x,569,6,v>.05?col:k.bulb[2]);if(v>.05)aura(c,x,569,28,col,v*.84*k.glow)
  }
  c.restore()
 }
 // Incremental preparation: each call rasterizes at most one static surface.
 const preparation=[['base',1100,663,base],['face',530,530,front],['flange-print',530,530,flangePrint],['winding',442,442,winding]];
 renderTapeDeck.prepare=()=>{
  const pending=preparation.find(([key])=>!layers.has(kit().key+key));
  if(pending)stamp(...pending);
  return preparation.every(([key])=>layers.has(kit().key+key));
 };
 return renderTapeDeck;
})();

function drawChapter(c,w,h,a,n,index,preview=null){
 if(!c||w<=0||h<=0||!a||!(preview||frames[n]))return;
 if(index===20){
  if(!Optics(c,w,h,a,3))auroraInk(c,w,h,a);
  return
 }
 if(index>=15){studioArt(c,w,h,a,n,index,dragon);return}
 chapterID=index>=11?index-11:index;
 c.save();
 try{
  let gpu=false;
  if(chapterID===3&&(a.slam||a.heat)){
   const z=1+a.slam*.18+a.heat*.035*a.low;
   c.translate(w/2,h/2);c.scale(z,z);c.translate(-w/2,-h/2)
  }
  if(chapterID<3){gpu=Optics(c,w,h,a,[0,2,1][chapterID]);if(!gpu)fold2D(c,w,h,a,[0,2,1][chapterID])}
  else if(chapterID===3)drawTunnel(c,w,h,a);
  else if(chapterID===4)drawBrick(c,w,h,a);
  else if(chapterID===5)drawAtelier(c,w,h,a);
  else if(chapterID===6){drawInk(c,w,h,a,n,preview||frames,preview||energy);dragon(c,w,h,a)}
  else if(chapterID===7)tide(c,w,h,a,n);
  else if(chapterID===8)drawRosette(c,w,h,a);
  else if(chapterID===9)drawCoast(c,w,h,a);
  else if(chapterID===10)tapeDeck(c,w,h,a,n);
  if(chapterID===3||(chapterID<3&&!gpu&&!state.light))paintImpact(c,w,h,a);
  if(c.canvas?.dataset)c.canvas.dataset.renderer=gpu?'gpu':'canvas';
 }finally{c.restore()}
}
// The panel is the frame. Match its corner clipping in the CPU and direct
// GPU paths without painting a second bezel inside the artwork.
function artRadius(w,h){
 const id=document.body.dataset.print;
 return ['12','15','16'].includes(id)?0:Math.min(9,Math.min(w,h)*.05)
}
function rimColor(){
 return ['12','15','16'].includes(document.body.dataset.print)?'#0000':state.light?'#1b2a3a2e':'#d4daee66'
}
function trim(c,w,h){
 c.save();c.globalCompositeOperation='destination-in';c.fillStyle='#fff';c.globalAlpha=1;
 c.beginPath();c.roundRect(0,0,w,h,artRadius(w,h));c.fill();c.restore();
 c.save();c.globalCompositeOperation='source-over';c.globalAlpha=1;c.lineWidth=1;c.strokeStyle=rimColor();
 c.beginPath();c.roundRect(.5,.5,w-1,h-1,Math.max(0,artRadius(w,h)-.5));c.stroke();c.restore()
}
function drawArt(c,w,h,a,n,index,preview=null){
 const id=irisChapters[fixedChapter[index]]??index;
 drawChapter(c,w,h,a,n,id,preview)
}
drawArt.trim=trim;
drawArt.radius=artRadius;
// Direct presentation uses a single GL layer. The CPU fallback and
// snapshots use the same coordinates and shader through drawChapter.
let stage=null,layer=null,wash=null;
drawArt.hideStage=()=>{if(stage&&!stage.hidden)stage.hidden=true};
drawArt.present=(c,w,h,a,n,preview,frame=null)=>{
 const id=irisChapters[fixedChapter[scene]]??scene;
 if(id!==2&&id!==11&&id!==12&&id!==20)return false;
 const target=frame?.panel||c.canvas;
 if(!stage){
  stage=document.createElement('div');stage.id='irisOptics';stage.setAttribute('aria-hidden','true');
  stage.style.cssText='position:absolute;overflow:hidden;pointer-events:none;z-index:1;isolation:isolate';
  layer=document.createElement('div');
  layer.style.cssText='position:absolute;inset:0;overflow:hidden';stage.appendChild(layer);
  wash=document.createElement('div');wash.style.cssText='position:absolute;inset:0';wash.hidden=true;stage.appendChild(wash);
 }
 if(stage.parentNode!==target.parentNode)target.after(stage);
 const sx=frame?target.clientWidth/frame.width:1,sy=frame?target.clientHeight/frame.height:1;
 const left=target.offsetLeft+(frame?.x||0)*sx,top=target.offsetTop+(frame?.y||0)*sy;
 const radius=id===2?(frame?.radius||0):artRadius(w,h);
 const rect=[left,top,w*sx,h*sy,radius,document.body.dataset.print,state.light].join('/');
 if(stage.rect!==rect){
  Object.assign(stage.style,{left:left+'px',top:top+'px',width:w*sx+'px',height:h*sy+'px',
   borderRadius:radius*sx+'px / '+radius*sy+'px'});
  stage.style.setProperty("--art-rim",id===2?"transparent":rimColor());
  stage.rect=rect
 }
 const painted=id===2?drawLiquid(c,w,h,a,n,layer):Optics(c,w,h,a,id===20?3:id===12?2:0,layer);
 if(!painted)return false;
  // The same as dye() in live.js, over the graphics layer.
  const q=dyed()?dyes():null,look=q?q.join():'';
  if(wash.look!==look){
   wash.look=look;wash.hidden=!q;
   if(q){wash.style.mixBlendMode=lch(q[1])[1]<.03?'saturation':'hue';wash.style.background=`linear-gradient(to bottom right,${look})`}
  }
  if(stage.hidden)stage.hidden=false;
  if(target.dataset.renderer!=='gpu')target.dataset.renderer='gpu';
  return true
};
// WebKit may defer shader compilation and the first GL-to-2D transfer until
// drawImage. Complete both on selection, once, before the first visible frame.
let prepared=false;
drawArt.prepareIris=()=>{
 if(prepared)return;
 prepared=true;
 const tile=document.createElement('canvas');tile.width=tile.height=16;
 Optics(tile.getContext('2d'),16,16,{t:0,low:0,mid:0,high:0,hit:0,spark:0,snap:0,rise:0,slam:0,heat:0,age:90},0)
};
// The host schedules these small steps outside switching and live paint work.
let tidePreparationCanvas;
drawArt.prepare=index=>{
 if(index===10)return tapeDeck.prepare();
 const T=(state.light?tide._day:tide._night)||{};
 if(index!==7||T.print&&tide._grainCount===50000&&T.wave&&T.foam)return true;
 if(!tidePreparationCanvas){tidePreparationCanvas=document.createElement('canvas');tidePreparationCanvas.width=tidePreparationCanvas.height=1}
 return tide(tidePreparationCanvas.getContext('2d'),1,1,{},0,true);
};
return drawArt;
})();
