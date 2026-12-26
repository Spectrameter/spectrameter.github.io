"use strict";
// UI response uses elapsed audio seconds, never a fixed number of frames.
// FFT, wave extrema, LUFS, peak history and event detection keep the raw input.
const windowTypes=['Hann','Blackman–Harris','Rectangular'];
function decay(dt,attack=false){
 if(!state.response||dt<0||dt>.4)return 0;
 return Math.exp(-dt/(attack?(state.response===1?.008:.022):(state.response===1?.069:.145)))
}
let pendingPaint=0,watchdog=0,lastMotion=null,lastPolar=null,rateKey='';
// The native stream caps delivery. A WebKit animation callback can run at
// half cadence in a background Studio window. Take the newest due ink frame
// directly there, retaining compositor pacing on the bar and in economy mode.
let lastPaintAt=-100;
function queuePaint(fromAudio=false){
 if(fromAudio&&((!economy&&!bar&&skin===3)||editions.visible()||irisStyle||scene===9||psychScene(scene))&&performance.now()-lastPaintAt>=12){
  if(pendingPaint){
   cancelAnimationFrame(pendingPaint);clearTimeout(watchdog);
   pendingPaint=watchdog=0
  }
  paint();return
 }
 if(pendingPaint)return;
 const flush=()=>{
  if(!pendingPaint)return;
  cancelAnimationFrame(pendingPaint);clearTimeout(watchdog);
  pendingPaint=watchdog=0;paint()
 };
 if(document.hidden){paint();return}
 pendingPaint=requestAnimationFrame(flush);
 // WebKit can suspend display callbacks when the native window is occluded.
 // Keep the last measured frame after a hold or transition to digital silence.
 watchdog=setTimeout(flush,21)
}
function resetTracking(){
 if(pendingPaint)cancelAnimationFrame(pendingPaint);
 clearTimeout(watchdog);
 pendingPaint=0;lastMotion=lastPolar=null;rateKey=''
}
// Smooth occupied cells only. In particular, a narrow panned tone
// cannot light up an unoccupied side or wrap to the opposite edge.
function angularMean(src){
 const result=new Float32Array(181);
 for(let i=0;i<=180;i++){
  if(!src[i])continue;
  let w=4,s=4*src[i]*src[i];
  for(let j=Math.max(0,i-3);j<=Math.min(180,i+3);j++){
   if(j===i||!src[j])continue;
   const k=4-Math.abs(i-j);s+=src[j]*src[j]*k;w+=k
  }
  result[i]=Math.sqrt(s/w)
 }
 return result
}
// Polar Peak uses a measured ~21 ms stereo detector. A short solid release
// makes motion legible. A longer outline retains excursions between frames.
// Gate, source restart, band change and silent frames sever the history.
function stabilizePeak(q,prev,dt){
 const now=q.profiles[0];
 if(!now||now.length!==181)return;
 const life=state.peakTrail;
 const keep=life>0&&prev?.body&&prev.trace&&prev.tag===q.tag&&prev.db>=state.gate&&prev.max>0&&dt>=0&&dt<.25&&prev.autoLevel===state.relative;
 q.body=now.slice();q.trace=now.slice();q.autoLevel=state.relative;
 const fast=keep?Math.exp(-dt/Math.min(.155,life*.3)):0;
 let ref=q.max;
 for(let i=0;i<181;i++){
  const hit=life>0?Math.max(now[i],q.interval[i]):now[i];
  ref=Math.max(ref,hit);q.body[i]=hit
 }
 // Keep relative history in its original on-screen coordinates. A level
 // change must not expand old side lobes. The outline recedes by a full
 // radius in the chosen time, without retaining an array of audio frames.
 q.reference=Math.max(ref,keep?prev.reference*Math.exp(-dt/.21):0);
 const scale=state.relative?q.reference:1;
 const ratio=keep&&state.relative?scale/Math.max(1e-8,prev.reference):1;
 const step=keep?dt/life*scale:0;
 for(let i=0;i<181;i++){
  if(keep)q.body[i]=Math.max(q.body[i],prev.body[i]*fast*ratio);
  q.trace[i]=Math.max(q.body[i],keep?prev.trace[i]*ratio-step:0)
 }
}
function stabilize(f,a){
 const q=f.field,dt=lastMotion?f.t-lastMotion.at:1;
 if(lastMotion&&dt>=0&&dt<.25&&state.response&&!a.quiet&&!lastMotion.quiet){
  // Smooth the size of objects. The actual drop impulse and cue clock remain immediate.
  for(const k of ['low','mid','high','spark','hit','snap']){
   const ratio=decay(dt,a[k]>lastMotion[k]);
   a[k]+=ratio*(lastMotion[k]-a[k])
  }
 }
 lastMotion={...a,at:f.t};
 if(state.rmsTime!==300){
  const offset=state.rmsTime===100?3:5;
  f.stats[8]=f.extra[offset];f.stats[9]=f.extra[offset+1]
 }
 const old=frames.at(-1),prev=old?.field;
 f.peakBars=[f.stats[6],f.stats[7]];
 if(state.response&&dt>=0&&dt<.4&&old?.peakBars&&!a.quiet){
  for(let ch=0;ch<2;ch++)f.peakBars[ch]=Math.max(f.peakBars[ch],old.peakBars[ch]-dt*(state.response===1?44:24))
 }
 // Swift can deliver a queued Lissajous/Polar Sample packet while the
 // new UI is already asking for Polar Level (or a different detector).
 if(q.tag!==fieldTag()||q.db<state.gate||!q.max){lastPolar=null;return}
 if(state.scope!==0){
  // Fall slowly after a crest so the entire cloud doesn't pump. Never change
  // a point's angle or keep the trace alive when the input drops below gate.
  const peak=state.scope===1?q.xyMax:q.max;
  const prevRef=prev?.tag===q.tag?prev.reference||0:0;
  q.reference=!state.response?peak:Math.max(peak,prevRef*Math.exp(-Math.max(0,dt)/(state.response===1?.31:.55)));
  lastPolar=null;return
 }
 if(fieldView()===8){
  stabilizePeak(q,prev,dt);lastPolar=null;return
 }
 const current=q.profiles[state.detector];
 if(!current?.length){lastPolar=null;return}
 if(fieldView()===0||fieldView()===7){
  // A single short persistence envelope for the radial peaks only. The solid
  // interior always follows the current audio, never a peak from a past beat.
  const canHold=state.trail>0&&prev?.tag===q.tag&&prev.db>=state.gate&&dt>=0&&dt<.25;
  const recent=canHold&&prev.trace;
  const fall=recent?Math.exp(-dt*60*1.6/state.trail):0;
  q.reference=Math.max(q.max,Math.sqrt(fall)*(prev?.reference||0));
  if(state.trail>0){
   // Decay in screen space. Auto gain must never revive a previous side lobe.
   const ref=state.relative?q.reference:1;
   q.trace=(q.peaks||current).slice();
   if(recent&&recent.length===current.length&&prev.autoLevel===state.relative){
    const ratio=(state.display===2?fall*fall:fall)*(state.relative?ref/Math.max(prev.reference,1e-8):1);
    for(let i=0;i<current.length;i++)q.trace[i]=Math.max(q.trace[i],recent[i]*ratio)
   }
   q.autoLevel=state.relative
  }
  lastPolar=null;return
 }
 // History stores each detector frame unchanged; temporal persistence is
 // represented only by its position along the time axis.

 const raySource=fieldView()===4?(q.peaks||current):current;
 q.envelope=raySource.slice();
 if(lastPolar&&lastPolar.tag===q.tag&&dt>=0&&dt<.25&&lastPolar.envelope.length===current.length){
  const tail=state.trail>0?Math.exp(-dt*60*1.6/state.trail):0;
  for(let i=0;i<current.length;i++)q.envelope[i]=Math.max(raySource[i],lastPolar.envelope[i]*tail);
  q.max=Math.max(q.max,lastPolar.max*tail)
 }
 lastPolar=q
}
const kHz=n=>(n/1000).toLocaleString('en-US',{maximumFractionDigits:2})+' kHz';
function rateReadout(f){
 const source=f.extra[0]||f.rate;
 const key=[source,f.rate,f.fft,state.rate].join('/');
 if(key===rateKey)return;
 rateKey=key;
 $('sourceRate').textContent=source?kHz(source):'Waiting for input';
 $('nativeRate').textContent=source?'Input '+kHz(source)+'  ·  Analysis '+kHz(f.rate):'Waiting for input';
 $('fftInfo').textContent=f.fft&&f.rate?(f.rate/f.fft).toFixed(2)+' Hz  /  '+(1000*f.fft/f.rate).toFixed(1)+' ms':'';
 if($('analysisSummary'))$('analysisSummary').textContent=f.fft&&f.rate?f.fft+' FFT  ·  '+(f.rate/f.fft).toFixed(1)+' Hz/bin':'';
 $('fftInfo').title='Analysis '+kHz(f.rate)+' · '+f.fft+' FFT · Bin spacing / Analysis duration';
 $('nativeRate').title='Resamples the input for FFT analysis only. The playback device and original-signal measurements are unchanged.'
}
function setupAnalyzer(){
 function menu(ids,options,callback){
  for(const id of ids){
   const select=$(id);
   for(const [v,label] of options)select.add(new Option(label,v));
   select.onchange=()=>{const v=Number(select.value);select.blur();callback(v)}
  }
 }
 menu(['quickFFT'],[[0,'Live'],...[1024,2048,4096,8192,16384,32768].map(v=>[v,v.toLocaleString('en-US')])],setFFT);
 const activate=(key,v)=>{
  if(v&&!state.precise){
   state.fft=temporaryMax()?32768:2048;
   state.precise=true;inspectMax=false
  }
  if(key==='rate'&&v&&state.upperHz>v/2){
   state.lowerHz=20;state.upperHz=20000;state.tickHz=0
  }
  change(key,v)
 };
 menu(['analysisRate','quickRate'],[[0,'Source'],...[44100,48000,88200,96000].map(v=>[v,kHz(v)])],v=>activate('rate',v));
 menu(['fftWindow','quickWindow'],windowTypes.map((x,i)=>[i,x]),v=>activate('window',v));
 menu(['response','responseFull'],[[0,'Instant'],[1,'Balanced'],[2,'Smooth']],v=>{lastPolar=lastMotion=null;change('response',v)});
 menu(['refresh'],[[0,'60 fps'],[1,'30 fps']],v=>send({economy:!!v}));
 $('flowCanvas').ondblclick=()=>{if(analyzer)openMeter('flow')};
 $('levelsCanvas').ondblclick=()=>{if(analyzer)openMeter('vol')};
 $('luPlot').ondblclick=()=>{if(analyzer)openMeter('loud')};
 for(const id of ['flow','loud','vol']){
  const button=document.createElement('button');
  button.className='meterZoom';button.setAttribute('aria-label',({flow:'Waveform',vol:'Levels',loud:'Loudness'})[id]+' Expand or collapse');
  button.onclick=()=>openMeter(id);button.innerHTML=expan;
  $(id).querySelector('.line').append(button)
 }
}
function syncAnalyzer(){
 for(const [k,v] of Object.entries({quickFFT:temporaryMax()?32768:state.precise?state.fft:0,quickRate:state.rate,analysisRate:state.rate,quickWindow:state.window,fftWindow:state.window,response:state.response,responseFull:state.response,refresh:+economy})){
  if($(k).value!==String(v))$(k).value=String(v)
 }
 $('targetLU').hidden=!state.showTarget;
 setText('targetLU','Target '+num(state.target,0));
 setText('peakLabel',analyzer?'Max true peak':'True peak');
 for(const id of ['flow','loud','vol'])setGlyph($(id).querySelector('.meterZoom'),document.body.dataset.detail===id?shrink:expan);
 if(tick>=0)rateReadout(frames[tick])
}
// The native 5 ms buckets contain a visualizer peak followed by signed
// L min/max and R min/max. Only the four signed values belong in a meter.
// One scratch buffer per WebView; drawing completes before the next use.
let stereoColumns=new Float32Array(0);
function stereoBuckets(width,span,now,from=0){
 const step=span/width;
 // Quantize to one pixel of scroll. Fractional changes in the origin must
 // not rebucket every earlier transient as a new packet arrives.
 const end=Math.ceil(now/step),size=width*4;
 if(stereoColumns.length<size)stereoColumns=new Float32Array(size);
 const bins=stereoColumns;
 bins.fill(0,from*4,size);
 for(let j=waves.length-1;j>=0;j--){
  const v=waves[j],col=Math.floor(v[0]/step)-end+width;
  if(col<from)break;
  const i=4*Math.min(width-1,col),start=Math.max(from,Math.floor((v[0]-.005)/step)-end+width);
  for(let k=start*4;k<=i;k+=4){
   bins[k]=Math.min(bins[k],v[2]);bins[k+1]=Math.max(bins[k+1],v[3]);
   bins[k+2]=Math.min(bins[k+2],v[4]);bins[k+3]=Math.max(bins[k+3],v[5])
  }
 }
 return bins
}
