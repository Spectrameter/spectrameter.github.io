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
  relevant(select(shape,'Trail','peakTrail',[[0,'Off'],[.4,'400 ms'],[1.5,'1.5 s'],[4,'4 s'],[6,'6 s']]),()=>fieldView()===8);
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
