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
 plain.line.space=imager((p,g,body,edge)=>{rim(p,g,edge);const c=p.c;c.lineWidth=g.r>70?2:1.5;c.strokeStyle=p.a;c.stroke(p.outline(g,body))},pen(1,[],3),{peaks:rim,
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
