"use strict";
// Art receives live motion envelopes or an explicitly requested, labelled drop preview.
// Static landscape and crystal facets are cached; moving poses are drawn each frame.
const studioArt=(()=>{
const {PI,sin,cos,min,max}=Math,TAU=2*PI;
// Original brush landscape: cached paper, mountains and shore; only cranes,
// fish and lake glints are redrawn. Cranes glide in quiet; audio adds energy.
const papers=new Map();
// The valley by day on misty paper, and by moonlight on dark green silk: there the far ridges are the pale ones.
const valley={
 day:{sky:['#deded0','#eeebdd','#b5c4b8'],ridges:['#647d7366','#69887a55','#4b6d6266','#244940bb','#25463bcc'],foot:'#cbd2c200',folds:['#193c3816','#f0edda28'],
  mist:[[0,'#eeebdd00'],[.55,'#eeebddcc'],[1,'#eeebdd00']],water:['#38665b19','#f6f1dd88'],shore:'#24473e',reed:'#315245aa',grain:['#253b3013','#fff9e533'],
  far:'#71867b',body:'#f8f4e4',wing:'#f7f3df',tip:'#263d37',tail:'#283e36',legs:'#31473e',crown:'#b73d29',eye:'#152d29',
  fish:'#395a4f',fin:'#c7d2b4',gill:'#213e36',ripple:'#507367',drops:'#769183',glint:'#fff7d5',flash:['#fff7dd00','#fff7dd'],path:.57},
 night:{sky:['#12201b','#253d34','#12211d'],ridges:['#7fa596a8','#8bb0a09c','#6f9788a8','#0d1a16f4','#0b1713fa'],foot:'#35534800',folds:['#07110e30','#d5e6d81c'],
  mist:[[0,'#7f9f9100'],[.18,'#7f9f910b'],[.38,'#7f9f9138'],[.55,'#7f9f9166'],[.76,'#7f9f912e'],[1,'#7f9f9100']],water:['#7fa59622','#c9dccf66'],shore:'#08120f',reed:'#8fae9caa',grain:['#04090826','#dcebdf17'],
  far:'#5f7c70',body:'#fbf8ec',wing:'#f4f1e2',tip:'#7f9a8e',tail:'#6d887c',legs:'#93aa9d',crown:'#e2553a',eye:'#152d29',
  fish:'#c3d8cb',fin:'#3d5a4e',gill:'#15241f',ripple:'#a9c8b7',drops:'#dcebdf',glint:'#f2f6e6',flash:['#cfe3d600','#cfe3d6'],path:.73}
};
function mountainPaper(w,h){
 const night=!state.light,k=night?valley.night:valley.day;
 const key=Math.round(w)+','+Math.round(h)+(night?',night':'');if(papers.has(key))return papers.get(key);
 const paper=document.createElement('canvas'),d=1.5;paper.width=Math.ceil(w*d);paper.height=Math.ceil(h*d);
 const g=paper.getContext('2d',{alpha:false});g.scale(d,d);
 const unit=min(h,w*.72),horizon=h*.69;
 fill(g,0,0,w,h,fade(g,0,0,0,h,[[0,k.sky[0]],[.47,k.sky[1]],[1,k.sky[2]]]));
 // A cinnabar sun stays circular in both the wide strip and full scene.
 const sx=w*.73,sy=h*.245;
 if(night)moon(g,w,h,unit,sx,sy);
 else{
  dot(g,sx,sy,unit*.092,'#af472f');
  dot(g,sx-unit*.023,h*.225,unit*.069,'#ba503533');
 }
 function ridge(cx,base,span,height,seed,color){
  const points=[];for(let j=0;j<=24;j++){
   const f=j/24,peak=Math.pow(sin(f*PI),.8),jag=.8+.2*sin(j*1.73+seed)+.1*sin(j*3.1+seed);
   points.push([cx+(f-.5)*span,base-height*peak*jag]);
  }
  g.beginPath();g.moveTo(cx-span/2,base);for(const p of points)g.lineTo(...p);g.lineTo(cx+span/2,base+height*.2);g.lineTo(cx-span/2,base+height*.2);g.closePath();
  g.fillStyle=fade(g,0,base-height,0,base+height*.2,[[0,color],[1,k.foot]]);g.fill();
  g.save();g.clip();
  for(let i=0;i<85;i++){
   const v=noiseV(i+seed*29),x=cx+(v-.5)*span,y=base-height*noiseV(i+seed*19+128);
   if(night&&y>base-height*.42)continue; // no rock below the waterline
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x-height*.04,y+height*.12,x-height*.13,y+height*(.15+.35*noiseV(i+51)));
   g.strokeStyle=i%3?k.folds[0]:k.folds[1];g.lineWidth=.5+unit*.002*noiseV(i+22);g.stroke();
  }g.restore();
  if(!night)return;
  // The moon catches the slopes that look towards it.
  g.lineCap='round';
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],[X,Y]=points[j],lit=((x+X)/2<sx?Y-y:y-Y)/Math.hypot(X-x,Y-y),low=fit((base-max(y,Y))/height*1.5-.1);
   if(lit<.1||low<=0)continue;
   const m=(x+X)/2,side=m<sx?-1:1;
   g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineTo(m+side*unit*.03*(.5+noiseV(j+seed*7)),(y+Y)/2+unit*.035);g.closePath();
   g.fillStyle=fade(g,0,min(y,Y),0,max(y,Y)+unit*.05,[[0,rgba('#b5d6c4',lit*low*.27)],[1,'#b5d6c400']]);g.fill();
   seg(g,x,y,X,Y,rgba('#e6f0e2',lit*low*.5),.5+unit*.0014*lit)
  }g.lineCap='butt';
 }
 // Layered granite folds, with open sky and water around the birds.
 ridge(w*.13,horizon,w*.6,unit*.49,3,k.ridges[0]);
 ridge(w*.6,horizon,w*.7,unit*.43,8,k.ridges[1]);
 ridge(w*.95,horizon,w*.48,unit*.61,9,k.ridges[2]);
 ridge(w*.02,horizon+unit*.05,w*.51,unit*.66,5,k.ridges[3]);
 ridge(w*.99,horizon+unit*.09,w*.36,unit*.48,7,k.ridges[4]);
 fill(g,0,horizon-unit*.15,w,unit*.29,fade(g,0,horizon-unit*.15,0,horizon+unit*.14,k.mist));
 // Fine horizontal brush marks make the lake read as water, not a flat field.
 for(let i=0;i<105;i++){
  const x=noiseV(i+701)*w,y=horizon+noiseV(i+912)*(h-horizon);
  seg(g,x,y,x+(noiseV(i+811)*.07+.006)*w,y, i%4?k.water[0]:k.water[1],.4+noiseV(i+30)*.6);
 }
 if(night){moonlight(g,w,h,unit,horizon,sx);boat(g,w*.24,h*.82,unit*.00125)}
 // Reeds anchor the lower left foreground; a tiny rocky island on the right.
 g.fillStyle=k.shore;g.beginPath();g.moveTo(0,h);g.bezierCurveTo(w*.03,h-unit*.035,w*.09,h-unit*.055,w*.2,h);g.fill();
 for(let i=0;i<22;i++){
  const x=w*(.015+noiseV(i+101)*.11),len=unit*(.025+.08*noiseV(i+12));
  g.beginPath();g.moveTo(x,h);g.quadraticCurveTo(x-len*.22,h-len*.6,x+len*.2,h-len);g.strokeStyle=k.reed;g.lineWidth=.7;g.stroke();
 }
 for(let i=0;i<1100;i++){const x=noiseV(i+610)*w,y=noiseV(i+921)*h;fill(g,x,y,.55,.55,i%2?k.grain[0]:k.grain[1])}
 papers.set(key,paper);if(papers.size>3)papers.delete(papers.keys().next().value);return paper
}
// A pale moon in a thin cinnabar ring, on the threads of the silk.
function moon(g,w,h,unit,x,y){
 for(let i=0,n=min(300,(w+h)*.2);i<n;i++){
  const v=noiseV(i+1301),a=noiseV(i+1777),col=i%3?'#cfe3d606':'#05090812';
  if(i%2)seg(g,0,v*h,w,v*h,col,.5+a*.5);else seg(g,v*w,0,v*w,h,col,.5+a*.5)
 }
 for(let i=0;i<26;i++){const u=noiseV(i+1511);dot(g,noiseV(i+1423)*w,u*u*h*.42,.45+unit*.0016*noiseV(i+1609),rgba('#e9efdc',.25+.45*noiseV(i+1693)))}
 const r=unit*.092;
 const air=g.createRadialGradient(x,y,r,x,y,r*5);air.addColorStop(0,'#a9c4b440');air.addColorStop(.35,'#a9c4b41a');air.addColorStop(1,'#a9c4b400');fill(g,0,0,w,h,air);
 dot(g,x,y,r,'#f0ead3');
 // Its seas are one thin wash inside the disc.
 g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
 g.translate(x,y);g.scale(r,r);
 g.fillStyle='#9fae9352';g.fill(new Path2D('M -.93 -.1 C -.86 -.34 -.66 -.44 -.56 -.62 C -.4 -.86 -.06 -.76 -.08 -.52 C -.1 -.3 -.3 -.3 -.3 -.12 C -.28 .06 -.06 -.02 0 .14 C .04 .34 -.22 .44 -.4 .36 C -.6 .28 -.62 .1 -.76 .08 C -.86 .08 -.96 .04 -.93 -.1 Z M .12 -.5 C .3 -.62 .46 -.44 .42 -.3 C .56 -.22 .62 .02 .46 .08 C .3 .12 .28 -.06 .22 -.18 C .1 -.24 .02 -.4 .12 -.5 Z M .66 -.28 C .78 -.3 .82 -.12 .72 -.08 C .62 -.08 .58 -.24 .66 -.28 Z M -.2 .56 C -.08 .5 .06 .56 0 .66 C -.08 .72 -.24 .68 -.2 .56 Z'));
 dot(g,.2,.22,1,'#fffaea38');g.restore();
 g.beginPath();g.arc(x+r*.02,y-r*.02,r*1.13,-.35,TAU-.62);g.strokeStyle='#c9503a';g.lineWidth=max(.8,unit*.0034);g.lineCap='round';g.stroke();g.lineCap='butt'
}
// The road of light the moon lays on the lake: short strokes, close together far out, wide and loose near the shore.
function moonlight(g,w,h,unit,horizon,x){
 const top=horizon+unit*.03,deep=h-top;
 for(let i=0;i<120;i++){
  const v=noiseV(i+1901),p=Math.pow(v,1.6)*.96+.02,y=top+p*deep,wide=unit*(.045+.15*p),at=(noiseV(i+1987)+noiseV(i+2069)-1)*wide,len=unit*(.012+.05*p)*(.5+noiseV(i+2137));
  g.fillStyle=rgba('#eef3e3',.72-.24*p-.34*Math.abs(at)/wide);g.beginPath();g.ellipse(x+at,y,len*1.15,.35+unit*(.0006+.0018*p),0,0,TAU);g.fill()
 }
}
// One fisherman is still out, with a lamp at the bow.
function boat(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 g.fillStyle='#050d0b66';g.beginPath();g.ellipse(2,9,58,3.4,0,0,TAU);g.fill();
 for(const [a,b,l,o] of [[47,10,9,.8],[50,15,13,.55],[45,20,8,.4],[49,26,11,.28],[47,33,6,.18]])seg(g,a-l,b,a+l,b,rgba('#f2b45c',o),1.7);
 g.fillStyle='#060f0d';g.fill(new Path2D('M -58 -7 Q -34 5 0 5 Q 34 5 60 -9 Q 46 10 22 10 L -26 10 Q -48 8 -58 -7 Z'));
 g.fill(new Path2D('M -28 5 Q -27 -17 -6 -18 Q 15 -17 16 5 Z'));
 g.strokeStyle='#a9c4b4aa';g.lineWidth=1.2;g.stroke(new Path2D('M -20 -12 Q -14 -18 -6 -18 Q 12 -17 15 -2'));g.stroke(new Path2D('M 18 4 Q 38 2 60 -9'));
 seg(g,40,2,46,-27,'#7f9a8e',1.3);seg(g,46,-27,51,-23,'#7f9a8e',1.1);
 dot(g,51,-15,13,'#f2b45c1f');dot(g,51,-15,5.4,'#f6bf69');dot(g,51,-15.6,2.6,'#fff0c9');
 g.restore()
}
// Integrate speed, rather than multiplying elapsed time by the latest level:
// volume changes accelerate the scene without jumping to a different pose.
const flight={last:null,wing:0,travel:0,drift:0,energy:0,accent:0,cooldown:1.4,serial:0};
const fish=Array.from({length:3},()=>({age:99,duration:1,x:0,reach:0,height:0,side:1}));
const craneBody=new Path2D('M -22 5 Q -11 -4 8 -1 Q 16 1 24 -8 Q 30 -14 35 -8 L 31 -4 Q 27 -8 24 -2 Q 13 14 -5 9 Z');
const craneTail=new Path2D('M -22 5 L -31 12 L -14 9 Z');
const craneBeak=new Path2D('M 33 -8 L 46 -5 L 34 -4 Z');
const fishBody=new Path2D('M 13 0 Q 1 -7 -9 -2 L -16 -6 L -14 0 L -16 6 L -9 2 Q 1 7 13 0 Z');
function advanceFlight(q){
 const now=performance.now()/1000;
 const dt=flight.last===null?0:min(.10,max(0,now-flight.last));flight.last=now;
 const target=q.quiet?0:fit((q.heat||0)*.58+(q.lift||0)*.22+(q.low||0)*.2+(q.hit||0)*.35+(q.punch||0)*.3);
 const accent=q.quiet?0:fit((q.hit||0)*.7+(q.punch||0)*.55);
 flight.energy+=(target-flight.energy)*(1-Math.exp(-dt/(target>flight.energy?.18:.65)));
 flight.accent+=(accent-flight.accent)*(1-Math.exp(-dt/.12));
 flight.wing+=dt*TAU*(.48+flight.energy*1.05);
 flight.travel+=dt*(.017+flight.energy*.055);
 flight.drift+=dt;flight.cooldown-=dt;
 for(const f of fish)f.age+=dt;
 // Ambient flight is not an audio measurement. Fish launches require actual
 // incoming energy (or the caller's explicitly requested preview envelope).
 if(!q.quiet&&flight.energy>.18&&flight.cooldown<=0&&(accent>.2||flight.energy>.42)){
  const f=fish.find(f=>f.age>f.duration+.85);
  if(f){
   const k=++flight.serial,power=fit(flight.energy*.8+accent*.4);
   f.age=0;f.duration=.85+power*.35;f.x=.27+noiseV(k+854)*.45;
   f.side=noiseV(k+491)>.5?1:-1;f.reach=.055+power*.085;f.height=.035+power*.12;
   flight.cooldown=2.8-power*1.6;
  }
 }
 return flight
}
function crane(g,x,y,size,phase,energy,alpha,bank){
 const k=state.light?valley.day:valley.night;
 g.save();g.translate(x,y);g.rotate(bank);g.scale(size,size);g.globalAlpha=alpha;
 // The shoulder stays fixed while the primaries sweep through a full stroke.
 const stroke=sin(phase),far=sin(phase-.24),amplitude=30+energy*12;
 function shape(d,col){g.fillStyle=col;g.fill(new Path2D(d))}
 shape(`M -9 3 Q -28 ${-12-far*14} -40 ${-9-far*amplitude*.82} Q -24 ${1-far*14} 7 1 Z`,k.far);
 g.fillStyle=k.body;g.fill(craneBody);
 const tip=-12-stroke*amplitude,elbow=-9-stroke*14;
 shape(`M -9 2 Q -18 ${elbow} -8 ${tip} L -3 ${tip+6} L 2 ${tip+3} L 2 ${tip+12} L 7 ${tip+10} Q 10 ${elbow+9} 16 3 Z`,k.wing);
 shape(`M -8 ${tip} L -3 ${tip+6} L 2 ${tip+3} L 2 ${tip+12} L 7 ${tip+10} L 6 ${tip+19} Q -3 ${tip+13} -8 ${tip} Z`,k.tip);
 g.fillStyle=k.tail;g.fill(craneTail);
 seg(g,-15,8,-44,13,k.legs,1.1);seg(g,-16,9,-42,16,k.legs,.8);
 g.fillStyle=k.legs;g.fill(craneBeak);dot(g,32,-9,2.1,k.crown);dot(g,35,-7,.75,k.eye);
 g.restore()
}
function jumpingFish(g,w,h,u){
 const ink=state.light?valley.day:valley.night;
 for(const f of fish){
  if(f.age>f.duration+.85)continue;
  const p=f.age/f.duration,water=h*.84;
  if(p<1){
   const x=w*f.x+f.side*u*f.reach*p,y=water-u*f.height*4*p*(1-p);
   g.save();g.translate(x,y);g.rotate(Math.atan2(-f.height*4*(1-2*p),f.side*f.reach));g.scale(u*.0009,u*.0009);
   g.fillStyle=ink.fish;g.fill(fishBody);seg(g,-7,0,7,0,ink.fin,.8);dot(g,8,-.8,.7,ink.gill);g.restore();
  }
  // One restrained brush ripple at take-off and another after landing.
  const landing=p>=1,age=landing?f.age-f.duration:f.age;
  if(age<.85){
   const k=age/.85,x=w*f.x+(landing?f.side*u*f.reach:0);
   g.save();g.globalAlpha=(1-k)*.42;g.strokeStyle=ink.ripple;g.lineWidth=max(.5,u*.0014);
   for(let j=0;j<2;j++){g.beginPath();g.ellipse(x,water,u*(.009+k*.044+j*.009),u*(.002+k*.007+j*.002),0,0,TAU);g.stroke()}
   if(landing&&age<.32){
    for(let j=0;j<3;j++)dot(g,x+(j-1)*u*.012,water-sin(age/.32*PI)*u*(.012+j*.004),max(.55,u*.002),ink.drops);
   }g.restore()
  }
 }
}
function mountain(g,w,h,q){
 g.drawImage(mountainPaper(w,h),0,0,w,h);
 const motion=advanceFlight(q),hit=motion.accent,energy=motion.energy,t=motion.drift;
 const u=min(h,w*.72),k=state.light?valley.day:valley.night;
 // Every bird crosses the sky in its facing direction. The wrap occurs fully
 // outside the canvas, so the flock can travel without visible turnarounds.
 for(let i=0;i<3;i++){
  const phase=motion.wing+i*1.45,progress=(motion.travel+.52-i*.105)%1;
  const margin=u*.17,x=-margin+progress*(w+margin*2);
  const y=h*.36+[0,.13,.055][i]*u+sin(t*.48+i*.9)*u*.022-energy*u*.045;
  crane(g,x,y,u*[.0023,.0017,.00125][i],phase,energy,1-i*.11,cos(t*.48+i*.9)*.035-sin(phase)*.015);
 }
 jumpingFish(g,w,h,u);
 if(energy>.001){
  g.save();g.globalAlpha=energy*.16+hit*.26;g.strokeStyle='#fff8dc';g.lineWidth=max(.6,u*.002);
  for(let i=0;i<18;i++){
   const x=w*k.path+sin(i*4.7+t*.12)*u*.23,y=h*.75+i*u*.009;
   seg(g,x,y,x+u*(.012+hit*.045)*(.4+noiseV(i+300)),y,k.glint,max(.6,u*.002));
  }g.restore();
  g.save();g.globalAlpha=hit*.18;
  fill(g,0,h*.59,w,u*.17,fade(g,0,h*.59,0,h*.59+u*.17,[[0,k.flash[0]],[.5,k.flash[1]],[1,k.flash[0]]]));g.restore()
 }
}
const artLayers=[],paperLayers=[];
// One wedge of the crystal: its corners, and the facets between them.
const gemPoints=[[0,1],[72,0],[185,1],[291,3],[424,0],[318,22],[245,52],[167,36],[97,17],[292,6],[246,29],[320,4],[116,3],[208,5],[186,29],[358,54],[357,18],[393,41],[224,71],[100,29],[255,11],[240,0]];
const gemFacets=[[0,1,8],[1,2,8],[2,7,8],[2,3,10],[2,10,7],[7,10,6],[6,10,5],[3,5,10],[3,11,4],[5,11,4],[5,15,16],[5,4,16],[6,5,15],[15,17,16],[10,13,14],[2,13,14],[3,20,21],[14,6,18],[7,18,19]];
function gemLayer(layer){
 let el=document.createElement('canvas');el.width=el.height=860;const ctx=el.getContext('2d');ctx.translate(430,430);
 const seed=i=>noiseV(i+layer*1811),amount=[16,12,16,10][layer],angle=TAU/amount;
 let wedge=document.createElement('canvas');wedge.width=440;wedge.height=205;const p=wedge.getContext('2d');p.save();p.beginPath();p.moveTo(0,0);p.lineTo(432,0);p.lineTo(432,432*Math.tan(angle*.5)+.85);p.closePath();p.clip();
 const hues=[['#8562ff','#1ccec2','#67d2fd','#cc8eff','#7f70d4'],['#f6afff','#7667ff','#99fbff','#00a199','#5e8eb9'],['#46e1c0','#2b9fa3','#d4c1ff','#4575e8','#78f5ff'],['#fff2b5','#f59260','#f2baff','#3afafe','#b48cff']][layer];
 gemFacets.forEach((s,i)=>{
   let [q,v,z]=s.map(k=>gemPoints[k]),clr=hues[Math.floor(seed(i+11)*hues.length)],g=p.createLinearGradient(...q,...z);
   g.addColorStop(0,rgba(clr,.075+.55*seed(i+51)));g.addColorStop(.73,rgba(clr,.1+.5*seed(i+21)));g.addColorStop(1,i%3===0?'#effdffed':rgba(clr,.65));
   p.beginPath();p.moveTo(...q);p.lineTo(...v);p.lineTo(...z);p.closePath();p.fillStyle=g;p.fill();p.strokeStyle=rgba(clr,i%2?.28:.61);p.lineWidth=.8;p.stroke()
 });
 for(let i=0;i<75;i++){
   let x=seed(i+240)*306+52,yy=seed(i+33)*91;
   seg(p,x,yy,x+33*seed(i)*2,yy+(seed(i+482)-.62)*38,rgba(hues[i%5],.28*seed(i+371)),.95)
 }
 p.restore();
 for(let j=0;j<amount;j++){ctx.rotate(angle);for(let s of [-1,1]){ctx.save();ctx.scale(1,s);ctx.drawImage(wedge,0,-.28);ctx.restore()}}
 return el
}
// The same wedge for the light ground, cut from tinted glass and paper: every petal
// has a lit and a shaded half, a dark cut edge and a soft shadow on what lies below.
function paperLayer(layer){
 const el=document.createElement('canvas');el.width=el.height=860;const ctx=el.getContext('2d');ctx.translate(430,430);
 const seed=i=>noiseV(i+layer*1811),amount=[16,12,16,10][layer],angle=TAU/amount;
 // light, middle and deep of each glass
 const jade=['#c3e6da','#3f9f8b','#135c50'],violet=['#d9d5f3','#7f79c8','#3b3580'],copper=['#fbdcb4','#cf8038','#80400f'],sheet=['#ffffff','#d3e3e0','#7fa5a3'];
 const glass=[[jade,violet,jade,sheet,violet],[violet,jade,violet,sheet,copper],[jade,sheet,jade,violet,jade],[copper,sheet,violet,copper,copper]][layer];
 const halves=[0,1].map(shaded=>{
  const wedge=document.createElement('canvas');wedge.width=440;wedge.height=205;const p=wedge.getContext('2d');
  p.beginPath();p.moveTo(0,0);p.lineTo(432,0);p.lineTo(432,432*Math.tan(angle*.5)+.85);p.closePath();p.clip();p.lineJoin='round';
  gemFacets.forEach((s,i)=>{
   const [a,b,z]=s.map(k=>gemPoints[k]),tone=glass[Math.floor(seed(i+11)*5)],k=seed(i+51),g=p.createLinearGradient(...a,...z);
   const near=shaded?mixRGB(tone[1],tone[2],.25+.6*k):mixRGB(tone[0],tone[1],.75*k),far=shaded?tone[1]:tone[0];
   g.addColorStop(0,near);g.addColorStop(.75,mixRGB(near,far,.6));g.addColorStop(1,i%3||shaded?far:'#ffffff');
   p.beginPath();p.moveTo(...a);p.lineTo(...b);p.lineTo(...z);p.closePath();p.fillStyle=g;p.fill();p.strokeStyle=rgba(tone[2],i%2?.55:.85);p.lineWidth=1;p.stroke()
  });
  return wedge
 });
 ctx.shadowColor='#12303a80';ctx.shadowBlur=9;
 for(let j=0;j<amount;j++){ctx.rotate(angle);halves.forEach((half,k)=>{ctx.save();ctx.scale(1,k?-1:1);ctx.drawImage(half,0,-.28);ctx.restore()})}
 // Each ring darkens towards the ring above it, and throws one wide shadow on the ring below.
 ctx.shadowBlur=0;ctx.globalCompositeOperation='source-atop';
 const well=ctx.createRadialGradient(0,0,0,0,0,430);
 for(const [u,al] of layer<3?[[0,.55],[.45,.36],[.74,.05],[1,0]]:[[0,.7],[.3,.45],[.6,0]])well.addColorStop(u,rgba('#0c2830',al));
 ctx.fillStyle=well;ctx.fillRect(-430,-430,860,860);ctx.globalCompositeOperation='source-over';
 if(layer===3){
  // The white heart: a pearl in a copper setting.
  ctx.shadowColor='#0c2830aa';ctx.shadowBlur=22;dot(ctx,0,0,118,'#b8651f');ctx.shadowBlur=0;dot(ctx,0,0,113,'#fbdcb4');dot(ctx,0,0,105,'#80400f');
  const pearl=ctx.createRadialGradient(-30,-34,6,0,0,102);for(const [u,v] of [[0,'#ffffff'],[.5,'#ffffff'],[.8,'#e6eef4'],[1,'#b9c3dc']])pearl.addColorStop(u,v);
  dot(ctx,0,0,102,pearl)
 }
 const out=document.createElement('canvas');out.width=out.height=860;const o=out.getContext('2d');
 o.shadowColor='#0c283099';o.shadowBlur=layer?30:14;o.drawImage(el,0,0);return out
}
function paperIris(g,w,h,q){
 const size=min(w,h)*.395*(q.lift==null?1:.74+.28*q.lift);fill(g,0,0,w,h,'#eff4f3');
 g.save();g.translate(w/2,h*.5);
 for(let j=0;j<4;j++){
  if(!paperLayers[j])paperLayers[j]=paperLayer(j);
  const r=size*[1.16,.854,.59,.28][j]*(.81+.13*q.low+.09*q.heat+.042*q.hit+(q.punch||0)*(.045+j*.022)+.044*sin(q.t*1.25+j));
  const rot=q.t*[.045,-.074,.115,-.18][j]+[.16,0,.01,.0][j]+sin(q.t*.7+j)*.104+(j%2?1:-1)*q.hit*.009+(j%2?1:-1)*((q.spread||0)*.092+(q.punch||0)*.052);
  g.save();g.rotate(rot);g.globalAlpha=[.96,.94,.95,1][j];g.drawImage(paperLayers[j],-r,-r,r*2,r*2);g.restore()
 }
 for(let j=0;j<2;j++){
  const k=min(1,size/170),ct=j?12:16,ink=j?'#80400f':'#135c50';g.save();g.rotate(q.t*(j?-.092:.048));
  for(let i=0;i<ct;i++){
   g.rotate(TAU/ct);const rr=size*(j?.41+q.hit*.078:.752+q.low*.08);
   seg(g,rr-15*k,0,rr+13*k,0,rgba(ink,.7),.7);seg(g,rr,-3*k,rr,3*k,rgba(ink,.8),.8);dot(g,rr,0,(.94+q.high*.61)*k,'#ffffff')
  }g.restore()
 }
 if(q.heat>.28){
  // The drop dyes the glass from the heart outwards; the paper stays paper.
  const hues=dropLooks[chosenDrop()].colors,R=size*1.16,front=fit((q.heat-.28)*2)*1.2,dye=g.createRadialGradient(0,0,R*.13,0,0,R);
  for(const [u,k] of [[.06,2],[.18,2],[.3,1],[.42,1],[.55,0],[.7,0],[.84,0]])dye.addColorStop(u,rgba(hues[k],.88*fit((front-u)*5)));
  dye.addColorStop(0,rgba(hues[2],0));dye.addColorStop(1,rgba(hues[0],0));
  g.globalCompositeOperation='color';g.fillStyle=dye;g.fillRect(-R,-R,2*R,2*R)
 }
 g.restore()
}
function iris(g,w,h,q){
 if(state.light)return paperIris(g,w,h,q);
 const size=min(w,h)*.395*(q.lift==null?1:.74+.28*q.lift);fill(g,0,0,w,h,'#06080e');
 g.save();g.translate(w/2,h*.5);g.globalCompositeOperation='source-over';
 for(let j=0;j<4;j++){
  if(!artLayers[j])artLayers[j]=gemLayer(j);
  const r=size*[1.16,.854,.59,.28][j]*(.81+.13*q.low+.09*q.heat+.042*q.hit+(q.punch||0)*(.045+j*.022)+.044*sin(q.t*1.25+j));
  const rot=q.t*[.045,-.074,.115,-.18][j]+[.16,0,.01,.0][j]+sin(q.t*.7+j)*.104+(j%2?1:-1)*q.hit*.009+(j%2?1:-1)*((q.spread||0)*.092+(q.punch||0)*.052);
  if(j>0){g.globalCompositeOperation='source-over';const shade=g.createRadialGradient(0,0,r*.16,0,0,r*.99);shade.addColorStop(0,'#050611');shade.addColorStop(.48,'#040416e1');shade.addColorStop(.9,'#03050925');shade.addColorStop(1,'#07081100');g.fillStyle=shade;g.fillRect(-r,-r,2*r,2*r)}
  g.globalCompositeOperation=j===1?'screen':'source-over';g.save();g.rotate(rot);g.globalAlpha=[.68,.85,.9,min(1,.60+.34*q.heat+.19*(q.sheen||0))][j];g.drawImage(artLayers[j],-r,-r,r*2,r*2);g.restore()
 }
 g.globalCompositeOperation='source-over';dot(g,0,0,size*.066,'#070613');aura(g,0,0,size*.145,'#47298d',.56);g.globalCompositeOperation='screen';
 for(let j=0;j<2;j++){
  let ct=j?12:16;g.save();g.rotate(q.t*(j?-.092:.048));for(let i=0;i<ct;i++){
   g.rotate(TAU/ct);let rr=size*(j?.41+q.hit*.078:.752+q.low*.08);let col=j?'#ede8fa':'#54dbc9';
   seg(g,rr-15,0,rr+13,0,rgba(col,.58),.7);seg(g,rr,-3,rr,3,rgba(col,.69),.8);dot(g,rr,0,.74+q.high*.61,'#e6fffe')
  }g.restore()
 }
 g.restore()
 if(q.heat>.001){
   g.save();g.globalCompositeOperation='color';g.globalAlpha=fit(q.heat*.60);
   const hues=dropLooks[chosenDrop()].colors;
   fill(g,0,0,w,h,fade(g,0,0,w,h,[[0,hues[0]],[.6,hues[2]],[1,hues[1]]]));
   g.restore()
 }
}

// Trace: last 1.2 seconds of the existing stereo peak envelope, clockwise.
// The small break at the top separates the oldest point from the live tip.
// No timebase of its own, extra FFT or per-frame history allocations.
// Basic sets a pin with a round head for every 10 ms. Graphite draws the same curve as a construction, hatched down to its circle.
const traceBins=new Float32Array(120);
function trace(g,w,h,q,n){
 const now=frames[n].t,side=min(w,h),pencil=editionInk===11;
 const radius=(pencil?.245:.2)*side,depth=side*(pencil?.2:.25);
 const start=-PI*.5+.081,end=TAU-.162,at=(i,r)=>[r*cos(start+end*i/119),r*sin(start+end*i/119)];
 const t=skinTone(),quiet=mixRGB(t.bg,t.sub,.5),lw=max(.8,min(1.3,side*.004));
 const path=f=>{g.beginPath();f();g.stroke()},spoke=(i,r,s)=>{g.moveTo(...at(i,r));g.lineTo(...at(i,s))};
 fill(g,0,0,w,h,t.bg);
 g.translate(w*.5,h*.5);g.lineCap=pencil?'butt':'round';g.lineJoin='round';
 g.strokeStyle=quiet;g.lineWidth=1;
 path(()=>g.arc(0,0,radius,0,TAU));
 if(pencil){
  const far=radius+depth*1.12,step=side<260?2:1;
  path(()=>{for(let i=0;i<120;i+=step)spoke(i,radius,radius-side*(i%10?.012:.03))});
  g.setLineDash([side*.06,3,2,3]);path(()=>{g.moveTo(-far,0);g.lineTo(far,0);g.moveTo(0,-far);g.lineTo(0,far)});g.setLineDash([])
 }else{
  g.fillStyle=quiet;g.beginPath();
  for(let i=0;i<120;i+=10){const [x,y]=at(i,radius*.86);g.moveTo(x+1.2,y);g.arc(x,y,1.2,0,TAU)}g.fill()
 }
 if(q.quiet)return;
 traceBins.fill(0);
 for(let i=waves.length-1;i>=0;i--){
  const point=waves[i],age=now-point[0];
  if(age>=1.2)break;
  if(age<-.0001)continue;
  const bin=119-Math.max(0,Math.floor(age*100));
  traceBins[bin]=max(traceBins[bin],fit(point[1]))
 }
 const reach=i=>radius+depth*Math.sqrt((traceBins[max(0,i-1)]+traceBins[i]*2+traceBins[min(119,i+1)])*.25);
 if(pencil){
  // Curves run through the middle of each step.
  const line=new Path2D(),r=radius+depth;let [x,y]=at(0,reach(0));line.moveTo(x,y);
  for(let i=1;i<120;i++){const [X,Y]=at(i,reach(i));line.quadraticCurveTo(x,y,(x+X)/2,(y+Y)/2);x=X;y=Y}
  line.lineTo(x,y);
  g.save();const area=new Path2D(line);area.lineTo(...at(119,radius));area.arc(0,0,radius,start+end,start,true);area.closePath();g.clip(area);
  g.strokeStyle=t.a;g.lineWidth=lw*.8;path(()=>{for(let u=-2*r;u<2*r;u+=max(3.2,side*.017)){g.moveTo(u-r,r);g.lineTo(u+r,-r)}});g.restore();
  g.strokeStyle=t.ink;g.lineWidth=lw*1.5;g.stroke(line);
  // The radius of the newest point, as a dimension.
  const a=start+end,d=side*.028;g.strokeStyle=t.hot;g.lineWidth=lw;path(()=>{g.moveTo(0,0);g.lineTo(x,y)});
  g.fillStyle=t.hot;g.beginPath();g.moveTo(x,y);for(const o of [-.28,.28])g.lineTo(x-d*cos(a+o),y-d*sin(a+o));g.fill();dot(g,0,0,lw*1.6,t.ink);return
 }
 // The last 3 dB in the second colour, as on the waveform.
 const size=max(1.1,side*.0062);
 for(const loud of [0,1]){
  const list=[];for(let i=0;i<120;i++)if(+(traceBins[i]>.708)===loud&&traceBins[i]>.0005)list.push(i);
  g.strokeStyle=g.fillStyle=loud?t.hot:t.a;g.lineWidth=lw;path(()=>{for(const i of list)spoke(i,radius,radius+depth*Math.sqrt(traceBins[i]))});
  g.beginPath();for(const i of list){const [x,y]=at(i,radius+depth*Math.sqrt(traceBins[i]));g.moveTo(x+size,y);g.arc(x,y,size,0,TAU)}g.fill()
 }
 const [x,y]=at(119,radius+depth*Math.sqrt(traceBins[119]));
 dot(g,x,y,size*2.6,t.bg);g.strokeStyle=t.ink;g.lineWidth=lw*1.2;path(()=>g.arc(x,y,size*2.6,0,TAU))
}
// A compact cassette. The two horizontal rows use the unaltered L/R peaks.
// The shell has one bounded raster cache, independent of the board's aspect.
// Night: a black shell. Day: a white one with printed colours, the wound tape showing through its window.
const shells={dark:{
 room:'#14191c',drop:'#0b0d0e',edge:'#858581',body:'#252b2e',bed:'#0b1216',paper:'#f7ebcf',ink:'#1d252a',stripes:['#fd6039','#ffa944','#ffd265'],
 port:['#516165','#0c1011'],glass:['#7f7769','#292624'],ticks:'#d6c7aa',hub:['#435057','#e3d9c4','#171a1a'],teeth:'#eae2ce',
 row:'#1d252a',off:'#374045',lamps:['#73ead1','#ffc65c','#ff784b'],grip:'#494f4f',foot:'#424849',hole:['#181c1e','#0c1012'],pin:'#7a756b'
},light:{
 room:'#efe4cc',drop:'#c9ba9a',edge:'#9c8d6f',body:'#fcfaf4',bed:'#cfc3aa',paper:'#fbeecb',ink:'#2b2a26',stripes:['#e2502c','#ef9230','#f6c44f'],
 port:['#fffdf7','#2f3232','#1f2121'],pack:['#5e3626','#8a573e88'],glass:['#cbbfa6','#3a332d'],ticks:'#f3e3c0',hub:['#1d201f','#fffaf0','#23282a'],teeth:'#fffaf0',
 row:'#2b2a26',slot:'#fff8e4',lip:'#ddd3be',off:'#e9dcbb',lamps:['#14786a','#cf7a08','#c52a1f'],grip:'#d2c8b3',foot:'#ebe4d5',hole:['#c3b79e','#3a3833'],pin:'#a89c84'
}};
let phase=0,stamp,wasQuiet=true;
function shellArt(){
 const k=shells[state.light?'light':'dark'];if(k.plate)return k.plate;
 const plate=document.createElement('canvas');plate.width=1280;plate.height=800;
 const g=plate.getContext('2d');g.scale(2,2);
 function box(x,y,w,h,r,col){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
 function disc(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 function type(s,x,y,size,col){g.fillStyle=col;g.font='700 '+size+'px "Helvetica Neue",sans-serif';g.fillText(s,x,y)}
 const cream=k.paper,coal=k.ink;
 box(13,14,614,378,24,k.drop);box(13,9,614,378,24,k.edge);box(14,12,612,373,23,k.body);if(k.lip){box(14,12,612,373,23,k.lip);box(14,12,612,368,22,k.body)}
 box(29,26,582,284,15,k.bed);box(33,30,574,276,13,cream);
 for(let i=0;i<3;i++)box(33,105+i*26,574,26,0,k.stripes[i]);
 type('A',57,86,46,coal);type('S P E C T R A',119,75,25,coal);type('C  90',487,81,36,coal);
 box(103,50,2,40,0,coal);box(122,85,315,2,0,coal);
 box(96,113,448,124,62,k.port[0]);box(99,116,442,118,59,k.port[1]);
 if(k.pack){
  // Daylight goes through the window: a full pack on the left, a thin one on the right.
  g.save();g.beginPath();g.roundRect(99,116,442,118,59);g.clip();
  for(const [x,r] of [[165,93],[475,64]]){
   disc(x,175,r+1.5,k.port[2]);disc(x,175,r,k.pack[0]);g.lineWidth=.7;g.strokeStyle=k.pack[1];
   for(let q=52;q<r;q+=3.5){g.beginPath();g.arc(x,175,q,0,TAU);g.stroke()}
  }
  g.restore()
 }
 box(226,145,188,58,9,k.glass[0]);box(229,148,182,52,7,k.glass[1]);
 for(let j=0;j<11;j++)box(249+14*j,162,1.5,j%5?8:20,0,k.ticks);
 for(const x of [165,475]){
  disc(x,175,48,k.hub[0]);disc(x,175,45,k.hub[1]);disc(x,175,38,k.hub[2])
 }
 type('L',73,264,15,coal);type('R',73,284,15,coal);
 box(97,248,446,42,5,k.row);if(k.slot)box(98.5,249.5,443,39,3.6,k.slot);type('II',555,281,32,coal);
 for(let j=0;j<2;j++)for(let i=0;i<29;i++)box(104+15*i,254+j*17,12,12,1,k.off);
 for(let j=0;j<8;j++)for(const x of [36,523])box(x,325+j*5,80,2,0,k.grip);
 g.beginPath();g.moveTo(130,385);g.lineTo(150,320);g.lineTo(490,320);g.lineTo(510,385);g.fillStyle=k.foot;g.fill();
 for(const x of [176,235,405,464,320]){
  disc(x,355,x===320?10:15,k.hole[0]);disc(x,354,x===320?7:11,x===320?k.pin:k.hole[1])
 }
 for(const x of [61,579]){disc(x,213,6,coal);box(x-3,212,6,2,0,cream)}
 k.plate=plate;return plate
}
function cassette(g,w,h,a,n){
 const k=shells[state.light?'light':'dark'],f=frames[n],time=f.t,scale=min(w/660,h/420);
 // Phase advances only with fresh, audible packets, never on resize or replay of one packet.
 if(!a.quiet&&!wasQuiet&&time>stamp&&time-stamp<.3)phase=(phase+(time-stamp)*(1.9+.28*a.low+.55*a.accent))%TAU;
 stamp=time;wasQuiet=!!a.quiet;
 g.fillStyle=k.room;g.fillRect(0,0,w,h);
 g.translate((w-640*scale)*.5,(h-400*scale)*.5);g.scale(scale,scale);g.drawImage(shellArt(),0,0,640,400);
 for(let j=0;j<2;j++){
  g.save();g.translate(j?475:165,175);g.rotate(phase+j*.47);g.fillStyle=k.teeth;
  for(let i=0;i<6;i++){g.fillRect(-5,-40,10,15);g.rotate(TAU/6)}
  g.restore();
  const peak=f.stats[6+j],count=Number.isFinite(peak)?Math.round(29*min(1,max(0,(peak+54)/54))):0;
  for(let i=0;i<count;i++){
   g.fillStyle=k.lamps[i<22?0:i<27?1:2];
   g.fillRect(104+i*15,254+j*17,12,12)
  }
 }
}

return (ctx,w,h,motion,n,id,dragon)=>{
 ctx.save();
 if(id===21)trace(ctx,w,h,motion,n);
 else if(id===15)iris(ctx,w,h,motion);
 else if(id===16)cassette(ctx,w,h,motion,n);
 else mountain(ctx,w,h,motion);
 ctx.restore()
}
})();
