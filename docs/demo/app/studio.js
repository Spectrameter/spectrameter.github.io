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
  e.preventDefault();if(document.documentElement.classList.contains('alone'))return;const h=hit(e).s;if(h?.action==='aux')menu(e,h.name);else if(h&&menuIDs[h.name])menu(e,menuIDs[h.name])
 });
 panel.onpointermove=e=>{
  const {x,y,s}=hit(e),last=hover;
  const id=s?.name==='Spectrum'?'freq':s?.name==='tone'&&s.name;hover=id?{x,y,id}:null;
  panel.style.cursor=hover?'crosshair':s?'pointer':'default';
  panel.title='';
  if(hover||last)probe()
 };
 panel.onpointerleave=()=>{if(hover){hover=null;probe()}};
 panel.ondblclick=e=>{if(!bar&&hit(e).s?.name==='Spectrum'&&!audition.armed)openMeter('freq')};
 panel.onclick=e=>{
  const s=hit(e).s;if(!s)return;
  if(previewing){stopPreview();return}
  const k=s.action;

  if(k==='scene'&&!bar)expand()
  if(k==='zoom'&&s.name!=='Spectrum'&&!bar){hover=null;openMeter(graphIDs[s.name])}
  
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

