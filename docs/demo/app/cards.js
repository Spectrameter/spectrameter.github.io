'use strict';
// Small pictures of the shapes a meter can take, for its gear. All show the same short piece of music, so there is
// something to see in silence, too. cells.js draws them like the meter itself: for that moment the piece stands in
// the place of the measurements, which come back untouched.
const cards=(()=>{
 const W=240,H=138,K=1.2,NOW=600,{exp,sin,max,min,PI}=Math,ids={fall:'gram',four:'tone'};
 // What names, scales and the lines below take of a meter: left, top, right, bottom. They would be too small to read.
 const margins={freq:[19,21,2,13],space:[0,27,0,21],flow:[9,18,2,0],gram:[3,23,3,2],fall:[3,23,3,2],vol:[8,18,2,0],loud:[0,18,0,74],tone:[3,22,3,12],four:[3,20,3,12],bands:[3,20,3,12],history:[22,18,2,10],scope:[15,19,2,2],vu:[10,17,38,13],corr:[0,16,0,11],dynamics:[0,17,0,3]};
 const hump=(u,at,wide)=>exp(-(((u-at)/wide)**2)),since=(t,n)=>(t%n+n)%n;
 const kick=t=>exp(-9*since(t,.5)),hat=t=>exp(-16*since(t+.25,.5)),rnd=i=>{const v=sin(i*12.9898+4.1)*43758.5453;return v-Math.floor(v)};
 // dB at u of the axis, 20 Hz to 20 kHz: a kick, a bass, a chord and a hat.
 const level=(u,t)=>-37-23*u+22*kick(t)*hump(u,.17,.055)+13*hump(u,.27,.06)+11*hat(t)*hump(u,.86,.08)-540*max(0,.07-u)
  +[.4,.455,.5,.54,.6,.655,.7].reduce((v,at,i)=>v+(11+4*sin(t*2.3+i*2))*hump(u,at,.007),0)+3*(rnd(Math.round(u*720)+Math.round(t*32)*7)-.5);
 let piece=null;
 function compose(){
  const line=(t,n,k,lift=0)=>Float32Array.from({length:n},(_,i)=>k*max(-119,level((i+.5)/n,t)+lift));
  // The waterfall stacks a few moments, so not every frame needs a spectrum of its own.
  let s=null;const spectrum=i=>i%6&&s||(s=line(NOW-(43-i)/32,720,10));
  const frames=Array.from({length:44},(_,i)=>{
   const t=NOW-(43-i)/32,beat=kick(t),far=.62+.38*beat,at=[.2,.75].map((v,l)=>sin(t*(1.1+l)+v));
   const reach=wide=>Float32Array.from({length:181},(_,d)=>min(1,.1+far*.86*hump(d,88+3*at[0],17*wide)+.42*hump(d,56+7*at[1],11*wide)+.3*hump(d,127-6*at[0],9*wide)+.05*rnd(d+i)));
   const xy=new Float32Array(1400);
   for(let j=0;j<700;j++){
    const u=t+j/9000;
    xy[2*j]=.2*sin(u*2*PI*311+t*2)+.1*sin(u*2*PI*147);xy[2*j+1]=.5*far*sin(u*2*PI*55)+.2*sin(u*2*PI*196+1)
   }
   const body=reach(1),peaks=reach(1.35);
   return {t,extra:[48000,0,0,0,0,0,0,-20,-20],stats:[-12.8,-12.1,-14+4*beat,6.2,.62,-1.2,-9+5.5*beat,-10.5+5*beat,-17+4*beat,-18.6+4*beat],peakBars:[-9+4.5*beat,-10.5+4*beat],
    oscillogram:{rate:48000,samples:Float32Array.from({length:4400},(_,j)=>{const u=(j>>1)/48000;return j&1?.55*sin(u*2*PI*190+.9)+.2*sin(u*2*PI*570):.72*sin(u*2*PI*190)+.16*sin(u*2*PI*950+.6)})},
    ratios:[9.4,13.2],bands:[-22+15*beat,-21+5*beat,-37+13*hat(t)],s:spectrum(43-i?i:0),lo:20,hi:20000,fft:16384,rate:48000,channel:0,
    field:{db:-12,pan:-.12,corr:.62,max:1,xyMax:.75,reference:1,profiles:[body,body,body],body,peaks,trace:peaks,envelope:peaks,xy}}
  });
  const seen=new Map(),column=t=>{const k=Math.round(since(t,2)*32);if(!seen.has(k))seen.set(k,line(t,144,1,-9));return seen.get(k)};
  const rows=Array.from({length:390},(_,i)=>{const t=NOW-(389-i)/32;return {t,s:column(t),l:-13+3*sin(t*2.1)+1.6*sin(t*5.3),short:-12.4+1.3*sin(t*.9),integrated:-13.4+.0013*i}});
  const waves=Array.from({length:840},(_,i)=>{
   const t=NOW-(839-i)*.005,e=(.26+.62*kick(t))*(.74+.26*rnd(i)),f=(.24+.5*kick(t)+.12*hat(t))*(.74+.26*rnd(i+.5));return [t,max(e,f),-e*.94,e,-f,f*.9]
  });
  const values=frames[43].s.map(v=>v/10),top=values.indexOf(max(...values));
  const traces=[{values,peak:values.map(v=>v+4)}];traces.memory={level:values,top,place:top,notes:strongNotes(values,8)};
  return {frames,rows,waves,traces}
 }
 // The song hits the target in the middle and misses it on both sides, whatever the target is.
 function balance(broad){
  const t=audition.info,out=new Float32Array(185),miss=u=>.55*sin(u*9)+1.9*hump(u,.36,.07)-1.9*hump(u,.72,.06);
  for(let i=0;i<181;i++)out[i+4]=t.lo?(t.lo[i]+t.hi[i])/2+miss(i/180)*((t.hi[i]-t.lo[i])/2+1):14-24*i/180+4*miss(i/180);
  [.34,.21,.27,.18].forEach((v,i)=>{const q=t.regions?.[i];out[i]=q?q[0]+(q[1]-q[0])*[.55,1.35,.4,.7][i]:v});
  return {info:{...t,broad},reading:out}
 }
 const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;
 function draw(part,shape){
  piece??=compose();
  const id=ids[part]||part,[l,t,right,b]=margins[part],c=sheet.getContext('2d'),tag=fieldTag(),r=shapes.look(id,false,{part,shape})[id]?.layout?0:right;
  const real=[frames,historyRows,waves].map(a=>a.splice(0)),was=[tick,traces,gridLo,gridHi,gridLog,state.span];
  try{
   for(const f of piece.frames){f.field.tag=tag;f.vu=[state.vuRef-1.6,state.vuRef+1.4]}
   frames.push(...piece.frames);historyRows.push(...piece.rows);waves.push(...piece.waves);
   tick=frames.length-1;traces=piece.traces;gridLo=20;gridHi=20000;gridLog=Math.log(1000);state.span=3.9; // a span of its own keeps the mosaics apart
   c.setTransform(K,0,0,K,0,0);
   cells.draw(id,c,-l,-t,W/K+l+r,H/K+t+b,{mini:true,sample:{part,shape,...id==='tone'?balance(part==='four'):{}}});
   return sheet.toDataURL()
  }finally{
   [tick,traces,gridLo,gridHi,gridLog,state.span]=was;
   [frames,historyRows,waves].forEach((a,i)=>a.splice(0,a.length,...real[i]))
  }
 }
 // The pictures of a part in the order of `ids`, '' where there is none yet. Those are drawn one at a time between the
 // frames, and `ready` is called when two rows of them are there and when all are. Messages, not timers: WebKit runs
 // the timers of a covered window once a second.
 const kept=new Map(),turn=new MessageChannel();let stamp='',next=null;turn.port1.onmessage=()=>next?.();
 function get(part,ids,ready){
  const now=[lookID(),tint,audition.info.index,JSON.stringify({...state,shapes:0})].join();if(now!==stamp){stamp=now;kept.clear()}
  const key=id=>part+'/'+id,missing=ids.filter(id=>!kept.has(key(id))),fresh=missing.length===ids.length,go=()=>turn.port2.postMessage(0);
  next=missing.length?()=>{
   const id=missing.shift();kept.set(key(id),draw(part,id||null));if(!missing.length)next=null;
   if(!missing.length||fresh&&ids.length-missing.length===10)ready();else go()
  }:null;
  if(next)go();
  return ids.map(id=>kept.get(key(id))||'')
 }
 return {draw,get,stop(){next=null}}
})();
