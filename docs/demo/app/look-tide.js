'use strict';
// Tide. A woodblock print: flat blues cut by thin lines, foam along every edge, one sun and one boat.
// The sun never gets rays.
design(7,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,floor,abs,acos}=Math,TAU=PI*2,serif='Cochin,Palatino,Georgia,serif',hand='"Iowan Old Style",Palatino,Georgia,serif';
 // The printing blocks for each ground. sea runs from what lies right under the foam to the deep.
 const blocks=[
  {foam:tinge('#f8ebcc'),sea:[tinge('#2c86a5'),tinge('#1e668c'),tinge('#174d70'),tinge('#113a57')],cut:tinge('#a5d4d0'),sky:tinge('#17394f'),line:tinge('#f8ebcc'),sun:tinge('#ff8a61'),moon:tinge('#ffe3b0'),alarm:[tinge('#ff8a61'),tinge('#d96a49'),tinge('#a34f3f')]},
  {foam:tinge('#fffaee'),sea:[tinge('#14385a'),tinge('#1d5c87'),tinge('#2b86a3'),tinge('#84b7b6')],cut:tinge('#f7ebd0'),sky:tinge('#eddcb6'),line:tinge('#102f49'),sun:tinge('#cf3d1e'),moon:tinge('#cf3d1e'),alarm:[tinge('#c33a1c'),tinge('#dc6a47'),tinge('#efae90')]}],hue=p=>blocks[+p.light];
 const rnd=i=>{const v=sin(i*12.9898+4.1)*43758.5453;return v-floor(v)};
 // Curves through the points instead of corners.
 const smooth=(c,pts)=>{
  c.lineTo(...pts[0]);
  for(let i=1;i<pts.length-1;i++)c.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);
  c.lineTo(...pts[pts.length-1])
 };
 const ripple=(c,x0,x1,y,amp,len,at=0)=>{for(let x=x0;x<=x1+.01;x+=min(3,max(1,x1-x0)))c[x===x0?'moveTo':'lineTo'](x,y+amp*sin((x+at)*TAU/len))};
 // The sky of the print: long bars that start thin and end thick.
 const bars=(p,x0,x1,ys,thick,seed=1)=>{
  ys.forEach((y,i)=>{
   const a=x0+(x1-x0)*rnd(i*3+seed)*.5,e=a+(x1-a)*(.45+.55*rnd(i*5+seed)),h=thick*(.55+.6*rnd(i*7+seed));
   p.line2(x0,y,x1,y,hue(p).sky,1);p.box(a,y-h/2,e-a,h,hue(p).sky,h/2)
  })
 };
 // The sea: lines that swell and rest, w wide around x.
 const water=(p,x0,x1,y0,y1,gap,col,al=1)=>{
  const c=p.c;c.beginPath();
  for(let y=y0,i=0;y<=y1;y+=gap,i++){
   const cut=(x1-x0)*(.04+.14*rnd(i+9)),far=(x1-x0)*(.04+.14*rnd(i+31));ripple(c,x0+cut,x1-far,y,gap*.17,gap*7,i*gap*4.3)
  }
  c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=max(.8,gap*.17);c.stroke();c.globalAlpha=1
 };
 // The great wave, w wide and h high, with its foot on y. `t` runs along the back from the foot to the claw.
 const cube=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d};
 const back=[[0,0,.17,.07,.2,.56,.35,.87],[.35,.87,.43,1.04,.64,1.05,.76,.78]],belly=[[1,0,.66,.05,.47,.27,.5,.5],[.5,.5,.53,.71,.68,.73,.8,.54]];
 const along=(q,t)=>{const s=q[t<.5?0:1],u=t<.5?t*2:t*2-1;return [cube(s[0],s[2],s[4],s[6],u),cube(s[1],s[3],s[5],s[7],u)/.985]};
 const wave=(p,x,y,w,h,{sea=hue(p).sea,lines=5,foam=true,cut=hue(p).cut,line=hue(p).line}={})=>{
  const c=p.c,at=([u,v])=>[x+w*(u-.5),y-h*v],run=(q,a,b,n=14)=>Array.from({length:n+1},(_,i)=>at(along(q,a+(b-a)*i/n))),mid=k=>Array.from({length:15},(_,i)=>{
   const a=along(back,i/14),e=along(belly,i/14);return at([a[0]+(e[0]-a[0])*k,a[1]+(e[1]-a[1])*k])
  });
  const shape=(k,col)=>{c.beginPath();smooth(c,k?mid(k):run(back,0,1));smooth(c,run(belly,1,0));c.closePath();c.fillStyle=col;c.fill()};
  shape(0,sea[0]);shape(.34,sea[1]);shape(.68,sea[2]);
  if(lines){c.beginPath();for(let i=1;i<=lines;i++){const q=mid(i/(lines+1));c.moveTo(...q[0]);smooth(c,q)}c.strokeStyle=cut;c.lineWidth=max(.7,min(w,h)*.014);c.globalAlpha=.8;c.stroke();c.globalAlpha=1}
  if(foam){
   // Foam sits on the inside of the crest, so the top of the wave stays where it was measured.
   const n=11,r=min(w*.055,h*.1),spots=Array.from({length:n},(_,i)=>{
    const t=.42+.57*i/(n-1),[u,v]=at(along(back,t)),[a,b]=at(along(back,t-.02)),d=Math.hypot(u-a,v-b)||1,k=r*(.72+.5*rnd(i+3));return [u-(v-b)/d*k*.95,v+(u-a)/d*k*.95,k]
   });
   c.beginPath();for(const [u,v,k] of spots){c.moveTo(u+k,v);c.arc(u,v,k,0,TAU)}c.fillStyle=hue(p).foam;c.fill()
  }
  c.beginPath();c.moveTo(...at(along(back,0)));smooth(c,run(back,0,1));c.strokeStyle=line;c.lineWidth=max(.9,min(w,h)*.016);c.stroke()
 };
 const boat=(p,x,y,s,col=p.ink)=>{
  const c=p.c,k=hue(p);
  c.beginPath();c.moveTo(x-s*.06,y-s*1.02);c.quadraticCurveTo(x-s*.18,y-s*.55,x-s*.5,y-s*.3);c.lineTo(x-s*.06,y-s*.26);c.closePath();
  c.moveTo(x+s*.05,y-s*.98);c.quadraticCurveTo(x+s*.38,y-s*.62,x+s*.4,y-s*.3);c.lineTo(x+s*.05,y-s*.26);c.closePath();c.fillStyle=k.foam;c.fill();c.strokeStyle=col;c.lineWidth=max(.6,s*.055);c.stroke();
  c.beginPath();c.moveTo(x-s*.62,y-s*.18);c.quadraticCurveTo(x,y-s*.06,x+s*.62,y-s*.2);c.quadraticCurveTo(x+s*.36,y+s*.14,x,y+s*.12);c.quadraticCurveTo(x-s*.4,y+s*.12,x-s*.62,y-s*.18);c.fillStyle=col;c.fill()
 };
 // The sun is printed with a few cuts through it.
 const sun=(p,x,y,r,cuts=0)=>{
  const c=p.c,k=hue(p);p.disc(x,y,r,k.moon);
  if(cuts){c.beginPath();for(let i=1;i<cuts;i++){const d=-r+2*r*i/cuts,w=Math.sqrt(max(0,r*r-d*d));c.moveTo(x-w,y+d);c.lineTo(x+w,y+d)}c.strokeStyle=p.bg;c.globalAlpha=.28;c.lineWidth=max(.6,r*.035);c.stroke();c.globalAlpha=1}
 };
 // The lowest point of every `step`, and every point where the line is steep, so that a narrow peak is filled up to its tip.
 const lows=(pts,step)=>{
  const out=[];
  for(let i=0;i<pts.length;i+=step){
   let q=pts[i],top=q[1];const e=min(pts.length,i+step);for(let j=i+1;j<e;j++){if(pts[j][1]>q[1])q=pts[j];top=min(top,pts[j][1])}
   if(q[1]-top>7)for(let j=i;j<e;j++)out.push(pts[j]);else out.push(q)
  }
  return out
 };
 // The water that lies under every part of the measured line, never above it.
 const under=(pts,b,n,reach)=>{
  const N=pts.length,low=[];
  for(let k=0;k<n;k++){const i0=floor(N*k/n),i1=max(i0+1,floor(N*(k+1)/n));let y=0;for(let i=i0;i<i1;i++)y=max(y,pts[i][1]);low.push(y)}
  return low.map((v,i)=>{let s=0,w=0;for(let j=-reach;j<=reach;j++){const k=reach+1-abs(j);s+=low[cmp(i+j,0,n-1)]*k;w+=k}return [b.x+b.w*(i+.5)/n,max(v,s/w)]})
 };
 const place=q=>u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
 return {
  type:{title:[hand,700,1.12,.1,'italic','Aa'],note:[serif,400,1.16,.2],figure:[serif,400,1,-1],read:[serif,700,1.2,.2]},
  paper(p,s){
   // The grain of the block.
   const c=p.c;c.beginPath();
   for(let y=s.y+9,i=0;y<s.y+s.h;y+=13+9*rnd(i),i++){const a=s.x+s.w*rnd(i+s.w)*.7;ripple(c,a,min(s.x+s.w,a+s.w*(.2+.5*rnd(i+50))),y,1.1,170,i*37)}
   c.strokeStyle=hue(p).sky;c.lineWidth=.8;c.globalAlpha=p.light?.5:.55;c.stroke();c.globalAlpha=1
  },
  title(p,v,x,y,size){p.text(v.replace(' / dBFS',''),x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    bars(p,b.x,b.x+b.w,ys.map(q=>q.y),p.mini?2.4:4,3);
    for(const q of xs)p.line2(q.x,end+1,q.x,end+5,p.sub,1,.8)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c,k=hue(p);
    if(z.hold){c.setLineDash([1,4]);for(const q of z.hold)p.stroke(q,p.sub,1.5,.9);c.setLineDash([])}
    if(pts){
     const n=cmp(round(b.w/(m?12:17)),14,64),foot=()=>{c.lineTo(b.x+b.w,end+2);c.lineTo(b.x,end+2);c.closePath()};
     // The lowest point of every step is enough for the foam: the line itself covers its edge.
     c.beginPath();p.trace(lows(pts,max(1,round(pts.length/b.w*1.5))));
     foot();c.fillStyle=k.foam;c.fill();
     const top=under(pts,b,n,2),deep=under(pts,b,n,7);top[0][0]=deep[0][0]=b.x;top[n-1][0]=deep[n-1][0]=b.x+b.w;
     const at=(s,o)=>top.map(([x,y],i)=>{const u=end-(y*(1-o)+deep[i][1]*o),foam=min(m?6:9,2.5+u*.085);return [x,end-max(0,u-foam)*s]});
     // The foam hangs into the water in small scallops.
     const skin=at(1,0);c.beginPath();c.moveTo(...skin[0]);
     for(let i=1;i<n;i++)c.quadraticCurveTo((skin[i-1][0]+skin[i][0])/2,(skin[i-1][1]+skin[i][1])/2+(m?2.5:3+3.5*rnd(i)),...skin[i]);
     foot();
     if(z.lit){c.globalCompositeOperation='destination-out';c.fill();c.globalCompositeOperation='source-over'} // a strong note lights the foam, not the water under it
     else{
     c.fillStyle=k.sea[0];c.fill();
     [[.74,.35],[.5,.7],[.27,1]].forEach(([s,o],i)=>{c.beginPath();smooth(c,at(s,o));foot();c.fillStyle=k.sea[i+1];c.fill()});
     c.beginPath();for(const [s,o] of m?[[.87,.2],[.62,.5],[.38,.85]]:[[.87,.2],[.62,.52],[.38,.85],[.15,1]]){const q=at(s,o);c.moveTo(...q[0]);smooth(c,q)}
     c.strokeStyle=k.cut;c.globalAlpha=p.light?.85:.5;c.lineWidth=m?.8:1;c.stroke();c.globalAlpha=1
     }
     p.stroke(pts,z.paint||k.line,m?1.2:1.6)
    }
    if(z.other){p.stroke(z.other,p.bg,3.6,.8);p.stroke(z.other,p.hot,1.6)}
   },
   // On the pale foam a pale sun does not show.
   sign(p,{at:[x,y],alone}){const r=(p.mini?3.4:5)+(alone?1.4:0);p.disc(x,y,r+1.6,p.bg);p.disc(x,y,r,hue(p).sun)}
  },
  space:{ring:false,rim:.07,mark:.8,
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,k=hue(p),half=[];
    if(plane){sail(p,g);return}
    c.save();c.beginPath();c.arc(cx,cy,r,PI,TAU);c.clip();
    bars(p,cx-r,cx+r,Array.from({length:8},(_,i)=>cy-r*(.1+.115*i)),r*.04,2);c.restore();
    p.ring(cx,cy,r,p.ink,1.3,1,PI,TAU);
    for(const u of [.25,.5,.75])p.ring(cx,cy,r*u,p.sub,.8,.38,PI,TAU);
    c.beginPath();for(let i=0;i<=180;i+=15){const s=i%90===45?1.055:1.03;c.moveTo(...g.at(i,1));c.lineTo(...g.at(i,s))}c.strokeStyle=p.ink;c.lineWidth=1.1;c.stroke();
    // The sea in front, as deep as there is room.
    const [x0,x1]=coast(g),low=min(cy+r*(g.deep?.2:.62),g.y+g.h-(g.tall?80:g.bare?p.mini?26:40:p.mini?24:34)),gap=max(3.6,r*.05);
    if(low-cy>5)shore(p,g,x0,x1,cy,low,gap);
    p.line2(x0,cy,x1,cy,p.ink,1.7)
   },
   live(p,g,body,edge){
    const c=p.c,k=hue(p),soft=(d,reach)=>d.map((v,i)=>{let s=0,w=0;for(let j=-reach;j<=reach;j++){const q=reach+1-abs(j);s+=d[cmp(i+j,0,180)]*q;w+=q}return min(v,s/w)});
    c.fillStyle=k.foam;c.fill(p.outline(g,body));
    const a=soft(body,3),e=soft(body,8);
    [[a,.9],[a,.7],[e,.5],[e,.3]].forEach(([d,s],i)=>{c.fillStyle=k.sea[i];c.fill(p.outline(g,d,0,s))});
    const cuts=new Path2D();for(const [d,s] of [[a,.8],[e,.6],[e,.4]])cuts.addPath(p.outline(g,d,0,s));
    c.strokeStyle=k.cut;c.lineWidth=.9;c.globalAlpha=p.light?.85:.5;c.stroke(cuts);c.globalAlpha=1;
    c.strokeStyle=k.line;c.lineWidth=1.3;c.stroke(p.outline(g,body));
    if(edge){c.strokeStyle=p.ink;c.lineWidth=1;c.globalAlpha=.55;c.setLineDash([5,3]);c.stroke(p.outline(g,edge));c.setLineDash([]);c.globalAlpha=1}
    // The sun stands over the place the sound comes from.
    let s=0,w=0,m=0;for(let i=0;i<=180;i++){const u=body[i]**2;s+=i*u;w+=u;m+=u*(1-2*g.dirs[i][0]**2)}
    // A sound out of phase has no such place: the sun has set and only the horizon glows.
    if(m<-.5*w){c.strokeStyle=k.sun;c.lineWidth=2;c.stroke(p.outline(g,body))}
    else if(w>1e-4){
     const [x,y]=g.at(s/w,1),q=max(3.4,min(8,g.r*.045)),low=min(g.cy+g.r*(g.deep?.2:.55),g.y+g.h-(g.tall?86:g.bare?p.mini?30:44:p.mini?28:38));p.disc(x,y,q+1.8,p.bg);sun(p,x,y,q);
     // and its light lies on the water below.
     c.beginPath();for(let d=5,i=0;g.cy+d<low;d+=max(4,g.r*.05),i++){const u=q*(1.7-1.1*d/(g.r*.6))*(.6+.6*rnd(i+5));if(u>1)c.rect(x-u,g.cy+d,u*2,max(1.2,q*.26))}c.fillStyle=k.moon;c.fill()
    }
   },
   // Spray. In the colours of water, never of the sun.
   rays(p,g,body,edge,past){
    const c=p.c,k=hue(p),n=g.r>110?1:2;c.lineCap='butt';
    if(past){c.lineWidth=1.1;c.strokeStyle=k.sea[2];c.globalAlpha=.55;p.spokes(g,past,null,n);c.stroke();c.globalAlpha=1}
    c.lineWidth=g.r>90?1.7:1.2;c.strokeStyle=p.light?k.sea[1]:k.cut;p.spokes(g,body,null,n);c.stroke();c.lineCap='round';
    c.beginPath();for(let i=0;i<=180;i+=2){const u=max(edge[i],edge[i+1]||0);if(u<.02)continue;const [x,y]=g.at(edge[i]>=u?i:i+1,u);c.moveTo(x+1.7,y);c.arc(x,y,1.7,0,TAU)}
    c.fillStyle=p.light?p.ink:k.foam;c.fill()
   },
   // Samples are short level cuts: the sun above the horizon and its light on the water below.
   dots(p,g,spots,layers){
    const c=p.c,k=hue(p),gap=g.r>90?2.6:2,len=gap*1.7;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,sky=new Path2D(),sea=new Path2D(),h=now?gap*.62:gap*.42;
     p.spread(g,spots,q,gap,(x,y)=>{const v=g.cy+(floor((y-g.cy)/gap)+.5)*gap;(y<g.cy+.5?sky:sea).rect(x-len/2,v-h/2,len,h)});
     c.globalAlpha=now?1:q.age;c.fillStyle=k.sun;c.fill(sky);c.fillStyle=g.ring?p.light?k.sea[1]:k.cut:k.sun;c.fill(sea)
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    const c=p.c,k=hue(p);
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.7;c.lineWidth=now?1.2:.8;c.strokeStyle=now?p.light?k.sea[0]:k.foam:k.sea[1];c.stroke()
    });
    c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const at=place(q),c=p.c,up=q.x0===q.x1;
    if(up)p.line2(...at(0),...at(1),p.sub,1,.8);
    else{c.beginPath();ripple(c,q.x0,q.x1,q.y0+1.5,1.2,15);c.strokeStyle=p.sub;c.lineWidth=1;c.stroke()}
    for(const u of [0,.25,.5,.75,1]){const [x,y]=at(u),d=u===.5?5:3;up?p.line2(x-d,y,x,y,p.sub,1,.8):p.line2(x,y+3,x,y+3+d,p.sub,1,.8)}
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=place(q),[x,y]=at((v+1)/2),[X,Y]=at(.5),up=q.x0===q.x1,k=hue(p),col=q.kind==='corr'&&v<0?p.hot:p.a;
    if(q.kind==='pan'){p.line2(X,Y+1.5,x,y+1.5,col,2.4);p.c.drawImage(p.sprite('boat',20,20,(g,w)=>boat(p,w/2,w*.86,w*.7)),x-(p.mini?7.5:10),y-(p.mini?12:16),p.mini?15:20,p.mini?15:20);return}
    // A float on its line: red under water when the channels oppose each other.
    p.line2(X,up?Y:Y+1.5,x,up?y:y+1.5,col,2.4);const r=p.mini?4:5,o=up?0:-1;
    p.disc(x,y+o,r+1.5,p.bg);p.disc(x,y+o,r,p.ink);const c=p.c;c.beginPath();c.arc(x,y+o,r-1.1,0,PI);c.fillStyle=k.sun;c.fill();c.beginPath();c.arc(x,y+o,r-1.1,PI,TAU);c.fillStyle=k.foam;c.fill()
   }
  },
  flow:{
   still(p,z){const c=p.c;c.beginPath();for(const y of z.lanes)ripple(c,z.x0,z.x1,y,.8,22);c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.6;c.stroke();c.globalAlpha=1},
   live(p,z){
    // The exact outline, and in front one wave for every stretch of time, as high as it was loud.
    const k=hue(p),a=p.c.getTransform().a,unit=max(1,round(a))/a,u=max(1,round(max(p.mini?10:15,z.pace)/unit)),w=u*unit;
    z.strip('sea'+u,o=>{
     const c=p.c;c.beginPath();for(let l=0;l<2;l++)z.contour(o,l);c.fillStyle=p.light?mixRGB(k.sea[2],p.bg,.5):mixRGB(k.sea[1],p.bg,.35);c.fill();
     for(let i=floor((o.first+o.from)/u);i*u<o.first+o.cols;i++)for(let l=0;l<2;l++){
      let lo=0,hi=0;for(let j=max(0,i*u-o.first);j<min(o.cols,(i+1)*u-o.first);j++){lo=min(lo,o.lo(j,l));hi=max(hi,o.hi(j,l))}
      const x=o.at(i*u-o.first),y=z.lanes[l],up=hi*z.amp,down=-lo*z.amp;
      if(up>1.2){
       // The same wave in a few heights, each shrunk to the exact one.
       const s=w*1.5,H=1.2*1.2**Math.ceil(Math.log(up/1.2)/Math.log(1.2)),q=up/H,at=[x+w*.5-s/2-2,y-(H+2)*q,s+4,(H+4)*q];
       c.drawImage(p.sprite('crest',s+4,H+4,g=>wave(p,s/2+2,H+2,s,H,{lines:H>9?2:0,foam:H>5,line:k.line})),...at)
      }
      // Below the water line its reflection: level cuts that get shorter with depth.
      c.beginPath();for(let d=2.6;d<down;d+=2.7){const s=(1-d/(down+2.7)*.8)*w*.47;c.rect(x+w*.5-s,y+d-.65,s*2,1.3)}
      c.fillStyle=p.light?k.sea[1]:k.sea[0];c.fill()
     }
    },1,u,u).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,rows=round(b.h/(p.mini?4:4.6)),gap=b.h/rows,k=hue(p);
    z.raster(b,p.light?[p.bg,mixRGB(k.sea[3],p.bg,.35),k.sea[3],k.sea[2],k.sea[1],k.sea[0],k.sun]:[p.bg,k.sea[3],k.sea[2],k.sea[1],k.sea[0],k.foam,k.sun],round(b.w/3),rows);
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('cuts',b.x,b.y,b.w,b.h,(g,w)=>{g.beginPath();for(let j=0;j<=rows;j++)ripple(g,0,w,j*gap,gap*.16,gap*9,j*gap*5);g.strokeStyle=p.bg;g.lineWidth=gap*.2;g.stroke()}))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,k=hue(p),n=cmp(round(b.h/9),7,15),m=cmp(round(b.w/9),16,64),rise=b.h*.46;
    for(const row of z.rows(n)){
     const y=b.y+rise+(b.h-rise-1)*row.u,inset=b.w*.1*(1-row.u),pts=Array.from({length:m},(_,i)=>{let v=0;for(let a=floor(144*i/m);a<floor(144*(i+1)/m);a++)v=max(v,row.v(a));return [b.x+inset+(b.w-2*inset)*i/(m-1),y-v*rise*.96]});
     const n3=(1-row.u)*2.99,i=floor(n3),deep=mixRGB(k.sea[p.light?i:2-i>0?2-i:0],k.sea[p.light?i+1:max(0,1-i)],n3-i);
     c.beginPath();smooth(c,pts);c.lineTo(b.x+b.w-inset,y+1);c.lineTo(b.x+inset,y+1);c.closePath();c.fillStyle=mixRGB(deep,p.bg,(1-row.u)*(p.light?.25:.7));c.fill();
     c.beginPath();smooth(c,pts);c.strokeStyle=k.foam;c.globalAlpha=.55+.45*row.u;c.lineWidth=1.6;c.stroke();
     c.beginPath();for(const s of [.8,.6]){const q=pts.map(([x,v])=>[x,y-(y-v)*s]);c.moveTo(...q[0]);smooth(c,q)}c.strokeStyle=k.cut;c.globalAlpha=.45*row.u;c.lineWidth=.9;c.stroke();c.globalAlpha=1
    }
   }
  },
  vol:{
   // The numbers of the scale stand under the lower row and need 19 points there, so the rows move up a little.
   layout(p,z){
    const [a,b]=z.tracks,top=z.y+(p.mini?26:34),foot=z.y+z.h-(p.mini&&z.h>=96?40:24),up=max(0,min(8,a.y-top),b.y+b.h-foot);
    z.read=!z.up&&!z.bare&&a.w>150&&foot-top>=2*a.h+9;
    if(z.read){a.y=max(top,a.y-up);b.y-=up}
   },
   still(p,z){
    const [a,b]=z.tracks;
    for(const t of z.tracks){
     p.c.drawImage(p.sprite('ebb'+z.up,t.w,t.h,(g,w,h)=>flood(p,w,h,z.up,false,z.at)),t.x,t.y,t.w,t.h);
     if(z.up)p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center');else p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:12,p.sub,'center')
    }
    for(const db of z.marks){
     const u=z.at(db),x=a.x+a.w*u,col=db>-7?p.hot:p.sub;
     if(z.up)p.text(num(db,0),a.x-7,a.y+a.h*(1-u),9.5,col,'right');
     else if(a.h>9&&a.w>150)for(const t of z.tracks)p.line2(x,t.y+t.h+2,x,t.y+t.h+5.5,col,1,.9);
     if(z.read&&[0,-6,-12,-24,-48].includes(db))p.text(num(db,0),x,b.y+b.h+13,9.5,col,'center')
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const full=p.sprite('flood'+z.up,t.w,t.h,(g,w,h)=>flood(p,w,h,z.up,true,z.at)),k=hue(p),s=z.up?t.w:t.h;
     // On paper a see-through navy turns grey, so the peak above the mean is printed in pale water there.
     p.part(p.light?p.sprite('spray'+z.up,t.w,t.h,(g,w,h)=>flood(p,w,h,z.up,'pale',z.at)):full,t,t.body,t.peak,z.up,p.light?1:.45);p.part(full,t,0,t.body,z.up);
     // The edge of the flood is foam, and it ends where the level does.
     if(t.body>.02){
      if(z.up){const y=t.y+t.h*(1-t.body);p.c.drawImage(p.sprite('surf',t.w,9,(g,w,h)=>surf(p,w,h)),t.x,y,t.w,9)}
      else{const x=t.x+t.w*t.body;p.c.drawImage(p.sprite('surfside',10,t.h,(g,w,h)=>{g.translate(w,0);g.rotate(PI/2);surf(p,h,w)}),x-10,t.y,10,t.h)}
     }
     if(t.hold>0){const u=min(1,t.hold),r=min(9,s*.3),x=z.up?t.x+t.w/2:t.x+t.w*u,y=z.up?t.y+t.h*(1-u):t.y+t.h/2;p.disc(x,y,r+1.6,p.bg);p.disc(x,y,r,t.hold>z.hot?k.sun:p.ink)}
    }
   }
  },
  loud:{
   still(p,z){
    const s=scene(z);if(s.w<16)return;const c=p.c;
    c.save();c.beginPath();c.rect(s.x,s.y,s.w,s.h);c.clip();
    fill(c,s.x,s.y,s.w,s.h,p.light?mixRGB(p.bg,tinge('#ffffff'),.35):mixRGB(p.bg,tinge('#000000'),.22));
    bars(p,s.x,s.x+s.w,Array.from({length:6},(_,i)=>s.y+s.h*(.1+.1*i)),s.h*.028,5);c.restore();
    if(z.goal!=null)for(const e of [0,1])p.line2(s.x+(e?s.w+2:-7),s.at(z.goal),s.x+(e?s.w+7:-2),s.at(z.goal),p.hot,1.8)
   },
   live(p,z){
    const {big}=z,s=scene(z),c=p.c;
    if(s.w>=16){
     const r=s.h*.2,y=s.at(z.now);
     c.save();clipBox(c,s);if(z.now>0)sun(p,s.x+s.w*.5,y,r,9);c.restore();
     c.drawImage(p.sprite('shore',s.w,s.h,(g,w,h)=>{
      const k=hue(p),top=h*.68;g.beginPath();g.rect(0,top,w,h-top);g.fillStyle=k.sea[p.light?2:1];g.fill();
      water(p,-w*.2,w*1.2,top+h*.045,h,h*.062,k.cut,.9);
      wave(p,w*.2,h*1.02,w*.62,h*.5,{lines:3});boat(p,w*.8,h*.8,h*.13);
      g.strokeStyle=p.ink;g.lineWidth=1.6;g.strokeRect(.8,.8,w-1.6,h-1.6)
     }),s.x,s.y,s.w,s.h)
    }
    p.text(z.value,big.x,big.y+big.h*.55,p.fits('−88.8',s.x-big.x-(z.goal!=null?26:18),big.h*1.02),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,hue(p).sky,1.2);
    // The range to aim for: bars of cloud behind the wave.
    for(const [i,q] of z.cols.entries())if(q.lo!=null&&q.hi!=null){const n=max(2,round((q.lo-q.hi)/6));for(let j=0;j<=n;j++){const y=q.hi+(q.lo-q.hi)*j/n,edge=j===0||j===n,e=edge?0:6+10*rnd(i*9+j);p.line2(q.x-q.w*.72+e,y,q.x+q.w*.72-e*.6,y,mixRGB(p.b,p.bg,edge?.15:.62),edge?2.2:1.5)}}
    p.line2(z.b.x,z.end,z.b.x+z.b.w,z.end,p.ink,1.3)
   },
   live(p,z){
    const k=hue(p);
    for(const q of z.cols){
     if(q.v>.004)wave(p,q.x,z.end,q.w*1.18,z.end-q.y,{lines:p.mini?3:6,sea:q.out?k.alarm:k.sea});
     if(q.hold!=null&&q.hold<z.end-2){p.disc(q.x,q.hold,4.6,p.bg);sun(p,q.x,q.hold,3.4)}
    }
   }
  },
  // A calm sea is the target. What the song has too much of rises out of it, what it lacks is a trough.
  tone:{
   still(p,z){
    const {b,band}=z,k=hue(p),c=p.c;
    bars(p,b.x,b.x+b.w,[z.ys[0],z.ys[2]],3,11);
    for(const x of z.xs)p.line2(x,z.end+1,x,z.end+3,p.sub,1,.8);
    if(!band)return;
    polygon(c,[...band.hi,...band.lo.slice().reverse()],p.light?mixRGB(k.sea[3],p.bg,.35):mixRGB(k.sea[2],p.bg,.1));
    c.beginPath();for(let j=1;j<4;j++)band.hi.forEach(([x,y],i)=>c[i&&(i+j*7)%23?'lineTo':'moveTo'](x,y+(band.lo[i][1]-y)*j/4+.6*sin(x*.28+j)));c.strokeStyle=p.light?k.sea[1]:k.sea[0];c.lineWidth=.9;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
    for(const e of ['hi','lo'])p.stroke(band[e],p.light?k.sea[1]:k.cut,1.2)
   },
   live(p,z){
    const {pts,out,band,zero,b}=z,c=p.c,k=hue(p);
    if(!z.off){
     // Without a target the song is water that stands as high as it is loud, cut level.
     c.beginPath();p.trace(pts);c.lineTo(b.x+b.w,z.end);c.lineTo(b.x,z.end);c.closePath();c.fillStyle=k.sea[p.light?1:2];c.fill();
     c.fillStyle=p.sheet('tide',b.x,b.y,b.w,b.h,(g,w,h)=>{g.beginPath();for(let y=5,i=0;y<h;y+=5+4*(1-y/h),i++)for(let x=-w*.2*rnd(i);x<w;x+=w*(.2+.3*rnd(i+x)))g.roundRect(x,y,w*(.08+.2*rnd(x+i*3)),1+1.6*y/h,1);g.fillStyle=k.cut;g.globalAlpha=.5;g.fill()},'no-repeat');c.fill();
     p.stroke(pts,k.foam,p.mini?3:5);p.stroke(pts,k.line,p.light?1.3:.9);return
    }
    // The part outside the calm water catches the sun. The thick line hides the coarser edge of what lies under it.
    const skip=b.w<420?2:1,to=y=>{c.beginPath();c.moveTo(b.x,zero);for(let i=0;i<=180;i+=skip)c.lineTo(pts[i][0],y(i));c.lineTo(b.x+b.w,zero);c.closePath()};
    to(i=>pts[i][1]);c.fillStyle=k.sun;c.fill();
    to(i=>out[i]>0?band.hi[i][1]:out[i]<0?band.lo[i][1]:pts[i][1]);c.fillStyle=k.sea[p.light?1:0];c.fill();
    c.beginPath();for(let i=0;i<=180;i+=skip)c.lineTo(pts[i][0],(zero+pts[i][1])/2);c.strokeStyle=k.cut;c.lineWidth=1;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
    p.stroke(pts,k.foam,p.mini?2.6:4);p.stroke(pts,k.line,p.light?1.3:.9)
   }
  },
  history:{
   still(p,z){bars(p,z.b.x,z.b.x+z.b.w,z.ys,2.6,17);if(z.goal!=null)p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1.4)},
   live(p,z){
    const c=p.c,k=hue(p);
    for(const [i,s] of [1,.72,.44].entries()){c.beginPath();for(const run of z.lines[0]){if(run.length<2)continue;c.moveTo(run[0][0],z.end);for(const [x,y] of run)c.lineTo(x,z.end-(z.end-y)*s);c.lineTo(run.at(-1)[0],z.end);c.closePath()}c.fillStyle=mixRGB(k.sea[i+(p.light?1:0)],p.bg,.28);c.fill()}
    z.lines.forEach((runs,i)=>{for(const run of runs){if(i){p.stroke(run,p.bg,3.6,.8)}p.stroke(run,z.inks[i],i?1.9:1.2)}});
    const last=z.lines[2].at(-1)?.at(-1);if(last)p.disc(...last,3.6,z.inks[2])
   }
  },
  scope:{
   still(p,z){const c=p.c;c.beginPath();for(const y of z.lanes)ripple(c,z.b.x,z.b.x+z.b.w,y,.7,24);c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.5;c.stroke();c.globalAlpha=1},
   // Under the line the same line again and again, like the cuts in the face of a wave.
   live(p,z){const k=hue(p);z.lines.forEach((pts,l)=>{const step=max(2.2,z.amp*.13);for(let j=4;j;j--)p.stroke(pts.map(([x,y])=>[x,y+j*step]),k.sea[min(3,j-1+(p.light?1:0))],1.1,1-.17*j);p.stroke(pts,l?p.b:p.ink,1.8)})}
  },
  vu:{
   still(p,z){for(const t of z.tracks)p.c.drawImage(p.sprite('swell0',t.w,t.h,(g,w,h)=>swell(p,w,h,z,p.light?hue(p).sky:mixRGB(hue(p).sea[3],p.bg,.1))),t.x,t.y,t.w,t.h)},
   live(p,z){for(const t of z.tracks){p.part(p.sprite('swell',t.w,t.h,(g,w,h)=>swell(p,w,h,z)),t,0,t.u);if(t.u>0){const s=min(22,t.h*1.15);p.c.drawImage(p.sprite('ferry',22,22,(g,w)=>boat(p,w/2,w*.86,w*.7)),t.x+t.w*t.u-s/2,t.y+t.h/2-s*.72,s,s)}}}
  },
  corr:{
   still(p,z){itself.slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,size=p.fits('+0.00',big.w*.4,big.h*.74),c=p.c,k=hue(p),x0=big.x+big.w*.46,x1=big.x+big.w-6,mid=big.y+big.h*.5,amp=big.h*.27;
    p.text(z.text,big.x,mid,size,v<0?p.hot:p.ink,'left','figure');
    if(Number.isFinite(v)){
     // Two waves shifted against each other until they agree as much as the channels do: cos(shift) = correlation.
     const shift=acos(cmp(v,-1,1)),len=(x1-x0)/2.25,line=(d,col,w)=>{c.beginPath();for(let x=x0;x<=x1;x+=2)c[x===x0?'moveTo':'lineTo'](x,mid-amp*sin((x-x0)*TAU/len+d));c.strokeStyle=col;c.lineWidth=w;c.stroke()};
     line(-shift,p.light?k.sea[2]:k.sea[0],4.4);line(0,p.ink,1.8);
     itself.slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
    }
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const y=r.y+r.h*.88;p.line2(r.x,y,r.x+r.w,y,p.sub,1,.8);for(let i=0;i<=4;i++)p.line2(r.x+r.w*i/4,y,r.x+r.w*i/4,y+3,p.sub,1,.8)}},
   // One swell that grows from nothing and breaks at the value.
   live(p,z){for(const r of z.rows)if(r.v>.01){const y=r.y+r.h*.88,x=r.x+r.w*r.v,h=min(r.h*.34,26),c=p.c,k=hue(p),w=min(h*1.5,r.w*r.v);
    c.beginPath();c.moveTo(r.x,y);c.quadraticCurveTo(x-w*.9,y,x-w*.5,y-h*.62);c.quadraticCurveTo(x-w*.2,y-h*1.15,x,y-h*.42);c.quadraticCurveTo(x-w*.26,y-h*.72,x-w*.24,y-h*.3);c.quadraticCurveTo(x-w*.2,y,x,y);c.closePath();c.fillStyle=k.sea[r.i?2:p.light?0:1];c.fill();c.strokeStyle=k.line;c.lineWidth=1.3;c.stroke()}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c,k=hue(p);
   if(swing){c.globalAlpha=.2;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.b);c.globalAlpha=1}
   // What the filter takes away is sky: level bars that start thin and end thick, cut by the foam of the curve.
   c.beginPath();p.trace(z.pts);c.lineTo(b.w,z.zero);c.lineTo(0,z.zero);c.closePath();
   c.fillStyle=p.sheet('clouds',0,z.zero,b.w,b.h-z.zero,(g,w,h)=>{
    g.beginPath();for(let y=3,i=0;y<h;y+=8.5,i++){g.rect(0,y-.5,w,1);for(let x=-w*.3*rnd(i+4),j=0;x<w;j++){const len=w*(.1+.22*rnd(i*7+j));g.roundRect(x,y-2.4,len,4.8,2.4);x+=len+w*(.05+.16*rnd(i*5+j+2))}}
    g.fillStyle=p.light?k.sea[1]:k.cut;g.globalAlpha=.3;g.fill()
   },'no-repeat');c.fill();
   // Foam boils up on the side of the sky. The curve itself stays a clean line.
   c.beginPath();
   for(let i=1,run=0,j=0;i<z.pts.length;i++){
    const [X,Y]=z.pts[i],dx=X-z.pts[i-1][0],dy=Y-z.pts[i-1][1],d=Math.hypot(dx,dy);run+=d;
    if(run<5+5*rnd(j+40)||Y-z.zero<5||abs(dy)>3*dx)continue;
    const r=1.7+3.6*rnd(j++)**1.5;c.moveTo(X+dy/d*1.6+r,Y-dx/d*1.6);c.arc(X+dy/d*1.6,Y-dx/d*1.6,r,0,TAU);run=0
   }
   c.strokeStyle=p.light?k.line:p.bg;c.lineWidth=3.4;c.stroke();c.lineWidth=6.4;c.stroke(path);c.fillStyle=k.foam;c.fill();c.strokeStyle=k.foam;c.lineWidth=3;c.stroke(path);
   // The way of the light: from the curve down to the sun and on.
   c.beginPath();for(let d=z.zero+8,i=0;d<b.h-2;d+=8,i++)if(abs(d-y)>15){const w=1.5+5*rnd(i+2)*(.3+.7*d/b.h);c.rect(x-w,d,w*2,1.6)}c.fillStyle=k.moon;c.globalAlpha=.8;c.fill();c.globalAlpha=1;
   p.disc(x,y,12.5,p.light?k.foam:p.bg);p.disc(x,y,10,k.moon);
   const w=p.wide(z.info,12)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,2,.92);p.text(z.info,X+w/2,9.5,12,p.ink,'center')
  }
 };
 // The sea from the horizon y0 down to a scalloped edge. No line of water runs into the edge.
 // The sea reaches the frame of its cell. Where a scale or the picture in depth ends it earlier, it runs out in tongues like the clouds.
 function coast(g){const e=g.bare?0:2,R=g.deep?g.r*1.3+8:1e9;return [max(g.x+e,g.cx-R),min(g.x+g.w-(g.side?42:e),g.cx+R)]}
 function shore(p,g,x0,x1,y0,low,gap){
  const c=p.c,k=hue(p),r=g.r,rows=max(2,round((low-y0)/max(7,r*.1))),h=(low-y0)/rows,reach=min(r*.3,(x1-x0)*.12),dip=min(4.5,r*.035);
  const end=(j,open)=>open?h/2+reach*(j%2?.45+.55*rnd(j):.3*rnd(j)):0,right=g.side||g.deep,left=g.deep;
  const a=x0+end(rows-1,left),b=x1-end(rows-1,right),n=max(4,round((b-a)/max(9,r*.13))),s=(b-a)/n;
  c.save();c.beginPath();c.moveTo(x0+end(0,left),y0);
  if(right)for(let j=0;j<rows;j++)c.arc(x1-end(j,1),y0+h*(j+.5),h/2,-PI/2,PI/2);else{c.lineTo(x1,y0);c.lineTo(x1,low)}
  for(let i=n;i>0;i--)c.quadraticCurveTo(a+s*(i-.5),low+dip*(1+rnd(i)),a+s*(i-1),low-dip*.4);
  if(left)for(let j=rows-1;j>=0;j--)c.arc(x0+end(j,1),y0+h*(j+.5),h/2,PI/2,PI*1.5);
  c.closePath();c.fillStyle=p.light?mixRGB(k.sea[3],p.bg,.3):k.sea[3];c.fill();c.clip();
  water(p,x0-r*.2,x1+r*.2,y0+gap*.8,low-gap*.45,gap,k.sea[1],.9);water(p,x0-r*.1,x1+r*.3,y0+gap*1.3,low-gap*.6,gap*2,k.cut,p.light?.95:.6);c.restore()
 }
 // The diamond that holds every sound stands on the horizon as a sail and lies mirrored in the water.
 function sail(p,g){
  const {cx,cy,r}=g,c=p.c,k=hue(p),[x0,x1]=coast(g),low=min(cy+r*1.12,g.y+g.h-(g.tall?80:g.bare?p.mini?26:40:p.mini?22:32)),gap=max(3.6,r*.062),X=v=>cx+v*r,Y=v=>cy-v*r;
  const half=e=>{c.beginPath();c.moveTo(cx-r,cy);c.lineTo(cx,cy-e*r);c.lineTo(cx+r,cy);c.closePath()};
  // The letters L and R stand in the middle between two bars of the sky.
  const s=max(r*.13,16),top=g.at(45,itself.space.mark+(p.mini?8:11)/r)[1];
  c.save();c.beginPath();c.rect(x0,g.y,x1-x0,cy-g.y);c.moveTo(cx-r,cy);c.lineTo(cx+r,cy);c.lineTo(cx,cy-r);c.closePath();c.clip();
  bars(p,x0,x1,Array.from({length:9},(_,i)=>top+s*(4.5-i)).filter(y=>y>cy-r*.92&&y<cy-r*.06),r*.045,2);c.restore();
  shore(p,g,x0,x1,cy,low,gap);
  // The mirrored sail is calm water.
  half(-1);c.fillStyle=p.light?mixRGB(k.sea[3],p.bg,.62):mixRGB(k.sea[2],p.bg,.3);c.fill();
  c.save();half(-1);c.clip();water(p,cx-r*1.3,cx+r*1.3,cy+gap*.9,cy+r,gap,p.light?k.sea[2]:k.sea[0],.5);c.restore();
  // Battens fan out from the two lower corners, the mast stands in the middle.
  half(1);c.fillStyle=p.light?k.foam:mixRGB(k.sea[1],p.bg,.45);c.fill();
  c.beginPath();for(const u of [.25,.5,.75]){c.moveTo(X(u-1),Y(u));c.quadraticCurveTo(cx,Y(u-.07),X(1-u),Y(u))}c.moveTo(cx,cy);c.lineTo(cx,cy-r);
  c.strokeStyle=p.light?k.sea[2]:k.cut;c.lineWidth=.9;c.globalAlpha=.4;c.stroke();c.globalAlpha=1;
  half(-1);c.strokeStyle=p.ink;c.lineWidth=1.1;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;
  half(1);c.strokeStyle=p.ink;c.lineWidth=r>60?2:1.5;c.lineJoin='miter';c.stroke();c.lineJoin='round';
  p.line2(cx,cy,cx,cy+r,p.sub,.8,.4);p.line2(x0,cy,x1,cy,p.ink,1.7)
 }
 // Water in a channel: flat colour by level, cut by swelling lines. Empty, only the lines are left.
 function flood(p,w,h,up,full,at){
  const c=p.c,k=hue(p);
  if(full)[-54,-30,-18,-12,-6].forEach((db,i)=>{const a=at(db),l=i<4?at([-30,-18,-12,-6][i])-a:1-a,col=full==='pale'?i<4?k.sea[3]:k.alarm[2]:i<4?(p.light?[k.sea[2],k.sea[1],mixRGB(k.sea[1],k.sea[0],.5),k.sea[0]]:[k.sea[2],k.sea[1],k.sea[0],p.a])[i]:k.sun;up?fill(c,0,h*(1-a-l),w,h*l+.5,col):fill(c,w*a,0,w*l+.5,h,col)});else fill(c,0,0,w,h,p.light?mixRGB(k.sky,p.bg,.35):mixRGB(k.sky,p.bg,.2));
  const gap=up?max(5,w*.16):h/4,n=up?round(h/gap):3;c.beginPath();
  for(let j=1;j<=n;j++)ripple(c,-2,w+2,j*gap,up?gap*.2:h*.075,up?w*.62:h*2.1,j*gap*1.7);
  c.strokeStyle=full?k.foam:p.light?mixRGB(k.sea[3],p.bg,.35):k.sea[2];c.globalAlpha=full?.72:.8;c.lineWidth=max(.8,(up?gap:h/4)*.17);c.stroke();c.globalAlpha=1
 }
 // A line of foam w long, whose upper edge is the level.
 function surf(p,w,h){
  const c=p.c,k=hue(p),n=max(2,round(w/(h*.95))),s=w/n;c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.4);
  for(let i=n-1;i>=0;i--)c.ellipse(s*(i+.5),h*.4,s/2,h*.56,0,0,PI);c.closePath();c.fillStyle=k.foam;c.fill();p.line2(0,.7,w,.7,k.line,1.4)
 }
 // A swell that grows towards 0 VU.
 function swell(p,w,h,z,flat){
  const c=p.c,k=hue(p);
  const run=(a,b,col)=>{c.beginPath();for(let x=a;x<=b;x+=1.5)c[x===a?'moveTo':'lineTo'](x,h/2-(h*.4)*min(1,.16+.84*x/(w*z.zero))*sin(x*TAU/max(15,h*1.25)));c.strokeStyle=col;c.lineWidth=max(2,h*.15);c.stroke()};
  run(0,w*z.zero,flat||(p.light?k.sea[1]:k.sea[0]));run(w*z.zero,w,flat||p.hot)
 }
 // The small print beside the number: the sun comes up with the loudness.
 function scene({big}){
  // As high as the number's place without the plate of the gear, and never a narrow strip.
  const w=min(big.h*1.08,big.w*.36),h=min(big.h*.9,w*1.25),x=big.x+big.w-w-min(8,big.w*.03),y=big.y+big.h*.55-h/2;
  return {x,y,w,h,at:u=>y+h*(.9-.68*u)}
 }
},'#0f6c93');
