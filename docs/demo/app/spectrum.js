"use strict";
// Full-band history stays in the 720-cell overview. Only this plot uses the
// selected frequency window and channel(s) supplied by AfterglowStream.
const specChannels=['Stereo','L','R','Mid','Side','L + R','Mid + Side'];
const presets=[[20,20000],[20,250],[200,5000],[2000,20000]];
let gridLo=20,gridHi=20000,gridLog=Math.log(1000),pointerAxis=null,drag=null;
const F=hz=>state.linear?(hz-gridLo)/(gridHi-gridLo):Math.log(hz/gridLo)/gridLog;
const Hz=u=>state.linear?gridLo+(gridHi-gridLo)*u:gridLo*Math.exp(u*gridLog);
const detailed=()=>document.body.dataset.detail==='freq';
// A temporary inspection window should not slow down the normal live view.
let inspectMax=false;
const temporaryMax=()=>detailed()&&inspectMax;
function gridRequest(){
 const custom=state.precise||state.linear||state.channel||state.lowerHz!==20||state.upperHz!==20000;
 // Studio zoom is a display change. Keep the existing stream and its history.
 const cells=state.precise&&state.fft===32768?2048:custom?1440:0;
 return [state.lowerHz,state.upperHz,+state.linear,state.channel,cells,temporaryMax()?32768:state.fft]
}
let gridSent='';
function selectField(force=true){
 const grid=gridRequest(),tag=[...grid,fieldTag(),fieldView(),+state.precise,state.rate,state.window,state.sensitivity].join('/');
 if(force||tag!==gridSent){
  gridSent=tag;
  send({polarPeak:fieldView()===8,polarLevel:fieldView()===7,polarPair:fieldView()===0||fieldView()===4,focus:[state.band,state.scope,state.detector,Number(temporaryMax()||state.precise)],spectrum:grid,rate:state.rate,window:windowTypes[state.window],sensitivity:state.sensitivity})
 }
}
// Sliding power mean and a bounded monotonic queue per bin for a true timed
// peak. Expire old samples once per input frame, never on a mouse move.
class TraceHistory {
 constructor(size){
  this.size=size;this.values=new Float32Array(size);this.peak=new Float32Array(size);
  this.time=-Infinity;this.rows=[];
  if(state.mode===1)this.sum=new Float64Array(size);
  if(state.mode===2||state.hold){
   this.head=new Uint32Array(size);this.tail=new Uint32Array(size);
   this.db=new Float32Array(size*128);this.stamp=new Float64Array(size*128)
  }
 }
 push(data,time){
  if(time===this.time)return;
  const dt=time-this.time;
  this.time=time;
  const N=this.size,out=this.values,peak=this.peak;
  if(this.sum){
   const sum=this.sum;
   let expired;
   while(this.rows.length&&this.rows[0].t<=time-state.avgMS*.001+1e-6){
    expired=this.rows.shift();
    for(let i=0;i<N;i++)sum[i]-=expired.power[i]
   }
   if(!this.rows.length)sum.fill(0);
   const power=expired?.power??new Float64Array(N),len=this.rows.length+1;
   for(let i=0;i<N;i++){
    const v=10**(data[i]*.01);
    sum[i]+=v;power[i]=v;out[i]=10*Math.log10(Math.max(1e-12,sum[i]/len))
   }
   this.rows.push({power,t:time})
  }else if(state.mode===0){
   const soft=state.response===2,release=soft?decay(dt):0,attack=soft?decay(dt,true):0;
   for(let i=0;i<N;i++){
    const target=data[i]*.1;
    // Balanced follows a hit immediately. Limit downward movement only
    // for a brief release. Never raise a bin out of digital silence.
    if(target<=-120||!state.response||dt>.25)out[i]=target;
    else if(soft)out[i]=target+(out[i]-target)*(target>=out[i]?attack:release);
    else out[i]=Math.max(target,out[i]-dt*900)
   }
  }
  if(!this.head)return;
  const {head,tail,db,stamp}=this,limit=time-state.peakMS*.001;
  for(let i=0;i<N;i++){
   let h=head[i],t=tail[i],base=i<<7,v=data[i];
   while(h<t&&(stamp[base+(h&127)]<=limit||t-h>=128))h++;
   while(t>h&&db[base+((t-1)&127)]<=v)t--;
   const off=base+(t&127);db[off]=v;stamp[off]=time;
   head[i]=h;tail[i]=t+1;peak[i]=db[base+(h&127)]*.1
  }
  if(state.mode===2)out.set(peak)
 }
}
let specKey='',traces=[],spectrumStamp='';
function resetSpectrum(){specKey='';traces=[];spectrumStamp=''}
function updateSpectrum(frame){
 const {s,detail,other,lo,hi,fft,rate,channel,t}=frame,values=detail||s;
 gridLo=lo;gridHi=hi;gridLog=Math.log(hi/lo);
 const key=[lo,hi,fft,rate,channel,values.length,!!other,state.mode,state.hold,state.linear,state.response,state.window,state.avgMS,state.peakMS].join('/');
 if(key!==specKey||t<traces[0]?.time){
  specKey=key;traces=[new TraceHistory(values.length)];
  if(other)traces.push(new TraceHistory(values.length))
 }
 traces[0].push(values,t);
 if(other)traces[1].push(other,t);
 remember(t);
 if(key!==spectrumStamp){
  spectrumStamp=key;rateReadout(frame);
  $('fftRead').textContent=fft&&rate?fft.toLocaleString('en-US')+' FFT  ·  '+(rate/fft).toFixed(2)+' Hz/bin  ·  '+(1000*fft/rate).toFixed(1)+' ms':'Waiting for input';
  $('fftRead').title='Actual FFT bin spacing and analysis window duration'
 }
}
// How the skin that is on shows its strong notes: 0 not at all, 1 the loudest alone, 2 a mark on each, 3 by colour.
const strongMode=()=>[0,1,2].includes(state.strong[lookID()])?state.strong[lookID()]:3;
// The strong notes are read from a memory of the traces that falls 15 dB a second, and the loudest gives way only to a note
// 4 dB louder, or one that has stayed louder for a while: 3 dB for 0.7 seconds, 1 dB for two. Read from the trace itself it changed its place 2.4 times a second in twelve songs, this way 0.4 times.
function remember(time){
 const [{values,size},other]=traces,q=traces.memory??={level:new Float32Array(size),top:0,place:0,lead:0,notes:[],apart:0,time:-Infinity},dt=time-q.time;
 if(!(dt>0))return;
 const {level}=q,fall=dt<1?15*dt:Infinity,near=Math.round(size/120),ease=s=>1-Math.exp(-dt/s);let k=0,j=q.top;
 for(let i=0;i<size;i++){level[i]=Math.max(values[i],other?other.values[i]:-Infinity,level[i]-fall);if(level[i]>level[k])k=i}
 for(let i=Math.max(0,q.top-near);i<=Math.min(size-1,q.top+near);i++)if(level[i]>level[j])j=i;
 const wait=(q,gap)=>{q.lead=gap>.01?q.lead+gap*dt:0;return q.lead<2&&gap<=4};
 // Within one note the loudest cell trembles by half a semitone up to 15 times a second. The place moves on for half a decibel, its mark within a fifth of a second.
 if(wait(q,level[k]-level[j])){if(level[j]>level[q.top]+.5)q.top=j}else{q.top=q.place=k;q.lead=0}
 q.place+=(q.top-q.place)*ease(.2);
 q.time=time;
 if(strongMode()<2){q.notes=[];return}
 // A mark comes within a fifth of a second and goes in half of one. One whose note moves a little moves along.
 // Where marks would meet the louder note has it, and the one that has it already gives way like the loudest.
 const peak=(i,reach)=>{let v=-Infinity;for(let k=Math.max(0,Math.round(i-reach));k<=i+reach&&k<size;k++)if(level[k]>v)v=level[k];return v};
 for(const m of q.notes)if(m.held&&!wait(m,peak(m.i,q.apart)-peak(m.i,near)))m.held=false;
 const found=strongNotes(level,8,q.apart,i=>q.notes.some(m=>m.held&&Math.abs(m.i-i)<=near)?4:0),along=ease(.08);
 for(const m of q.notes){
  let to=null;for(const n of found)if(!n.taken&&Math.abs(n.i-m.i)<=2*near&&!(to&&Math.abs(to.i-m.i)<=Math.abs(n.i-m.i)))to=n;
  if(to){to.taken=true;for(const k of ['i','from','to','v'])m[k]+=(to[k]-m[k])*along}
  const u=to?.u??0;if(m.held!==!!to){m.held=!!to;m.lead=0}m.u+=(u-m.u)*ease(u>m.u?.2:.5)
 }
 q.notes=[...q.notes.filter(m=>m.u>.02),...found.filter(n=>!n.taken).map(({i,v,from,to,u})=>({i,v,from,to,held:true,lead:0,u:u*ease(.2)}))]
}
// The notes that stand out, the loudest first: each lies at cell i and reaches from `from` to `to`. u runs from 0 to 1 with how far
// a note stands out, how near it comes to the loudest and how far it lies above the first one left out. Of two notes less than
// `apart` cells from each other only one counts; `ahead` tells how many dB a cell has in hand.
function strongNotes(level,count,apart=0,ahead=()=>0){
 const N=level.length,list=[];let top=-Infinity;for(let i=0;i<N;i++)if(level[i]>top)top=level[i];
 // How far it falls to one side before something louder comes, up to 12 dB, and whether the axis ends first.
 let low=0,open=false;const side=(i,step)=>{const v=level[i];let k=i+step;low=v;for(;low>v-12&&level[k]<=v;k+=step)if(level[k]<low)low=level[k];open=level[k]===undefined;return v-low};
 for(let i=0;i<N;i++){
  const v=level[i];if(v<top-18||v<=state.floor||level[i-1]>=v||level[i+1]>v)continue;
  const l=side(i,-1),L=open,r=side(i,1),R=open,u=fit(((L!==R?L?r:l:L?Math.max(l,r):Math.min(l,r))-7)/5)*fit((v-top+18)/6);if(!u)continue;
  let from=i,to=i+1;while(from>0&&level[from-1]>v-10)from--;while(to<N&&level[to]>v-10)to++;
  const was=list.at(-1);
  if(was){let m=was.i;for(let k=m;k<=i;k++)if(level[k]<level[m])m=k;was.to=Math.min(was.to,m);from=Math.max(from,m)}
  list.push({i,v,u,from,to})
 }
 for(const q of list)q.rank=q.v+ahead(q.i);
 list.sort((a,b)=>b.rank-a.rank);const best=[];
 for(const q of list)if(!best.some(w=>Math.abs(w.i-q.i)<apart)){
  if(best.length===count){for(const w of best)w.u*=fit((w.rank-q.rank)/2);break}
  best.push(q)
 }
 return best
}
function gridLines(w){
 const lo=gridLo,hi=gridHi,span=hi-lo;
 let step=state.tickHz;
 if(step>0||state.linear||hi/lo<3.5){
  const wanted=step||span/Math.max(3,Math.floor(w/70));
  const pow=10**Math.floor(Math.log10(wanted));
  if(!step)step=([1,2,5,10].find(n=>n*pow>=wanted)||10)*pow;
  const skip=Math.max(1,Math.ceil(span/step/Math.max(1,w/6)));
  step*=skip;
  const a=[lo];
  for(let i=Math.floor(lo/step)+1;i*step<hi-.001;i++)a.push(i*step);
  a.push(hi);return a
 }
 return [lo,...[10,15,20,30,40,50,60,80,100,150,200,300,400,500,600,800,1000,1500,2000,3000,4000,5000,6000,8000,10000,15000,20000,30000,40000,60000,80000].filter(v=>v>lo&&v<hi),hi]
}
function freqLabel(f){
 return f>=1000&&gridHi-gridLo>=5000?+(f/1000).toFixed(2)+'k':String(+f.toFixed(2))
}
function hzRead(f){return f>=1000&&gridHi-gridLo>=5000?(f/1000).toFixed(3)+' kHz':f.toFixed(2)+' Hz'}
// Three digits: a place on the graph is no finer than that, unless a narrow range is shown.
const hzShort=f=>gridHi-gridLo<5000?hzRead(f):f<999.5?+f.toPrecision(3)+' Hz':(f/1000).toPrecision(3)+' kHz';
function peakHz(hz,f,compact=false){
 // Interpolated display cells below the first FFT bin cannot identify
 // individual sub-bass frequencies. The pointer still reads the axis.
 const step=f.fft?f.rate/f.fft:0;
 if(hz<step)return '≤ '+step.toFixed(1)+' Hz';
 if(step>5&&hz<1000)return '≈ '+Math.round(hz)+' Hz';
 return compact?(hz<1000?hz.toFixed(1)+' Hz':(hz/1000).toFixed(2)+' kHz'):hzRead(hz)
}
function noteName(hz){
 const midi=Math.round(69+12*Math.log2(hz/440));
 return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][(midi%12+12)%12]+(Math.floor(midi/12)-1)
}
// Nearest equal-tempered note to the measured bin, not a pitch detector.
const nearestNote=(hz,f)=>hz>0&&f?.fft&&f.rate&&f.rate/f.fft<hz*.06?'≈ '+noteName(hz)+'  ':'';
function specPoints(v,b){
 const N=v.length,points=[],low=state.floor;
 let step=state.bands;
 // Grouped measurements retain the maximum measured cell within each
 // fractional octave. The cursor and peak readout keep the original values.
 if(step){
  let start=0,edge=0,pk=-Infinity;
  for(let i=0;i<N;i++){
   const hz=Hz((i+.5)/N);
   if(hz>=edge){
    if(i)points.push([b.x+b.w*(i+start)/(2*N),b.y+b.h*fit(pk/low)]);
    start=i;pk=-Infinity;
    edge=1000*2**((Math.floor(Math.log2(hz/1000)*step+.5)+.5)/step)
   }
   pk=Math.max(pk,v[i])
  }
  points.push([b.x+b.w*(N+start)/(2*N),b.y+b.h*fit(pk/low)]);
  if(points.length===1)points.unshift([b.x,points[0][1]]);
  points[0][0]=b.x;points[points.length-1][0]=b.x+b.w
 }else {
  // Compact only the path sent to the GPU. Each display column takes
  // the strongest measured bin at its own x. Raw traces, cursor, peak
  // and frequency zoom retain all FFT cells.
  const count=Math.min(N,Math.max(2,Math.ceil(b.w*(b.density||Math.min(devicePixelRatio,2)))));
  for(let j=0,i=0;j<count;j++){
   const end=Math.ceil((j+1)*N/count-.5);let k=i++;
   for(;i<end;i++)if(v[i]>v[k])k=i;
   points.push([b.x+b.w*(k+.5)/N,b.y+b.h*fit(v[k]/low)])
  }
 }
 return points
}
// The area under a dense line needs its low points only: what stands above them between two is
// narrower than the line drawn over it.
function under(pts){
 if(pts.length<600)return pts;
 const out=[pts[0]];
 for(let i=1;i<pts.length-1;i+=3){
  let low=pts[i];
  for(let j=i+1;j<i+3&&j<pts.length-1;j++)if(pts[j][1]>low[1])low=pts[j];
  out.push(low)
 }
 out.push(pts.at(-1));return out
}
function spectrum(n){
 const {w,h,c}=surface('sCanvas');
 if(frames[n]&&w>=60&&h>=34)cells.draw('freq',c,0,0,w,h,{bare:true,mini:small(w,h),n,W:w,H:h})
}
function drawSelection(c,b,main,ink){
 if(drag&&drag.moved){
  const lo=Math.min(drag.a,drag.b),hi=Math.max(drag.a,drag.b);
  const bottom=b.y+b.h;
  fill(c,lo,b.y,hi-lo,b.h,rgba(main,.15));seg(c,lo,b.y,lo,bottom,ink);seg(c,hi,b.y,hi,bottom,ink)
 }
}
function drawProbe(c,b,val,second,labels,main,alternate,ink,bg,w){
 if(tip!=null){
  const {x:left,w:W}=b,N=val.length,paired=!!second,bottom=b.y+b.h,y=db=>b.y+b.h*fit(db/state.floor);
  const a=fit((tip-left)/W),i=Math.min(N-1,Math.floor(a*N)),px=left+W*a,py=y(val[i]),box=$('spTip');
  seg(c,px,b.y,px,bottom,rgba(ink,.5));dot(c,px,py,3.5,bg);dot(c,px,py,2.2,main);
  if(paired)dot(c,px,y(second[i]),2.5,alternate);
  const read=paired?labels[0]+' '+num(val[i])+'   '+labels[1]+' '+num(second[i]):num(val[i]);
  const hz=Hz((i+.5)/N);
  box.textContent=noteName(hz)+'  '+hzRead(hz)+'  ·  '+read+' dBFS';
  box.hidden=false;box.style.left=cmp(px+10,0,Math.max(0,w-(paired?298:226)))+'px';box.style.top=cmp(py-39,0,Math.max(0,bottom-30))+'px'
 }
}

const previousRanges=[];
function openMeter(kind){
 audition.stop();
 stopPreview();hide();controls.close();
 const current=document.body.dataset.detail;
 document.body.dataset.detail=current===kind?'':kind;
 inspectMax=false;
 drag=null;tip=null;$('spTip').hidden=true;
 if(document.activeElement instanceof HTMLInputElement)document.activeElement.blur();
 selectField(false);applyTheme()
}
// Save only the temporal controls. Channel, range, colour and layout stay put.
const timingKeys=['mode','precise','fft','rate','window','hold','avgMS','peakMS'];
const hasPrevious=()=>timingKeys.every(k=>typeof state.previousAnalysis?.[k]===typeof state[k]);
function previousLabel(){
 const q=state.previousAnalysis;
 return (q.precise?q.fft/1024+'K':'Live')+(q.mode===1?' Average '+q.avgMS+' ms':q.mode===2?' Peak '+q.peakMS+' ms':'')
}
function goLive(){
 if(state.precise||state.mode||state.hold){
  state.previousAnalysis=Object.fromEntries(timingKeys.map(k=>[k,state[k]]))
 }
 inspectMax=false;
 Object.assign(state,{mode:0,precise:false,hold:false,rate:0,window:0,avgMS:100,peakMS:500});
 resetSpectrum();change('precise',false)
}
function restoreAnalysis(){
 if(!hasPrevious())return;
 inspectMax=false;
 for(const k of timingKeys)state[k]=state.previousAnalysis[k];
 state.previousAnalysis={};resetSpectrum();change('precise',state.precise)
}
function setFFT(size){
 if(!size){goLive();return}
 inspectMax=false;
 state.fft=size;change('precise',true)
}
function setRange(lo,hi,step=0,remember=true){
 const limit=(state.rate||frames[tick]?.extra?.[0]||384000)/2;
 $('rangeHelp').classList.remove('error');
 if(!Number.isFinite(lo+hi+step)||lo<10||hi-lo<1||hi>limit||step<0||(step>0&&step<.1)){
  $('rangeHelp').classList.add('error');
  $('rangeHelp').textContent='10–'+limit+' Hz; enter a range at least 1 Hz wide. Leave tick spacing blank, or enter at least 0.1 Hz.';
  return
 }
 if(remember&&(lo!==state.lowerHz||hi!==state.upperHz||step!==state.tickHz)){
  previousRanges.push([state.lowerHz,state.upperHz,state.tickHz]);if(previousRanges.length>30)previousRanges.shift()
 }
 Object.assign(state,{lowerHz:lo,upperHz:hi,tickHz:step});
 tip=null;$('spTip').hidden=true;
 selectField();save();applyTheme()
}
function syncSpectrum(){
 const [live,avg,peak]=$('modeSet').children;
 live.setAttribute('aria-pressed',state.mode===0&&!state.precise&&!temporaryMax());
 live.title='Fast response · Short FFT, with averaging and peak hold off';
 avg.title='Last '+state.avgMS+' ms power average · Change duration in Spectrum';
 peak.title='Last '+state.peakMS+' ms maximum';
 avg.textContent=state.mode===1?'Avg '+state.avgMS+' ms':'Avg';
 peak.textContent=state.mode===2?'Peak '+(state.peakMS/1000)+' s':'Hold';
 peak.setAttribute('aria-pressed',state.mode===2||state.hold);
 $('holdBtn').title='Last '+state.peakMS+' ms maximum as a dotted line';
 const set=(id,value)=>{const el=$(id);if(el!==document.activeElement&&el.value!==String(value))el.value=String(value)};
 set('lowerHz',state.lowerHz);set('upperHz',state.upperHz);set('tickHz',state.tickHz||'');
 set('fftSize',temporaryMax()?32768:state.precise?state.fft:0);set('specChannel',state.channel);
 set('axisScale',+state.linear);set('groupSize',state.bands);set('floorDB',state.floor);
 $('specEdit').textContent=detailed()?'Close':'Expand';
 $('maxFFT').setAttribute('aria-pressed',temporaryMax()||state.precise&&state.fft===32768);
 $('undoRange').disabled=!previousRanges.length;
 const pair=state.channel>=5;
 $('traceLegend').textContent=!pair?'':editions.active()?(state.channel===5?'L · Primary     R · Secondary':'Mid · Primary     Side · Secondary'):(state.channel===5?'L  Blue     R  Orange':'Mid  Blue     Side  Orange');
 $('rangeHelp').classList.remove('error');
 $('rangeHelp').textContent='Drag on the graph to zoom into a range. Double-click the axis to restore the full range.'+(state.tickHz?'  ·  Overlapping ticks are hidden':'');
 [...$('rangeKeys').children].forEach((button,i)=>button.setAttribute('aria-pressed',presets[i][0]===state.lowerHz&&presets[i][1]===state.upperHz))
}
function setupSpectrum(){
 const options=(id,list,handler)=>{
   const el=$(id);
   for(const [v,txt] of list){const o=document.createElement('option');o.value=v;o.textContent=txt;el.append(o)}
   el.onchange=()=>{const v=+el.value;el.blur();handler(v)}
 };
 options('specChannel',specChannels.map((s,i)=>[i,s]),v=>change('channel',v));
 options('fftSize',[[0,'Live'],...[1024,2048,4096,8192,16384,32768].map(i=>[i,i.toLocaleString('en-US')+' FFT'])],setFFT);
 options('floorDB',[-60,-84,-96,-120].map(i=>[i,'Floor '+i+' dB']),v=>change('floor',v));
 options('groupSize',[0,96,48,12,3,1].map(i=>[i,i===0?'Raw FFT':i===1?'1 Octave':'1/'+i+' Octave']),v=>change('bands',v));
 $('axisScale').onchange=()=>change('linear',!!+$('axisScale').value);
 $('maxFFT').onclick=()=>{state.bands=0;setFFT(32768)};
 $('specEdit').onclick=()=>openMeter('freq');
 for(const [i,b] of [...$('rangeKeys').children].entries())b.onclick=()=>setRange(...presets[i]);
 $('bounds').onsubmit=e=>{
  e.preventDefault();
  const read=id=>Number($(id).value.trim().replace(/,/g,''));
  const args=[read('lowerHz'),read('upperHz'),read('tickHz')];
  document.activeElement.blur();setRange(...args)
 };
 $('undoRange').onclick=()=>{const r=previousRanges.pop();if(r)setRange(...r,false)};
 $('specDesk').addEventListener('focusin',()=>send({editing:true}));
 $('specDesk').addEventListener('focusout',()=>send({editing:false}));
 $('specDesk').addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.stopPropagation();e.target.blur();syncSpectrum()}
 });
 const el=$('sCanvas');
 let raf=0;
 function redraw(){
  if(raf)return;
  raf=requestAnimationFrame(()=>{raf=0;if(tick>=0)spectrum(tick)})
 }
 const point=e=>cmp(e.offsetX,pointerAxis.x,pointerAxis.x+pointerAxis.w);
 el.onpointerdown=e=>{
  if(!pointerAxis||e.button!==0||bar)return;
  const x=point(e);drag={a:x,b:x,moved:false};el.setPointerCapture(e.pointerId)
 };
 el.onpointermove=e=>{
  if(!pointerAxis)return;
  tip=point(e);
  if(drag){drag.b=tip;drag.moved=Math.abs(drag.a-tip)>5}
  redraw()
 };
 el.onpointerup=e=>{
  if(!drag)return;
  const d=drag;drag=null;
  if(!d.moved)return;
  const hz=px=>+(Hz(fit((px-pointerAxis.x)/pointerAxis.w))).toFixed(2);
  const lo=hz(Math.min(d.a,d.b)),hi=hz(Math.max(d.a,d.b));
  if(hi-lo>=1){if(!detailed())openMeter('freq');setRange(lo,hi)}
  else redraw()
 };
 el.onpointercancel=()=>{drag=null;tip=null;$('spTip').hidden=true;redraw()};
 el.onpointerleave=()=>{if(!drag&&tip!=null){tip=null;$('spTip').hidden=true;redraw()}};
 el.title='Drag to zoom into a range · Double-click for detailed view'
}

