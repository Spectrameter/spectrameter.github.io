'use strict';
// Spiral. Everything is a current: ribbons that swell and thin out, and all of them turn the same way.
looks[16]=(()=>{
 const {PI,sin,cos,min,max,round,hypot,acos,floor}=Math,TAU=PI*2,face='Optima,"Avenir Next","Helvetica Neue",sans-serif',wide='"Skia-Regular_Light-Extended",Skia,Optima,"Avenir Next","Helvetica Neue",sans-serif';
 const TWIST=.85,INNER=.13; // how far an arm turns between the middle and the rim, in radians; where the arms begin
 const hump=u=>sin(PI*fit(u))**.75;
 // Adds a ribbon along `pts` to the path. w(u) is how wide it is at u of its way.
 const ribbon=(c,pts,w)=>{
  const n=pts.length;if(n<2)return;const back=[];
  for(let i=0;i<n;i++){
   const a=pts[i?i-1:0],b=pts[i<n-1?i+1:i],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1,k=w(i/(n-1))/2,x=-dy/d*k,y=dx/d*k,[X,Y]=pts[i];
   i?c.lineTo(X-x,Y-y):c.moveTo(X-x,Y-y);back.push([X+x,Y+y])
  }
  for(let i=n-1;i>=0;i--)c.lineTo(...back[i]);c.closePath()
 };
 // The same points as a soft curve, with fewer of them.
 const soft=(c,q,on)=>{on?c.lineTo(...q[0]):c.moveTo(...q[0]);for(let i=1;i<q.length-1;i++)c.quadraticCurveTo(q[i][0],q[i][1],(q[i][0]+q[i+1][0])/2,(q[i][1]+q[i+1][1])/2);c.lineTo(...q.at(-1))};
 const flow=(p,pts,w,col,al=1)=>{const c=p.c;c.globalAlpha=al;c.beginPath();ribbon(c,pts,typeof w==='function'?w:u=>w*hump(u));c.fillStyle=col;c.fill();c.globalAlpha=1};
 const dim=(p,col,u=.6)=>mixRGB(col,p.bg,u);
 // An arm of the whirl that reaches radius b at angle t (clockwise from the top), coming from radius a.
 const arm=(cx,cy,t,a,b,R,twist=TWIST,n=12)=>Array.from({length:n+1},(_,i)=>{const q=a+(b-a)*i/n,s=t-twist*(b-q)/R;return [cx+q*sin(s),cy-q*cos(s)]});
 // The eye: a small whirl. It marks a place.
 const eye=(p,x,y,r,col=p.ink,n=3)=>{
  if(!(r>0))return;
  p.c.drawImage(p.sprite('eye'+col+n,r*2,r*2,g=>{
   p.disc(r,r,r,p.bg);g.beginPath();for(let i=0;i<n;i++)ribbon(g,arm(r,r,TAU*i/n,r*.04,r*.97,r,2.5,16),u=>r*.62*sin(PI*min(1,u*.93+.05))**.8);
   g.fillStyle=col;g.fill()
  }),x-r,y-r,r*2,r*2)
 };
 // Half a wave from x0 to x1, drawn on from (x0, y). Its top is exactly at (xm, y+h), whatever the shape of the cell.
 const swell=(c,x0,xm,x1,y,h)=>{const a=xm-x0,b=x1-xm;c.bezierCurveTo(x0+a*.33,y+h*.51,xm-a*.36,y+h,xm,y+h);c.bezierCurveTo(xm+b*.36,y+h,x1-b*.33,y+h*.51,x1,y)};
 const line=(x0,y0,x1,y1,sway=0,n=20)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return [x0+(x1-x0)*u,y0+(y1-y0)*u+sway*sin(u*TAU)]});
 // Two strands laid round each other, `len` long and `t` thick, in the colours of the level.
 const rope=(p,w,h,up,ink)=>{
  const c=p.c,len=up?h:w,t=up?w:h,n=max(3,round(len/(t*1.25))),step=len/n,W=t*.5,box={x:0,y:0,w,h},at=(s,d)=>up?[t/2+d,len-s]:[s,t/2+d];
  const strand=(i,k,from,to,wide)=>{
   const e=(i+k)%2?1:-1;
   ribbon(c,Array.from({length:23},(_,j)=>{const u=from+(to-from)*j/22;return at(step*(i+u),e*(t-W*.8)/2*cos(PI*u))}),wide)
  };
  const lit=mix=>ink?dim(p,p.sub,.7+mix*.3):p.ladder('rope'+up,box,mix,!up);
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
  c.beginPath();for(let i=0;i<n;i++)strand(i,i%2?1:0,0,1,()=>W*.74);c.fillStyle=lit(.62);c.fill();
  // The strand that rises lies on top and wraps round both edges.
  for(const [more,col] of [[3,p.bg],[0,lit(0)]]){c.beginPath();for(let i=-1;i<=n;i++)strand(i,i%2?0:1,-.24,1.24,u=>(W+more)*hump(u)+more*.2);c.fillStyle=col;c.fill()}
  c.restore()
 };
 const waters=new Map();
 const drift=()=>energy[tick]?.t||0;
 // A current that curls up: round (x,y) from angle `a` (0 = right, turning towards e), first at radius R, after `hold` ever closer to the middle.
 const curl=(x,y,R,a,e,turns,hold=0,n=max(56,round(R*1.6)))=>Array.from({length:n+1},(_,i)=>{const s=turns*TAU*i/n,q=R*(1-.86*max(0,(s-hold)/(turns*TAU-hold))**.85);return [x+q*cos(a+e*s),y+q*sin(a+e*s)]});
 // Two of them back to back in a half circle of radius r. They touch its base, its axis, and its arc at L and R.
 const twin=(cx,cy,r,turns,k=1)=>[-1,1].map(e=>{const R=r*(Math.SQRT2-1),q=curl(cx+e*R,cy-R,R*k,e>0?PI:0,e,turns,PI*.75);return k<1?q:[[cx+e*r*.012,cy],[cx+e*r*.006,cy-R*.5],...q]});
 // In the half the currents part at MONO and fall to both sides, so none of them reaches under the base.
 // They leave the middle side by side and curl outwards: the arm that ends at radius b in direction t has the direction t*(1-.88*(1-q/b)) at radius q.
 const plume=(g,t,a,b,to=b,n=12)=>Array.from({length:n+1},(_,i)=>{const q=a+(to-a)*i/n,s=t*(1-.88*(1-q/b));return [g.cx+q*sin(s),g.cy-q*cos(s)]});
 // The small pair in the middle, on a half disc of the ground.
 const crest=(p,x,y,r)=>p.c.drawImage(p.sprite('crest',2*r+4,r+4,(c,w)=>{
  const X=w/2,Y=r+2;c.beginPath();c.arc(X,Y,r+1.5,PI,TAU);c.closePath();c.fillStyle=p.bg;c.fill();
  c.beginPath();for(const q of twin(X,Y,r,r<8?1.1:1.6))ribbon(c,q,u=>r*.17*(1-u)**.6+.5);c.fillStyle=p.a;c.fill()
 }),x-r-2,y-r-2,2*r+4,r+4);
 // Colours of the current from the middle to the arc. The magenta stays with the blades: at the base it would look like a sun.
 const cool=(p,g)=>p.sheet('cool',g.cx-g.r*1.1,g.cy-g.r*1.1,g.r*2.2,g.r*2.2,(q,w)=>{
  const v=q.createRadialGradient(w/2,w/2,g.r*INNER,w/2,w/2,g.r);[p.tones[0],p.a,p.a,p.tones[3]].forEach((s,i)=>v.addColorStop([0,.4,.66,1][i],s));fill(q,0,0,w,w,v)
 },'no-repeat');
 return {
  type:{title:[face,500,1.12,.5],note:[face,500,1.06,.2],figure:[wide,300,.96,0],read:[face,500,1.1,.2]},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.5);
    const c=p.c;c.beginPath();for(const q of xs)ribbon(c,[[q.x-1.7,end+4.9],[q.x-.6,end+2.8],[q.x,end]],u=>2.2*(1-u)+.4);c.fillStyle=p.sub;c.fill()
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(z.hold){c.setLineDash([7,4]);for(const q of z.hold)p.stroke(q,p.sub,1.1,.9);c.setLineDash([])}
    if(pts){
     // The faint ground takes every fifth point, and there the lowest neighbour, so it never stands out over the line.
     c.beginPath();c.moveTo(pts[0][0],end);for(let i=0;i<pts.length;i+=5){let y=pts[i][1];for(let j=max(0,i-2);j<min(pts.length,i+3);j++)if(pts[j][1]>y)y=pts[j][1];c.lineTo(pts[i][0],y)}c.lineTo(pts.at(-1)[0],end);c.closePath();c.fillStyle=p.ladder('deep',b,.76);c.fill();
     // Four currents run under the line. Each follows its outline, lower than the one above, and they cross.
     const N=cmp(round(b.w/23),20,28),q=under(p,pts,b,N),t=drift()*.55,H=i=>end-q[i][1],turns=cmp(b.w/190,1.5,4.5)*TAU/N;
     if(z.lit)c.globalCompositeOperation='destination-out'; // a strong note lights the ground, not the currents over it
     [[.74,.32,p.a,.36],[.47,.3,p.b,.52],[.3,.26,p.a,.58],[.14,.2,p.b,.68]].forEach(([mid,wide,col,mix],k)=>{
      const up=[],low=[];
      for(let i=0;i<q.length;i++){
       const h=H(i),a=i*turns-k*1.7-t,y=h*(mid+.09*sin(a*.8+.6)),w=h*wide*(.5+.5*sin(a))**1.5+1.1;
       up.push([q[i][0],end-min(h*.96,y+w/2)]);low.push([q[i][0],end-max(.5,y-w/2)])
      }
      c.beginPath();soft(c,up);soft(c,low.reverse(),true);c.closePath();c.fillStyle=dim(p,col,p.light?mix*.8:mix);c.fill()
     });c.globalCompositeOperation='source-over';
     p.stroke(pts,z.paint||p.ink,m?1.15:1.45)
    }
    if(z.other){p.stroke(z.other,p.bg,3.4,.8);p.stroke(z.other,p.hot,1.6)}
   },
   sign(p,z){eye(p,...z.at,p.mini?5:7.5)}
  },
  space:{ring:true,rim:.09,mark:.84,
   // Half a whirl is a pair: the base line rolls up at both ends like the head of an Ionic column, and the same two curls stand in the middle, small, and behind the sound, large.
   half:{rim:.1,
    still(p,g){
     const {cx,cy,r}=g,c=p.c,small=p.mini||r<70,inner=g.view===1?0:INNER,n=small?8:16;
     c.beginPath();for(const q of twin(cx,cy,r*.985,small?1.2:1.9))ribbon(c,q,u=>r*.02*(1-u)**.45*(.5+.5*sin(PI*min(1,u*1.3+.05)))+.6);
     if(!small)for(const [k,w] of [[.9,.011],[.81,.006]])for(const q of twin(cx,cy,r*.985,1.75,k))ribbon(c,q,u=>r*w*hump(u)+.5);
c.globalAlpha=p.light?.18:.22;c.fillStyle=p.sub;c.fill();c.globalAlpha=1;
     for(const u of small?[.5]:[.25,.5,.75])p.ring(cx,cy,r*(inner+(1-inner)*u),p.sub,.7,u===.5?.5:.26,PI,TAU);
     // Blades climb the arc from both sides and grow towards MONO.
     c.beginPath();
     for(const e of [-1,1])for(let i=0;i<n;i++){const u=(i+1)/n,t=e*PI/2*(1-u+.35/n),l=r*(.055+.04*u);ribbon(c,Array.from({length:12},(_,j)=>{const v=j/11,q=r*1.008+l*v**1.5,s=t+e*PI/2/n*1.5*(1-v);return [cx+q*sin(min(PI/2,Math.abs(s))*e),cy-q*cos(min(PI/2,Math.abs(s)))]}),v=>r*(.017+.013*u)*sin(PI*v**.7)+.3)}
     c.fillStyle=dim(p,p.b,.34);c.fill();
     p.ring(cx,cy,r,p.sub,small?1:1.2,.95,PI,TAU);
     // The base line, and its two volutes just outside the arc.
     const V=r*.06,D=p.mini?1:1.4;
     c.beginPath();for(const e of [-1,1])ribbon(c,[[cx,cy+D],[cx+e*r*.5,cy+D],[cx+e*r,cy+D],...curl(cx+e*(r+V*1.15),cy+D-V,V,PI/2,-e,small?1.1:1.7)],u=>(p.mini?1.4:2.8)*(1-u)**.35+.5);c.fillStyle=p.sub;c.fill();
     if(inner)crest(p,cx,cy,r*INNER)
    },
    live(p,g,body,edge){
     const c=p.c,n=g.r>70?47:35,half=PI/2/n*1.3,row=[[],[]];
     p.sectors(body,n).forEach((s,i)=>{if(s.u>.01)row[i%2].push([(s.i-90)*g.turn,g.r*(INNER+(1-INNER)*s.u)])});
     c.fillStyle=dim(p,p.a,.72);c.fill(p.outline(g,body,INNER));
     row.forEach((list,k)=>{
      c.beginPath();for(const [t,R] of list)ribbon(c,plume(g,t,g.r*INNER*.9,R,R,g.r>110?14:9),u=>R*half*(1-u)**.55*(.3+1.1*u)+.5);
      c.fillStyle=k?cool(p,g):dim(p,p.a,.4);c.fill()
     });
     if(edge){const q=p.outline(g,edge,INNER);c.strokeStyle=p.ink;c.lineWidth=1;c.globalAlpha=.75;c.stroke(q);c.globalAlpha=1}
     crest(p,g.cx,g.cy,g.r*INNER)
    },
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?2:3,put=(from,to,w)=>{
      c.beginPath();
      for(let j=0;j<=180;j+=k){let i=j;for(let e=j+1;e<=180&&e<j+k;e++)if(to[e]>to[i])i=e;const a=from?from[i]:0,b=to[i],t=(i-90)*g.turn;if(b-a<.004)continue;
       // Each part follows the arm that ends at the peak, so the two parts of a ray are one line.
       const R=g.r*(INNER+(1-INNER)*max(b,edge[i])),A=g.r*(INNER+(1-INNER)*a),B=g.r*(INNER+(1-INNER)*b);
       plume(g,t,A,R,B,7).forEach((q,m)=>c[m?'lineTo':'moveTo'](...q))}
      c.lineWidth=w
     };
     const w=g.r>90?1.7:1.2;c.lineCap='butt';
     if(past){put(edge,past,.9);c.globalAlpha=.4;c.strokeStyle=p.b;c.stroke();c.globalAlpha=1}
     put(body,edge,w);c.strokeStyle=dim(p,p.a,.45);c.stroke();
     put(null,body,w*1.2);c.strokeStyle=cool(p,g);c.stroke();c.lineCap='round';crest(p,g.cx,g.cy,g.r*INNER)
    },
    dots(p,g,spots,layers){
     const c=p.c,{cx,cy,r}=g,s=r>90?1:.7;
     layers.forEach((q,i)=>{
      const now=i===layers.length-1,l=(now?4.2:3)*s;c.beginPath();
      p.spread(g,spots,q,(now?3.4:3)*s,(x,y)=>{const X=(x-cx)/r,Y=(y-cy)/r,d=hypot(X,Y)||1e-6,T=.7*Math.atan2(X,-Y),a=X/d-T*Y,b=Y/d+T*X,k=l/hypot(a,b);c.moveTo(x-a*k,y-b*k);c.lineTo(x+a*k,min(cy,y+b*k))});
      c.lineCap='butt';c.lineWidth=(now?1.9:1.2)*s;c.globalAlpha=now?1:q.age;c.strokeStyle=now?cool(p,g):p.b;c.stroke()
     });
     c.globalAlpha=1;c.lineCap='round'
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,n=r>60?36:24;
    if(plane){iris(p,cx,cy,r);return}
    // The rim is the mouth of the whirl: each blade leaves the measuring circle along the current.
    c.beginPath();for(let i=0;i<n;i++)ribbon(c,arm(cx,cy,TAU*(i+1)/n,r*1.006,r*1.07,r,4.6,9),u=>r*.024*sin(PI*u**.6)+.3);c.fillStyle=dim(p,p.b,.38);c.fill();
    p.ring(cx,cy,r,p.sub,.9,.8);
    c.beginPath();for(let i=0;i<12;i++)ribbon(c,arm(cx,cy,TAU*i/12,r*INNER*.6,r,r,TWIST,20),u=>(i%3?1.4:2.6)*hump(u)+.3);c.globalAlpha=.36;c.fillStyle=p.sub;c.fill();c.globalAlpha=1;
    for(const u of [.25,.5,.75])p.ring(cx,cy,r*(INNER+(1-INNER)*u),p.sub,.7,.32)
   },
   live(p,g,body,edge){
    const c=p.c,n=g.r>70?47:35,half=PI/n*1.25,row=[[],[]];
    // A blade ends at its measured angle and radius; on its way there it runs along with the arms of the dial.
    p.sectors(body,n).forEach((s,i)=>{if(s.u>.01)row[i%2].push([(s.i-90)*g.turn,g.r*(INNER+(1-INNER)*s.u)])});
    c.fillStyle=dim(p,p.a,.72);c.fill(p.outline(g,body,INNER));
    row.forEach((list,k)=>{
     c.beginPath();for(const [t,R] of list)ribbon(c,arm(g.cx,g.cy,t,g.r*INNER*.75,R,g.r,TWIST,g.r>110?14:8),u=>R*half*(1-u)**.55*(.25+1.1*u)+.5);
     c.fillStyle=k?p.halo('cur',g,0,.1):dim(p,p.b,.12);c.fill()
    });
    if(edge){const q=p.outline(g,edge,INNER);c.strokeStyle=p.ink;c.lineWidth=1;c.globalAlpha=.75;c.stroke(q);c.globalAlpha=1}
    eye(p,g.cx,g.cy,g.r*INNER*1.05,p.a)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3,put=(from,to,w)=>{
     c.beginPath();
     for(let j=0;j<=180;j+=k){let i=j;for(let e=j+1;e<=180&&e<j+k;e++)if(to[e]>to[i])i=e;const a=from?from[i]:0,b=to[i];if(b-a<.004)continue;
      const pts=arm(g.cx,g.cy,(i-90)*g.turn,g.r*(INNER+(1-INNER)*a),g.r*(INNER+(1-INNER)*b),g.r,TWIST,7);c.moveTo(...pts[0]);for(const q of pts)c.lineTo(...q)}
     c.lineWidth=w
    };
    if(past){put(edge,past,.9);c.globalAlpha=.4;c.strokeStyle=p.b;c.stroke();c.globalAlpha=1}
    put(null,body,g.r>90?1.7:1.2);c.strokeStyle=p.halo('cur',g,0,.1);c.stroke();
    put(body,edge,g.r>90?1.7:1.2);c.strokeStyle=p.hot;c.stroke();eye(p,g.cx,g.cy,g.r*INNER*1.05,p.a)
   },
   dots(p,g,spots,layers){
    const c=p.c,{cx,cy,r}=g,s=r>90?1:.7;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,l=(now?4.2:3)*s;c.beginPath();
     // Each sample is a short streak along the arm that passes through it.
     p.spread(g,spots,q,(now?3.4:3)*s,(x,y)=>{const X=(x-cx)/r,Y=(y-cy)/r,d=hypot(X,Y)||1e-6,a=X/d-TWIST*Y,b=Y/d+TWIST*X,k=l/hypot(a,b);c.moveTo(x-a*k,y-b*k);c.lineTo(x+a*k,y+b*k)});
     c.lineCap='butt';c.lineWidth=(now?1.9:1.2)*s;c.globalAlpha=now?1:q.age;c.strokeStyle=now?p.halo('dust',g,0,0):p.b;c.stroke()
    });
    c.globalAlpha=1;c.lineCap='round'
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();
     for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.7;c.lineWidth=now?1:.8;c.strokeStyle=now?p.a:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],len=hypot(q.x1-q.x0,q.y1-q.y0),c=p.c;
    c.beginPath();for(const e of [0,1])ribbon(c,line(...at(e?1:0),...at(.5)),u=>2.4*(1-u)**.8+.7);c.fillStyle=p.sub;c.globalAlpha=.75;c.fill();c.globalAlpha=1;
    const [x,y]=at(.5),up=q.x0===q.x1;up?p.line2(x-5,y,x+5,y,p.sub,1.2):p.line2(x,y-5,x,y+5,p.sub,1.2)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],col=q.kind==='corr'&&v<0?p.hot:q.kind==='corr'?p.a:p.b;
    flow(p,line(...at(.5),...at((v+1)/2),0,8),u=>1+u*(p.mini?3.4:5),col);eye(p,...at((v+1)/2),p.mini?5.5:7.5)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,.8,.3)},
   live(p,z){
    const a=p.c.getTransform().a,unit=max(1,round(a))/a,u=round((p.mini?20:30)/unit);
    z.strip(['braid',u].join(),o=>{
     const c=p.c;
     for(let l=0;l<2;l++){
      const y=z.lanes[l];
      // The measured contour, faint, and in it two ribbons that touch its edge in turn and cross between.
      c.beginPath();z.contour(o,l);c.fillStyle=dim(p,p.a,.8);c.fill();
      for(let i=floor((o.first+o.from)/u);i*u<o.first+o.cols;i++){
       const s=i*u-o.first,x0=o.at(s),x1=o.at(s+u);
       // Each touches the loudest point of its stretch where it was measured.
       for(const [up,col] of [[~i&1,p.b],[i&1,p.a]]){
        let v=0,at=s+u/2;for(let k=max(0,s);k<min(o.cols,s+u);k++){const q=up?o.hi(k,l):-o.lo(k,l);if(q>v){v=q;at=k}}
        const xm=o.at(s+u*cmp((at-s)/u,.42,.58)),H=max(.7,v*z.amp),e=up?-1:1;
        c.beginPath();c.moveTo(x0-.7,y+e*.6);swell(c,x0-.7,xm,x1+.7,y+e*.6,e*(H-.6));c.lineTo(x1-.7,y-e*.6);swell(c,x1-.7,xm,x0+.7,y-e*.6,e*(H-max(1.4,H*.4)+.6));c.closePath();c.fillStyle=col;c.fill()
       }
      }
     }
    },1,u).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,rows=round(b.h/(p.mini?4:4.6));
    z.raster(b,[dim(p,p.tones[0],.86),dim(p,p.tones[0],.4),...p.tones.slice(1,4)],round(b.w/(p.mini?4:4.6)),rows);
    // The picture shows through the gaps between streamlines.
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('strands',b.x,b.y,b.w,b.h,g=>{
     const gap=b.h/rows*2,n=ceil(b.w/7);g.beginPath();
     for(let k=-3;k<rows/2+4;k++)ribbon(g,Array.from({length:n+1},(_,i)=>[b.w*i/n,k*gap+b.h*.035*sin(i/n*TAU*1.6+k*.21)+b.h*.02*sin(i/n*TAU*3.1-k*.33)]),u=>gap*(.12+.09*sin(u*TAU*2.2+k*.5)));
     g.fillStyle=p.bg;g.fill()
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/15),5,10),m=36,dx=b.w*.14,rise=b.h*.52;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=b.w-dx,y=b.y+rise+(b.h-rise-1)*row.u,v=Array.from({length:m},(_,i)=>{let q=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)q=max(q,row.v(k));return q});
     // A ribbon hangs from the measured edge; the cloth under it hides the rows behind.
     const top=v.map((q,i)=>[x0+w*i/(m-1),y-2-q*rise*.98]),col=mixRGB(p.bg,row.j%2?p.b:p.a,.3+.7*row.u);
     c.beginPath();soft(c,top);c.lineTo(x0+w,y);c.lineTo(x0,y);c.closePath();c.fillStyle=mixRGB(p.bg,col,.2);c.fill();
     c.beginPath();soft(c,top);soft(c,top.map(([x,t],i)=>[x,t+min(y-t,1.4+(y-t)*(.3+.26*sin(i*.42+row.j*1.1)))]).reverse(),true);c.closePath();c.fillStyle=col;c.fill()
    }
   }
  },
  vol:{
   still(p,z){
    for(const t of z.tracks){p.c.drawImage(p.sprite('rope0'+z.up,t.w,t.h,(g,w,h)=>rope(p,w,h,z.up,1)),t.x,t.y,t.w,t.h);if(z.up)p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center');else p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:12,p.sub,'center')}
    marks(p,z)
   },
   live(p,z){
    for(const t of z.tracks){
     const lit=p.sprite('rope'+z.up,t.w,t.h,(g,w,h)=>rope(p,w,h,z.up));
     p.part(lit,t,t.body,t.peak,z.up,.45);p.part(lit,t,0,t.body,z.up);
     if(t.hold>0){const u=min(1,t.hold),r=min(9,(z.up?t.w:t.h)*.46),col=t.hold>z.hot?p.hot:p.ink;z.up?eye(p,t.x+t.w/2,t.y+t.h*(1-u),r,col):eye(p,t.x+t.w*u,t.y+t.h/2,r,col)}
    }
   }
  },
  loud:{
   still(p,z){const s=coil(z);flow(p,s.path(0,1),s.w,dim(p,p.sub,.78));if(z.goal!=null)eye(p,...s.at(z.goal),5,p.hot)},
   live(p,z){
    const {big}=z,s=coil(z);
    if(z.now>.01){flow(p,s.path(0,z.now),u=>s.w(u*z.now),p.sheet('coil',s.cx-s.R*1.2,s.cy-s.R*1.2,s.R*2.4,s.R*2.4,(g,w)=>{const v=g.createRadialGradient(w/2,w/2,s.R*.1,w/2,w/2,s.R);p.tones.forEach((q,i)=>v.addColorStop(i/4,q));fill(g,0,0,w,w,v)},'no-repeat'));if(z.goal!=null)eye(p,...s.at(z.goal),5,p.hot);eye(p,...s.at(z.now),s.R*.2)}
    p.text(z.value,big.x-1,big.y+big.h*.54,p.fits('−88.8',s.cx-s.R*1.1-big.x-12,big.h*.86),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.5);p.line2(z.b.x,z.end,z.b.x+z.b.w,z.end,p.sub,1,.5)},
   live(p,z){
    const c=p.c,b=z.b,girth=(q,y)=>{const u=(z.end-y)/b.h;return min(q.w*.95,b.h*.52)*(.3+.7*u**.8)*(1+.07*sin(u*17+q.i*2))/2};
    // Water that turns: rings that hang from the measured level and narrow towards the foot. First what lies behind.
    for(const back of [1,0])for(const out of [false,true]){
     let any=false;c.beginPath();
     for(const q of z.cols){
      if(q.v<.004||!!q.out!==out)continue;any=true;
      const step=max(7,b.h/15);
      for(let y=q.y,j=0;y<z.end-5;y+=step,j++){
       // Leaning rings: the lean is what turns. Their highest point stays on the level. However wide they are, a gap stays under each.
       const G=girth(q,y),e=min(G*.2,(z.end-y)*.4),T=-.13,Y=y+hypot(G*sin(T),e*cos(T)),x=q.x+G*.05*sin(j*1.3),X=G*cos(T),S=G*sin(T);
       if(back){c.moveTo(x-X,Y-S);c.ellipse(x,Y,G,e,T,PI,TAU);c.ellipse(x,Y+.4,G,e*.8,T,TAU,PI,true)}
       else{c.moveTo(x+X,Y+S);c.ellipse(x,Y,G,min(e*.62+step*.75,max(.1,z.end-Y-G*.1)),T,0,PI);c.ellipse(x,Y,G,e*.62,T,PI,0,true)}
       c.closePath()
      }
     }
     if(any){c.fillStyle=out?back?dim(p,p.hot,.5):p.hot:p.ladder('whirl',b,back?.5:0);c.fill()}
    }
    for(const q of z.cols){
     const w=min(q.w*.95,b.h*.52);
     if(q.lo!=null&&q.hi!=null){
      // The goal is an eddy that the column should reach into.
      const W=w*.68;c.beginPath();for(const [y,e] of [[q.hi,1],[q.lo,-1]])ribbon(c,line(q.x-W,y,q.x+W,y,0,12),u=>3*hump(u)+.3);
      for(const e of [-1,1])ribbon(c,[[q.x+e*W,q.lo],[q.x+e*W*1.08,(q.lo+q.hi)/2],[q.x+e*W,q.hi]],u=>1.6*hump(u)+.3);c.fillStyle=p.sub;c.fill()
     }
     if(q.hold!=null&&q.hold<z.end-2)eye(p,q.x,q.hold,5)
    }
   }
  },
  // A river between two banks. The song is the line in its middle; the water beside it makes way and floods the bank with it.
  tone:{
   still(p,z){
    const {b,band,end}=z,c=p.c;
    if(band){
     const top=max(b.y,z.y+(p.mini?31:36)),land=p.light?dim(p,p.a,.74):dim(p,p.a,.8),path=(q,y)=>{polygon(c,[[b.x,y],...q,[b.x+b.w,y]],land)};path(band.hi,top);path(band.lo,end);
     // Lines of height on the land, as on a map.
     c.save();c.beginPath();c.rect(b.x,top,b.w,end-top);c.clip();
     for(const [q,e] of [[band.hi,-1],[band.lo,1]])for(const d of [5,12,21])p.stroke(p.calm(q,b,40,4).map(([x,y],i)=>[x,y+e*(d+d*.3*sin(i*.35+d))]),p.a,.9,.42-d*.012);
     c.restore();
     for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.ink,1,.1);
     p.stroke(band.hi,p.a,1.5);p.stroke(band.lo,p.a,1.5)
    }else for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.5);
    c.beginPath();for(const x of z.xs)ribbon(c,[[x-1.5,end+3.4],[x-.5,end+2],[x,end]],u=>2*(1-u)+.4);c.fillStyle=p.sub;c.fill()
   },
   live(p,z){water(p,z,z.pts,()=>{
    const {b,pts,out,band,end}=z,c=p.c,m=p.mini,n=46,rows=6,at=i=>min(180,i*4),deep=m?6:9;
    const calm=Array.from({length:n},(_,i)=>{let y=0,k=0;for(let j=max(0,at(i)-5);j<=min(180,at(i)+5);j++){y+=pts[j][1];k++}return y/k});
    const side=[-1,1].map(e=>calm.map((y,i)=>{const edge=band?(e<0?band.hi:band.lo)[at(i)][1]:e<0?max(b.y,z.y+(m?32:36)):end;return e<0?min(edge,y-deep):max(edge,y+deep)}));
    // Six currents on each side, the wide ones near the line, the last along the bank.
    [[0,p.a,.3],[1,p.b,.34]].forEach(([odd,col,mix])=>{
     c.beginPath();
     side.forEach((bank,e)=>{for(let k=odd;k<rows;k+=2){
      const up=[],low=[];
      for(let i=0;i<n;i++){const x=pts[at(i)][0],y=calm[i],d=bank[i]-y,u=(k+.75)/(rows+.2),w=min(9,Math.abs(d)/rows)*(.44+.3*sin(i*.21+k*1.9+e*2.4))/2+.25;up.push([x,y+d*u-w]);low.push([x,y+d*u+w])}
      soft(c,up);soft(c,low.reverse(),true);c.closePath()
     }});
     c.fillStyle=dim(p,col,mix);c.fill()
    });
    p.stroke(pts,p.bg,m?4.4:5.4);p.stroke(pts,p.ink,m?1.7:2.1);
    if(!out)return;
    // Where it runs over a bank it takes the colour of the warning, and so does the water it drives before it.
    const runs=[];for(let i=0;i<181;){if(!out[i]){i++;continue}let j=i;while(j<181&&out[j]===out[i])j++;if(j-i>1)runs.push([i,j,out[i]]);i=j}
    c.beginPath();for(const [i,j] of runs)ribbon(c,pts.slice(max(0,i-1),j+1),u=>(m?2.6:3.4)*sin(PI*fit(u))**.5+.8);c.fillStyle=p.hot;c.fill();
    c.beginPath();for(const [i,j,e] of runs)for(const d of [3.4,6.2])if(j-i>7){const q=[];for(let k=i;k<j;k+=3){const u=(k-i)/(j-1-i);q.push([pts[k][0],pts[k][1]-e*(m?d*.8:d)*sin(PI*u)**.6])}if(q.length>2)soft(c,q)}
    c.strokeStyle=p.hot;c.lineWidth=m?.9:1.2;c.stroke()
   })}
  },
  // A street of eddies: the measured line rolls up into one whirl after another, and they drift away with it.
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.5);if(z.goal!=null)flow(p,line(z.b.x,z.goal,z.b.x+z.b.w,z.goal),2.2,p.hot,.9)},
   live(p,z){
    const c=p.c,{b,end}=z,now=frames[tick].t,r=min(p.mini?9:13,b.h*.16),n=round(b.w/(r*2.25)),step=12/n,rows=[[],[]];
    // Each leaves the line, rolls in under it and keeps its place in time, so it moves with the line.
    for(let j=floor(now/step);j>(now-12)/step+.4;j--){
     const x=b.x+b.w-(now-j*step)*b.w/12,run=z.lines[0].find(q=>q[0][0]<=x-r&&q.at(-1)[0]>=x+r*.6);if(!run||x<b.x+r*1.5)continue;
     let i=0;while(run[i][0]<x-r*1.5&&i<run.length-1)i++;
     const from=i,path=[];let top=run[i][1];for(let k=i;k<run.length&&run[k][0]<x+r*.8;k++)if(run[k][0]>x-r*.8)top=max(top,run[k][1]);
     if(top+r*2>end)continue;
     for(let k=from;k<run.length&&run[k][0]<x;k+=2){const u=fit((run[k][0]-x)/(r*1.5)+1);path.push([run[k][0],max(run[k][1]+3*u,run[k][1]+(top+1-run[k][1])*u*u*(3-2*u))])}
     const m=path.length+5;for(let k=1;k<=34;k++){const a=k/34*TAU*1.45,q=r*(1-.84*k/34);path.push([x+q*sin(a),top+r-q*cos(a)])}
     // Smooth past the joint, or the line would bend sharply into the whirl.
     for(let k=0;k<6;k++)for(let a=1;a<m;a++)path[a][1]=(path[a-1][1]+2*path[a][1]+path[a+1][1])/4;
     rows[j&1].push(path)
    }
    rows.forEach((list,k)=>{c.beginPath();for(const q of list)ribbon(c,q,u=>r*.36*sin(PI*min(1,u*.85+.02))**1.1+.5);c.fillStyle=dim(p,p.a,k?.5:.22);c.fill()});
    for(const run of z.lines.flat())p.stroke(run,p.bg,3.6);
    z.lines.forEach((runs,k)=>{for(const run of runs)p.stroke(run,z.inks[k],k?1.7:2);const end=runs.at(-1)?.at(-1);if(end&&k)eye(p,min(end[0],z.x+z.w-6),end[1],5.5,z.inks[k])})
   }
  },
  scope:{
   // Still water: a line that swells towards its middle.
   still(p,z){const c=p.c,{x,w}=z.b;c.fillStyle=p.sub;c.globalAlpha=.4;for(const y of z.lanes){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+w/2,y-3,x+w,y);c.quadraticCurveTo(x+w/2,y+3,x,y);c.fill()}c.globalAlpha=1},
   live(p,z){
    const c=p.c;
    z.lines.forEach((pts,l)=>{
     // The trace and the same trace a moment later are the two edges of a ribbon. It opens from the first point.
     const y=z.lanes[l],few=pts.filter((_,i)=>i%3===0||i===pts.length-1),n=few.length,lag=max(2,round(n*.045)),q=few.map(([x,v],i)=>[x,v+(y+(few[max(0,i-lag)][1]-y)*.72-v)*min(1,i/lag/2)]);
     c.beginPath();p.trace(few);for(let i=n-1;i>=0;i--)c.lineTo(...q[i]);c.closePath();c.fillStyle=l?p.b:p.a;c.globalAlpha=.42;c.fill();c.globalAlpha=1;
     p.stroke(pts,l?p.b:p.a,p.mini?1.4:1.9)
    })
   }
  },
  vu:{
   // Two turbines side by side. The blades light up round the wheel as far as the level.
   layout(p,z){
    z.own=true;const {x,y,w,h}=z,top=y+(p.mini?28:34),H=y+h-top-(p.mini?6:10),R=min(H*.54,w*.25-(p.mini?17:20));
    // In a narrow cell they stand one above the other like two gears, which leaves room for larger ones.
    let S=H*.5;while(S>R&&hypot(w-42-S*1.8,H-S*1.8)<S*1.86)S--;
    if(S>R*1.15){z.tracks.forEach((t,l)=>Object.assign(t,{cx:l?x+w-18-S*.9:x+24+S*.9,cy:l?top+H-S*.9:top+S*.9,R:S,tight:true}));return}
    z.tracks.forEach((t,l)=>Object.assign(t,{cx:x+w*(l?.75:.25),cy:top+R+(H-R*1.82)*.5,R}))
   },
   still(p,z){for(const t of z.tracks){wheel(p,t,z,0);const k=t.R+6;for(const v of t.tight?[]:t.R>44?[-20,-10,-5,0,3]:[-20,0]){const a=sweep(z.at(v));p.text(num(v,0),t.cx+k*sin(a),t.cy-k*cos(a),p.mini?9:10,v>=0?p.ink:p.sub,'center')}p.text(t.name,t.cx,t.cy+t.R*.72,p.mini?10:12,p.sub,'center')}},
   live(p,z){
    for(const t of z.tracks){
     if(t.u>0)wheel(p,t,z,t.u);
     p.text(t.v< -160?'−∞':(t.v>0?'+':'')+num(t.v),t.cx,t.cy,t.R*.3,t.v>0?p.hot:p.ink,'center','read')
    }
   }
  },
  corr:{
   still(p,z){looks[16].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,size=p.fits('+0.88',big.w*.45,big.h*.62),y=big.y+big.h*.5,R=min(big.h*.5,big.w*.2),x=big.x+big.w*.76;
    p.text(z.text,big.x,y,size,v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // Two arms of one whirl: one arm when both channels agree, opposite each other when they do not. cos(angle) = correlation.
    p.ring(x,y,R,p.sub,.8,.5);
    [[acos(cmp(v,-1,1)),p.b],[0,p.a]].forEach(([d,col])=>flow(p,arm(x,y,d,R*.05,R*.97,R,3.6,30),u=>R*.42*sin(PI*min(1,u*.93+.05))**.7,col,.92));
    p.disc(x,y,max(1.6,R*.06),p.ink);
    looks[16].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){const c=p.c;for(const r of z.rows){const y=r.y+r.h*.74;flow(p,line(r.x,y,r.x+r.w,y),1.6,p.sub,.6);c.beginPath();for(let i=0;i<=4;i++){const x=r.x+r.w*i/4;ribbon(c,[[x-1.6,y+5],[x,y],[x+1.6,y-5]],u=>1.8*hump(u)+.4)}c.fillStyle=p.sub;c.fill()}},
   live(p,z){
    // A swell that has run itself out where the reading is.
    for(const r of z.rows)if(r.v>.01){
     const y=r.y+r.h*.74,L=r.w*r.v,A=min(13,r.h*.2),n=max(16,round(L/1.8)),turns=max(1,round(L/34));
     flow(p,Array.from({length:n+1},(_,i)=>{const u=i/n;return [r.x+L*u,y-A*(1-u)**.8*sin(u*turns*TAU)]}),u=>1+A*.62*(1-u)**.7*(.6+.4*cos(u*turns*TAU*2))*min(1,u*turns*2.5),r.i?p.b:p.a);eye(p,r.x+L,y,min(8,r.h*.16))
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // The current turns the rest away: streamlines above the curve, fainter the farther they are.
   const few=z.pts.filter((_,i)=>i%8===0||i===z.pts.length-1);
   const taken=new Path2D(path);taken.lineTo(b.w,z.zero);taken.lineTo(0,z.zero);taken.closePath();c.globalAlpha=p.light?.1:.13;c.fillStyle=p.a;c.fill(taken);
   [[.2,.62,p.a],[.42,.5,p.b],[.64,.36,p.a],[.84,.24,p.b]].forEach(([f,al,col],k)=>{
    const h=([,y],i)=>max(0,y-z.zero)*.2*(.4+.24*sin(i*.16+k*1.7))+.2,Y=q=>q[1]+(z.zero-q[1])*f;
    c.beginPath();soft(c,few.map((q,i)=>[q[0],Y(q)-h(q,i)]));soft(c,few.map((q,i)=>[q[0],Y(q)+h(q,i)]).reverse(),true);c.closePath();c.globalAlpha=al*(p.light?.6:.55);c.fillStyle=col;c.fill()
   });
   c.strokeStyle=p.bg;c.lineWidth=9;c.globalAlpha=.8;c.stroke(path);c.globalAlpha=1;
   // One ribbon in three widths, the wider ones shorter: it thins out towards both ends.
   for(const [w,e] of [[1.4,0],[3,.08],[4.6,.2],[6.4,.36]]){const v=c.createLinearGradient(0,0,b.w,0),o=rgba(p.a,0);if(e){v.addColorStop(max(0,e-.05),o);v.addColorStop(e+.05,p.a);v.addColorStop(.95-e,p.a);v.addColorStop(min(1,1.05-e),o)}c.strokeStyle=e?v:p.a;c.lineWidth=w;c.stroke(path)}
   flow(p,Array.from({length:21},(_,i)=>[x+5*sin(i/20*TAU)*(1-i/20),b.h+(20-b.h)*i/20]),3.4,p.b,.9);
   eye(p,x,y,13);p.ring(x,y,13,p.a,1.2);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.92);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // Four blades, all bent the same way, close on the square in which everything that can sound lies.
 // Their inner edges are its sides; each runs out past the next one.
 function iris(p,cx,cy,r){
  const c=p.c,q=[[0,-1],[1,0],[0,1],[-1,0]],inside=([x,y])=>Math.abs(x-cx)+Math.abs(y-cy)<=r*1.001;
  c.beginPath();for(let i=0;i<16;i++){const a=arm(cx,cy,TAU*i/16,0,r,r,2.1,44).filter(inside);ribbon(c,a,u=>(i%2?1:2)*hump(u)+.35)}c.globalAlpha=.42;c.fillStyle=p.sub;c.fill();c.globalAlpha=1;
  q.forEach(([x,y],i)=>{
   const [X,Y]=q[(i+1)%4],dx=X-x,dy=Y-y,nx=dy*Math.SQRT1_2,ny=-dx*Math.SQRT1_2,at=(u,h)=>[cx+r*(x+dx*u+nx*h),cy+r*(y+dy*u+ny*h)];
   c.beginPath();c.moveTo(...at(0,0));c.lineTo(...at(1,0));
   c.quadraticCurveTo(...at(1.06,.004),...at(1.115,.062));c.bezierCurveTo(...at(1.0,.06),...at(.88,.118),...at(.62,.1));c.bezierCurveTo(...at(.36,.08),...at(.16,.022),...at(0,0));c.closePath();
   c.fillStyle=dim(p,i%2?p.b:p.a,.12);c.fill()
  });
  p.stroke([...q,q[0]].map(([x,y])=>[cx+r*x,cy+r*y]),p.ink,1.5);
  p.line2(cx,cy-r,cx,cy+r,p.sub,.8,.5);p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.5)
 }
 // How high the water stands in n columns: the mean of the measured points in each, a little evened out.
 function under(p,pts,b,n){
  const N=pts.length,q=new Float32Array(n);
  for(let k=0;k<n;k++){const i=floor(N*k/n),e=floor(N*(k+1)/n);let y=0;for(let j=i;j<e;j++)y+=pts[j][1];q[k]=y/(e-i)}
  return Array.from(q,(_,i)=>{let y=0,w=0;for(let j=max(0,i-2);j<=min(n-1,i+2);j++){const k=3-Math.abs(i-j);y+=max(q[i],q[j])*k;w+=k}return [i?i===n-1?b.x+b.w:b.x+b.w*(i+.5)/n:b.x,y/w]})
 }
 // The tonal balance moves slowly. It is painted on a sheet of its own, anew once the line has moved by a third
 // of a point, which is about a tenth of a decibel.
 function water(p,z,line,paint){
  const c=p.c,m=c.getTransform(),{b}=z,X=floor(m.a*(b.x-4)+m.e),Y=floor(m.d*(b.y-4)+m.f),W=ceil(m.a*(b.w+8))+1,H=ceil(m.d*(b.h+8))+1;
  const key=[p.tag,W,H,m.a,m.d,m.e-X,m.f-Y,z.band&&audition.info.turn].join();let q=waters.get(z.id);
  if(!q)waters.set(z.id,q={el:document.createElement('canvas'),line:[]});
  if(q.key!==key||line.some((at,i)=>Math.abs(at[1]-q.line[i][1])>.35)){
   if(q.el.width!==W||q.el.height!==H){q.el.width=W;q.el.height=H}
   const g=q.el.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);g.setTransform(m.a,0,0,m.d,m.e-X,m.f-Y);p.on(g,paint);q.key=key;q.line=line
  }
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(q.el,X,Y);c.restore()
 }
 function ceil(v){return Math.ceil(v)}
 function marks(p,z){
  const [a]=z.tracks,c=p.c;
  for(const db of z.marks){
   const u=z.at(db);
   if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
   else if(a.h>9&&a.w>190)for(const t of z.tracks){c.beginPath();ribbon(c,[[t.x+t.w*u-1.4,t.y+t.h+7],[t.x+t.w*u,t.y+t.h+2]],u=>2*(1-u)+.4);c.fillStyle=db>-7?p.hot:p.sub;c.fill()}
  }
 }
 // The spiral beside the number winds up with the loudness.
 function coil({big}){
  const R=min(big.h*.5,big.w*.17),cx=big.x+big.w-R*1.05-min(18,big.w*.05),cy=big.y+big.h*.52,turns=2.35;
  const at=u=>{const a=(u-1)*turns*TAU+PI*.72,r=R*(.1+.9*u);return [cx+r*sin(a),cy-r*cos(a)]};
  return {R,cx,cy,at,w:u=>R*.23*(.25+.75*u)*min(1,(1.004-u)*14)**.5,path:(a,b)=>{const n=max(20,round((b-a)*cmp(R*2.4,96,128)));return Array.from({length:n+1},(_,i)=>at(a+(b-a)*i/n))}}
 }
 function sweep(u){return (-.375+.75*u)*TAU}
 // n blades round the wheel, lit as far as u. The last one is as bright as it is reached.
 function wheel(p,t,z,u){
  const n=30,s=t.R*2,img=k=>p.sprite('wheel'+k,s,s,g=>{for(let i=0;i<n;i++){const v=(i+.5)/n;g.beginPath();ribbon(g,arm(s/2,s/2,sweep(v)+.12,t.R*.46,t.R*.86,t.R,1.15,14),u=>t.R*.083*sin(PI*u**1.35)**.8+.4);g.fillStyle=k?v>z.zero?p.hot:p.tone(v/z.zero*.72):dim(p,p.sub,.76);g.fill()}});
  const c=p.c,x=t.cx-t.R,y=t.cy-t.R;
  if(!u){c.drawImage(img(0),x,y,s,s);return}
  c.save();c.beginPath();c.moveTo(t.cx,t.cy);c.arc(t.cx,t.cy,t.R,sweep(0)-PI/2-.7,sweep(u)-PI/2);c.closePath();c.clip();c.drawImage(img(1),x,y,s,s);c.restore();
  // The needle is a blade too: its tip stands at the reading.
  flow(p,arm(t.cx,t.cy,sweep(u),t.R*.42,t.R*.9,t.R,.5,10),u=>1.2+2.6*(1-u),p.ink)
 }
})();
