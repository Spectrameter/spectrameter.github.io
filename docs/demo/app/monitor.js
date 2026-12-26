'use strict';
// Listening is intentionally volatile. Loading a preset or opening an inspector
// never routes sound. A band or filter is a separate, explicit action.
const audition=(()=>{
 const types=['off','below','above','between','notch'];
 const bands=['Full','Sub','Low','Mid','High'];
 const views=[0,4,7,2,1,5,6,8];
 let filter=0,frequency=1000,res=0,slope=12,rate=1,depth=0,env=0,soloBand=0,axis=null,dragID=null,suppress=false,dragY=0,dragRes=0;
 let targetInfo={names:[],index:0,broad:false,tau:3},reading=null,genres;
 let lastSend=0,deferred=0,drawing=0,refreshTimer=0;
 const bars=new Map();
 // Trigger on mouse-down. Keyboard, accessibility and programmatic clicks
 // still take the click path. A completed mouse press applies exactly once.
 function instant(button,run){
  let pressed=false;
  button.addEventListener('pointerdown',e=>{
   pressed=e.button===0&&e.pointerType==='mouse'&&e.isTrusted&&!e.ctrlKey;
   if(pressed){e.preventDefault();run()}
  });
  button.addEventListener('pointercancel',()=>{pressed=false});
  button.onclick=e=>{
   const handled=pressed&&e.isTrusted&&e.detail>0;
   pressed=false;
   if(!handled)run()
  }
 }
 function chooseSlope(v){
  if(slope===v)return;
  slope=v;apply();controls.sync();redraw()
 }
 const focus=()=>filter||soloBand;
 function sync(){
  for(const [id,node] of bars){
   const field=id.endsWith('field'),b=node.querySelector('.monitorSwitch');
   if(field){
    for(const item of node.querySelectorAll('[data-shape]'))item.setAttribute('aria-pressed',+item.dataset.shape===fieldView());
    const item=node.querySelector('.halfRing'),way=String(+state.half);item.hidden=!cells.round();
    if(item.dataset.way!==way){item.dataset.way=way;item.title=state.half?'Show all 360°':'Show as a half circle';item.setAttribute('aria-label',item.title);item.innerHTML='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="'+(state.half?'M2 14a8 8 0 0 1 16 0z':'M2 10a8 8 0 0 1 16 0a8 8 0 0 1 -16 0z')+'"/></svg>'}
   }
   const active=!!(field?soloBand:filter);
   b.setAttribute('aria-pressed',active);
   if(!field){
    b.textContent=active?'×':'EQ';
    for(const item of node.querySelectorAll('.slopeChoice')){
     const value=+item.dataset.slope;
     if(value)item.setAttribute('aria-pressed',value===slope);
     else {item.textContent=slope;item.title=slope+' dB/oct → '+(36-slope)+' dB/oct'}
    }
    const modes=node.querySelector('.eqModes');
    for(const mode of modes.querySelectorAll('[data-filter]'))mode.setAttribute('aria-pressed',+mode.dataset.filter===filter);
   }
   b.title=field?(active?'Original':'Audition band'):(active?'Full mix · Close EQ':'EQ · Filter controls');
   b.setAttribute('aria-label',b.title)
  }
 }
 function clear(error=false){
  clearTimeout(deferred);deferred=0;dragID=null;
  const changed=!!focus();
  filter=soloBand=0;
  layer.hidden=true;lastCurve='';
  if(changed||error){sync();controls.sync();queuePaint()}
  if(error){
   const hint=$('listenHint');hint.hidden=false;
   clearTimeout(refreshTimer);refreshTimer=setTimeout(()=>hint.hidden=true,3600)
  }
 }
 function stop(){
  if(focus()){const band=soloBand;clear();send({listen:'off'});if(band&&band===state.band)change('band',0);return true}
  return false
 }
 function listen(i){
  if(i===soloBand)i=0;
  if(!i){stop();if(state.band)change('band',0);return}
  clear();soloBand=i;
  send({listen:'band',index:i-1});
  change('band',i)
 }
 function release(){
  if(deferred)apply();
  dragID=null
 }
 function apply(){
  clearTimeout(deferred);deferred=0;
  if(!filter)return;
  lastSend=performance.now();
  send({listen:types[filter],cutoff:frequency,res,slope,rate,depth,env})
 }
 function select(i){
  if(!i||i===filter){stop();return}
  // Reuse the running audio route when changing from imager solo.
  const fromBand=soloBand;
  soloBand=0;filter=i;dragID=null;
  apply();
  if(fromBand)change('band',0);
  if($('spTip'))$('spTip').hidden=true;
  redraw();controls.sync();queuePaint()
 }
 // A bar and the large window of its meter have one filter (BoardTools.swift). The other page turned it: only show it.
 function follow(o){
  const was=[filter,soloBand,slope].join(),i=types.indexOf(o.listen);
  clearTimeout(deferred);deferred=0;dragID=null;
  filter=Math.max(0,i);soloBand=o.listen==='band'?o.index+1:0;
  if(filter){frequency=o.cutoff;({res,slope,rate,depth,env}=o)}else{layer.hidden=true;lastCurve=''}
  if(was!==[filter,soloBand,slope].join()){sync();controls.sync();queuePaint()}
  if(!drawing)drawing=requestAnimationFrame(()=>{drawing=0;redraw()})
 }
 function add(kind,gear,studio,button,toggle){
  if(kind!=='spec'&&kind!=='field')return;
  const wrap=document.createElement('div');
  wrap.className='listenTools';wrap.id='tools-'+gear.id;
  if(kind==='field'){
   for(const [step,icon,name] of [[-1,'‹','Previous mode'],[1,'›','Next mode']]){
    const b=button(icon,()=>{setFieldView(views[(views.indexOf(fieldView())+step+views.length)%views.length]);controls.sync()},name);
    b.setAttribute('aria-label',name);wrap.append(b)
   }
   const turn=button('',()=>change('half',!state.half));turn.className='halfRing';wrap.append(turn);
   if(studio)for(const [mode,name] of [[8,'Peak']]){
    const quick=button(name,()=>{setFieldView(fieldView()===mode?0:mode);controls.sync();sync()},'Polar Peak');
    quick.dataset.shape=mode;quick.setAttribute('aria-label',quick.title);wrap.append(quick)
   }
  }
  if(kind==='spec'){
   const modes=document.createElement('div');modes.className='eqModes';
   for(const [i,name,title,d] of [
    [1,'LP','Low Pass','M1 3h7q2 0 3 3l3 6'],
    [2,'HP','High Pass','M1 12l3-6q1-3 3-3h7'],
    [3,'BP','Band Pass','M1 12l4-8q2.5-4 5 0l4 8'],
    [4,'Notch','Notch','M1 3h2q2 0 3 7t3 0q1-7 3-7h2']]){
    const choice=button('',()=>select(i),title);
    choice.innerHTML='<svg width="15" height="14" viewBox="0 0 15 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg><span>'+name+'</span>';
    instant(choice,()=>select(i));choice.dataset.filter=i;choice.setAttribute('aria-label',title);modes.append(choice)
   }
   const slopes=document.createElement('div');slopes.className='slopes';
   for(const db of [12,24,0]){
    const update=()=>chooseSlope(db||36-slope);
    const item=button(db||slope,update,db?db+' dB/oct':'12 / 24 dB/oct');
    item.dataset.slope=db;item.className='slopeChoice';
    item.setAttribute('aria-label',item.title);instant(item,update);slopes.append(item)
   }
   wrap.append(modes,slopes)
  }
  const b=button('',()=>{
   if(kind==='field'){if(soloBand)stop();else toggle(b,kind,14)}
   else if(filter)stop();else toggle(b,kind,15)
  });
  b.className='monitorSwitch';
  if(kind==='field')b.innerHTML='<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="10" width="4" height="7" rx="1.4"/><rect x="14" y="10" width="4" height="7" rx="1.4"/></svg>';
  wrap.append(b);gear.after(wrap);bars.set(gear.id,wrap);
  if(studio)wrap.hidden=true;sync()
 }
 function place(){
  for(const [id,el] of bars){
   if(!id.startsWith('studio'))continue;
   const gear=$(id);el.hidden=gear.hidden;el.style.left=gear.style.left;el.style.top=gear.style.top;
   if(gear.hidden&&((id.endsWith('field')&&soloBand)||(id.endsWith('spec')&&filter))){if(alone){axis=null;layer.hidden=true}else stop()}
  }
 }
 function setup(tone,band,eq,option,button,relevant){
  const tip=document.createElement('output');tip.id='listenHint';tip.hidden=true;tip.textContent='Monitoring unavailable · Check audio input and output';document.body.append(tip);
  const note=(page,value)=>{const p=document.createElement('p');p.textContent=value;page.append(p)};
  option(band,'Listen',bands.map((name,i)=>[i,i?name:'Original']),()=>soloBand,listen);
  note(band,'Sub < 60 Hz · Low 60–250 Hz · Mid 250 Hz–4 kHz · High > 4 kHz');
  note(band,'Press the same band again to restore the mix. Every meter and visual follows the filtered sound; only Tonal Balance reads the original.');
  option(eq,'Listen',[[0,'Original'],[1,'Low Pass'],[2,'High Pass'],[3,'Band Pass'],[4,'Notch']],()=>filter,select);
  option(eq,'Hz',[40,80,120,250,500,1000,2000,4000,8000,16000].map(f=>[f,f<1000?f:f/1000+'k']),()=>frequency,v=>{frequency=v;apply();redraw()});
  const adjust=fn=>v=>{fn(v);apply();redraw()};
  option(eq,'Res',[0,.15,.3,.5,.75,1].map(v=>[v,Math.round(v*100)+'%']),()=>res,adjust(v=>res=v));
  option(eq,'Slope',[[12,'12 dB'],[24,'24 dB']],()=>slope,chooseSlope);
  const mod=[[0,'Off'],[.25,'¼ oct'],[.5,'½ oct'],[1,'1 oct'],[2,'2 oct']];
  option(eq,'LFO',mod,()=>depth,adjust(v=>depth=v));
  relevant(option(eq,'Rate',[.125,.25,.5,1,2,4,8].map(v=>[v,v+' Hz']),()=>rate,adjust(v=>rate=v)),()=>depth>0);
  option(eq,'Env',[[-2,'−2'],[-1,'−1'],[-.5,'−½'],...mod],()=>env,adjust(v=>env=v));
  note(eq,'Drag left/right for cutoff, up/down for resonance. Click the active filter, × or Esc to bypass. Every meter and visual follows the filtered sound; only Tonal Balance reads the original.');
  genres=option(tone,'Genre',[],()=>targetInfo.index,i=>send({toneChoice:'genre',value:i}));
  relevant(genres,()=>targetInfo.names.length>0);
  option(tone,'View',[[0,'Curve'],[1,'4 Bands']],()=>+targetInfo.broad,i=>send({toneChoice:'broad',value:i}));
  option(tone,'Average time',[[1,'1 s'],[3,'3 s'],[10,'10 s']],()=>targetInfo.tau,i=>send({toneChoice:'tau',value:i}));
  tone.append(button('Separate window',()=>{controls.close();send({tonePanel:true})}));
  note(tone,'The shaded area shows the target. The line shows your mix. Save a personal target in the separate window.');
  for(const el of [$('studioPanel'),$('sCanvas')]){
   const point=e=>{
    const r=dragID!=null&&plotRect?plotRect:el.getBoundingClientRect();
    return {x:(e.clientX-r.left)*axis.w/r.width,y:(e.clientY-r.top)*axis.h/r.height}
   };
   const sweep=(e,force)=>{
    e.preventDefault();e.stopImmediatePropagation();
    const p=point(e);
    frequency=Math.max(10,Math.min(24000,Math.round(Hz(fit((p.x-axis.b.x)/axis.b.w)))));
    res=Math.round(100*fit(dragRes+(dragY-p.y)/axis.b.h))/100;
    const lag=4-(performance.now()-lastSend);
    if(force||lag<=0)apply();else if(!deferred)deferred=setTimeout(apply,lag);
    // A fast mouse moves several times per frame. Only the last curve is seen.
    if(!drawing)drawing=requestAnimationFrame(()=>{drawing=0;redraw()})
   };
   el.addEventListener('pointerdown',e=>{
    suppress=false;
    if(!filter||axis?.el!==el||e.button!==0)return;
    const p=point(e),b=axis.b;
    if(p.x<b.x||p.x>b.x+b.w||p.y<b.y||p.y>b.y+b.h)return;
    plotRect=el.getBoundingClientRect();dragID=e.pointerId;dragY=p.y;dragRes=res;suppress=true;
    if(e.isTrusted)el.setPointerCapture(dragID);sweep(e,true)
   },true);
   el.addEventListener('pointermove',e=>{if(dragID===e.pointerId)sweep(e,false)},true);
   el.addEventListener('pointerup',e=>{
    if(dragID!==e.pointerId)return;
    e.preventDefault();e.stopImmediatePropagation();release();controls.sync();
    el.dispatchEvent(new PointerEvent('pointermove',{clientX:e.clientX,clientY:e.clientY})) // the page heard nothing of the drag
   },true);
   el.addEventListener('pointercancel',e=>{if(dragID===e.pointerId)release()},true);
   el.addEventListener('lostpointercapture',e=>{if(dragID===e.pointerId)release()},true);
   el.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false}},true)
  }
  window.addEventListener('resize',()=>{plotRect=null;lastCurve=''});
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!alone)stop()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stop())e.stopImmediatePropagation()},true)
 }
 // Static transfer curve at the base cutoff. The DSP applies LFO/Env
 // independently at audio rate, without round trips through WebKit.
 const layer=document.createElement('canvas');
 layer.id='eqTrace';layer.hidden=true;layer.setAttribute('aria-hidden','true');document.body.append(layer);
 let curve=null,plotRect=null,lastCurve='',geometryKey='',positions=null;
 // The base analyzer keeps its FFT and averaging settings. Changing the
 // filter invalidates only this transparent region, even on an idle input.
 function redraw(){
  if(!filter||!axis||!layer.getContext)return;
  const {el,b,w,h}=axis;
  const sr=axis.sr||frames[tick]?.extra?.[0]||frames[tick]?.rate||48000;
  if(!(b.w>0&&b.h>0&&w>0&&h>0)){layer.hidden=true;return}
  const dpr=window.devicePixelRatio||1;
  const geo=[el.id,w,h,b.x,b.y,b.w,b.h,dpr,innerWidth,innerHeight].join('/');
  if(!plotRect||geo!==geometryKey||layer.hidden){
   const r=plotRect=el.getBoundingClientRect();
   if(!r.width||!r.height){layer.hidden=true;return}
   geometryKey=geo;lastCurve='';
   const sx=r.width/w,sy=r.height/h;
   layer.style.left=r.left+b.x*sx+'px';layer.style.top=r.top+b.y*sy+'px';
   layer.style.width=b.w*sx+'px';layer.style.height=b.h*sy+'px';
   layer.width=Math.ceil(b.w*sx*dpr);layer.height=Math.ceil(b.h*sy*dpr);
   layer.hidden=false
  }
  const key=[sr,lookID(),state.light,filter,frequency,res,slope,depth,env,Hz(0),Hz(1),state.linear].join('/');
  if(lastCurve===key)return;
  lastCurve=key;
  const c=layer.getContext('2d');
  c.setTransform(layer.width/b.w,0,0,layer.height/b.h,0,0);c.clearRect(0,0,b.w,b.h);
  trace(c,b,sr)
 }
 // The reading under the pointer lies on the graph, below this layer: its place [x,y,w,h] stays open.
 let hole='';
 function open(b,r){
  const x=v=>(v-b.x)/b.w*100+'%',y=v=>(v-b.y)/b.h*100+'%';let cut='';
  if(r){const [l,t,w,h]=r,L=x(l),R=x(l+w),T=y(t),B=y(t+h);cut=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${L} ${T},${L} ${B},${R} ${B},${R} ${T},${L} ${T})`}
  if(cut!==hole)layer.style.clipPath=hole=cut
 }
 function response(w,h,sr){
  const key=[w,h,sr,filter,frequency,res,slope,Hz(0),Hz(1),state.linear].join('/');
  if(curve?.key===key)return curve;
  const path=new Path2D(),pts=[],steps=Math.min(600,Math.ceil(w));
  const norm=f=>Math.tan(Math.PI*Math.min(sr*.48,f)/sr),base=norm(frequency);
  const grid=[steps,sr,Hz(0),Hz(1),state.linear].join('/');
  if(positions?.grid!==grid){
   const bins=new Float64Array(steps+1);
   for(let i=0;i<=steps;i++)bins[i]=norm(Hz(i/steps));
   positions={grid,bins}
  }
  const boost=2**(2*res),q=.5*2**(5*res);
  for(let i=0;i<=steps;i++){
   const v=positions.bins[i]/base,sq=v*v;
   const denom=Q=>Math.hypot(1-sq,v/Q);
   let gain;
   if(filter<3){
    const num=filter===1?1:sq;
    gain=slope===24?num*num/(denom(.5411961)*denom(1.306563*boost)):num/denom(Math.SQRT1_2*boost);
    gain/=boost
   }else{
    gain=(filter===3?v/q:Math.abs(1-sq))/denom(q);
    if(slope===24)gain*=gain
   }
   const y=h*(.16+.80*fit(-20*Math.log10(Math.max(.001,gain))/60));
   pts.push([i*w/steps,y]);if(i)path.lineTo(i*w/steps,y);else path.moveTo(0,y)
  }
  curve={key,path,pts};return curve
 }
 function draw(c,b,w,h){
  axis={el:c.canvas,b,w,h,sr:filter?(frames[tick]?.extra?.[0]||frames[tick]?.rate||48000):0};
  if(filter)redraw()
 }
 function trace(c,b,sr){
  const at=f=>b.w*fit(F(f)),swing=depth||env?[at(frequency*2**(Math.min(0,env)-depth)),at(frequency*2**(Math.max(0,env)+depth))]:null;
  const info=['','LP','HP','BP','N'][filter]+' '+frequency+' Hz'+(b.w>=205?' '+noteName(frequency):'')+(b.w>=158?' · '+Math.round(res*100)+'%':'');
  cells.eq(c,{b,x:Math.max(10,Math.min(b.w-10,at(frequency))),y:b.h*.86-(b.h*.86-Math.max(b.h*.16,Math.min(30,b.h*.86)))*res,...response(b.w,b.h,sr),zero:b.h*.16,swing,info,res,type:types[filter]})
 }
 function target(cfg){
  targetInfo={...cfg,turn:(targetInfo.turn||0)+1};
  if(genres){genres.replaceChildren(...cfg.names.map((v,i)=>new Option(v,i)));controls.sync();queuePaint()}
 }
 function data(s){
  reading=s?new Float32Array(Uint8Array.from(atob(s),v=>v.charCodeAt(0)).buffer):null
 }
 return {add,setup,sync,place,draw,open,clear,stop,follow,target,data,get armed(){return !!filter},get held(){return dragID!=null},get band(){return soloBand},get info(){return targetInfo},get reading(){return reading}}
})();
