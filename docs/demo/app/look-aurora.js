'use strict';
// Aurora. Every meter is a curtain of light: upright rays that hang from the measured edge in folds, folded once in a mirror.
looks[20]=(()=>{
 const {PI,sin,cos,min,max,round,floor,ceil,abs,acos}=Math,face='"Avenir Next Condensed","Avenir Next",sans-serif';
 const mix=(p,col,u)=>mixRGB(col,p.bg,u);
 // The drapery: ray i lies in a fold, `t` of the way from its near to its far side, `k` is how deep the fold hangs.
 const FOLDS=[9,5,12,7,4,10,6,13,5,8],DEEP=[1,.7,.92,.6,.8,1,.66,.86,.74,.95],SUM=FOLDS.reduce((s,v)=>s+v),pleat=[];
 for(let f=0;f<FOLDS.length;f++)for(let j=0;j<FOLDS[f];j++){
  const t=(j+.5)/FOLDS[f];pleat.push({t,k:DEEP[f]*(.34+.66*(1-t)**1.5)*(.84+.16*noiseV(f*31+j)),even:.82+.18*(1-t)**1.5,shade:.06+.6*t*(.75+.25*noiseV(j*7+f))})
 }
 const ray=i=>pleat[(i%SUM+SUM)%SUM];
 // Light leaves the edge in flat steps: green, teal, blue, violet.
 const STEP=[.22,.46,.72,1],THIN=[1,.8,.6,.4],glow=(p,s)=>[p.a,p.tones[2],p.tones[1],p.tones[0]][s];
 const veil=(p,s)=>p.light?[.1,.26,.42,.5][s]:[.02,.22,.34,.42][s];
 // Rays side by side as a paint, w wide each. A step has the hue of its distance from the edge.
 const rays=(p,s,x,y,W,w)=>p.tile(['rays',s,w].join(),x,y,W,8,(g,W,h)=>{
  for(let i=0;i*w<W;i++){const u=veil(p,s),q=ray(i).shade;fill(g,(i+.5-THIN[s]/2)*w,0,w*THIN[s]+(s?0:.3),h,mix(p,glow(p,s),u+(1-u)*q*.62))}
 });
 // Two triangles that meet at the measured point. `side` lays them on their side, for a scale that runs upwards.
 const mark=(p,x,y,s,col,side=false,gap=0)=>{
  const c=p.c,k=s*.62;c.beginPath();
  for(const e of [-1,1]){
   if(side){c.moveTo(x+e*gap,y);c.lineTo(x+e*(gap+s),y-k);c.lineTo(x+e*(gap+s),y+k)}
   else{c.moveTo(x,y+e*gap);c.lineTo(x-k,y+e*(gap+s));c.lineTo(x+k,y+e*(gap+s))}
   c.closePath()
  }
  c.fillStyle=col;c.fill()
 };
 const dash=(p,list,h,col,w=1,al=1)=>{const c=p.c;c.globalAlpha=al;c.beginPath();for(const [x,y] of list){c.moveTo(x,y);c.lineTo(x,y+h)}c.lineCap='butt';c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1;c.lineCap='round'};
 // A star of six thin rays, the upright ones longest.
 const star=(c,x,y,r)=>{for(let i=0;i<12;i++){const a=PI*i/6,d=i%2?r*.2:i%6?r*.72:r*1.3;c[i?'lineTo':'moveTo'](x+d*sin(a),y-d*cos(a))}c.closePath()};
 // The curtain under a line in box b. The line itself is the edge, so nothing of it is hidden or rounded.
 function curtain(p,pts,b,end,w,reach=1){
  const c=p.c,n=max(1,round(b.w/w)),low=new Float32Array(n),step=b.w/n,N=pts.length;
  low.fill(b.y);
  // A column takes the lowest point it holds and the slopes at both its sides.
  for(let k=0,i=0;k<n;k++){
   const X=b.x+(k+1)*step;let y=i?pts[i-1][1]:b.y;
   for(;i<N;i++){const v=pts[i];if(v[1]>y)y=v[1];if(v[0]>=X)break}
   low[k]=y
  }
  const foot=(k,s)=>low[k]+(end-low[k])*min(1,ray(k).k*s),q=[],m=max(1,round(1.7*N/b.w));
  for(let i=0;i<N;i+=m){let v=pts[i];for(let j=i+1;j<i+m&&j<N;j++)if(pts[j][1]>v[1])v=pts[j];q.push(v)}
  // The hanging is one paint: near the floor its rays turn from teal to blue to violet, and get thin.
  c.beginPath();
  c.moveTo(b.x,low[0]);for(let k=0;k<n;k++)c.lineTo(b.x+(k+.5)*step,low[k]);c.lineTo(b.x+b.w,low[n-1]);
  for(let k=n-1;k>=0;k--){const y=foot(k,1.15);c.lineTo(b.x+(k+1)*step,y);c.lineTo(b.x+k*step,y)}
  c.closePath();
  c.fillStyle=p.sheet(['hang',step].join(),b.x,b.y,b.w,end-b.y,(g,W,h)=>{
   for(let k=0;k<n;k++){
    const v=ray(k);let y=0;
    [.52+.3*v.k,.74+.2*v.k,1].forEach((to,j)=>{const s=j+1,u=veil(p,s),w=step*THIN[s];fill(g,(k+.5)*step-w/2,h*y,w,h*(to-y)+.4,mix(p,glow(p,s),u+(1-u)*v.shade*.62));y=to})
   }
  },'no-repeat');c.fill();
  c.beginPath();c.moveTo(b.x,q[0][1]);for(const v of q)c.lineTo(v[0],v[1]);c.lineTo(b.x+b.w,q.at(-1)[1]);
  for(let k=n-1;k>=0;k--){const y=foot(k,.27);c.lineTo(b.x+(k+1)*step,y);c.lineTo(b.x+k*step,y)}
  c.closePath();
  // The edge has the colour of its height, so a quiet end stays quiet.
  c.fillStyle=p.sheet(['edge',step].join(),b.x,b.y,b.w,end-b.y,(g,W,h)=>{
   for(let k=0;k<n;k++)for(let j=0;j<9;j++){const u=veil(p,0),t=1-(j+.5)/9;fill(g,k*step,h*j/9,step+.3,h/9+.4,mix(p,p.tone(.12+.95*t),u+(1-u)*ray(k).shade*.62+max(0,.34-t)*1.3))}
  },'no-repeat');c.fill()
 }
 // A strip of triangles, up and down in turn. Half of them face away from the light.
 const strip=(p,w,h,up,ink)=>{
  const c=p.c,len=up?h:w,t=up?w:h,n=max(4,round(len/max(5,t*.62))),a=len/n,at=(s,d)=>up?[d,len-s]:[s,d];
  for(let i=0;i<n;i++){
   const flip=i%2,u=(i+.5)/n,col=ink?mix(p,ink,flip?.86:.78):flip?mix(p,p.tone(u),.42):p.tone(u);
   const x0=max(0,(i-.5)*a+.7),x1=min(len,(i+1.5)*a-.7),m=(i+.5)*a,base=flip?0:t,tip=flip?t:0;
   c.beginPath();c.moveTo(...at(x0,base));c.lineTo(...at(x1,base));c.lineTo(...at(min(len,m),tip));c.closePath();c.fillStyle=col;c.fill()
  }
 };
 // Folded lines that cross: two rows of rhombs that share a third one in the middle. `lit` fills them.
 const lattice=(p,w,h,z,lit)=>{
  const n=2*max(4,round(w/(h*.62)/2)),a=w/n,c=p.c,m=1,rhomb=(x,y,k,q)=>{c.beginPath();c.moveTo(x-a*k,y);c.lineTo(x,y-q);c.lineTo(x+a*k,y);c.lineTo(x,y+q);c.closePath()};
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,col=lit?(u>z.zero?p.hot:p.tone(.06+u*.8)):p.sub,x=(i+.5)*a;
   if(lit){rhomb(x,h/2,.5,h/4);c.fillStyle=col;c.fill();for(const e of [-1,1]){rhomb(x,h/2+e*h/4,.24,h/8);c.fillStyle=mix(p,col,.45);c.fill()}}
  }
  // A line of the lattice rises over half its height in half a cell.
  for(const e of [0,1])for(let i=0;i<n;i++){
   const u=(i+.5)/n,x=i*a,y=k=>m+(h-2*m)*k;
   p.stroke(e?[[x,y(1)],[x+a/2,y(.5)],[x+a,y(0)]]:[[x,y(0)],[x+a/2,y(.5)],[x+a,y(1)]],lit?(u>z.zero?p.hot:p.tone(.06+u*.8)):p.sub,lit?1.2:.8,lit?.9:.45);
   p.stroke(e?[[x,y(.5)],[x+a/2,y(1)],[x+a,y(.5)]]:[[x,y(.5)],[x+a/2,y(0)],[x+a,y(.5)]],lit?(u>z.zero?p.hot:p.tone(.06+u*.8)):p.sub,lit?1.2:.8,lit?.9:.45)
  }
 };
 const long=q=>abs(q.x1-q.x0+q.y1-q.y0),track=q=>u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
 return {
  type:{title:[face,500,1.1,2.6],note:[face,500,1.06,.5],figure:[face,400,1,.5],read:[face,500,1.06,.4]},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.5);
    dash(p,xs.map(q=>[min(b.x+b.w-.5,q.x),end]),5,p.sub,1,.8)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(pts){
     curtain(p,pts,b,end,4);
     p.stroke(pts,z.paint||p.ink,m?1.2:1.5)
    }
    if(z.hold){c.lineCap='butt';c.setLineDash([1,3.2]);for(const q of z.hold)p.stroke(q,p.b,2.6,.85);c.setLineDash([]);c.lineCap='round'}
    if(z.other){p.stroke(z.other,p.bg,3.6,.7);p.stroke(z.other,p.hot,1.5)}
   },
   sign(p,{at:[x,y]}){const s=p.mini?4.6:6.4,q=k=>[[x,y-s*k*1.45],[x+s*k,y],[x,y+s*k*1.45],[x-s*k,y],[x,y-s*k*1.45]];polygon(p.c,q(1.3),p.bg);p.stroke(q(1),p.ink,1.4);p.stroke(q(.42),p.hot,1.3)}
  },
  space:{ring:true,rim:.1,mark:.84,
   // Half a circle is a night over a still lake: the curtain hangs with its hem on the arc, every ray upright, and lies mirrored under the horizon.
   half:{rim:.13,
    still(p,g){
     const {cx,cy,r}=g,c=p.c,small=p.mini||r<70,w=small?2.4:3,E=min(r*1.3,cx-g.x-3,g.x+g.w-(g.side?42:3)-cx),D=p.mini?3:min(9,r*.07);
     c.save();c.beginPath();c.arc(cx,cy,r,PI,PI*2);c.clip();
     // Chords over 120 degrees: each touches the half scale, and at L, MONO and R they frame a tinted point of the star.
     const kite=(i,s,u,v,col,al)=>polygon(c,[g.at(i,1),g.at(i+s,u),g.at(i,v),g.at(i-s,u)],rgba(col,al));
     if(!small)for(let i=15;i<180;i+=15)if(i%45)kite(i,7.5,.821,.707,p.tones[1],p.light?.08:.12);
     for(const i of [45,90,135])kite(i,15,.707,.577,i===90?p.b:p.a,p.light?.17:i===90?.3:.16);
     for(let i=small?0:-60;i<=(small?180:240);i+=small?30:15)p.line2(...g.at(i-60),...g.at(i+60),p.sub,.7,i%45?.17:.3);
     c.restore();
     p.ring(cx,cy,r*.5,p.sub,.8,.42,PI,PI*2);
     const n=ceil(E/w),up=(x,R)=>max(0,R*R-x*x)**.5;c.lineCap='butt';
     for(const s of [3,2,1,0]){
      c.beginPath();
      for(let i=0;i<n;i++){const x=(i+.5)*w,a=up(x,r+1.6),h=up(x,r*(1.035+.095*ray(i).k))-a;if(h>.6)for(const e of [-1,1]){c.moveTo(cx+e*x,cy-a);c.lineTo(cx+e*x,cy-a-h*STEP[s])}}
      c.lineWidth=w*[.72,.62,.5,.42][s];c.strokeStyle=mix(p,glow(p,s),p.light?[.3,.36,.42,.5][s]:[.42,.4,.36,.34][s]);c.stroke();
      // The lake: the same rays, short, and shorter still towards the shores.
      if(s===2)continue;c.beginPath();
      for(let i=0;i<n;i++){const x=(i+.5)*w,h=D*(.45+.55*ray(i).k)*min(1,3.2*(1-x/E)+.15)*(s?s>1?1:.7:.4);for(const e of [-1,1]){c.moveTo(cx+e*x,cy);c.lineTo(cx+e*x,cy+h)}}
      c.stroke()
     }
     p.ring(cx,cy,r,p.sub,small?1:1.2,.95,PI,PI*2);p.line2(cx-E,cy,cx+E,cy,p.sub,small?1:1.3);c.lineCap='round'
    },
    // Cold light only. The hem of the curtain, green, is where the peak was measured.
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?1:2,w=g.r>90?1.7:1.1;c.lineCap='butt';c.lineWidth=w;
     if(past){c.globalAlpha=.4;c.strokeStyle=p.b;p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
     c.strokeStyle=mix(p,p.b,p.light?.5:.42);p.spokes(g,edge,body,k);c.stroke();
     c.strokeStyle=p.a;p.spokes(g,edge,edge.map((v,i)=>max(body[i],v-.055)),k);c.stroke();
     c.lineWidth=w*1.15;c.strokeStyle=p.halo('ray',g,.05);p.spokes(g,body,null,k);c.stroke();c.lineCap='round'
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,n=r>60?144:72;
    if(plane){beamed(p,g);return}
    c.save();c.beginPath();c.arc(cx,cy,r,0,PI*2);c.clip();
    // The lattice: squares and their diagonals, the same in all four quarters. Some of its facets are tinted.
    const k=r/4,cell=(x,y,t,col,al)=>{for(const [e,f] of [[1,1],[1,-1],[-1,1],[-1,-1]])polygon(c,t.map(([u,v])=>[cx+e*(x+u)*k,cy+f*(y+v)*k]),rgba(col,al))};
    if(r>40)for(const [x,y,t,col,al] of [[0,2,[[0,0],[1,1],[0,2]],p.b,.2],[2,0,[[0,0],[1,1],[2,0]],p.a,.13],[1,1,[[1,0],[2,1],[1,2],[0,1]],p.tones[1],.12]])cell(x,y,t,col,al);
    for(let i=-3;i<=3;i++){p.line2(cx+i*k,cy-r,cx+i*k,cy+r,p.sub,.7,i?.16:.42);p.line2(cx-r,cy+i*k,cx+r,cy+i*k,p.sub,.7,i?.16:.42)}
    for(let i=-6;i<=6;i+=2){p.line2(cx-r+i*k,cy-r,cx+r+i*k,cy+r,p.sub,.7,i?.16:.3);p.line2(cx-r+i*k,cy+r,cx+r+i*k,cy-r,p.sub,.7,i?.16:.3)}
    c.restore();
    const rhomb=(u,w,al,col=p.sub)=>p.stroke([[cx,cy-r*u],[cx+r*u,cy],[cx,cy+r*u],[cx-r*u,cy],[cx,cy-r*u]],col,w,al);
    rhomb(1,.9,.5);
    rhomb(.5,.8,.45);p.ring(cx,cy,r,p.sub,1,.75);
    // Short rays stand around the ring in folds, mirrored left and right, up and down.
    c.beginPath();
    for(let i=0;i<n;i++){
     const a=PI*2*i/n,q=n/4,j=round(abs(((i+q)%(2*q))-q)),s=sin(a),d=-cos(a),l=r*(1.02+.075*ray(j*(n>99?1:2)).k);
     c.moveTo(cx+r*1.012*s,cy+r*1.012*d);c.lineTo(cx+l*s,cy+l*d)
    }
    c.lineCap='butt';c.lineWidth=r>60?1.1:.8;c.strokeStyle=p.sub;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;c.lineCap='round'
   },
   live(p,g,body,edge){
    if(edge){
     const c=p.c,q=p.outline(g,edge);
     c.fillStyle=rgba(p.b,p.light?.2:.26);c.fill(q);brim(p,g,edge);c.strokeStyle=p.b;c.lineWidth=1.2;c.stroke()
    }
    corona(p,g,body)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineCap='butt';c.lineWidth=g.r>90?2:1.2;
    if(past){c.globalAlpha=.4;c.strokeStyle=p.b;p.spokes(g,past,edge,k);c.stroke()}
    c.globalAlpha=1;c.strokeStyle=p.halo('ray',g,.05);p.spokes(g,body,null,k);c.stroke();
    c.strokeStyle=p.hot;p.spokes(g,edge,body,k);c.stroke();c.lineCap='round'
   },
   dots(p,g,spots,layers){
    const c=p.c,big=g.r>90,h=big?5:3.4;c.lineCap='butt';
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=now?h:h*.7;
     c.beginPath();p.spread(g,spots,q,big?2.2:1.7,(x,y)=>{c.moveTo(x,y-d/2);c.lineTo(x,y+d/2)});
     c.globalAlpha=now?1:q.age*.9;c.lineWidth=now?1.3:1;c.strokeStyle=now?p.halo('dust',g):p.b;c.stroke()
    });
    c.globalAlpha=1;c.lineCap='round'
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();
     for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.95:q.age*.7;c.lineWidth=now?1:.8;c.strokeStyle=now?p.a:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const at=track(q),up=q.x0===q.x1,c=p.c;c.beginPath();
    // A short track has room for every fourth tick only.
    for(let i=0;i<=16;i+=long(q)<48?4:1){const [x,y]=at(i/16),l=i%8?i%4?2:3.5:6;up?(c.moveTo(x-l,y),c.lineTo(x+l,y)):(c.moveTo(x,y-l),c.lineTo(x,y+l))}
    c.lineCap='butt';c.lineWidth=1;c.strokeStyle=p.sub;c.globalAlpha=.6;c.stroke();c.globalAlpha=1;c.lineCap='round'
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=track(q),[x,y]=at((v+1)/2),[a,b]=at(.5),up=q.x0===q.x1,col=q.kind==='corr'&&v<0?p.hot:p.a,l=p.mini?4:5,c=p.c;
    // The rays between the middle and the reading are lit.
    c.beginPath();const len=up?abs(y-b):abs(x-a),e=up?Math.sign(y-b):Math.sign(x-a);
    for(let s=0;s<len-3;s+=3){const h=l*(.35+.65*s/max(1,len));up?(c.moveTo(a-h,b+e*s),c.lineTo(a+h,b+e*s)):(c.moveTo(a+e*s,b-h),c.lineTo(a+e*s,b+h))}
    c.lineCap='butt';c.lineWidth=1.6;c.strokeStyle=col;c.stroke();c.lineCap='round';
    // The numbers of an upright track stand 9 points beside it.
    mark(p,x,y,p.mini||up?6:cmp(long(q)*.06,6,8),p.ink,up)
   }
  },
  flow:{
   still(){},
   live(p,z){
    // One curtain from the highest to the lowest sample: brightest at its hem, it fades as it rises.
    z.steps(p.mini?2:2.5,'ray',({x,w,y,amp,lo,hi,i,n,gap})=>{
     // On a light ground the ramp ends in olive, so there the core stops at its green.
     const c=p.c,u=max(hi,-lo),k=ray(i).k,wide=w*(.5+.5*min(1,u*1.3)),col=[p.tone(.08+u*.3),p.tone(.3+u*.3),p.tone(.45+u*(p.light?.3:.55))];
     const foot=y+max(0,-lo)*amp,h=foot-y+max(0,hi)*amp;
     [[1,.5],[.6+.16*k,.76],[.24+.14*k,1]].forEach(([d,q],s)=>{const W=n<2?wide*q:w*(s||!gap?1:.55);fill(c,x+(w-W)/2,foot-h*d,W,h*d,col[s])});
     if(h>1)fill(c,x,foot-1.3,w,1.3,p.ink)
    },{fine:true}).show();
    for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,.8,.35)
   }
  },
  gram:{
   live(p,z){
    const {b}=z,cols=round(b.w/3),rows=round(b.h/7),w=b.w/cols;
    z.raster(b,[p.bg,...p.tones.map((v,i)=>p.light?i<4?mix(p,v,[.74,.5,.26,.08][i]):mixRGB(p.a,p.ink,.6):v)],cols,rows);
    // Gaps between the rays, in folds. The sound still shows through them.
    fill(p.c,b.x,b.y,b.w,b.h,p.tile('gaps',b.x,b.y,b.w,8,(g,W,h)=>{for(let i=0;i<cols;i++)fill(g,i*w,0,w*(.12+.5*ray(i).shade),h,rgba(p.bg,.5))}))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,n=cmp(round(b.h/15),5,9),m=72,dx=b.w*.16,rise=b.h*.46,c=p.c;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/m,y=b.y+rise+(b.h-rise-1)*row.u,q=.15+.85*row.u;
     const top=Array.from({length:m},(_,i)=>y-max(row.v(2*i),row.v(2*i+1))*rise*.96);
     c.beginPath();
     for(let i=0;i<m;i++){const d=(y-top[i])*(.35+.65*ray(i+row.j*5).k);c.rect(x0+w*(i+.15),top[i],w*.7,d)}
     c.fillStyle=mixRGB(p.bg,p.tone(.1+row.u*.5),.12+.5*row.u);c.fill();
     p.stroke(top.map((v,i)=>[x0+w*(i+.5),v]),mixRGB(p.bg,p.tone(.2+row.u*.6),q),.9+.5*row.u)
    }
   }
  },
  vol:{
   still(p,z){
    for(const t of z.tracks)p.c.drawImage(p.sprite('strip0',t.w,t.h,(g,w,h)=>strip(p,w,h,z.up,p.sub)),t.x,t.y,t.w,t.h);
    const [a,o]=z.tracks,room=!p.mini&&!z.bare&&a.w>260&&o.y+o.h+21<z.y+z.h;
    for(const t of z.tracks)z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?6:9),t.y+t.h/2,p.mini?10:11,p.sub,'right');
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
     else if(a.h>9&&a.w>190)for(const t of z.tracks)dash(p,[[min(t.x+t.w-.5,t.x+t.w*u),t.y+t.h+3]],db%12?3:5,db>-7?p.hot:p.sub,1.1,.9);
     if(!z.up&&room&&[0,-6,-12,-24,-48].includes(db))p.text(num(db,0),o.x+o.w*u,o.y+o.h+15,10,p.sub,'center')
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const lit=p.sprite('strip'+z.up,t.w,t.h,(g,w,h)=>strip(p,w,h,z.up));
     p.part(lit,t,t.body,t.peak,z.up,.45);p.part(lit,t,0,t.body,z.up);
     if(t.hold>0){
      const u=min(1,t.hold),col=t.hold>z.hot?p.hot:p.ink;
      if(z.up){const y=t.y+t.h*(1-u);p.box(t.x-2,y-1.9,t.w+4,3.8,p.bg);p.box(t.x-2,y-.9,t.w+4,1.8,col)}
      else{const x=t.x+t.w*u;p.box(x-1.9,t.y-2,3.8,t.h+4,p.bg);p.box(x-.9,t.y-2,1.8,t.h+4,col)}
     }
    }
   }
  },
  loud:{
   still(p,z){
    const f=drape(p,z);p.c.drawImage(f.img(0),f.x,f.y,f.w,f.h);
    if(z.goal!=null){const x=f.x+f.w*z.goal;mark(p,x,f.y+f.h*.5,0,p.hot);dash(p,[[x,f.y+f.h-2]],7,p.hot,1.6)}
   },
   live(p,z){
    const {big}=z,f=drape(p,z);
    p.part(f.img(1),f,0,z.now);
    p.text(z.value,big.x,big.y+big.h*.56,p.fits('−88.8',f.x-big.x-12,big.h*1.05),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.5);
    for(const q of z.cols){
     p.line2(q.x-q.w*.62,z.end,q.x+q.w*.62,z.end,p.sub,1,.8);
     if(q.lo!=null&&q.hi!=null){
      // Where the pillar should end: a strip of the lattice across it.
      const w=q.w*.62,h=q.lo-q.hi;
      p.box(q.x-w,q.hi,2*w,h,p.b,0,.16);
      for(const y of [q.lo,q.hi])p.line2(q.x-w,y,q.x+w,y,p.b,1,.9);
      for(const e of [-1,1])for(const [u,v] of [[q.lo,q.hi],[q.hi,q.lo]])p.stroke([[q.x+e*w,u],[q.x+e*w*.72,v],[q.x+e*w*.44,u]],p.b,.9,.6)
     }
    }
   },
   live(p,z){
    const lad=[.72,.44,0].map(u=>p.ladder('pillar',z.b,u));
    for(const q of z.cols)if(q.v>.004){
     // Three rays each way from the bright core. Only the core tells the level.
     const h=z.end-q.y,a=q.w/13;
     [[4.6,.62,.5],[5.8,.45,.34],[2.6,.86,.78],[3.6,.74,.62]].forEach(([d,k,w],i)=>{for(const e of [-1,1])p.box(q.x+e*d*a-w*a/1.3,z.end-h*k,w*a*1.54,h*k,q.out?mix(p,p.hot,i<2?.7:.42):lad[i<2?0:1])});
     p.box(q.x-a*1.6,q.y,a*3.2,h,q.out?p.hot:lad[2]);p.box(q.x-a*1.6,q.y,a*3.2,1.8,p.ink)
    }
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)mark(p,q.x,q.hold,6,p.ink,true,q.w*.125+1.5)
   }
  },
  tone:{
   still(p,z){
    const {b,band}=z,c=p.c;
    for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.5);
    dash(p,z.xs.map(x=>[min(b.x+b.w-.5,x),z.end-3]),5,p.sub,1,.8);
    if(!band)return;
    // The target: a curtain that stands on its lower edge and fills the band. Its folds are brightest at the foot.
    const n=round(b.w/4),a=b.w/n;c.lineCap='butt';
    for(const [s,col,u] of [[0,p.tones[0],.66],[1,p.tones[1],.5],[2,p.tones[2],.4],[3,p.a,.24]]){
     c.beginPath();
     for(let i=0;i<n;i++){const j=round((i+.5)/n*180),x=b.x+a*(i+.5),l=band.lo[j][1],h=l-band.hi[j][1],q=ray(i).k;c.moveTo(x,l);c.lineTo(x,l-h*(s?[0,.8,.5,.24][s]*(.3+.7*q):1))}
     c.lineWidth=a*[.8,.66,.6,.7][s];c.strokeStyle=mix(p,col,p.light?u+.12:u+.1);c.stroke()
    }
    c.lineCap='round';p.stroke(band.hi,p.b,1.2,.9);p.stroke(band.lo,p.a,1.6)
   },
   live(p,z){
    // The song: stars at places that stay, joined by its exact line. The farthest place outside the band has the largest.
    const {b,pts,out,band}=z,c=p.c,m=p.mini,far=[];
    if(out){
     for(let i=0,top=-1;i<=181;i++){
      if(top>=0&&(i>180||out[i]!==out[top])){far.push(top);top=-1}
      if(i<181&&out[i]&&(top<0||abs(pts[i][1]-band[out[i]>0?'hi':'lo'][i][1])>abs(pts[top][1]-band[out[top]>0?'hi':'lo'][top][1])))top=i
     }
     const n=round(b.w/4);c.beginPath();
     for(let i=0;i<n;i++){const j=round((i+.5)/n*180);if(out[j]){const x=b.x+b.w*(i+.5)/n;c.moveTo(x,pts[j][1]);c.lineTo(x,(out[j]>0?band.hi:band.lo)[j][1])}}
     c.lineCap='butt';c.lineWidth=1.3;c.strokeStyle=mix(p,p.hot,.5);c.stroke();c.lineCap='round'
    }
    else{
     // Without a target the sky under the song: a quiet curtain that hangs from it.
     const n=round(b.w/4),a=b.w/n;c.lineCap='butt';
     for(const [k,col,w] of [[.62,p.tones[0],.5],[.3,p.tones[1],.66]]){
      c.beginPath();for(let i=0;i<n;i++){const j=round((i+.5)/n*180),x=b.x+a*(i+.5),y=pts[j][1];c.moveTo(x,y);c.lineTo(x,y+(z.end-y)*k*(.3+.7*ray(i).k))}
      c.lineWidth=a*w;c.strokeStyle=mix(p,col,.55);c.stroke()
     }
     c.lineCap='round'
    }
    const n=max(5,round(b.w/(m?22:26))),S=m&&b.w<400?4:6,near=180*S*2.2/b.w,list=far.map(i=>[i,S*1.75,1]);
    for(let k=0;k<n;k++){const i=round(180*(k+.5+.56*(noiseV(k*17+3)-.5))/n);if(!far.some(j=>abs(j-i)<near*1.5))list.push([i,S*(.72+.5*noiseV(k*5+1)),!!(out&&out[i])])}
    const stars=e=>{for(const [i,r,o] of list)if(!!o===e)star(c,...pts[i],r+(e&&r<S*1.6?S*.3:0))};
    // The line is whole, so its extremes show. It and the stars on it stand on a rim of the ground.
    p.stroke(pts,p.bg,3.6);p.stroke(pts,p.ink,m?1:1.3);
    c.beginPath();stars(false);stars(true);c.lineWidth=2.4;c.strokeStyle=p.bg;c.stroke();
    for(const e of [false,true]){c.beginPath();stars(e);c.fillStyle=e?p.hot:p.ink;c.fill()}
   }
  },
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.5);if(z.goal!=null){p.c.setLineDash([1.5,4]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1.2,.9);p.c.setLineDash([])}},
   live(p,z){
    const c=p.c;c.lineCap='butt';
    // A fringe hangs from the momentary line, in two steps.
    for(const [s,al] of [[1,.28],[.5,.6]]){
     c.beginPath();for(const run of z.lines[0]){let last=-9;for(const [x,y] of run){if(x-last<3)continue;last=x;c.moveTo(x,y);c.lineTo(x,min(z.end,y+z.b.h*.26*ray(round(x/3)).even*s))}}
     c.globalAlpha=al;c.lineWidth=1.3;c.strokeStyle=z.inks[0];c.stroke()
    }
    c.globalAlpha=1;c.lineCap='round';
    z.lines.forEach((runs,k)=>{for(const run of runs)p.stroke(run,z.inks[k],k?1.6:1.2);const end=runs.at(-1)?.at(-1);if(end&&k)mark(p,...end,cmp(z.b.h*.06,3,6),z.inks[k])})
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.4)},
   live(p,z){
    // A ribbon of light: the trace is its upper edge.
    const c=p.c,n=round(z.b.w/3.2);
    z.lines.forEach((pts,l)=>{
     // Below −20 dBFS the rays shorten with the sound, so silence is a bare line.
     const at=Array.from({length:n},(_,i)=>pts[min(pts.length-1,round((i+.5)/n*(pts.length-1)))]);
     const col=l?p.b:p.a,d=z.b.h*.07*min(1,10*max(...at.map(q=>abs(q[1]-z.lanes[l])))/z.amp);
     [[2.2,.72],[1,.4]].forEach(([k,u])=>{
      c.beginPath();at.forEach(([x,y],i)=>{c.moveTo(x,y);c.lineTo(x,y+d*k*ray(i).even)});
      c.lineCap='butt';c.lineWidth=2;c.strokeStyle=mix(p,col,u);c.stroke();c.lineCap='round'
     });
     p.stroke(pts,l?col:p.ink,1.7)
    })
   }
  },
  vu:{
   still(p,z){for(const t of z.tracks){p.c.drawImage(p.sprite('lat0',t.w,t.h,(g,w,h)=>lattice(p,w,h,z,false)),t.x,t.y,t.w,t.h);dash(p,[[t.x+t.w*z.zero,t.y-4]],t.h+8,p.ink,1.2,.8)}},
   live(p,z){for(const t of z.tracks){p.part(p.sprite('lat1',t.w,t.h,(g,w,h)=>lattice(p,w,h,z,true)),t,0,t.u);if(t.u>0)mark(p,t.x+t.w*t.u,t.y+t.h/2,t.h*.42,p.ink)}}
  },
  corr:{
   still(p,z){
    looks[20].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2});
    const f=beams(z);p.line2(f.x-f.r,f.y,f.x+f.r,f.y,p.sub,.9,.6);
    p.c.beginPath();for(let i=0;i<=24;i++){const a=PI*i/24,l=i%6?1.05:1.1;p.c.moveTo(f.x-f.r*1.01*cos(a),f.y-f.r*1.01*sin(a));p.c.lineTo(f.x-f.r*l*cos(a),f.y-f.r*l*sin(a))}
    p.c.lineWidth=1;p.c.strokeStyle=p.sub;p.c.globalAlpha=.7;p.c.stroke();p.c.globalAlpha=1
   },
   live(p,z){
    const {big,v}=z,f=beams(z),c=p.c;
    p.text(z.text,big.x,big.y+big.h*.5,p.fits('+0.88',f.x-f.r*1.1-big.x-10,big.h*.95),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // Two beams, one per channel. The cosine of the angle between them is the correlation.
    const half=acos(cmp(v,-1,1))/2;
    for(const [e,col] of [[-1,p.a],[1,p.b]])for(const [w,k] of [[.17,.68],[.1,.4],[.035,0]]){
     const a=e*half;c.beginPath();c.moveTo(f.x,f.y);c.lineTo(f.x+f.r*sin(a-w),f.y-f.r*cos(a-w));c.lineTo(f.x+f.r*sin(a+w),f.y-f.r*cos(a+w));c.closePath();c.fillStyle=rgba(k?mix(p,col,k):col,k?.85:1);c.fill()
    }
    looks[20].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const q=bar(r);p.c.drawImage(p.sprite('row0',q.w,q.h,(g,w,h)=>row(p,w,h,p.sub,.72)),q.x,q.y,q.w,q.h)}},
   live(p,z){for(const r of z.rows)if(r.v!=null){const q=bar(r),col=r.i?p.b:p.a;p.part(p.sprite('lit'+r.i,q.w,q.h,(g,w,h)=>row(p,w,h,col,0)),q,0,r.v);mark(p,q.x+q.w*r.v,q.y+q.h/2,min(9,q.h*.5),p.ink)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.b);c.globalAlpha=1}
   // What the filter takes: rays rise from the curve towards 0 dB, in folds, green at the foot and violet at the top.
   const {pts,zero}=z,n=round(b.w/4),a=b.w/n,edge=[];
   for(let i=0,j=0;i<n;i++){const X=a*(i+.5);while(j<pts.length-2&&pts[j+1][0]<X)j++;const [u,v]=pts[j],[U,V]=pts[j+1];edge.push([X,min(b.h,v+(V-v)*fit((X-u)/(U-u||1)))])}
   c.lineCap='butt';
   for(const [s,k,al,w] of [[0,1,.35,.36],[1,.72,.35,.48],[2,.42,.35,.62],[3,.2,.5,.8]]){
    c.beginPath();
    for(let i=0;i<n;i++){const [X,y]=edge[i],h=y-zero;if(h>1){c.moveTo(X,y);c.lineTo(X,y-h*(s?k*(.3+.7*ray(i).k):.55+.45*ray(i).k))}}
    c.globalAlpha=al;c.lineWidth=a*w;c.strokeStyle=glow(p,3-s);c.stroke()
   }
   c.lineCap='round';
   c.globalAlpha=1;c.strokeStyle=p.bg;c.lineWidth=4;c.stroke(path);c.strokeStyle=p.ink;c.lineWidth=2;c.stroke(path);
   p.line2(x,22,x,b.h,p.ink,1,.55);
   const s=11,rhomb=k=>[[x,y-s*k*1.35],[x+s*k,y],[x,y+s*k*1.35],[x-s*k,y],[x,y-s*k*1.35]];
   polygon(c,rhomb(1.25),p.bg);p.stroke(rhomb(1),p.ink,1.6);p.stroke(rhomb(.45),p.hot,1.4);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,0,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // Where there is sound, and the outer edge of it. A steep side is left to the rays.
 function spans(live){const runs=[];for(let i=0;i<=180;i++)if(live[i]>.004){const q=runs.at(-1);q&&q[1]===i-1?q[1]=i:runs.push([i,i])}return runs}
 function brim(p,g,live,runs=spans(live)){
  p.c.beginPath();
  for(const [a,b] of runs){
   if(b-a<2&&live[a]<.1)continue;
   for(let i=a,j;i<=b;i=j+1){
    for(j=i;j<b&&abs(live[j+1]-live[j])<=.3;)j++;
    // A short piece beside a much higher one would be a loose dot or dash inside the fan.
    const by=max(i>a?live[i-1]:0,j<b?live[j+1]:0);if((j-i<3||j-i<10&&max(...live.slice(i,j+1))<by/2)&&(i>a&&live[i-1]>live[i]||j<b&&live[j+1]>live[j]))continue;
    p.c.moveTo(...g.at(i>a?i:i-.5,live[i]));for(let k=i;k<=j;k++)p.c.lineTo(...g.at(k,live[k]));p.c.lineTo(...g.at(j<b?j:j+.5,live[j]))
   }
  }
 }
 // The limit of the sound: four bundles of parallel beams that cross at the corners. The inmost beam of each is the limit.
 function beamed(p,{cx,cy,r}){
  const c=p.c,k=r*Math.SQRT1_2,m=5,P=(q,u,v)=>{const s=sin(PI/4+q*PI/2),d=-cos(PI/4+q*PI/2);return [cx+s*u-d*v,cy+d*u+s*v]};
  for(const e of [-1,1]){p.line2(cx+e*r*.06,cy,cx+e*r*.93,cy,p.sub,.8,.45);p.line2(cx,cy+e*r*.06,cx,cy+e*r*.93,p.sub,.8,.45)}
  for(let q=0;q<4;q++)for(let i=m-1;i>=0;i--){
   const col=q%2?p.a:p.b,u=k+i*max(1.7,r*.021),e=k+r*(.17-.022*i),A=P(q,u,-e),B=P(q,u,e),v=c.createLinearGradient(...A,...B),w=mix(p,col,[0,.3,.46,.6,.72][i]),t=r*.2/(2*e);
   v.addColorStop(0,rgba(col,0));v.addColorStop(t,w);v.addColorStop(1-t,w);v.addColorStop(1,rgba(col,0));
   c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineWidth=i?max(.7,r*.009):max(1.3,r*.016);c.strokeStyle=v;c.stroke()
  }
 }
 // The curtain bent round the listener: rays from the measured outline towards the middle.
 function corona(p,g,live){
  const c=p.c,at=(i,u)=>g.at(i,u),k=(i,s)=>min(1,ray(abs(i-90)).k*STEP[s]*1.12),box=g.r*1.02;
  const runs=spans(live);if(!runs.length)return;
  for(const s of [3,1,0]){
   c.beginPath();
   for(const [a,b] of runs){
    if(s)for(let i=a;i<=b;i++){const v=live[i]*(1-k(i,s>>1)),u=live[i]*(1-k(i,s)),d=THIN[s]/2;c.moveTo(...at(i-d,v));c.lineTo(...at(i+d,v));c.lineTo(...at(i+d,u));c.lineTo(...at(i-d,u));c.closePath()}
    else{
     c.moveTo(...at(a-.5,live[a]));for(let i=a;i<=b;i++)c.lineTo(...at(i,live[i]));c.lineTo(...at(b+.5,live[b]));
     for(let i=b;i>=a;i--){const u=live[i]*(1-k(i,s));c.lineTo(...at(i+.5,u));c.lineTo(...at(i-.5,u))}
     c.closePath()
    }
   }
   c.fillStyle=p.sheet(['fan',s].join(),g.cx-box,g.cy-box,2*box,2*box,(q,w)=>{
    const m=w/2,d=PI/90;
    for(let i=0;i<=180;i++){const t=(i-90)*g.turn-g.turn/2,u=veil(p,s),v=ray(abs(i-90)).shade;q.beginPath();q.moveTo(m,m);q.lineTo(m+w*sin(t),m-w*cos(t));q.lineTo(m+w*sin(t+g.turn*1.05),m-w*cos(t+g.turn*1.05));q.closePath();q.fillStyle=mix(p,glow(p,s),u+(1-u)*v*.62);q.fill()}
   },'no-repeat');c.fill()
  }
  c.strokeStyle=p.ink;c.lineWidth=.8;c.globalAlpha=.5;c.stroke(p.outline(g,live));c.globalAlpha=1;
  brim(p,g,live,runs);c.lineWidth=g.r>60?1.7:1.2;c.stroke()
 }
 // The curtain beside the number. It lights up from the left with the loudness.
 function drape(p,{big}){
  const w=min(max(big.w*.44,big.w-big.h*2.3),big.h*2.4,280),h=min(big.h*.98,w*.62),x=big.x+big.w-w,y=big.y+(big.h-h)*.55,n=max(14,round(w/3));
  const img=on=>p.sprite('drape'+on,w,h,(g,w,h)=>{
   const edge=u=>h*(.8+.13*sin(u*PI*2.1+.5)),a=w/n;
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,q=ray(i),y=edge(u),l=h*.76*(.3+.7*q.k)*(.7+.3*sin(u*PI));let from=0;
    STEP.forEach((s,j)=>{
     const col=on?mix(p,glow(p,j),veil(p,j)*.8+q.shade*.3):mix(p,p.sub,[.66,.76,.84,.9][j]);
     const W=a*[1,.8,.55,.32][j];fill(g,(i+.5)*a-W/2,y-l*s,W,l*(s-from)+.4,col);from=s
    })
   }
   p.stroke(Array.from({length:41},(_,i)=>[1+(w-2)*i/40,edge(i/40)]),on?p.ink:mix(p,p.sub,.4),on?2:1.2)
  });
  return {x,y,w,h,img}
 }
 function beams({big}){const r=min(big.h*.86,big.w*.24);return {r,x:big.x+big.w-r*1.12,y:big.y+big.h*.5+r*.5}}
 function bar(r){const h=min(22,r.h*.34);return {x:r.x,w:r.w,h,y:r.y+r.h*.9-h}}
 // A curtain drawn along its rod, as far as the reading.
 function row(p,w,h,col,u){
  const n=round(w/3),a=w/n;
  if(u){for(let i=0;i<=24;i++)fill(p.c,(w-1)*i/24,0,1,i%6?h*.22:h*.5,mix(p,col,.5))}
  else for(let i=0;i<n;i++){const q=ray(i);fill(p.c,i*a,0,a*.8,h*q.even,mix(p,col,q.shade*.9))}
  fill(p.c,0,0,w,1.4,mix(p,col,u*.7))
 }
})();
