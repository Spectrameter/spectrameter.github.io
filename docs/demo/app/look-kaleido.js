'use strict';
// Kaleidoscope. Every meter is made of round scallops with rings inside each other, and of eyes that open.
looks[15]=(()=>{
 const {PI,sin,cos,min,max,round,floor,abs,atan2,hypot}=Math,TAU=PI*2,face='Didot,"Bodoni 72",serif';
 const mix=(p,col,u)=>mixRGB(col,p.bg,u);
 const paint=(c,col,al=1)=>{c.globalAlpha=al;c.fillStyle=col;c.fill();c.globalAlpha=1};
 const disc=(c,x,y,r)=>{if(r>0){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}};
 // A tall lobe: a round head that touches y, on a narrower foot at `end`.
 const lobe=(c,x,y,hw,end,foot=.55)=>{
  const h=end-y;if(!(h>.3&&hw>.2))return;
  const r=min(hw,h*.62),b=hw*foot;
  c.moveTo(x-b,end);c.bezierCurveTo(x-b,end-(h-r)*.5,x-hw,y+r+(h-r)*.42,x-hw,y+r);c.ellipse(x,y+r,hw,r,0,PI,TAU);c.bezierCurveTo(x+hw,y+r+(h-r)*.42,x+b,end-(h-r)*.5,x+b,end);c.closePath()
 };
 // The same round the middle of a dial, from radius a to the measured radius b.
 const petal=(c,cx,cy,t,a,b,hw,foot=.35)=>{
  const h=b-a;if(!(h>.3&&hw>.2))return;
  const s=sin(t),k=-cos(t),r=min(hw,h*.55),f=hw*foot,P=(u,v)=>[cx+s*u-k*v,cy+k*u+s*v],m=b-r;
  c.moveTo(...P(a,-f));c.bezierCurveTo(...P(a+(m-a)*.5,-f),...P(m-(m-a)*.4,-r),...P(m,-r));c.arc(...P(m,0),r,t-PI,t);c.bezierCurveTo(...P(m-(m-a)*.4,r),...P(a+(m-a)*.5,f),...P(a,f));c.closePath()
 };
 // The rings of an eye from the outside in: colour, ground, iris, pupil.
 const eye=(p,x,y,r,col,iris=p.ink)=>{
  const c=p.c;for(const [k,q] of [[1,col],[.76,p.bg],[.56,iris],[.24,p.bg]]){c.beginPath();disc(c,x,y,r*k);paint(c,q)}
 };
 // An eye that moves: one picture, with a rim of the ground when `rim` is given.
 const bead=(p,x,y,r,col,iris=p.ink,rim=0)=>{const R=r+rim+1;p.c.drawImage(p.sprite(['bead',r.toFixed(1),col,iris,rim].join(),2*R,2*R,()=>{if(rim)p.disc(R,R,r+rim,p.bg);eye(p,R,R,r,col,iris)}),x-R,y-R,2*R,2*R)};
 // A row of scallops around a circle of radius r, `h` high. For a filled shape they are `whole`.
 const frill=(c,cx,cy,r,n,h,turn=0,whole=false)=>{for(let i=0;i<n;i++){const t=TAU*(i+turn)/n,w=PI*r/n*1.02;const x=cx+r*sin(t),y=cy-r*cos(t);
  if(whole){c.moveTo(x+w*cos(t),y+w*sin(t));c.ellipse(x,y,w,h,t,0,TAU)}else{c.moveTo(cx+r*sin(t-PI/n),cy-r*cos(t-PI/n));c.ellipse(x,y,w,h,t,PI,TAU)}
 }};
 const track=q=>u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
 // Widths of neighbouring scallops, wide and narrow in turn.
 const BEAT=[1.25,.8,1,.7,1.4,.85,1.1,.75],BAR=BEAT.reduce((s,v)=>s+v);
 // The loudest peak under each scallop. Over a slim peak the scallop is slim too.
 const crowns=(pts,b,size)=>{
  const bars=max(1,round(b.w/(size*BAR))),k=b.w/(bars*BAR),N=pts.length,n=bars*BEAT.length,s=max(1,round(1.2*N/b.w)),out=[];let x=b.x,i=0;
  for(let j=0;j<n;j++){
   const w=BEAT[j%BEAT.length]*k,X=j<n-1?x+w:Infinity,e=w/2,from=i;let t=-1,q;
   for(;i<N&&pts[i][0]<X;i++){const v=pts[i][1];if((t<0||v<pts[t][1])&&i&&i<N-1&&pts[i-1][1]>=v&&pts[i+1][1]>=v)t=i}
   x+=w;if(i===from)continue;
   if(t<0){
    // The line only rises or falls here. The scallop fits under it, so that it does not look like a peak.
    const m=x-e,h=e*.8;let y=0;for(let a=from;a<i;a++){const d=pts[a][0]-m;if(d*d<h*h)y=max(y,pts[a][1]-h+(h*h-d*d)**.5)}
    q=[m,y,h,1]
   }else{
    const [u,v]=pts[t],low=v+w*.65;let l=t,r=t;
    while(l>=s&&u-pts[l][0]<e&&pts[l][1]<low)l-=s;while(r<N-s&&pts[r][0]-u<e&&pts[r][1]<low)r+=s;
    q=[u,v,max(3,e*.52,min(e,u-pts[l][0],pts[r][0]-u)),0]
   }
   // Two crowns on one peak would be one shape twice: the higher one stays. One on a slope gives way to a peak.
   const was=out.at(-1);
   if(was&&q[0]-was[0]<(q[2]+was[2])*(q[3]||was[3]?1.1:.6)){if(q[3]===was[3]?q[1]<was[1]:was[3])out[out.length-1]=q}else out.push(q)
  }
  return out
 };
 // A chain of eyes along a track: lit ones have an iris, the others wait as rings.
 const chain=(p,w,h,up,open)=>{
  const c=p.c,len=up?h:w,t=up?w:h,n=max(3,round(len/(t*.98))),a=len/n,r=min(a,t)/2-.5;
  for(let i=0;i<n;i++){
   const s=(i+.5)*a,x=up?t/2:s,y=up?len-s:t/2,col=p.tone((i+.5)/n);
   if(open)eye(p,x,y,r,col,mix(p,col,.12));
   else{c.beginPath();disc(c,x,y,r-.4);c.strokeStyle=mix(p,p.sub,.45);c.lineWidth=.9;c.stroke()}
  }
 };
 // Half a rosette that stands on y. Cool outside, so that it never looks like a sun.
 const bud=(p,x,y,r)=>{
  const c=p.c;c.save();c.beginPath();c.rect(x-r-2,y-r-2,2*r+4,r+2);c.clip();
  for(const [k,h,q] of [[.8,.2,p.b],[.7,.15,p.bg]]){c.beginPath();frill(c,x,y,r*k,12,r*h,.5,true);disc(c,x,y,r*(k+.03));paint(c,q)}
  c.beginPath();for(let i=0;i<6;i++){const t=PI*(i-2.5)/6;disc(c,x+r*.66*sin(t),y-r*.66*cos(t),r*.1)}paint(c,p.a);
  for(const [k,q] of [[.47,mix(p,p.b,.35)],[.37,p.bg],[.25,p.ink]])p.disc(x,y,r*k,q);
  c.restore()
 };
 return {
  type:{title:[face,400,1.06,1.9],note:['Baskerville,serif',600,1.06,.2],figure:[face,400,1,0],read:['Baskerville,serif',600,1.1,.1]},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.5);
    p.line2(b.x,end+.5,b.x+b.w,end+.5,p.sub,.8,.4);
    for(const q of xs)p.disc(q.x,end+3.5,2,p.sub)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(z.hold){c.setLineDash([.1,4]);for(const q of z.hold)p.stroke(q,p.sub,1.8,.9);c.setLineDash([])}
    if(pts){
     const row=crowns(pts,b,b.w<400?13:18),s=m?.7:1;
     // Rings that follow each other: where scallops touch, their contours run together.
     for(const [d,q] of [[0,p.ladder('scale',b,.04)],[1.5*s,p.bg]]){
      c.beginPath();for(const [x,y,w] of row)lobe(c,x,y+d,w*1.12-d,end);
      paint(c,q)
     }
     // A slim lobe in every wide one, and an eye in its head.
     c.beginPath();for(const [x,y,w] of row)lobe(c,x,y+w*.4+1.5,w*.7-.6,end);paint(c,mix(p,p.b,p.light?.5:.34));
     if(row.some(q=>q[2]>5)){c.beginPath();for(const [x,y,w] of row)if(w>5&&end-y>w*2)disc(c,x,y+w*1.12,w*.2);paint(c,p.ink)}
     p.stroke(pts,z.paint||p.ink,m?1:1.25)
    }
    if(z.other){p.stroke(z.other,p.bg,3.6,.7);p.stroke(z.other,p.hot,1.5)}
   },
   sign(p,z){bead(p,...z.at,p.mini?4.5:6.5,p.hot,p.ink)}
  },
  space:{ring:true,rim:.09,mark:.9,
   // Half a mandala on a string of beads: large scallops over the arc, circles that pass through each other inside it.
   half:{rim:.115,
    still(p,g){
     const {cx,cy,r}=g,c=p.c,small=p.mini||r<70,inner=g.view===1?0:.2,at=u=>r*(inner+(1-inner)*u),w=PI*r/24,E=r*1.055;
     c.save();c.beginPath();c.rect(cx-r*1.3,cy-r*1.3,r*2.6,r*1.3);c.clip();
     const lace=(k,draw)=>{c.beginPath();for(let i=0;i<=12;i++){const t=PI*(i-6)/12,x=cx+r*sin(t),y=cy-r*cos(t);c.moveTo(x-w*k*cos(t),y-w*k*sin(t));c.ellipse(x,y,w*k,r*.108*k,t,PI,TAU)}draw()};
     lace(1,()=>{paint(c,mix(p,p.a,p.light?.86:.8));c.strokeStyle=p.sub;c.lineWidth=small?.8:1;c.stroke()});
     if(!small)lace(.68,()=>{paint(c,p.bg);c.globalAlpha=.6;c.stroke();c.globalAlpha=1});
     c.beginPath();c.arc(cx,cy,r,0,TAU);paint(c,p.bg);
     for(let i=1;i<12;i++){const t=PI*(i-6)/12,R=r*1.036;i%3?p.disc(cx+R*sin(t),cy-R*cos(t),r*.013,p.sub):p.disc(cx+R*sin(t),cy-R*cos(t),r*.024,p.b)}
     c.beginPath();for(let i=0;i<=8;i+=small?2:1){const t=PI*(i-4)/8,m=(at(0)+r)/2;disc(c,cx+m*sin(t),cy-m*cos(t),(r-at(0))/2)}
     c.strokeStyle=p.sub;c.lineWidth=.8;c.globalAlpha=.27;c.stroke();
     c.beginPath();frill(c,cx,cy,at(.5),48,at(.5)*.045);c.globalAlpha=.5;c.stroke();c.globalAlpha=1;
     c.restore();
     p.ring(cx,cy,r,p.sub,small?1:1.2,.95,PI,TAU);
     // The string: beads and small beads in turn, a large one at both ends.
     const q=p.mini?1.3:min(3.9,r*.027),n=2*round(r/(q*3.3)),a=r/n;
     p.line2(cx-E,cy,cx+E,cy,p.sub,small?1:1.2);
     if(!p.mini){c.beginPath();for(let i=-n;i<=n;i++)i%2?disc(c,cx+i*a,cy+q+.6,q*.42):disc(c,cx+i*a,cy+q+.6,q);paint(c,p.sub);
      if(q>2){c.beginPath();for(let i=-n;i<=n;i+=2)disc(c,cx+i*a,cy+q+.6,q*.5);paint(c,p.bg)}}
     for(const e of [-1,1])eye(p,cx+e*E,cy,p.mini?3:min(8.5,r*.055),p.b,p.b);
     if(inner)bud(p,cx,cy,r*.188)
    },
    // Petals lie over each other like the feathers of a peacock. The outer row is the measurement, the two under it repeat its shape.
    live(p,g,body,edge){
     const inner=.2,at=u=>g.r*(inner+(1-inner)*u),c=p.c,n=g.r>70?29:23,w=PI*g.r*.74/n*.62,s=g.r>70?1:.6,all=p.sectors(body,n),rows=[[],[],[]],few=p.mini||g.r<70;
     const add=(k,i,u)=>{if(u>.03)rows[k].push([(i-90)*g.turn,at(u),w*(.45+.75*u)])};
     all.forEach((q,i)=>{const a=all[i-1]?.u||0,b=all[i+1]?.u||0;if(q.u>.01)rows[0].push([(q.i-90)*g.turn,at(q.u),w*(.45+.75*q.u)]);if(b)add(few?2:1,(q.mid+all[i+1].mid)/2,min(q.u,b)*(few?.6:.7));if(!few)add(2,q.mid,min(a||q.u,q.u,b||q.u)*.44)});
     if(edge){const q=p.outline(g,edge,inner);c.strokeStyle=p.b;c.lineWidth=1.1;c.stroke(q)}
     const L=p.light;c.save();c.beginPath();c.rect(g.cx-g.r*1.2,g.cy-g.r*1.2,g.r*2.4,g.r*1.2);c.clip();
     // A small one has two rows, both blue: pink rays from the middle would look like a sun.
     rows.forEach((row,k)=>{for(const [d,q] of [[0,k?mix(p,[0,p.a,p.b][k],k>1?.1:.16):p.halo('dial',g,.02,.1)],[1.5*s,p.bg],[2.9*s,mix(p,k===1?p.a:p.b,(L?[.5,.7,.62]:[.42,.6,.6])[k])]]){
      c.beginPath();for(const [t,R,h] of row)petal(c,g.cx,g.cy,t,at(0),R-d,h-d);paint(c,q)
     }});
     // Where two crowd together only the taller one keeps its eye. It shrinks, it never switches.
     const free=(row,[t,R,h],i)=>[row[i-1],row[i+1]].reduce((f,q)=>q&&(q[1]>R||q[1]===R&&q[0]<t)?min(f,max(0,abs(q[0]-t)*n/PI/.3-1.9)):f,1);
     c.beginPath();for(const row of rows)row.forEach((q,i)=>{const [t,R,h]=q,e=h*.26*min(1,max(0,(h-2.6)/2))*min(1,(R-at(0))/h/2.5)*(row===rows[0]?free(row,q,i):1);if(e>.3)disc(c,g.cx+(R-h)*sin(t),g.cy-(R-h)*cos(t),e)});paint(c,p.ink);c.restore()
    },
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.7:1.1;
     if(past){c.globalAlpha=.36;c.strokeStyle=p.b;p.spokes(g,past,edge,k,.2);c.stroke();c.globalAlpha=1}
     c.strokeStyle=p.sheet('cool',g.cx-g.r*1.1,g.cy-g.r*1.1,g.r*2.2,g.r*2.2,(q,w)=>{const v=q.createRadialGradient(w/2,w/2,g.r*.2,w/2,w/2,g.r);v.addColorStop(0,p.b);v.addColorStop(1,p.tones[1]);fill(q,0,0,w,w,v)},'no-repeat');p.spokes(g,body,null,k,.2);c.stroke();
     c.beginPath();for(let i=0;i<=180;i+=2)if(edge[i]>.01)disc(c,...g.at(i,.2+.8*edge[i]),g.r>90?1.6:1.1);paint(c,p.a)
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,n=r>60?36:24;
    if(plane){blossom(p,g);return}
    c.beginPath();frill(c,cx,cy,r,n,r*.075);c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.8;c.stroke();
    c.beginPath();for(let i=0;i<n;i++)disc(c,cx+r*1.032*sin(TAU*i/n),cy-r*1.032*cos(TAU*i/n),i%(n/12)?r*.009:r*.017);paint(c,p.sub,.9);
    p.ring(cx,cy,r,p.sub,.9,.8);
    // Twelve lobes, and twelve smaller ones between them.
    c.beginPath();for(let i=0;i<12;i++)petal(c,cx,cy,TAU*i/12,r*.17,r,r*.225,.2);c.lineWidth=.8;c.globalAlpha=.3;c.stroke();
    c.beginPath();for(let i=0;i<12;i++)petal(c,cx,cy,TAU*(i+.5)/12,r*.17,r*(.2+.8*.5),r*.135,.2);c.globalAlpha=.26;c.stroke();c.globalAlpha=1;
    const at=u=>r*(.2+.8*u);
    for(const u of [.25,.5,.75])p.ring(cx,cy,at(u),p.sub,.7,.32);
    if(g.view===1)p.ring(cx,cy,r*.2,p.sub,.7,.5);else iris(p,cx,cy,r*.185)
   },
   live(p,g,body,edge){
    const inner=.2,at=u=>g.r*(inner+(1-inner)*u),c=p.c,n=g.r>70?37:31,w=TAU*g.r*.74/n*.5,s=g.r>70?1:.6;
    const row=p.sectors(body,n).filter(q=>q.u>.01).map(q=>[(q.i-90)*g.turn,at(q.u),w*(.45+.75*q.u)]);
    if(edge){const q=p.outline(g,edge,inner);c.strokeStyle=p.b;c.lineWidth=1.1;c.stroke(q)}
    for(const [d,q] of [[0,p.halo('dial',g,.02,.1)],[1.7*s,p.bg],[3.6*s,mix(p,p.a,.62)]]){
     c.beginPath();for(const [t,R,h] of row)petal(c,g.cx,g.cy,t,at(0),R-d,h-d);
     paint(c,q)
    }
    // The heart of a petal grows with it and shrinks where a taller neighbour covers it. It never switches, that would flicker.
    const on=(v,a,b)=>min(1,max(0,(v-a)/(b-a))),wide=row.map(([t,R,h],i)=>[t,R,h,row.reduce((f,q,j)=>j!==i&&(q[1]>R||q[1]===R&&j<i)?min(f,on(abs(q[0]-t)*R/h,.8,1.3)):f,on(h,3,4.5)*on((R-at(0))/h,1.5,2.5))]).filter(q=>q[3]>.05);
    c.beginPath();for(const [t,R,h,f] of wide)petal(c,g.cx,g.cy,t,at(0),R-h*.58,h*.48*f);paint(c,mix(p,p.b,p.light?.5:.34));
    c.beginPath();for(const [t,R,h,f] of wide)disc(c,g.cx+(R-h)*sin(t),g.cy-(R-h)*cos(t),h*.2*f);paint(c,p.ink)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.7:1.1;
    if(past){c.globalAlpha=.36;c.strokeStyle=p.b;p.spokes(g,past,edge,k,.2);c.stroke()}
    c.globalAlpha=1;c.strokeStyle=p.halo('ray',g,.1,.1);p.spokes(g,body,null,k,.2);c.stroke();
    c.beginPath();for(let i=0;i<=180;i+=k)if(edge[i]>.01)disc(c,...g.at(i,.2+.8*edge[i]),g.r>90?1.6:1.1);paint(c,p.hot)
   },
   dots(p,g,spots,layers){
    // Each sample is a small eye. Older ones are dots.
    const c=p.c,big=g.r>90;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;
     c.beginPath();p.spread(g,spots,q,big?(now?3:2.6):2,(x,y)=>{c.moveTo(x,y);c.lineTo(x+.01,y)});
     c.globalAlpha=now?1:q.age*.9;c.lineWidth=now?(big?4.4:3):big?2:1.5;c.strokeStyle=now?p.halo('dust',g):p.b;c.stroke();
     if(now){c.lineWidth=big?1.7:1;c.strokeStyle=p.bg;c.stroke()}
    });
    c.globalAlpha=1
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
    const at=track(q),c=p.c;p.line2(...at(0),...at(1),p.sub,.8,.5);
    c.beginPath();for(let i=0;i<=8;i++)disc(c,...at(i/8),i%4?1.3:2.4);paint(c,p.sub,.9)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=track(q),u=(v+1)/2,[x,y]=at(u),c=p.c,col=q.kind==='corr'&&v<0?p.hot:p.a,len=hypot(q.x1-q.x0,q.y1-q.y0),k=8*max(1,round(len/48)),n=floor((abs(u-.5)-10/len)*k);
    c.beginPath();for(let i=1;i<=n;i++)disc(c,...at(.5+(u<.5?-i:i)/k),1.1+1.7*i/k/abs(u-.5));paint(c,col);
    bead(p,x,y,p.mini?5:6.5,p.ink,col)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,.8,.5)},
   live(p,z){
    z.steps(p.mini?7:9,'lens',({x,w,y,amp,lo,hi})=>{
     const c=p.c,u=max(hi,-lo),X=x+w/2;if(u<.004)return;
     const a=max(.8,hi*amp),b=max(.8,-lo*amp),col=p.tone(u**.7);
     for(const [k,kw,q] of [[1,.5,col],[.8,.36,mix(p,col,.3)],[.62,.24,mix(p,col,.55)],[.22,.1,p.ink]]){
      c.beginPath();c.ellipse(X,y,w*kw,max(.4,a*k),0,PI,TAU);c.ellipse(X,y,w*kw,max(.4,b*k),0,0,PI);paint(c,q)
     }
    }).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,s=p.mini?6:7.5,cols=round(b.w/s),rows=round(b.h/s),w=b.w/cols,h=b.h/rows;
    z.raster(b,[p.bg,...p.tones],cols,rows);
    // The ground leaves a ring of every cell.
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('rings',b.x,b.y,b.w,b.h,g=>{
     g.beginPath();
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=(i+.5)*w,y=(j+.5)*h,r=min(w,h)/2;g.rect(i*w,j*h,w,h);disc(g,x,y,r*.96);disc(g,x,y,r*.4)}
     g.fillStyle=p.bg;g.fill('evenodd')
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/22),5,8),m=cmp(round(b.w/14),10,24),dx=b.w*.1,rise=b.h*.5;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/m,y=b.y+rise+(b.h-rise-1)*row.u,col=mixRGB(p.bg,p.tone(.1+row.u*.62),.3+.7*row.u);
     const tops=Array.from({length:m},(_,i)=>{let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,row.v(k));return y-2-v*rise*.95});
     for(const [d,q] of [[0,col],[1.3,mix(p,col,.62)],[3.2,p.bg],[4.4,mix(p,col,.45)]]){c.beginPath();tops.forEach((t,i)=>lobe(c,x0+w*(i+.5),t+d,w*.56-d,y));paint(c,q)}
    }
   }
  },
  vol:{
   still(p,z){
    for(const t of z.tracks){p.c.drawImage(p.sprite('shut',t.w,t.h,(g,w,h)=>chain(p,w,h,z.up,false)),t.x,t.y,t.w,t.h);if(z.up)p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center');else p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:12,p.sub,'center')}
    const [a]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
     else if(a.h>9&&a.w>190)for(const t of z.tracks)p.disc(t.x+t.w*u,t.y+t.h+5,db%12?1.1:1.8,db>-7?p.hot:p.sub)
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const lit=p.sprite('open'+z.up,t.w,t.h,(g,w,h)=>chain(p,w,h,z.up,true));
     p.part(lit,t,t.body,t.peak,z.up,.42);p.part(lit,t,0,t.body,z.up);
     if(t.hold>0){const u=min(1,t.hold),col=t.hold>z.hot?p.hot:p.ink,r=min(7,(z.up?t.w:t.h)*.32);const [x,y]=z.up?[t.x+t.w/2,t.y+t.h*(1-u)]:[t.x+t.w*u,t.y+t.h/2];bead(p,x,y,r,col,col,2)}
    }
   }
  },
  loud:{
   still(p,z){const f=bloom(z);f.rings(p,f.n,i=>mix(p,p.sub,.72))},
   live(p,z){
    const {big}=z,f=bloom(z),lit=z.now*f.n;
    // The open rings are one picture. Only the ring that opens now is drawn anew.
    const col=i=>p.tone((i+.6)/f.n),d=2*f.r,k=floor(lit);
    if(lit>k)f.rings(p,lit,col,k);
    if(k)p.c.drawImage(p.sprite('open'+k,d,d,()=>bloom({big},f.r,f.r).rings(p,k,col)),f.x-f.r,f.y-f.r,d,d);
    // Over the open rings, or the target would vanish as soon as it is passed.
    if(z.goal!=null){const R=f.at(z.goal*f.n),w=f.r>40?1.6:1.2;p.ring(f.x,f.y,R,p.bg,w*2);p.ring(f.x,f.y,R,p.hot,w)}
    p.text(z.value,big.x,big.y+big.h*.54,p.fits('−88.8',f.x-f.r-big.x-10,big.h*.92),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.5);
    // The ground that the stacks rise out of, as in the spectrum.
    p.line2(z.b.x,z.end+.5,z.b.x+z.b.w,z.end+.5,p.sub,.8,.4);
    for(const q of z.cols){
     if(q.lo!=null&&q.hi!=null){
      // Lace on both sides. The middle stays plain for the number.
      const w=q.w*.68,m=q.w*.3;p.box(q.x-m,q.hi,2*m,q.lo-q.hi,p.b,0,.16);
      for(const y of [q.lo,q.hi])p.line2(q.x-m,y,q.x+m,y,p.b,1.3,.45);
      for(const x of [q.x-w,q.x+m])lace(p,[[x,q.hi],[x+w-m,q.hi]],[[x,q.lo],[x+w-m,q.lo]],9)
     }
    }
   },
   live(p,z){
    // Rosettes stand on each other. The stack rises out of the ground until its top is at the reading.
    const c=p.c,b=z.b,r=z.cols[0].w*.4,s=r*1.25;
    c.save();c.beginPath();c.rect(b.x,b.y-2,b.w,z.end-b.y+2);c.clip();
    for(const q of z.cols)if(q.v>.004)for(let i=floor((z.end-q.y)/s);i>=0;i--){
     const y=q.y+i*s,u=round(cmp((z.end-y-r)/b.h)*8);
     c.drawImage(p.sprite('rose'+(q.out?'!':u),2*r,2*r,(g,w)=>rose(p,w/2,q.out?p.hot:p.tone(u/8))),q.x-r,y,2*r,2*r)
    }
    c.restore();
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)bead(p,q.x,q.hold,4,p.ink,p.hot)
   }
  },
  tone:{
   still(p,z){
    const {b,band}=z,c=p.c,f=flower(z);
    if(!f){
     for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.5);
     for(const x of z.xs)p.disc(x,z.end,2,p.sub);
     if(band){lace(p,band.hi,band.lo,p.mini?12:17);p.line2(b.x,z.zero,b.x+b.w,z.zero,p.b,.8,.7)}
     return
    }
    const {cx,cy,r,rad,at}=f;
    c.strokeStyle=p.sub;c.lineWidth=.8;
    for(const y of [z.b.y,...z.ys]){c.beginPath();c.ellipse(cx,cy,rad(y)*f.k,rad(y),0,0,TAU);c.globalAlpha=y===z.b.y?.7:.3;c.stroke()}
    c.globalAlpha=1;
    if(band)f.belt(p,z,0);
    iris(p,cx,cy,r*.19);
    // Names stand round it on both sides, the scale stands in the gap at the top.
    c.beginPath();for(const i of [60,120])for(const e of [-1,1])disc(c,...at(i,r,e),2);paint(c,p.sub);
    const [a,q,w,o]=z.names;Object.assign(a,{x:cx,y:cy-r-8,align:'center'});Object.assign(o,{x:cx,y:cy+r+8,align:'center'});
    for(const [v,i] of [[q,60],[w,120]]){const [x,y]=at(i,r+8,1);z.names.push({text:v.text,x:2*cx-x,y,align:'right'});Object.assign(v,{x,y,align:'left'})}
    for(const [k,v] of z.scale.entries())Object.assign(v,{x:cx,y:cy-rad(z.ys[k]),align:'center'},rad(z.ys[k])*f.k*f.gap<max(7.5,3*v.text.length)&&{text:''})
   },
   live(p,z){
    const {b,pts,out,zero}=z,c=p.c,f=flower(z),n=f?f.n:max(6,round(b.w/18));
    // The tip in a row stands on the song in the middle of its part, where the line runs over it. A flower has no line:
    // there the tip is the farthest place from 0 in its part, so no peak is lost.
    const list=Array.from({length:n},(_,k)=>{
     let i=round(180*(k+.5)/n);
     if(f)for(let j=round(180*k/n);j<=round(180*(k+1)/n);j++)if(abs(pts[j][1]-zero)>abs(pts[i][1]-zero))i=j;
     return {y:pts[i][1],k,x:f?0:pts[i][0],o:!!(out&&out[i])}
    });
    if(f){
     // A flower that is round when the balance is right.
     const a=f.r*.23,W=(PI-2*f.gap)/n/2,s=max(.8,f.r/100),tips=list.map(v=>{const R=f.rad(v.y);return [f.ang(180*(v.k+.5)/n),R,min(W*R*1.04,(R-a)*.5),v.o]});
     // Drawn round the origin and widened there, so the petals follow the ellipse.
     const shape=(only,draw)=>{c.save();c.translate(f.cx,f.cy);c.scale(f.k,1);c.beginPath();for(const [t,R,w,o] of tips)if(only==null||o===only){draw(t,R,w);draw(-t,R,w)}c.restore()};
     for(const [d,q,only] of [[0,p.a,false],[0,p.hot,true],[1.7*s,p.bg],[3.4*s,mix(p,p.b,p.light?.5:.36),false],[3.4*s,mix(p,p.hot,p.light?.5:.36),true]]){shape(only,(t,R,w)=>petal(c,0,0,t,a,R-d,w-d));paint(c,q)}
     shape(null,(t,R,w)=>disc(c,(R-w)*sin(t),-(R-w)*cos(t),w*.2));paint(c,p.ink);
     if(z.band)f.belt(p,z,1);
     return
    }
    // Half eyes on the line of 0: above it is too much, below it too little.
    const w=b.w/n/2;
    for(const [k,h,q] of [[1,1,0],[.86,.86,p.bg],[.72,.72,1],[.3,.36,p.ink]])for(const o of typeof q==='string'?[2]:[0,1]){
     c.beginPath();
     for(const v of list)if(o===2||v.o===!!o){const H=v.y-zero;if(abs(H)<(q===p.ink?4:1)&&o===2)continue;c.moveTo(v.x+w*k*(H>0?1:-1),zero);c.ellipse(v.x,zero,w*k,max(.6,abs(H)*h),H>0?PI:0,PI,TAU)}
     paint(c,typeof q==='string'?q:q?mix(p,o?p.hot:p.a,p.light?.5:.36):o?p.hot:p.a)
    }
    p.stroke(pts.filter((q,i)=>i%3===0),p.bg,3,.6);p.stroke(pts,p.ink,1.2)
   },
   find(p,z,at){
    const f=flower(z);
    if(!f){const i=cmp(round((at.x-z.b.x)/z.b.w*180),0,180);return {i,rail:[z.X(i),z.b.y,z.X(i),z.end],spot:z.pts[i]}}
    const e=at.x<f.cx?-1:1,i=cmp(round((atan2(abs(at.x-f.cx)/f.k,f.cy-at.y)-f.gap)/(PI-2*f.gap)*180),0,180);
    return {i,rail:[...f.at(i,f.r*.24,e),...f.at(i,f.r,e)],spot:f.at(i,f.rad(z.pts[i][1]),e),top:f.cy-f.r-17}
   }
  },
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.5);if(z.goal!=null){p.c.setLineDash([.1,5]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,2,.9);p.c.setLineDash([])}},
   live(p,z){
    const c=p.c;
    // Swags hang on the momentary line, from one of its points to the next.
    for(const [k,al] of [[1,.6],[.55,.4]]){
     c.beginPath();
     for(const run of z.lines[0]){let a=0;for(let i=1;i<run.length;i++){if(run[i][0]-run[a][0]<13)continue;const j=round((i-a)*(1-k)/2),[x,y]=run[a+j],[X,Y]=run[i-j],d=(X-x)*1.5;c.moveTo(x,y);c.bezierCurveTo(x,min(z.end,y+d),X,min(z.end,Y+d),X,Y);a=i}}
     c.globalAlpha=al;c.lineWidth=1.1;c.strokeStyle=z.inks[0];c.stroke()
    }
    c.globalAlpha=1;
    z.lines.forEach((runs,k)=>{for(const run of runs)p.stroke(run,z.inks[k],1.6);const end=runs.at(-1)?.at(-1);if(end&&k)bead(p,min(end[0],z.x+z.w-5.5),end[1],5,z.inks[k],z.inks[k])})
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.35)},
   live(p,z){z.lines.forEach((pts,l)=>{const col=l?p.b:p.a;for(const [w,q] of [[13,mix(p,col,.55)],[10.4,p.bg],[7,mix(p,col,.25)],[4,p.bg],[1.6,p.ink]])p.stroke(pts,q,p.mini?w*.75:w)})}
  },
  // Two eyes whose iris widens with the level. The rings are the scale.
  vu:{
   layout(p,z){
    const m=p.mini,top=z.y+(m?24:36),h=z.y+z.h-(m?7:12)-top,r=max(4,min(h/2,z.w*.21,z.w*.27-(m?18:26)));
    z.own=true;z.tracks.forEach((t,l)=>Object.assign(t,{r,cx:z.x+z.w*(l?.76:.27),cy:top+h/2,rad:u=>r*(.42+.5*u)}))
   },
   still(p,z){
    for(const t of z.tracks){
     const c=p.c;c.beginPath();frill(c,t.cx,t.cy,t.r*.92,24,t.r*.075);c.strokeStyle=p.sub;c.lineWidth=.8;c.globalAlpha=.75;c.stroke();c.globalAlpha=1;
     for(const v of z.marks)p.ring(t.cx,t.cy,t.rad(z.at(v)),v?p.sub:p.ink,v?.7:1.3,v?.4:.95);
     p.text(t.name,t.cx-t.r-(p.mini?6:11),t.cy,p.mini?10:12,p.sub,'right')
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const R=t.rad(t.u),a=t.rad(0),d=R-a,over=t.v>0;
     if(t.u>0)for(const [k,q] of [[1,over?p.hot:p.a],[.86,p.bg],[.74,mix(p,p.a,over?.1:.35)],[.52,p.bg],[.42,p.tones[1]],[.2,p.bg]])p.disc(t.cx,t.cy,a+d*k,q);
     p.disc(t.cx,t.cy,a,p.bg);p.ring(t.cx,t.cy,a,p.b,1.2);
     if(t.u>0)p.ring(t.cx,t.cy,t.rad(z.zero),p.ink,1.3,.95);
     p.text(t.v< -160?'−∞':(t.v>0?'+':'')+num(t.v),t.cx,t.cy,max(9,t.r*.25),over?p.hot:p.ink,'center','read')
    }
   }
  },
  corr:{
   still(p,z){looks[15].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,r=min(big.h*.48,big.w*.15),x=big.x+big.w-r*1.7,y=big.y+big.h*.48,c=p.c;
    p.text(z.text,big.x,y,p.fits('+0.88',x-r*1.6-big.x-6,big.h*.8),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // One eye: open when both channels agree, half shut when they have nothing in common, shut when they oppose.
    const o=fit((1+v)/2),col=v<0?p.hot:p.a,w=r*1.5;
    const lid=(k,h)=>{c.beginPath();c.ellipse(x,y,w*k,max(.8,h),0,0,TAU)};
    lid(1,r*o);paint(c,col);lid(.94,r*o-2);paint(c,p.bg);lid(.86,r*o*.86-3);paint(c,mix(p,p.b,.45));lid(.78,r*o*.8-4);paint(c,p.bg);
    if(r*o>5){c.save();lid(.78,r*o*.8-4);c.clip();for(const [k,q] of [[.72,p.b],[.6,p.bg],[.52,p.tones[1]],[.36,p.bg],[.27,p.ink]])p.disc(x,y,r*k,q);c.restore()}
    looks[15].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const q=string(r);p.c.drawImage(p.sprite('pearl0',q.w,q.h,(g,w,h)=>pearls(p,w,h,mix(p,p.sub,.6),false)),q.x,q.y,q.w,q.h)}},
   live(p,z){for(const r of z.rows)if(r.v!=null){const q=string(r),col=r.i?p.b:p.a;p.part(p.sprite('pearl+'+r.i,q.w,q.h,(g,w,h)=>pearls(p,w,h,col,true)),q,0,r.v);bead(p,q.x+q.w*r.v,q.y+q.h/2,min(7,q.h*.5),p.ink,p.hot)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // What the filter takes: three rows of scallops stand on the curve like lace, up to 0 dB.
   const {pts,zero}=z,R=9,rows=[[],[],[]];let d=0;
   c.beginPath();c.moveTo(pts[0][0],zero);for(const q of pts)c.lineTo(q[0],max(zero,q[1]));c.lineTo(pts.at(-1)[0],zero);c.closePath();paint(c,p.a,.1);
   for(let i=1;i<pts.length;i++){
    const [u,v]=pts[i-1],[X,Y]=pts[i],l=hypot(X-u,Y-v);if(!l)continue;
    for(;d<l;d+=R){const k=d/l,n=rows.count=(rows.count||0)+1;rows.forEach((row,j)=>{if(n%2===j%2)row.push([u+(X-u)*k,v+(Y-v)*k,atan2(Y-v,X-u)])})}
    d-=l
   }
   // In a narrow notch there is no room for the outer rows.
   const clear=(X,Y)=>{let i=0,j=pts.length-1;while(j-i>1){const m=(i+j)>>1;pts[m][0]<X?i=m:j=m}return min(pts[i][1],pts[j][1])>Y};
   rows.forEach((row,j)=>{
    c.beginPath();
    for(const [X,Y,t] of row){const e=6+j*R*.95,cx=X+sin(t)*e,cy=Y-cos(t)*e;if(cy-R>zero&&clear(cx-R*(j?1.2:.6),cy)&&clear(cx+R*(j?1.2:.6),cy)){c.moveTo(cx-R*cos(t),cy-R*sin(t));c.ellipse(cx,cy,R,R*.95,t,PI,TAU)}}
    c.globalAlpha=[.8,.5,.28][j];c.strokeStyle=j%2?p.b:p.a;c.lineWidth=1.1;c.stroke()
   });
   c.globalAlpha=1;
   for(const [w,q] of [[9,p.bg],[7,p.a],[4.6,p.bg],[1.8,p.ink]]){c.strokeStyle=q;c.lineWidth=w;c.stroke(path)}
   c.setLineDash([.1,5]);p.line2(x,24,x,b.h,p.sub,1.8,.9);c.setLineDash([]);
   bead(p,x,y,12,p.a,p.ink,1.5);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // Tonal balance as a flower with a mirror axis: 20 Hz at the top, 20 kHz at the foot, the same on both sides. Not in a flat cell,
 // and not where it would fill less than half of the width.
 function flower({b,x,y,w,h}){
  const top=b.y-3,r=(y+h-3-top)/2-14;if(r<56||b.w<2*r+56||b.w>6.8*r)return null;
  const k=min(1.7,(b.w-70)/(2*r)),cx=x+w/2,cy=top+14+r,gap=.17,ang=i=>gap+(PI-2*gap)*i/180,at=(i,u,e)=>[cx+k*e*u*sin(ang(i)),cy-u*cos(ang(i))],rad=y=>r*(.24+.76*(b.y+b.h-y)/b.h);
  return {cx,cy,r,k,gap,ang,at,rad,n:round(r/8.5*(1+k)/2),
   // The target as a ring: a pale band under the petals, its two edges over them.
   belt(p,{band},over){
    const c=p.c,edge=(v,e)=>{const l=[];for(let i=0;i<181;i+=3)l.push(at(i,rad(v[i][1]),e));return l},all=[];
    for(const e of [-1,1]){const hi=edge(band.hi,e),lo=edge(band.lo,e);all.push(hi,lo);if(!over)polygon(c,[...hi,...lo.slice().reverse()],rgba(p.b,.24))}
    c.beginPath();for(const l of all)p.trace(l);c.lineWidth=1.3;c.strokeStyle=p.b;c.stroke()
   }
  }
 }
 // The limit of the sound is a diamond. Two petals stand on each of its sides, eight in all, rings inside each other.
 function blossom(p,{cx,cy,r}){
  const c=p.c,w=r*Math.SQRT1_2/2,m=r*Math.SQRT1_2,s=max(1,r/90);
  for(const [k,q] of [[1,p.a],[1-2*s/w,p.bg],[.8,mix(p,p.b,.35)],[.8-1.6*s/w,p.bg],[.5,mix(p,p.a,.5)],[.5-1.5*s/w,p.bg]]){
   if(k<=0)continue;c.beginPath();
   for(let i=0;i<4;i++){const t=PI/4+i*PI/2,X=sin(t),Y=-cos(t);for(const e of [-1,1]){const x=cx+X*m-Y*e*w,y=cy+Y*m+X*e*w;c.moveTo(x,y);c.ellipse(x,y,w*k,w*.84*k,t,PI,TAU);c.closePath()}}
   paint(c,q)
  }
  c.beginPath();for(let i=0;i<4;i++){const t=PI/4+i*PI/2,X=sin(t),Y=-cos(t);for(const e of [-1,1])disc(c,cx+X*(m+w*.2)-Y*e*w,cy+Y*(m+w*.2)+X*e*w,w*.09)}paint(c,p.ink);
  const box=u=>[[cx,cy-r*u],[cx+r*u,cy],[cx,cy+r*u],[cx-r*u,cy],[cx,cy-r*u]];
  polygon(c,box(1),p.bg);p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.35);p.line2(cx,cy-r,cx,cy+r,p.sub,.8,.35);
  p.stroke(box(1),p.ink,1.4)
 }
 // The middle of the dial: an eye with a round-edged iris.
 function iris(p,x,y,r){
  const c=p.c;
  p.disc(x,y,r,p.bg);c.beginPath();frill(c,x,y,r*.82,12,r*.2,0,true);disc(c,x,y,r*.84);paint(c,p.a);
  c.beginPath();frill(c,x,y,r*.7,12,r*.16,0,true);disc(c,x,y,r*.72);paint(c,p.bg);
  c.beginPath();for(let i=0;i<12;i++)disc(c,x+r*.62*sin(TAU*i/12),y-r*.62*cos(TAU*i/12),r*.1);paint(c,p.b);
  for(const [k,q] of [[.44,p.hot],[.35,p.bg],[.25,p.ink]])p.disc(x,y,r*k,q)
 }
 function rose(p,r,col){
  const c=p.c;
  for(const [k,h,q] of [[1,.17,col],[.91,.14,p.bg],[.8,.12,mix(p,col,.5)]]){c.beginPath();frill(c,r,r,r*(k-h),12,r*h,0,true);disc(c,r,r,r*(k-h)+.4);paint(c,q)}
  for(const [k,q] of [[.56,p.bg],[.47,col],[.33,p.bg],[.22,p.ink]])p.disc(r,r,r*k,q)
 }
 // A band of lace between two edges: scallops hang from the upper and stand on the lower one.
 function lace(p,hi,lo,size){
  const c=p.c,x0=hi[0][0],w=hi.at(-1)[0]-x0,n=max(2,round(w/size)),a=w/n,at=(e,x)=>{const u=cmp((x-x0)/w*(e.length-1),0,e.length-1),i=min(e.length-2,floor(u));return e[i][1]+(e[i+1][1]-e[i][1])*(u-i)};
  polygon(c,[...hi,...lo.slice().reverse()],rgba(p.b,.16));
  for(const [k,al] of [[1,.95]]){
   c.beginPath();
   for(let i=0;i<n;i++){
    const l=x0+i*a+a*(1-k)/2,r=l+a*k,m=(l+r)/2,d=min(a*.5,(at(lo,m)-at(hi,m))*.46)*k*1.33;
    c.moveTo(l,at(hi,l));c.bezierCurveTo(l,at(hi,l)+d,r,at(hi,r)+d,r,at(hi,r));
    c.moveTo(l,at(lo,l));c.bezierCurveTo(l,at(lo,l)-d,r,at(lo,r)-d,r,at(lo,r))
   }
   c.strokeStyle=p.b;c.lineWidth=1;c.globalAlpha=al;c.stroke()
  }
  c.globalAlpha=1;c.beginPath();
  for(let i=0;i<n;i++){const m=x0+(i+.5)*a,h=at(lo,m)-at(hi,m),d=min(a*.25,h*.15),q=min(1.5,h*.09);disc(c,m,at(hi,m)+d,q);disc(c,m,at(lo,m)-d,q)}
  paint(c,p.b);p.stroke(hi,p.b,1.3);p.stroke(lo,p.b,1.3)
 }
 // The rosette beside the number opens ring by ring.
 function bloom({big},X,Y){
  const n=5,r=min(big.h*.5,big.w*.25),x=X??big.x+big.w-r-min(18,big.w*.04),y=Y??big.y+big.h*.52,at=u=>r*(.1+.9*u/n);
  return {n,r,x,y,at,rings(p,lit,col,from=0){
   const c=p.c;
   for(let i=Math.ceil(lit)-1;i>=from;i--){
    const u=min(1,lit-i),R=at(i)+(at(i+1)-at(i))*u,k=6+i*3,h=R*PI/k*.62;
    for(const [d,q] of [[0,col(i)],[r*.055,p.bg]]){c.beginPath();frill(c,x,y,R-h-d*.7,k,h-d*.3,i%2/2,true);disc(c,x,y,R-h-d*.7+.3);paint(c,q)}
   }
   if(lit>0)p.disc(x,y,r*.05,p.ink)
  }}
 }
 function string(r){const h=min(20,r.h*.32);return {x:r.x,w:r.w,h,y:r.y+r.h*.88-h}}
 // Pearls that grow along their string.
 function pearls(p,w,h,col,lit){
  const c=p.c,list=[];let x=0;
  while(x<w){const r=h*(.16+.34*x/w);if(x+2*r>w)break;list.push([x+r,r]);x+=2*r+1}
  const k=w/(x-1);for(const q of list)q[0]*=k;
  p.line2(0,h/2,w,h/2,col,.8,.7);
  for(const [k,q] of lit?[[1,col],[.68,p.bg],[.42,mix(p,col,.2)]]:[[1,col],[.8,p.bg]]){c.beginPath();for(const [X,r] of list)disc(c,X,h/2,r*k);paint(c,q)}
 }
})();
