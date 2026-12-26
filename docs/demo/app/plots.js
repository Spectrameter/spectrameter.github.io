"use strict";
const $=id=>document.getElementById(id);
const icon=content=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+content+'</svg>';
const parts=['freq','space','vol','flow','loud'],names=['Waterfall','Waveform','Spectrogram'],numbers=['Integrated','Short-term','Momentary'],cmp=(a,lo=0,hi=1)=>Math.max(lo,Math.min(a,hi)),num=(v,p=1)=>v===-Infinity?'−∞':!Number.isFinite(v)?'—':v.toFixed(p).replace('-','−'),rgba=(hex,a)=>hex+Math.round(cmp(a)*255).toString(16).padStart(2,'0');
const noiseV=i=>{const x=Math.sin(i*89.19+1.7)*9133.426;return x-Math.floor(x)};
const expan=icon('<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>'),shrink=icon('<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>');
// Shared spectral material palettes: body, secondary, accent, deep ink, fine highlight.
const dropLooks=[
 {name:'Solar Flare',ko:'Solar Flare',colors:['#ff4218','#bc102d','#ffc43d','#160308','#fff0bb']},
 {name:'Acid Jade',ko:'Acid Jade',colors:['#b4ff23','#00b56f','#20ead2','#02170f','#e9ffd0']},
 {name:'Electric Orchid',ko:'Electric Orchid',colors:['#8b32ff','#e62ccf','#ff77bb','#11051f','#f3dfff']},
 {name:'Glacier',ko:'Glacier',colors:['#1679ff','#0a3aaf','#51e2ff','#020c23','#d9fbff']},
 {name:'Liquid Gold',ko:'Liquid Gold',colors:['#f0b32d','#ae6410','#ffe184','#170f03','#fff5d9']},
 {name:'Platinum',ko:'Platinum',colors:['#b9c6d2','#596777','#eef3f7','#080c13','#ffffff']},
 {name:'Crimson Rose',ko:'Crimson Rose',colors:['#f81768','#9a082f','#ff9eaa','#20030c','#ffe5d8']},
 {name:'Cobalt Ember',ko:'Cobalt Ember',colors:['#226bff','#082d9f','#ff8a20','#03091e','#dceaff']}
];
const dropRGB=dropLooks.map(p=>p.colors.map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)));
const mixRGB=(a,b,t)=>{let A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),ans=0;for(const k of [16,8,0])ans|=Math.round(((A>>k)&255)*(1-t)+((B>>k)&255)*t)<<k;return '#'+ans.toString(16).padStart(6,'0')};
// A colour as lightness, chroma and hue (OKLCH), and back, with as much chroma as the screen can show.
const lch=v=>{
 const n=parseInt(v.slice(1,7),16),[r,g,b]=[n>>16,n>>8&255,n&255].map(x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 const A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;
 return [.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(A,B),Math.atan2(B,A)]
};
const hexLCH=(L,C,h)=>{
 for(;;C=Math.max(0,C-.004)){
  const A=C*Math.cos(h),B=C*Math.sin(h),l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;
  const v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
  if(!C||v.every(x=>x>-.001&&x<1.001))return '#'+v.map(x=>Math.round(255*((x=fit(x))<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)).toString(16).padStart(2,'0')).join('')
 }
};
// The colours of a drawing in the family of another: `from` takes the hue of `to`, and the others stay within 40 degrees of it.
// Grey stays grey, and everything keeps its lightness, so light and shade read as before. Gold turns less towards green, where it goes olive.
const dyer=(from,to)=>{
 const [,C0,h0]=lch(from),[,C1,h1]=lch(to),much=Math.min(1.5,C1/Math.max(.05,C0)),gold=h1>1.2&&h1<2,known=new Map();
 return v=>{
  let q=known.get(v);if(q)return q;
  const [L,C,h]=lch(v),turn=.7*Math.sin(h-h0);
  q=C<.03?v:hexLCH(L,C*much,h1+(gold&&turn>0?.3*turn:turn))+v.slice(7);known.set(v,q);return q
 }
};
function strokePts(c,pts,color,l=1){
 if(!pts.length)return;
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let k=1;k<pts.length;k++)c.lineTo(pts[k][0],pts[k][1]);c.strokeStyle=color;c.lineWidth=l;c.stroke()
}
function polygon(c,arr,paint){
 c.beginPath();c.moveTo(...arr[0]);for(let i=1;i<arr.length;i++)c.lineTo(...arr[i]);c.closePath();c.fillStyle=paint;c.fill()
}
function clipBox(c,b){c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip()}
function aura(c,x,y,r,col,opacity){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,opacity));g.addColorStop(.38,rgba(col,opacity*.44));g.addColorStop(1,rgba(col,0));fill(c,x-r,y-r,2*r,2*r,g)
}
const fs=()=>bar?10.5:cmp(innerWidth*.0095,11,16);
// Keep DOM reads together. Text updates and a canvas resize can otherwise
// cause the grid to reflow again before every subsequent instrument.
const plotIDs=['artCanvas','sCanvas','fieldCanvas','levelsCanvas','luPlot','luFace','corFace','flowCanvas'];
function measurePlots(){
 for(const id of plotIDs){
  const el=$(id);el.plotW=el.clientWidth;el.plotH=el.clientHeight
 }
}
function surface(id){
 let el=$(id),w=el.plotW??el.clientWidth,h=el.plotH??el.clientHeight,c=el.getContext('2d'),d=Math.min(devicePixelRatio,browsing&&!document.body.dataset.detail?1.25:2);
 let x=Math.round(w*d),y=Math.round(h*d);
 if(el.width!==x||el.height!==y){el.width=x;el.height=y}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';c.textBaseline='middle';c.font=skin===7?(bar?'10px Menlo,monospace':'12px Menlo,monospace'):skin===5?(bar?'10px Menlo,monospace':'11px Menlo,monospace'):'450 '+fs()+'px "Helvetica Neue",Arial,sans-serif';return {w,h,c};
}
function txt(c,s,x,y,align='center',col=sub){c.textAlign=align;c.fillStyle=col;c.fillText(s,x,y)}
function seg(c,x,y,a,b,col=grid,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=l;c.strokeStyle=col;c.stroke()}
function fill(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function fade(c,x,y,u,v,st){let g=c.createLinearGradient(x,y,u,v);for(let [i,col] of st)g.addColorStop(i,col);return g}
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,6.284);c.fillStyle=col;c.fill()}
function fit(v){return Math.max(0,Math.min(1,v))}
// A part that stands still is painted once, at the size and place it is shown, and copied from then
// on. `x,y,w,h` is its box in the units of `c`; `dx,dy` move it by whole pixels. The first time it
// goes straight onto `c`: while a window is being resized no copy would be used twice.
const plates=new Map(),shown=new Set(),rack=document.createElement('div');let platePixels=0;
// Lettering takes its smoothing from the page, so a copy has to be part of it.
rack.hidden=true;document.body.append(rack);
function painted(name,W,H,a,d,e,f,paint,solid){
 const key=[name,W,H,a,d,e,f].join();
 let el=plates.get(key);
 if(el)plates.delete(key);
 else{
  el=document.createElement('canvas');el.width=Math.max(1,W);el.height=Math.max(1,H);platePixels+=el.width*el.height;rack.append(el);
  const q=el.getContext('2d',{alpha:!solid});q.setTransform(a,0,0,d,e,f);paint(q)
 }
 plates.set(key,el);
 for(const [old,sheet] of plates){if(platePixels<=16e6||sheet===el)break;platePixels-=sheet.width*sheet.height;plates.delete(old);sheet.remove()}
 return el
}
function plate(c,name,x,y,w,h,paint,dx=0,dy=0,solid=false){
 const m=c.getTransform(),X=Math.floor(m.a*x+m.e),Y=Math.floor(m.d*y+m.f),px=Math.round(dx*m.a),py=Math.round(dy*m.d);
 const at=[name,Math.ceil(m.a*(x+w)+m.e)-X,Math.ceil(m.d*(y+h)+m.f)-Y,m.a,m.d,m.e-X,m.f-Y],key=at.join();
 c.save();
 if(shown.has(key)){c.setTransform(1,0,0,1,0,0);c.drawImage(painted(...at,paint,solid),X+px,Y+py)}
 else{
  if(shown.size>999)shown.clear();
  shown.add(key);c.translate(px/m.a,py/m.d);c.lineCap='butt';c.lineJoin='miter';paint(c)
 }
 c.restore()
}
// An empty canvas gives its memory back now, a dropped one whenever the page next cleans up.
function dropPlates(){for(const el of plates.values())el.width=0;plates.clear();shown.clear();rack.replaceChildren();platePixels=0;pen.forget()}
// A picture of the last `span` seconds moves left by whole columns. What is drawn stays on a strip
// that runs in a circle, so a frame adds only the columns that are new or were not complete yet.
// `draw(g,from,at,cols,layer,first)` paints columns `from` to `cols`, column j at x = at(j) in the units of
// `c`; column j is number first+j since the sound began. Shapes `grain` columns wide are redrawn whole.
const strips=new Map();
function strip(c,name,key,x,y,w,h,span,now,draw,layers=1,grain=1,lap=0){
 const m=c.getTransform(),k=Math.max(1,Math.round(m.a)),X=Math.round(x*m.a+m.e),Y=Math.floor(y*m.d+m.f),H=Math.ceil((y+h)*m.d+m.f)-Y;
 const cols=Math.max(1,Math.ceil(w*m.a/k-1e-6)),ring=cols+8,step=span/cols,end=Math.ceil(now/step),first=end-cols;
 const id=[key,k,m.a,m.d,H,m.f-Y,cols,span,layers,grain].join();
 let s=strips.get(name);
 if(!s){strips.set(name,s={el:document.createElement('canvas')});s.g=s.el.getContext('2d')}
 const {el,g}=s,kept=s.id===id&&end>=s.end&&s.end>first,from=kept?Math.max(first,Math.floor((s.end-3-Math.ceil(.005/step))/grain)*grain-lap):first;
 if(s.id!==id){el.width=ring*k;el.height=H*layers;s.id=id}
 // The runs of columns that lie side by side on the strip.
 const runs=(a,b)=>{const i=(a%ring+ring)%ring,n=Math.min(b-a,ring-i);return n<b-a?[[a,i,n],[a+n,0,b-a-n]]:[[a,i,n]]};
 for(let l=0;l<layers;l++)for(const [a,i,n] of runs(from,end)){
  g.setTransform(1,0,0,1,0,0);g.clearRect(i*k,l*H,n*k,H);
  g.save();g.beginPath();g.rect(i*k,l*H,n*k,H);g.clip();
  g.setTransform(m.a,0,0,m.d,(i-a+first)*k-X+m.e,l*H-Y+m.f);
  draw(g,Math.max(0,from-2-lap-first),j=>(X+j*k-m.e)/m.a,cols,l,first);g.restore()
 }
 s.end=end;
 const copy=(to,X,Y,layer)=>{for(const [a,i,n] of runs(first,end))to.drawImage(el,i*k,layer*H,n*k,H,X+(a-first)*k,Y,n*k,H)};
 return {
  show(layer=0){c.save();c.setTransform(1,0,0,1,0,0);copy(c,X,Y,layer);c.restore()},
  // The strip as a stencil for paint that stays where it is while the shape moves through it.
  // `paint` clips each part it fills: the rest of what it could reach is wiped.
  tint(paint,layer=0){
   const W=cols*k;
   if(!stencil){stencil=document.createElement('canvas').getContext('2d')}
   const q=stencil,sheet=q.canvas;
   q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';
   if(sheet.width!==W||sheet.height!==H){sheet.width=W;sheet.height=H}else q.clearRect(0,0,W,H);
   copy(q,0,0,layer);
   q.globalCompositeOperation='source-in';q.setTransform(m.a,0,0,m.d,m.e-X,m.f-Y);paint(q);
   c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(sheet,X,Y);c.restore()
  }
 }
}
let stencil;
// Automatic size: -18 LUFS momentary or louder fills the circle (players level music to
// about -14), and quieter sound such as a call shrinks by its own level.
function loudSize(){
 const lufs=state.relative?frames[tick]?.stats[2]:0;
 return lufs< -18?10**((lufs+18)/20):1
}
function polarRadius(v){
 return loudSize()*(state.display===2?Math.sqrt(fit(v)):state.display?fit(v):fit(1+20*Math.log10(Math.max(v,1e-10))/36))
}
const angles=Array.from({length:181},(_,i)=>[Math.sin((i-90)*Math.PI/180),-Math.cos((i-90)*Math.PI/180)]);
function fieldView(){
 return state.scope===0&&state.peakField?8:state.scope===0&&state.fftField?7:state.scope===0&&state.rays?4:state.scope===1&&state.linkDots?5:state.scope===0&&state.styled?6:[0,2,1][state.scope]
}
function setFieldView(i){
 if(i===3){change('depth',!state.depth);return}
 if(![0,1,2,4,5,6,7,8].includes(i))return;
 if(i===0||i===4||i===7){state.detector=1;state.display=i===7?1:2}
 state.peakField=i===8;
 if(i===8)state.detector=0;
 state.fftField=i===7;
 state.styled=i===6;state.rays=i===4;state.linkDots=i===5;
 change('scope',[0,2,1,0,0,1,0,0,0][i])
}
// The packet carries (rmsR - rmsL) / (rmsR + rmsL) for the selected band.
function balanceText(pan){
 if(!Number.isFinite(pan))return '—';
 const p=Math.abs(pan),side=pan<0?'L':'R';
 if(p>=1)return side+' only';
 const db=20*Math.log10((1+p)/(1-p));
 return db<.05?'C':side+' '+num(db)+' dB'
}
function sideMidText(q){
 if(!Number.isFinite(q.corr)||!Number.isFinite(q.pan))return '—';
 // 2LR / (L² + R²) from the same channel moments as the correlation.
 const p=q.pan*q.pan,u=q.corr*(1-p)/(1+p);
 if(Math.abs(u)>=1)return u>0?'−∞ dB':'+∞ dB';
 const v=10*Math.log10((1-u)/(1+u));
 return (v>=.05?'+':'')+num(v)+' dB'
}
// The canvases of a skin's own frame, of the analyzer page and of the enlarged views.
const small=(w,h)=>bar||w<250||h<118;
function levels(n){
 const {w,h,c}=surface('levelsCanvas'),{stats:f,extra}=frames[n];let tp=-Infinity;
 setText('peakLabel',analyzer?'Max true peak':'True peak');
 for(let i=windowStart(n,1);i<=n;i++)tp=Math.max(tp,frames[i].stats[5]);
 setText('peakNum',num(analyzer?Math.max(extra[1],extra[2]):tp));$('peakNum').parentElement.title=analyzer?'':'Maximum true peak over 1 second';
 const v=state.level===2?6:8;
 if(analyzer)setText('lrSummary',(v===6?'Peak · dBFS':'RMS '+state.rmsTime+' ms')+'\n'+num(f[v])+'   '+num(f[v+1]));
 if(w>=30&&h>=22)cells.draw('vol',c,0,0,w,h,{bare:true,mini:small(w,h)})
}
function loud(n){
 const f=frames[n].stats,m=state.primary,face=surface('luFace');
 setText('primaryTag',numbers[m]);setText('lu',num(f[m]));
 let others=[2,1,0].filter(x=>x!==m);
 for(let i=0;i<2;i++){setText('l'+(i+1),(bar&&innerWidth<2150||$('luPlot').plotW<194)?['I','S','M'][others[i]]:numbers[others[i]]);setText('v'+(i+1),num(f[others[i]]))}
 const lra=!Number.isFinite(f[3])||f[3]<0?'—':num(f[3]);
 if($('v3').dataset.value!==lra){$('v3').dataset.value=lra;$('v3').innerHTML=lra==='—'?lra:lra+' <em>LU</em>'}
 if(face.w>=40&&face.h>=16)cells.draw('loud',face.c,0,0,face.w,face.h,{bare:true,mini:small(face.w,face.h*2)});
 const {w,h,c}=surface('luPlot');
 if(w>=30&&h>=14)cells.draw('history',c,0,0,w,h,{bare:true,mini:small(w,h)})
}
function field(n){
 const {w,h,c}=surface('fieldCanvas'),D=fieldData(n),active=D.max>1e-8&&D.db>=state.gate;
 const corr=active?D.corr:NaN,valid=Number.isFinite(corr);
 setText('corTxt',valid?(corr>0?'+':'')+num(corr,2):'—');
 setText('stereoRead',active?balanceText(D.pan):'—');
 const line=surface('corFace');
 if(line.w>=40&&line.h>=8)cells.draw('line',line.c,0,0,line.w,line.h,{bare:true,mini:line.h<18,v:corr});
 if(w>=20&&h>=20)cells.draw('space',c,0,0,w,h,{bare:true,mini:small(w,h)})
}
function hueStops(){
 return skinTone().ramp
}
function bandColors(){return state.light?['#7643c2','#bd6414','#128373','#3062ad']:['#b991ff','#ffac5e','#49ebac','#60bdff']}
// The colours of the curve as a small picture stretched over the plot. WebKit turns every line
// stroked with a gradient into a clip shape first, about eight times the work of the line itself.
const colorSheets=new Map();
function spectrumColors(c,b){
 const bands=state.colorScale===2,stops=bands?bandColors():hueStops(),W=bands?2048:1,H=bands?1:512;
 const e=bands?[0,fit(F(60)),fit(F(250)),fit(F(4000)),1]:[(state.hotDB-60)/state.floor,state.hotDB/state.floor],key=[...stops,...e].join();
 let sheet=colorSheets.get(key);
 if(!sheet){
  const tile=document.createElement('canvas');tile.width=W;tile.height=H;
  const t=tile.getContext('2d'),g=bands?t.createLinearGradient(0,0,W,0):t.createLinearGradient(0,H*e[0],0,H*e[1]);
  if(bands)for(let i=0;i<4;i++){g.addColorStop(e[i],stops[i]);g.addColorStop(e[i+1],stops[i])}
  else stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
  fill(t,0,0,W,H,g);
  sheet=c.createPattern(tile,'repeat');
  if(colorSheets.size>=8)colorSheets.delete(colorSheets.keys().next().value);
  colorSheets.set(key,sheet)
 }
 sheet.setTransform(new DOMMatrix([b.w/W,0,0,b.h/H,b.x,b.y]));return sheet
}
function setGlyph(el,markup){
 if(el.currentMarkup!==markup){el.innerHTML=markup;el.currentMarkup=markup}
}
function setText(id,v){const el=$(id);if(el.textContent!==v)el.textContent=v}
function setupMeters(){
 for(let [k,label] of [['space','Stereo field'],['freq','Spectrum']]){
  const open=()=>openMeter(k);
  $(k+'Zoom').onclick=open;$(k+'Zoom').title=label+' Expand / collapse';
  $(k==='space'?'fieldCanvas':'sCanvas').ondblclick=e=>{
   if(k==='freq'&&pointerAxis&&e?.offsetY>pointerAxis.y+pointerAxis.h){setRange(20,20000);return}
   open()
  }
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){escapeView()}});
 $('scopeBtns').onclick=e=>{if(e.target.dataset.id!=null)setFieldView([0,2,1][+e.target.dataset.id])};

 $('fieldView').onchange=e=>{setFieldView(+e.target.value);e.target.blur()};
 $('colorBtn').onclick=()=>change('colorScale',(state.colorScale+1)%3);
 $('holdBtn').onclick=()=>change('hold',!state.hold);


}
function syncMeters(){
 syncSpectrum();
 $('fieldView').value=String(fieldView());
 [...$('scopeBtns').children].forEach((el,i)=>el.setAttribute('aria-pressed',Number(el.dataset.id)===state.scope));
 for(let k of ['hold'])$(k+'Btn').setAttribute('aria-pressed',state[k]);
 $('holdBtn').disabled=state.mode===2;
 setText('detector',state.scope===0?['Peak','RMS','Env'][state.detector]+' ▾':'Settings ▾');
 $('colorBtn').textContent=['Skin','Intensity','Band'][state.colorScale];
 $('colorBtn').setAttribute('aria-pressed',state.colorScale!==0);
 let k=state.hotDB;
 const stops=hueStops();
 setGlyph($('scaleBtn'),state.colorScale===1?num(k-60,0)+' <i style="background:linear-gradient(90deg,'+stops.join(',')+')"></i> '+num(k,0)+' dBFS':state.colorScale===2?['Sub','Low','Mid','High'].map((s,i)=>'<b style="color:'+bandColors()[i]+'">'+s+'</b>').join(' '):'Color settings ▾');
 for(let k of ['space','freq'])setGlyph($(k+'Zoom'),document.body.dataset.detail===k?shrink:expan)
}
