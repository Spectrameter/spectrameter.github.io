'use strict';
// Every skin draws every meter in a shape of its own. cells.js measures and says where things are;
// looks[skin] draws them. 20 is the second picture of skin 12, which has its own colours and shapes.
const looks={},lookID=()=>editionInk===12&&scene===20?20:editionInk;
// A look with colours of its own is a recipe: `tinge` hands them over as they are, or in the hues of another main colour.
// `main` is the colour most of the drawing has, where that is not the main colour of the palette.
const recipes={},dressed=new Map();
const bake=(r,tinge)=>{const itself={};return Object.assign(itself,r.make(tinge,itself))};
const design=(id,make,main)=>{recipes[id]={make,main};looks[id]=bake(recipes[id],v=>v)};
const dress=(id,a)=>{
 const side=state.light?'light':'dark',own=skinTones[id][side].a,r=recipes[id];
 if(!r||a===own)return looks[id];
 const key=[id,side,a].join();if(!dressed.has(key))dressed.set(key,bake(r,dyer(r.main||own,a)));
 return dressed.get(key)
};
// The look in the one colour of the strong notes: whatever has a hue takes that of `hot` and keeps its light and shade.
// A dark gold is brown: on a dark ground its middle tones are lifted.
const glowing=(id,hot)=>{
 const key=['hot',id,hot].join(),r=recipes[id];if(!r)return looks[id];
 if(!dressed.has(key)){const [,much,h]=lch(hot),gold=!state.light&&h>.85&&h<1.95?.5:0;dressed.set(key,bake(r,v=>{const [l,C]=lch(v);return C<.03?v:hexLCH(l+gold*fit((l-.4)/.2)*(1-l),much,h)+v.slice(7)}))}
 return dressed.get(key)
};
// What a look draws with: the canvas it is on, the skin's inks for this ground, and a few tools.
// Units are points. Everything that stands still belongs in `still`, `sheet` or `sprite`.
const pen=(()=>{
 const p={c:null,mini:false,type:{},past:'',heft:1,frame:0},keep=new Map();let kept=0;
 // Point the pen at another canvas for a moment.
 p.on=(c,paint)=>{const was=p.c;p.c=c;try{return paint(c)}finally{p.c=was}};
 p.inks=()=>{
  const t=skinTone();
  Object.assign(p,{skin:lookID(),bg:t.bg,ink:t.ink,sub:t.sub,line:t.line,a:t.a,b:t.b,hot:t.hot,tones:t.ramp,light:state.light,type:looks[lookID()].type});
  p.tag=[p.skin,p.light,p.mini,tint,bar].join()
 };
 // The inks of the strong notes for as long as `paint` runs: the hot colour, never a pale one, and thin lines bolder.
 // Another tag and past keep its pictures and films apart from those of the drawing below.
 p.hotter=paint=>{
  const {a,b,hot,tones,tag,past}=p,[l,C,h]=lch(hot),lit=C<.12?hexLCH(l,.13,h):hot;
  Object.assign(p,{a:lit,hot:lit,b:mixRGB(lit,p.bg,.3),tones:[.45,.6,.75,.9,1].map(k=>mixRGB(p.bg,lit,k)),tag:tag+',hot',past:past+'hot',heft:1.6});
  try{paint()}finally{Object.assign(p,{a,b,hot,tones,tag,past,heft:1})}
 };
 // No red, orange or crimson, for a drawing with rays (shapes.js).
 p.cooled=()=>{
  const main=shapes.cool({...p,ramp:p.tones}),keep=v=>shapes.warm(v)?null:v;
  Object.assign(p,{a:main,b:keep(p.b)??p.sub,hot:keep(p.hot)??p.ink,tones:p.tones.map((v,i)=>keep(v)??mixRGB(p.bg,i<4?main:p.ink,[.45,.65,.85,1,.9][i]))})
 };
 // The colour of a level, 0 quiet to 1 loud.
 const steps=new Map();
 p.tone=u=>{
  const n=p.tones.length-1,i=Math.round(fit(u)*n*12),key=p.tag+i;let v=steps.get(key);
  if(!v){v=i%12?mixRGB(p.tones[i/12|0],p.tones[(i/12|0)+1],i%12/12):p.tones[i/12];steps.set(key,v)}
  return v
 };
 // Lettering: title, note (scales and small print), figure (the big number) or read (small numbers).
 // A face is [font, weight, scale, spacing, style, case].
 p.text=(v,x,y,size,col=p.ink,align='left',face='note')=>{
  const c=p.c,[font,weight=450,k=1,track=0,style='',cased]=p.type[face]||p.type.note;
  if(cased==='Aa')v=v.replace(/\b[A-Z]{2,}\b/g,s=>/^(LUFS|RMS|PH|PSR|PLR|VU|FFT|XY|PK|PP|PL|PS|LS|PR|SL)$/.test(s)?s:s[0]+s.slice(1).toLowerCase());
  c.font=style+' '+weight+' '+size*k+'px '+(p.skin===7&&v.includes?.('∞')?'Palatino,serif':font);c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
  if(track)c.letterSpacing=track+'px';c.fillText(v,x,y);if(track)c.letterSpacing='0px'
 };
 // `name` holds what the drawing depends on besides its box, the skin and its ground.
 p.still=(name,x,y,w,h,paint,solid=false)=>plate(p.c,[p.tag,name,x,y,w,h].join(),x,y,w,h,g=>p.on(g,()=>{
  g.lineCap=g.lineJoin='round';
  if(solid)fill(g,x-2,y-2,w+4,h+4,p.bg);
  paint(g)
 }),0,0,solid);
 // A picture painted once at the size it is shown, to be copied many times or used as a paint. While something grows,
 // `grain` holds the pixels to the point of its full size, so one picture serves all the way.
 function stored(name,w,h,paint){
  const d=p.grain||p.c.getTransform().a,key=[p.tag,name,w,h,d].join();let s=keep.get(key);
  if(s)keep.delete(key);
  else{
   const el=document.createElement('canvas'),px=v=>Math.max(1,Math.ceil(v*d-1e-6));el.width=px(w);el.height=px(h);
   const g=el.getContext('2d');g.scale(el.width/w,el.height/h);g.lineCap=g.lineJoin='round';
   p.on(g,()=>paint(g,w,h));s={el,d,spots:new Map()};kept+=el.width*el.height
  }
  s.frame=p.frame;keep.set(key,s);
  // What this frame or the one before it needed stays, however much that is. A large meter takes more than a window of small ones.
  for(const [old,q] of keep){if(kept<=9e6||q.frame>=p.frame-1)break;kept-=q.el.width*q.el.height;q.el.width=0;keep.delete(old)}
  return s
 }
 p.forget=()=>{for(const s of keep.values())s.el.width=0;keep.clear();kept=0};
 p.sprite=(name,w,h,paint)=>stored(name,w,h,paint).el;
 // The same as a paint that lies still while a shape moves over it. (x,y) is where its corner sits.
 const laid=(s,x,y,repeat,sx,sy)=>{
  const at=[x,y,repeat].join();let q=s.spots.get(at);
  if(!q){
   if(s.spots.size>24)s.spots.clear();
   q=p.c.createPattern(s.el,repeat);q.setTransform(new DOMMatrix([sx,0,0,sy,x,y]));s.spots.set(at,q)
  }
  return q
 };
 p.sheet=(name,x,y,w,h,paint,repeat='repeat')=>{const s=stored(name,w,h,paint);return laid(s,x,y,repeat,w/s.el.width,h/s.el.height)};
 // A texture that repeats, shown pixel for pixel. At some window sizes WebKit leaves a white line between tiles it has to resample.
 // Its period is off by up to a pixel for that: a pattern that has to meet the cells of a grid is painted over the whole plot instead.
 p.tile=(name,x,y,w,h,paint,repeat='repeat')=>{const s=stored(name,w,h,paint);return laid(s,x,y,repeat,1/s.d,1/s.d)};
 p.line2=(x,y,X,Y,col,w=1,al=1)=>{const c=p.c;c.globalAlpha=al;seg(c,x,y,X,Y,col,w);c.globalAlpha=1};
 p.box=(x,y,w,h,col,r=0,al=1)=>{
  if(!(w>0&&h>0))return;const c=p.c;c.globalAlpha=al;c.fillStyle=col;
  if(r){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fill()}else c.fillRect(x,y,w,h);c.globalAlpha=1
 };
 p.disc=(x,y,r,col,al=1)=>{if(r>0){p.c.globalAlpha=al;dot(p.c,x,y,r,col);p.c.globalAlpha=1}};
 p.ring=(x,y,r,col,w=1,al=1,from=0,to=Math.PI*2)=>{
  if(!(r>0))return;const c=p.c;c.globalAlpha=al;c.beginPath();c.arc(x,y,r,from,to);c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1
 };
 p.trace=(pts,move=true)=>{const c=p.c;for(let i=0;i<pts.length;i++)i||!move?c.lineTo(pts[i][0],pts[i][1]):c.moveTo(pts[0][0],pts[0][1])};
 p.stroke=(pts,col,w=1,al=1)=>{if(!pts.length)return;const c=p.c;c.globalAlpha=al;strokePts(c,pts,col,w*p.heft);c.globalAlpha=1};
 // The measured line in n columns. Each keeps the loudest point it covers: {x, w, y, mid}, and at, its place.
 // `p.cut` holds them until the next drawing. Columns made of rows say in `p.row(y)` where the last whole row above y ends.
 p.columns=(pts,b,n)=>{
  const N=pts.length,out=p.cut=[];p.row=null;n=Math.max(1,Math.min(N,Math.round(n)));
  let left=b.x;
  for(let k=0;k<n;k++){
   const i0=Math.floor(N*k/n),i1=Math.floor(N*(k+1)/n);let top=i0;
   for(let i=i0+1;i<i1;i++)if(pts[i][1]<pts[top][1])top=i;
   const right=i1>=N?b.x+b.w:(pts[i1-1][0]+pts[i1][0])/2;
   out.push({x:left,w:right-left,y:pts[top][1],mid:(left+right)/2,at:pts[top][0]});left=right
  }
  return out
 };
 // The same line with its detail taken out, for what lies under the measured edge. `reach` columns to each side.
 p.calm=(pts,b,n,reach)=>{
  const q=p.columns(pts,b,n),out=[];
  for(let i=0;i<q.length;i++){
   let sum=0,w=0;
   for(let j=Math.max(0,i-reach);j<=Math.min(q.length-1,i+reach);j++){const k=reach+1-Math.abs(i-j);sum+=q[j].y*k;w+=k}
   out.push([q[i].mid,sum/w])
  }
  p.cut=null;out[0][0]=b.x;out[out.length-1][0]=b.x+b.w;return out
 };
 // The outline of a reading for each of the 181 directions, radius 0 to 1. Empty directions stay empty.
 p.outline=(g,live,inner=0,scale=1)=>{
  const path=new Path2D(),c=[g.cx,g.cy],at=u=>inner+(1-inner)*u*scale;
  if(inner){
   for(let i=0;i<=180;i++){const [x,y]=g.at(i,at(live[i]));i?path.lineTo(x,y):path.moveTo(x,y)}
   if(g.ring)path.closePath();return path
  }
  let on=g.ring&&live[0]>0&&live[180]>0;path.moveTo(...on?g.at(0,at(live[0])):c); // a full ring closes on itself, not over its middle
  for(let i=0;i<=180;i++){
   if(!(live[i]>0)){if(on)path.lineTo(...c);on=false;continue}
   path.lineTo(...g.at(i,at(live[i])));on=true
  }
  path.closePath();return path
 };
 // The loudest direction in each of n equal sectors: {i, u}. i is where it was measured.
 p.sectors=(live,n)=>{
  const out=[];
  for(let k=0;k<n;k++){
   const i0=Math.round(181*k/n),i1=Math.round(181*(k+1)/n);let i=i0;
   for(let j=i0+1;j<i1;j++)if(live[j]>live[i])i=j;
   if(i+2<i1&&live[i+2]===live[i])i++; // A peak fills three directions alike: the middle one is its own.
   out.push({i,u:live[i],mid:(i0+i1-1)/2,from:i0,to:i1-1})
  }
  return out
 };
 // The same for rays: every `stride` directions keep their strongest. from(i) is where a ray starts, 0 to 1.
 p.spokes=(g,live,from,stride=1,inner=0,lo=0,hi=180)=>{
  const c=p.c;c.beginPath();if(g.half)stride*=2; // the directions of a ring lie twice as close in its half
  for(let j=lo;j<=hi;j+=stride){
   let i=j;for(let k=j+1;k<=hi&&k<j+stride;k++)if(live[k]>live[i])i=k;
   const a=from?from[i]:0,b=live[i];if(b-a<.004)continue;
   c.moveTo(...g.at(i,inner+(1-inner)*a));c.lineTo(...g.at(i,inner+(1-inner)*b))
  }
 };
 // Samples crowd together. Calls paint(x,y) once for every square of `size` points that holds one.
 let seen=new Uint32Array(1),turn=0;
 p.spread=(g,spots,q,size,paint)=>{
  const r=g.r*1.05,n=Math.ceil(2*r/size),x0=g.cx-r,y0=g.cy-r;
  if(seen.length<n*n||turn>4e9){seen=new Uint32Array(n*n);turn=0}
  turn++;
  for(let j=q.from;j<q.to;j+=2){
   const i=(spots[j]-x0)/size|0,k=(spots[j+1]-y0)/size|0;
   if(i<0||k<0||i>=n||k>=n||seen[k*n+i]===turn)continue;
   seen[k*n+i]=turn;paint(spots[j],spots[j+1])
  }
 };
 // How much sound each square of a grid holds, 0 to 1: paint(x,y,u) for those that hold any. (x,y) is its middle.
 let tally=new Float32Array(1);
 p.crowd=(g,spots,layers,size,paint)=>{
  const n=2*Math.ceil(g.r*1.02/size)+1,x0=g.cx-n*size/2,y0=g.cy-n*size/2;
  if(tally.length<n*n)tally=new Float32Array(n*n);else tally.fill(0,0,n*n);
  for(const q of layers){
   const one=q.age*420*(size/g.r)**2/Math.max(60,(q.to-q.from)/2)*14;
   for(let j=q.from;j<q.to;j+=2){
    const i=(spots[j]-x0)/size|0,k=(spots[j+1]-y0)/size|0;
    if(i>=0&&k>=0&&i<n&&k<n)tally[k*n+i]=Math.max(tally[k*n+i],q.age*.34)+one
   }
  }
  for(let k=0;k<n;k++)for(let i=0;i<n;i++){const u=tally[k*n+i];if(u)paint(x0+(i+.5)*size,y0+(k+.5)*size,Math.min(1,u))}
 };
 // The part of a picture in box q between u0 and u1 of its length: from the left, or from the foot when `up`.
 p.part=(img,q,u0,u1,up=false,al=1)=>{
  u0=fit(u0);u1=fit(u1);if(!(u1>u0))return;
  const c=p.c,W=img.width,H=img.height,d=u1-u0;c.globalAlpha=al;
  if(up)c.drawImage(img,0,H*(1-u1),W,H*d,q.x,q.y+q.h*(1-u1),q.w,q.h*d);
  else c.drawImage(img,W*u0,0,W*d,H,q.x+q.w*u0,q.y,q.w*d,q.h);
  c.globalAlpha=1
 };
 // The skin's colours from quiet at the foot to loud at the top, as a paint for box b. `mix` lays the ground over it.
 p.ladder=(name,b,mix=0,across=false)=>p.sheet(['ladder',name,mix,across].join(),b.x,b.y,across?b.w:4,across?4:b.h,(g,w,h)=>{
  const q=across?g.createLinearGradient(0,0,w,0):g.createLinearGradient(0,h,0,0);
  p.tones.forEach((v,i)=>q.addColorStop(i/(p.tones.length-1),mix?mixRGB(v,p.bg,mix):v));fill(g,0,0,w,h,q)
 });
 // The same from the middle of a dial to its rim.
 p.halo=(name,g,mix=0,from=0)=>p.sheet(['halo',name,mix,from].join(),g.cx-g.r*1.1,g.cy-g.r*1.1,g.r*2.2,g.r*2.2,(q,w)=>{
  const v=q.createRadialGradient(w/2,w/2,g.r*from,w/2,w/2,g.r);
  p.tones.forEach((s,i)=>v.addColorStop(i/(p.tones.length-1),mix?mixRGB(s,p.bg,mix):s));fill(q,0,0,w,w,v)
 },'no-repeat');
 // The size at which `v` fills a place w wide and h high. Give the widest reading, so the size stays put.
 // Tracking is in points and does not grow with the letters.
 p.fits=(v,w,h,face='figure')=>{const track=((p.type[face]||p.type.note)[3]||0)*v.length;return Math.min(h,20*(w-track)/(p.wide(v,20,face)-track))};
 // How wide a line of lettering comes out.
 p.wide=(v,size,face='note')=>{p.text('',0,0,size,p.ink,'left',face);const [,,,track=0]=p.type[face]||p.type.note;return p.c.measureText(v).width+track*v.length};
 return p
})();
