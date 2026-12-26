'use strict';
// Chrome. Every meter is a thing of polished metal: pipes, mercury, wires, springs and balls under one studio light.
design(2,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,hypot,sqrt,atan2}=Math,TAU=PI*2,sans='ui-rounded,"SF Pro Rounded","Helvetica Neue",sans-serif';
 // What the metal sees, from its shadow side to the lamp. The hard edges between the bands are what makes it metal.
 const night=[[0,tinge('#0b1231')],[.09,tinge('#36477f')],[.15,tinge('#a5bdf0')],[.21,tinge('#f3bfe6')],[.27,tinge('#9db0e4')],[.39,tinge('#4d68a8')],[.42,tinge('#131b40')],[.52,tinge('#1c2a5a')],[.545,tinge('#fbfdff')],[.68,tinge('#dcebff')],[.71,tinge('#86aae6')],[.84,tinge('#b9d4fb')],[.88,tinge('#ffffff')],[1,tinge('#cfe2ff')]];
 const day=[[0,tinge('#2c3648')],[.09,tinge('#5d6d86')],[.15,tinge('#c3cede')],[.21,tinge('#e9bfd6')],[.27,tinge('#b2bfd2')],[.39,tinge('#6c7f99')],[.42,tinge('#161c29')],[.52,tinge('#2a3447')],[.545,tinge('#ffffff')],[.68,tinge('#f4f8fd')],[.71,tinge('#a5bcd6')],[.84,tinge('#cfe0f0')],[.88,tinge('#ffffff')],[1,tinge('#aebccd')]];
 // A thin pipe has room for one lamp and one dark core; a ball shows the sky, the horizon and the floor.
 const nightPipe=[[0,tinge('#0c1334')],[.1,tinge('#8f77c8')],[.17,tinge('#e9b4e2')],[.22,tinge('#5d78bd')],[.44,tinge('#2a3b77')],[.6,tinge('#1a2654')],[.63,tinge('#6f93dc')],[.7,tinge('#8fb3f3')],[.72,tinge('#ffffff')],[.83,tinge('#eef5ff')],[.85,tinge('#86a9ea')],[1,tinge('#33478a')]];
 const dayPipe=[[0,tinge('#2b3548')],[.1,tinge('#8d7f9c')],[.17,tinge('#e3bdd3')],[.22,tinge('#a9b9cd')],[.4,tinge('#7e90a9')],[.44,tinge('#1b2332')],[.6,tinge('#2a3548')],[.63,tinge('#93a7c0')],[.7,tinge('#c5d3e2')],[.72,tinge('#ffffff')],[.86,tinge('#ffffff')],[.88,tinge('#b9c9da')],[1,tinge('#66788f')]];
 // In a small cell there is room for three bands only.
 const nightThin=[[0,tinge('#5a6fb8')],[.1,tinge('#c39be0')],[.24,tinge('#7f93d6')],[.3,tinge('#10183c')],[.52,tinge('#1c2858')],[.56,tinge('#ffffff')],[.84,tinge('#dce9ff')],[.9,tinge('#86a9ea')],[1,tinge('#5d7cc4')]],dayThin=[[0,tinge('#46546c')],[.1,tinge('#c9a9bd')],[.22,tinge('#8fa1b8')],[.28,tinge('#232e41')],[.44,tinge('#3d4d66')],[.5,tinge('#9fb2c6')],[.6,tinge('#d3dfea')],[.66,tinge('#ffffff')],[.78,tinge('#ffffff')],[.82,tinge('#b5c5d6')],[.9,tinge('#8496ae')],[1,tinge('#3f4d66')]];
 const nightBall=[[0,tinge('#3a4c8c')],[.1,tinge('#8ea6e2')],[.2,tinge('#f0b9e4')],[.3,tinge('#9db0e8')],[.37,tinge('#4660a4')],[.4,tinge('#0c1335')],[.55,tinge('#1a2858')],[.58,tinge('#a9c9fb')],[.75,tinge('#e6f0ff')],[.9,tinge('#ffffff')],[1,tinge('#ffffff')]];
 const dayBall=[[0,tinge('#64748c')],[.1,tinge('#aebccd')],[.2,tinge('#ecc3d9')],[.3,tinge('#bccadb')],[.37,tinge('#71839c')],[.4,tinge('#141a27')],[.55,tinge('#2b374b')],[.58,tinge('#a9bdd3')],[.75,tinge('#e4ecf5')],[.9,tinge('#ffffff')],[1,tinge('#ffffff')]];
 const seen=new Map();
 // The bands as 256 colours. `tint` dyes the metal.
 const bands=(p,tint,set)=>{
  const key=p.light+(tint||'')+(set||'');let t=seen.get(key);if(t)return t;
  const s=set==='thin'?p.light?dayThin:nightThin:set==='pipe'?p.light?dayPipe:nightPipe:set==='ball'?p.light?dayBall:nightBall:p.light?day:night,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),d=tint&&rgb(tint);t=new Uint8Array(768);let j=0;
  for(let i=0;i<256;i++){
   const u=i/255;while(j<s.length-2&&u>s[j+1][0])j++;
   const a=rgb(s[j][1]),b=rgb(s[j+1][1]),k=(u-s[j][0])/(s[j+1][0]-s[j][0]),v=a.map((q,n)=>q+(b[n]-q)*k),l=(v[0]+v[1]+v[2])/765;
   for(let n=0;n<3;n++)t[i*3+n]=d?(l<.5?d[n]*l*2*.9:d[n]+(255-d[n])*(l-.5)*1.7)*.8+v[n]*.2:v[n]
  }
  seen.set(key,t);return t
 };
 // Paints a solid body point by point: shape(x,y,o) gives o.d, how far inside its edge the point is, and
 // o.x,o.y, which way its surface leans there. `lamp` is where the light stands, `bend` how much a dome curves its picture.
 const cast=(p,g,w,h,shape,{lamp=[-.5,-.866],tint,rim=.5,bend=0,set}={})=>{
  const W=g.canvas.width,H=g.canvas.height,k=W/w,img=g.createImageData(W,H),q=img.data,t=bands(p,tint,set),o={d:0,x:0,y:0},dark=p.light?[34,43,60]:[9,14,38];
  for(let j=0,i=0;j<H;j++)for(let n=0;n<W;n++,i+=4){
   shape((n+.5)/k,(j+.5)/k,o);const al=fit(o.d*k+.5);if(!al)continue;
   const s=round(fit(.5+.5*(o.x*lamp[0]+o.y*lamp[1])+bend*(o.x*lamp[1]-o.y*lamp[0])**2)*255)*3,e=fit((o.x*o.x+o.y*o.y-.82)*5.5)*rim;
   for(let m=0;m<3;m++)q[i+m]=t[s+m]*(1-e)+dark[m]*e;q[i+3]=al*255
  }
  g.putImageData(img,0,0)
 };
 const side=[-1,0],over=[0,-1];
 // A rod with round ends inside w by h. `flat` leaves the far end square, where it runs into something.
 const rod=(w,h,flat,up=h>w)=>(x,y,o)=>{
  const r=(up?w:h)/2,len=up?h:w,s=up?y:len-x,t=(up?x:y)-r; // s runs from the round end
  const e=s<r?s-r:!flat&&s>len-r?s-len+r:0,d=hypot(e,t);
  o.d=r-d;o[up?'x':'y']=t/r;o[up?'y':'x']=(up?1:-1)*e/r
 };
 const globe=r=>(x,y,o)=>{o.x=(x-r)/r;o.y=(y-r)/r;o.d=r-hypot(x-r,y-r)};
 const ringOf=(R,r)=>(x,y,o)=>{
  const c=R+r,dx=x-c,dy=y-c,q=hypot(dx,dy)||1,v=(q-R)/r,a=atan2(dy,dx),b=.3*sin(a*2-.5)*(1-v*v);
  o.d=r-Math.abs(q-R);o.x=v*dx/q-b*.5;o.y=v*dy/q-b*.866
 };
 const bar=(p,name,w,h,o={},up=h>w)=>p.sprite('rod'+name,w,h,g=>cast(p,g,w,h,rod(w,h,o.flat,up),{lamp:up?side:over,bend:.3,...o}));
 const bead=(p,r,tint)=>p.sprite('ball'+(tint||''),r*2,r*2,g=>cast(p,g,r*2,r*2,globe(r),{tint,set:'ball',bend:-.42,rim:.35}));
 const ball=(p,x,y,r,tint)=>{if(r>0)p.c.drawImage(bead(p,r,tint),x-r,y-r,r*2,r*2)};
 const torus=(p,x,y,R,r,tint,half)=>{
  const s=(R+r)*2;p.c.drawImage(p.sprite('ring'+(tint||'')+!!half,s,s,g=>{
   cast(p,g,s,s,ringOf(R,r),{tint});if(!half)return;
   // The upper half alone. It fades out at both sides, where it passes behind the other link.
   const v=g.createLinearGradient(0,s*.36,0,s*.64);v.addColorStop(0,'#000');v.addColorStop(1,'#0000');g.globalCompositeOperation='destination-in';fill(g,0,0,s,s,v)
  }),x-s/2,y-s/2,s,s)
 };
 const dim=p=>p.light?tinge('#5d6c82'):tinge('#3b4c86'),pale=p=>p.light?tinge('#aebdd0'):tinge('#a9c4f4'),gleam=p=>p.light?tinge('#ffffff'):tinge('#f7fbff'),shade=p=>p.light?tinge('#28334a'):tinge('#0a1029');
 // A round wire, bent along `pts`.
 const along=pts=>{const q=new Path2D();for(const [x,y] of pts)q.lineTo(x,y);return q};
 const drawn=(c,path,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.stroke(path)};
 const wire=(p,pts,w=3,tint)=>{
  const c=p.c,q=along(pts);drawn(c,q,shade(p),w+1.2);drawn(c,q,tint||(p.light?tinge('#7d8fa8'):tinge('#86a4e0')),w);
  c.translate(-w*.1,-w*.2);drawn(c,q,gleam(p),max(.7,w*.3));c.translate(w*.1,w*.2)
 };
 // Clear glass: a tube with one long light on its shoulder.
 const glass=(p,w,h,up=h>w)=>p.sprite('glass'+up,w,h,g=>{
  const t=min(w,h),r=t/2-.6;g.beginPath();g.roundRect(.6,.6,w-1.2,h-1.2,r);
  g.strokeStyle=p.light?tinge('#8e9db2'):tinge('#7f97cf');g.lineWidth=1.1;g.stroke();
  g.fillStyle=rgba(tinge('#ffffff'),p.light?.75:.5);g.beginPath();
  up?g.roundRect(t*.2,t*.5,t*.09,h-t,t*.05):g.roundRect(t*.5,t*.17,w-t,t*.09,t*.05);g.fill();
  g.globalAlpha=.35;g.beginPath();up?g.roundRect(t*.78,t*.5,t*.05,h-t,t*.02):g.roundRect(t*.5,t*.78,w-t,t*.05,t*.02);g.fill()
 });
 // Digits cast in metal: sky above, a dark horizon, the warm floor below.
 // Each reading is cast once and shown until it changes.
 const figure=(p,v,x,y,size)=>{
  const w=size*.72*(v.length+.6),h=size*1.1,img=p.sprite(['cast',v,size].join(),w,h,g=>{
   const u=g.createLinearGradient(0,h*.5-size*.4,0,h*.5+size*.36);
   for(const q of p.light?[[0,tinge('#5c6f8b')],[.3,tinge('#33435c')],[.5,tinge('#1a2333')],[.53,tinge('#7b5273')],[.72,tinge('#574a6c')],[1,tinge('#26344b')]]:[[0,tinge('#ffffff')],[.28,tinge('#d5e6ff')],[.5,tinge('#84a5ea')],[.53,tinge('#ffffff')],[.72,tinge('#f6c9ec')],[1,tinge('#a3b6f5')]])u.addColorStop(...q);
   p.text(v,2,h/2,size,u,'left','figure')
  });
  p.c.drawImage(img,x-2,y-h/2,w,h)
 };
 const INNER=.15;
 // A tube bent into an arch. Sleeves hold it at L, mono, R and at its feet; its inner edge lies on the full scale everywhere.
 const arch=(p,cx,cy,r)=>{
  const t=r*.052,T=t*1.24,A=r+2*T,sleeve=t*1.15,gap=r>70?.9:.6;
  p.c.lineCap='butt';p.ring(cx,cy,r+t,shade(p),t*1.8,1,PI,TAU);p.c.lineCap='round';
  p.c.drawImage(p.sprite('arch',2*A,A,g=>cast(p,g,2*A,A,(x,y,o)=>{
   const dx=x-A,dy=y-A,q=hypot(dx,dy)||1,s=min(...[-1,0,1].map(k=>Math.abs(atan2(dx,-dy)-k*PI/4)*r),-dy-t*.55),on=s<sleeve,w=on?T:t,v=(q-r-w)/w,a=atan2(dy,dx),b=on?0:.3*sin(a*2-.5)*(1-v*v);
   o.d=s>=sleeve&&s<sleeve+gap?-1:w-Math.abs(q-r-w);
   const k=on&&Math.abs(v)<.88?.7:1;o.x=v*k*dx/q-b*.5;o.y=v*k*dy/q-b*.866
  },{rim:p.light?.95:.5})),cx-A,cy-A,2*A,A)
 };
 const dome=(p,x,y,r)=>{const im=bead(p,r);p.c.drawImage(im,0,0,im.width,im.height/2,x-r,y-r,r*2,r)};
 // A pin that widens on its way out from the middle of the dial and ends in a dome. Smaller ones are the same pin, scaled.
 const pin=(p,r,wide)=>p.sprite('pin'+wide,r*wide*2,r,g=>cast(p,g,r*wide*2,r,(x,y,o)=>{
  const top=r*wide/(1+wide),t=x-r*wide,q=r-y,h=q*wide;
  if(y<top){const e=y-top;o.x=t/top;o.y=e/top;o.d=top-hypot(t,e)}else{o.x=t/h;o.y=0;o.d=h-Math.abs(t)}
 },{lamp:side,bend:.24,rim:.3,set:'pipe'}));
 return {
  type:{title:[sans,600,1.06,0,'','Aa'],note:[sans,500,1],figure:[sans,700,1,-1],read:[sans,600,1]},
  paper(p,s){
   const c=p.c,v=c.createLinearGradient(0,s.y,0,s.y+s.h);
   // The page lays its buttons on the plain ground, so the top of the wall stays plain.
   v.addColorStop(0,p.bg);v.addColorStop(min(.5,44/s.h),p.bg);v.addColorStop(.8,mixRGB(p.bg,p.light?tinge('#ffffff'):tinge('#070b1d'),.5));v.addColorStop(1,mixRGB(p.bg,p.light?tinge('#ffffff'):tinge('#2b3f7c'),p.light?.8:.16));
   fill(c,s.x,s.y,s.w,s.h,v)
  },
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.6);
    p.c.drawImage(bar(p,'base',b.w+4,3.4,{rim:.2}),b.x-2,end-.2,b.w+4,3.4);
    for(const q of xs)p.box(q.x-.6,end+3.6,1.2,3.4,p.sub)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(z.hold){c.setLineDash([1,4]);for(const q of z.hold)p.stroke(q,p.sub,1.4,.9);c.setLineDash([])}
    if(pts){
     const list=p.columns(pts,b,b.w/cmp(b.w/42,10,18)),W=list[0].w,thin=W<13.5,img=bar(p,'pipe'+thin,W*.86,b.h+W,{flat:true,rim:.25,set:thin?'thin':'pipe',bend:thin?.1:.22},true),k=img.height/(b.h+W);
     // A pipe stands in the middle of its column, or right under the peak where one rises out of it.
     const w=W*.8,pipe=(x,y)=>{const h=end-y;if(h>1)c.drawImage(img,0,0,img.width,h*k,x-w/2,y,w,h)},N=pts.length,plain=[];
     list.forEach((q,i)=>{
      const lo=Math.floor(N*i/list.length),hi=Math.floor(N*(i+1)/list.length)-1,t=cmp(round((q.at-b.x)/b.w*N-.5),1,N-2);
      const sharp=pts[t-1][1]>=q.y&&pts[t+1][1]>=q.y&&(pts[lo][1]+pts[hi][1]+pts[(lo+hi)>>1][1])/3-q.y>b.h*.05;
      sharp?pipe(q.at,q.y):plain.push([q.mid,min(...[-1,0,1].map(d=>pts[cmp(((lo+hi)>>1)+d,0,N-1)][1]))])
     });
     for(const q of plain)pipe(...q);
     if(!m)fill(c,b.x,b.y+b.h*.5,b.w,b.h*.5,p.tile('floor',0,b.y+b.h*.5,4,b.h*.5,(g,w,h)=>{const v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,rgba(p.bg,0));v.addColorStop(1,rgba(p.bg,p.light?.12:.45));fill(g,0,0,w,h,v)},'repeat-x'));
     const q=along(pts);drawn(c,m?along(pts.filter((_,i)=>i%2<1)):q,p.bg,m?2.1:3.2);drawn(c,q,z.paint||p.ink,m?1.1:1.4)
    }
    if(z.other){p.stroke(z.other,p.bg,3.6,.8);p.stroke(z.other,p.hot,1.6)}
   },
   sign(p,{at,alone}){ball(p,...at,(p.mini?4.4:7)+(alone?1.6:0),p.hot)}
  },
  space:{ring:true,rim:.12,mark:1.16,
   half:{rim:.13,
    still(p,g){
     const {cx,cy,r}=g,c=p.c,h=p.mini?3:min(9,r*.07),A=r*1.17,at=u=>g.view===1?r*u:r*(INNER+(1-INNER)*u);
     c.beginPath();c.arc(cx,cy,r*1.05,PI,TAU);c.fillStyle=p.light?tinge('#f7f9fc'):tinge('#0a1024');c.fill();
     // Engraved: a dark cut with light on its lower lip.
     for(const u of r>60?[.25,.5,.75]:[.5]){const k=u===.5?1:.5;p.ring(cx,cy,at(u),p.sub,u===.5?1.4:.9,.5*k,PI,TAU);p.ring(cx,cy,at(u)-1.2,p.light?tinge('#ffffff'):tinge('#000000'),.8,.7,PI,TAU)}
     arch(p,cx,cy,r);
     c.drawImage(bar(p,'sill',2*A,h),cx-A,cy,2*A,h);
     if(g.view!==1)dome(p,cx,cy,r*INNER*1.12)
    },
    // Nested tubes, eight to the full scale and all lit by the lamp of the arch. The sound uncovers them as far as it reaches.
    live(p,g,body,edge){
     const c=p.c,{cx,cy,r}=g,big=r>45,path=p.outline(g,body,INNER);
     c.fillStyle=p.sheet('nest',cx-r,cy-r,2*r,r+1,(q,w,h)=>{
      const t=r*(1-INNER)/(big?16:8);
      cast(p,q,w,h,(x,y,o)=>{const dx=x-r,dy=y-r,d=hypot(dx,dy)||1,v=((d-r*INNER)/t%2+2)%2-1,a=atan2(dy,dx),b=.3*sin(a*2-.5)*(1-v*v);o.d=9;o.x=v*dx/d-b*.5;o.y=v*dy/d-b*.866},{set:big?'':'pipe'})
     },'no-repeat');c.fill(path);
     c.save();c.lineJoin='round';c.lineCap='butt';c.strokeStyle=p.light?gleam(p):shade(p);c.lineWidth=r>70?3.4:2.4;c.stroke(path);c.strokeStyle=p.light?p.ink:gleam(p);c.lineWidth=r>70?1.5:1.1;c.stroke(path);
     if(edge){c.strokeStyle=p.ink;c.lineWidth=1;c.globalAlpha=.7;c.stroke(p.outline(g,edge,INNER))}
     c.restore();dome(p,cx,cy,r*INNER*1.12)
    },
    // Wires that end in air, and a bead for the peak of each.
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?3:g.r>60?5:9,step=g.r*g.turn*k,d=max(1.5,min(3.4,step*.4)),img=bead(p,d),at=(i,u)=>g.at(i,INNER+(1-INNER)*u);
     if(past){c.globalAlpha=.5;c.lineWidth=.8;c.strokeStyle=dim(p);p.spokes(g,past,edge,k/2,INNER);c.stroke();c.globalAlpha=1}
     // One wire for every k directions, at equal steps, as long as the loudest of them.
     const comb=v=>{const out=[],e=k>>1;for(let i=0;i<=180;i+=k){let u=0;for(let j=max(0,i-e);j<=min(180,i+e);j++)u=max(u,v[j]);if(u>.01)out.push([i,u])}return out};
     c.beginPath();for(const [i,u] of comb(body)){c.moveTo(...at(i,0));c.lineTo(...at(i,u))}
     c.lineWidth=max(1.4,step*.32);c.strokeStyle=p.light?p.ink:dim(p);c.stroke();c.lineWidth=max(.6,step*(p.light?.09:.16));c.strokeStyle=gleam(p);c.stroke();
     for(const [i,u] of comb(edge)){const [x,y]=at(i,u);c.drawImage(img,x-d,y-d,2*d,2*d)}
     dome(p,g.cx,g.cy,g.r*INNER*1.12)
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,t=r*.055;
    if(plane){porthole(p,cx,cy,r);return}
    p.disc(cx,cy,r+t,p.light?tinge('#f7f9fc'):tinge('#0a1024'));{
     const at=u=>r*(INNER+(1-INNER)*u);
     for(const u of [.25,.5,.75])p.ring(cx,cy,at(u),p.sub,.8,.3);
     for(let i=0;i<8;i++){const s=sin(i*PI/4),k=cos(i*PI/4);p.line2(cx+at(0)*s,cy-at(0)*k,cx+r*s,cy-r*k,p.sub,.8,i%2?.18:.42)}
    }
    torus(p,cx,cy,r+t,t);
    if(g.view!==1)ball(p,cx,cy,r*INNER*1.12)
   },
   live(p,g,body,edge){
    const c=p.c,n=g.r>70?61:37,img=pin(p,g.r,PI/n*.9),W=g.r*PI/n*1.8;
    for(const q of p.sectors(body,n)){
     if(!(q.u>.01))continue;
     const a=(q.mid-90)*g.turn,k=INNER+(1-INNER)*q.u;c.save();c.translate(g.cx,g.cy);c.rotate(a);c.drawImage(img,-W*k/2,-g.r*k,W*k,g.r*k);c.restore()
    }
    if(edge){c.strokeStyle=p.ink;c.lineWidth=1;c.globalAlpha=.8;c.stroke(p.outline(g,edge,INNER));c.globalAlpha=1}
    ball(p,g.cx,g.cy,g.r*INNER*1.12)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3,w=max(1.4,g.r*TAU/180*k*.36);
    if(past){c.globalAlpha=.4;c.lineWidth=w*.6;c.strokeStyle=p.b;p.spokes(g,past,edge,k,INNER);c.stroke();c.globalAlpha=1}
    p.spokes(g,body,null,k,INNER);c.lineWidth=w;c.strokeStyle=dim(p);c.stroke();c.lineWidth=w*.45;c.strokeStyle=p.light?p.ink:gleam(p);c.stroke();
    c.lineWidth=w*.7;c.strokeStyle=p.hot;p.spokes(g,edge,body,k,INNER);c.stroke();ball(p,g.cx,g.cy,g.r*INNER)
   },
   dots(p,g,spots,layers){
    // Fresh samples are beads of mercury, older ones the mist they leave.
    const c=p.c,d=g.r>90?3:2,img=bead(p,d),e=g.r>90?1.3:1;
    layers.forEach((q,i)=>{
     if(i===layers.length-1){p.spread(g,spots,q,d*2.1,(x,y)=>c.drawImage(img,x-d,y-d,d*2,d*2));return}
     c.beginPath();p.spread(g,spots,q,e*2.4,(x,y)=>c.rect(x-e/2,y-e/2,e,e));c.globalAlpha=q.age;c.fillStyle=p.b;c.fill();c.globalAlpha=1
    })
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();
     for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.6;c.lineWidth=now?1:.8;c.strokeStyle=now?p.ink:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const up=q.x0===q.x1,len=up?q.y0-q.y1:q.x1-q.x0,c=p.c,w=2;
    for(const e of [-2.2,2.2])up?c.drawImage(bar(p,'rail',w,len),q.x0+e-w/2,q.y1,w,len):c.drawImage(bar(p,'rail',len,w),q.x0,q.y0+e-w/2,len,w);
    for(const u of [0,.5,1]){const x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,l=u===.5?6:4;up?p.line2(x-l,y,x+l,y,p.sub,1.4):p.line2(x,y-l,x,y+l,p.sub,1.4)}
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const u=(v+1)/2;ball(p,q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u,p.mini?4.5:6.5,q.kind==='corr'&&v<0?p.hot:null)
   }
  },
  flow:{
   // A polished wire: its light and its shaded side.
   still(p,z){for(const y of z.lanes){p.line2(z.x0,y-.8,z.x1,y-.8,p.sub,.8,.55);p.line2(z.x0,y+.8,z.x1,y+.8,p.sub,.8,.25)}},
   live(p,z){
    const a=p.c.getTransform().a,unit=max(1,round(a))/a,u=max(5,round((p.mini?9:13)/unit));
    z.strip(['mercury',u].join(),o=>{
     const c=p.c,h=z.amp;
     for(let l=0;l<2;l++){
      const y=z.lanes[l],top=[],low=[];
      // Within each stretch the skin of the metal swells to the measured extreme, at its own moment. Between two it sinks to the wave itself.
      for(let i=Math.floor((o.first+o.from)/u);i*u<o.first+o.cols;i++){
       const s=i*u-o.first,neck=(f,j)=>{let v=0;for(let k=-1;k<=1;k++)v=max(v,f(min(o.cols-1,max(0,j+k))));return v},hi=j=>max(0,o.hi(j,l)),lo=j=>max(0,-o.lo(j,l));
       for(const [f,row] of [[hi,top],[lo,low]]){
        let v=0,at=s+u/2;for(let j=max(0,s);j<min(o.cols,s+u);j++)if(f(j)>v){v=f(j);at=j}
        row.push([o.at(s),neck(f,s)],[o.at(cmp(at,s+u*.25,s+u*.75)),v]);
        if((i+1)*u>=o.first+o.cols)row.push([o.at(s+u),v])
       }
      }
      if(top.length<2)continue;
      const run=(row,e,k,back,least=.7)=>{
       const q=back?row.slice().reverse():row,Y=v=>y+e*max(least,v*h*k);
       back?c.lineTo(q[0][0],Y(q[0][1])):c.moveTo(q[0][0],Y(q[0][1]));
       for(let i=1;i<q.length;i++){const m=(q[i][0]+q[i-1][0])/2;c.bezierCurveTo(m,Y(q[i-1][1]),m,Y(q[i][1]),q[i][0],Y(q[i][1]))}
      };
      const body=(k,k2,col,least)=>{c.beginPath();run(top,-1,k,false,least);run(low,1,k2,true,least);c.closePath();c.fillStyle=col;c.fill()};
      body(1,1,shade(p),1.3);
      const lake=(name,list)=>p.tile(name,0,y-h,4,h*2,(g,w,H)=>{const v=g.createLinearGradient(0,0,0,H);for(const q of list)v.addColorStop(...q);fill(g,0,0,w,H,v)},'repeat-x');
      body(.95,.95,lake('sky',p.light?[[0,tinge('#ffffff')],[.3,tinge('#c7d6e6')],[.5,tinge('#8ba0ba')]]:[[0,tinge('#ffffff')],[.3,tinge('#bcd6ff')],[.5,tinge('#6f92dc')]]));
      // Sky, the dark horizon and the warm floor, all bent by the same wave.
      body(.5,.9,p.light?tinge('#1a2231'):tinge('#0e1638'));body(.3,.9,p.light?tinge('#33425a'):tinge('#263779'));
      body(.13,.95,lake('ground',p.light?[[.4,tinge('#f0c4da')],[.62,tinge('#d9dfea')],[.8,tinge('#8c9db5')],[1,tinge('#d5dfea')]]:[[.4,tinge('#ffd0f0')],[.62,tinge('#bb9fea')],[.8,tinge('#5f76c4')],[1,tinge('#b5cbf8')]]));
      c.beginPath();run(top,-1,.74);c.strokeStyle=tinge('#ffffff');c.lineWidth=p.mini?1:1.6;c.stroke();
      c.beginPath();run(low,1,.7);c.strokeStyle=p.light?tinge('#ffffff'):tinge('#ffe3f7');c.globalAlpha=.7;c.lineWidth=.8;c.stroke();c.globalAlpha=1
     }
    },1,u).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,rows=max(6,round(b.h/(p.mini?6:8))),h=b.h/rows;
    z.raster(b,p.light?[tinge('#f1f4f8'),tinge('#c2cedb'),tinge('#8499b3'),tinge('#50647f'),tinge('#c2356f')]:[tinge('#141d42'),tinge('#33488f'),tinge('#7199ea'),tinge('#ddb0ec'),tinge('#ffffff')],round(b.w/(p.mini?4:4.6)),rows);
    // The lamp shows on what sounds. A rod in silence stays dark.
    if(!p.light)p.c.globalCompositeOperation='overlay';
    fill(p.c,b.x,b.y,b.w,b.h,p.tile('rods',b.x,b.y,4,b.h,(g,w)=>{for(let j=0;j<rows;j++){
     const v=g.createLinearGradient(0,j*h,0,j*h+h),d=p.light?tinge('#1d2733'):tinge('#060a1c');
     for(const [u,s] of [[0,rgba(d,p.light?.28:.7)],[.14,rgba(d,.1)],[.2,tinge('#ffffff00')],[.22,p.light?tinge('#ffffff80'):tinge('#ffffff90')],[.36,p.light?tinge('#ffffff50'):tinge('#ffffff70')],[.38,tinge('#ffffff00')],[.56,rgba(d,0)],[.6,rgba(d,p.light?.2:.42)],[.84,rgba(d,p.light?.1:.26)],[1,rgba(d,p.light?.34:.8)]])v.addColorStop(u,s);
     fill(g,0,j*h,w,h,v)
    }}));p.c.globalCompositeOperation='source-over'
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/13),5,11),m=36,dx=b.w*.14,rise=b.h*.52;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=b.w-dx,y=b.y+rise+(b.h-rise-1)*row.u,v=Array.from({length:m},(_,i)=>{let v=0;for(let k=i*4;k<i*4+4;k++)v=max(v,row.v(k));return v});
     const pts=v.map((q,i)=>[x0+w*i/(m-1),y-2-rise*.98*max(q*.8,(2*q+(v[i-1]??q)+(v[i+1]??q))/4)]);
     const path=()=>{c.lineTo(...pts[0]);for(let i=1;i<m-1;i++)c.quadraticCurveTo(...pts[i],(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2);c.lineTo(...pts[m-1])};
     c.beginPath();c.moveTo(x0,y);path();c.lineTo(x0+w,y);c.closePath();
     c.fillStyle=p.tile('fold',0,y-rise,4,rise,(g,W,H)=>{
      const v=g.createLinearGradient(0,0,0,H);for(const [t,s] of p.light?[[0,tinge('#ffffff')],[.34,tinge('#f3f7fb')],[.5,tinge('#c9d7e5')],[.66,tinge('#8398b1')],[.72,tinge('#1c2434')],[.86,tinge('#4a5f7c')],[1,tinge('#8fa3bb')]]:[[0,tinge('#ffffff')],[.34,tinge('#dceaff')],[.5,tinge('#8fb3f3')],[.66,tinge('#4a66ac')],[.72,tinge('#0d1438')],[.86,tinge('#22336f')],[1,tinge('#3a4f94')]])v.addColorStop(t,s);
      fill(g,0,0,W,H,v)
     },'repeat-x');c.fill();
     c.beginPath();path();c.strokeStyle=shade(p);c.lineWidth=1.5;c.stroke()
    }
   }
  },
  vol:{
   // The bulb stands beside the scale, and the round end of the tube has room inside the cell.
   layout(p,z){
    for(const t of z.tracks){
     const {e,r}=well(p,z,t);
     if(z.up){const top=max(t.y,z.y+(z.bare?1:48)+e*.43);t.h=max(4,z.y+z.h-2-r*1.6-top);t.y=top}
     else{const x=max(t.x,z.x+(p.mini?11:16)+r*1.6);t.w=max(4,min(t.x+t.w,z.x+z.w-9-e*.3)-x);t.x=x}
    }
   },
   still(p,z){
    for(const t of z.tracks){const [x,y,w,h]=well(p,z,t).box;p.box(x,y,w,h,p.light?tinge('#ffffff'):tinge('#0a1024'),min(w,h)/2,p.light?.85:.9)}
    marks(p,z)
   },
   live(p,z){
    const c=p.c;
    for(const t of z.tracks){
     const e=z.up?t.w:t.h,i=max(1.6,e*.13),q=e-2*i,len=(z.up?t.h:t.w),img=bar(p,'merc'+z.up,z.up?q:len,z.up?len:q,{flat:true,rim:.3},z.up),hot=bar(p,'mercb'+z.up,z.up?q:len,z.up?len:q,{flat:true,rim:.3,tint:p.b},z.up);
     // The mercury is one long rod: its round end stands at the level, the rest is hidden in the bulb.
     const pour=(img,u,al)=>{
      u=fit(u);if(u<=0)return;const W=img.width,H=img.height;c.globalAlpha=al;
      z.up?c.drawImage(img,0,0,W,H*u,t.x+i,t.y+t.h*(1-u),q,t.h*u):c.drawImage(img,W*(1-u),0,W*u,H,t.x,t.y+i,t.w*u,q);c.globalAlpha=1
     };
     if(t.peak>t.body)pour(hot,t.peak,.75);pour(img,t.body,1);
     if(t.hold>0){const u=min(1,t.hold);z.up?ball(p,t.x+t.w/2,t.y+t.h*(1-u),q*.56,t.hold>z.hot?p.hot:null):ball(p,t.x+t.w*u,t.y+t.h/2,q*.56,t.hold>z.hot?p.hot:null)}
     // The bulb comes last: it covers the square foot of the rod and carries the name.
     const {r,x,y,box:[X,Y,w,h]}=well(p,z,t);c.drawImage(glass(p,w,h,z.up),X,Y,w,h);
     c.drawImage(p.sprite('bulb'+t.name,r*2,r*2,()=>{ball(p,r,r,r);p.disc(r,r,min(11,r*.62),p.bg);p.text(t.name,r,r+.5,min(12,r*.95),p.ink,'center','read')}),x-r,y-r,r*2,r*2)
    }
   }
  },
  loud:{
   still(p,z){const {cx,cy,R}=dish(z);p.disc(cx,cy,R*1.04,p.light?tinge('#f7f9fc'):tinge('#0a1024'));torus(p,cx,cy,R*1.13,R*.1);if(z.goal!=null)p.ring(cx,cy,grown(z.goal)*R,p.hot,1.4)},
   live(p,z){
    const {big}=z,{cx,cy,R}=dish(z),y=big.y+big.h*.54,size=p.fits('−88.8',cx-R*1.16-big.x-14,big.h*.86);
    const r=grown(z.now)*R;if(R>0)p.c.drawImage(bead(p,R),cx-r,cy-r,r*2,r*2);figure(p,z.value,big.x-1,y,size)
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.6);
    p.c.drawImage(bar(p,'base',z.b.w+4,3.4,{rim:.2}),z.b.x-2,z.end-.2,z.b.w+4,3.4)
   },
   live(p,z){
    const c=p.c,b=z.b;
    for(const q of z.cols){
     const w=min(q.w*.8,b.h*.36),H=b.h+w,img=bar(p,'tower'+(q.out?1:0),w,H,{flat:true,tint:q.out?p.hot:null},true),h=z.end-q.y;
     if(q.v>.004)c.drawImage(img,0,0,img.width,img.height*h/H,q.x-w/2,q.y,w,h);
     // The goal is a sleeve of glass round the capsule.
     if(q.lo!=null&&q.hi!=null){const W=w+10,y=q.hi,G=q.lo-q.hi;c.beginPath();c.roundRect(q.x-W/2,y,W,G,3);c.globalAlpha=p.light?.35:.22;c.fillStyle=tinge('#ffffff');c.fill();c.globalAlpha=1;c.strokeStyle=p.ink;c.lineWidth=1.2;c.stroke()}
     if(q.hold!=null&&q.hold<z.end-2)ball(p,q.x,q.hold,4.5)
    }
   }
  },
  // A bank of flow meters: glass tubes with a ball that floats at the song. The two collars leave the target open.
  tone:{
   still(p,z){
    const {b,end}=z,c=p.c,t=bank(p,z),cols=z.columns(t.n);
    for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.6);
    if(z.off)p.line2(b.x,z.zero,b.x+b.w,z.zero,p.sub,1,.8);
    for(const x of z.xs.slice(1,-1))p.box(x-.6,end+2.4,1.2,2.6,p.sub);
    const tube=glass(p,t.w,t.h,true),e=t.w*.5,hh=cmp(t.w*.34,2.8,5.4),W=t.w+min(t.w*.42,6),collar=bar(p,'collar',W,hh,{rim:.3},false);
    for(const q of cols){
     p.box(q.x-e,t.y,t.w,t.h,p.light?tinge('#dfe5ed'):tinge('#080d20'),e);
     if(z.band)p.box(q.x-e+.5,q.hi,t.w-1,q.lo-q.hi,p.light?tinge('#ffffff'):tinge('#2c3d78'));
     if(z.off)p.line2(q.x-e+1,z.zero,q.x+e-1,z.zero,p.sub,1,.9);
     c.drawImage(tube,q.x-e,t.y,t.w,t.h);
     if(!z.band)bulb(p,q.x,t); // without a target they are thermometers
     // The inner edges of the collars are the edges of the target.
     if(z.band){c.drawImage(collar,q.x-W/2,q.hi-hh,W,hh);c.drawImage(collar,q.x-W/2,q.lo,W,hh)}
    }
   },
   live(p,z){
    const c=p.c,t=bank(p,z),cols=z.columns(t.n),i=max(1,t.w*.13),w=t.w-2*i;
    if(!z.band){
     const H=z.b.h+w,img=bar(p,'quick',w,H,{flat:true,rim:.3},true);
     for(const q of cols){const h=t.y+t.h-t.w*.9-q.y;if(h>1)c.drawImage(img,0,0,img.width,img.height*min(1,h/H),q.x-w/2,q.y,w,h);bulb(p,q.x,t)}
     return
    }
    c.beginPath();for(const q of cols)if(q.out){const from=q.out>0?q.hi:q.lo;c.rect(q.x-t.w*.12,min(from,q.y),t.w*.24,Math.abs(q.y-from))}c.fillStyle=p.hot;c.fill();
    for(const q of cols)ball(p,q.x,q.y,t.w*.47,q.out?p.hot:null)
   }
  },
  // The moment is a band of polished metal that hangs from the measured line and lags behind it below.
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.6);if(z.goal!=null){p.c.setLineDash([6,3]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1,.9);p.c.setLineDash([])}},
   live(p,z){
    const c=p.c,{b,end}=z,deep=min(16,b.h*.2),lots=z.lines[0].filter(r=>r.length>5).map(run=>{
     const top=run.filter((_,i)=>i%2<1||i===run.length-1),n=top.length,R=max(2,round(n/60));let sum=0,m=0,j=0,k=0;
     return top.map(([x,y],i)=>{while(j<n&&j<=i+R){sum+=top[j++][1];m++}while(k<i-R){sum-=top[k++][1];m--}return [x,y,min(end,max(y+deep*.45,sum/m+deep))]})
    });
    const band=(u,v,col)=>{
     c.beginPath();
     for(const q of lots){q.forEach(([x,y,l],i)=>i?c.lineTo(x,y+(l-y)*u):c.moveTo(x,y+(l-y)*u));for(let i=q.length-1;i>=0;i--)c.lineTo(q[i][0],q[i][1]+(q[i][2]-q[i][1])*v);c.closePath()}
     c.fillStyle=col;c.fill()
    };
    const few=deep<13;
    for(const q of p.light?few?[[0,1,tinge('#28334a')],[.3,.56,tinge('#ffffff')],[.72,.9,tinge('#c9b3c6')]]:[[0,1,tinge('#28334a')],[.24,.5,tinge('#ffffff')],[.5,.64,tinge('#b4c4d6')],[.64,.8,tinge('#e6bfd4')],[.8,.93,tinge('#93a5bb')]]:few?[[0,1,tinge('#6d83cf')],[0,.36,tinge('#ffffff')],[.4,.68,tinge('#0c1335')],[.68,.86,tinge('#f0b9e4')]]:[[0,1,tinge('#5c78c2')],[0,.3,tinge('#ffffff')],[.3,.48,tinge('#a9c6fa')],[.48,.68,tinge('#0c1335')],[.68,.82,tinge('#f0b9e4')],[.82,.94,tinge('#6d83cf')]])band(...q);
    z.lines.forEach((runs,k)=>{if(k)for(const run of runs){p.stroke(run,p.bg,k>1?4.6:3.8);p.stroke(run,z.inks[k],k>1?2.3:1.7)}const end=runs.at(-1)?.at(-1);if(end)ball(p,end[0],end[1],k?5:3.6,k?z.inks[k]:null)})
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.45)},
   live(p,z){z.lines.forEach((pts,l)=>{const w=p.mini?3:5;wire(p,pts,w,l?p.b:p.a);ball(p,...pts.at(-1),w*.9,l?p.b:p.a)})}
  },
  vu:{
   // The lower tube stands right over the numbers.
   layout(p,z){const top=z.y+(p.mini?24:34),H=z.foot-top;for(const t of z.tracks){t.h=cmp(H*.3,7,p.mini?30:40);t.y=top+H*(t.l?1:.5)-t.h-9}},
   still(p,z){
    for(const t of z.tracks){
     p.box(t.x,t.y,t.w,t.h,p.light?tinge('#ffffff'):tinge('#0a1024'),3,p.light?.8:.9);p.c.beginPath();p.c.roundRect(t.x,t.y,t.w,t.h,3);p.c.strokeStyle=p.light?tinge('#8e9db2'):tinge('#5a70ab');p.c.lineWidth=1;p.c.stroke();
     for(const v of z.marks){const x=t.x+t.w*z.at(v);p.line2(x,t.y+t.h+2,x,t.y+t.h+(v?5:8),v>0?p.hot:p.sub,v?1:1.8)}
    }
   },
   live(p,z){
    const c=p.c;
    for(const t of z.tracks)if(t.u>0){
     const r=t.h*.38,W=min(12,t.h*.6),x=t.x+t.w*t.u,H=t.h-3,tint=t.v>0?p.hot:null,img=bar(p,'shaft',t.w,r,{flat:true});
     c.drawImage(img,0,0,img.width*t.u,img.height,t.x,t.y+(t.h-r)/2,t.w*t.u,r);
     // The front face of the piston stands at the level.
     c.drawImage(p.sprite('head'+(tint||''),W,H,g=>{cast(p,g,W,H,(x,y,o)=>{o.d=min(x,W-x,y,H-y);o.x=0;o.y=(y/H-.5)*2},{lamp:over,tint});for(const u of [.3,.5])fill(g,W*u-.5,0,1,H,rgba(shade(p),.7))}),max(t.x,x-W),t.y+1.5,W,H)
    }
   }
  },
  corr:{
   still(p,z){itself.slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,size=min(big.h*.62,big.w*.17);
    // The two rings side by side leave the number free.
    const R=min(big.h*.38,big.w*.13,(big.w-p.wide('−0.00',size,'figure')-6)/5),t=R*.24,cx=big.x+big.w-R*2.5,y=big.y+big.h*.5;
    v<0?p.text(z.text,big.x,y,size,p.hot,'left','figure'):figure(p,z.text,big.x,y,size);
    if(!Number.isFinite(v))return;
    // Two links: one ring when both channels agree, chained at 0, side by side when they oppose each other.
    const off=(1-v)/2*(R+t);torus(p,cx-off,y,R,t);torus(p,cx+off,y,R,t,p.b);torus(p,cx-off,y,R,t,null,true);
    itself.slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const y=r.y+r.h*.74;p.line2(r.x,y,r.x+r.w,y,p.sub,1,.5);for(let i=0;i<=4;i++)p.line2(r.x+r.w*i/4,y-3,r.x+r.w*i/4,y+3,p.sub,1.2,.8)}},
   live(p,z){
    for(const r of z.rows)if(r.v>.01){
     const c=p.c,y=r.y+r.h*.74,h=min(11,r.h*.2),n=14,e=r.w*r.v/n,s=max(1.6,h*.3);
     const turns=back=>{c.beginPath();for(let i=0;i<n-back;i++){const x=r.x+e*i;back?(c.moveTo(x+e*.62,y-h),c.lineTo(x+e,y+h)):(c.moveTo(x,y+h),c.lineTo(x+e*.62,y-h))}};
     turns(true);c.lineWidth=s;c.strokeStyle=dim(p);c.stroke();
     turns(false);c.lineWidth=s+1.4;c.strokeStyle=shade(p);c.stroke();c.lineWidth=s;c.strokeStyle=r.i?p.b:pale(p);c.stroke();c.lineWidth=s*.35;c.strokeStyle=gleam(p);c.stroke();
     ball(p,r.x+r.w*r.v,y,h*.8,r.i?p.b:null)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // What the filter takes away stands behind a frosted pane. Its polished lower edge is the curve.
   const pane=new Path2D(path);pane.lineTo(b.w,z.zero);pane.lineTo(0,z.zero);pane.closePath();
   c.fillStyle=p.tile('pane',0,0,220,b.h,(g,w,h)=>{
    fill(g,0,0,w,h,rgba(p.light?tinge('#7f97b3'):tinge('#a9c4f4'),.2));
    for(const [x,e,al] of [[12,46,.2],[66,9,.26],[142,24,.14]])for(const o of [-w,0,w])polygon(g,[[x+o+h*.5,0],[x+o+e+h*.5,0],[x+o+e,h],[x+o,h]],rgba(tinge('#ffffff'),p.light?al*1.7:al*.6))
   },'repeat-x');c.fill(pane);
   for(const [w,col,d] of [[7.4,p.bg,0],[5,shade(p),0],[3.4,p.light?tinge('#71869f'):tinge('#86a4e0'),0],[1.2,gleam(p),-.6]]){c.translate(0,d);c.strokeStyle=col;c.lineWidth=w;c.stroke(path);c.translate(0,-d)}
   c.drawImage(bar(p,'stem',2.6,b.h-20),x-1.3,20,2.6,b.h-20);
   ball(p,x,y,11);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.92);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // A level tube: e thick, with a bulb of radius r round (x,y) that is never narrower than the tube, and its glass from there to past 0 dB.
 function well(p,z,t){
  const e=z.up?t.w:t.h,r=max(min(p.mini?10:15,e*.78),e/2+.5),x=z.up?t.x+e/2:t.x-r*.6,y=z.up?t.y+t.h+r*.6:t.y+e/2,g=e*.3;
  return {e,r,x,y,box:z.up?[t.x,t.y-g,e,y+e/2-t.y+g]:[x-e/2,t.y,t.x+t.w+g-x+e/2,e]}
 }
 function marks(p,z){
  const [a]=z.tracks;
  for(const db of z.marks){
   const u=z.at(db);
   if(z.up){p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right')}
   else if(a.h>9&&a.w>170)for(const t of z.tracks)p.box(t.x+t.w*u-.6,t.y+t.h+3,1.2,4,db>-7?p.hot:p.sub)
  }
 }
 // The tubes of the tonal balance: how many, how wide, and where they stand.
 function bank(p,{b,y}){const n=round(b.w/cmp(b.w/17,14,28)),w=min(17,b.w/n*.62),top=max(b.y-w*.5-1,y+(p.mini?31:36));return {n,w,y:top,h:b.y+b.h+2-top}}
 function bulb(p,x,t){const r=t.w*.66;ball(p,x,t.y+t.h-r+1.5,r)}
 // A window bolted to a hull. The clear pane is what can sound, engraved with its edge; the corners are frosted.
 function porthole(p,cx,cy,r){
  const c=p.c,a=r*.018,q=[[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]],ring=[...q,q[0]];
  // The flange is turned on a lathe, so its reflections run along the radius.
  const S=r*2.24;c.drawImage(p.sprite('flange',S,S,g=>cast(p,g,S,S,(x,y,o)=>{const a=atan2(y-S/2,x-S/2),v=.92*sin(a*2+.5+.35*sin(a*3)),k=.92*cos(a*2+.5);o.d=r*.06-Math.abs(hypot(x-S/2,y-S/2)-r*1.06);o.x=v;o.y=k*.5},{rim:0})),cx-S/2,cy-S/2,S,S);
  for(let i=0;i<8;i++){const x=cx+r*1.066*sin((i+.5)*PI/4),y=cy-r*1.066*cos((i+.5)*PI/4),e=max(1.8,r*.03);const hex=(k,d)=>Array.from({length:6},(_,j)=>[x+e*k*cos(j*PI/3+i*.7)-d,y+e*k*sin(j*PI/3+i*.7)-d]);p.disc(x,y,e*1.45,shade(p));polygon(c,hex(1.15,0),p.light?tinge('#8fa3bb'):tinge('#7f9be0'));polygon(c,hex(.8,e*.14),gleam(p))}
  torus(p,cx,cy,r*1.115,a);
  p.disc(cx,cy,r*1.005,p.light?tinge('#dbe2eb'):tinge('#1c274f'));polygon(c,q,p.light?tinge('#fbfcfe'):tinge('#080d20'));
  p.line2(cx,cy-r,cx,cy+r,p.sub,.8,.45);p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.45);
  p.stroke(ring.map(([x,y])=>[cx+(x-cx)*.5,cy+(y-cy)*.5]),p.sub,.8,.35);
  for(let i=0;i<4;i++)for(let j=1;j<8;j++){const [x,y]=q[i],[X,Y]=ring[i+1],u=j/8,d=(j%4?.03:.055)*r,mx=(x+X)/2-cx,my=(y+Y)/2-cy,k=hypot(mx,my);p.line2(x+(X-x)*u,y+(Y-y)*u,x+(X-x)*u+mx/k*d,y+(Y-y)*u+my/k*d,p.sub,.9,.8)}
  // A cut in glass: its far side catches the light.
  c.save();c.translate(.9,.9);p.stroke(ring,gleam(p),1.3);c.restore();p.stroke(ring,p.light?shade(p):tinge('#a9c4f4'),1.4);
  torus(p,cx,cy,r*1.022,r*.02)
 }
 // The dial beside the number: a ball that swells with the loudness.
 function dish({big,bare}){const R=min(big.h*(bare?.39:.42),big.w*.15);return {R,cx:big.x+big.w-R*1.2-min(14,big.w*.04),cy:big.y+big.h*(bare?.5:.53)}}
 function grown(u){return .22+.78*u}
},'#5d83d4');
