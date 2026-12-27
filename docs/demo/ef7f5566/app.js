'use strict';
// The page of the app talks to its native side. Here that side is the site around this frame.
window.nativeInspector=true;
window.webkit={messageHandlers:{scope:{postMessage:m=>parent.heard?.(window,m)}}};

"use strict";
// Colour sets a skin can wear in place of its own. The ground, the ink and the small print stay the skin's. Strict JSON for the native side, which names them (SkinTint).
const skinTints={
"1":{"dark":{"a":"#72e1ca","b":"#8eafbe","hot":"#edd19b","ramp":["#587887","#6ca99f","#75d6c2","#acf7d9","#f5d095"]},"light":{"a":"#036755","b":"#225f7e","hot":"#884d01","ramp":["#51969a","#1f8275","#036755","#004030","#884d01"]}},
"2":{"dark":{"a":"#6ce182","b":"#70b8dd","hot":"#f4cc64","ramp":["#216b55","#32a069","#6ce182","#d8f4aa","#f4cc64"]},"light":{"a":"#026a2e","b":"#1c5c8c","hot":"#8f4802","ramp":["#5e957d","#2d8152","#026a2e","#124317","#8f4802"]}},
"3":{"dark":{"a":"#67d5f5","b":"#ae97eb","hot":"#febb71","ramp":["#4d5c99","#3a8fd2","#67d5f5","#c5f6f8","#febb71"]},"light":{"a":"#006086","b":"#603aa2","hot":"#964101","ramp":["#698dbb","#3077ad","#006086","#003a54","#964101"]}},
"4":{"dark":{"a":"#6ea8ff","b":"#67d2cc","hot":"#ffbb69","ramp":["#5156af","#486fda","#6ea8ff","#b5e2fd","#ffbb69"]},"light":{"a":"#1148b3","b":"#056662","hot":"#964101","ramp":["#7d82c5","#4764c2","#1148b3","#092a6c","#964101"]}},
"5":{"dark":{"a":"#bc9cfe","b":"#56cde3","hot":"#fbc36f","ramp":["#6250b2","#835ed8","#bc9cfe","#efd7ff","#fbc36f"]},"light":{"a":"#6330b0","b":"#04617c","hot":"#8f4802","ramp":["#8b80ca","#7657c1","#6330b0","#3e176f","#8f4802"]}},
"6":{"dark":{"a":"#ff98ca","b":"#8bb1f7","hot":"#f4da70","ramp":["#794d9d","#c051af","#ff98ca","#fedade","#f4da70"]},"light":{"a":"#a51069","b":"#2b4aa4","hot":"#7a5604","ramp":["#a577ba","#ad4193","#a51069","#61073f","#7a5604"]}},
"7":{"dark":{"a":"#fe6c66","b":"#6ac5e8","hot":"#f9d460","ramp":["#9b4251","#c53443","#fe6c66","#fec7a2","#f9d460"]},"light":{"a":"#a50e19","b":"#02578b","hot":"#795702","ramp":["#bd6f7b","#b93d46","#a50e19","#5f120e","#795702"]}},
"8":{"dark":{"a":"#fe9d4a","b":"#5fc9d9","hot":"#fe677e","ramp":["#895140","#bd6533","#fe9d4a","#fee29f","#fe677e"]},"light":{"a":"#934302","b":"#005f75","hot":"#a50037","ramp":["#a97f5e","#a35d2e","#934302","#552609","#a50037"]}},
"9":{"dark":{"a":"#eec55e","b":"#86b0ed","hot":"#ff7455","ramp":["#795a31","#af8433","#eec55e","#faefc2","#ff7455"]},"light":{"a":"#745501","b":"#2a4b96","hot":"#a52014","ramp":["#9b8757","#8c6c1f","#745501","#473100","#a52014"]}},
"10":{"dark":{"a":"#e4e4e4","b":"#989898","hot":"#ffbc64","ramp":["#5f5f5f","#7a7a7a","#b1b1b1","#e8e8e8","#ffbc64"]},"light":{"a":"#222222","b":"#5d5d5d","hot":"#934302","ramp":["#8a8a8a","#696969","#424242","#1b1b1b","#934302"]}}
};
// One palette per skin, for a dark and a light ground. Every meter, window and the native toolbar reads this table.
// Keep the object strict JSON: Sources/AfterglowView.swift parses the same lines. ramp = quiet to loud.
const skinTones={
"17":{"dark":{"bg":"#111419","ink":"#edf1f3","sub":"#b4bfc7","a":"#72e1ca","b":"#8eafbe","hot":"#edd19b","ramp":["#587887","#6ca99f","#75d6c2","#acf7d9","#f5d095"]},"light":{"bg":"#f6f8f9","ink":"#17242b","sub":"#4c5f69","a":"#0f7f6b","b":"#3f6f85","hot":"#a06019","ramp":["#7391a0","#3f8f88","#0f7f6b","#8f6c12","#b8561a"]}},
"11":{"dark":{"bg":"#101113","ink":"#f3f4f6","sub":"#a2a5ae","a":"#bcb4ff","b":"#8f95a6","hot":"#f2c98f","ramp":["#5b53b4","#7f72e6","#a89cff","#d9d3ff","#fffaf0"]},"light":{"bg":"#f1ecdf","ink":"#1d1c1f","sub":"#5c574f","a":"#4b4678","b":"#6e6858","hot":"#b03a1a","ramp":["#8d877e","#6d6872","#4b4678","#262430","#b03a1a"]}},
"2":{"dark":{"bg":"#101830","ink":"#eff7ff","sub":"#a0b6db","a":"#97c6ff","b":"#ad8dfa","hot":"#ff9ed8","ramp":["#675ad7","#5e99fb","#87ecff","#f1b0ff","#ffecff"]},"light":{"bg":"#e6eaf1","ink":"#1d2733","sub":"#4e5966","a":"#456079","b":"#825980","hot":"#b3285f","ramp":["#6f849a","#5a7891","#456079","#8a5f88","#b3285f"]}},
"10":{"dark":{"bg":"#141515","ink":"#f3ecdb","sub":"#b9b8b0","a":"#f0c68b","b":"#c3c7c6","hot":"#ff7a3d","ramp":["#7d4b35","#a8623c","#cf8a55","#f0c68b","#ff7a3d"]},"light":{"bg":"#dcdedb","ink":"#1d2020","sub":"#4a4f4d","a":"#7a4320","b":"#3f5963","hot":"#a63407","ramp":["#94694f","#7e4c30","#673820","#9a4413","#c23d08"]}},
"13":{"dark":{"bg":"#141b1f","ink":"#fff1d5","sub":"#cfc7b3","a":"#ffa63f","b":"#66dcc6","hot":"#ff6139","ramp":["#2c8a80","#56cdb8","#ffd65c","#ffa63f","#ff6139"]},"light":{"bg":"#f4ebd7","ink":"#2a2824","sub":"#5f584a","a":"#aa4d08","b":"#0e7567","hot":"#c4281f","ramp":["#4d9c8f","#14857a","#a97a0a","#cc5c12","#c4281f"]}},
"7":{"dark":{"bg":"#0b2338","ink":"#f8ebcc","sub":"#a3c8ce","a":"#a7dccc","b":"#56afbf","hot":"#ff8a61","ramp":["#2f7d9e","#56afbf","#a7dccc","#fff2ce","#ff8a61"]},"light":{"bg":"#fcf1d7","ink":"#102f49","sub":"#36576b","a":"#1a5e82","b":"#0f786f","hot":"#bf401b","ramp":["#5b7ba3","#16879b","#0f6b86","#d0661c","#ca3617"]}},
"6":{"dark":{"bg":"#122126","ink":"#f2eee4","sub":"#a9b7bf","a":"#dfdacd","b":"#7fa3c4","hot":"#ef6548","ramp":["#63727c","#8d9ba3","#c3cace","#f2eee4","#ef6548"]},"light":{"bg":"#ecece3","ink":"#1b1e21","sub":"#565c5f","a":"#24282b","b":"#40678c","hot":"#b8281c","ramp":["#8c9294","#666d70","#3a4043","#1b1e21","#b8281c"]}},
"14":{"dark":{"bg":"#11231f","ink":"#f0efdf","sub":"#b0c8b9","a":"#8fcaa9","b":"#d9c284","hot":"#f0785a","ramp":["#4d7a6c","#74a68f","#a9d0b5","#eee6cd","#f0785a"]},"light":{"bg":"#ebe6d1","ink":"#1c332b","sub":"#4c6055","a":"#27694f","b":"#37658c","hot":"#b5381f","ramp":["#75967f","#4f8a6d","#27694f","#1b4238","#b5381f"]}},
"9":{"dark":{"bg":"#121d39","ink":"#e6edff","sub":"#b7c8ea","a":"#66dbc4","b":"#89a9f0","hot":"#ffd586","ramp":["#765cb2","#678ee1","#4db6da","#66dbc4","#ffd586"]},"light":{"bg":"#e4ebf7","ink":"#1b2547","sub":"#46557f","a":"#0c766f","b":"#4a5fc4","hot":"#af431d","ramp":["#7a63bd","#4a6fd0","#1b7fa3","#0c766f","#b8471f"]}},
"4":{"dark":{"bg":"#171f2b","ink":"#f3f2ee","sub":"#bdc7d6","a":"#58aee6","b":"#f0bf45","hot":"#f0694c","ramp":["#3a7cc4","#2fa08c","#e3b93c","#ee8a35","#ee5a43"]},"light":{"bg":"#fbfaf3","ink":"#162232","sub":"#435464","a":"#1f6db3","b":"#a8620c","hot":"#c23a2c","ramp":["#2a6db0","#1f8a77","#b07f0a","#d2611a","#c93a2c"]}},
"5":{"dark":{"bg":"#202126","ink":"#fff3d8","sub":"#d8cbb2","a":"#7fb0e6","b":"#edba59","hot":"#ee7a55","ramp":["#6ca1d6","#699f94","#dec99d","#edba59","#e07b57"]},"light":{"bg":"#f5ebd6","ink":"#1b191a","sub":"#605746","a":"#214b82","b":"#8c6009","hot":"#9c2a1c","ramp":["#214b82","#458579","#a8760c","#cf5939","#9c2a1c"]}},
"8":{"dark":{"bg":"#07141b","ink":"#f8ead0","sub":"#c9bda2","a":"#f0bf5e","b":"#5f9ff5","hot":"#f2607a","ramp":["#8a66e0","#4a8cf0","#24b48e","#f2b740","#f2536c"]},"light":{"bg":"#ebe7dd","ink":"#1c2429","sub":"#575244","a":"#865700","b":"#2560c4","hot":"#b8243f","ramp":["#6a45b8","#2560c4","#0f7a5f","#8f5f00","#b8243f"]}},
"12":{"dark":{"bg":"#0a0d13","ink":"#eef6f1","sub":"#a6baba","a":"#8fd3c6","b":"#8d8ac6","hot":"#ffb070","ramp":["#6a67ad","#4f97a3","#8fd3c6","#f2ecd3","#ffb070"]},"light":{"bg":"#eff4f3","ink":"#16232a","sub":"#4b5d64","a":"#1f7a6c","b":"#6560b0","hot":"#a1560f","ramp":["#8481c4","#4a8f9e","#1f7a6c","#145c55","#a1560f"]}},
"20":{"dark":{"bg":"#0a1128","ink":"#f0fff4","sub":"#a9b9da","a":"#5fe89b","b":"#8f7ff5","hot":"#ff8fbd","ramp":["#5f55cf","#3f8be6","#2fc9c0","#7ff09a","#eefa8c"]},"light":{"bg":"#eef2fb","ink":"#14203f","sub":"#4a5877","a":"#0a7a52","b":"#5b4fc4","hot":"#b32a6b","ramp":["#8079d6","#3f7bd0","#0b8290","#0a7a52","#5a6f00"]}},
"15":{"dark":{"bg":"#190b2a","ink":"#fff0fb","sub":"#c8b2de","a":"#ec72d2","b":"#5cb2ea","hot":"#ffa25e","ramp":["#4f6fd0","#9a63e0","#ec72d2","#ffa9c9","#ffa25e"]},"light":{"bg":"#fbeef1","ink":"#2d1440","sub":"#684e78","a":"#b3268f","b":"#2466b0","hot":"#a3560a","ramp":["#5b7fd0","#7a4fc4","#b3268f","#c23a63","#a3560a"]}},
"16":{"dark":{"bg":"#0b0d2a","ink":"#ecfdff","sub":"#b7bedb","a":"#45dbe2","b":"#d767c0","hot":"#ffb054","ramp":["#6a55cf","#b04fb4","#45dbe2","#c9fbf4","#ffb054"]},"light":{"bg":"#e9f4f7","ink":"#0e2833","sub":"#3f5e6b","a":"#08748a","b":"#a8348f","hot":"#9a5a00","ramp":["#7a68cf","#a8348f","#08748a","#0f5f5c","#9a5a00"]}}
};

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
const onScale=v=>state.display===2?Math.sqrt(fit(v)):state.display?fit(v):fit(1+20*Math.log10(Math.max(v,1e-10))/36);
function polarRadius(v){
 return loudSize()*onScale(v)
}
const angles=Array.from({length:181},(_,i)=>[Math.sin((i-90)*Math.PI/180),-Math.cos((i-90)*Math.PI/180)]);
function fieldView(){
 return state.scope===0&&state.peakField?8:state.scope===0&&state.fftField?7:state.scope===0&&state.rays?4:state.scope===1&&state.linkDots?5:state.scope===0&&state.styled?6:[0,2,1][state.scope]
}
function setFieldView(i){
 if(i===3){change('depth',!state.depth);return}
 if(![0,1,2,4,5,6,7,8].includes(i))return;
 if(i===0||i===4||i===7||i===8){state.detector=i===8?0:1;state.display=i===7?1:2}
 state.peakField=i===8;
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
// Where colour tells the strong notes (`mild`), their hue is left to them: a loud level keeps the last colour that is not like it.
const mildStops=new WeakMap();
function hueStops(mild){
 const {ramp,hot}=skinTone();if(!mild)return ramp;
 if(!mildStops.has(ramp)){
  const h=lch(hot)[2],like=v=>{const [,C,k]=lch(v);return C>.05&&Math.cos(k-h)>.89};let last;
  mildStops.set(ramp,ramp.map((v,i)=>i>2&&like(v)?last:last=v))
 }
 return mildStops.get(ramp)
}
function bandColors(){return state.light?['#7643c2','#bd6414','#128373','#3062ad']:['#b991ff','#ffac5e','#49ebac','#60bdff']}
// The colours of the curve as a small picture stretched over the plot. WebKit turns every line
// stroked with a gradient into a clip shape first, about eight times the work of the line itself.
const colorSheets=new Map();
function spectrumColors(c,b,mild){
 const bands=state.colorScale===2,stops=bands?bandColors():hueStops(mild),W=bands?2048:1,H=bands?1:512;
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
 const stops=hueStops(strongMode()===3);
 setGlyph($('scaleBtn'),state.colorScale===1?num(k-60,0)+' <i style="background:linear-gradient(90deg,'+stops.join(',')+')"></i> '+num(k,0)+' dBFS':state.colorScale===2?['Sub','Low','Mid','High'].map((s,i)=>'<b style="color:'+bandColors()[i]+'">'+s+'</b>').join(' '):'Color settings ▾');
 for(let k of ['space','freq'])setGlyph($(k+'Zoom'),document.body.dataset.detail===k?shrink:expan)
}

// Liquid — a continuous, music-sculpted chrome knot. Its only clock is integrated audio time.
const drawLiquid=(()=>{
 let surface=null,gl=null,program=null,mesh=null,count=0,failed=false,uniforms={},softMesh=null;
 const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
 const vert=`
 attribute vec2 uv;
 uniform float time,bass,mids,treble,hit,build,impact,heat,aspect,part;
 varying vec3 world,normal;
 mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
 mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
 mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
 vec3 center(float u){float r=.72+.22*cos(3.*u+time*.12);return vec3(r*cos(2.*u),r*sin(2.*u),.31*sin(3.*u+time*.12));}
 vec3 shape(vec2 q){
 float u=q.x,v=q.y;
 vec3 p=center(u),t=normalize(center(u+.003)-center(u-.003));
 vec3 b=normalize(cross(t,vec3(0.,0.,1.))),n=normalize(cross(b,t));
 float r=.235+.045*cos(3.*u+time*.23)+.042*bass+.035*hit+.035*impact;
 r*=1.-.24*build;
 r+=.015*mids*cos(6.*u+time*.6)+.006*treble*cos(9.*v+5.*u+time);
 p+=r*(cos(v)*b+sin(v)*n);
 p.xy*=1.+.085*bass+.10*impact;
 p.z*=1.+.25*mids;
 return rz(-.27+time*.055)*ry(.35+sin(time*.13)*.35)*rx(.45+sin(time*.19)*.15)*p;
 }
 void main(){
 vec3 p,n;
 if(part<.5){p=shape(uv);n=normalize(cross(shape(uv+vec2(.001,0.))-shape(uv-vec2(.001,0.)),shape(uv+vec2(0.,.001))-shape(uv-vec2(0.,.001))));}
 else{float i=part;float ang=i*2.399+time*.08;float rr=1.38+.13*sin(i*3.)+.25*impact+.09*heat;float size=.047+.025*(.5+.5*sin(i*7.))+.025*impact;
 n=vec3(cos(uv.x)*sin(uv.y*.5),cos(uv.y*.5),sin(uv.x)*sin(uv.y*.5));
 p=vec3(cos(ang)*rr,sin(ang)*rr*.80,.3*sin(ang*1.7))+n*size;
 }
 world=p;normal=n;
 float z=4.6-p.z;
 float framing=min(1.,aspect*1.05);
 gl_Position=vec4(p.x*2.85*framing/aspect,p.y*2.85*framing+.05,z*.95-1.,z);
 }`;
 const frag=`precision highp float;
 varying vec3 world,normal;
 uniform vec3 colorA,colorB,colorC;
 uniform float heat,impact,treble,night;
 vec3 environment(vec3 r){
 float y=r.y;
 vec3 c=mix(vec3(.60,.68,.75),vec3(.96,.98,1.),smoothstep(-.5,.8,y));
 c=mix(c,vec3(.93,.95,.98),.72*smoothstep(-.5,-.92,y));
 c=mix(c,vec3(.10,.15,.21),.82*exp(-pow((y+.20)/.12,2.)));
 c=mix(c,vec3(.025,.045,.067),.92*exp(-pow((r.x+.35+.18*y)/.16,2.))*smoothstep(-.8,.6,y));
 c+=vec3(.32,.30,.29)*exp(-pow((r.x-.48)/.095,2.))*smoothstep(-.6,.5,y);
 c+=vec3(.48)*pow(max(0.,dot(r,normalize(vec3(-.65,.75,1.)))),26.);
 c+=vec3(.55,.6,.63)*pow(max(0.,dot(r,normalize(vec3(.7,.25,1.)))),45.);
 vec3 tint=mix(vec3(.34,.86,.95),colorA,heat*.88);
 vec3 pink=mix(vec3(.98,.62,.78),colorB,heat*.85);
 vec3 gold=mix(vec3(1.,.80,.62),colorC,heat*.85);
 c=mix(c,tint,exp(-pow((r.x+r.z*.45-.05)/.20,2.))*.40);
 c=mix(c,pink,exp(-pow((y-.34+r.x*.30)/.13,2.))*.40);
 c=mix(c,gold,exp(-pow((y+.47-r.x*.2)/.095,2.))*.35);
 return c;
 }
 // The same sculpture in a dark blue room: tall cool lamps, a line of light at the horizon, coloured gels.
 vec3 midnight(vec3 r){
 float y=r.y;
 vec3 c=mix(vec3(.030,.042,.085),vec3(.34,.41,.56),smoothstep(-.35,.95,y));
 c+=vec3(.27,.36,.55)*exp(-pow((y+.08)/.15,2.));
 c=mix(c,vec3(.006,.010,.026),.92*exp(-pow((y+.36)/.12,2.)));
 c+=vec3(.95,.98,1.04)*exp(-pow((r.x+.35+.18*y)/.15,2.))*smoothstep(-.45,.6,y);
 c+=vec3(.74,.80,.96)*exp(-pow((r.x-.50)/.085,2.))*smoothstep(-.6,.5,y);
 c+=vec3(.75,.80,.95)*pow(max(0.,dot(r,normalize(vec3(-.65,.75,1.)))),26.);
 c+=vec3(.45,.55,.80)*pow(max(0.,dot(r,normalize(vec3(.7,.25,1.)))),45.);
 vec3 blue=mix(vec3(.24,.62,1.),colorA,heat*.88),pink=mix(vec3(1.,.42,.82),colorB,heat*.85),violet=mix(vec3(.52,.34,1.),colorC,heat*.85);
 c+=blue*exp(-pow((r.x+r.z*.45-.05)/.20,2.))*(.15+.25*heat);
 c+=pink*exp(-pow((y-.34+r.x*.30)/.11,2.))*(.24+.30*heat);
 c+=mix(vec3(.45,.52,.72),violet,.45+.4*heat)*exp(-pow((y+.68-r.x*.2)/.15,2.))*.62;
 return c;
 }
 void main(){
 vec3 n=normalize(normal),v=normalize(vec3(0.,0.,4.6)-world);if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n),col=night>.5?midnight(r):environment(r);
 float edge=pow(1.-max(0.,dot(v,n)),4.);
 col=night>.5?mix(col,vec3(.55,.72,1.),edge*.5):mix(col,vec3(.20,.27,.35),edge*.55);
 float shine=pow(max(0.,dot(reflect(-normalize(vec3(-.6,.8,1.)),n),v)),150.);
 col+=shine*vec3(1.,.98,.96)*.85;
 col*=.83+.17*max(0.,n.y);
 col=pow(max(col,vec3(0.)),vec3(.88));
 gl_FragColor=vec4(col,1.);
 }`;
 function init(){
 if(surface||failed)return;
 try{
 surface=document.createElement('canvas');gl=surface.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,depth:true});
 if(!gl){failed=true;return}
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;});
 surface.addEventListener('webglcontextrestored',()=>{surface=null;gl=null;failed=false;});
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 // The knot's topology never changes. Reuse shared vertices between triangles.
 const nu=240,nv=40,row=nv+1,points=new Float32Array((nu+1)*row*2);
 // The satellites occupy only a few pixels. Reuse every eighth meridian
 // and every other parallel instead of redrawing the 19,200-triangle knot.
 count=nu*nv*6;
 const triangles=new Uint16Array(count+30*20*6);
 let cursor=0;
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
  const k=i*row+j;
  points[2*k]=i*tau/nu;points[2*k+1]=j*tau/nv;
  if(i===nu||j===nv)continue;
  triangles[cursor++]=k;triangles[cursor++]=k+row;triangles[cursor++]=k+1;
  triangles[cursor++]=k+1;triangles[cursor++]=k+row;triangles[cursor++]=k+row+1
 }
 for(let i=0;i<nu;i+=8)for(let j=0;j<nv;j+=2){
  const k=i*row+j,next=k+8*row;
  triangles[cursor++]=k;triangles[cursor++]=next;triangles[cursor++]=k+2;
  triangles[cursor++]=k+2;triangles[cursor++]=next;triangles[cursor++]=next+2
 }
 mesh=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
 gl.useProgram(program);const loc=gl.getAttribLocation(program,'uv');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 for(let k of ['time','bass','mids','treble','hit','build','impact','heat','night','aspect','part','colorA','colorB','colorC'])uniforms[k]=gl.getUniformLocation(program,k);
 }catch(e){failed=true;gl=null;}
 }
 function palette(a){let p=[[.38,.80,.94],[.91,.52,.78],[1,.78,.59]];if(typeof dropRGB!=='undefined'&&typeof chosenDrop==='function'){let q=dropRGB[chosenDrop()];p=[q[0],q[1],q[2]]}return p}
 // A white floor by day, a midnight studio by night. The direct layer carries the same room as a CSS picture.
 const rooms={
  light:{wall:['#dfe5ec','#f7f9fb','#d3dae3'],glow:'255,255,255',shine:.9,floor:'38,52,72',shade:.36},
  dark:{wall:['#0e1630','#1b2850','#0c122a'],glow:'74,104,190',shine:.42,floor:'2,4,14',shade:.95}
 },room=()=>rooms[state.light?'light':'dark'];
 function background(c,w,h,a){
 const k=room();
 let g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,k.wall[0]);g.addColorStop(.48,k.wall[1]);g.addColorStop(1,k.wall[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 let glow=c.createRadialGradient(w*.38,h*.30,0,w*.48,h*.40,h*.76);glow.addColorStop(0,`rgba(${k.glow},${k.shine})`);glow.addColorStop(1,`rgba(${k.glow},0)`);c.fillStyle=glow;c.fillRect(0,0,w,h);
 const R=Math.min(w*.30,h*.34),y=h*.91;
 c.save();c.translate(w*.5,y);c.scale(1,.16);let sh=c.createRadialGradient(0,0,0,0,0,R*1.15);sh.addColorStop(0,`rgba(${k.floor},${k.shade})`);sh.addColorStop(.35,`rgba(${k.floor},${k.shade*.6})`);sh.addColorStop(1,`rgba(${k.floor},0)`);c.fillStyle=sh;c.fillRect(-R*1.2,-R*1.2,R*2.4,R*2.4);c.restore();
 }
 function backdrop(w,h){
 const id=[w,h,state.light].join();if(surface.room===id)return;surface.room=id;
 const k=room(),R=Math.min(w*.30,h*.34)*1.15;
 surface.style.background=`radial-gradient(${R}px ${R*.16}px at 50% 91%,rgba(${k.floor},${k.shade}),rgba(${k.floor},${k.shade*.6}) 35%,rgba(${k.floor},0)),radial-gradient(circle ${h*.76}px at 44% 36%,rgba(${k.glow},${k.shine}),rgba(${k.glow},0)),linear-gradient(170deg,${k.wall[0]},${k.wall[1]} 48%,${k.wall[2]})`
 }
 function fallback(c,w,h,a,p){
 // A software 3D mesh retains the sculpture and its reflected studio even without WebGL.
 let t=a.t||0,b=a.low||0,m=a.mid||0,hit=a.hit||0,slam=a.slam||0,heat=a.heat||0,build=a.rise||0;
 let nu=84,nv=24,scale=Math.min(h*.31,w*.30),verts=[],faces=[];
 const rot=(x,y,z)=>{let ax=.45+Math.sin(t*.19)*.15,ay=.35+Math.sin(t*.13)*.35,az=-.27+t*.055;let Y=y*Math.cos(ax)-z*Math.sin(ax),Z=y*Math.sin(ax)+z*Math.cos(ax);y=Y;z=Z;let X=x*Math.cos(ay)+z*Math.sin(ay);Z=-x*Math.sin(ay)+z*Math.cos(ay);x=X;z=Z;X=x*Math.cos(az)-y*Math.sin(az);Y=x*Math.sin(az)+y*Math.cos(az);return [X,Y,z]};
 const center=u=>{let r=.72+.22*Math.cos(3*u+t*.12);return [r*Math.cos(2*u),r*Math.sin(2*u),.31*Math.sin(3*u+t*.12)]};
 const norm=q=>{let l=Math.hypot(...q);return q.map(v=>v/l)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 for(let i=0;i<=nu;i++){
 let u=i*tau/nu,C=center(u),P=center(u+.003),Q=center(u-.003),T=norm(P.map((v,k)=>v-Q[k])),B=norm(cross(T,[0,0,1])),N=norm(cross(B,T));
 for(let j=0;j<=nv;j++){
 let v=j*tau/nv,r=(.235+.045*Math.cos(3*u+t*.23)+.042*b+.035*hit+.035*slam)*(1-.24*build)+.015*m*Math.cos(6*u+t*.6)+.006*(a.high||0)*Math.cos(9*v+5*u+t);
 let normal=rot(...B.map((q,k)=>q*Math.cos(v)+N[k]*Math.sin(v))),pos=C.map((q,k)=>q+r*(B[k]*Math.cos(v)+N[k]*Math.sin(v)));pos[0]*=1+.085*b+.10*slam;pos[1]*=1+.085*b+.10*slam;pos[2]*=1+.25*m;pos=rot(...pos);
 let z=4.6-pos[2],pers=4.6/z;verts.push({x:w*.5+pos[0]*scale*pers,y:h*.49-pos[1]*scale*pers,z:pos[2],n:normal});
 }
 }
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){let k=i*(nv+1)+j,vs=[verts[k],verts[k+nv+1],verts[k+nv+2],verts[k+1]];let n=norm(vs.reduce((s,v)=>s.map((q,k)=>q+v.n[k]),[0,0,0]));if(n[2]<-.12)continue;faces.push({vs,n,z:vs.reduce((s,v)=>s+v.z,0)/4})}
 faces.sort((a,b)=>a.z-b.z);
 const shade=n=>{let rx=2*n[0]*n[2],ry=2*n[1]*n[2],rz=2*n[2]*n[2]-1;
 let light=.72+.18*ry,dark=.76*Math.exp(-Math.pow((ry+.19)/.105,2)),black=.82*Math.exp(-Math.pow((rx+.35+.18*ry)/.16,2))*clamp((ry+.8)/1.4);
 let col=[light*.96,light,light*1.04].map(v=>v*(1-dark)*(1-black));
 if(!state.light){
  const bell=(v,s)=>Math.exp(-v*v/(s*s)),up=clamp((ry+.35)/1.3),near=clamp((ry+.5)/1.1);
  const lamp=bell(rx+.35+.18*ry,.15)*near+.8*Math.pow(Math.max(0,(-.65*rx+.75*ry+rz)/1.41),26),side=bell(rx-.5,.085)*near;
  const line=bell(ry+.08,.15),deep=1-.92*bell(ry+.36,.12),gel=[[.24,.62,1],[1,.42,.82],[.48,.44,.85]].map((q,i)=>q.map((v,k)=>v*(1-heat*.86)+p[i][k]*heat*.86));
  const s=[(.15+.25*heat)*bell(rx+rz*.45-.05,.2),(.24+.3*heat)*bell(ry-.34+rx*.3,.11),.62*bell(ry+.68-rx*.2,.15)];
  return [0,1,2].map(k=>{
   const v=([.03,.042,.085][k]+[.31,.368,.475][k]*up+[.27,.36,.55][k]*line)*deep+[.95,.98,1.04][k]*lamp+[.74,.8,.96][k]*side+gel[0][k]*s[0]+gel[1][k]*s[1]+gel[2][k]*s[2];
   return Math.round(clamp(Math.pow(v,.88))*255)
  })
 }
 let mix=(q,s)=>{col=col.map((v,k)=>v*(1-s)+q[k]*s)};
 mix([.34,.86,.95].map((v,k)=>v*(1-heat*.88)+p[0][k]*heat*.88),.40*Math.exp(-Math.pow((rx+rz*.45-.05)/.20,2)));
 mix([.98,.62,.78].map((v,k)=>v*(1-heat*.85)+p[1][k]*heat*.85),.40*Math.exp(-Math.pow((ry-.34+rx*.30)/.13,2)));
 mix([1,.80,.62].map((v,k)=>v*(1-heat*.85)+p[2][k]*heat*.85),.35*Math.exp(-Math.pow((ry+.47-rx*.2)/.095,2)));
 let white=.34*Math.exp(-Math.pow((rx-.48)/.095,2))*clamp(ry+.6)+.48*Math.pow(Math.max(0,(-.65*rx+.75*ry+rz)/1.41),26);
 col=col.map(v=>Math.round(clamp(Math.pow(Math.max(0,v+white),.88))*255));
return col};
 const quality=Math.min(1,850/w,650/h),W=Math.ceil(w*quality),H=Math.ceil(h*quality);
 if(!softMesh||softMesh.width!==W||softMesh.height!==H){let canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;softMesh={canvas,ctx:canvas.getContext('2d'),width:W,height:H,depth:new Float32Array(W*H)}}
 let pixels=softMesh.ctx.createImageData(W,H),data=pixels.data,depth=softMesh.depth;depth.fill(-Infinity);
 const triangle=(A,B,C)=>{
 let ax=A.x*quality,ay=A.y*quality,bx=B.x*quality,by=B.y*quality,cx=C.x*quality,cy=C.y*quality;
 let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<.0001)return;
 let xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
 for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
 let a=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det,b=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,d=1-a-b;if(a<0||b<0||d<0)continue;
 let index=y*W+x,z=a*A.z+b*B.z+d*C.z;if(z<depth[index])continue;depth[index]=z;
 let nx=a*A.n[0]+b*B.n[0]+d*C.n[0],ny=a*A.n[1]+b*B.n[1]+d*C.n[1],nz=a*A.n[2]+b*B.n[2]+d*C.n[2],l=Math.hypot(nx,ny,nz),col=shade([nx/l,ny/l,nz/l]);index*=4;data[index]=col[0];data[index+1]=col[1];data[index+2]=col[2];data[index+3]=255;
 }
 };
 for(let f of faces){triangle(f.vs[0],f.vs[1],f.vs[2]);triangle(f.vs[0],f.vs[2],f.vs[3])}
 softMesh.ctx.putImageData(pixels,0,0);c.drawImage(softMesh.canvas,0,0,w,h);
 for(let i=1;i<=5+(slam>.2?3:0);i++){
 let angle=i*2.399+t*.08,rr=1.38+.13*Math.sin(i*3)+.25*slam+.09*heat,x=w*.5+Math.cos(angle)*rr*scale,y=h*.49-Math.sin(angle)*rr*.80*scale,r=(.047+.025*(.5+.5*Math.sin(i*7))+.025*slam)*scale;
 let g=c.createRadialGradient(x-r*.32,y-r*.42,r*.02,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.27,'#edf6fb');g.addColorStop(.49,'#b7dce2');g.addColorStop(.65,'#526773');g.addColorStop(.72,'#e2cedc');g.addColorStop(.80,'#283b49');g.addColorStop(.92,'#dceaf2');g.addColorStop(1,'#a0b7c4');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
 }
 }
 function render(c,w,h,a,n,layer=null){
 c.save();let p=palette(a);init();
 const live=gl&&!failed&&!gl.isContextLost();
 if(!live||!layer)background(c,w,h,a);
 if(live){
 let d=Math.min(c.getTransform().a,2,Math.sqrt((economy?1100000:2000000)/(w*h))),W=Math.max(2,Math.round(w*d)),H=Math.max(2,Math.round(h*d));if(surface.width!==W||surface.height!==H){surface.width=W;surface.height=H}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let vals={time:a.t||0,bass:a.low||0,mids:a.mid||0,treble:a.high||0,hit:a.hit||0,build:a.rise||0,impact:a.slam||0,heat:a.heat||0,night:state.light?0:1,aspect:w/h};for(let k in vals)gl.uniform1f(uniforms[k],vals[k]);['colorA','colorB','colorC'].forEach((k,i)=>gl.uniform3fv(uniforms[k],p[i]));
 for(let part=0;part<6+((a.slam||0)>.2?3:0);part++){gl.uniform1f(uniforms.part,part);gl.drawElements(gl.TRIANGLES,part?30*20*6:count,gl.UNSIGNED_SHORT,part?count*2:0)}
 if(layer){
  if(surface.parentNode!==layer){
   surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
   layer.replaceChildren(surface);surface.room=''
  }
  backdrop(w,h)
 }else c.drawImage(surface,0,0,w,h);
 if(c.canvas?.dataset)c.canvas.dataset.renderer='gpu';
 c.restore();return true
 }
 if(!layer){fallback(c,w,h,a,p);if(c.canvas?.dataset)c.canvas.dataset.renderer='canvas'}
 c.restore();return false
 }
 render.prepare=()=>{
  if(surface||failed)return;
  init();if(!gl||failed)return;
  const tile=document.createElement('canvas');tile.width=tile.height=12;
  render(tile.getContext('2d'),12,12,{},0)
 };
 return render;
})();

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
 polarRevision:4,peakField:false,peakTrail:20,fftField:false,styled:false,rays:false,linkDots:false,half:false,mode:0,avgMS:100,peakMS:500,previousAnalysis:{},panelSizes:{},places:{},face:0,floor:-84,precise:false,hold:false,primary:0,span:4,visual:1,level:0,fx:2,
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
  // From one degree to the next the peaks jump, and the outline would look like hair. The rays are meant to be single.
  if(paired)field.peaks=state.rays?profile.subarray(0,181):angularMean(profile.subarray(0,181));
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
 for(const f of frames){delete f.field.trace;delete f.field.envelope;delete f.field.body;delete f.field.line}
}
function change(k,v){
 if(k==='band'&&audition.band&&v!==audition.band)audition.stop();
 stopPreview();
 state[k]=v;
 if(['trail','peakTrail','display'].includes(k))forgetTrails();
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
 // Since 1.75 Polar Peak is measured like the reference meter, which shows the square root and keeps its line about 20 s.
 if((saved.polarRevision||0)<4){
  if(profile.peakField&&profile.display===1)profile.display=2;
  if(profile.peakTrail===4)profile.peakTrail=20
 }
 profile.polarRevision=4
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

"use strict";
// Explicit, visual-only preview for a silent or paused input. These are the
// analyzer envelopes of the Reel-Tide demo, sampled at 30 Hz around the bass
// return at 8.55 s. There is no audio, transport, or write to the meter history.
let previewing=false,lastFrameAt=-Infinity,previewRequest=0;
function stopPreview(){
 if(!previewing)return;
 clearTimeout(previewRequest);previewing=false;
 $('previewTag').hidden=true;lastDraw='';lastCue='';
 if(editions.visible()){editions.endPreview();return}
 if(tick>=0)artwork();
 else {const el=$('artCanvas');el.getContext('2d').clearRect(0,0,el.width,el.height)}
}
function startPreview(){
 if(previewing||!dropScenes.includes(scene))return;
 const began=performance.now();
 let previous=-1;
 const render=now=>{
  if(!previewing)return;
  const n=Math.max(0,Math.floor((now-began)*.03));
  if(n>=previewEnvelope.length||document.body.dataset.detail){stopPreview();return}
  if(n!==previous){
   previous=n;
   $('previewTag').dataset.frame=String(n);
   const a={...previewEnvelope[n]};
   if(state.fx===1){a.rise*=.52;a.heat*=.52;a.slam*=.52}
   if(editions.visible())editions.preview(a,n);
   else drawScene($('artCanvas'),a,n,previewEnvelope);
  }
  previewRequest=setTimeout(()=>render(performance.now()),Math.max(6,began+(n+1)*1000/30-performance.now()))
 };
 previewing=true;
 $('previewTag').hidden=false;
 render(began)
}
// Keep a separate timeline, including the lake ripple history.
const previewEnvelope=[
[7.85,11.6627,0.5907,0.7017,0.6956,0.0926,0.0573,0.0049,0,0,0,0,90,0],
[7.8833,11.696,0.5098,0.6498,0.693,0.1961,0.3702,0.0024,0,0,0,0,90,0],
[7.9167,11.7325,0.5025,0.6359,0.7274,0.3648,0.2841,0.0693,0,0,0,0,90,0],
[7.95,11.7679,0.478,0.618,0.7162,0.2339,0.1355,0.033,0,0,0,0,90,0],
[7.9833,11.7999,0.3977,0.5744,0.6776,0.15,0.0646,0.0157,0,0,0,0,90,0],
[8.0167,11.8262,0.285,0.4487,0.5493,0.0962,0.0308,0.0075,0,0,0,0,90,0],
[8.05,11.8452,0.2042,0.322,0.3971,0.0617,0.0147,0.0036,0,0,0,0,90,0],
[8.0833,11.884,0.3564,0.6414,0.6688,1,1,1,0,0,0,0,90,0],
[8.1167,11.9298,0.4206,0.761,0.7759,0.8561,0.6659,0.7196,0,0,0,0,90,0],
[8.15,11.9711,0.3376,0.6797,0.6866,0.5489,0.3175,0.3431,0,0,0,0,90,0],
[8.1833,12.0066,0.3083,0.6885,0.7016,1,1,1,0,0,0,0,90,0],
[8.2167,12.0514,0.4137,0.7781,0.7833,0.7923,0.5723,0.5329,0,0,0,0,90,0],
[8.25,12.0949,0.4356,0.8076,0.8197,0.508,0.2818,0.256,0,0,0,0,90,0],
[8.2833,12.1353,0.4261,0.7838,0.7817,0.3257,0.1344,0.122,0,0,0,0,90,0],
[8.3167,12.1752,0.4762,0.8257,0.8073,0.4573,0.2556,0.2709,0,0,0,0,90,0],
[8.35,12.2159,0.4496,0.8017,0.7954,0.2932,0.1219,0.1292,0,0,0,0,90,0],
[8.3833,12.2525,0.3767,0.7421,0.7663,0.188,0.0581,0.0616,0,0,0,0,90,0],
[8.4167,12.2832,0.2754,0.6377,0.6571,0.1206,0.0277,0.0294,0,0,0,0,90,0],
[8.45,12.3253,0.5171,0.7598,0.7975,1,0.8292,1,0,0.0635,0,0,90,0],
[8.4833,12.3804,0.7803,0.8486,0.8569,0.9785,0.5167,0.6487,0,0.1905,0,0,90,0],
[8.5167,12.4384,0.894,0.8475,0.8782,0.7908,0.2463,0.3093,0,0.3063,0,0,90,0],
[8.55,12.4941,0.9336,0.8266,0.8953,0.5673,0.1301,0.1475,0,0,0.9698,0.9894,0.3986,1],
[8.5833,12.5465,0.8974,0.8269,0.9262,0.4298,0.212,0.0966,0,0,0.8315,0.9836,2.3986,1],
[8.6167,12.5968,0.8936,0.8147,0.9235,0.2756,0.1011,0.0575,0,0,0.7129,0.983,4.3986,1],
[8.65,12.6466,0.897,0.8064,0.9177,0.3679,0.0482,0.0332,0,0,0.6113,0.9835,6.3986,1],
[8.6833,12.696,0.901,0.7934,0.9246,0.2804,0.1795,0.0159,0,0,0.5241,0.9842,8.3986,1],
[8.7167,12.7455,0.9144,0.7905,0.9207,0.3182,0.1606,0.0392,0,0,0.4494,0.9863,10.3986,1],
[8.75,12.7944,0.9061,0.7815,0.9145,0.2775,0.1212,0.0677,0,0,0.3853,0.985,12.3986,1],
[8.7833,12.8425,0.9069,0.7661,0.9097,0.4914,0.0578,0.0323,0,0,0.3304,0.9851,14.3986,1],
[8.8167,12.8925,0.9279,0.7437,0.8954,0.3151,0.0275,0.0154,0,0,0.2832,0.9885,16.3986,1],
[8.85,12.9403,0.9096,0.7362,0.9104,0.3806,0.1254,0.037,0,0,0.2429,0.9855,18.3986,1],
[8.8833,12.9891,0.887,0.7888,0.9179,0.2441,0.1088,0.205,0,0,0.2082,0.9819,20.3986,1],
[8.9167,13.0367,0.8769,0.8246,0.9164,0.1565,0.0854,0.2776,0,0,0.1785,0.9803,22.3986,1],
[8.95,13.0866,0.8933,0.8142,0.8976,0.382,0.0462,0.1323,0,0,0.1531,0.9829,24.3986,1],
[8.9833,13.1358,0.8883,0.8275,0.8909,0.245,0.161,0.3418,0,0,0.1312,0.9821,26.3986,1],
[9.0167,13.1843,0.8847,0.8414,0.8855,0.2337,0.0768,0.1629,0,0,0.1125,0.9816,28.3986,1],
[9.05,13.2318,0.8757,0.8534,0.8832,0.1499,0.0366,0.1379,0,0,0.0965,0.9801,30.3986,1],
[9.0833,13.2782,0.8804,0.8518,0.8759,0.1095,0.2336,0.0657,0,0,0.0827,0.9809,32.3986,1],
[9.1167,13.3247,0.8843,0.873,0.8725,0.2192,0.1113,0.1981,0,0,0.0709,0.9815,34.3986,1],
[9.15,13.373,0.8865,0.8709,0.8651,0.4675,0.0531,0.2303,0,0,0.0608,0.9818,36.3986,1],
[9.1833,13.4238,0.9251,0.841,0.8431,0.3318,0.0253,0.1098,0,0,0.0521,0.988,38.3986,1],
[9.2167,13.4734,0.9351,0.8135,0.8245,0.3589,0.0121,0.0524,0,0,0.0447,0.9896,40.3986,1],
[9.25,13.5223,0.8917,0.8897,0.8643,0.2302,0.2452,0.5966,0,0,0.0383,0.9827,42.3986,1],
[9.2833,13.5709,0.8524,0.9139,0.9244,0.1476,0.4901,0.2844,0,0,0.0329,0.9764,44.3986,1],
[9.3167,13.6178,0.7689,0.889,0.9608,0.0946,0.2337,0.1356,0,0,0.0282,0.963,46.3986,1],
[9.35,13.6644,0.7333,0.861,0.9592,0.3585,0.1114,0.0647,0,0,0.0242,0.9573,48.3986,1],
[9.3833,13.7141,0.7605,0.8339,0.9227,0.451,0.0531,0.1192,0,0,0.0207,0.9617,50.3986,1],
[9.4167,13.7649,0.8061,0.85,0.8984,0.473,0.0253,0.2663,0,0,0.0178,0.969,52.3986,1],
[9.45,13.8153,0.8332,0.8483,0.8804,0.5557,0.0121,0.127,0,0,0.0152,0.9733,54.3986,1],
[9.4833,13.8657,0.8552,0.8405,0.8542,0.3563,0.0058,0.1377,0,0,0.0131,0.9768,56.3986,1],
[9.5167,13.9138,0.8637,0.8567,0.8453,0.4448,0.056,0.1622,0,0,0.0112,0.9782,58.3986,1],
[9.55,13.9638,0.8809,0.8534,0.8402,0.3509,0.1255,0.0773,0,0,0.0096,0.9809,60.3986,1],
[9.5833,14.0125,0.8849,0.823,0.82,0.3123,0.0999,0.0369,0,0,0.0082,0.9816,62.3986,1],
[9.6167,14.0602,0.9012,0.788,0.7908,0.3062,0.0476,0.0176,0,0,0.0071,0.9842,64.3986,1],
[9.65,14.1065,0.883,0.7696,0.8349,0.1963,0.3092,0.0084,0,0,0.0061,0.9813,66.3986,1],
[9.6833,14.1522,0.8726,0.8157,0.8695,0.1259,0.1635,0.3416,0,0,0.0052,0.9796,68.3986,1],
[9.7167,14.1994,0.8709,0.8393,0.8672,0.2614,0.078,0.1872,0,0,0.0044,0.9793,70.3986,1],
[9.75,14.2467,0.871,0.8242,0.8503,0.4449,0.0372,0.0892,0,0,0.0038,0.9794,72.3986,1],
[9.7833,14.2954,0.8786,0.8182,0.8357,0.2852,0.2398,0.284,0,0,0.0033,0.9806,74.3986,1],
[9.8167,14.3426,0.8725,0.8342,0.8347,0.198,0.1143,0.2229,0,0,0.0028,0.9796,76.3986,1],
[9.85,14.3891,0.8748,0.8477,0.8349,0.2638,0.0545,0.1461,0,0,0.0024,0.98,78.3986,1],
[9.8833,14.437,0.8755,0.8409,0.8181,0.238,0.026,0.0697,0,0,0.0021,0.9801,80.3986,1],
[9.9167,14.4846,0.8819,0.8559,0.8197,0.2427,0.0124,0.0867,0,0,0.0018,0.9811,82.3986,1],
[9.95,14.5332,0.8784,0.8647,0.8172,0.4705,0.0182,0.1185,0,0,0.0015,0.9805,84.3986,1],
[9.9833,14.5839,0.9115,0.834,0.7914,0.4514,0.0087,0.0565,0,0,0.0013,0.9858,86.3986,1],
[10.0167,14.633,0.9208,0.8001,0.7536,0.3801,0.0041,0.0269,0,0,0.0011,0.9873,88.3986,1],
[10.05,14.6806,0.8693,0.8458,0.8204,0.2437,0.4186,0.4874,0,0,0.001,0.9791,90.3986,1],
[10.0833,14.7304,0.9137,0.8843,0.8178,0.3041,0.1996,0.4623,0,0,0.0008,0.9862,92.3986,1],
[10.1167,14.7796,0.9331,0.8798,0.8111,0.2165,0.0952,0.2204,0,0,0.0007,0.9893,94.3986,1],
[10.15,14.8287,0.9196,0.8596,0.8064,0.2334,0.1263,0.1051,0,0,0.0006,0.9871,96.3986,1],
[10.1833,14.8762,0.9069,0.8409,0.815,0.1971,0.509,0.3901,0,0,0.0005,0.9851,98.3986,1],
[10.2167,14.9228,0.8801,0.8525,0.8313,0.1884,0.2427,0.186,0,0,0.0004,0.9808,100.3986,1],
[10.25,14.9694,0.8569,0.8593,0.8434,0.1984,0.1399,0.1154,0,0,0.0004,0.9771,102.3986,1],
[10.2833,15.0161,0.8538,0.8429,0.8256,0.2046,0.0667,0.055,0,0,0.0003,0.9766,104.3986,1],
[10.3167,15.063,0.8534,0.8597,0.825,0.2365,0.0711,0.2479,0,0,0.0003,0.9766,106.3986,1],
[10.35,15.1096,0.8596,0.8561,0.8219,0.4381,0.1505,0.1182,0,0,0.0002,0.9775,108.3986,1],
[10.3833,15.1579,0.8645,0.8211,0.8015,0.2809,0.0717,0.0563,0,0,0.0002,0.9783,110.3986,1],
[10.4167,15.2042,0.8725,0.8006,0.7801,0.2869,0.0342,0.0269,0,0,0.0002,0.9796,112.3986,1],
[10.45,15.2502,0.8689,0.7804,0.8488,0.2193,0.4087,0.2416,0,0,0.0002,0.979,114.3986,1],
[10.4833,15.2964,0.8472,0.8215,0.8707,0.1622,0.1948,0.2015,0,0,0.0001,0.9756,116.3986,1],
[10.5167,15.3439,0.8462,0.8347,0.8751,0.2522,0.0929,0.3047,0,0,0.0001,0.9754,118.3986,1],
[10.55,15.3923,0.8507,0.8292,0.856,0.2987,0.0443,0.1453,0,0,0.0001,0.9761,120.3986,1],
[10.5833,15.4401,0.8574,0.8227,0.843,0.2982,0.3003,0.3129,0,0,0.0001,0.9772,122.3986,1],
[10.6167,15.4872,0.8486,0.8506,0.8474,0.1912,0.1432,0.1492,0,0,0.0001,0.9758,124.3986,1],
[10.65,15.5344,0.8582,0.8588,0.8475,0.3763,0.0682,0.1202,0,0,0.0001,0.9773,126.3986,1],
[10.6833,15.5832,0.8635,0.8567,0.8287,0.3373,0.0325,0.0915,0,0,0.0001,0.9782,128.3986,1],
[10.7167,15.632,0.8655,0.8684,0.8214,0.3422,0.0155,0.1433,0,0,0.0,0.9785,130.3986,1],
[10.75,15.6806,0.8765,0.875,0.8153,0.2659,0.066,0.1532,0,0,0.0,0.9802,132.3986,1],
[10.7833,15.729,0.883,0.848,0.7809,0.3342,0.0314,0.2317,0,0,0.0,0.9813,134.3986,1],
[10.8167,15.7778,0.905,0.8086,0.7421,0.395,0.015,0.1104,0,0,0.0,0.9848,136.3986,1],
[10.85,15.8253,0.8546,0.8848,0.8197,0.2533,0.4167,0.6098,0,0,0.0,0.9767,138.3986,1],
[10.8833,15.8729,0.8191,0.9125,0.9,0.1624,0.5123,0.2907,0,0,0.0,0.9711,140.3986,1],
[10.9167,15.919,0.7257,0.8851,0.9472,0.1041,0.2594,0.1386,0,0,0.0,0.9561,142.3986,1],
[10.95,15.9647,0.7053,0.8527,0.9437,0.53,0.1237,0.0661,0,0,0.0,0.9528,144.3986,1],
[10.9833,16.0164,0.7539,0.8441,0.9162,0.6098,0.059,0.2759,0,0,0.0,0.9606,146.3986,1],
[11.0167,16.0676,0.7848,0.8504,0.8961,0.5747,0.0281,0.1437,0,0,0.0,0.9656,148.3986,1],
[11.05,16.119,0.8227,0.8504,0.8755,0.4735,0.0134,0.1748,0,0,0.0,0.9716,150.3986,1],
[11.0833,16.1691,0.8308,0.8496,0.8414,0.542,0.0064,0.1,0,0,0.0,0.9729,152.3986,1],
[11.1167,16.2187,0.8379,0.8479,0.8301,0.3475,0.0413,0.1217,0,0,0.0,0.9741,154.3986,1],
[11.15,16.2659,0.8398,0.8443,0.8189,0.2249,0.0197,0.0632,0,0,0.0,0.9744,156.3986,1],
[11.1833,16.3167,0.8746,0.8258,0.7994,0.5238,0.0094,0.0558,0,0,0.0,0.9799,158.3986,1],
[11.2167,16.3654,0.8718,0.7888,0.783,0.3358,0.1148,0.1158,0,0,0.0,0.9795,160.3986,1],
[11.25,16.4118,0.8642,0.7675,0.8405,0.252,0.3106,0.0552,0,0,0.0,0.9783,162.3986,1],
[11.2833,16.4587,0.8525,0.8134,0.8687,0.2355,0.2001,0.2555,0,0,0.0,0.9764,164.3986,1],
[11.3167,16.5068,0.8541,0.8342,0.8671,0.4816,0.0954,0.2199,0,0,0.0,0.9766,166.3986,1],
[11.35,16.5565,0.8566,0.8262,0.85,0.3367,0.0455,0.1048,0,0,0.0,0.9771,168.3986,1],
[11.3833,16.6057,0.8588,0.8249,0.8304,0.4102,0.0254,0.1557,0,0,0.0,0.9774,170.3986,1],
[11.4167,16.6542,0.8643,0.8441,0.8285,0.3593,0.0611,0.1946,0,0,0.0,0.9783,172.3986,1],
[11.45,16.7031,0.8507,0.8621,0.8329,0.2958,0.0444,0.0973,0,0,0.0,0.9761,174.3986,1],
[11.4833,16.7523,0.8524,0.8507,0.8187,0.3615,0.0212,0.0464,0,0,0.0,0.9764,176.3986,1],
[11.5167,16.7997,0.8382,0.8572,0.8152,0.2318,0.064,0.1529,0,0,0.0,0.9741,178.3986,1],
[11.55,16.8465,0.8555,0.8556,0.8064,0.2535,0.0305,0.0954,0,0,0.0,0.9769,180.3986,1],
[11.5833,16.8939,0.8522,0.8541,0.7995,0.4157,0.0145,0.1293,0,0,0.0,0.9764,182.3986,1],
[11.6167,16.9437,0.867,0.8551,0.7918,0.4968,0.0069,0.2071,0,0,0.0,0.9787,184.3986,1],
[11.65,16.9929,0.8123,0.8871,0.8431,0.3185,0.2897,0.2702,0,0,0.0,0.97,186.3986,1],
[11.6833,17.0447,0.8837,0.909,0.8331,0.4149,0.1381,0.2618,0,0,0.0,0.9814,188.3986,1],
[11.7167,17.0952,0.9145,0.8938,0.8206,0.3656,0.0658,0.1248,0,0,0.0,0.9863,190.3986,1],
[11.75,17.1443,0.9112,0.8619,0.8068,0.2349,0.0314,0.0595,0,0,0.0,0.9785,192.3986,1],
[11.7833,17.1919,0.9048,0.8389,0.8041,0.2383,0.3465,0.2556,0,0,0.0,0.941,194.3986,1],
[11.8167,17.2385,0.8713,0.8389,0.8182,0.1866,0.1652,0.1219,0,0,0.0,0.8996,196.3986,1],
[11.85,17.2844,0.8595,0.8354,0.822,0.1854,0.0788,0.0581,0,0,0.0,0.8617,198.3986,1],
[11.8833,17.3315,0.8501,0.8291,0.8058,0.3875,0.0376,0.0442,0,0,0.0,0.8242,200.3986,1],
[11.9167,17.38,0.8532,0.8401,0.8075,0.4437,0.0485,0.2072,0,0,0.0,0.7885,202.3986,1],
[11.95,17.4282,0.855,0.8378,0.8076,0.2845,0.074,0.0988,0,0,0.0,0.7525,204.3986,1],
[11.9833,17.4756,0.8664,0.8185,0.7922,0.3879,0.0353,0.0471,0,0,0.0,0.7177,206.3986,1],
[12.0167,17.5231,0.8778,0.7912,0.7761,0.2796,0.0168,0.0575,0,0,0.0,0.6827,208.3986,1],
[12.05,17.5683,0.8444,0.7659,0.8388,0.1793,0.4013,0.0942,0,0,0.0,0.6429,210.3986,1],
[12.0833,17.6156,0.8358,0.7993,0.8687,0.2505,0.1913,0.2089,0,0,0.0,0.6059,212.3986,1],
[12.1167,17.6624,0.8175,0.8205,0.8746,0.237,0.0978,0.2722,0,0,0.0,0.5681,214.3986,1],
[12.15,17.7108,0.8269,0.8111,0.8561,0.4173,0.099,0.1298,0,0,0.0,0.533,216.3986,1],
[12.1833,17.7587,0.8212,0.808,0.8468,0.3852,0.3825,0.3865,0,0,0.0,0.4965,218.3986,1],
[12.2167,17.807,0.8271,0.8341,0.8447,0.3729,0.1824,0.1842,0,0,0.0,0.461,220.3986,1],
[12.25,17.8552,0.8175,0.8437,0.8453,0.3128,0.0869,0.0878,0,0,0.0,0.4243,222.3986,1],
[12.2833,17.9018,0.8158,0.832,0.8269,0.3606,0.0415,0.1827,0,0,0.0,0.3882,224.3986,1],
[12.3167,17.949,0.8212,0.8557,0.8361,0.3231,0.086,0.3395,0,0,0.0,0.3526,226.3986,1],
[12.35,17.996,0.8185,0.8551,0.831,0.2463,0.0666,0.1618,0,0,0.0,0.3165,228.3986,1],
[12.3833,18.0462,0.8512,0.8296,0.803,0.6307,0.0318,0.0772,0,0,0.0,0.282,230.3986,1],
[12.4167,18.0962,0.861,0.7992,0.7667,0.4508,0.0151,0.3613,0,0,0.0,0.2463,232.3986,1],
[12.45,18.1442,0.8321,0.8837,0.8277,0.289,0.3974,0.6095,0,0,0.0,0.2091,234.3986,1],
[12.4833,18.1919,0.7931,0.9067,0.9055,0.1853,0.446,0.2906,0,0,0.0,0.1719,236.3986,1],
[12.5167,18.2378,0.7111,0.8804,0.9541,0.1188,0.2873,0.1385,0,0,0.0,0.1343,238.3986,1],
[12.55,18.2825,0.6718,0.8474,0.9441,0.1595,0.137,0.066,0,0,0.0,0.0983,240.3986,1],
[12.5833,18.3332,0.7251,0.8327,0.9087,0.7496,0.0653,0.1781,0,0,0.0,0.0638,242.3986,1],
[12.6167,18.3848,0.7803,0.8402,0.883,0.5852,0.0311,0.2649,0,0,0.0,0.0286,244.3986,1],
[12.65,18.4345,0.7985,0.8348,0.8627,0.5323,0.0464,0.1263,0,0,0,0,90,1],
[12.6833,18.4844,0.8207,0.8307,0.8371,0.3826,0.0221,0.117,0,0,0,0,90,1],
[12.7167,18.5313,0.8048,0.8366,0.8213,0.2642,0.0355,0.2255,0,0,0,0,90,1],
[12.75,18.5791,0.8299,0.8316,0.8107,0.3321,0.0169,0.133,0,0,0,0,90,1],
[12.7833,18.6264,0.823,0.807,0.7926,0.4631,0.0081,0.0634,0,0,0,0,90,1]
].map(([stamp,t,low,mid,high,hit,spark,snap,quiet,rise,slam,heat,age,event])=>
 ({stamp,t,low,mid,high,hit,spark,snap,quiet,rise,slam,heat,age,event}));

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
// Polar Peak moves as the reference meter does. The body holds every direction the sound took
// and fades 11 dB a second. Its size fits louder sound at once and comes back within a second. The line keeps how far the
// body came on screen and sinks a full radius in the chosen time.
// Gate, source restart, band change and silent frames sever the history.
function stabilizePeak(q,prev,dt){
 const now=q.profiles[0];
 if(!now||now.length!==181)return;
 const keep=prev?.body&&prev.tag===q.tag&&prev.db>=state.gate&&prev.max>0&&dt>=0&&dt<.25&&prev.autoLevel===state.relative;
 const fall=keep?Math.exp(-1.285*dt):0,ref=keep?prev.reference:0;
 q.body=new Float32Array(181);q.line=new Float32Array(181);q.autoLevel=state.relative;
 let top=0;
 for(let i=0;i<181;i++){
  q.body[i]=Math.max(now[i],q.interval[i],keep?prev.body[i]*fall:0);top=Math.max(top,q.body[i])
 }
 q.reference=top>ref?top:ref+(top-ref)*(1-Math.exp(-dt));
 const gain=.985/(state.relative?q.reference:1),sink=state.peakTrail?dt/state.peakTrail:1;
 for(let i=0;i<181;i++)q.line[i]=Math.max(onScale(q.body[i]*gain),keep?prev.line[i]-sink:0)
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
 // The spectrum under strong notes told by colour (hueStops). Another tag keeps its pictures apart.
 p.milder=paint=>{const {tones,tag}=p;Object.assign(p,{tones:hueStops(true),tag:tag+',mild'});try{paint()}finally{Object.assign(p,{tones,tag})}};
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
 // It turns at every direction and passes halfway between two, which makes a leaf of a single one.
 p.outline=(g,live,inner=0,scale=1)=>{
  const path=new Path2D(),c=[g.cx,g.cy],at=u=>inner+(1-inner)*u*scale;let q=null;
  const to=(x,y)=>{q?path.quadraticCurveTo(q[0],q[1],(q[0]+x)/2,(q[1]+y)/2):path.moveTo(x,y);q=[x,y]},rest=()=>q&&path.lineTo(...q);
  if(inner){
   for(let i=0;i<=180;i++)to(...g.at(i,at(live[i])));
   rest();if(g.ring)path.closePath();return path
  }
  let on=g.ring&&live[0]>0&&live[180]>0;if(!on)to(...c); // a full ring closes on itself, not over its middle
  for(let i=0;i<=180;i++){
   if(live[i]>0)to(...g.at(i,at(live[i])));else if(on){to(...c);rest()}
   on=live[i]>0
  }
  if(on&&!(g.ring&&live[0]>0))to(...c);
  rest();path.closePath();return path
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

'use strict';
// Plain shapes any skin may take for a meter in place of its own: flat bars, lines, areas, blocks, dots, rings and needles,
// in the colours and the lettering of the skin that is on. shapes.js offers them.
const plains=(()=>{
 const {PI,min,max,round,floor,ceil,abs,sin,cos,sqrt,atan2}=Math,TAU=2*PI;
 const dots=(p,list,col,al=1)=>{if(!list.length)return;const c=p.c;c.globalAlpha=al;c.beginPath();for(const [x,y,r] of list){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fillStyle=col;c.fill();c.globalAlpha=1};
 const boxes=(p,list,col,al=1)=>{if(!list.length)return;const c=p.c;c.globalAlpha=al;c.beginPath();for(const q of list)c.rect(...q);c.fillStyle=col;c.fill();c.globalAlpha=1};
 const across=(p,b,ys,al=.3)=>{for(const y of ys)p.line2(b.x,y,b.x+b.w,y,p.sub,.8,al)};
 const area=(p,pts,foot,col,al)=>{const c=p.c;c.globalAlpha=al;c.beginPath();p.trace(pts);c.lineTo(pts.at(-1)[0],foot);c.lineTo(pts[0][0],foot);c.closePath();c.fillStyle=col;c.fill();c.globalAlpha=1};

 // A reading along a box: from a to b of its length, 0 to 1, the value at b. What lies beyond `hot` takes the second colour.
 const long=q=>q.up?q.h:q.w,thick=q=>q.up?q.w:q.h;
 const piece=(q,a,b)=>q.up?[q.x,q.y+q.h*(1-b),q.w,q.h*(b-a)]:[q.x+q.w*a,q.y,q.w*(b-a),q.h];
 const on=(q,u,off=0)=>q.up?[q.x+q.w/2+off,q.y+q.h*(1-u)]:[q.x+q.w*u,q.y+q.h/2+off];
 const parts=(a,b,hot,draw)=>{const lo=min(a,b),hi=max(a,b);if(min(hi,hot)>lo)draw(lo,min(hi,hot),0);if(hi>max(lo,hot))draw(max(lo,hot),hi,1)};
 const notch=(p,q,u,len,col,w=1,al=1)=>p.line2(...on(q,u,-len),...on(q,u,len),col,w,al);
 const count=(q,size)=>max(4,round(long(q)/size));
 const blocks=(q,n,a,b)=>{const gap=min(1.6,long(q)/n*.3)/long(q)/2,out=[];for(let i=max(0,round(a*n));i<min(n,round(b*n));i++)out.push(piece(q,i/n+gap,(i+1)/n-gap));return out};
 const beads=(q,n,a,b,size=.36)=>{
  const s=long(q)/n,m=max(1,floor(thick(q)/s)),out=[];
  for(let i=max(0,round(a*n));i<min(n,round(b*n));i++)for(let j=0;j<m;j++)out.push([...on(q,(i+.5)/n,(j-(m-1)/2)*s),s*size]);
  return out
 };
 const rails={
  bars:{
   still(p,q){boxes(p,[piece(q,0,1)],p.sub,.17)},
   live(p,q,a,b,hot=1,al=1){parts(a,b,hot,(u,v,h)=>boxes(p,[piece(q,u,v)],h?p.hot:p.a,al))},
   mark(p,q,u,hot=1){const t=2/long(q);boxes(p,[piece(q,max(0,u-t),max(t,u))],u>hot?p.hot:p.ink)}
  },
  line:{
   still(p,q){p.line2(...on(q,0),...on(q,1),p.sub,1,.65);for(const u of [0,1])notch(p,q,u,cmp(thick(q)*.3,2.5,6),p.sub,1,.8)},
   live(p,q,a,b,hot=1,al=1){
    const r=cmp(thick(q)*.3,2.8,5.5);
    parts(a,b,hot,(u,v,h)=>p.line2(...on(q,u),...on(q,v),h?p.hot:p.a,al<1?1.6:max(2.2,r*.62),al));
    if(al===1)p.disc(...on(q,b),r,b>hot||hot===0?p.hot:p.a)
   },
   mark(p,q,u,hot=1){notch(p,q,u,cmp(thick(q)*.45,4,9),u>hot?p.hot:p.ink,1.8)}
  },
  cells:{
   n:q=>count(q,cmp(thick(q)*.55,4.6,9)),
   still(p,q){boxes(p,blocks(q,this.n(q),0,1),p.sub,.19)},
   live(p,q,a,b,hot=1,al=1){const n=this.n(q);parts(a,b,hot,(u,v,h)=>boxes(p,blocks(q,n,u,v),h?p.hot:p.a,al))},
   mark(p,q,u,hot=1){const n=this.n(q),i=min(n-1,max(0,round(u*n)-1));boxes(p,blocks(q,n,i/n,(i+1)/n),u>hot?p.hot:p.ink)}
  },
  dots:{
   n:q=>count(q,cmp(thick(q)*.5,5,7.5)),
   still(p,q){dots(p,beads(q,this.n(q),0,1,.13),p.sub,.75)},
   live(p,q,a,b,hot=1,al=1){const n=this.n(q);parts(a,b,hot,(u,v,h)=>dots(p,beads(q,n,u,v),h?p.hot:p.a,al))},
   mark(p,q,u,hot=1){const n=this.n(q),i=min(n-1,max(0,round(u*n)-1));dots(p,beads(q,n,i/n,(i+1)/n),u>hot?p.hot:p.ink)}
  }
 };
 const kinds=Object.keys(rails),plain={};
 for(const k of ['number',...kinds.slice(0,2),'area',...kinds.slice(2),'ring','needle','layers','mono'])plain[k]={};

 // What every spectrum has in common: the grid, the held peaks, the second channel and the mark on a strong note.
 const spectrum=(draw,bars)=>({
  still(p,z){const {b,end}=z;across(p,b,z.ys.map(q=>q.y),.26);for(const q of z.xs)p.line2(q.x,b.y,q.x,end,p.sub,.8,.14);p.line2(b.x,end,b.x+b.w,end,p.sub,1,.8)},
  live(p,z){
   if(z.pts)draw(p,z,z.paint||p.a);
   if(z.hold){p.c.setLineDash([3,4]);for(const q of z.hold)p.stroke(q,p.sub,1,.9);p.c.setLineDash([])}
   if(z.other){p.stroke(z.other,p.bg,3.4,.7);p.stroke(z.other,p.hot,1.7)}
  },
  sign(p,z){p.disc(...z.at,p.mini?2:3,p.hot)},bars
 });
 // Whole device pixels: crisp edges, and gaps that are all as wide.
 const crisp=p=>{const m=p.c.getTransform();return v=>(round(v*m.a+m.e)-m.e)/m.a};
 const towers=(p,z,size,gap)=>{const X=crisp(p);return p.columns(z.pts,z.b,z.b.w/size).map(q=>{const x=X(q.x);return [x,q.y,max(1,X(q.x+q.w)-x-gap),z.end-q.y]})};
 plain.bars.freq=spectrum((p,z,col)=>boxes(p,towers(p,z,p.mini?5:7,1.4),col),true);
 plain.line.freq=spectrum((p,z,col)=>p.stroke(z.pts,col,1.7));
 plain.area.freq=spectrum((p,z,col)=>{area(p,under(z.pts),z.end,col,.34);p.stroke(z.pts,col,1.5)});
 plain.layers.freq=spectrum((p,z,col)=>{for(let i=4;i>=0;i--){const pts=z.pts.map(([x,y])=>[x,z.end-(z.end-y)*(1-i*.17)]);area(p,i?pts:under(pts),z.end,col,.09);p.stroke(pts,col,i?1:1.6,1-i*.16)}});
 plain.cells.freq=spectrum((p,z,col)=>{
  const s=p.mini?4:5,{b,end}=z,rows=y=>end-round((end-y)/s)*s;
  boxes(p,towers(p,z,p.mini?7:9,1.6).map(([x,y,w])=>[x,rows(y),w,end-rows(y)]),col);p.row=y=>end-ceil((end-y)/s-.01)*s;
  boxes(p,Array.from({length:ceil(b.h/s)},(_,i)=>[b.x,end-s*(i+1),b.w,1.3]),p.bg)
 },true);
 plain.dots.freq=spectrum((p,z,col)=>{const r=p.mini?1.3:1.6;dots(p,p.columns(z.pts,z.b,z.b.w/(p.mini?3.6:4.2)).map(q=>[q.mid,min(z.end-r,q.y),r]),col)},true);

 // The imager: a round scale, the upper half of it, or the square on its corner of the Lissajous view.
 const scale=(p,g)=>{
  const {cx,cy,r,plane,ring}=g;
  if(plane){
   p.stroke([[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy],[cx,cy-r]],p.sub,1,.9);
   p.line2(cx,cy-r,cx,cy+r,p.sub,.8,.4);p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.4);
   for(const s of [-1,1])p.line2(cx-r/2,cy-s*r/2,cx+r/2,cy+s*r/2,p.sub,.8,.25);return
  }
  for(const u of [1,.5])p.ring(cx,cy,r*u,p.sub,u===1?1.1:.8,u===1?.95:.4,ring?0:PI,TAU);
  if(!ring)p.line2(cx-r,cy,cx+r,cy,p.sub,1,.9);
  for(const i of ring?[0,45,90,135]:[45,90,135])p.line2(cx,cy,...g.at(i),p.sub,.8,i%90?.32:.5)
 };
 const cloudy=(p,g,spots,layers)=>{
  const c=p.c,s=g.r>90?2:1.7;
  layers.forEach((q,i)=>{const now=i===layers.length-1;c.beginPath();p.spread(g,spots,q,s,(x,y)=>c.rect(x-s*.45,y-s*.45,s*.9,s*.9));c.globalAlpha=now?1:q.age*.8;c.fillStyle=now?p.a:p.b;c.fill()});
  c.globalAlpha=1
 };
 // Samples as one body: how far they reach in each direction, the older ones less as they fade, and where all of them were.
 // The figure of two axes reaches all round, too.
 const about=g=>g.plane?{...g,turn:PI/90,at(i,u=1){const a=(i-90)*PI/90;return [g.cx+sin(a)*g.r*u,g.cy-cos(a)*g.r*u]}}:g;
 const cloud=(g,spots,layers)=>{
  const n=g.ring?7:12,far=[new Float32Array(181),new Float32Array(181)],turn=i=>g.ring?(i+180)%180:i;
  for(const q of layers)for(let j=q.from,k=q===layers.at(-1)?1:.6+.7*q.age;j<q.to;j+=2){
   const x=spots[j]-g.cx,y=g.cy-spots[j+1],u=min(1,sqrt(x*x+y*y)/g.r),i=turn(max(0,min(180,round(90+atan2(x,y)/g.turn))));
   far[0][i]=max(far[0][i],u*k);far[1][i]=max(far[1][i],u)
  }
  return far.map(a=>{
   const wide=a.map((_,i)=>{let v=0;for(let k=-n;k<=n;k++)v=max(v,(a[turn(i+k)]||0)*(1-k*k/n/n/2));return v});
   return wide.map((v,i)=>{const a=(i-90)*g.turn,side=g.plane?1/(abs(sin(a))+abs(cos(a))):1;let sum=0;for(let k=-2;k<=2;k++)sum+=(wide[turn(i+k)]??v)*(3-abs(k));return min(side,sum/9)})
  })
 };
 // `live` draws a body and its peaks, `rays(p,g,from,to)` the way from one reading to another as rays. Each shape has its own of both.
 const imager=(live,rays,own)=>{
  const body=(p,g,spots,layers)=>{const q=about(g),[now,all]=cloud(q,spots,layers);live(p,q,now,layers.length>1?all:null)};
  return {ring:true,half:{},still:scale,live,dots:body,wire:body,
   rays(p,g,now,edge,past){const c=p.c;c.lineCap='butt';if(past){c.globalAlpha=.4;rays(p,g,edge,past,p.b);c.globalAlpha=1}rays(p,g,null,now,p.a);c.lineCap='round';c.setLineDash([]);(own?.peaks||tips)(p,g,edge)},...own}
 };
 const tips=(p,g,edge,n=60)=>{const c=p.c,d=.9/g.r;c.lineWidth=max(1.4,g.r*(g.ring?TAU:PI)/n*.34);c.lineCap='butt';c.strokeStyle=p.hot;c.beginPath();for(const q of p.sectors(edge,n))if(q.u>.03){c.moveTo(...g.at(q.mid,q.u-d));c.lineTo(...g.at(q.mid,q.u+d))}c.stroke();c.lineCap='round'};
 const pen=(width,dash,stride)=>(p,g,from,to,col)=>{const c=p.c;c.setLineDash(dash);c.lineWidth=width;c.strokeStyle=col;p.spokes(g,to,from,stride);c.stroke()};
 const wedges=(n,wide)=>(p,g,from,to,col)=>{
  const c=p.c,a=from&&p.sectors(from,n);c.beginPath();
  p.sectors(to,n).forEach((q,i)=>{const lo=a?a[i].u:0,w=(q.to-q.from+1)/2*wide;if(q.u-lo<.004)return;c.moveTo(...g.at(q.mid-w,lo));c.lineTo(...g.at(q.mid-w,q.u));c.lineTo(...g.at(q.mid+w,q.u));c.lineTo(...g.at(q.mid+w,lo));c.closePath()});
  c.fillStyle=col;c.fill()
 };
 const rim=(p,g,edge,col=p.sub,w=1)=>{if(!edge)return;const c=p.c;c.globalAlpha=.85;c.lineWidth=w;c.strokeStyle=col;c.stroke(p.outline(g,edge));c.globalAlpha=1};
 plain.area.space=imager((p,g,body,edge)=>{
  const c=p.c;if(edge){c.globalAlpha=.3;c.fillStyle=p.a;c.fill(p.outline(g,edge))}c.globalAlpha=.92;c.fillStyle=p.a;c.fill(p.outline(g,body));c.globalAlpha=1
 },wedges(36,1),{peaks(p,g,edge){const c=p.c;c.globalAlpha=.3;c.fillStyle=p.a;c.fill(p.outline(g,edge));c.globalAlpha=1}});
 // The sound as a soft body, how far it came lately as the one line.
 plain.line.space=imager((p,g,body,edge)=>{
  const c=p.c,now=p.outline(g,body);c.globalAlpha=.34;c.fillStyle=p.a;c.fill(now);c.globalAlpha=1;
  c.lineWidth=g.r>70?1.8:1.4;c.strokeStyle=p.a;c.stroke(edge?p.outline(g,edge):now)
 },pen(1,[],3),{peaks:rim,
  wire(p,g,spots,layers){
   const c=p.c;layers.forEach((q,i)=>{const now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);c.globalAlpha=now?.95:q.age*.5;c.lineWidth=now?1:.7;c.strokeStyle=now?p.a:p.b;c.stroke()});c.globalAlpha=1
  }
 });
 plain.bars.space=imager((p,g,body,edge)=>{
  const c=p.c,n=g.r>70?60:36;c.lineCap='butt';c.lineWidth=max(1.4,g.r*(g.ring?TAU:PI)/n*.34);c.strokeStyle=p.a;c.beginPath();
  for(const q of p.sectors(body,n))if(q.u>.02){c.moveTo(...g.at(q.mid,.05));c.lineTo(...g.at(q.mid,max(.06,q.u)))}
  c.stroke();c.lineCap='round';if(edge)tips(p,g,edge,n)
 },wedges(30,.62));
 plain.cells.space=imager((p,g,body,edge)=>{
  const n=g.ring?36:24,m=g.r>70?8:5,c=p.c,d=g.r/m,turn=i=>(i-90)*g.turn-PI/2,slip=.9/g.r;c.lineCap='butt';c.lineWidth=max(1,d-1.6);
  const reach=p.sectors(body,n),held=edge&&p.sectors(edge,n),wide=180/n;
  for(let k=0;k<2;k++){
   c.beginPath();
   reach.forEach((q,i)=>{
    const lit=round(q.u*m),far=held?round(held[i].u*m):0;
    for(let j=k?max(lit,far-1):0;j<(k?far:lit);j++){const r=d*(j+.5),a=turn(i*wide)+slip*m/(j+1),b=turn((i+1)*wide)-slip*m/(j+1);if(b>a){c.moveTo(g.cx+r*cos(a),g.cy+r*sin(a));c.arc(g.cx,g.cy,r,a,b)}}
   });
   c.globalAlpha=k?.5:1;c.strokeStyle=k?p.hot:p.a;c.stroke()
  }
  c.globalAlpha=1;c.lineCap='round'
 },pen(3,[4,1.5],5));
 plain.dots.space=imager((p,g,body,edge)=>{
  const n=g.r>70?72:45,r=g.r>70?2:1.5,all=p.sectors(body,n).filter(q=>q.u>.02);
  if(edge)dots(p,p.sectors(edge,n).filter(q=>q.u>.03).map(q=>[...g.at(q.mid,q.u),r*.5]),p.sub);
  dots(p,all.flatMap(q=>[.5,.75].map(k=>[...g.at(q.mid,q.u*k),r*.55])),p.a,.55);dots(p,all.map(q=>[...g.at(q.mid,q.u),r]),p.a)
 },(p,g,from,to,col)=>{p.c.lineCap='round';pen(2.2,[0,4.6],5)(p,g,from,to,col)},{
  dots:cloudy,wire:cloudy,peaks:(p,g,edge)=>dots(p,p.sectors(edge,60).filter(q=>q.u>.03).map(q=>[...g.at(q.mid,q.u),1]),p.hot)
 });
 // The balance and the correlation under it.
 const slider={
  still(p,q){const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],up=q.x0===q.x1;p.line2(...at(0),...at(1),p.sub,1,.7);for(const u of [0,.5,1]){const [x,y]=at(u),d=u===.5?4:2.5;up?p.line2(x-d,y,x+d,y,p.sub,1,.9):p.line2(x,y-d,x,y+d,p.sub,1,.9)}},
  live(p,q,v){if(!Number.isFinite(v))return;const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],col=q.kind==='corr'&&v<0?p.hot:p.a;p.line2(...at(.5),...at((v+1)/2),col,2);p.disc(...at((v+1)/2),p.mini?3.2:4.2,col)}
 };
 for(const k in plain)if(plain[k].space)plain[k].slider=slider;

 const lanes=(p,z)=>{for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,.8,.45)};
 plain.area.flow={still:lanes,live(p,z){z.strip('area',o=>{for(let l=0;l<2;l++){p.c.beginPath();z.contour(o,l);p.c.fillStyle=l?p.b:p.a;p.c.fill()}}).show()}};
 plain.line.flow={still:lanes,live(p,z){z.steps(3,'edge',({x,w,y,amp,lo,hi,was,l})=>{if(!was)return;const m=x+w/2;for(const [a,b] of [[was.hi,hi],[was.lo,lo]])p.line2(m-w,y-a*amp,m,y-b*amp,l?p.b:p.a,1.3)},{fine:true,wide:true}).show()}};
 plain.bars.flow={still:lanes,live(p,z){z.steps(p.mini?4:5,'bars',({x,w,y,amp,lo,hi,l})=>{if(hi-lo>.004)p.box(x,y-hi*amp,max(1,w-1.4),(hi-lo)*amp,l?p.b:p.a)},{under:mixRGB(p.a,p.bg,.8)}).show()}};
 plain.cells.flow={still:lanes,live(p,z){
  z.steps(p.mini?5:6,'cells',({x,w,y,amp,lo,hi,l})=>{const s=p.mini?3.4:4.4,up=round(hi*amp/s),down=round(-lo*amp/s);if(up+down)boxes(p,Array.from({length:up+down},(_,i)=>[x,y-(up-i)*s+.6,max(1,w-1.4),s-1.2]),l?p.b:p.a)},{under:mixRGB(p.a,p.bg,.84)}).show()
 }};
 plain.dots.flow={still:lanes,live(p,z){
  z.steps(p.mini?4.5:5.5,'dots',({x,w,y,amp,lo,hi,l})=>{if(max(hi,-lo)<.004)return;const r=min(2,w*.32);dots(p,[[x+w/2,y-hi*amp,r],[x+w/2,y-lo*amp,r]],l?p.b:p.a)},{under:mixRGB(p.a,p.bg,.86)}).show()
 }};

 plain.area.gram={live(p,z){z.raster(z.b,[p.bg,mixRGB(p.bg,p.tones[0],.6),p.tones[1],p.tones[2],p.tones.at(-1)])}};
 plain.cells.gram={live(p,z){
  const {b}=z,s=p.mini?5:7,cols=max(4,round(b.w/s)),rows=max(4,round(b.h/s)),w=b.w/cols,h=b.h/rows;
  z.raster(b,[p.bg,mixRGB(p.bg,p.tones[0],.6),p.tones[1],p.tones[2],p.tones.at(-1)],cols,rows);
  boxes(p,[...Array.from({length:cols+1},(_,i)=>[b.x+w*i-.5,b.y,1,b.h]),...Array.from({length:rows+1},(_,i)=>[b.x,b.y+h*i-.5,b.w,1])],p.bg)
 }};
 plain.mono.gram={live(p,z){z.raster(z.b,[p.bg,mixRGB(p.bg,p.a,.18),mixRGB(p.bg,p.a,.5),p.a,p.ink])}};
 const ridges=draw=>({live(p,z){
  const {b}=z,n=cmp(round(b.h/11),6,15),dx=b.w*.12,rise=b.h*.46;
  for(const row of z.rows(n)){const x0=b.x+dx*(1-row.u),w=b.w-dx,y=b.y+rise+(b.h-rise-4)*row.u;draw(p,Array.from({length:144},(_,i)=>[x0+w*i/143,y-row.v(i)*rise*.94]),y,row,row.j===n-1)}
 }});
 plain.line.fall=ridges((p,pts,y,row,front)=>{polygon(p.c,[...pts,[pts[143][0],y+1],[pts[0][0],y+1]],p.bg);p.stroke(pts,front?p.ink:p.a,front?1.7:1.1,front?1:.3+.65*row.u)});
 plain.area.fall=ridges((p,pts,y,row,front)=>{polygon(p.c,[...pts,[pts[143][0],y+1],[pts[0][0],y+1]],mixRGB(p.bg,p.a,.12+.5*row.u));p.stroke(pts,front?p.ink:p.bg,front?1.5:.9)});
 plain.dots.fall=ridges((p,pts,y,row,front)=>{polygon(p.c,[...pts,[pts[143][0],y+1],[pts[0][0],y+1]],p.bg);dots(p,pts.filter((_,i)=>i%2).map(([x,y])=>[x,y,front?1.3:.6+.5*row.u]),front?p.ink:p.a,front?1:.35+.6*row.u)});

 for(const k of kinds){
  const r=rails[k];
  plain[k].vol={
   still(p,z){
    const [a,b]=z.tracks;
    for(const t of z.tracks){r.still(p,{...t,up:z.up});z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:11,p.sub,'right')}
    if(z.up)for(const db of z.marks)p.text(num(db,0),a.x-(z.bare?7:5),a.y+a.h*(1-z.at(db)),9.5,p.sub,'right');
    else if(!p.mini&&z.y+z.h-b.y-b.h>20)for(let db=0;db>-49;db-=12)p.text(num(db,0),b.x+b.w*z.at(db),b.y+b.h+11,9.5,p.sub,'center')
   },
   live(p,z){for(const t of z.tracks){const q={...t,up:z.up};if(t.peak>t.body)r.live(p,q,t.body,t.peak,z.hot,.45);if(t.body>0)r.live(p,q,0,t.body,z.hot);if(t.hold>0)r.mark(p,q,min(1,t.hold),z.hot)}}
  };
  plain[k].vu={
   still(p,z){for(const t of z.tracks){r.still(p,t);notch(p,t,z.zero,t.h*.5+3,p.sub,1,.9)}},
   live(p,z){for(const t of z.tracks)if(t.u>0)r.live(p,t,0,t.u,z.zero)}
  };
  const lay=q=>({x:q.x,y:q.y+q.h*.62,w:q.w,h:cmp(q.h*.26,4,22)});
  plain[k].dynamics={still(p,z){for(const q of z.rows)r.still(p,lay(q))},live(p,z){for(const q of z.rows)if(q.v!=null)r.live(p,lay(q),0,q.v)}};
  plain[k].corr={
   still(p,z){r.still(p,z.b);notch(p,z.b,.5,z.b.h*.5+3,p.sub,1,.9)},
   live(p,z){const {big,v}=z;p.text(z.text,big.x+big.w/2,big.y+big.h*.5,min(big.h*.74,big.w*.24),v<0?p.hot:p.ink,'center','figure');if(Number.isFinite(v))r.live(p,z.b,.5,(v+1)/2,v<0?0:1)}
  };
  const foot=({big})=>({x:big.x+2,y:big.y+big.h*.84,w:big.w-4,h:cmp(big.h*.12,4,14)});
  plain[k].loud={
   still(p,z){const q=foot(z);r.still(p,q);if(z.goal!=null)notch(p,q,z.goal,q.h*.5+4,p.hot,1.6)},
   live(p,z){const {big}=z;p.text(z.value,big.x+big.w/2,big.y+big.h*.4,p.fits('−88.8',big.w*.94,big.h*.82),p.ink,'center','figure');if(z.now>0)r.live(p,foot(z),0,z.now,z.goal??1)}
  }
 }
 plain.number.loud={still(){},live(p,{big,value}){p.text(value,big.x+big.w/2,big.y+big.h*.52,p.fits('−88.8',big.w*.98,big.h*1.12),p.ink,'center','figure')}};

 // An open ring from the lower left to the lower right, lit from a to b.
 const open=(p,x,y,r,a,b,col,w,al=1)=>{if(b>a){p.c.lineCap='butt';p.ring(x,y,r,col,w,al,(.75+1.5*a)*PI,(.75+1.5*b)*PI);p.c.lineCap='round'}};
 plain.ring.loud={
  of({big}){const r=max(6,min(big.h*.54,big.w*.46));return {x:big.x+big.w/2,y:big.y+big.h*.5+r*.1,r:r*.92,w:max(3,r*.13)}},
  still(p,z){const q=this.of(z);open(p,q.x,q.y,q.r,0,1,p.sub,q.w,.2);if(z.goal!=null)open(p,q.x,q.y,q.r+q.w*.9,max(0,z.goal-.012),min(1,z.goal+.012),p.hot,q.w*.7)},
  live(p,z){const q=this.of(z),hot=z.goal??1;open(p,q.x,q.y,q.r,0,min(z.now,hot),p.a,q.w);open(p,q.x,q.y,q.r,hot,z.now,p.hot,q.w);p.text(z.value,q.x,q.y,p.fits('−88.8',q.r*1.62,q.r),p.ink,'center','figure')}
 };
 // The ends of the arch stand over −1 and +1 of the scale below it.
 plain.ring.corr={
  of({b,big}){const y=b.y+b.h/2,r=b.w/2;return {x:b.x+r,y,r,k:min(1,(y-big.y-3)/r)}},
  arc(p,z,a,b,col,w,al=1){const q=this.of(z),c=p.c;c.globalAlpha=al;c.lineCap='butt';c.beginPath();c.ellipse(q.x,q.y,q.r,q.r*q.k,0,PI*(1+a),PI*(1+b));c.lineWidth=w;c.strokeStyle=col;c.stroke();c.lineCap='round';c.globalAlpha=1},
  still(p,z){this.arc(p,z,0,1,p.sub,p.mini?5:7,.2);const q=this.of(z),y=q.y-q.r*q.k;p.line2(q.x,y-5,q.x,y+5,p.sub,1,.9)},
  live(p,z){const q=this.of(z),{v}=z,u=(v+1)/2;p.text(z.text,q.x,q.y-q.r*q.k*.34,min(q.r*q.k*.62,q.r*.46),v<0?p.hot:p.ink,'center','figure');if(Number.isFinite(v))this.arc(p,z,min(.5,u),max(.5,u),v<0?p.hot:p.a,p.mini?5:7)}
 };
 // Two dials with a needle each, the pivot at the foot.
 plain.needle.vu={
  layout(p,z){
   z.own=true;const {x,y,w,h}=z,top=y+(p.mini?25:38),foot=y+h-(p.mini?9:13),r=max(8,min((w/4-(p.mini?4:9))/.73,(foot-top)*.94));
   z.tracks.forEach((t,l)=>Object.assign(t,{r,cx:x+w*(l?.75:.25),cy:foot-max(0,(foot-top-r)*.4),to:u=>(u-.5)*1.62}))
  },
  still(p,z){for(const t of z.tracks){
   const {cx,cy,r}=t,spin=u=>t.to(u)-PI/2,c=p.c;c.lineCap='butt';p.ring(cx,cy,r,p.sub,1.2,.9,spin(0),spin(z.zero));p.ring(cx,cy,r-1,p.hot,3.2,1,spin(z.zero),spin(1));c.lineCap='round';
   for(const v of z.marks){const a=t.to(z.at(v)),far=v>=0?p.hot:p.sub;p.line2(cx+r*.9*sin(a),cy-r*.9*cos(a),cx+r*sin(a),cy-r*cos(a),far,1.2);if(r>74&&v!==3)p.text(num(v,0),cx+r*.79*sin(a),cy-r*.79*cos(a),9.5,far,'center')}
   p.text(t.name,cx,cy-r*.36,r>50?12:10,p.sub,'center')
  }},
  live(p,z){for(const t of z.tracks){const {cx,cy,r}=t,a=t.to(cmp(t.u||0,0,1)),col=t.v>0?p.hot:p.ink;p.line2(cx+r*.2*sin(a),cy-r*.2*cos(a),cx+r*.95*sin(a),cy-r*.95*cos(a),col,p.mini?1.4:1.8);p.disc(cx,cy,r*.07,p.ink)}}
 };

 // Columns: the four regions against their target, or the three bands. The numbers over them are set by cells.js.
 const goals=(p,z)=>{across(p,z.b,z.ys.map(q=>q.y));for(const q of z.cols)if(q.lo!=null){const w=q.w*1.3;boxes(p,[[q.x-w/2,q.hi,w,q.lo-q.hi]],p.sub,.22);for(const y of [q.hi,q.lo])p.line2(q.x-w/2,y,q.x+w/2,y,p.sub,1.1,.95)}};
 const box=(q,z)=>({x:q.x-q.w/2,y:z.b.y,w:q.w,h:z.b.h,up:true});
 for(const k of kinds)if(k!=='line')plain[k].towers={
  still(p,z){for(const q of z.cols)rails[k].still(p,box(q,z));goals(p,z)},
  live(p,z){z.veil=k==='dots';for(const q of z.cols)if(q.v!=null){rails[k].live(p,box(q,z),0,q.v,q.out?0:1);if(q.hold!=null&&q.hold<q.y-2)rails[k].mark(p,box(q,z),(z.end-q.hold)/z.b.h);else q.hold=null}}
 };
 const joined=fill=>({still:goals,live(p,z){
  z.veil=true; // a steep line runs through the next number
  const all=z.cols.filter(q=>q.v!=null),pts=all.map(q=>[q.x,q.y]),r=p.mini?3.2:4.6;if(!pts.length)return;
  if(fill)area(p,[[z.b.x,pts[0][1]],...pts,[z.b.x+z.b.w,pts.at(-1)[1]]],z.end,p.a,.3);
  p.stroke(pts,p.a,2);for(const q of all){q.hold=null;p.disc(q.x,q.y,r+1.6,p.bg);p.disc(q.x,q.y,r,q.out?p.hot:p.a);q.y-=r}
 }});
 plain.line.towers=joined(false);plain.area.towers=joined(true);
 plain.ring.towers={
  of(q,z){const r=max(6,min(z.b.w/z.cols.length*.43,z.b.h*.46));return {x:q.x,y:z.b.y+z.b.h*.52,r:r*.9,w:max(2.6,r*.16)}},
  still(p,z){for(const q of z.cols){const o=this.of(q,z),u=y=>(z.end-y)/z.b.h;open(p,o.x,o.y,o.r,0,1,p.sub,o.w,.2);if(q.lo!=null)open(p,o.x,o.y,o.r+o.w*.95,u(q.lo),u(q.hi),p.sub,max(2,o.w*.42),.95)}z.ys=[]},
  live(p,z){z.ys=[];for(const q of z.cols)if(q.v!=null){const o=this.of(q,z);open(p,o.x,o.y,o.r,0,q.v,q.out?p.hot:p.a,o.w);q.hold=null;q.lo=null;q.y=o.y+9}}
 };

 // The curve against its target.
 const curve=draw=>({
  still(p,z){
   const {b,band,end}=z;across(p,b,z.ys);p.line2(b.x,end,b.x+b.w,end,p.sub,1,.8);
   if(!band)return;const c=p.c;c.globalAlpha=.24;c.beginPath();p.trace(band.hi);p.trace([...band.lo].reverse(),false);c.closePath();c.fillStyle=p.sub;c.fill();c.globalAlpha=1;
   for(const q of [band.hi,band.lo])p.stroke(q,p.sub,1,.8);p.line2(b.x,z.zero,b.x+b.w,z.zero,p.sub,1,.6)
  },
  live(p,z){draw(p,z)}
 });
 const strays=(p,z,w)=>{if(z.out)for(let i=0,e=0;i<181;i=e){e=i+1;while(e<181&&!!z.out[e]===!!z.out[i])e++;if(z.out[i]&&e-i>1)p.stroke(z.pts.slice(max(0,i-1),e+1),p.hot,w)}};
 plain.line.tone=curve((p,z)=>{p.stroke(z.pts,p.bg,5,.7);p.stroke(z.pts,p.a,2);strays(p,z,2.4)});
 plain.area.tone=curve((p,z)=>{area(p,[[z.b.x,z.zero],...z.pts,[z.b.x+z.b.w,z.zero]],z.zero,p.a,.42);p.stroke(z.pts,p.a,1.5);strays(p,z,2.2)});
 const columns=(p,z,size)=>z.columns(max(8,round(z.b.w/size))).filter(q=>q.y!=null);
 const upright=(z,q,w)=>[q.x-w/2,min(q.y,z.zero),w,max(1,abs(q.y-z.zero))];
 const both=(p,list,draw)=>{draw(list.filter(q=>!q.out),p.a);draw(list.filter(q=>q.out),p.hot)};
 plain.bars.tone=curve((p,z)=>both(p,columns(p,z,p.mini?7:9),(list,col)=>boxes(p,list.map(q=>upright(z,q,max(1.5,q.w-2))),col)));
 plain.cells.tone=curve((p,z)=>{const s=p.mini?3.6:4.6;both(p,columns(p,z,p.mini?8:11),(list,col)=>boxes(p,list.flatMap(q=>{const n=max(1,round(abs(q.y-z.zero)/s)),d=q.y<z.zero?-1:1;return Array.from({length:n},(_,i)=>[q.x-q.w/2+1,z.zero+(d<0?-s*(i+1):s*i)+.6,q.w-2,s-1.2])}),col))});
 plain.dots.tone=curve((p,z)=>{const r=p.mini?1.9:2.6;both(p,columns(p,z,p.mini?7:9),(list,col)=>dots(p,list.map(q=>[q.x,q.y,r]),col))});

 // Loudness over time: momentary in the shape, short-term and integrated as lines over it.
 const past=draw=>({
  still(p,z){across(p,z.b,z.ys);p.line2(z.b.x,z.end,z.b.x+z.b.w,z.end,p.sub,1,.8);if(z.goal!=null)p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1,.9)},
  live(p,z){for(const run of z.lines[0])draw(p,run,z,z.inks[0]);for(const run of z.lines[1])p.stroke(run,z.inks[1],1.5);for(const run of z.lines[2])p.stroke(run,z.inks[2],1.7)}
 });
 // Places that travel with the sound, or they would tremble.
 const travel=(run,z,size)=>{const slip=frames[tick].t*z.b.w/12,out=[];for(let i=1;i<run.length;i++){const [x,y]=run[i-1],[X,Y]=run[i];for(let at=ceil((x+slip)/size)*size-slip;at<X;at+=size)out.push([at,y+(Y-y)*(at-x)/(X-x||1)])}return out};
 plain.line.history=past((p,run,z,col)=>p.stroke(run,col,1));
 plain.area.history=past((p,run,z,col)=>area(p,run,z.end,col,.36));
 plain.bars.history=past((p,run,z,col)=>boxes(p,travel(run,z,5).map(([x,y])=>[max(z.b.x,x),y,3.4,z.end-y]),col,.6));
 plain.dots.history=past((p,run,z,col)=>dots(p,travel(run,z,5).map(([x,y])=>[x,y,1.5]),col));

 const trace=draw=>({still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.5)},live(p,z){z.lines.forEach((pts,l)=>draw(p,pts,z,z.lanes[l],l?p.b:p.a))}});
 const thin=(pts,z,size)=>{const n=max(2,round(z.b.w/size));return Array.from({length:n+1},(_,i)=>pts[round((pts.length-1)*i/n)])};
 plain.line.scope=trace((p,pts,z,y,col)=>p.stroke(pts,col,1.6));
 plain.area.scope=trace((p,pts,z,y,col)=>{area(p,pts,y,col,.45);p.stroke(pts,col,1.2)});
 plain.bars.scope=trace((p,pts,z,y,col)=>boxes(p,thin(pts,z,5).map(([x,Y])=>[x-1.5,min(y,Y),3,max(1,abs(y-Y))]),col));
 plain.dots.scope=trace((p,pts,z,y,col)=>dots(p,thin(pts,z,5).map(([x,Y])=>[x,Y,1.7]),col));
 return plain
})();

'use strict';
// A meter may take another shape than its skin draws: a plain one of plain.js, or that of another skin.
// state.shapes[skin][part] names it, and without an entry the skin draws its own. Colours and lettering stay the skin's.
const shapes=(()=>{
 const names={number:'Number',bars:'Bars',line:'Line',area:'Area',cells:'Cells',dots:'Dots',ring:'Ring',needle:'Needle',layers:'Layers',mono:'One color'};
 const drawn={space:['space','slider'],four:['towers'],bands:['towers']},keys=part=>drawn[part]||[part];
 const of=id=>plains[id]||looks[id],made=new Map();
 // Which part of a look a meter shows now. `bare` is the visual slot, which draws the waterfall without its title.
 const part=(id,bare)=>id==='line'?'space':id==='tone'&&audition.info.broad?'four':id==='gram'&&(bare?state.visual===0:state.waterfall)?'fall':id;
 const chosen=part=>{const id=state.shapes[lookID()]?.[part];return id!=null&&id!=lookID()&&of(id)?.[keys(part)[0]]?id:null};
 // Rays or wedges around a hub never come in red, orange or crimson.
 // Such a drawing takes the skin's cool colours when it was lent to a warm skin, or when a warm set was chosen,
 // and the view that shows rays does so in every skin.
 const rays={space:['bars','cells','8','12','13','14','15','16','20'],vu:['8','16'],loud:['8','12'],corr:['12']};
 const warm=v=>{const [,C,h]=lch(v);return C>.05&&h>-.35&&h<1.25},cool=t=>[t.a,t.b,...t.ramp,t.sub].find(v=>!warm(v));
 // `sample` names the part and the shape of a picture in the gear (cards.js).
 function look(id,bare,sample){
  const skin=lookID(),q=sample?.part??part(id,bare),want=sample?sample.shape:chosen(q),spokes=q==='space'&&fieldView()===4;
  if(!looks[skin]||want==null&&!tint&&!spokes)return looks[skin]; // none before the first skin is set
  const t=skinTone(),calm=(spokes||!!rays[q]?.includes(String(want??skin)))&&[t.a,t.b,t.hot,...t.ramp].some(warm),main=calm?cool(t):t.a;
  const key=[skin,state.light,q,want,main,calm].join();let l=made.get(key);
  if(!l){
   const own=dress(skin,main),lend=want==null?own:plains[want]||dress(want,main);
   l={...own,calm,tag:[want??'',main,calm].join()};for(const k of keys(q))l[k]=lend[k];made.set(key,l)
  }
  return l
 }
 // The spectrum in its present shape, in the colour of the strong notes.
 const hot=sample=>{const id=(sample?sample.shape:chosen('freq'))??lookID();return (plains[id]||glowing(id,pen.hot)).freq};
 // The shapes a part can take, the plain ones first. The skin's own is not in the list.
 const list=part=>[...Object.keys(plains),...Object.keys(looks)].filter(id=>id!=lookID()&&of(id)[keys(part)[0]]);
 function choose(part,id){
  const skin=lookID(),all={...state.shapes},own={...all[skin]};
  if(id==null)delete own[part];else own[part]=id;
  if(Object.keys(own).length)all[skin]=own;else delete all[skin];
  change('shapes',all)
 }
 return {names,part,chosen,look,hot,list,choose,warm,cool}
})();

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
    field:{db:-12,pan:-.12,corr:.62,max:1,xyMax:.75,reference:1,profiles:[body,body,body],body,peaks,trace:peaks,envelope:peaks,line:peaks.map(Math.sqrt),xy}}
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

'use strict';
// One function per meter: it reads the measurement, finds the places in its box and hands both to the
// look of the skin. No shape is drawn here. A `bare` cell sits in a frame of the page that names it already.
const cells=(()=>{
 const {min,max,floor,round,hypot,PI}=Math,p=pen,fl=v=>v==null?'—':num(v),signed=v=>Number.isFinite(v)?(v>=0?'+':'')+num(v,2):'—';
 let L=null,k=1,plainly=false; // the look that is on, how many units of the board make a point of the page, and a picture without names and scales
 // The half circle runs from out of phase over L, mono and R. A look with a full ring doubles each angle.
 const turns=Array.from({length:181},(_,i)=>[Math.sin((i-90)*Math.PI/90),-Math.cos((i-90)*Math.PI/90)]);
 // Paper, name and scales: all of a cell that stands still.
 function ground(s,name,paint){
  p.still([s.id,...name].join(),s.x,s.y,s.w,s.h,()=>{if(!s.bare)L.paper(p,s);paint()},!s.bare)
 }
 const title=(s,v)=>plainly||L.title(p,v,s.x+(p.mini?10:16),s.y+(p.mini?13:19),p.mini?10.5:12);
 const note=(v,x,y,align='left',col=p.sub,size=p.mini?10:11)=>plainly||p.text(v,x,y,size,col,align);
 // In a bar one more button stands beside the gear (meter-controls.js), so a title row ends that much earlier.
 const spare=()=>bar?22:0;
 // A reading at the right end of a title row, `seat` from the edge. Where it would touch the title it stays away.
 const aside=(s,name,v,seat)=>{const m=p.mini,end=s.x+s.w-seat-spare();if(end-p.wide(v,m?10:11)-6>s.x+(m?10:16)+p.wide(name,m?10.5:12,'title'))note(v,end,s.y+(m?13:19),'right')};
 // What is read under the pointer, on a plate of its own: the graph runs on behind it.
 const plate=(v,x,y,wide)=>{const c=p.c;c.fillStyle=p.bg;c.globalAlpha=.92;c.fillRect(x,y,wide,20);c.strokeStyle=p.sub;c.lineWidth=1;c.globalAlpha=.6;c.strokeRect(x+.5,y+.5,wide-1,19);c.globalAlpha=1;note(v,x+wide/2,y+10,'center',p.ink,11.5)};

 // The strong notes by colour: the same drawing once more in the hot colour, seen through a mask that lets the peak of
 // each note shine and fades below it. Columns are lit from their top down to one depth for the whole note, the stronger the
 // note the deeper, and by whole rows where they have rows. It hangs on the remembered level, so it stands still while the
 // column plays. A look can also name the stretch that is one column to it.
 const veil=document.createElement('canvas'),mask=document.createElement('canvas');let shine=null,sink=null;
 function glow(s,b,z,notes,N,seat){
  const c=p.c,m=c.getTransform(),{cut}=p,x0=floor(b.x*m.a+m.e),y0=floor(b.y*m.d+m.f),W=Math.ceil(b.w*m.a)+1,H=Math.ceil(b.h*m.d)+1,g=veil.getContext('2d'),h=mask.getContext('2d');
  const px=x=>x*m.a+m.e-x0,at=i=>px(b.x+b.w*i/N),deep=max(16,-13/state.floor*b.h)*m.d;let top=H,foot=0;
  for(const q of [veil,mask]){if(q.width<W)q.width=W;if(q.height<H)q.height=H}
  if(!shine){
   shine=h.createRadialGradient(0,0,0,0,0,1);sink=h.createLinearGradient(0,0,0,1);
   for(const v of [shine,sink]){v.addColorStop(.5,'#000');v.addColorStop(1,'#0000')}
  }
  h.setTransform(1,0,0,1,0,0);h.clearRect(0,0,W,H);
  const lay=(x,y,w,t,al)=>{h.globalAlpha=al;h.fillRect(x,y,w,t)},open=(y,t)=>{top=min(top,y);foot=max(foot,y+t)};
  for(const q of notes){
   const [x,y]=seat(q.i),own=L.freq.lit?.(p,z,x);
   if(own||cut){
    const loud=z.Y(q.v),strip=(l,r,u)=>{
     const deep=(z.end-loud)*u*.5,Y=loud*m.d+m.f-y0;l=round(px(l));r=round(px(r));
     if(p.row){const foot=max(0,round(p.row(loud+deep)*m.d+m.f-y0));h.setTransform(1,0,0,1,0,0);h.fillStyle='#000';lay(l,0,r-l,foot,1);open(0,foot);return}
     const t=max(1,deep*1.5*m.d);h.setTransform(1,0,0,t,0,Y);h.fillStyle=sink;lay(l,-Y/t,r-l,Y/t+1,min(1,u*4));open(0,Y+t)
    };
    if(own)strip(...own,q.u);
    else for(let n=cut.length,u=q.from/N*n,v=q.to/N*n,k=floor(u);k<v&&k<n;k++)strip(b.x+b.w*k/n,b.x+b.w*(k+1)/n,q.u*(k===floor(q.i/N*n)?1:fit(min(v,k+1)-max(u,k))))
   }else{
    const X=px(x),Y=y*m.d+m.f-y0,l=(X-at(q.from))*1.3+6*m.a,r=(at(q.to)-X)*1.3+6*m.a,al=q.u*(2-q.u);h.fillStyle=shine;
    h.setTransform(l,0,0,deep,X,Y);lay(-1,-1,1,2,al);h.setTransform(r,0,0,deep,X,Y);lay(0,-1,1,2,al);open(Y-deep,2*deep)
   }
  }
  top=max(0,floor(top));foot=min(H,Math.ceil(foot));if(foot<=top)return;
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.save();g.setTransform(m.a,0,0,m.d,m.e-x0,m.f-y0);g.lineCap=g.lineJoin='round';
  p.on(g,()=>p.hotter(()=>shapes.hot(s.sample).live(p,{...z,paint:p.hot,other:null,hold:null,top:null,lit:true})));
  g.restore();g.globalCompositeOperation='destination-in';g.drawImage(mask,0,top,W,foot-top,0,top,W,foot-top);g.globalCompositeOperation='source-over';
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(veil,0,top,W,foot-top,x0,y0+top,W,foot-top);c.restore()
 }
 function freq(s){
  const {x,y,w,h,bare,hover}=s,m=p.mini,c=p.c,n=s.n??tick,f=frames[n];
  const pad=m?8:19,b={x:x+(m?29:46),y:y+(bare?12:m?28:42)};
  b.w=x+w-pad-b.x;b.h=y+h-(m?21:29)-b.y;
  if(b.h<1||b.w<1)return;
  if(!s.sample)updateSpectrum(f);
  const end=b.y+b.h,right=b.x+b.w,X=hz=>b.x+b.w*F(hz),Y=db=>b.y+b.h*fit(db/state.floor);
  // The width of the buttons in meter-controls.js and eq.css.
  const room=w/k-spare(),free=bare?0:w-((room<164?96:room<312?178:room<396?236:320)+spare())*k;
  const name=free<pad+44?'':free<129?'SPEC':free<336?'SPECTRUM':'SPECTRUM / dBFS';
  const z={...s,b,end,X,Y,strong:strongMode()};
  ground(s,['freq',gridLo,gridHi,state.linear,state.tickHz,state.floor,name,strongMode()===1],()=>{
   if(name)title(s,name);
   z.xs=[];z.ys=[];let last=-Infinity;
   for(const hz of gridLines(b.w)){
    const u=X(hz);
    if(hz!==gridHi&&(u-last<(m?31:39)||right-u<(m?34:48)))continue;
    last=u;z.xs.push({x:u,text:freqLabel(hz),align:hz===gridLo?'left':hz===gridHi?'right':'center'})
   }
   const step=m?24:h<200||state.floor<-100?18:12;
   for(let i=0;i>=state.floor;i-=step)z.ys.push({y:Y(i),text:num(i,0)});
   L.freq.still(p,z);
   for(const q of z.xs)note(q.text,q.x,end+(m?12:15),q.align,p.sub,m?10:12);
   for(const q of z.ys)note(q.text,b.x-7,q.y,'right',p.sub,m?10:12)
  });
  // Bands leave a few points far apart, but the looks count on one at every step: fill the straight parts in between.
  const line=v=>{
   const q=specPoints(v,b);if(!state.bands)return q;
   const n=max(2,min(1440,Math.ceil(b.w*2)));let j=0;
   return Array.from({length:n},(_,i)=>{
    const X=b.x+b.w*(i+.5)/n;let top;
    while(j<q.length-2&&q[j+1][0]<=X){const a=q[++j];if(!top||a[1]<top[1])top=a}
    if(top)return top;
    const [u,y]=q[j],[U,Y]=q[j+1];return [X,y+(Y-y)*fit((X-u)/(U-u||1))]
   })
  };
  const v=traces[0].values,other=traces[1]?.values,labels=f.channel===6?['M','S']:['L','R'];
  // Two lines have a colour each, so there the strong notes get marks.
  const N=v.length,loud=i=>other?max(v[i],other[i]):v[i],strong=other&&strongMode()===3?2:strongMode(),{notes}=traces.memory;
  // The loudest cell now within `reach` cells of k. A note that slides or dies away leaves the place where it was loudest.
  const near=(k,reach)=>{const to=min(N-1,k+reach);for(let i=max(0,k-reach);i<=to;i++)if(loud(i)>loud(k))k=i;return k},top=near(traces.memory.top,round(N/120));
  let j=top,second=!!other&&other[j]>v[j];
  const at=hover&&!audition.held&&hover.x>=b.x&&hover.x<=right&&hover.y>=b.y&&hover.y<=end;
  if(at){j=min(N-1,floor((hover.x-b.x)/b.w*N));second=!!other&&other[j]>v[j]}
  const db=(second?other:v)[j],hz=Hz(at?(hover.x-b.x)/b.w:(j+.5)/N);
  // Colour by level or by band is the listener's choice. Otherwise the look uses its own.
  z.mild=strong===3;z.paint=state.colorScale===1||state.colorScale&&!other?spectrumColors(c,b,z.mild):null;
  z.pts=v.some(d=>d>state.floor)?line(v):null;
  z.other=other?.some(d=>d>state.floor)?line(other):null;
  z.hold=state.hold&&state.mode!==2?[line(traces[0].peak),...(other?[line(traces[1].peak)]:[])]:null;
  // Where the mark of a note sits: at the place of the note, as high as the line is close by. Bars carry it in their middle.
  const seat=i=>{
   const cut=L.freq.bars&&p.cut?p.cut.length:0,q=floor(i/N*cut);let k=near(round(i),round(N/360));
   if(cut){k=floor(N*q/cut);for(let n=k+1;n<floor(N*(q+1)/cut);n++)if(loud(n)>loud(k))k=n}
   const u=cut?(q+.5)/cut:(i+.5)/N,on=line=>line[min(line.length-1,floor((k+.5)/N*line.length))][1];
   return [b.x+b.w*u,z.pts?min(on(z.pts),z.other?on(z.other):end):on(z.other)]
  };
  const single=strong===1&&loud(top)>state.floor;z.top=single?seat(traces.memory.place):null;
  // The line as it was n frames ago, while the axis has stayed the same.
  z.before=back=>{
   const q=frames[n-back],d=q&&q.lo===f.lo&&q.hi===f.hi&&q.channel===f.channel&&(q.detail||q.s);
   return d&&d.length===N?line(Float32Array.from(d,u=>u*.1)):null
  };
  c.save();clipBox(c,b);
  if(state.colorScale===2)for(const edge of [60,250,4000])if(edge>gridLo&&edge<gridHi){c.setLineDash([4,4]);p.line2(X(edge),b.y,X(edge),end,p.sub,.8,.6);c.setLineDash([])}
  p.cut=p.row=null;if(z.mild)p.milder(()=>L.freq.live(p,z));else L.freq.live(p,z);
  if(single)L.freq.sign(p,{...z,at:z.top,alone:true});
  if(strong===3&&z.pts&&notes.length)glow(s,b,z,notes,N,seat);
  if(strong===2&&(z.pts||z.other)){
   // The louder, the larger, and the loudest on top.
   traces.memory.apart=max(m?11:16,L.freq.bars&&p.cut?b.w/p.cut.length:0)/b.w*N;const most=max(...notes.map(q=>q.v));
   for(const q of [...notes].sort((a,b)=>a.v-b.v)){
    const [x,y]=seat(q.i),{whole}=L.freq,g=whole?1:Math.sqrt(q.u)*(.7+.3*fit((q.v-most+18)/18));if(q.u<.06||y>end-1)continue;
    c.save();p.grain=c.getTransform().a;if(whole)c.globalAlpha=q.u;else{c.translate(x,y);c.scale(g,g);c.translate(-x,-y)}
    L.freq.sign(p,{...z,at:[x,y],end:y+(end-y)/g});p.grain=0;c.restore()
   }
  }else traces.memory.apart=0;
  if(at)p.line2(hover.x,b.y,hover.x,end,p.sub,.9);
  if(bare)drawSelection(c,b,p.a,p.ink);
  if(!s.sample)audition.draw(c,b,s.W??w,s.H??h);
  c.restore();
  const ch=other?labels[+second]+' ':f.channel?specChannels[f.channel]+' ':'';
  if(bare){
   const read=db>state.floor?ch+nearestNote(hz,f)+peakHz(hz,f)+'  '+fl(db)+' dBFS':'—';
   pointerAxis=b;setText('peakFreq',read);
   const t=$('spTip');if(audition.held)t.hidden=true;else drawProbe(c,b,v,other,labels,p.a,p.hot,p.ink,p.bg,w);
   audition.open(b,t.hidden?null:[t.offsetLeft-c.canvas.offsetLeft,t.offsetTop-c.canvas.offsetTop,t.offsetWidth,t.offsetHeight]);return
  }
  if(name&&!audition.armed&&free>(m?177:220)){
   c.save();clipBox(c,{x,y,w:free,h:b.y-y});
   note(at||db>state.floor?ch+(!m&&free>=416?nearestNote(hz,f):'')+(at?hzRead(hz):peakHz(hz,f,true))+(free<315?'':'   '+fl(db)+' dBFS'):'—',x+free-3,y+(m?13:19),'right',p.sub,m?10.5:12.5);
   c.restore()
  }
  let spot=null;
  if(at){
   const read=noteName(hz)+'  '+hzShort(hz),wide=p.wide(read,11.5)+14,up=hover.y-28;
   spot=[hover.x+10+wide>right?max(b.x,hover.x-10-wide):hover.x+10,up<b.y?min(end-20,hover.y+20):up,wide,20];plate(read,...spot)
  }
  if(!s.sample)audition.open(b,spot)
 }

 const fieldNames=[['LEVEL','POLAR LEVEL','PL'],['SAMPLE','POLAR SAMPLE','PS'],['LISS','LISSAJOUS','LS'],['3D','3D','3D'],['RAYS','POLAR RAYS','PR'],['XY','XY LINE','XY'],['SKIN','SKIN LEVEL','SL'],['FFT','POLAR FFT','FFT'],['POLAR','POLAR PEAK','PP']];
 const bandNames=['Full','Sub','Low','Mid','High'],spots=new Float32Array(1<<15);
 let lastRef=null;
 // A look with a full ring draws half of it as well: `space.half` holds what is drawn otherwise there.
 const halves=new Map(),imager=(a=L.space)=>{
  if(!state.half||!a.ring||state.scope===1)return a;
  if(!halves.has(a))halves.set(a,{...a,...a.half,ring:false});
  return halves.get(a)
 };
 function space(s){
  const {x,y,w,h,bare}=s,m=p.mini,c=p.c,q=fieldData(tick),now=frames[tick].t,on=q.db>=state.gate&&q.max>1e-8;
  const view=fieldView(),deep=state.depth,plane=state.scope===1,look=imager(),ring=plane||!!look.ring;
  const all=w/k-spare(),room=all-(L.space.ring&&!plane?23:0),seat=((all>=390?188:114+all-room)+spare())*k; // a ring has one button more in its title row
  // A tall cell has room for both lines below the figure. A wide one puts the correlation beside it, and its number into the title row unless the cell is low: there it would sit on MONO.
  const open=bare&&document.body.dataset.detail==='space',plain=bare&&!open;
  const tall=!m&&!plain&&h>w*1.3&&w>=190,side=!m&&!tall&&!plain&&w>=215,W=w-(side?38:0),top=plain?m?4:5:m?28:open?34:42,foot=m?20:tall?86:plain?24:38,free=h-top-foot;
  // Over a large figure stands a word. A small one has none and takes that room for itself.
  const rim=1+(look.rim||0),edge=m?14:21,radius=lift=>(ring?min(W*.5-edge,free*.5-lift):min(W*.5-edge*.6,free-lift))/rim,most=ring?44:70,fits=radius(ring?m?11:plain?14:17:m?13:18);
  const r=max(5,(fits>most?fits:min(most,radius(4)))*(deep?.8:1));
  const cx=x+W*(deep?.46:.5),cy=ring?y+top+free*(deep?.56:.5):y+h-foot-max(0,free-r-16)*.5;
  const dirs=ring&&!plane?turns:angles,turn=ring&&!plane?PI/90:PI/180;
  const g={...s,look,half:look!==L.space,ring,plane,view,r,cx,cy,side,tall,free,dirs,turn,deep};
  // The place of direction i, 0 to 180, at u of the full radius. i may lie between two directions.
  g.at=(i,u=1)=>{const d=dirs[i]||[Math.sin((i-90)*turn),-Math.cos((i-90)*turn)];return [cx+d[0]*r*u,cy+d[1]*r*u]};
  g.marks=plane?[['L',45],['R',135]]:ring?[['L',45],['R',135],...(r>44?[['MONO',90],['−PH',0]]:[])]:r>30?[['L',45],['R',135],...(r>70?[['MONO',90]]:[])]:[];
  const label=(deep?'3D ':'')+fieldNames[view][1]+(state.band&&room>=300?' · '+bandNames[state.band].toUpperCase():'');
  const corr=on?q.corr:NaN,wide=!bare&&!m&&room>=280&&x+58+p.wide(label,12,'title')<x+w-seat;
  // The balance lies under the middle of the figure. Only where the number leaves it no length there does it move aside.
  const axis=x+(tall?w:W)*.5,beside=wide||bare||tall?1/0:x+w-axis-(m?57:67),mid=beside<28?x+(w-46)*.5:axis;
  const half=tall?min(w*.36,150):wide||bare?min(r*.81,W*.4):max(6,min(r*.81,beside<28?mid-x-16:beside));
  const pan={x0:mid-half,y0:y+h-(m?9:tall?20:13),x1:mid+half,y1:y+h-(m?9:tall?20:13),names:['L','','R'],kind:'pan'};
  const span=min(r*(ring?.7:.46),70),level=ring?cy:cy-r*.48;
  const phase=tall?{x0:mid-half,y0:y+h-54,x1:mid+half,y1:y+h-54,names:['−1','0','+1'],kind:'corr'}:side&&{x0:x+w-34,y0:level+span,x1:x+w-34,y1:level-span,names:['−1','0','+1'],kind:'corr'};
  const name=fieldNames[view],short=room<(deep?225:181)?name[2]:room<244?name[0]:name[1];
  const words=()=>{for(const [v,i] of g.marks){const [X,Y]=g.at(i,(plane&&look.mark||rim)+(m?8:11)/r);deep&&i===90?note(v,X-r*.2,Y,'right'):note(v,X,Y,'center')}};
  ground(s,['space',view,deep,ring,state.band,room>=300],()=>{
   if(!bare&&room>=(deep?154:132))title(s,(deep?'3D ':'')+short+(state.band&&room>=300?' · '+bandNames[state.band].toUpperCase():''));
   if(!deep){look.still(p,g);words()}
   for(const q of phase?[pan,phase]:[pan]){
    L.slider.still(p,q);
    const X=u=>q.x0+(q.x1-q.x0)*u,Y=u=>q.y0+(q.y1-q.y0)*u,up=q.x0===q.x1;
    if(up)q.names.forEach((v,i)=>note(v,q.x0+9,Y(i/2),'left',p.sub,10));
    else{note(q.names[0],q.x0-(m?6:9),q.y0,'right',p.sub,m?9.5:10.5);note(q.names[2],q.x1+(m?6:9),q.y0,'left',p.sub,m?9.5:10.5)}
   }
  });
  if(!bare){
   if(!m&&room>=540)note(on?balanceText(q.pan):'—',x+w*.48,y+19,'center');
   const own=tall&&!wide; // in a high, narrow cell the balance takes the whole foot: the number stands over its own line
   p.text(signed(corr),wide?x+w-seat:own?axis:x+w-6,wide?y+(m?13:19):y+h-(own?70:m?9:13),m?10:12,corr<0?p.hot:p.ink,own?'center':'right')
  }
  if(open&&!m){
   note(on?num(q.db)+' dBFS RMS':'— dBFS',x+4,y+12);
   if(w>460)note('Side / Mid   '+(on?sideMidText(q):'—'),x+w/2,y+12,'center');
   note((state.relative?'AUTO':'1:1')+(state.scope?'':' · '+['PEAK','RMS','ENV'][state.detector]),x+w-4,y+12,'right')
  }
  const size=on&&(view===1||plane)?reach(q,now,plane)*r:0;
  if(deep){depth(g,on&&q,now,size);words()}else pasts.delete(s.id);
  if(on)size?samples(g,trail(q,now),now,size):section(g,q);
  else look.idle?.(p,g);
  L.slider.live(p,pan,on?q.pan:NaN);if(phase)L.slider.live(p,phase,corr)
 }
 // The correlation in a skin's own frame, between a name and a number of the page.
 function line(s){
  const Y=s.y+s.h/2,q={x0:s.x+9,y0:Y,x1:s.x+s.w-9,y1:Y,names:['−1','0','+1'],kind:'corr'};
  ground(s,['line'],()=>L.slider.still(p,q));L.slider.live(p,q,s.v)
 }
 // One measured section: how far the sound reaches in each direction, and the outline it left behind.
 function section(g,q,past=false){
  const v=g.view,data=q.profiles?.[state.detector],live=v===8?q.body:v===6?q.envelope||data:data;
  if(live?.length!==181)return;
  const gain=.985/(state.relative?max(q.reference||0,q.max,1e-8):1);
  const radii=d=>d&&Float32Array.from(d,u=>polarRadius(u*gain));
  const body=radii(live),size=loudSize(),edge=past&&v!==4?null:v===8?state.peakTrail&&q.line?q.line.map(u=>u*size):null:v===4?radii(q.peaks||data):radii(state.trail&&q.trace||q.peaks);
  if(v===4)g.look.rays(p,g,body,edge,state.trail?radii(q.envelope):null);
  else g.look.live(p,g,body,edge)
 }
 // Samples fill the figure up to the loudest of the last moments.
 function reach(q,now,plane){
  const peak=q.reference||(plane?q.xyMax:q.max);
  if(lastRef?.time!==now||lastRef.tag!==q.tag){
   const dt=lastRef?now-lastRef.time:1;
   lastRef={time:now,tag:q.tag,value:state.response&&lastRef?.tag===q.tag&&dt>=0&&dt<.4?max(peak,lastRef.value*Math.exp(-dt/.62)):peak}
  }
  return .955/(state.relative?max(1e-8,lastRef.value):1)*loudSize()
 }
 // The measurements that belong together, newest first, as far back as `far` seconds.
 function trail(q,now,far=state.depth?0:state.trail/60){
  const out=[];
  for(let i=tick;i>=0;i--){
   const t=frames[i].t,d=fieldData(i);
   if(i<tick&&now-t>far||d.tag!==q.tag||d.db<state.gate||!d.max)break;
   out.push([d,t])
  }
  return out
 }
 // Every sample where it falls. Older ones fade within the time the listener set for the trail.
 function samples(g,trail,now,size,open=false){
  const c=p.c,{cx,cy,plane}=g,wire=plane&&state.linkDots,layers=[];
  let count=0;
  for(let i=trail.length-1;i>=0;i--){
   if(i>1&&i%max(1,Math.ceil((trail.length-1)/(state.trail>9?8:4))))continue;
   const [{xy},t]=trail[i],z=fit((now-t)*60/max(1,state.trail)),from=count;
   const skip=2*max(1,Math.ceil(xy.length/(economy?1400:2800)));
   for(let j=0;j<xy.length&&count<spots.length-1;j+=skip){
    let sx=xy[j],sy=xy[j+1];
    if(!plane&&sy<0){sx=-sx;sy=-sy}
    if(g.ring&&!plane){const d=hypot(sx,sy)||1,a=2*sx*sy/d;sy=(sy*sy-sx*sx)/d;sx=a}
    spots[count++]=cx+sx*size;spots[count++]=cy-sy*size
   }
   layers.push({from,to:count,age:i?.52*(1-z)**1.35:1})
  }
  c.save();if(!open)clipBox(c,{x:g.x+3,y:g.y+(g.bare?2:22),w:g.w-6,h:g.h-(g.bare?20:40)});
  (wire?g.look.wire:g.look.dots)(p,g,spots,layers);c.restore()
 }
 // Depth is time. The sections of the last moments stand behind the one of now: the skin draws each once,
 // from its own measurement, and it moves back as it ages. Nothing is shown that was not measured.
 const pasts=new Map();
 function depth(g,q,now,size){
  const c=p.c,{cx,cy,r}=g,R=r*1.3+14,W=2*R,H=R+(g.ring?R:r*.2+18),a=min(c.getTransform().a,900/W);
  const show=(el,z,al)=>{const f=1-.19*z;c.globalAlpha=al;c.drawImage(el,cx+r*.31*z-R*f,cy-r*.4*z-R*f,W*f,H*f);c.globalAlpha=1};
  const paint=(el,draw)=>{const o=el.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,el.width,el.height);o.setTransform(a,0,0,a,(R-cx)*a,(R-cy)*a);o.lineCap=o.lineJoin='round';p.on(o,draw)};
  const frame=p.sprite(['deep',g.view,g.ring,cx,cy].join(),W,H,o=>{o.translate(R-cx,R-cy);g.look.still(p,g)});
  show(frame,1,.35);show(frame,0,.9);
  if(q){
   const span=max(9,state.trail)/60,n=min(economy?5:8,Math.round(span*32)),step=span/n,run=trail(q,now,span);
   const key=[p.tag,g.view,q.tag,r,cx,cy,a,step].join();let s=pasts.get(g.id);
   if(s?.key!==key)pasts.set(g.id,s={key,all:new Map(),free:[]});
   const want=[];
   // A pause or another band ends the row.
   for(let i=Math.ceil(now/step)-1;i*step>now-span&&i*step>=run.at(-1)[1];i--)want.push(i);
   for(const [i,f] of s.all)if(!want.includes(i)){s.all.delete(i);s.free.push(f.el)}
   for(const i of want.reverse()){
    const [d,t]=run.findLast(f=>f[1]>=i*step);let f=s.all.get(i);
    if(f?.d!==d){
     let el=f?.el||s.free.pop();
     if(!el){el=document.createElement('canvas');el.width=Math.ceil(W*a);el.height=Math.ceil(H*a)}
     p.past=i%9;paint(el,()=>size?samples(g,[[d,t]],t,size,true):section(g,d,true));p.past='';s.all.set(i,f={el,t,d})
    }
    const z=(now-f.t)/span;if(z>0)show(f.el,z,.1+.5*(1-z)**1.4)
   }
  }
 }

 function flow(s){
  const {x,y,w,h,bare}=s,m=p.mini,c=p.c,now=frames[tick].t,span=state.span;
  const left=x+(m?18:31),right=x+w-(m?8:19),len=right-left,top=y+(bare?4:m?23:32),hh=(h-(top-y)-(m?6:8))/2;
  if(len<8||hh<4)return;
  const z={...s,x0:left,x1:right,len,span,now,top,end:top+2*hh,amp:hh*.47,lanes:[0,1].map(l=>top+hh*(l+.5))};
  ground(s,['flow',span],()=>{
   if(!bare){title(s,'WAVEFORM');aside(s,'WAVEFORM',span+' s',m?36:47)}
   L.flow.still(p,z);
   for(let l=0;l<2;l++)note(l?'R':'L',left-(m?6:9),z.lanes[l],'right')
  });
  // What was drawn scrolls on. `draw(o)` adds the newest columns: o.lo(j,l) and o.hi(j,l) are the signed
  // extremes of column j in channel l, at x=o.at(j).
  let nth=0;
  // `lap`: how many columns a figure reaches into the ones beside it. So much is drawn again until it is final.
  z.strip=(key,draw,layers=1,grain=1,lap=0)=>strip(c,s.id+nth++,[p.tag,p.a,key],left,top,len,2*hh,span,now,(g,from,at,cols,layer,first)=>{
   const bins=stereoBuckets(cols,span,now,max(0,from));
   p.on(g,()=>draw({from,at,cols,layer,first,lo:(j,l)=>j<0?0:max(-1,bins[j*4+l*2]),hi:(j,l)=>j<0?0:min(1,bins[j*4+l*2+1])}))
  },layers,grain,lap);
  // The outline of channel l, as one closed path on the strip.
  z.contour=(o,l,gain=1)=>{
   const g=p.c,yy=z.lanes[l],a=z.amp*gain;
   for(let j=o.from;j<o.cols;j++)g[j===o.from?'moveTo':'lineTo'](o.at(j),yy-o.hi(j,l)*a);
   for(let j=o.cols-1;j>=o.from;j--)g.lineTo(o.at(j),yy-o.lo(j,l)*a);
   g.closePath()
  };
  // Steps about `size` points wide, each with the extremes of its own stretch of time, so a step keeps its
  // height as it moves. paint({x, w, y, amp, lo, hi, was, l, i}): i counts the steps from the start of the sound,
  // `was` is the step before (only with `wide`: the step looks at its neighbours or reaches into them).
  // A regular pattern that runs by quickly trembles. So a step lasts at least a tenth of a second, and `under` is
  // the exact outline behind the steps, which softens the gaps. Fine steps stay fine: only every n-th has a gap.
  z.pace=len/span/10;
  z.steps=(size,key,paint,{fine=false,under,wide=false}={})=>{
   const a=c.getTransform().a,unit=max(1,Math.round(a))/a,u=max(1,fine?Math.round(size/unit):Math.ceil(max(size,z.pace)/unit-.5)),n=fine?Math.ceil(z.pace/(u*unit)-.01):1;
   return z.strip(['steps',u,n,key].join(),o=>{
    if(under)for(let l=0;l<2;l++){p.c.beginPath();z.contour(o,l);p.c.fillStyle=under;p.c.fill()}
    const was=[];
    for(let i=floor((o.first+o.from)/u);i*u<o.first+o.cols;i++)for(let l=0;l<2;l++){
     let lo=0,hi=0;
     for(let j=max(0,i*u-o.first);j<min(o.cols,(i+1)*u-o.first);j++){lo=min(lo,o.lo(j,l));hi=max(hi,o.hi(j,l))}
     paint({x:o.at(i*u-o.first),w:u*unit,y:z.lanes[l],amp:z.amp,lo,hi,was:was[l],l,i,n,gap:i%n===0});was[l]={lo,hi}
    }
   },1,u,wide?u:0)
  };
  L.flow.live(p,z)
 }
 // The spectrum over time: as a picture, or as one line behind another.
 function gram(s){
  const {x,y,w,h,bare}=s,m=p.mini,fall=s.sample?s.sample.part==='fall':bare?state.visual===0:state.waterfall,span=state.span,now=frames[tick].t;
  const pad=m?9:16,top=y+(bare?3:m?27:33),b={x:x+pad,y:top,w:w-2*pad,h:y+h-(m?7:12)-top};
  if(b.w<8||b.h<8)return;
  const z={...s,b,span,now},look=fall?L.fall:L.gram;
  ground(s,['gram',fall,span],()=>{
   if(!bare){const name=fall?'WATERFALL':m&&w-spare()<168?'SPECTRO':'SPECTROGRAM';title(s,name);aside(s,name,span+' s',m?36:47)}
   look.still?.(p,z)
  });
  if(!fall){z.raster=(q,inks,cols,rows)=>editions.spectrogram(p.c,q.x,q.y,q.w,q.h,span,now,inks,cols,rows);look.live(p,z);return}
  // rows run from the oldest, u=0, to the newest, u=1. v(i) is 0 to 1 for i in 0…143, low to high.
  z.rows=n=>{
   const rows=[];let i=0;
   for(let j=0;j<n;j++){
    const u=j/(n-1),t=now-span*(1-u);
    while(i<historyRows.length-1&&historyRows[i].t<t)i++; // the newest row stays, though the clock runs ahead of it
    const q=historyRows[i];
    if(q&&Math.abs(q.t-t)<.15)rows.push({u,j,v:a=>fit((q.s[a]+84)/72)})
   }
   return rows
  };
  look.live(p,z)
 }

 // 0 dBFS at the end, −54 at the start. Half the length is the loudest 18 dB.
 const rise=db=>1-fit(-db/54)**(2/3);
 function vol(s){
  const {x,y,w,h,bare}=s,m=p.mini,q=frames[tick].stats,bars=frames[tick].peakBars,up=bare?h>w*1.1:!bar&&h>w*1.55,room=w-spare();
  const z={...s,up,at:rise,hot:rise(-6),marks:h<150&&up?[0,-12,-48]:[0,-3,-6,-12,-18,-24,-36,-48],tracks:[]};
  for(let l=0;l<2;l++){
   const rms=q[8+l],peak=bars[l];let hold=q[6+l];
   for(let i=windowStart(tick,1);i<tick;i++)hold=max(hold,frames[i].stats[6+l]);
   z.tracks.push({name:l?'R':'L',l,rms,pk:q[6+l],body:rise(state.level===2?peak:rms),peak:rise(state.level===1?rms:peak),hold:state.level===1?0:rise(hold),text:fl(state.level===1?rms:q[6+l])})
  }
  const pad=m?11:16;
  if(up){
   const top=y+(bare?8:58),end=y+h-24,left=x+(bare?30:36),gap=8,bw=min(64,(x+w-12-left-gap)/2),shift=bare?max(0,(x+w-8-left-2*bw-gap)/2):0;
   z.tracks.forEach((t,l)=>Object.assign(t,{x:left+shift+l*(bw+gap),y:top,w:bw,h:end-top}))
  }else{
   const left=x+pad+(m?14:19),right=x+w-(m?12:bare?64:66),tall=cmp(h*(bare?.24:.17),7,30);
   z.tracks.forEach((t,l)=>Object.assign(t,{x:left,y:y+h*(bare?l?.72:.28:l?m?.68:.765:m?.42:.475)-tall/2,w:right-left,h:tall}))
  }
  if(z.tracks[0].w<4||z.tracks[0].h<4)return;
  L.vol.layout?.(p,z);
  ground(s,['vol',up,state.level],()=>{
   if(!bare)title(s,m&&!up&&room<190?room<155?'PK':'PEAK':'LEVELS');
   L.vol.still(p,z)
  });
  if(!bare){
   if(up)p.text(fl(q[5])+' dBTP',x+16,y+40,13,q[5]>-1?p.hot:p.ink);
   else{
    p.text(fl(q[5])+(room<140?'':' dBTP'),x+room-pad-28,y+(m?13:19),m?10.5:13,q[5]>-1?p.hot:p.ink,'right');
    if(!m&&w>400)note('RMS '+fl(q[8])+' / '+fl(q[9])+' dBFS',x+w*.45,y+19,'center')
   }
  }
  L.vol.live(p,z);
  if(!up&&!m&&!z.own)for(const t of z.tracks)p.text(t.text,x+w-(bare?6:pad),t.y+t.h/2,13,p.ink,'right');
  if(!bare&&m&&!up&&h>=96){const pair=state.level===2?6:8;note((pair===6?'PK':'RMS')+'  '+fl(q[pair])+' / '+fl(q[pair+1]),x+pad,y+h-10)}
 }

 function loud(s){
  const {x,y,w,h,bare}=s,m=p.mini,q=frames[tick].stats,vals=[q[0],q[1],q[2],q[3]<0?null:q[3]],pad=m?10:16;
  const order=[[0,1,2,3],[1,0,2,3],[2,1,0,3]][state.primary],short=['I','S','M','LRA'],full=[...numbers.map(v=>v.toUpperCase()),'RANGE'];
  const wide=w>h*2.4&&!m,top=y+(m?22:32),foot=wide?y+h-12:y+h*(m?.62:.64);
  const big=s.bare?{x:x+2,y:y+1,w:w-4,h:h-2}:wide?{x:x+pad,y:top,w:min(w*.5,250),h:foot-top}:{x:x+pad,y:top,w:w-2*pad,h:foot-top};
  // `now` is how loud the moment is, 0 at −36 LUFS and 1 at 0. What a look does with it is an ornament; the number is the reading.
  const z={...s,big,wide,pad,value:fl(vals[order[0]]),now:fit((q[2]+36)/36),goal:state.showTarget?fit((state.target+36)/36):null};
  const slots=order.slice(1).sort((a,b)=>[0,1,2,3].indexOf(b===3?-1:b)-[0,1,2,3].indexOf(a===3?-1:a)).filter(i=>i!==3).concat(3);
  z.rest=s.bare?[]:slots.map((i,j)=>{
   const from=wide?big.x+big.w+14:x+pad,to=x+w-pad-(wide?22:0),u=wide?from+(to-from)*(j+.5)/3:[x+pad,x+w*(m?.5:.53),x+w-pad][j];
   return {name:short[i],text:fl(vals[i]),x:u,align:wide?'center':['left','center','right'][j],y0:wide?y+h*.36:y+h*.74,y1:wide?y+h*.66:y+h*.885}
  });
  ground(s,['loud',state.primary,z.goal],()=>{
   if(!s.bare)title(s,m?short[state.primary]+' · LUFS':full[state.primary]+' / LUFS');
   if(state.showTarget&&w-spare()>=152&&!s.bare)note('T '+num(state.target,0),x+w-spare()-(m?33:44),y+(m?14:19),'right');
   L.loud.still(p,z);
   for(const r of z.rest)note(r.name,r.x,r.y0,r.align)
  });
  L.loud.live(p,z);
  const size=wide?p.fits('−88.8',(z.rest[1]?.x-z.rest[0]?.x)*.8,min(18,h*.17),'read'):m?w<151?11:13:15;
  for(const r of z.rest)p.text(r.text,r.x,r.y1,size,p.ink,r.align,'read')
 }

 // Shares of the low, low-mid, high-mid and high end against a target, or the whole curve.
 function tone(s){
  const {x,y,w,h}=s,m=p.mini,c=p.c,t=s.sample?.info||audition.info,r=s.sample?.reading||audition.reading,tight=w<245||h<145;
  const b={x:x+(tight?9:30),y:y+(t.broad?m?39:46:m?28:38)};b.w=x+w-10-b.x;b.h=y+h-(tight?18:22)-b.y;
  if(b.h<8||b.w<20)return;
  const end=b.y+b.h,name=()=>{const room=w-spare();if(room>=175)title(s,room<326?'TONE':'TONAL BALANCE')};
  if(t.broad){
   // The song moves the bars, never the scale: only then do the target boxes keep their place.
   const top=max(.6,Math.ceil(10*max(0,...(t.regions||[]).map(q=>q[1]))+.5)/10),Y=v=>b.y+b.h*(1-fit(v/top));
   const cols=['Low','Lo-M','Hi-M','High'].map((n,i)=>{
    const v=r?r[i]:null,g=t.regions?.[i];
    return {name:n,i,x:b.x+b.w*(i+.5)/4,w:b.w/4*.62,v:v===null?null:fit(v/top),y:v===null?null:Y(v),text:v===null?'':Math.round(v*100)+'%',lo:g&&Y(g[0]),hi:g&&Y(g[1]),out:!!(g&&v!==null&&(v<g[0]||v>g[1]))}
   });
   const z={...s,b,end,cols,ys:[0,top/2,top].map(v=>({y:Y(v),text:tight?'':Math.round(v*100)+''}))};
   ground(s,['tone4',t.turn,top],()=>{name();L.towers.still(p,z);towerNames(z,tight)});
   if(r){place(z);L.towers.live(p,z);captions(z)}
   return
  }
  // With a target the axis is the distance from its middle: 0 is right, up is too much, down is too little.
  const off=!!t.lo,range=off?12:42,mid=i=>off?(t.lo[i]+t.hi[i])/2:0;
  const X=i=>b.x+b.w*i/180,Y=v=>b.y+b.h*(1-fit((v+range)/2/range)),line=v=>Array.from({length:181},(_,i)=>[X(i),Y(v[i]-mid(i))]);
  const now=r&&r.subarray(4),z={...s,b,end,now,info:t,X,Y,off,zero:off?Y(0):end,band:t.lo?{lo:line(t.lo),hi:line(t.hi)}:null,xs:[0,60,120,180].map(X),ys:(off?[6,0,-6]:[30,0,-30]).map(Y)};
  z.names=['20','200','2k','20k'].map((text,j)=>({text,x:z.xs[j],y:end+10,align:j?j===3?'right':'center':'left'}));
  z.scale=tight?[]:(off?['+6','0','−6']:['30','0','−30']).map((text,j)=>({text,x:b.x-5,y:z.ys[j],align:'right'}));
  // n columns side by side, each with the mean of the song and of the target over its own width.
  z.columns=n=>Array.from({length:n},(_,k)=>{
   const i=Math.round(k*180/n),e=Math.max(i+1,Math.round((k+1)*180/n)),mean=v=>{let u=0;for(let q=i;q<e;q++)u+=v[q]-mid(q);return u/(e-i)};
   const v=now&&mean(now),lo=t.lo&&mean(t.lo),hi=t.lo&&mean(t.hi);
   return {k,x:b.x+b.w*(k+.5)/n,w:b.w/n,v,y:now&&Y(v),lo:t.lo&&Y(lo),hi:t.lo&&Y(hi),over:now&&t.lo?max(0,v-hi)-max(0,lo-v):0,out:now&&t.lo?v>hi?1:v<lo?-1:0:0}
  });
  ground(s,['tone',t.turn],()=>{
   name();L.tone.still(p,z);
   for(const q of [...z.names,...z.scale])note(q.text,q.x,q.y,q.align,p.sub,10)
  });
  if(!r){if(!t.lo)p.text('—',b.x+b.w/2,b.y+b.h/2,15,p.sub,'center');return}
  z.pts=line(now);
  // Where the song leaves the band, on the side it leaves it.
  z.out=t.lo?z.pts.map((q,i)=>now[i]>t.hi[i]?1:now[i]<t.lo[i]?-1:0):null;
  L.tone.live(p,z);
  const at=s.hover;if(!at||m||at.x<b.x||at.x>b.x+b.w||at.y<b.y||at.y>end)return;
  // A look that bends the axis says itself which place is under the pointer.
  const {i,rail,spot,top=b.y}=L.tone.find?.(p,z,at)||(i=>({i,rail:[X(i),b.y,X(i),end],spot:z.pts[i]}))(Math.round((at.x-b.x)/b.w*180));
  const db=d=>(d<0?'−':'+')+Math.abs(d).toFixed(1),text=hzRead(20*1000**(i/180))+'   '+db(now[i])+' dB'+(t.lo?'   '+db(t.lo[i])+' … '+db(t.hi[i]):''),wide=p.wide(text,11.5)+14,left=max(b.x,min(b.x+b.w-wide,spot[0]-wide/2)),yy=spot[1]<top+26&&spot[0]>left-6&&spot[0]<left+wide+6?end-20:top;
  p.line2(...rail,p.bg,3,.6);p.line2(...rail,p.sub,.9);p.disc(...spot,4.5,p.bg);p.disc(...spot,3,z.out?.[i]?p.hot:p.ink);
  plate(text,left,yy,wide)
 }
 const towerNames=(z,tight)=>{
  for(const q of z.cols)note(q.name,q.x,z.end+(tight?9:11),'center',p.sub,tight?9:10.5);
  if(!tight)for(const q of z.ys)note(q.text,z.b.x-5,q.y,'right',p.sub,9.5)
 };
 // Where the number of each column stands: over it and its held peak, not across the top or an edge of the target.
 const place=z=>{
  for(const q of z.cols){
   const reach=(p.mini?10:11.5)*.75;q.cap=max(z.b.y-(p.mini?12:15),min(min(q.y,q.hold??q.y)-(q.hold==null?9:13),z.end-6)); // clear of the title
   for(const edge of q.lo==null?z.ys.map(v=>v.y):[q.lo,q.hi])if(Math.abs(q.cap-edge)<reach)q.cap=edge-reach
  }
 };
 const captions=z=>{
  place(z); // again: a look may have raised the top of a column to clear its own cap
  for(const q of z.cols)if(q.text){
   const size=p.mini?10:11.5,col=q.out?p.hot:p.ink,yy=q.cap;
   if(q.lo==null&&!z.veil){p.text(q.text,q.x,yy,size,col,'center','read');continue}
   const w=size*4,h=size*2;
   p.c.drawImage(p.sprite(['share',q.text,col].join(),w,h,c=>{for(const [dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])p.text(q.text,w/2+dx,h/2+dy,size,p.bg,'center','read');p.text(q.text,w/2,h/2,size,col,'center','read')}),q.x-w/2,yy-h/2,w,h)
  }
 };
 // How loud the three parts of the sound are, RMS over 64 ms.
 function bands(s){
  const {x,y,w,h}=s,m=p.mini,tight=w<200||h<145,b={x:x+(tight?9:30),y:y+(m?39:46)}; // the numbers stand above, even over a full tower
  b.w=x+w-10-b.x;b.h=y+h-(tight?18:22)-b.y;
  if(b.h<8||b.w<20)return;
  const low=-54,Y=db=>b.y+b.h*(1-fit(1-db/low)),now=frames[tick],end=b.y+b.h;
  const cols=['LOW','MID','HIGH'].map((name,i)=>{
   const db=now.bands?.[i]??-Infinity;let hold=db;
   for(let j=windowStart(tick,1.2);j<tick;j++)hold=max(hold,frames[j].bands?.[i]??-Infinity);
   return {name,i,x:b.x+b.w*(i+.5)/3,w:b.w/3*.62,v:fit(1-db/low),y:Y(db),text:fl(db),hold:Y(hold),out:false}
  });
  const z={...s,b,end,cols,ys:[0,-18,-36].map(v=>({y:Y(v),text:num(v,0)}))};
  ground(s,['bands'],()=>{title(s,w-spare()<175?'BANDS':'LOW · MID · HIGH');L.towers.still(p,z);towerNames(z,tight)});
  if(now.bands){place(z);L.towers.live(p,z);captions(z)}
 }

 function history(s){
  const {x,y,w,h}=s,m=p.mini,now=frames[tick].t,flat=s.bare&&h<70,b={x:x+(flat?2:m?30:36),y:y+(s.bare?6:m?25:36)};b.w=x+w-(s.bare?8:m?8:14)-b.x;b.h=y+h-(flat?4:17)-b.y;
  if(b.h<8||b.w<20)return;
  const Y=v=>b.y+b.h*fit((3-v)/39),inks=[p.a,p.b,p.hot],z={...s,b,end:b.y+b.h,Y,inks,goal:state.showTarget?Y(state.target):null,ys:[0,-12,-24,-36].map(Y)};
  ground(s,['history',z.goal],()=>{
   if(!s.bare)title(s,'LUFS');
   const near=w-spare()<135,from=x+(near?48:m?54:66);if(!s.bare)for(let i=0;i<3;i++)p.text('MSI'[i],from+(near?15:19)*i,y+(m?13:19),11,inks[i]);
   L.history.still(p,z);if(flat)return;
   if(s.bare)for(let i=0;i<3;i++)p.text('MSI'[i],x+w-46+17*i,y+h-7,10,inks[i]);
   for(let i=0;i<4;i++)note(num(-12*i,0),b.x-5,z.ys[i],'right',p.sub,9.5);
   note('−12 s',b.x,y+h-(p.skin===9?10:7),'left',p.sub,9)
  });
  // Momentary, short-term and integrated, each as the stretches in which it had a value.
  z.lines=['l','short','integrated'].map(key=>{
   const runs=[];let run=null;
   for(const q of historyRows){
    const X=b.x+b.w-(now-q.t)*b.w/12;
    if(X<b.x||!Number.isFinite(q[key])){run=null;continue}
    if(!run)runs.push(run=[]);run.push([X,Y(q[key])])
   }
   run?.push([b.x+b.w,run.at(-1)[1]]); // up to now, or the end would tremble between two readings
   return runs
  });
  L.history.live(p,z)
 }
 function scope(s){
  const {x,y,w,h}=s,m=p.mini,signal=frames[tick].oscillogram,live=signal?.samples.length>0&&signal.rate>0;
  const top=y+(m?25:34),b={x:x+(m?24:32),y:top,w:w-(m?33:48),h:y+h-7-top},hh=b.h/2,z={...s,b,live,lanes:[top+hh*.5,top+hh*1.5],amp:hh*.46};
  ground(s,['scope',live],()=>{title(s,'SCOPE');L.scope.still(p,z);for(let l=0;l<2;l++)note(l?'R':'L',b.x-8,z.lanes[l],'right')});
  if(!live){p.text('—',x+w/2,y+h*.55,17,p.sub,'center');return}
  const {samples,rate}=signal,len=samples.length>>1,size=min(len,Math.round(rate*state.scopeMS/1000));
  aside(s,'SCOPE',num(1000*size/rate)+' ms',m?34:45);
  if(size<2)return;
  // Both channels start at the same latest rising zero crossing. No gain and no shift of their own.
  let start=len-size,found=false;
  for(let ch=0;ch<2&&!found;ch++)for(let i=len-size;i>0;i--)if(samples[i*2+ch]>=0&&samples[i*2+ch-2]<0){start=i;found=true;break}
  z.lines=[0,1].map(ch=>Array.from({length:size},(_,i)=>[b.x+b.w*i/(size-1),z.lanes[ch]-samples[(start+i)*2+ch]*z.amp]));
  L.scope.live(p,z)
 }
 function vu(s){
  const {x,y,w,h}=s,m=p.mini,f=frames[tick],ref=state.vuRef,at=v=>fit((v+24)/30),left=x+(m?22:30),right=x+w-(m?49:58),top=y+(m?24:34),foot=y+h-20,tall=cmp((foot-top)*.27,7,24);
  const z={...s,at,zero:at(0),marks:[-20,-10,-5,0,3,6],foot,tracks:[0,1].map(l=>{
   const v=(f.vu?.[l]??f.extra[7+l])-ref;
   return {name:l?'R':'L',l,v,u:Number.isFinite(v)?at(v):0,x:left,w:right-left,h:tall,y:top+(foot-top)*(l?.75:.25)-tall/2}
  })};
  L.vu.layout?.(p,z);
  ground(s,['vu',ref],()=>{
   title(s,'VU');aside(s,'VU','0 = '+num(ref,0)+' dBFS',m?33:44);L.vu.still(p,z);if(z.own)return;
   for(const v of w<230?[-20,0,6]:z.marks)note(num(v,0),left+(right-left)*at(v),y+h-10,'center',v?p.sub:p.ink,9.5);
   for(const t of z.tracks)note(t.name,left-(m?8:11),t.y+t.h/2,'right')
  });
  L.vu.live(p,z);
  if(!z.own)for(const t of z.tracks)p.text(t.v< -160?'−∞':(t.v>0?'+':'')+num(t.v),x+w-(m?7:12),t.y+t.h/2,m?10.5:12,t.v>0?p.hot:p.ink,'right')
 }
 function corr(s){
  const {x,y,w,h}=s,m=p.mini,d=fieldData(tick),v=d.db>=state.gate?d.corr:NaN,top=y+(m?22:32);
  const z={...s,big:{x:x+12,y:top,w:w-24,h:(y+h-top)*.5},b:{x:x+(m?14:20),y:top+(y+h-top)*(m?.56:.6),w:w-(m?28:40),h:(y+h-top)*.2},text:signed(v),v};
  z.at=u=>z.b.x+z.b.w*fit((u+1)/2);
  ground(s,['corr',state.band],()=>{
   const room=w-spare();title(s,(room>=200?'CORRELATION':'CORR')+(state.band&&room>=185?' · '+bandNames[state.band]:''));L.corr.still(p,z);
   for(const u of [-1,0,1])note(u===1?'+1':num(u,0),z.at(u),min(y+h-(m?9:12),z.b.y+z.b.h/2+(m?17:24)),'center',p.sub,10)
  });
  L.corr.live(p,z)
 }
 function dynamics(s){
  const {x,y,w,h}=s,m=p.mini,values=frames[tick].ratios,top=y+(m?25:35),hh=(y+h-8-top)/2,pad=m?11:16;
  const z={...s,rows:['PSR','PLR'].map((name,i)=>({name,i,x:x+pad,w:w-2*pad,y:top+hh*i,h:hh,v:Number.isFinite(values?.[i])?fit(values[i]/24):null,text:fl(values?.[i])}))};
  ground(s,['dynamics'],()=>{
   title(s,w-spare()>162?'DYNAMICS / dB':'DYN');L.dynamics.still(p,z);
   for(const r of z.rows)note(r.name,r.x,r.y+hh*.3)
  });
  for(const r of z.rows)p.text(r.text,x+w-pad,r.y+hh*.3,min(h*.17,20),p.ink,'right','read');
  L.dynamics.live(p,z)
 }
 const meters={freq,space,line,flow,gram,vol,loud,tone,bands,history,scope,vu,corr,dynamics};
 // The filter lies over the spectrum on a canvas of its own and is drawn only when it changes.
 function eq(c,z){p.inks();L=dress(p.skin,p.a);c.lineCap=c.lineJoin='round';p.on(c,()=>L.eq(p,z))}
 return {meters,eq,round:()=>state.scope!==1&&!!shapes.look('space')?.space.ring,draw(meter,c,x,y,w,h,more={}){
  // No layout gives a framed cell less than 138 by 85 points. In a window that is still opening some shapes would never end.
  if(!more.bare&&(w<120||h<72))return;
  let id=meter;const was=p.c,small=p.mini,ref=lastRef,{sample}=more;p.c=c;p.mini=!!more.mini;p.inks();L=shapes.look(id,more.bare,sample);k=more.unit||1;if(L.tag)p.tag+=','+L.tag;if(L.calm)p.cooled();
  c.lineCap=c.lineJoin='round';c.textBaseline='middle';
  plainly=!!sample;if(sample){p.past='card';id=['card',sample.part,sample.shape].join()}
  try{meters[meter]({...more,id,x,y,w,h})}finally{
   p.c=was;p.mini=small;plainly=false;
   if(sample){p.past='';lastRef=ref;pasts.delete(id);for(const name of strips.keys())if(name.startsWith(id))strips.delete(name)}
  }
 }}
})();

'use strict';
// Basic. A star chart from a plotter: hairlines, fine dots on a fixed grid and round runners. Nothing is filled but dots.
looks[17]=(()=>{
 const {PI,sin,cos,min,max,round,floor,ceil,abs,sqrt,hypot,atan2,exp}=Math,TAU=PI*2,sf='-apple-system,"SF Pro Text","Helvetica Neue",sans-serif';
 // Dots of one colour in one path: [x, y, r].
 const dots=(p,list,col,al=1)=>{
  const c=p.c;c.globalAlpha=al;c.beginPath();
  for(let i=0;i<list.length;i++){const q=list[i],r=q[2];c.moveTo(q[0]+r,q[1]);c.arc(q[0],q[1],r,0,TAU)}
  c.fillStyle=col;c.fill();c.globalAlpha=1
 };
 // A row of round dots along whatever `path` traces.
 const dotted=(p,path,col,w=1.3,gap=4,al=1)=>{
  const c=p.c;c.globalAlpha=al;c.lineCap='round';c.setLineDash([0,gap]);c.lineWidth=w;c.strokeStyle=col;
  if(path instanceof Path2D)c.stroke(path);else{c.beginPath();path(c);c.stroke()}
  c.setLineDash([]);c.globalAlpha=1
 };
 const ring=(p,x,y,r,col,w=1.2)=>{p.disc(x,y,r,p.bg);p.ring(x,y,r,col,w)};
 // The dots of the grid inside a dial by their direction 0 to 180: [x, y, radius 0 to 1].
 const fields=new Map(),field=g=>{
  const key=[g.r,g.ring,g.half&&g.view===1].join();let q=fields.get(key);if(q)return q;
  if(fields.size>12)fields.clear();
  if(g.half){
   // Rows of seats in a half round: even steps of the scale, and as many dots to each eighth of a turn as fit, so that L, mono and R are straight rows.
   const e=g.view===1?0:INNER,m=2*max(3,round(g.r*(1-e)/cmp(g.r/25,4.2,8)/2)),d=(1-e)/m;q=[];
   for(let k=1;k<m;k++){
    const u=e+d*k,n=4*max(1,round(u/d));
    for(let j=1;j<n;j++){const i=180*j/n,[x,y]=g.at(i,u);(q[round(i)]??=[]).push([x-g.cx,y-g.cy,u,k===m/2])}
   }
   fields.set(key,q);return q
  }
  const s=cmp(g.r/25,4.2,8),n=floor(g.r/s);q=[];
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const x=i*s,y=j*s,u=hypot(x,y)/g.r,a=atan2(x,-y)*180/PI;
   if(u<.97)(q[round(90+(g.ring?a/2:a))]??=[]).push([x,y,u])
  }
  fields.set(key,q);return q
 };
 const INNER=.12;
 return {
  type:{title:[sf,500,1.04,.3,'','Aa'],note:[sf,400,.96,.1],figure:[sf,200,1,-1],read:[sf,400,1,0]},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,z){
    const {b,end,xs,ys}=z,{s,cols,rows,w}=grid(p,b),list=[];
    for(let i=0;i<cols;i++)for(let j=1;j<=rows;j++)list.push([b.x+w*(i+.5),end-s*j,.5]);
    dots(p,list,p.sub,.3);
    for(const q of ys)p.line2(b.x-3,q.y,b.x,q.y,p.sub,.8,.8);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);
    dots(p,xs.map(q=>[q.x,end,1.7]),p.sub)
   },
   live(p,z){
    const {b,end,pts,paint}=z,c=p.c,m=p.mini;
    if(z.hold)for(const q of z.hold)dotted(p,()=>p.trace(q),p.sub,1.2,3.6,.9);
    if(pts){
     const {s,cols,rows,w}=grid(p,b),N=pts.length,plain=!!paint&&state.colorScale===2;
     // The lit dots of the whole field are one sheet, opened up to each column's height. The grid stands still.
     const top=Array.from({length:cols},(_,i)=>{const j=round((i+.5)/cols*(N-1));return min(rows,floor((end-max(pts[j][1],pts[max(0,j-1)][1],pts[min(N-1,j+1)][1])-2)/s))});
     // Rows counted down from the top, and their size of dot.
     for(const [from,to,r] of [[0,1,m?1.5:1.85],[1,2,m?1.2:1.5],[2,4,m?.9:1.1],[4,rows,.65]]){
      c.beginPath();top.forEach((k,i)=>{if(k>from)c.rect(b.x+w*i,end-s*(k-from+.5),w,s*(min(k,to)-from))});
      c.fillStyle=p.sheet(['lit',r,plain,state.hotDB,state.floor].join(),b.x,end-(rows+.5)*s,b.w,rows*s,g=>{
       for(let j=0;j<rows;j++){g.fillStyle=plain?p.sub:p.tone(1+(state.floor*(1-(j+1)/rows)-state.hotDB)/60);g.beginPath();for(let i=0;i<cols;i++){const x=w*(i+.5),y=s*(rows-j-.5);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}g.fill()}
      });c.fill()
     }
     p.stroke(pts,paint||p.ink,m?1:1.15)
    }
    if(z.other)p.stroke(z.other,p.hot,1.15);
   },
   sign(p,{at:[x,y],end,alone}){const r=p.mini?3:4.4;if(alone)p.line2(x,y+r,x,end,p.ink,.8,.7);ring(p,x,y,r,p.ink,1.3)}
  },
  space:{ring:true,rim:.07,mark:.76,
   half:{rim:.05,
    still(p,g){
     const {cx,cy,r}=g,e=g.view===1?0:INNER,big=r>70,all=field(g).flat(),mid=e+(1-e)/2,at=q=>[cx+q[0],cy+q[1]];
     dots(p,all.filter(q=>!q[3]).map(q=>[...at(q),.5]),p.sub,.36);
     dots(p,all.filter(q=>q[3]).map(q=>[...at(q),big?.95:.7]),p.sub,.8);
     p.ring(cx,cy,r,p.sub,big?1.1:.9,.95,PI,TAU);
     p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.9);
     dots(p,[[cx-r,cy,big?2:1.5],[cx+r,cy,big?2:1.5]],p.sub);
     // The base is a ruler: a dot under every row, a larger one at the half of the scale.
     if(!p.mini&&r>60){
      const rows=[...new Set(all.map(q=>q[2]))].flatMap(u=>[-1,1].map(s=>[cx+s*u*r,cy+min(5,r*.045),Math.abs(u-mid)<1e-6?1.3:.6]));
      dots(p,rows,p.sub,.75)
     }
     if(e){p.disc(cx,cy,r*e,p.bg);p.ring(cx,cy,r*e,p.sub,.8,.9,PI,TAU);p.line2(cx-r*e,cy,cx+r*e,cy,p.sub,.8,.9)}
     dots(p,[[cx,cy,1.6]],p.sub);
     for(const i of [45,90,135])ring(p,...g.at(i),r>110?3.4:big?2.6:2,p.sub,r>110?1.2:1)
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,n=r>60?72:36,tick=[];
    if(plane){
     // A square board of dots that stands on its corner: its rows run along L and R, its outermost row is the limit.
     const k=2*cmp(round(r/11),4,9),at=(l,q)=>[cx+(q-l)*r/k,cy-(l+q-k)*r/k],air=[],axis=[],rim=[];
     for(let l=0;l<=k;l++)for(let q=0;q<=k;q++){
      const end=l%k===0||q%k===0,mid=l===k/2||q===k/2;
      if(!(l%k===0&&q%k===0))(end?rim:mid?axis:air).push([...at(l,q),end?1.7:mid?1.05:.6])
     }
     dots(p,air,p.sub,.55);dots(p,axis,p.sub,.8);
     // Smaller ones in each gap make the limit a line.
     for(let i=0;i<k;i++)for(const u of r/k*sqrt(2)<9?[.5]:[1/3,2/3])rim.push(...[[i+u,0],[i+u,k],[0,i+u],[k,i+u]].map(q=>[...at(...q),.8]));
     dots(p,rim,p.ink);
     dotted(p,c=>{c.moveTo(cx,cy-r);c.lineTo(cx,cy+r);c.moveTo(cx-r,cy);c.lineTo(cx+r,cy)},p.sub,1,4,.5);
     for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]])ring(p,cx+x*r,cy+y*r,r>70?4.6:3.2,p.ink,1.3);
     return
    }
    p.ring(cx,cy,r,p.sub,.8,.9);
    for(let i=0;i<n;i++){const a=TAU*i/n,big=i%(n/8)===0;tick.push([cx+r*1.05*sin(a),cy-r*1.05*cos(a),big?1.8:.7])}
    dots(p,tick,p.sub,.95);
    dots(p,field(g).flat().filter(q=>q[2]>INNER+.03).map(([x,y])=>[cx+x,cy+y,.5]),p.sub,.3);
    p.ring(cx,cy,r*INNER,p.sub,.8,.7);
    dotted(p,c=>{c.arc(cx,cy,r*(INNER+(1-INNER)*.5),0,TAU)},p.sub,1.1,4,.75);
    dots(p,[[cx,cy,1.6]],p.sub)
   },
   live(p,g,body,edge){
    const {cx,cy,r}=g,sizes=[[],[],[]],c=p.c;let top=0;
    for(let i=1;i<=180;i++)if(body[i]>body[top])top=i;
    if(body[top+2]===body[top])top++; // A peak fills three directions alike: the middle one is its own.
    const from=INNER+.03,all=field(g),size=[.85,1.25,1.7].map(v=>v*(r>70?1:.8));
    for(let i=0;i<=180;i++){
     const near=all[i],reach=body[i];if(!reach||!near)continue;
     for(let j=0;j<near.length;j++){
      const q=near[j],d=reach-(q[2]-INNER)/(1-INNER);
      if(q[2]>=from&&d>.02){const k=d<.1?2:d<.24?1:0;sizes[k].push([cx+q[0],cy+q[1],size[k]])}
     }
    }
    sizes.forEach((q,k)=>q.length&&dots(p,q,k===2?p.tone(.72):p.a,.9));
    c.lineWidth=r>70?1.2:.9;c.strokeStyle=p.ink;c.stroke(p.outline(g,edge||body,INNER));
    if(body[top]>.02){const [x,y]=g.at(top,INNER+(1-INNER)*body[top]);p.disc(x,y,r>70?4.2:3,p.hot)}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3;
    if(past){c.globalAlpha=.4;c.lineWidth=.8;c.strokeStyle=p.b;p.spokes(g,past,edge,k,INNER);c.stroke();c.globalAlpha=1}
    c.lineWidth=.9;c.strokeStyle=p.a;p.spokes(g,body,null,k,INNER);c.stroke();
    const tips=[];
    for(let i=0;i<=180;i+=k){let j=i;for(let q=i+1;q<min(181,i+k);q++)if(edge[q]>edge[j])j=q;if(edge[j]>.01)tips.push([...g.at(j,INNER+(1-INNER)*edge[j]),1.5])}
    dots(p,tips,p.hot)
   },
   dots(p,g,spots,layers){
    const c=p.c,size=g.r>90?1.15:.95;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=now?size:size*.8;
     c.beginPath();
     // At two points across, four corners pass for a disc and cost half of it.
     p.spread(g,spots,q,d*2,(x,y)=>{c.moveTo(x,y-d);c.lineTo(x+d,y);c.lineTo(x,y+d);c.lineTo(x-d,y)});
     c.globalAlpha=now?1:q.age*.9;c.fillStyle=now?p.ink:p.a;c.fill()
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();
     for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.95:q.age*.6;c.lineWidth=now?.9:.7;c.strokeStyle=now?p.a:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
    p.line2(...at(0),...at(1),p.sub,.8,.7);
    dots(p,[0,.25,.75,1].map(u=>[...at(u),1.3]),p.sub);p.ring(...at(.5),2.6,p.sub,.9)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
    const col=q.kind==='corr'&&v<0?p.hot:p.a;
    p.line2(...at(.5),...at((v+1)/2),col,1.6);p.disc(...at((v+1)/2),p.mini?3.4:4.6,col)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)dotted(p,c=>{c.moveTo(z.x0,y);c.lineTo(z.x1,y)},p.sub,1,5,.7)},
   live(p,z){
    z.steps(p.mini?5:6,'pin',({x,w,y,amp,lo,hi})=>{
     const u=max(hi,-lo);if(u<.004)return;
     const r=min(1.7,w*.28),a=y-max(0,hi*amp-r),b=y+max(0,-lo*amp-r),mid=x+w/2,col=u>.71?p.hot:p.a; // two pens: the second for the last 3 dB
     p.line2(mid,a,mid,b,col,.9,.45);dots(p,[[mid,a,r],[mid,b,r]],col)
    },{under:mixRGB(p.a,p.bg,.84)}).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,s=p.mini?3.6:4,cols=round(b.w/s),rows=round(b.h/s),w=b.w/cols,h=b.h/rows;
    z.raster(b,[p.bg,mixRGB(p.bg,p.tones[0],.45),p.tones[0],p.tones[2],p.tones[3],p.tones[4]],cols,rows);
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('holes',b.x,b.y,b.w,b.h,g=>{
     const r=min(w,h)*.4;g.beginPath();g.rect(0,0,b.w,b.h);
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=w*(i+.5),y=h*(j+.5);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}
     g.fillStyle=p.bg;g.fill('evenodd')
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,n=cmp(round(b.h/12),6,13),dx=b.w*.14,rise=b.h*.46;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=b.w-dx,y=b.y+rise+(b.h-rise-5)*row.u,front=row.j===n-1;let top=0;
     const pts=Array.from({length:144},(_,i)=>{const v=row.v(i);if(v>row.v(top))top=i;return [x0+w*i/143,y-v*rise*.94]});
     p.c.globalAlpha=1;polygon(p.c,[...pts,[x0+w,y+1],[x0,y+1]],p.bg);
     p.stroke(pts,front?p.ink:p.a,front?1.2:.8,front?1:.25+.6*row.u);
     // The loudest band of each moment.
     p.disc(...pts[top],front?4:1.2+1.2*row.u,front?p.hot:p.ink,.4+.6*row.u)
    }
   }
  },
  vol:{
   layout(p,z){if(z.up)for(const t of z.tracks){const w=min(t.w,30);t.x+=z.bare?(t.w-w)/2:t.l*(w-t.w+4);t.w=w}},
   still(p,z){
    const [a,b]=z.tracks,m=p.mini,fine=[],bold=[],hot=[],step=(z.up?a.h:a.w)<170?6:3;
    for(const t of z.tracks){
     const k=line(z,t);p.line2(...k.at(0),...k.at(1),p.sub,.8,.75);
     for(let db=0;db>=-51;db-=step)(db>-7?hot:db%12?fine:bold).push([...k.at(z.at(db),k.off),db%12?.9:1.5])
    }
    dots(p,fine,p.sub);dots(p,bold,p.sub);dots(p,hot,p.hot);
    for(const t of z.tracks)z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:11,p.sub,'right');
    if(z.up)for(const db of z.marks)p.text(num(db,0),a.x-(z.bare?7:5),a.y+a.h*(1-z.at(db)),9.5,p.sub,'right');
    else{const k=line(z,b),[,y]=k.at(0,k.off+12);if(!m&&z.y+z.h-y>12)for(let db=0;db>-49;db-=12)p.text(num(db,0),k.at(z.at(db))[0],y,9.5,p.sub,'center')}
   },
   live(p,z){
    for(const t of z.tracks){
     const k=line(z,t);
     if(t.body>0)p.line2(...k.at(0),...k.at(t.body),p.a,k.w);
     if(t.hold>0)ring(p,...k.at(min(1,t.hold)),k.r+2.2,t.hold>z.hot?p.hot:p.ink,1.1);
     if(t.peak>0)p.disc(...k.at(t.peak),k.r,t.peak>z.hot?p.hot:p.ink)
    }
   }
  },
  loud:{
   still(p,z){
    const f=gauge(z);f.comb(p,0,f.n,p.sub,.55);
    if(z.goal!=null)p.ring(...f.at(z.goal,1.17),2.6,p.hot,1.2)
   },
   live(p,z){
    const {big}=z,f=gauge(z);
    if(z.now>0){f.comb(p,0,floor(z.now*f.n)+1,p.a,1,1.3);p.disc(...f.at(z.now,.72),f.r>34?3.2:2.4,p.ink)}
    p.text(z.value,big.x-1,big.y+big.h*.54,p.fits('−88.8',f.left-big.x-14,big.h*1.02),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    const {b,end}=z;
    for(const q of z.ys)dotted(p,c=>{c.moveTo(b.x,q.y);c.lineTo(b.x+b.w,q.y)},p.sub,1,6,.55);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);
    for(const q of z.cols)if(q.lo!=null&&q.hi!=null)for(const e of [-1,1]){
     const x=q.x+e*(knob(q,z)+9);p.stroke([[x-e*4,q.hi],[x,q.hi],[x,q.lo],[x-e*4,q.lo]],p.sub,1.1)
    }
   },
   live(p,z){
    for(const q of z.cols)if(q.v!=null){
     const r=min(knob(q,z),max(0,z.end-q.y),q.y-z.b.y+6),col=q.out?p.hot:p.a;
     if(q.hold!=null&&q.hold<q.y-r-3){if(q.y-r-q.hold>10)dotted(p,c=>{c.moveTo(q.x,q.y-r-3);c.lineTo(q.x,q.hold+3)},p.sub,1.2,4);p.ring(q.x,q.hold,3,p.ink,1.1)}else q.hold=null // no ring here, so the number needs no room for it
     p.line2(q.x,z.end,q.x,q.y,col,1.2);p.disc(q.x,q.y,r,col);
     q.y=max(z.b.y-(p.mini?3:4),q.y-r) // the number stands clear of the disc, and of the title
    }
   }
  },
  // The target is a halftone: its dots are fullest where the song should lie and fade towards the exact edges.
  tone:{
   still(p,z){
    const {b,band,end,zero}=z;
    for(const y of z.ys)p.line2(b.x-3,y,b.x,y,p.sub,.8,.8);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);dots(p,z.xs.map(x=>[x,end,1.7]),p.sub);
    if(!band){for(const y of z.ys)dotted(p,c=>{c.moveTo(b.x,y);c.lineTo(b.x+b.w,y)},p.sub,1,6,.45);return}
    const s=p.mini?4.4:5.4,n=round(b.w/s),list=[];
    for(let i=0;i<=n;i++){
     const x=b.x+b.w*i/n,j=round(180*i/n),hi=band.hi[j][1],lo=band.lo[j][1];
     for(let k=-ceil((zero-hi)/s);zero+k*s<lo;k++){
      const y=zero+k*s,u=1-(k<0?(zero-y)/(zero-hi):(y-zero)/(lo-zero));if(u>.08)list.push([x,y,.45+u*s*.33])
     }
    }
    dots(p,list,p.a,.92);
    for(const q of [band.hi,band.lo])dotted(p,()=>p.trace(q),p.a,1.3,3.2)
   },
   live(p,z){
    const {pts,out,band,end}=z,m=p.mini,step=max(4,round(181*(m?11:13)/z.b.w)),list=[],c=p.c;
    if(!out){
     // Without a target: a runner on the line for every third of an octave, hung on dotted stems.
     dotted(p,c=>{for(let i=3;i<181;i+=6){c.moveTo(pts[i][0],end-4);c.lineTo(pts[i][0],pts[i][1]+3)}},p.a,1.3,4.4,.8);
     p.stroke(pts,p.ink,1.3);dots(p,Array.from({length:30},(_,i)=>[...pts[3+6*i],m?1.9:2.5]),p.a);return
    }
    // Each stretch outside is marked from its farthest point on.
    for(let i=0,e=0;i<181;i=e){
     const way=out[i],edge=way>0?band.hi:band.lo;e=i+1;while(e<181&&out[e]===way)e++;
     if(!way||e-i<3)continue;
     let top=i;for(let j=i;j<e;j++)if(way*(edge[j][1]-pts[j][1])>way*(edge[top][1]-pts[top][1]))top=j;
     for(let j=top-floor((top-i)/step)*step;j<e;j+=step){const [x,y]=pts[j],Y=edge[j][1];if(abs(y-Y)>1.5)list.push([x,y,Y,cmp(2+abs(y-Y)*.09,2.2,m?3.2:4.4)])}
    }
    p.stroke(pts,p.bg,5.5,.85);
    c.beginPath();for(const [x,y,e] of list){c.moveTo(x,e);c.lineTo(x,y)}c.lineWidth=1.1;c.strokeStyle=p.hot;c.stroke();
    p.stroke(pts,p.ink,1.6);
    dots(p,list.map(q=>[q[0],q[1],q[3]+.6]),p.hot);dots(p,list.map(q=>[q[0],q[1],q[3]-.7]),p.bg)
   }
  },
  history:{
   still(p,z){
    const {b}=z;
    for(const y of z.ys)p.line2(b.x-3,y,b.x,y,p.sub,.8,.8);
    dots(p,Array.from({length:13},(_,i)=>[b.x+b.w*i/12,z.end,i%6?.9:1.7]),p.sub);
    if(z.goal!=null){p.line2(b.x,z.goal,b.x+b.w,z.goal,p.hot,.8,.8);p.ring(b.x,z.goal,2.6,p.hot,1.1)}
   },
   live(p,z){
    const {b,end}=z,c=p.c,[mom,short,whole]=z.lines,list=[],slip=frames[tick].t*b.w/12; // the beads travel with the sound, or they would flicker
    c.fillStyle=p.tile('past',b.x,end-3,7,6,()=>dots(p,[[1.5,3,.5],[5,3,.5]],z.inks[0]));
    for(const run of mom){
     c.beginPath();c.moveTo(run[0][0],end-3);for(const [x,y] of run)c.lineTo(x,min(end-3,y+3));c.lineTo(run.at(-1)[0],end-3);c.fill();
     p.stroke(run,z.inks[0],.7,.7);
     for(let i=1;i<run.length;i++){const [x,y]=run[i-1],[X,Y]=run[i],at=floor((X+slip)/3.6)*3.6-slip;if(at>x)list.push([at,y+(Y-y)*(at-x)/(X-x),1.2])}
    }
    dots(p,list,z.inks[0]);
    for(const run of short)p.stroke(run,z.inks[1],1.1);
    for(const run of whole)p.stroke(run,z.inks[2],1.4);
    const e=whole.at(-1)?.at(-1);if(e)ring(p,...e,3.6,z.inks[2],1.4)
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)dotted(p,c=>{c.moveTo(z.b.x,y);c.lineTo(z.b.x+z.b.w,y)},p.sub,1,5,.7)},
   live(p,z){
    z.lines.forEach((pts,l)=>{
     const n=max(2,round(z.b.w/11)),list=[];for(let i=0;i<=n;i++)list.push([...pts[round((pts.length-1)*i/n)],1.7]);
     p.stroke(pts,l?p.b:p.a,1.1);dots(p,list,l?p.b:p.a)
    })
   }
  },
  // A comb with a tooth for every half decibel. It rises like water round the value.
  vu:{
   layout(p,z){const [a,b]=z.tracks,h=min(96,(b.y-a.y)*.76);for(const t of z.tracks){t.y+=t.h/2-h*.5;t.h=h}},
   still(p,z){for(const t of z.tracks){comb(p,z,t,()=>.16);p.c.globalAlpha=.75;p.c.lineWidth=.9;p.c.strokeStyle=p.sub;p.c.stroke();p.c.globalAlpha=1;dots(p,z.marks.map(v=>[t.x+t.w*z.at(v),t.y+t.h+5,v?.9:1.7]),p.sub)}},
   live(p,z){
    const c=p.c;
    for(const t of z.tracks)if(t.u>0){
     const wide=t.h*.34,X=t.x+t.w*t.u,tall=x=>.16+.62*exp(-(((x-X)/wide)**2));
     c.lineWidth=1.2;
     for(const [lo,hi,col] of [[0,z.zero-.001,p.a],[z.zero,1,p.hot]]){comb(p,z,t,tall,lo,min(hi,t.u));c.strokeStyle=col;c.stroke()}
     comb(p,z,t,tall,t.u,1,.17);c.lineWidth=.9;c.globalAlpha=.75;c.strokeStyle=p.sub;c.stroke();c.globalAlpha=1;
     const col=t.v>0?p.hot:p.ink,y=t.y+t.h*.12,r=p.mini?3.4:4.6;p.line2(X,t.y+t.h,X,y,col,1.7);p.disc(X,y,r,col)
    }
   }
  },
  corr:{
   still(p,z){
    looks[17].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2});
    const q=orbit(z);dotted(p,c=>{c.arc(q.x,q.y,q.r,0,TAU)},p.sub,1.1,4,.8);
    p.line2(q.x,q.y-q.r,q.x,q.y+q.r,p.sub,.7,.35);p.line2(q.x-q.r,q.y,q.x+q.r,q.y,p.sub,.7,.35)
   },
   live(p,z){
    const {big,v}=z,q=orbit(z),col=v<0?p.hot:p.a;
    p.text(z.text,big.x,q.y,min(big.h*.66,big.w*.21,p.fits('+0.88',q.x-q.r-big.x-6,big.h)),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // What a scope shows for two tones with this correlation: upright for mono, a circle for 0, flat for −1.
    const c=p.c;c.beginPath();c.ellipse(q.x,q.y,max(.01,q.r*sqrt((1-v)/2)),max(.01,q.r*sqrt((1+v)/2)),0,0,TAU);c.lineWidth=1.5;c.strokeStyle=col;c.stroke();
    looks[17].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   // A dot for every decibel up to 24.
   still(p,z){for(const r of z.rows)dots(p,Array.from({length:25},(_,i)=>[r.x+r.w*i/24,r.y+r.h*.88,i%6?.8:1.6]),p.sub)},
   live(p,z){
    for(const r of z.rows)if(r.v!=null){
     const c=p.c,y=r.y+r.h*.88,w=r.w*r.v,col=r.i?p.b:p.a;
     c.beginPath();c.ellipse(r.x+w/2,y,w/2,min(w/2,r.h*.4),0,PI,TAU);c.lineWidth=1.3;c.strokeStyle=col;c.stroke();
     ring(p,r.x,y,2.6,col);p.disc(r.x+w,y,4.2,col)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   // What the filter takes away: the deeper the cut, the larger its dots. They sit between those of the spectrum.
   c.beginPath();c.moveTo(0,z.zero);p.trace(z.pts,false);c.lineTo(b.w,z.zero);c.closePath();c.globalAlpha=.3;c.fillStyle=p.bg;c.fill();c.globalAlpha=.62;
   c.fillStyle=p.sheet('away'+state.floor,0,0,b.w,b.h,(g,w,h)=>{const q=grid(p,b);for(let j=0;j<q.rows;j++){const y=h-q.s*(j+.5);if(y>z.zero)dots(p,Array.from({length:q.cols},(_,i)=>[q.w*i,y,.5+1.3*(y-z.zero)/(h-z.zero)]),p.ink)}},'no-repeat');c.fill();c.globalAlpha=1;
   if(swing)for(const X of swing)dotted(p,c=>{c.moveTo(X,0);c.lineTo(X,b.h)},p.a,1.4,4);
   c.strokeStyle=p.bg;c.lineWidth=5;c.globalAlpha=.75;c.stroke(path);c.globalAlpha=1;c.strokeStyle=p.a;c.lineWidth=1.9;c.stroke(path);
   p.line2(x,20,x,b.h,p.a,.8,.8);ring(p,x,y,8,p.a,1.5);p.disc(x,y,2.2,p.ink);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // Dots at even distances, with a whole number of rows between any two marks of the scale, which are 12, 18 or 24 dB apart.
 function grid(p,b){const t=b.h*(p.mini?12:6)/-state.floor,s=t/max(1,round(t/(p.mini?5.6:6.4))),cols=max(1,round(b.w/s));return {s,cols,rows:round(b.h/s),w:b.w/cols}}
 // A level as a line: at(u) is its place at u, `off` points beside it.
 function line({up},t){
  const k=min(up?t.w:t.h,30);
  return {w:cmp(k*.16,2.4,4),r:cmp(k*.26,2.8,6),off:cmp(k*.55,5.5,13),at:(u,o=0)=>up?[t.x+t.w/2+o,t.y+t.h*(1-u)]:[t.x+t.w*u,t.y+t.h/2+o]}
 }
 function knob(q,{b}){return cmp(min(q.w*.2,b.h*.075),3.6,11)}
 // The open ring beside the number: fine ticks from 0 at the lower left to 1 at the lower right.
 function gauge({big}){
  const r=min(big.h*.54,big.w*.19),cx=big.x+big.w-r*1.22-4,cy=big.y+big.h*.5+r*.15,n=r>46?60:r>24?45:30;
  const at=(u,k=1)=>{const a=(-.75+1.5*u)*PI;return [cx+r*k*sin(a),cy-r*k*cos(a)]};
  return {r,n,at,left:cx-r*1.2,comb(p,a,b,col,al,w=.9){
   const c=p.c;c.globalAlpha=al;c.beginPath();
   for(let i=a;i<=min(n,b);i++){c.moveTo(...at(i/n,i%(n/3)?.86:.8));c.lineTo(...at(i/n))}
   c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1
  }}
 }
 // The teeth between lo and hi of the scale as one path, `from` to tall(x) of the height, 0 to 1.
 function comb(p,z,t,tall,lo=0,hi=1,from=0){
  const c=p.c,n=t.w<150?30:60,foot=t.y+t.h;c.beginPath();
  for(let i=ceil(lo*n-1e-6);i<=n*hi+1e-6;i++){const x=t.x+t.w*i/n,u=tall(x);if(u>from){c.moveTo(x,foot-t.h*from);c.lineTo(x,foot-t.h*u)}}
 }
 function orbit({big}){const r=min(big.h*.44,big.w*.18);return {r,x:big.x+big.w-r*1.3,y:big.y+big.h*.5}}
})();

'use strict';
// The header uses the same preloaded tile as the native Studio toolbar.
const spectraBadge=document.getElementById('spectraBadge');
function drawSpectra(ctx,x,y,width){
 const side=width*.74;
 if(spectraBadge.naturalWidth)ctx.drawImage(spectraBadge,x+(width-side)/2,y,side,side)
}
// Native Afterglow packets are the only clock for the board. Detail views still
// use the full native analyzer; no fixture, player, or second audio capture.
// The window's boards keep the page around them plain. Their cells still wear the chosen skin.
function wearing(key,draw){
 const was=[skin,analyzer];skin=skinIDs[key]??4;analyzer=false;
 try{draw()}finally{[skin,analyzer]=was}
}
const editions=(()=>{
 const {abs,cos,sin,sqrt,log,min,max,PI}=Math,TAU=PI*2;
 const fl=v=>v==null?'—':num(v,1),panel=$('studioPanel'),root=$('studio');
 const ranges=[[20,20000],[20,250],[250,4000],[4000,20000]];
 const rangeIndex=()=>ranges.findIndex(([lo,hi])=>lo===state.lowerHz&&hi===state.upperHz);
 const bandNames=['Full','Sub','Low','Mid','High'];
 const modeIndex=()=>fieldView();
 const graphIDs={'Spectrum':'freq','Sound field':'space','Waveform':'flow','Levels':'vol','Loudness':'loud'};
 const menuIDs={'Spectrum':'spec','Sound field':'field','Waveform':'vis','Levels':'levels','Loudness':'loud','Visual':'art'};
 const profileKeys=['scope','detector','band','depth','rays','peakField','peakTrail','fftField','styled','trail','visual','span','primary','level','display','relative','linkDots'];
 const profile=()=>Object.fromEntries(profileKeys.map(k=>[k,state[k]]));
 let studioProfile={...profile(),scope:0,detector:1,depth:false,peakField:false},legacyProfile=null;
 let layout=-1,rawStyle=0,skin=0,hover=null,mode=0,band=0,range=0,metrics=null;
 let visualKey='',previewFrame=null,previousRef=null;
 const artCanvas=document.createElement('canvas');
 const active=()=>layout>=0,visible=()=>active()&&!solo&&!document.body.dataset.detail;
 let modules=[],usesProfile=false,arrangement=0,board='full',given='';
 // A skin's own face holds the six original meters as they came. Anything added,
 // removed, moved or resized is drawn as cells that keep the shape of that face.
 const changed=(key,order=given)=>!!order||[state.panelSizes,state.places].some(v=>Object.keys(v[key]||{}).length>0);
 const inCells=()=>arrangement>(bar?0:6)||changed(board);
 function configure(k,l,order,shape=0){
  const before=active();rawStyle=k;
  arrangement=bar?shape:l;board=boardKey(arrangement);given=order;
  // The first layout is each skin's own face. Changed by hand, it keeps the shape it had, whatever the skin.
  if(!bar&&l!==2){
   const face=changed('full0')?state.face||(l?0:k):0;
   if(face!==state.face){state.face=face;window.save()}
  }
  if(board+order!==lastOrder){pageIndex=0;lastOrder=board+order}
  modules=order?order.split(','):inCells()?standard.slice():[];
  plan=null;pager.hidden=true;root.classList.toggle('custom',modules.length>0);
  const edition=l>=4&&l<=6;
  layout=modules.length?0:edition&&!bar?l-4:-1; // the bar has arrangements of its own
  skin=k>=12&&k<=14?k-12:([6,7,4,5,9,2].includes(k)?2:k===10?1:0);
  if(usesProfile!==edition){
   usesProfile=edition;
   if(usesProfile){legacyProfile=profile();Object.assign(state,studioProfile)}
   else {studioProfile=profile();if(legacyProfile)Object.assign(state,legacyProfile)}
   lastPolar=null;previousRef=null;
  }
  if(before!==active()||modules.length){
   document.body.dataset.detail='';inspectMax=false
  }
  hover=null;visualKey='';previewFrame=null
 }
 function save(options){
  if(usesProfile){studioProfile=profile();Object.assign(options,legacyProfile)}
  options.studioProfile=studioProfile;options.studioColors=choices
 }
 const choices={};
 function reset(){visualKey='';previewFrame=null;previousRef=null;hover=null}
 function applyColors(part){
  ({bg,ink:tx,sub,line:grid,a,b,hot:warm}=skinTone());
 }
 function readoutInfo(){
   const q=frames[tick];return q&&q.rate&&q.fft?[kHz(q.rate),q.fft+' FFT',windowTypes[state.precise?state.window:0].toUpperCase()].join('   /   '):'Waiting for input'
 }

let bg,tx,sub,grid,a,b,warm;
let c,hotspots=[],mini=false,clientW=1,clientH=1;
const ln=(x,y,xx,yy,col,w=1,alpha=1)=>{c.globalAlpha=alpha;seg(c,x,y,xx,yy,col,w);c.globalAlpha=1;};
function box(x,y,w,h,color,r=0,al=1){
 if(!(w>0&&h>0))return;
 c.globalAlpha=al;c.fillStyle=color;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h);c.globalAlpha=1;

}
function circle(x,y,r,color,stroke=0,al=1){
 c.globalAlpha=al;c.beginPath();c.arc(x,y,r,0,TAU);if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}c.globalAlpha=1;

}
const fonts=['"Helvetica Neue",Arial,sans-serif','Menlo,monospace','Georgia,serif','"DIN Alternate","Helvetica Neue",Arial','"Arial Rounded MT Bold","Helvetica Neue",sans-serif','Circuit,Menlo,monospace','Baskerville,Georgia,serif'];
// Titles and figures in the face the skin uses in its own layout.
const face=()=>({4:4,5:2,6:2,7:2,8:6,9:5,14:2})[rawStyle]??(skin===1?1:0);
function text(v,x,y,size,color=tx,align='left',font=0,weight=450,spacing=0){
 c.fillStyle=color;c.font=weight+' '+size+'px '+fonts[font];c.textAlign=align;c.textBaseline='middle';
 if(spacing)c.letterSpacing=spacing+'px';c.fillText(v,x,y);if(spacing)c.letterSpacing='0px';

}
function poly(pts,col,thick=1,area=false,al=1,dash=false){
 if(!pts.length)return;c.globalAlpha=al;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
 for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
 if(area){c.closePath();c.fillStyle=col;c.fill()}else{if(dash)c.setLineDash([3,4]);c.strokeStyle=col;c.lineWidth=thick;c.stroke();if(dash)c.setLineDash([])}
 c.globalAlpha=1;
}
function gradient(x,y,xx,yy,stops){

 return fade(c,x,y,xx,yy,stops)
}
// A cell's paper with the scales and names that stand still on it. `name` holds what they depend on
// besides the box, the skin and its inks.
function still(name,x,y,w,h,paint){
 plate(c,[name,x,y,w,h,mini,rawStyle,bg,tx,sub,grid,a,b,warm].join(),x,y,w,h,g=>{
  const was=c;c=g;c.lineCap=c.lineJoin='round';box(x-2,y-2,w+4,h+4,bg);paint();c=was
 },0,0,true)
}
function touch(x,y,w,h,name,action='zoom'){hotspots.push({x,y,w,h,name,action,mini})}
function label(s,x,y,col=sub){
 if(psychSkin(rawStyle)&&!mini){
  text(s,x,y,12.6,tx,'left',0,570,.78);return
 }
 text(s,x,y,mini?10.5:11.7,col,'left',face(),rawStyle===5?'italic 700':skin===1?500:600,mini?.75:1.44)}
// WebKit copies late: what is put on a canvas after a drawImage can show through the copy. Each destination has a source of its own.
const sources=new WeakMap();
function source(c,w,h){
 let el=sources.get(c.canvas);if(!el)sources.set(c.canvas,el=document.createElement('canvas'));
 if(el.width!==w||el.height!==h){el.width=w;el.height=h}
 return el.getContext('2d')
}
// Each incoming history row is immutable. Convert it to pixels once per
// palette and reuse the exact bytes as it scrolls across the display.
let gpuFrame=false;
let raster=null,pixels=null,gradientKey='',gradientRGB,columns=new WeakMap();
function spectroColumn(data){
 let column=columns.get(data);
 if(column)return column;
 const bytes=new Uint8ClampedArray(144*4);
 for(let j=0;j<144;j++){
  const t=fit((data[j]+84)/72)*4,s=min(3,t|0),a0=gradientRGB[s],a1=gradientRGB[s+1];
  for(let ch=0;ch<3;ch++){const d=16-8*ch;bytes[j*4+ch]=((a0>>d)&255)*(1-t+s)+((a1>>d)&255)*(t-s)}
  bytes[j*4+3]=255
 }
 column=new Uint32Array(bytes.buffer);columns.set(data,column);return column
}
// One column for each moment of the history, 144 bins high, through five colours from quiet to loud.
function spectrogram(c,x,y,w,h,span,now,inks,cols=0,rows=0){
 if(cols)return mosaic(c,x,y,w,h,span,now,inks,cols,rows);
 const g=source(c,384,144);
 if(!raster){raster=g.createImageData(384,144);pixels=new Uint32Array(raster.data.buffer)}
 const key=inks.join('');
 if(gradientKey!==key){gradientKey=key;gradientRGB=inks.map(s=>parseInt(s.slice(1),16));columns=new WeakMap()}
 let k=historyRows.length-1;pixels.fill(0);
 for(let i=383;i>=0&&k>=0;i--){
  while(k>=0&&historyRows[k].t>now-(383-i)*span/384)k--;
  if(k<0)break;
  const col=spectroColumn(historyRows[k].s);
  for(let j=0;j<144;j++)pixels[(143-j)*384+i]=col[j]
 }
 g.putImageData(raster,0,0);c.drawImage(g.canvas,x,y,w,h)
}
// The same history in large cells that move by whole cells. Each holds the loudest moment it covers.
const mosaics=new Map();
function mosaic(c,x,y,w,h,span,now,inks,cols,rows){
 const step=span/cols,end=Math.ceil(now/step),key=[cols,rows,span,...inks].join();
 let s=mosaics.get(key);
 if(!s||end<s.end||end-s.end>cols){
  if(mosaics.size>3)mosaics.clear();
  mosaics.set(key,s={end:end-cols,cells:new Float32Array(cols*rows).fill(-1)})
 }
 // Only the columns that are new or still open are read again.
 const from=max(end-cols,s.end-2);
 const seat=i=>(i%cols+cols)%cols*rows,own=new Set();
 for(let i=from;i<end;i++)s.cells.fill(-1,seat(i),seat(i)+rows);
 for(let k=historyRows.length-1;k>=0;k--){
  const i=Math.floor(historyRows[k].t/step);if(i<from)break;if(i>=end)continue;own.add(i);
  const at=seat(i),q=historyRows[k].s;
  for(let j=0;j<144;j++){const r=at+(j*rows/144|0),v=(q[j]+84)/72;if(v>s.cells[r])s.cells[r]=v}
 }
 // The history has 30 rows a second at most. A column narrower than that repeats the one before it.
 for(let i=max(from,end-cols+1);i<end;i++)if(!own.has(i))s.cells.copyWithin(seat(i),seat(i-1),seat(i-1)+rows);
 s.end=end;
 const g=source(c,cols,rows),img=g.createImageData(cols,rows),px=new Uint32Array(img.data.buffer),rgb=inks.map(v=>parseInt(v.slice(1),16)),n=inks.length-1;
 for(let i=0;i<cols;i++){
  const at=((end-cols+i)%cols+cols)%cols*rows;
  for(let r=0;r<rows;r++){
   const v=s.cells[at+r];if(v<=0)continue;
   const t=fit(v)*n,a=min(n-1,t|0),A=rgb[a],B=rgb[a+1],mix=d=>((A>>d)&255)*(1-t+a)+((B>>d)&255)*(t-a);
   px[(rows-1-r)*cols+i]=0xff000000|mix(0)<<16|mix(8)<<8|mix(16)
  }
 }
 g.putImageData(img,0,0);
 const smooth=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(g.canvas,x,y,w,h);c.imageSmoothingEnabled=smooth
}
// A meter of the board: cells.js measures and places it, the look of the skin draws it.
const names={freq:'Spectrum',space:'Sound field',flow:'Waveform',vol:'Levels',loud:'Loudness'};
const meter=id=>(x,y,w,h)=>{
 touch(x,y,w,h,names[id]||id,names[id]?'zoom':'aux');
 cells.draw(id==='flow'&&!modules.length&&state.visual!==1?'gram':id,c,x,y,w,h,{mini,hover:hover?.id===id?hover:null,unit:faceW/clientW,W:faceW,H:faceH})
};
const [spectrum,soundfield,waveform,levels,loudness]=['freq','space','flow','vol','loud'].map(meter);
const skinTitle=()=>rawStyle===12&&scene===20?'Aurora':skinTitles[rawStyle]; // two pictures share the Opal skin
function title(width){
 applyColors('');const col=tx;
 drawSpectra(c,21,11,39);
 text(skinTitle(),69,26,skin===2?20:17,col,'left',0,590);
 const y=skin===2?28:25;
 if(rawStyle===14&&layout===2){box(width-83,16,30,31,'#ad3925',3);text('靑',width-68,32,21,'#fff6e8','center',2,550)}
 if(layout===2||skin===2)return; const r=width-20;
 text(readoutInfo(),r,y,12,layout===0&&skin===0?sub:col,'right',1,450,.28)
}
// The keys of the deck: buttons over the drawn panel, in the key style of the skin.
const deck=document.createElement('div');deck.id='deckKeys';deck.hidden=true;panel.after(deck);
const deckKeys=[
 ['RANGE',()=>['FULL','LOW','MID','HIGH'][range]||'USER',()=>setBounds((range+1)%4)],
 ['FIELD',()=>['LEVEL','SAMPLE','X / Y','','RAYS','LINE','SKIN','FFT','PEAK'][mode],()=>setMode([1,2,4,4,5,6,7,8,0][mode])],
 ['BAND',()=>['ALL','SUB','LOW','MID','HIGH'][band],()=>chooseBand((band+1)%5)],
 ['PLAY',null,()=>send({transport:true})],['DROP',()=>'DROP',()=>manualDrop()]
].map(([name,read,act])=>{
 const label=document.createElement('label'),key=document.createElement('button');
 if(!read)key.innerHTML=icon('<path d="M4 5v14l9-7zM17 6v12M21 6v12"/>');
 key.onclick=()=>previewing?stopPreview():act();label.append(name,key);deck.append(label);return [key,read]
});
function placeDeck(){
 deck.hidden=layout!==1||faceW!==1200||modules.length>0;if(deck.hidden)return;
 for(const [key,read] of deckKeys){const v=read?.();if(v&&key.textContent!==v)key.textContent=v}
 const k=clientW/1200;
 Object.assign(deck.style,{left:panel.offsetLeft+525*k+'px',top:panel.offsetTop+500*clientH/600+'px',transform:'scale('+k+')'})
}
let smallPanel=false,compactPanel=false,faceW=1200,faceH=600;
// Lay out compact editions in points, never shrink a full 1200-point
// instrument face until its numbers are only four pixels tall.
function compactBoard(w,h){
 mini=true;
 const seam=3,left=Math.round(w*.41),middle=Math.round(w*.71);
 const top=Math.round(h*(layout===1?.41:.45)),lower=Math.round(h*.73);
 box(0,0,w,h,grid);
 function cell(draw,x,y,right,bottom){
  const a=x+seam,b=y+seam,d=right-a,e=bottom-b;
  applyColors('');box(a,b,d,e,bg,3);c.save();clipBox(c,{x:a,y:b,w:d,h:e});
  draw(a,b,d,e);c.restore()
 }
 if(layout===1){
  cell(art,0,0,left,top);cell(spectrum,left,0,w-seam,top);
  cell(levels,0,top,left,h-seam);
  cell(soundfield,left,top,middle,lower);cell(loudness,middle,top,w-seam,lower);
  cell(waveform,left,lower,w-seam,h-seam)
 }else{
  const split=w-Math.round(w*.45);
  if(layout===2){cell(art,0,0,w-seam-split,top);cell(spectrum,w-seam-split,0,w-seam,top)}
  else {cell(spectrum,0,0,split,top);cell(art,split,0,w-seam,top)}
  cell(waveform,0,top,left,lower);cell(levels,0,lower,left,h-seam);
  cell(soundfield,left,top,middle,h-seam);cell(loudness,middle,top,w-seam,h-seam)
 }
}

function narrow(){
 const rule=y=>ln(0,y,480,y,grid),split=(x,y,h)=>ln(x,y,x,y+h,grid);
 const hardware=skin===1,ink=skin===2;
 if(hardware)box(0,0,480,45,mixRGB(bg,tx,.1));
 drawSpectra(c,15,10,34);
 text(skinTitle(),64,23,ink?19:15,hardware?tx:sub,'left',ink?2:0,500);
 text(frames[tick].rate?kHz(frames[tick].rate)+'   /   '+frames[tick].fft+' FFT':'Waiting for input',462,23,11.5,hardware?tx:sub,'right',1);
 rule(45);
 if(layout===0){
  art(0,46,245,218);split(245,46,218);soundfield(246,46,234,218);rule(265);
  spectrum(0,266,480,227);rule(494);waveform(0,495,480,123);rule(619);
  loudness(0,620,480,86);rule(707);levels(0,708,480,102)
 }else if(layout===1){
  art(0,46,293,190);loudness(294,46,186,190);split(293,46,190);rule(237);
  levels(0,238,480,167);rule(406);
  spectrum(0,407,480,216);rule(624);soundfield(0,625,224,185);split(225,625,185);waveform(226,625,254,185)
 }else{
  art(0,46,480,185);rule(232);spectrum(0,233,480,214);rule(448);
  loudness(0,449,225,185);soundfield(226,449,254,185);split(225,449,185);rule(635);
  waveform(0,636,480,91);rule(728);levels(0,729,480,81)
 }
}

// An arrangement is rows and columns: every part is a meter or another row or
// column, written after its share of the length.
const R=(...p)=>({row:true,p}),C=(...p)=>({row:false,p});
const boardKey=l=>bar?'bar'+(l||''):'full'+(l===7?'':l);
const standard=['art','freq','space','flow','loud','vol'];
const weights={freq:1.65,space:1.1,flow:1.25,loud:1,vol:1,gram:1.3,vu:1,scope:1.18,history:1.38,tone:1.4,bands:1.1,dynamics:1,corr:.83,art:1.45};
const line=(row,ids,share)=>({row,p:ids.flatMap(id=>[share||weights[id],id])});
// Rows of at most n meters. A shorter row comes first, where the wide meters are.
function rowsOf(ids,n){
 const p=[];
 for(let i=0,left=Math.ceil(ids.length/n);left;left--){
  const next=i+Math.floor((ids.length-i)/left);p.push(1,line(true,ids.slice(i,next)));i=next
 }
 return {row:false,p}
}
// Where each skin's own face puts the six meters, measured from that face, with
// the spots where Tonal Balance and the spectrogram fit in beside them.
function faceShape(l,style){
 if(l===1)return R(56,C(56,'freq',36,'tone',44,R(58,'art',42,'flow',34,'gram')),31,C(56,'space',44,'loud'),13,'vol');
 if(l===3)return R(88,C(60,R(57,'freq',37,'tone',43,'space'),40,R(43,'flow',34,'gram',26,'art',31,'loud')),12,'vol');
 if(l===4)return R(65,C(54,'freq',34,'tone',26,R(54,'flow',46,'gram'),20,R(48,'loud',52,'vol')),35,C(54,'art',46,'space'));
 if(l===5)return R(42,C(58,'art',42,'vol'),58,C(61,R(61,'freq',39,'space'),32,'tone',39,R(66,'flow',34,'loud'),28,'gram'));
 if(l===6)return C(41,'art',36,R(59,'freq',38,'tone',22,'space',19,'loud'),23,R(59,'flow',45,'gram',41,'vol'));
 if(style===17)return R(90,C(57,R(62,'freq',40,'tone',38,'space'),43,R(44,'flow',35,'gram',29,'art',27,'loud')),10,'vol');
 if(style===7)return R(88,C(55,R(52,'art',48,'freq',32,'tone'),45,R(37,'space',32,'flow',28,'gram',31,'loud')),12,'vol');
 if(style===10||style===13)return R(40,C(56,'art',44,'vol'),60,C(44,'freq',30,'tone',56,R(53,'space',47,C(48,'loud',52,'flow',40,'gram'))));
 if(style===9)return R(42,C(56,'art',44,'flow',36,'gram'),58,C(44,'freq',30,'tone',36,R(57,'space',43,'loud'),20,'vol'));
 if(style===2)return R(51,C(70,'art',30,R(55,'flow',40,'gram',45,'loud')),37,C(47,'freq',32,'tone',53,'space'),12,'vol');
 return R(34,C(56,'art',44,'flow',36,'gram'),54,C(56,'freq',36,'tone',44,R(52,'space',48,'loud')),12,'vol')
}
function shapeOf(l,ids,w,h,style){
 const lead=id=>ids.includes(id)?id:ids[0];
 // As many side by side as it takes for the rows to keep a readable height.
 const stack=(list,n)=>rowsOf(list,max(n,Math.ceil(list.length/max(1,Math.floor(h/104)))));
 if(bar){
  if(l===1){
   const big=lead('freq'),rest=ids.reduce((t,id)=>id===big?t:t+weights[id],0);
   return {row:true,p:ids.flatMap(id=>[id===big?rest*.62||1:weights[id],id])}
  }
  if(l===2){
   const big=lead('art'),rest=ids.filter(id=>id!==big),half=Math.ceil(rest.length/2);
   return R(39,line(true,rest.slice(0,half)),22,big,39,line(true,rest.slice(half)))
  }
  if(l===3){
   // Meters that read well at half the height share a column in pairs.
   const p=[];let open=null;
   for(const id of ids){
    if(['art','freq','tone','space','gram'].includes(id))p.push(weights[id],id);
    else if(open){open.p.push(1,id);open=null}
    else p.push(1.25,open=C(1,id))
   }
   return {row:true,p}
  }
  if(l===4)return rowsOf(ids,Math.ceil(ids.length/2));
  return line(true,ids,l===5?1:0)
 }
 if(l===8||l===9){
  const big=lead('art'),rest=ids.filter(id=>id!==big),half=Math.ceil(rest.length/2);
  if(l===8)return R(58,big,42,stack(rest,rest.length<4?1:2));
  return R(27,stack(rest.slice(0,half),1),46,big,27,stack(rest.slice(half),1))
 }
 if(l===10){
  const big=lead('freq');
  return C(52,big,48,rowsOf(ids.filter(id=>id!==big),max(3,Math.floor(w/200))))
 }
 // The smaller extras share one row along the bottom.
 return C(100,faceShape(l,style),24,line(true,['bands','history','scope','vu','dynamics','corr']))
}
// Leaves out what is not on the board. A part left alone takes its parent's place and size.
function branch(part,ids,seat,w=1,path='s'){
 if(!part.p)return ids.includes(part)?{name:part,id:seat(part),w,min:[138,bar?88:102]}:null;
 const name=part.name||path,kids=[],along=part.row?0:1,min=[0,0];
 for(let i=0;i<part.p.length;i+=2){
  const kid=branch(part.p[i+1],ids,seat,part.p[i],path+i/2);if(kid)kids.push(kid)
 }
 if(kids.length<2)return kids.length?{...kids[0],w,name}:null;
 for(const k of kids){min[along]+=k.min[along];min[1-along]=max(min[1-along],k.min[1-along])}
 return {name,w,row:part.row,kids,min}
}
const under=node=>node.id?[node.id]:node.kids.flatMap(under);
// Every part gets a readable minimum, then its share of what is left. Sizes set by hand win.
function settle(node,x,y,w,h,plan){
 if(node.id){
  plan.cells.push({id:node.id,x:Math.round(x),y:Math.round(y),
   w:Math.round(x+w)-Math.round(x)-1,h:Math.round(y+h)-Math.round(y)-1});return
 }
 const {row,kids}=node,axis=row?0:1,total=row?w:h,need=node.min[axis],tight=min(1,total/need),room=max(0,total-need);
 const set=k=>Number.isFinite(plan.sizes[k.name]),floor=k=>k.min[axis]*tight;
 const natural=kids.reduce((t,k)=>t+k.w,0);
 const units=kids.map(k=>set(k)?max(0,min(1,plan.sizes[k.name])):k.w/natural),sum=units.reduce((a,b)=>a+b,0);
 let at=row?x:y;
 const parts=kids.map((k,i)=>{
  const size=floor(k)+room*(sum?units[i]/sum:1/kids.length);
  settle(k,row?at:x,row?y:at,row?size:w,row?h:size,plan);at+=size;
  return {name:k.name,ids:under(k),floor:floor(k)}
 });
 plan.splits.push({row,parts})
}
// A bar reads left to right and a grid fills equal rows. Both page rather than
// shrink their labels, and take over from a shape that has no room to stand.
function layOut(l,key,ids,w,h,style,page=0,show=''){
 const turns=state.places[key]||{},plan={cells:[],splits:[],sizes:state.panelSizes[key]||{},pages:1,page:0,fits:true};
 // A meter that left hands its seat back to the one it had traded with.
 const seat=id=>{do id=turns[id]||id;while(!ids.includes(id));return id};
 const plain=l===(bar?0:7);
 let tree=plain?null:branch(shapeOf(l,ids,w,h,style),ids,seat);
 if(!tree||tree.min[0]>w||tree.min[1]*(bar?1:.84)>h){
  const n=ids.length,capacity=max(1,Math.floor(w/155));
  const rows=bar?1:min(max(1,Math.floor(h/105)),max(1,Math.ceil(sqrt(n*h/w*1.45)),Math.ceil(n/capacity)));
  const pages=Math.ceil(n/(capacity*rows)),each=Math.ceil(n/pages);
  page=ids.includes(show)?Math.floor(ids.indexOf(show)/each):min(page,pages-1);
  const visible=ids.slice(each*page,each*(page+1)),count=min(visible.length,rows),p=[];
  for(let r=0,i=0;r<count;r++){
   const row=visible.slice(i,i+Math.ceil((visible.length-i)/(count-r)));i+=row.length;
   p.push(1,{...line(true,row),name:'h'+count+'_'+r})
  }
  tree=branch({row:false,p},visible,id=>id);
  Object.assign(plan,{fits:plain,pages,page,sizes:state.panelSizes[bar?'bar':'full']||{}});
  if(pages>1)w-=47
 }
 settle(tree,0,0,w,h,plan);return plan
}
let pageIndex=0,lastOrder='',plan=null;
let revealSlot='';
const pager=$('meterPage');
function planBoard(w,h){
 const key=[w,h,lastOrder,state.face,pageIndex].join(':');
 if(plan?.key===key)return plan;
 plan=layOut(arrangement,board,modules,w,h,state.face,pageIndex,revealSlot);
 plan.key=key;pageIndex=plan.page;revealSlot='';
 pager.hidden=plan.pages<2;
 if(plan.pages>1){
  const {pages}=plan;
  pager.textContent=(pageIndex+1)+' / '+pages+'  ›';
  pager.onclick=()=>{pageIndex=(pageIndex+1)%pages;plan=null;visualKey='';paint()}
 }
 if(!plan.cells.some(q=>q.id==='art')){originalArt.hideStage();visualKey=''}
 return plan
}
const extra=Object.fromEntries(['gram','tone','bands','dynamics','scope','vu','corr','history'].map(id=>[id,meter(id)]));
const board6={art,freq:spectrum,space:soundfield,flow:waveform,loud:loudness,vol:levels,...extra};
function modularBoard(w,h){
 const parts=planBoard(w,h).cells;
 box(0,0,w,h,grid);
 for(const {id,x,y,w:width,h:height} of parts){
  mini=bar||width<295||height<183;
  c.save();clipBox(c,{x,y,w:width,h:height});board6[id](x,y,width,height);c.restore()
 }
}

function render(ctx){
 c=ctx;mini=false;
 c.lineCap='round';c.lineJoin='round';const w=faceW,h=faceH;
 if(modules.length){modularBoard(w,h);return}
 if(compactPanel){compactBoard(w,h);return}
 box(0,0,w,h,bg);
 if(smallPanel){narrow();
 }else if(layout===0){
   if(skin===1)box(0,0,1200,50,mixRGB(bg,tx,.1));title(1200);
   // Height beyond 2:1 goes to the meters, most of it to the spectrum and the picture.
   const mid=Math.round(347+(h-600)*.58),low=Math.round(mid+143+(h-600)*.23);
   ln(0,50,1200,50,grid);ln(776,50,776,h,grid);ln(0,mid,1200,mid,grid);ln(0,low,776,low,grid);ln(377,low+15,377,h-14,grid);
   art(777,51,423,mid-52);spectrum(0,51,775,mid-52);waveform(0,mid+1,776,low-mid-1);
   loudness(0,low+2,375,h-low-2);levels(378,low+2,398,h-low-2);soundfield(777,mid+1,423,h-mid-1)
 }else if(layout===1){
   const metal=[2,10,13].includes(rawStyle);
   box(0,0,1200,600,metal?gradient(0,0,1200,0,[[0,.17],[.18,.07],[.49,.14],[.75,.08],[1,.17]].map(([x,v])=>[x,mixRGB(bg,tx,v)])):skinTone().desk);
   title(1200);
   const rim=metal?mixRGB(bg,'#000000',state.light?.8:.45):bg,pad=metal?6:1;
   box(18,52,479,311,rim,5);box(18,362,479,223,rim,5);
   box(515,52,667,260,rim,5);
   box(515,309,667,168,rim,5);
   box(515+pad,52+pad,667-2*pad,260-pad,bg,3);
   box(515+pad,309,667-2*pad,168-pad,bg,3);
   ln(521,310,1176,310,grid);ln(917,58,917,310,grid);ln(953,310,953,471,grid);
   box(20,54,475,307,bg);art(20,54,475,307);box(21,364,473,218,bg,3);levels(21,364,473,218);
   spectrum(522,58,394,250);soundfield(919,58,256,250);waveform(522,313,429,157);loudness(955,313,220,157)
 }else{
   art(0,0,w,245);
   box(0,0,w,88,gradient(0,0,0,88,[[0,rgba(bg,.94)],[1,rgba(bg,0)]]));title(1200);
   ln(14,461,1186,461,grid);ln(709,261,709,580,grid);ln(968,261,968,446,grid);
   spectrum(3,245,706,216);soundfield(710,245,257,216);loudness(970,245,227,216);waveform(4,462,702,136);levels(712,462,482,136)
 }

}
function art(x,y,slotW,slotH,refresh=false){
 if(!refresh)touch(x,y,slotW,slotH,'Visual','scene');
 // Both GPU and canvas scenes use the displayed dimensions.
 const sx=clientW/faceW,sy=clientH/faceH;
 const w=slotW*sx,h=slotH*sy;
 const n=previewFrame?.n??tick;
 const q=previewFrame?{...previewFrame.q}:artMotion(tick);
 const idle=scene!==17&&!q.lift&&q.quiet;
 // Direct presentation avoids a blocking WebGL readback after a layout swap.
 // Panorama paints its title over the artwork, and previews include a tag.
 const overlay=(psychScene(scene)||scene===2)&&!previewFrame&&(layout!==2||smallPanel);
 const frame=overlay?{panel,x:x*sx,y:y*sy,width:clientW,height:clientH}:null;
 const key=[w,h,scene,state.light,tint,frame?.x,frame?.y,frame?.width,frame?.height,previewFrame?'demo':'meter',idle?'idle':'draw',manualAt,chosenDrop(),state.fx,economy].join('/')+(idle?'':previewFrame?n:scene===17?performance.now():frames[tick].t);
 if(key!==visualKey){
  const d=artDensity(w,h),W=Math.ceil(w*d),H=Math.ceil(h*d);
  if(artCanvas.width!==W||artCanvas.height!==H){artCanvas.width=W;artCanvas.height=H}
  const g=artCanvas.getContext('2d');g.save();g.setTransform(W/w,0,0,H/h,0,0);
  if(previewFrame){q.hit=max(q.hit,q.slam);q.spark=fit(q.spark*(1+.35*q.heat)+.33*q.slam);q.snap=max(q.snap,.76*q.slam)}
  gpuFrame=!!frame&&originalArt.present(g,w,h,q,n,null,frame);
  if(!gpuFrame){
   g.clearRect(0,0,w,h);
   originalArt.hideStage();
   if(scene>=4)originalArt(g,w,h,q,n,scene,previewFrame?previewEnvelope:null);
   else drawLiquid(g,w,h,q,n);
   dye(g,w,h);
   if(psychScene(scene))originalArt.trim(g,w,h);
  }
  g.restore();visualKey=key
 }
 if(!gpuFrame)c.drawImage(artCanvas,x,y,slotW,slotH);
 if(previewFrame){const tight=slotW<112;box(x+slotW-(tight?64:110),y+slotH-27,tight?58:104,21,'#070b13dd',4);text(tight?'Drop ×':'Drop preview   ×',x+slotW-(tight?35:58),y+slotH-16,11,'#eeeeee','center')}
}
function sync(){
 root.hidden=!visible();document.body.classList.toggle('editionActive',!root.hidden);
 if(active()&&detailed()){
  applyColors('freq');
  document.body.dataset.spectrumTheme=skin;
  $('freq').style.setProperty('--trace',a)
 }else delete document.body.dataset.spectrumTheme;
 if(!visible())return;
 root.dataset.theme=skin;root.dataset.layout=layout;root.classList.toggle('mini',bar);
 mode=modeIndex();band=state.band;range=rangeIndex();
 $('eFFT').value=String(state.precise?state.fft:0);
 $('eMode').selectedIndex=mode;$('eRange').selectedIndex=range<0?4:range;
 $('eAvg').setAttribute('aria-pressed',state.mode===1);
 $('ePeak').setAttribute('aria-pressed',state.hold||state.mode===2);
 Array.from($('eBands').children).forEach((e,i)=>e.setAttribute('aria-pressed',i===band));
 $('eDrop').textContent=previewing?'Close':'Drop'
}
function animateLandscape(){
 if(!visible())return artwork();
 const slot=hotspots.find(p=>p.action==='scene');
 if(!slot||previewFrame)return;
 const {x,y,w,h}=slot;
 c=panel.getContext('2d',{alpha:false});c.save();clipBox(c,slot);
 art(x,y,w,h,true);c.restore()
}
// A pointer update between native frames changes just the spectrum overlay.
 // Keep the same samples and the exact scale/clip used by modularBoard.
let probeFrame=0;
function probe(){
 if(!visible()||!modules.includes('freq')||hover?.id==='tone'){queuePaint();return}
 if(probeFrame||pendingPaint)return;
 probeFrame=requestAnimationFrame(()=>{
  probeFrame=0;if(!visible()||tick<0||pendingPaint)return;
  const slot=hotspots.find(v=>v.name==='Spectrum');
  if(!slot||!modules.length||themeDirty)return;
  const {x,y,w,h}=slot,prior=mini;
  mini=slot.mini;c=panel.getContext('2d',{alpha:false});c.save();clipBox(c,slot);
  cells.draw('freq',c,x,y,w,h,{mini,hover:hover?.id==='freq'?hover:null,W:faceW,H:faceH});c.restore();mini=prior
 })
}
function paint(onlyIfStale=false){
 if(probeFrame){cancelAnimationFrame(probeFrame);probeFrame=0}
 if(!visible()||tick<0)return;
 const w=clientW=panel.clientWidth,h=clientH=panel.clientHeight;
 if(!w||!h)return;
 // Preserve the normal strip budget; only extra-wide, full-power bars
 // get a bounded 1.5x text surface. A fixed 1MP budget otherwise falls
 // to roughly 1x at 5120 x 186. Economy keeps its original 1MP ceiling.
 const pixels=bar?(w>2400&&!economy?min(2420000,max(1000000,w*h*2.25)):1000000):economy?2420000:3950000;
 // One scale for both axes, exactly: with 1.7680 by 1.7688 WebKit draws every shape a slow way, at twice the work.
 const H=Math.round(h*min(devicePixelRatio||1,browsing?1.25:2,sqrt(pixels/(w*h)))),d=H/h,W=Math.floor(w*d+1e-6);
 if(onlyIfStale&&panel.width===W&&panel.height===H)return;
 if(panel.width!==W||panel.height!==H){panel.width=W;panel.height=H}
 const ctx=panel.getContext('2d',{alpha:false});
 smallPanel=w/h<1.15&&h>=600;
 compactPanel=!smallPanel&&(w<830||h<410);
 // Keep the same point scale on both axes. Hit targets and GPU placement
 // share this coordinate system even when the backing texture is capped.
 if(modules.length){faceW=w;faceH=h;smallPanel=compactPanel=false}
 else{faceW=compactPanel?w:smallPanel?480:1200;faceH=compactPanel?h:smallPanel?810:layout===0?faceW*h/w:600}
 const sx=w*d/faceW,sy=h*d/faceH;ctx.setTransform(sx,0,0,Math.abs(sx-sy)<1e-6?sx:sy,0,0);
 const f=frames[tick],s=f.stats;
 metrics={tp:s[5],pk:[s[6],s[7]],r:[s[8],s[9]],barPeak:f.peakBars,l:[s[0],s[1],s[2],s[3]<0?null:s[3]]};
 hotspots=[];applyColors('');wearing(rawStyle,()=>render(ctx));placeDeck();controls.placeGears(hotspots,faceW,faceH);arranger.geometry(hotspots,faceW,faceH)
}
function setMode(i){
 setFieldView(i)
}
function chooseBand(i){change('band',state.band===i?0:i)}
function setBounds(i){if(ranges[i])setRange(...ranges[i])}
function hit(e){
 const rect=panel.getBoundingClientRect(),x=(e.clientX-rect.left)*faceW/rect.width,y=(e.clientY-rect.top)*faceH/rect.height;
 return {x,y,s:hotspots.find(p=>x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h)}
}
function menu(e,id){popup({getBoundingClientRect:()=>({left:e.clientX,bottom:e.clientY})},id)}
function load(saved){
 for(const k of profileKeys)if(typeof saved.studioProfile?.[k]===typeof studioProfile[k])studioProfile[k]=saved.studioProfile[k];
 migratePolar(studioProfile,saved);
 for(const [k,m] of Object.entries(state.places)){
  const seats=Object.keys(m||{});
  if(!seats.every(id=>weights[id])||seats.sort().join()!==Object.values(m).sort().join())delete state.places[k]
 }
 if(saved.studioColors)for(let k=2;k<=16;k++){const v=saved.studioColors[k];if(Number.isInteger(v)&&v>=0&&v<5)choices[k]=v}
 if(usesProfile){legacyProfile=profile();Object.assign(state,studioProfile)}
}
function install(){
 for(const [id,m] of [['eSpec','spec'],['eField','field'],['eFX','drop']])$(id).onclick=()=>popup($(id),m);
 $('eMode').add(new Option('Polar Rays','rays'));
 $('eMode').add(new Option('XY Line','line'));
 $('eMode').add(new Option('Skin Level','skinLevel'));
 $('eMode').add(new Option('Polar FFT','polarFFT'));
 $('eMode').add(new Option('Polar Peak','polarPeak'));
 for(const n of [0,1024,2048,4096,8192,16384,32768])$('eFFT').add(new Option(n?'FFT '+n:'FFT Live',n));
 $('eFFT').onchange=e=>{setFFT(Number(e.target.value));e.target.blur()};
 $('eMode').onchange=e=>{setMode(e.target.selectedIndex);e.target.blur()};
 $('eRange').onchange=e=>{setBounds(e.target.selectedIndex);e.target.blur()};
 $('eAvg').onclick=()=>change('mode',state.mode===1?0:1);
 $('ePeak').onclick=()=>{if(state.mode===2){state.mode=0;change('hold',false)}else change('hold',!state.hold)};
 $('eDrop').onclick=manualDrop;
 Array.from($('eBands').children).forEach((e,i)=>e.onclick=()=>chooseBand(i));
 panel.addEventListener('contextmenu',e=>{
  e.preventDefault();if(bareWindow)return;const h=hit(e).s;if(h?.action==='aux')menu(e,h.name);else if(h&&menuIDs[h.name])menu(e,menuIDs[h.name])
 });
 panel.onpointermove=e=>{
  const {x,y,s}=hit(e),last=hover;
  const id=s?.name==='Spectrum'?'freq':s?.name==='tone'&&s.name;hover=id?{x,y,id}:null;
  panel.style.cursor=hover?'crosshair':s?'pointer':'default';
  panel.title='';
  if(hover||last)probe()
 };
 panel.onpointerleave=()=>{if(hover){hover=null;probe()}};
 panel.ondblclick=e=>{if(!bar&&!alone&&hit(e).s?.name==='Spectrum'&&!audition.armed)openMeter('freq')};
 panel.onclick=e=>{
  const s=hit(e).s;if(!s)return;
  if(previewing){stopPreview();return}
  const k=s.action;
  if(bar||alone)return;
  if(k==='scene')expand();
  if(k==='zoom'&&s.name!=='Spectrum'){hover=null;openMeter(graphIDs[s.name])}
 }
}
// Where a change by hand is kept: with the grid while that stands in for a shape without room.
const kept=()=>plan&&!plan.fits?boardKey(bar?0:7):board;
return {probe,animateLandscape,active,visible,reveal:id=>{revealSlot=id},configure,install,load,reset,save,custom:()=>modules.length>0,paint,sync,standard,
 // The first change by hand turns a skin's own face into cells, and a reset turns it back.
 reflow(){plan=null;if(inCells()===modules.length>0)paint();else window.configure(setup)},
 // The row or column a divider belongs to: its parts, and the first of the two beside it.
 split(p,q){
  const w=panel.clientWidth||innerWidth,h=panel.clientHeight||innerHeight;
  const {splits}=modules.length?planBoard(w,h):layOut(arrangement,board,standard,w,h,rawStyle);
  for(const {parts} of splits){
   const at=parts.findIndex(k=>k.ids.includes(p)),next=parts.findIndex(k=>k.ids.includes(q));
   if(at>=0&&next>=0&&at!==next)return {parts,at:min(at,next)}
  }
 },
 size(values){const at=kept();state.panelSizes={...state.panelSizes,[at]:{...state.panelSizes[at],...values}}},
 // In a shape with fixed places two meters trade seats there. A line or a grid follows the shared order.
 trade(a,b){
  if(['bar','bar1','bar4','bar5','full'].includes(kept()))return false;
  const all={...state.places[board]},seat=id=>Object.keys(all).find(k=>all[k]===id)||id,p=seat(a),q=seat(b);
  all[p]=b;all[q]=a;for(const k of [p,q])if(all[k]===k)delete all[k];
  state.places={...state.places,[board]:all};return true
 },
 restore(){if(board==='full0')state.face=rawStyle;for(const key of ['panelSizes','places']){const all={...state[key]};delete all[kept()];state[key]=all}},
 // Every arrangement of these meters in small, for the native picker.
 previews(order,style){
  const ids=order?order.split(','):standard,w=innerWidth,h=innerHeight,face=changed('full0',order)&&state.face||style;
  return (bar?[0,1,2,3,4,5]:[0,1,3,4,5,6,7,8,9,10]).map(l=>{
   const at=k=>layOut(l,boardKey(l),ids,w*k,h*k,face),{fits}=at(1),k=fits?1:3; // drawn as if there were room
   return {id:l,fits,cells:at(k).cells.map(q=>({id:q.id,box:[q.x/w/k,q.y/h/k,q.w/w/k,q.h/h/k].map(v=>+v.toFixed(3))}))}
  })
 },
 spectrogram,invalidateArt(){visualKey=''},
 preview(q,n){previewFrame={q,n};$('eDrop').textContent='Close';paint()},
 endPreview(){previewFrame=null;visualKey='';$('eDrop').textContent='Drop';paint()}
};
})();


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

'use strict';
// Primary actions stay on the meter. Secondary controls share the same
// inputs and event handlers as the existing analysis engine.
const controls=(()=>{
 let openKind='',anchor=null,tab=0;
 const panel=document.createElement('div');
 panel.id='meterSetup';panel.hidden=true;panel.setAttribute('role','dialog');
 const tabs=[],pages=[],pickers=[];
 const groups={spec:[17,0,1,2,15],field:[17,3,4,14],tone:[17,13],vis:[17,5],levels:[17,6],loud:[17,7],art:[8],gram:[17,9],vu:[17,10],scope:[17,11],history:[17,7],corr:[17,3],dynamics:[17,12],bands:[17,16]};
 const namesByKind={spec:'Spectrum',field:'Imager',vis:'Waveform',levels:'Levels',loud:'Loudness',art:'Visualizer',gram:'Spectrogram',vu:'VU',scope:'Oscilloscope',history:'LUFS History',corr:'Correlation',dynamics:'Dynamics',tone:'Tonal Balance',bands:'Low · Mid · High'};
 const meterByKind={spec:'freq',field:'space',vis:'flow',levels:'vol',loud:'loud',art:'art'};
 // The shapes of the open meter. The empty value is the skin's own.
 const shapePick=document.createElement('select');shapePick.setAttribute('aria-label','Shape');
 const part=()=>{
  const id=openKind==='vis'?editions.custom()||state.visual===1?'flow':'gram':meterByKind[openKind]||openKind;
  return shapes.part(id,openKind==='vis'&&!editions.active())
 };
 shapePick.onchange=()=>{const id=shapePick.value;shapePick.blur();shapes.choose(part(),id||null);sync()};
 function syncShapes(){
  if(openKind==='art')return;
  const q=part(),ids=['',...shapes.list(q)],key=[q,...ids].join();
  if(shapePick.dataset.key!==key){
   shapePick.dataset.key=key;
   shapePick.replaceChildren(...ids.map(id=>new Option(id?shapes.names[id]||(id==='20'?'Aurora':skinTitles[id]):'Skin default',id)))
  }
  shapePick.value=shapes.chosen(q)??''
 }
 const badge=document.createElement('button');
 badge.id='monitorBrand';badge.hidden=true;badge.title='Spectra';
 badge.innerHTML='<img alt="Spectra" src="spectra-badge.png" draggable="false">';
 badge.onclick=()=>send({showSkin:true});$('studio').append(badge);
 const classicBadge=badge.cloneNode(true);
 classicBadge.id='classicBrand';classicBadge.hidden=false;classicBadge.onclick=badge.onclick;
 $('artLabel').before(classicBadge);
 const tonePick=document.createElement('select'),toneShape=document.createElement('button');
 tonePick.id='genrePick';tonePick.setAttribute('aria-label','Genre');tonePick.title='Genre';
 toneShape.id='toneShape';toneShape.title='Curve / 4 Bands';
 tonePick.onchange=()=>{send({toneChoice:'genre',value:+tonePick.value});tonePick.blur()};
 toneShape.onclick=()=>send({toneChoice:'broad',value:audition.info.broad?0:1});
 toneShape.hidden=tonePick.hidden=true;$('studio').append(tonePick,toneShape);
 let lastNames=null;
 function syncTone(){
  const t=audition.info;
  if(t.names!==lastNames){lastNames=t.names;tonePick.replaceChildren(...t.names.map((v,i)=>new Option(v,i)))}
  tonePick.value=String(t.index);
  const title=t.broad?'4 Bands':'Curve';
  if(toneShape.dataset.mode!==title){
   toneShape.dataset.mode=title;
   toneShape.innerHTML=icon(t.broad?'<path d="M4 18v-6 M9 18V4 M14 18V9 M19 18v-4" stroke-width="3"/>':'<path d="M2 16C6 16 7 4 11 6S15 19 22 9" stroke-width="2.4"/>');
   toneShape.setAttribute('aria-label',title)
  }
 }
 const gears=new Map();let previousSpots=[],previousW=0,previousH=0,previousBar=null;
 function gear(kind,id){
  const b=button('⚙',e=>toggle(e.currentTarget,kind));b.id=id;b.className='moduleGear';
  b.title=namesByKind[kind]+' Settings';b.setAttribute('aria-label',b.title);
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','meterSetup');b.setAttribute('aria-expanded','false');return b
 }
 // In a bar the button before the gear shows the meter large, in a window of its own (MeterWindow.swift).
 function wide(kind,gear){
  const b=button('',()=>{
   const r=b.getBoundingClientRect(),gram=kind==='vis'&&!editions.custom()&&state.visual!==1;
   if(gram&&state.waterfall===!!state.visual)change('waterfall',!state.visual); // the slot of the waveform shows these as well
   send({enlarge:gram?'gram':meterByKind[kind]||kind,at:(r.left+r.width/2)/innerWidth})
  },'Expand · '+namesByKind[kind]);
  b.className='moduleGear wideView';b.hidden=gear.hidden;b.setAttribute('aria-label',b.title);setGlyph(b,expan);gear.before(b)
 }
 // The title row of a narrow bar has no room for a long name. One that would be cut stays away.
 const names=new ResizeObserver(list=>{for(const {target:n} of list)n.classList.toggle('cut',n.scrollWidth>n.clientWidth+1)});
 // Only geometry changes write to the DOM; audio frames keep the same buttons.
 function placeGears(hotspots,w,h){
  if(bar===previousBar&&w===previousW&&h===previousH&&previousSpots.length===hotspots.length&&hotspots.every((v,i)=>{
   const p=previousSpots[i];return p.name===v.name&&p.action===v.action&&p.x===v.x&&p.y===v.y&&p.w===v.w&&p.h===v.h
  }))return;
  previousBar=bar;previousW=w;previousH=h;previousSpots=hotspots;
  const modules=hotspots.filter(p=>p.action==='zoom'||p.action==='scene'||p.action==='aux');
  const kinds={'Spectrum':'spec','Sound field':'field','Waveform':'vis','Levels':'levels','Loudness':'loud','Visual':'art'};
  toneShape.hidden=tonePick.hidden=true;
  const unit=$('studioPanel').clientWidth/w,spare=bar?22:0;
  const visual=bar&&modules.find(p=>p.action==='scene'||p.name==='Visual');
  badge.hidden=!visual||visual.w*unit<76;
  if(!badge.hidden){
   badge.style.left=(100*visual.x/w)+'%';badge.style.top=(100*visual.y/h)+'%'
  }
  for(const b of gears.values())b.hidden=b.previousSibling.hidden=true;
  for(const p of modules){const kind=kinds[p.name]||p.name,b=gears.get(kind);if(!b)continue;
   const room=p.w*unit-spare;
   if(kind==='field')b.classList.toggle('wideField',room>=390);
   if(kind==='spec')b.dataset.space=room<164?'tiny':room<312?'compact':room<396?'mid':'wide';
   if(kind==='tone'){
    for(const el of [tonePick,toneShape]){
     el.style.left=((p.x+p.w)/w*100)+'%';el.style.top=(p.y/h*100)+'%';el.hidden=false
    }
    tonePick.style.width=Math.min(130,room-(room<175?64:room<326?116:184))+'px';
    syncTone()
   }
   for(const q of [b,b.previousSibling]){q.hidden=false;q.style.left=((p.x+p.w)/w*100)+'%';q.style.top=(p.y/h*100)+'%'}
  }
  audition.place()
 }

 function button(label,action,title){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.onclick=action;if(title)b.title=title;return b
 }
 function row(parent,title,el){
  const label=document.createElement('label'),cap=document.createElement('span');
  cap.textContent=title;label.append(cap,el);parent.appendChild(label)
 }
 function option(parent,title,values,read,choose){
  const sel=document.createElement('select');sel.setAttribute('aria-label',title);
  for(const [v,label] of values)sel.add(new Option(label,v));
  sel.onchange=()=>{const v=Number(sel.value);sel.blur();choose(v);sync()};
  pickers.push(()=>sel.value=String(read()));row(parent,title,sel);return sel
 }
 function select(parent,title,key,values){return option(parent,title,values,()=>state[key],v=>change(key,v))}
 function relevant(el,when){
  pickers.push(()=>{el.parentElement.hidden=!when()})
 }
 function page(name){
  const el=document.createElement('div');el.className='setupPage';
  const idx=pages.length;pages.push(el);tabs.push(button(name,()=>show(idx)));return el
 }
 function show(i){
  tab=i;
  pages.forEach((p,j)=>{p.hidden=j!==i;tabs[j].setAttribute('aria-pressed',i===j);tabs[j].hidden=!groups[openKind].includes(j)});
  panel.scrollTop=0;sync();position()
 }
 // Export the actual WebKit controls only on interactions. There is no
 // second analyzer or second web view in the child panel.
 let callbacks=[],generation=0,queued=false,lastModel='',origin=.5;
 const external=!!window.nativeInspector;
 function schedulePanel(){
  if(!external||queued||!openKind)return;
  queued=true;queueMicrotask(()=>{queued=false;if(openKind)publish()})
 }
 function publish(){
  const handlers=[],rows=[],notes=[];
  const choice=(text,action,active=false,colors=[],disabled=false)=>{
   const id=handlers.push(action)-1;
   return {id,text,active,colors,disabled}
  };
  const press=b=>choice(b.textContent.trim(),()=>b.click(),b.getAttribute('aria-pressed')==='true',[],b.disabled);
  const activeTabs=groups[openKind].map(i=>choice(tabs[i].textContent,()=>show(i),i===tab));
  const actions=alone?[]:[choice('Arrange meters',()=>{close();send({meters:true})})];
  for(const node of pages[tab].children){
   if(node.hidden)continue;
   if(node.id==='bounds'){
    rows.push({label:'Range · Hz',items:[],fields:['lowerHz','upperHz','tickHz'].map(k=>$(k).value)});
    continue
   }
   if(node.id==='rangeKeys'){
    rows.push({label:'Quick presets',items:[...node.children].map(press)});continue
   }
   if(node.matches('p,output,#rangeHelp,#nativeRate')){
    if(node.textContent)notes.push(node.textContent);continue
   }
   if(node.tagName==='BUTTON'){actions.push(press(node));continue}
   const sel=node.querySelector('select');
   if(!sel)continue;
   const label=node.firstElementChild.textContent;
   const items=[...sel.options].map((o,i)=>{
    const v=Number(o.value);
    const colors=label==='Global drop color'&&v>=0?dropLooks[v].colors.slice(0,3):[];
    return choice(o.textContent,()=>{
     sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}))
    },i===sel.selectedIndex,colors,sel.disabled||o.disabled)
   });
   if(sel===shapePick){
    // Cards need the whole width. The plain shapes come first, those of the other skins below them.
    const ids=[...sel.options].map(o=>o.value),plain=ids.filter(id=>!looks[id]).length;
    cards.get(part(),ids,schedulePanel).forEach((image,i)=>items[i].image=image);
    rows.push({label:'',items:items.slice(0,plain)},{label:'',items:items.slice(plain)});continue
   }
   rows.push({label,items})
  }
  if(tab===0||tab===1&&anchor?.id==='eRange'){
   const sel=$(tab===0?'refresh':'eRange');
   const items=[...sel.options].map((o,i)=>choice(o.textContent,()=>{
    sel.selectedIndex=i;sel.dispatchEvent(new Event('change',{bubbles:true}))
   },i===sel.selectedIndex,[],o.disabled));
   rows.push({label:tab===0?'Refresh rate':'Range selection',items})
  }
  if(!advanced.hidden)actions.push(press(advanced));
  if(!restore.hidden)actions.push(press(restore));
  const model={title:namesByKind[openKind],section:openKind+'-'+tab,origin,
   tabs:activeTabs,rows,notes,actions,error:$('rangeHelp').classList.contains('error')&&tab===1,
   style:[editionInk,state.light,tint]}; // a new skin or brightness repaints the native popover
  const signature=JSON.stringify(model);if(signature===lastModel)return;
  lastModel=signature;callbacks=handlers;model.generation=++generation;
  send({inspector:model})
 }
 // For a button that belongs to one page: it opens that page and closes it again.
 const opens=(kind,i)=>e=>toggle(e.currentTarget,kind,openKind===kind&&anchor===e.currentTarget?null:i);
 function choose(version,id,fields){
  if(!openKind||version!==generation)return;
  if(id===-1){close();return}
  if(id===-2&&tab===1&&Array.isArray(fields)&&fields.length===3){
   ['lowerHz','upperHz','tickHz'].forEach((k,i)=>$(k).value=fields[i]);
   $('bounds').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))
  }else callbacks[id]?.();
  sync()
 }
 function position(){
  if(external)return;
  if(panel.hidden||!anchor)return;
  const r=anchor.getBoundingClientRect();
  panel.style.left=Math.max(7,Math.min(innerWidth-panel.offsetWidth-7,r.left))+'px';
  panel.style.top=Math.max(6,Math.min(innerHeight-panel.offsetHeight-6,r.bottom+6))+'px'
 }
 function close(focus=false){
  if(external&&openKind){
   send({inspectorClose:true});callbacks=[];lastModel='';
   observer?.disconnect()
  }
  cards.stop();const prior=anchor;panel.hidden=true;openKind='';anchor=null;prior?.setAttribute?.('aria-expanded','false');if(focus)prior?.focus?.()}
 const observer=external?new MutationObserver(schedulePanel):null;
 function toggle(el,kind,i){
  if(kind===openKind&&el===anchor&&i==null){close();return}
  hide();close();openKind=kind;anchor=el;panel.hidden=false;anchor?.setAttribute?.('aria-expanded','true');
  panel.setAttribute('aria-label',namesByKind[kind]+' Settings');
  if(external){
   const r=el.getBoundingClientRect();
   origin=Math.min(1,Math.max(0,(r.left+(r.width||0)*.5)/innerWidth));
   for(const id of ['fftRead','nativeRate','eDrop'])observer.observe($(id),{childList:true,characterData:true,subtree:true})
  }
  show(i??groups[kind][0]);if(!external)panel.querySelector('.setupHead button:not([hidden])')?.focus()
 }
 const advanced=button('Expand',null),restore=button('Restore',()=>{restoreAnalysis();sync()});
 function precision(){
  if(state.precise){goLive();return}
  setFFT(state.previousAnalysis?.precise?state.previousAnalysis.fft:8192)
 }
 function quick(id){
  const b=button('',precision);b.id=id;return b
 }
 function install(){
  if(external)panel.style.setProperty('display','none','important');
  document.body.append(panel);
  const head=document.createElement('div');head.className='setupHead';
  const body=document.createElement('div');body.className='setupBody';
  const setup=page('Analysis'),freq=page('Range'),display=page('Display'),field=page('Stereo image'),shape=page('Trail'),wave=page('Waveform'),levels=page('Levels'),loud=page('Loudness'),art=page('Visual');
  const gram=page('Spectrogram'),vu=page('VU'),scope=page('Scope'),dynamics=page('PSR / PLR');
  const tone=page('Tonal Balance'),listen=page('Listen'),eq=page('EQ'),bands=page('Low · Mid · High'),forms=page('Shape');
  relevant(option(forms,'Strong notes',[[3,'By color'],[2,'All'],[1,'Loudest only'],[0,'Off']],strongMode,v=>change('strong',{...state.strong,[lookID()]:v})),()=>openKind==='spec');
  row(forms,'Shape',shapePick);pickers.push(syncShapes);
  audition.setup(tone,listen,eq,option,button,relevant);
  const definition=document.createElement('p');
  definition.textContent='PSR compares true peak with loudness over 3 seconds. PLR covers the full measurement.';
  dynamics.append(definition);
  const split=document.createElement('p');
  split.textContent='Low is below 250 Hz, Mid is 250 Hz–4 kHz and High is above 4 kHz. Each shows the RMS level of the last 64 ms.';
  bands.append(split);
  const done=button('×',()=>close(true),'Close settings');done.setAttribute('aria-label','Close settings');
  head.append(...tabs,done);panel.append(head,body);
  body.append(...pages);
  const footer=document.createElement('div');footer.className='setupFoot';footer.append(advanced,restore);panel.append(footer);
  advanced.onclick=()=>{const key=meterByKind[openKind];close();if(key==='art')expand();else openMeter(key)};
  row(setup,'FFT size',$('fftSize'));row(setup,'Sample rate',$('analysisRate'));
  row(setup,'Window function',$('fftWindow'));row(setup,'Response',$('responseFull'));
  select(setup,'Time mode','mode',[[0,'Current'],[1,'Average'],[2,'Maximum']]);
  relevant(select(setup,'Average time','avgMS',[50,100,200,400].map(v=>[v,v+' ms'])),()=>state.mode===1);
  relevant(select(setup,'Peak hold time','peakMS',[250,500,1000,2000].map(v=>[v,v+' ms'])),()=>state.mode===2||state.hold);
  setup.append($('fftRead'),$('nativeRate'));
  if(window.nativeInspector)setup.append(button('Tonal Balance',()=>{close(true);send({addTone:true})}));
  freq.append($('rangeKeys'),$('bounds'));row(freq,'Frequency scale',$('axisScale'));row(freq,'Display floor',$('floorDB'));
  freq.append($('undoRange'),$('rangeHelp'));
  row(display,'Channels',$('specChannel'));row(display,'Grouping',$('groupSize'));
  select(display,'Color mapping','colorScale',[[1,'By intensity'],[2,'By frequency band'],[0,'Skin colors']]);
  relevant(select(display,'Intensity range','hotDB',[-12,-18,-30,-42].map(v=>[v,(v-60)+' ~ '+v+' dBFS'])),()=>state.colorScale===1);

  const modes=[[8,'Polar Peak'],[0,'Polar Level'],[4,'Polar Rays'],[1,'Polar Sample'],[2,'Lissajous'],[5,'XY Line'],[6,'Skin Level'],[7,'Polar FFT']];
  const quickField=document.createElement('select');quickField.id='fieldView';quickField.setAttribute('aria-label','Imager mode');
  quickField.title='Polar Peak · Center and side contours / Polar Level · Sample direction and trails / Polar Rays · Lines by direction / Polar FFT · Energy by frequency';
  for(const [v,s] of modes)quickField.add(new Option(s,v));
  $('scopeBtns').before(quickField);
  const stereo=document.createElement('output');stereo.id='stereoRead';
  stereo.title='L/R RMS difference in the selected band · Louder side and difference (dB) · C means center';
  $('detector').after(stereo);
  option(field,'Mode',modes,fieldView,setFieldView);
  relevant(option(field,'Range',[[0,'360°'],[1,'Half circle']],()=>+state.half,v=>change('half',!!v)),cells.round);
  option(field,'View',[[0,'2D'],[1,'3D']],()=>+state.depth,v=>change('depth',!!v));
  select(field,'Band','band',[[0,'Full'],[1,'Sub · <60 Hz'],[2,'Low · 60–250 Hz'],[3,'Mid · 250 Hz–4 kHz'],[4,'High · >4 kHz']]);
  relevant(select(field,'Detection','detector',[[0,'Peak'],[1,'RMS'],[2,'Envelope']]),()=>state.scope===0&&fieldView()!==8);
  relevant(select(field,'Display scale','display',[[2,'Square root · Lift quiet sounds'],[1,'Linear'],[0,'Log · 36 dB']]),()=>state.scope===0);
  option(field,'Size',[[1,'Auto'],[0,'Fixed at 0 dBFS']],()=>+state.relative,v=>change('relative',!!v));
  const note=document.createElement('p');note.textContent='Polar Peak fills the short-window stereo peaks and outlines recent directions. The center represents mono; the diagonals represent L and R. In Polar Level RMS mode, the filled area shows the average level and the lines show peaks by direction. Signals beyond the diagonals may cancel when summed to mono. Auto size fills the circle from −18 LUFS and draws quieter sound proportionally smaller.';field.append(note);
  const tailNote=document.createElement('p');tailNote.textContent='Traces linger after each sound. Try a short transient or a moving stereo source.';shape.append(tailNote);
  relevant(select(shape,'Trail','trail',[[0,'Off'],[9,'150 ms'],[24,'400 ms']]),()=>fieldView()!==8);
  relevant(select(shape,'Trail','peakTrail',[[0,'Off'],[.4,'400 ms'],[1.5,'1.5 s'],[4,'4 s'],[6,'6 s'],[20,'20 s']]),()=>fieldView()===8);
  select(shape,'Display threshold','gate',[-160,-80,-65,-55,-45].map(v=>[v,v===-160?'Off':v+' dBFS RMS']));

  $('specEdit').before(quick('fastToggle'));
  const read=document.createElement('output');read.id='analysisSummary';
  $('peakFreq').before(read);
  $('eFFT').before(quick('studioFast'));
  option(display,'Peak hold',[[0,'Off'],[1,'On']],()=>+state.hold,v=>change('hold',!!v));
  relevant(select(wave,'Display','visual',[[0,'Waterfall'],[1,'Waveform'],[2,'Spectrogram']]),()=>!editions.custom());
  select(wave,'Time span','span',[2,4,6,12].map(v=>[v,v+' s']));
  select(levels,'Levels','level',[[0,'Peak + RMS'],[1,'RMS'],[2,'Peak']]);
  select(levels,'RMS window','rmsTime',[100,300,600].map(v=>[v,v+' ms']));
  select(loud,'Primary readout','primary',numbers.map((n,i)=>[i,n]));
  option(loud,'Target line',[[0,'Off'],[1,'On']],()=>+state.showTarget,v=>setGoal(v?state.target:1));
  relevant(option(loud,'LUFS',goalOptions.map(v=>[v,num(v,0)]),()=>state.target,setGoal),()=>state.showTarget);
  const hint=document.createElement('p');hint.textContent='The target is a visual reference. It does not change readings or playback.';loud.append(hint);

  select(art,'Drop sensitivity','sensitivity',[[0,'Major drops only'],[1,'Basic'],[2,'Sensitive · Include accents']]);
  select(art,'Drop effect','fx',[[2,'Show · Intense'],[1,'Soft · Gentle'],[0,'Off']]);

  art.append($('eDrop'));
  option(gram,'Display',[[0,'Spectrogram'],[1,'Waterfall']],()=>+state.waterfall,v=>change('waterfall',!!v));
  select(gram,'Time span','span',[2,4,6,12].map(v=>[v,v+' s']));
  select(vu,'0 VU','vuRef',[-20,-18,-14,-12,-10,-8].map(v=>[v,v+' dBFS']));
  select(scope,'Time span','scopeMS',[1,2,5,10,15,20].map(v=>[v,v+' ms']));
  for(const kind of ['history','gram','scope','vu','corr','dynamics','tone','bands']){
   const b=gear(kind,'studioGear-'+kind);b.hidden=true;$('studio').append(b);gears.set(kind,b);wide(kind,b)
  }
  for(const [kind,key] of Object.entries(meterByKind)){
   const ordinary=gear(kind,'gear-'+kind);$(key).querySelector('.line').append(ordinary);wide(kind,ordinary);
   const name=$(key).querySelector('.line .name');if(name)names.observe(name);
   audition.add(kind,ordinary,false,button,toggle);
   const b=gear(kind,'studioGear-'+kind);$('studio').append(b);gears.set(kind,b);wide(kind,b);audition.add(kind,b,true,button,toggle)
  }

  $('scaleBtn').onclick=opens('spec',2);
  $('detector').onclick=opens('field',3);
  $('eMode').title=quickField.title;
  $('sCanvas').addEventListener('contextmenu',e=>{e.preventDefault();toggle({getBoundingClientRect:()=>({left:e.clientX,bottom:e.clientY})},'spec')});
  $('fieldCanvas').addEventListener('contextmenu',e=>{e.preventDefault();toggle({getBoundingClientRect:()=>({left:e.clientX,bottom:e.clientY})},'field')});
  panel.addEventListener('focusin',()=>send({editing:true}));
  panel.addEventListener('focusout',()=>send({editing:false}));
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!anchor?.contains?.(e.target))close()});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close(true)}});
  if(!external)window.addEventListener('resize',close);
  else {
   // Inline selectors and gears use the same shelf and change handlers.
   const quick={fieldView:['field',3],eMode:['field',3],eRange:['spec',1],
     eFFT:['spec',0],quickRate:['spec',0],quickFFT:['spec',0],
     quickWindow:['spec',0],response:['spec',0],refresh:['spec',0]};
   for(const [id,[kind,section]] of Object.entries(quick)){
    const sel=$(id),go=opens(kind,section),open=e=>{e.preventDefault();go(e)};
    sel.addEventListener('mousedown',e=>{if(e.button===0)open(e)});
    sel.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')open(e)})
   }
  }
  $('analysisBar').append(button('Analysis settings',opens('spec',0)));
  $('rangeKeys').children[2].title='200 Hz – 5 kHz';$('rangeKeys').children[3].title='2 – 20 kHz'
 }
 function sync(){
  if(!tonePick.hidden)syncTone();
  audition.sync();
  for(const id of ['studioFast','fastToggle']){
   const b=$(id);if(!b)continue;
   b.textContent=state.precise?(state.fft/1024)+'K · Precise':'Precise';
   b.title=state.precise?'Switch to live · Short FFT':'Switch to precise analysis';
   b.setAttribute('aria-pressed',state.precise)
  }
  if(panel.hidden)return;
  advanced.hidden=bar||alone||!meterByKind[openKind];advanced.textContent=document.body.dataset.detail?'Collapse':'Expand';
  restore.hidden=openKind!=='spec'||!hasPrevious();if(!restore.hidden)restore.textContent='Restore · '+previousLabel();
  for(const refresh of pickers)refresh();schedulePanel()
 }
 return {install,sync,toggle,close,placeGears,choose,get kind(){return openKind},get visible(){return !panel.hidden}}
})();

'use strict';
// Controls live outside both canvases. No DOM work on the audio path.
const arranger=(()=>{
 const names={art:'Visual',freq:'Spectrum',space:'Imager',flow:'Waveform',loud:'Loudness',vol:'Levels',
  gram:'Spectrogram',history:'LUFS History',vu:'VU',scope:'Oscilloscope',corr:'Correlation',dynamics:'Dynamics',tone:'Tonal Balance',bands:'Low · Mid · High'};
 const ids={'Spectrum':'freq','Sound field':'space','Waveform':'flow','Levels':'vol','Loudness':'loud','Visual':'art'};
 const layer=document.createElement('div');
 layer.id='arrange';layer.hidden=true;document.body.append(layer);
 let active=false,selected='',order=[],known=null,geometryData=[],width=1,height=1,queue=0,signature='',drag=null,prior=null;
 const panels=new Map();
 function el(tag,cls,txt){
  const b=document.createElement(tag);b.className=cls;b.textContent=txt;return b
 }
 function btn(cls,txt,title,act){
  const b=el('button',cls,txt);b.title=title;b.setAttribute('aria-label',title);
  b.onclick=e=>{e.stopPropagation();act()};return b
 }
 function boxes(){
  let result=[];
  if(editions.visible()){
   const r=$('studioPanel').getBoundingClientRect(),kx=r.width/width,ky=r.height/height;
   for(const p of geometryData){
    if(p.action!=='zoom'&&p.action!=='scene'&&p.action!=='aux')continue;
    const id=ids[p.name]||p.name;
    if(names[id])result.push({id,x:r.x+p.x*kx,y:r.y+p.y*ky,w:p.w*kx,h:p.h*ky})
   }
  }else{
   for(const id of Object.values(ids)){
    const {x,y,width:w,height:h}=$(id).getBoundingClientRect();
    if(w&&h)result.push({id,x,y,w,h})
   }
  }
  return result.sort((a,b)=>Math.abs(a.y-b.y)<4?a.x-b.x:a.y-b.y)
 }
 const current=()=>order.length?order.slice():editions.standard.slice();
 const glide=()=>prior=new Map(boxes().map(p=>[p.id,p]));
 function geometry(spots,w,h){
  const before=geometryData;geometryData=spots;
  const resized=width!==w||height!==h;width=w;height=h;
  if((active||cached)&&(resized||spots.length!==before.length||spots.some((s,i)=>s.name!==before[i].name||s.x!==before[i].x||s.y!==before[i].y||s.w!==before[i].w||s.h!==before[i].h))){invalidate();if(active)draw()}
 }
 function schedule(){if(active&&!queue)queue=setTimeout(()=>{queue=0;if(active)draw()})}
 function configure(value){
  invalidate();order=value?value.split(','):[];
  const list=current(),fresh=known&&list.find(id=>!known.includes(id));known=list;
  if(fresh)editions.reveal(fresh); // turn to the page a new meter landed on
  if(active)glide();
  schedule()
 }
 function commit(list,focus){
  glide();selected='';order=known=list;editions.reveal(focus);send({arrange:list.join(',')})
 }
 function remove(id){const list=current();if(list.length>1)commit(list.filter(k=>k!==id),list.find(k=>k!==id&&panels.has(k)))}
 function swap(from,to){
  if(from===to)return;
  if(editions.trade(from,to)){glide();selected='';editions.reflow();save();return}
  const list=current(),i=list.indexOf(from),j=list.indexOf(to);
  [list[i],list[j]]=[to,from];commit(list,from)
 }
 function mark(){
  for(const [id,b] of panels){
   b.classList.toggle('marked',id===selected);
   b.firstChild.title=selected?'Choose a panel to swap':'Click two panels or drag to swap';
   b.firstChild.setAttribute('aria-pressed',String(selected===id))
  }
 }
 function choose(id){if(selected&&selected!==id)swap(selected,id);else selected=selected?'':id;mark()}
 function start(e,id,b){
  if(e.button!==0||drag)return;
  drag={x:e.clientX,y:e.clientY,id,b,ptr:e.pointerId,moved:false};
  if(e.isTrusted)b.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(!drag||drag.ptr!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  drag.moved=true;drag.b.style.transform='translate('+dx+'px,'+dy+'px)';
  drag.b.parentNode.classList.add('moving');drag.target='';
  for(const [id,b] of panels){
   const r=b.getBoundingClientRect(),hit=id!==drag.id&&e.clientX>=r.left&&e.clientX<r.right&&e.clientY>=r.top&&e.clientY<r.bottom;
   b.classList.toggle('over',hit);if(hit)drag.target=id
  }
 }
 function release(e){
  if(!drag||e&&drag.ptr!==e.pointerId)return;
  const d=drag;drag=null;d.b.style.transform='';
  for(const b of panels.values())b.classList.remove('over','moving');
  if(e&&e.type==='pointerup'){
   if(!d.moved)choose(d.id);
   else if(d.target)swap(d.id,d.target)
  }
 }
 function draw(){
  const geo=boxes(),key=JSON.stringify(geo)+order.join(',');
  if(signature===key)return;
  signature=key;release();panels.clear();layer.replaceChildren();
  const count=current().length;
  for(const p of geo){
   const id=p.id,b=el('div','editCell','');
   panels.set(id,b);b.dataset.slot=id;
   Object.assign(b.style,{left:p.x+2+'px',top:p.y+2+'px',width:p.w-4+'px',height:p.h-4+'px'});
   const grip=el('button','moveSlot',names[id]);grip.onpointerdown=e=>start(e,id,grip);
   b.onpointerdown=e=>{if(e.target===b)start(e,id,grip)}; // the whole meter can be dragged, not only its name
   grip.onpointermove=move;grip.onpointerup=grip.onpointercancel=release;
   grip.onclick=e=>{if(e.detail===0)choose(id)};
   const minus=btn('removeSlot','×',count>1?'Remove meter · '+names[id]:'Keep one meter',()=>remove(id));
   minus.disabled=count===1;
   b.append(grip,minus);layer.appendChild(b);
   const from=prior?.get(id);
   if(from&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const dx=from.x+from.w/2-p.x-p.w/2,dy=from.y+from.h/2-p.y-p.h/2;
    if(Math.abs(dx)+Math.abs(dy)>4)grip.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:195,easing:'ease-out'})
   }
  }
  mark();prior=null
 }
 function begin(){
  if(active)return;
  if(document.body.dataset.detail)openMeter('');
  if(solo)expand();
  hide();controls.close();active=true;signature='';layer.hidden=false;
  document.body.classList.add('editingBoard');send({editMode:true});draw();schedule()
 }
 function done(){
  if(!active)return;
  release();active=false;selected='';prior=null;layer.hidden=true;layer.replaceChildren();panels.clear();
  document.body.classList.remove('editingBoard');send({editMode:false})
 }
 function escape(){if(gesture){finish();return true}if(!active)return false;if(selected){selected='';mark()}else done();return true}
 window.addEventListener('resize',schedule);
 // Direct gestures share one set of listeners. No geometry reads on audio frames.
 const ghost=el('span','dragMeter',''),outline=el('div','dropMeter','');
 ghost.hidden=outline.hidden=true;document.body.append(ghost,outline);
 let gesture=null,cached=null,pending=0,block=false;
 const invalidate=()=>cached=null;
 const available=()=>!solo&&!document.body.dataset.detail&&!previewing&&!alone;
 function grid(){
  if(cached)return cached;
  const slots=boxes(),edges=[];
  for(const p of slots)for(const q of slots){
   if(p===q)continue;
   const gap=q.x-p.x-p.w,vGap=q.y-p.y-p.h;
   const l=Math.max(p.x,q.x),r=Math.min(p.x+p.w,q.x+q.w);
   const t=Math.max(p.y,q.y),b=Math.min(p.y+p.h,q.y+q.h);
   if(gap>=-2&&gap<26&&b-t>22)edges.push({p,q,x:q.x-gap/2,y:t,len:b-t,row:false});
   if(vGap>=-2&&vGap<26&&r-l>22)edges.push({p,q,y:q.y-vGap/2,x:l,len:r-l,row:true})
  }
  return cached={slots,edges}
 }
 function locate(e){
  if(!available()||e.target.closest('.listenTools,.moduleGear,#meterSetup,#settings,input,select,button:not(.name)'))return;
  const {slots,edges}=grid(),x=e.clientX,y=e.clientY;
  const edge=edges.find(f=>f.row?Math.abs(f.y-y)<5&&x>=f.x&&x<f.x+f.len:Math.abs(f.x-x)<5&&y>=f.y&&y<f.y+f.len);
  if(edge||active)return edge;
  const p=slots.find(f=>x>=f.x&&x<f.x+f.w&&y>=f.y&&y<f.y+Math.min(f.h*.3,bar?23:29));
  if(p)return {p}
 }
 function cursor(t){
  const id=t?.q?t.row?'row-resize':'col-resize':t?'grab':'';
  if(document.body.dataset.grip!==id)document.body.dataset.grip=id
 }
 function startDirect(e){
  if(e.button!==0||gesture)return;
  invalidate();const t=locate(e);if(!t)return;
  gesture={...t,x0:e.clientX,y0:e.clientY,ptr:e.pointerId,slots:grid().slots,moved:false,old:state.panelSizes};
  if(t.q){e.preventDefault();e.stopImmediatePropagation()}
 }
 function resize(d){
  if(!d.parts){
   Object.assign(d,editions.split(d.p.id,d.q.id));if(!d.parts)return;
   // Start from the sizes on the screen, so a skin's own face does not jump.
   const [at,size]=d.row?['y','h']:['x','w'];
   d.spare=d.parts.map(k=>{
    const own=d.slots.filter(t=>k.ids.includes(t.id));
    return Math.max(0,Math.max(...own.map(t=>t[at]+t[size]))-Math.min(...own.map(t=>t[at]))+1-k.floor)
   })
  }
  const vals=d.spare.slice(),total=vals.reduce((a,b)=>a+b,0),i=d.at;
  if(total<1)return;
  const delta=Math.max(-vals[i],Math.min(vals[i+1],d.delta));
  vals[i]+=delta;vals[i+1]-=delta;state.panelSizes=d.old;
  editions.size(Object.fromEntries(d.parts.map((k,j)=>[k.name,+(vals[j]/total).toFixed(6)])));
  editions.reflow()
 }
 function motion(e){
  const d=gesture;
  if(!d){cursor(locate(e));return}
  if(d.ptr!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  if(!d.moved&&Math.hypot(x-d.x0,y-d.y0)<4)return;
  if(!d.moved){
   d.moved=true;document.body.classList.add('gripping');
   if(!d.q){ghost.textContent=names[d.p.id];ghost.hidden=false}
  }
  e.preventDefault();e.stopImmediatePropagation();
  if(d.q){
   d.delta=d.row?y-d.y0:x-d.x0;
   if(!pending)pending=requestAnimationFrame(()=>{pending=0;if(gesture===d)resize(d)});
  }else{
   ghost.style.transform='translate('+x+'px,'+y+'px)';
   const hit=d.slots.find(t=>x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h&&t!==d.p);
   d.target=hit?.id;outline.hidden=!hit;
   if(hit)Object.assign(outline.style,{left:hit.x+'px',top:hit.y+'px',width:hit.w+'px',height:hit.h+'px'})
  }
 }
 function finish(e){
  const d=gesture;if(!d||(e&&d.ptr!==e.pointerId))return;
  gesture=null;cursor(null);document.body.classList.remove('gripping');
  ghost.hidden=outline.hidden=true;
  if(pending){cancelAnimationFrame(pending);pending=0}
  if(!d.moved&&!d.q)return;
  block=true;setTimeout(()=>block=false,0);
  if(e){e.preventDefault();e.stopImmediatePropagation()}
  if(!e||e.type!=='pointerup'){
   if(d.q){state.panelSizes=d.old;editions.reflow()}
  }else if(d.moved){
   if(!d.q){if(d.target)swap(d.p.id,d.target)}
   else {resize(d);if(d.old!==state.panelSizes)save()}
  }
 }
 function resetSizes(){editions.restore();editions.reflow();save()}
 document.addEventListener('pointerdown',startDirect,true);
 window.addEventListener('pointermove',motion,true);
 for(const event of ['pointerup','pointercancel'])window.addEventListener(event,finish,true);
 window.addEventListener('blur',()=>finish());
 document.addEventListener('click',e=>{if(block){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('dblclick',e=>{
  if(locate(e)?.q){e.preventDefault();e.stopImmediatePropagation();resetSizes()}
 },true);
 window.addEventListener('resize',invalidate);
 return {configure,geometry,resetSizes,begin,toggle:()=>active?done():begin(),done,escape}
})();

// What the site needs of the page, besides the calls that the app makes itself (startBoard, configure, ingest).
window.app={skinTones,lookID};
hands(false); // the buttons on the meters stay away
parent.ready?.(window);
