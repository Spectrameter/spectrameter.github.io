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
    const X=px(x),Y=y*m.d+m.f-y0,l=(X-at(q.from))*1.3+6*m.a,r=(at(q.to)-X)*1.3+6*m.a;h.fillStyle=shine;
    h.setTransform(l,0,0,deep,X,Y);lay(-1,-1,1,2,q.u);h.setTransform(r,0,0,deep,X,Y);lay(0,-1,1,2,q.u);open(Y-deep,2*deep)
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
  z.paint=state.colorScale===1||state.colorScale&&!other?spectrumColors(c,b):null;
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
  p.cut=p.row=null;L.freq.live(p,z);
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
  const body=radii(live),edge=past&&v!==4?null:v===8?state.peakTrail?radii(q.trace):null:v===4?radii(q.peaks||data):radii(state.trail&&q.trace||q.peaks);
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
