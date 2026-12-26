"use strict";
// Afterglow receives data only from the app's own meter.
// No timers drive the art. The same source time is used for every meter and cue.
const sceneOrder=[21,7,10,9,6,15,18,19,20,4,5,8,2,16,17];
// Display names only. Saved selections and shortcuts use the original IDs.
const skinTitles={17:'Basic',11:'Minimal',2:'Chrome',10:'Reel',13:'Vintage Deck',7:'Tide',6:'Sumi',14:'Ink Landscape',
 9:'Pocket',4:'Brick',5:'Cubism',8:'Stained Glass',12:'Opal',15:'Kaleidoscope',16:'Spiral'};
const scenes={21:'Basic · Trace',7:'Tide · Sea',10:'Reel · Tape',9:'Pocket · Sunset',6:'Sumi · Azure Dragon',
 4:'Brick · Radio',5:'Cubism · Guitar',8:'Stained Glass · Rose Window',2:'Chrome · Liquid Metal',16:'Vintage Deck · Cassette',17:'Ink Landscape · Cranes',
 15:'Psychedelic 1 · Opal',18:'Psychedelic 2 · Kaleidoscope',19:'Psychedelic 3 · Spiral',20:'Psychedelic 4 · Aurora'};
const sceneShort=id=>scenes[id]?.split(' · ').pop()||'';
const fixedChapter={15:0,18:1,19:2,20:3};
const psychScene=id=>fixedChapter[id]!=null;
const psychSkin=id=>id===12||id===15||id===16;
let editionInk=0,modulation=1;
const dropScenes=[6,15,17,18,19,20],dropSlots=Math.max(...sceneOrder)+1;
const skinIDs={7:5,10:0,9:7,6:3,4:2,5:1,8:6,11:4,2:10,12:4,13:0,14:3,15:4,16:4,17:4};
const skinCodes=['reel','atelier','blocks','sumi','minimal','tide','vitrail','pocket',null,null,'liquid'];
let skin=5,scene=7,tick=-1,bar=false,economy=true,immersed=false,solo=false,tip=null;
let ink,sub,grid,bg,fg,sec,manualAt=-Infinity,manualColor=0;
const frames=[],energy=[],historyRows=[],waves=[];
let analyzer=false,irisStyle=false,themeDirty=false;
const themeInks=new Map();
const state={rate:0,window:0,response:1,sensitivity:2,target:-14,rmsTime:300,colorScale:1,hotDB:-18,scope:0,depth:false,trail:9,band:0,display:2,relative:true,gate:-65,detector:1,
 polarRevision:3,peakField:false,peakTrail:4,fftField:false,styled:false,rays:false,linkDots:false,half:false,mode:0,avgMS:100,peakMS:500,previousAnalysis:{},panelSizes:{},places:{},face:0,floor:-84,precise:false,hold:false,primary:0,span:4,visual:1,level:0,fx:2,
 lowerHz:20,upperHz:20000,tickHz:0,linear:false,channel:0,bands:0,fft:8192,
 scopeMS:5,vuRef:-18,waterfall:false,showTarget:false,globalDrop:-1,colors:{},shapes:{},strong:{},drop:Array(dropSlots).fill(-1)};
const defaults=Object.keys(state);
const send=body=>window.webkit.messageHandlers.scope.postMessage(body);
// One meter in a window of its own (AfterglowView.only). A `bare` one has its buttons in the window.
const alone=document.documentElement.classList.contains('alone'),bareWindow=document.documentElement.classList.contains('bare');
const goalOptions=[0,-1,-2,-3,-4,-5,-6,-7,-8,-9,-10,-11,-12,-13,-14,-16,-18,-20,-23,-24,-27,-32];
function setGoal(value){
 if(value!==1)state.target=value;
 change('showTarget',value!==1);
 send({guide:state.showTarget,goal:state.target})
}
for(const sides of Object.values(skinTones))for(const [side,t] of Object.entries(sides)){
 t.line=mixRGB(t.bg,t.sub,.2);
 t.desk=side==='light'?mixRGB(t.bg,t.sub,.16):mixRGB(t.bg,'#000000',.5) // around the panels
}
// `tint` is the colour set the skin wears in place of its own, 0 for none.
let tint=0;const worn=new Map();
const skinTone=()=>{
 const id=editionInk===12&&scene===20?20:editionInk,side=state.light?'light':'dark',own=(skinTones[id]||skinTones[17])[side],set=skinTints[tint]?.[side];
 if(!set)return own;
 const key=[id,side,tint].join();if(!worn.has(key))worn.set(key,{...own,...set});
 return worn.get(key)
};
// The big picture keeps its light and shade and takes the hues of the chosen set, a little apart from corner to corner.
// Picture 21 is drawn in the colours of the skin already. 8 and 15 are a flower with a hub: rays like that never come in red (shapes.js).
const dyed=()=>tint&&scene!==21,dyes=()=>{const t=skinTone(),a=(scene===8||scene===15)&&shapes.warm(t.a)?shapes.cool(t):t.a,[L,C,h]=lch(a);return C<.03?[a,a,a]:[hexLCH(L,C,h-.45),a,hexLCH(L,C,h+.45)]};
function dye(c,w,h){
 if(!dyed())return;
 const g=c.createLinearGradient(0,0,w,h),q=dyes();q.forEach((v,i)=>g.addColorStop(i/2,v));
 c.save();c.globalCompositeOperation=lch(q[1])[1]<.03?'saturation':'hue';c.fillStyle=g;c.fillRect(0,0,w,h);c.restore()
}
// Skins that borrow another skin's drawing, and the analyzer layouts, still use their own inks.
function tonePal(id){
 const t=skinTone(),main=id==='flow'&&editionInk===13?t.b:t.a;
 return {main,mid:skin===4?t.b:mixRGB(main,t.bg,.3),deep:mixRGB(main,t.bg,.62),line:mixRGB(main,t.ink,.7)}
}
const pal=tonePal;
function windowStart(n,seconds){
 let i=n,cut=frames[n].t-seconds;while(i>0&&frames[i-1].t>cut)i--;return i
}
function resetBuffer(){
 editions.reset();strips.clear();
 stopPreview();originalArt.hideStage();
 resetSpectrum();resetTracking();frames.length=energy.length=historyRows.length=waves.length=0;tick=-1;manualAt=-Infinity;lastDraw=''
}
function fieldData(n){
 const f=frames[n].field;
 return f.tag===fieldTag()?f:{tag:'',max:0,db:-160,xyMax:0}
}
const fieldTag=()=>[state.band,state.scope,fieldView()===8?6:state.detector+(fieldView()===7?3:0)].join('/');
function ingest(text,ratios=null,parts=null){
 let b;
 if(Uint8Array.fromBase64)b=Uint8Array.fromBase64(text);
 else {
  const bytes=atob(text);b=new Uint8Array(bytes.length);
  for(let i=0;i<b.length;i++)b[i]=bytes.charCodeAt(i)
 }
 let raw=new Float32Array(b.buffer,b.byteOffset,b.byteLength/4);
 const time=raw[0],length=raw[raw.length-1],start=raw.length-length;
 let oscillogram=null,vu=null;
 if(length>=7&&start>=758&&raw[start]===15101&&length===7+2*raw[start+3]){
  if(raw[start+1]&1)oscillogram={rate:raw[start+2],samples:raw.subarray(start+6,raw.length-1)};
  if(raw[start+1]&2)vu=raw.subarray(start+4,start+6);
  raw=raw.subarray(0,start)
 }
 if(tick>=0&&time<frames[tick].t)resetBuffer();
 const [t,low,mid,high,hit,spark,snap,quiet,rise,slam,heat,age,event]=raw.subarray(8,21);
 const stats=Array.from(raw.subarray(21,31),v=>v===-999?-Infinity:v);
 const count=raw[751],base=758+count*(1+raw[756]);
 const amp=raw.subarray(base,base+raw[5]),profile=raw.subarray(base+raw[5]);
 const field={tag:[raw[2],raw[3],raw[4]].join('/'),db:raw[6],pan:raw[7],corr:stats[4]<-1?NaN:stats[4],
  max:0,xyMax:0,profiles:[],xy:[]};
 if(raw[3]===0&&raw[4]===6){
  // Dedicated peak direction. A queued packet from RMS, FFT or XY cannot
  // enter this display. Instantaneous and between-frame peaks are separate.
  if(profile.length===362){
   field.profiles[0]=profile.subarray(0,181);
   field.interval=profile.subarray(181);
   for(let i=0;i<181;i++)field.max=Math.max(field.max,profile[i])
  }
 }else if(raw[3]===0){
  const paired=profile.length===362,detector=raw[4]%3;
  const samples=paired?profile.subarray(181):profile;
  field.profiles[detector]=paired?angularMean(samples):samples;
  if(paired)field.peaks=profile.subarray(0,181);
  const radii=field.peaks||samples;
  for(let i=0;i<radii.length;i++)field.max=Math.max(field.max,radii[i]);
 }else{
  field.xy=profile;
  for(let i=0;i<profile.length;i+=2){
   const x=profile[i],y=profile[i+1];
   field.max=Math.max(field.max,Math.hypot(x,y));field.xyMax=Math.max(field.xyMax,Math.abs(y-x),Math.abs(x+y))
  }
 }
 const extra=Array.from(amp.subarray(0,11),v=>v===-999?-Infinity:v);
 const frame={t:time,extra,stats,oscillogram,vu,ratios,bands:parts?.length?parts.map(v=>v??-Infinity):null,s:raw.subarray(31,751),field,lo:raw[752],hi:raw[753],fft:raw[754],rate:raw[755],channel:raw[757],
  detail:count?raw.subarray(758,758+count):null,other:raw[756]?raw.subarray(758+count,base):null};
 const same=tick>=0&&frames[tick].t===time;
 if(!same){lastFrameAt=performance.now();if(!quiet&&previewing)stopPreview()}
 const motion={t,low,mid,high,hit,spark,snap,quiet,rise,slam,heat,age,event,lift:fit(raw[1])};
 // The short envelope follows the current peak. The slower reference
 // follows this mix, so a quiet verse can still have articulate attacks.
 // Duplicate UI packets do not advance either integrator.
 const prev=energy[tick],dt=time-(frames[tick]?.t??time);
 const level=Math.max(-96,Math.min(0,Math.max(stats[6],stats[7])));
 const fresh=!prev||dt<0||dt>.3||prev.quiet||quiet;
 motion.body=fresh?level:level+(prev.body-level)*Math.exp(-dt/1.65);
 const change=fit((level-motion.body-1.5)/11);
 const transient=Math.max(change,hit*.9,snap*.55,spark*.35);
 motion.accent=quiet?0:fresh?transient:same?prev.accent:Math.max(transient,prev.accent*Math.exp(-dt/.145));
 motion.contrast=quiet?0:Math.tanh((level-motion.body)/9);
 motion.width=quiet||!Number.isFinite(field.corr)?0:Math.sqrt(fit(.5*(1-field.corr)));
 // A settings reply may carry the current timestamp. Replace atomically
 // so a late reply cannot leave tick pointing one past the two histories.
 stabilize(frame,motion);
 if(psychScene(scene)||scene===9)followMusic(motion,prev,dt);
 if(same){frames[tick]=frame;energy[tick]=motion}
 else {frames.push(frame);energy.push(motion)}
 while(frames.length>1&&(frames[0].t<time-2.1||frames.length>150)){frames.shift();energy.shift()}
 tick=frames.length-1;
 if(!same){
  for(let i=11;i+4<amp.length;i+=5){
   const a=amp[i+1],b=amp[i+2],c=amp[i+3],d=amp[i+4];
   waves.push([amp[i],Math.max(-a,b,-c,d),a,b,c,d])
  }
  if(!historyRows.length||time-historyRows.at(-1).t>=1/32){
   const row=new Float32Array(144);
   const values=frame.s;
   for(let i=0,j=0;i<144;i++,j+=5)row[i]=Math.max(values[j],values[j+1],values[j+2],values[j+3],values[j+4])*.1;
   historyRows.push({t:time,s:row,l:stats[2],short:stats[1],integrated:stats[0]})
  }
  while(waves.length&&waves[0][0]<time-12)waves.shift();
  while(historyRows.length&&historyRows[0].t<time-12)historyRows.shift()
 }
 // Keep analysis time tied to PCM. Draw only the freshest frame on each
 // compositor tick, counting intervening samples for time averages and holds.
 if((state.mode||state.hold)&&!solo&&(!document.body.dataset.detail||detailed()))updateSpectrum(frame);
 if(themeDirty||same||quiet!==energy[tick-1]?.quiet){
  idleSince=time;
  if(themeDirty||pendingPaint)queuePaint(true);else paint()
 }
 else if(!quiet||motion.lift>0||energy[tick-1]?.lift>0||field.db>=state.gate||stats[5]>-115){
  idleSince=time;queuePaint(true)
 }else{
  // History scrolls to its end. Once empty, only the slowly changing
  // readouts need refreshing. Active samples always bypass this limit.
  const idle=time-idleSince;
  if(idle<.35||time-lastIdleDraw>=(idle<Math.max(4,state.span)?1/24:.25)){
   lastIdleDraw=time;queuePaint(true)
  }
 }
}
let idleSince=0,lastIdleDraw=-1;
function chosenDrop(){

 if(tick>=0&&frames[tick].t-manualAt<4)return manualColor;
 const source=irisChapters[fixedChapter[scene]]??scene;
 return ((source>=11?source-11:source)+3*Math.max(0,(energy[tick]?.event||1)-1))%8
}
function accentFor(n){
 const a=energy[n],factor=[0,.52,1][state.fx],u=frames[n].t-manualAt;
 if(!factor||a.quiet)return {rise:0,slam:0,heat:0,age:90};
 if(u>=0&&u<4)return {rise:0,slam:factor*Math.exp(-u*4.7),heat:factor*fit((4-u)*1.6),age:u*60};
 return {rise:a.rise*factor,slam:a.slam*factor,heat:a.heat*factor,age:a.age}
}
// A steady note keeps its pose. Only accents depend on drop detection.
// Both the full-size canvas and Studio use a copy, never the meter history.
// Transients can light the scene immediately, but should not turn the
// whole camera by several degrees and then yank it back on the next block.
// Integrate a continuous phase from PCM time. Never advance it on a UI repaint.
const travelKeys=['low','mid','high','width','contrast','accent','hit','spark','snap','rise','slam','heat'];
function followMusic(a,prev,dt){
 const last=prev?.flow;
 if(!last||dt<0||dt>.28){
  a.flow={clock:a.t,speed:1,period:1/(economy?30:60)};
  for(const k of travelKeys)a.flow[k]=a[k]||0;
  return
 }
 if(dt===0||a.quiet){a.flow=last;return}
 const step=Math.min(.055,dt);
 const period=last.period+.13*(step-last.period);
 const speed=last.speed+(Math.min(2.7,Math.max(0,(a.t-prev.t)/dt))-last.speed)*(1-Math.exp(-step/.12));
 // Suppress the 2/3-block capture cadence without buffering audio.
 const delta=step<period*1.8?.72*period+.28*step:step;
 const flow=a.flow={period,speed,clock:last.clock+speed*delta};
 for(const k of travelKeys){
  const target=a[k]||0;
  const tau=k==='width'?.16:k==='heat'||k==='slam'?.056:k==='spark'||k==='high'?.065:.11;
  flow[k]=last[k]+(target-last[k])*(1-Math.exp(-step/tau))
 }
}
function artMotion(n){
 const raw=energy[n],cue=accentFor(n),elapsed=frames[n].t-manualAt;
 const travel=(psychScene(scene)||scene===9)&&raw.flow;
 const a=travel&&!raw.quiet?{...raw,...travel,t:travel.clock}:raw;
 const manual=!a.quiet&&elapsed>=0&&elapsed<4;
 const lift=manual?Math.max(a.lift,fit(elapsed/.36)*fit((4-elapsed)/.62)):a.lift;
 const strength=[0,.52,1][state.fx],sustain=fit((lift-.32)/.68);
 const peak=cue.heat;
 const q={...a,...cue,lift,burst:peak};
 if(travel&&!manual&&!a.quiet){
  q.rise=travel.rise*strength;q.slam=travel.slam*strength;
  q.heat=travel.heat*strength
 }
 // Bands determine texture; the absolute level governs the extent of motion.
 // Keep attacks quick, including before the first full LUFS window.
 const scale=.22+.78*lift;
 for(const band of ['low','mid','high'])q[band]*=scale;
 q.hit=Math.max(a.hit*(.55+.45*lift),q.slam);
 q.spark=fit(a.spark*(.55+.45*lift+.35*peak)+.33*cue.slam);
 q.snap=Math.max(a.snap*(.55+.45*lift),.76*cue.slam);
 if(!a.quiet){
  const bed=strength*sustain;
  q.heat=Math.max(bed,q.heat*(.38+.62*lift));
  if(scene===9&&!manual)q.age=a.t*35;
 }
 // Modulate existing instruments without changing the meter values,
 // absolute LUFS envelope, chapter position or manual preview clock.
 q.punch=0;q.spread=0;q.sheen=0;
 if(!a.quiet&&modulation>0){
  const contrast=a.contrast||0,k=modulation;
  q.punch=k*((a.accent||0)*.70+.24*a.hit+.26*contrast);
  q.spread=k*(a.width||0);
  q.sheen=k*(.58*raw.spark+.30*raw.high+.12*raw.snap);
  q.low=fit(q.low*(1+.24*contrast*k)+.22*q.punch);
  q.mid=fit(q.mid+.17*q.spread+.13*k*contrast);
  q.high=fit(q.high+.22*q.sheen);
  q.hit=fit(q.hit+.30*q.punch);
  q.spark=fit(q.spark+.30*q.sheen);
  q.snap=fit(q.snap+.28*k*a.snap+.10*q.punch)
 }
 return q
}
function manualDrop(){
 if(previewing){stopPreview();return}
 if(dropScenes.includes(scene)&&(tick<0||energy[tick].quiet||performance.now()-lastFrameAt>350)){
  hide();startPreview();return
 }
 if(tick<0||energy[tick].quiet)return;
 manualColor=frames[tick].t-manualAt<4?(manualColor+1)%8:chosenDrop();
 manualAt=frames[tick].t;
 if(!state.fx){state.fx=2;save()}
 hide();lastDraw='';paint()
}
let lastDraw='',lastCue='';
function artwork(){
 const el=$('artCanvas'),w=el.plotW,h=el.plotH;
 if(!w||!h)return;
 if(previewing)return;
 const a=artMotion(tick);
 const key=[skin,scene,state.light,tint,w,h,scene===17?performance.now():a.quiet&&!a.lift?'still':frames[tick].t,chosenDrop(),state.fx,manualAt].join('/');
 if(key===lastDraw)return;
 lastDraw=key;
 const color=dropLooks[chosenDrop()],phase=a.burst>.05?'Drop':a.rise>.06?'Build':['Off','Soft','Show'][state.fx];
 const cueKey=phase+color.name;
 if(cueKey!==lastCue){
  lastCue=cueKey;
  const button=$('dropBtn');button.dataset.phase=phase.toLowerCase();
  button.innerHTML='<i></i><span>'+phase+'</span> ⌄';
  button.firstChild.style.background='linear-gradient(120deg,'+color.colors.slice(0,3).join(',')+')';
  button.title=color.ko+' · Drop color and intensity · Responds to Momentary −30 ~ −1 LUFS'
 }
 drawScene(el,a,tick,null,w,h)
}
// Rebuild the backing store for the displayed size and current screen.
// Bound large art textures independently of the meter and FFT resolution.
function artDensity(w,h){
 const native=devicePixelRatio||1;
 const density=browsing?1.25:economy?1.5:2;
 return Math.min(native,density,Math.sqrt((economy?1120000:2200000)/(w*h)),4096/Math.max(w,h))
}
function drawScene(el,a,n,preview=null,w=el.clientWidth,h=el.clientHeight){
 if(!w||!h)return;
 if(preview){a.hit=Math.max(a.hit,a.slam);a.spark=fit(a.spark*(1+.35*a.heat)+.33*a.slam);a.snap=Math.max(a.snap,.76*a.slam)}
 // Retro is already rasterized on its small integer grid. Avoid a second
 // Retina-sized backing store and let the compositor scale the pixels.
 const pixel=scene===9;
 const d=pixel?Math.min(1,960/w):artDensity(w,h),W=Math.round(w*d),H=Math.round(h*d);
 if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 const c=el.getContext('2d');
 c.setTransform(W/w,0,0,H/h,0,0);
 // A transparent canvas below the direct WebGL layer does not need
 // another full clear and compositor upload on every audio packet.
 if(!el.emptyUnderlay)c.clearRect(0,0,w,h);
 c.save();
 if((psychScene(scene)||scene===2)&&el.id==='artCanvas'&&originalArt.present(c,w,h,a,n,preview)){
  el.emptyUnderlay=true;
  c.restore();return
 }
 el.emptyUnderlay=false;
 originalArt.hideStage();
 el.dataset.renderer='canvas';
 if(scene>=4)originalArt(c,w,h,a,n,scene,preview);
 else drawLiquid(c,w,h,a,n);
 dye(c,w,h);
 if(psychScene(scene))originalArt.trim(c,w,h);
 c.restore()
}
let fallen='';
function flow(){
 const wave=state.visual===1||editions.custom(),el=$('flowCanvas');
 // The history takes 32 spectra a second. Between two of them the picture stands.
 const now=wave?frames[tick].t:historyRows.at(-1)?.t,key=wave?'':[now,state.span,state.visual,el.plotW,el.plotH,devicePixelRatio,!!browsing,lookID(),state.light,bar].join();
 if(key&&key===fallen)return;
 fallen=key;
 const {c,w,h}=surface('flowCanvas');
 if(w>=24&&h>=24&&now!=null)cells.draw(wave?'flow':'gram',c,0,0,w,h,{bare:true,mini:small(w,h)})
}
function paint(){
 lastPaintAt=performance.now();
 if(tick<0)return;
 pen.frame++;
 themeDirty=false;
 if(editions.visible())return editions.paint();
 measurePlots();
 if(!solo){
  const detail=document.body.dataset.detail;
  if(!detail||detail==='freq')spectrum(tick);
  if(!detail||detail==='space')field(tick);
  if(!detail||detail==='vol')levels(tick);
  if(!detail||detail==='loud')loud(tick);
  if(!immersed&&(!detail||detail==='flow'))flow()
 }
 if(!document.body.dataset.detail)artwork()
}
// Repeated gallery selections can outpace the GPU on Retina displays.
// Keep the latest measured crest per point while browsing. Restore native
// pixel density once on settling, including paused and silent displays.
// Only repaint the landscape rectangle between audio frames, never synthesize
// a meter frame or keep WebKit busy for hidden surfaces and other scenes.
let flightTimer=0;
function updateFlight(){
 clearInterval(flightTimer);flightTimer=0;
 if(scene===17&&!document.hidden)flightTimer=setInterval(()=>{
  if(tick<0||previewing||document.body.dataset.detail||document.hidden||performance.now()-lastPaintAt<44)return;
  editions.animateLandscape()
 },economy?64:50)
}
document.addEventListener('visibilitychange',updateFlight);
let lastGalleryChange=-Infinity,browsing=0;
let setup=[];
function configure(values){
 if(!alone&&String(values)!==String(setup))audition.stop(); // the same values come once more with a choice of the other page
 if([0,1,7].some(i=>values[i]!==setup?.[i]))dropPlates(); // stills of a skin that is no longer shown
 setup=values;
 let [k,v,l,strip,power,depth=100,order='',dye=0,guide,goal,brightness=-1,shape=0]=values;
 if(l===2&&!strip)order=''; // the immersive view is the visual alone
 if(typeof guide==='boolean'){
  state.showTarget=guide;
  if(guide&&Number.isFinite(goal))state.target=goal
 }
 const now=performance.now();
 if(now-lastGalleryChange<320){
  clearTimeout(browsing);
  browsing=setTimeout(()=>{browsing=0;lastDraw='';queuePaint()},320)
 }
 lastGalleryChange=now;
 stopPreview();
 if(!window.nativeInspector||strip!==bar)controls.close();
 if((!psychScene(v)&&v!==2)||l>=4||order||strip&&shape)originalArt.hideStage();
 modulation=Math.max(0,Math.min(1.5,depth/100));editionInk=k;tint=skinTints[dye]?dye:0;
 irisStyle=psychSkin(k);bar=strip;economy=power;editions.configure(k,l,order,shape);analyzer=!bar&&(l===3||editions.active());skin=analyzer?4:(skinIDs[k]??5);scene=v>=11&&v<=14?15:scenes[v]?v:7;immersed=!bar&&l===2;
 if(oldGraph){const id=lookID();state.shapes={...state.shapes,[id]:{freq:oldGraph,...state.shapes[id]}};oldGraph=0;save()}

 state.light=brightness<0?[2,4,5,6,7,14].includes(k):brightness===1;
 if(bar||analyzer)solo=false;
 const body=document.body;
 body.classList.toggle('analyzer',analyzer);
 body.dataset.iris=irisStyle?"yes":"no";body.dataset.print=String(k);
 body.dataset.classic=dropScenes.includes(scene)?'yes':'no';
 $('cueBtn').textContent=scene===6?'Dragon D':dropScenes.includes(scene)?'Drop D':'D';
 $('cueBtn').title=dropScenes.includes(scene)?'Trigger drop · Visual preview only when silent':'Trigger drop · D';
 body.dataset.psych=skin>=8?'yes':'no';body.dataset.skin=k===17?'basic':skinCodes[skin];
 body.dataset.scene=String(scene);
 // Skins 2-10 carry both grounds in CSS. The others, and the analyzer layouts, take theirs from the table.
 const t=skinTone(),own=analyzer||k>10;
 body.style.setProperty('--tone',t.a);
 body.style.setProperty('--second',t.b);body.style.setProperty('--warm',t.hot);
 for(const [name,v] of Object.entries({bg:t.bg,ink:t.ink,sub:t.sub,line:t.line,desk:t.desk,hint:mixRGB(t.sub,t.bg,.2),faint:mixRGB(t.sub,t.bg,.55),wash:rgba(t.ink,.06),menu:mixRGB(t.bg,t.ink,.05)}))
  own?body.style.setProperty('--'+name,v):body.style.removeProperty('--'+name);
 // The cells of the arrangements are drawn on the ground of the table, whatever CSS gives the skin's own frame.
 $('studio').style.setProperty('--bg',t.bg);
 // The lettering of the look, for the words and numbers that the page writes itself.
 for(const [face,[font,weight=450,,track=0,style='normal',cased]] of Object.entries(looks[lookID()].type))
  for(const [name,v] of Object.entries({f:font,w:weight,k:(track/12).toFixed(3)+'em',s:style||'normal',c:face==='title'&&cased!=='Aa'?'uppercase':'none',z:face==='title'&&cased!=='Aa'?.6:.7}))
   body.style.setProperty('--'+face+'-'+name,v);
 body.classList.toggle('light',state.light);body.classList.toggle('immersed',immersed);body.classList.toggle('solo',solo);
 const cls=bar?'strip':l===1?'studio':'focus';if($('unit').className!==cls)$('unit').className=cls;
 setText('curArt',sceneShort(scene));$('curArt').title=scenes[scene];setText('artLabel',scene===21?'Trace':'Visualizer');
 setGlyph($('expandArt'),solo?shrink:expan);
 if(bar||(!analyzer&&['loud','vol','flow'].includes(body.dataset.detail)))body.dataset.detail='';
 lastDraw='';hide();selectField(false);applyTheme(true);arranger.configure(order);updateFlight()
}
function waveTitle(){
 const view=editions.custom()?1:state.visual;
 const brief=bar&&innerWidth<1300;
 setText('visName',(brief?['3D','Wave','Gram']:names)[view]+' ⌄');
 $('visName').title=names[view]
}
function applyTheme(defer=false){
 editions.sync();
 lastDraw=fallen='';
 document.body.style.setProperty('--hot',pal('').main);
 for(let id of parts)$(id).style.setProperty('--accent',pal(id).main);
 // Only the CSS skin and light mode set these six inks. Cache them to
 // avoid synchronously laying out the previous skin on every preset click.
 const id=[skin,editionInk,analyzer,state.light,bar].join('/');
 if(!themeInks.has(id)){
  const cs=getComputedStyle(document.body);
  themeInks.set(id,['ink','sub','line','bg','faint','hint'].map(x=>cs.getPropertyValue('--'+x).trim()))
 }
 [ink,sub,grid,bg,fg,sec]=themeInks.get(id);
 if(skin===7){const t=skinTone();ink=t.ink;sub=t.sub;grid=t.line;bg=t.bg}
 waveTitle();setText('spanName',state.span+' s ⌄');
 for(const [group,key] of [['bands','band'],['modeSet','mode']]){
  for(const b of $(group).children)b.setAttribute('aria-pressed',Number(b.dataset.val)===state[key])
 }
 syncMeters();syncAnalyzer();controls.sync();
 // configure and ingest arrive together in one WK evaluation. Never render
 // the previous frame in between, even while switching many skins rapidly.
 if(defer){themeDirty=true;if(!document.hidden)queuePaint()}
 else paint()
}
function save(){
 let options={};for(const k of defaults)options[k]=state[k];
 editions.save(options);send({options})
}
function forgetTrails(){
 lastPolar=null;
 for(const f of frames){delete f.field.trace;delete f.field.envelope;delete f.field.body}
}
function change(k,v){
 if(k==='band'&&audition.band&&v!==audition.band)audition.stop();
 stopPreview();
 state[k]=v;
 if(k==='trail'||k==='peakTrail')forgetTrails();
 if(k==='fx')manualAt=-Infinity;
 if(['band','scope','detector','precise','fft','channel','linear','rate','window','sensitivity'].includes(k))selectField();
 save();hide();applyTheme(k==='band')
}
function hide(){$('settings').hidden=true}
function expand(){
 audition.stop();
 stopPreview();
 if(bar)return;
 solo=!solo;editions.sync();document.body.classList.toggle('solo',solo);setGlyph($('expandArt'),solo?shrink:expan);hide();lastDraw='';paint()
}
function escapeView(){
 if(arranger.escape())return;
 if(audition.stop())return;
 if(controls.visible){controls.close();return}
 if(previewing){stopPreview();return}
 if(!$('settings').hidden)hide();
 else if(document.body.dataset.detail)openMeter('');
 else if(solo)expand();
 else send({enlarge:''}) // the large window
}
function popup(el,id){
 if(window.nativeInspector)id=({target:'loud',span:'vis',drop:'art'})[id]||id;
 if(['field','spec','vis','levels','loud','art','scope','gram','history','vu','corr','dynamics','tone','bands'].includes(id))return controls.toggle(el,id);
 controls.close();
 const box=$('settings');box.replaceChildren();
 function title(label){let t=document.createElement('strong');t.textContent=label;box.appendChild(t)}
 function add(label,on,action,color){
  const b=document.createElement('button');b.setAttribute('aria-pressed',on);b.textContent=label;
  if(color){const d=document.createElement('i');d.style.background=color;b.prepend(d)}
  b.onclick=()=>{hide();action()};box.appendChild(b)
 }
 function list(k,values,labels){values.forEach((v,i)=>add(labels[i],state[k]===v,()=>change(k,k==='band'&&state.band===v?0:v)))}
 if(id==='drop'){
  title('Loudness response · M −30 ~ −1 LUFS');
  title('Drop sensitivity');list('sensitivity',[0,1,2],['Major drops only','Basic','Sensitive · Include accents']);
  title('Drop effect');list('fx',[2,1,0],['Show · Intense','Soft · Gentle','Off']);
  add('Trigger drop   D',false,manualDrop)
 }else if(id==='levels'){
  title('Levels');list('level',[0,1,2],['Peak + RMS','RMS','Peak']);
  title('RMS window');list('rmsTime',[100,300,600],['100 ms','300 ms','600 ms'])
 }else if(id==='target'||id==='loud'){
  title('Loudness');list('primary',[0,1,2],numbers);
  title('Target line');add('Off',!state.showTarget,()=>setGoal(1));
  goalOptions.forEach(v=>add(v+' LUFS',state.showTarget&&state.target===v,()=>setGoal(v)))
 }else{
  title('Time view');list('visual',[0,1,2],names);list('span',[2,4,6,12],['2 s','4 s','6 s','12 s'])
 }
 box.hidden=false;box.scrollTop=0;
 const r=el.getBoundingClientRect();
 box.style.left=Math.max(4,Math.min(innerWidth-box.offsetWidth-5,r.left))+'px';
 box.style.top=Math.max(4,Math.min(innerHeight-box.offsetHeight-4,r.bottom+5))+'px'
}
// Undo only the original automatic Rays default. Never rewrite a later explicit choice.
function migratePolar(profile,saved){
 if(!saved.polarRevision&&profile.scope===0&&profile.rays&&!profile.depth)
  Object.assign(profile,{rays:false,styled:false,detector:1,display:1});
 // Return old default/FFT boards to the time-domain polar pair once.
 // Subsequent mode/scale choices, including FFT, remain user-controlled.
 if((saved.polarRevision||0)<3&&profile.scope===0&&!profile.depth&&!profile.styled&&!profile.rays){
  profile.fftField=false;
  if(profile.display===1)profile.display=2
 }
 profile.polarRevision=3
}
// The buttons on the meters wait for the pointer (AfterglowView.pointer). It comes with its place while the window
// is not in front: there WebKit itself hears nothing of the mouse, and the spectrum would not know what to read.
const hands=(inside,x,y)=>{
 document.body.classList.toggle('away',!inside);
 if(inside&&x==null)return;
 const over=inside&&document.elementFromPoint(x,y);
 for(const el of [$('studioPanel'),$('sCanvas')])el.dispatchEvent(new PointerEvent(el===over?'pointermove':'pointerleave',{clientX:x,clientY:y}))
};
// The window and the pinned bar are two pages. This takes over what the other one saved, and configure follows it.
// Up to 1.69 one graph of the spectrum, bars to stripes, served all skins. The skin that is on takes it over once.
const oldGraphs=[,'bars','line','area','layers','cells'];
let oldGraph;
function adopt(options){
 try {
  const saved=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(options),c=>c.charCodeAt(0))));
  for(const key of defaults)if(typeof saved[key]===typeof state[key]&&saved[key]!==null)state[key]=saved[key];
  migratePolar(state,saved);
  oldGraph=saved.ownSpectrum&&oldGraphs[saved.style];
  if(!saved.avgMS&&state.mode===1)state.avgMS=400;
  if(!saved.peakMS&&(state.hold||state.mode===2))state.peakMS=2000;
  editions.load(saved)
 }catch{}
 state.drop=Array.from({length:dropSlots},(_,i)=>dropLooks[state.drop?.[i]]?state.drop[i]:-1);
 forgetTrails()
}
function startBoard(options){
 if(options)adopt(options);
 editions.install();setupSpectrum();controls.install();setupMeters();setupAnalyzer();selectField();
 // Resolve GL programs before accepting live frames. At most one cached
 // graphic is constructed per idle slot. No permanent background timer.
 document.fonts.load("14px Circuit").then(dropPlates,()=>{});
 originalArt.prepareIris();drawLiquid.prepare();
 const jobs=[()=>originalArt.prepare(7),()=>originalArt.prepare(10)];
 const later=fn=>window.requestIdleCallback?window.requestIdleCallback(fn,{timeout:160}):setTimeout(fn,34);
 function warm(){
  if(jobs[0]())jobs.shift();
  if(jobs.length)later(warm)
 }
 later(warm);
 $('prevArt').textContent='‹';$('nextArt').textContent='›';
 const spans=[2,4,6,12];
 for(const [id,dir] of [['dUp',1],['dDown',-1]])$(id).onclick=()=>change('span',spans[cmp(spans.indexOf(state.span)+dir,0,3)]);
 $('dStart').onclick=expand;$('dSelect').onclick=()=>popup($('dSelect'),'art');
 $('dDrop').onclick=manualDrop;$('dCue').onclick=()=>popup($('dCue'),'drop');
 $('curArt').onclick=()=>popup($('curArt'),'art');$('dropBtn').onclick=()=>popup($('dropBtn'),'drop');
 $('cueBtn').onclick=manualDrop;
 $('previewTag').onclick=stopPreview;
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
 $('artCanvas').ondblclick=$('expandArt').onclick=expand;
 for(let el of document.querySelectorAll('[data-menu]')){
  el.insertAdjacentHTML('beforeend',icon('<path d="m6 9 6 6 6-6"/>'));el.onclick=()=>popup(el,el.dataset.menu)
 }
 $('bands').onclick=e=>{if(e.target.dataset.val!=null){let i=+e.target.dataset.val;change('band',state.band===i?0:i)}};
 $('modeSet').onclick=e=>{
  if(e.target.dataset.val==null)return;
  const i=+e.target.dataset.val;
  if(!i)goLive();
  else if(i===2){if(state.mode===2)state.mode=0;change('hold',!state.hold)}
  else change('mode',state.mode===i?0:i)
 };

 document.addEventListener('pointerdown',e=>{if(!$('settings').contains(e.target))hide()});
 // A resize must repaint even when audio has gone silent. A final pass
 // resynchronizes cached geometry after AppKit settles or the monitor changes.
 const redraw=()=>{lastDraw='';editions.invalidateArt();paint()};
 let finishResize=0;
 window.addEventListener('resize',()=>{
  document.body.classList.add('sizing');hide();waveTitle();redraw();clearTimeout(finishResize);
  finishResize=setTimeout(()=>{document.body.classList.remove('sizing');redraw()},110)
 });
 // The illustrated panel may finish its flex layout after the window
 // event. A silent, paused feed will not provide another frame to fix it.
 const face=$('studioPanel');
 new ResizeObserver(()=>{
  if(editions.visible() && tick>=0 && face.clientWidth)editions.paint(true)
 }).observe(face);
 function watchDensity(){
  matchMedia('(resolution: '+devicePixelRatio+'dppx)').addEventListener('change',()=>{
   redraw();watchDensity()
  },{once:true})
 }
 watchDensity()
}
