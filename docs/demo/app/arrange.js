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
 const available=()=>!solo&&!document.body.dataset.detail&&!previewing&&!document.documentElement.classList.contains('alone');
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
