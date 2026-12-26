'use strict';
// Stained Glass. A cathedral window: panes of one clear colour each, held by lead, and gold for what is measured.
design(8,(tinge,itself)=>{
 const {PI,sin,cos,acos,min,max,round,floor,hypot,abs}=Math,TAU=PI*2,rnd=noiseV;
 const caps='Copperplate,"Copperplate Gothic Light",serif',plain='Optima,"Gill Sans",sans-serif';
 const jewels=[tinge('#7b52d8'),tinge('#2f74e6'),tinge('#14a37d'),tinge('#f5b32e'),tinge('#e63a57')],[violet,blue,green,amber,ruby]=jewels;
 const lead=p=>p.light?tinge('#1d2429'):tinge('#02060a'),gold=p=>p.light?tinge('#a8730f'):tinge('#f2c465'),rail=p=>p.light?tinge('#1d2429'):tinge('#8d7440'),bright=p=>p.light?tinge('#dc9a1a'):tinge('#f2c465');
 // One pane: the colour of its place between quiet and loud, never quite the same as its neighbour's.
 const tint=(p,col,seed,lit=true)=>{
  const u=rnd(seed),v=u<.5?mixRGB(col,tinge('#0b1030'),(.5-u)*.5):mixRGB(col,tinge('#fff6d8'),(u-.5)*(p.light?.62:.42));
  return lit?v:mixRGB(v,p.bg,p.light?.8:.83)
 };
 const pane=(p,u,seed,lit)=>tint(p,jewels[cmp(round(u*4.2-.1+(rnd(seed*3+1)-.5)*1.15),0,4)],seed,lit);
 const poly=(g,q,col)=>{g.beginPath();for(const v of q)g.lineTo(v[0],v[1]);g.closePath();if(col){g.fillStyle=col;g.fill()}};
 const cames=(g,p,w=1.4)=>{g.strokeStyle=lead(p);g.lineWidth=w;g.stroke()};
 // A lancet from its sill at `foot` to its point.
 const lancet=(c,x0,x1,foot,X,Y,spring)=>{
  const s=min(foot,spring),k=Y+(s-Y)*.36;
  c.moveTo(x0,foot);c.lineTo(x0,s);c.quadraticCurveTo(x0,k,X,Y);c.quadraticCurveTo(x1,k,x1,s);c.lineTo(x1,foot);c.closePath()
 };
 // The stone that marks a value: long, cut to a point at both ends, set in gold.
 const stone=(p,x,y,h,col=ruby,al=1)=>{
  const w=h*.62,s=p.sprite('stone'+col,w+4,h*2+4,(g,W,H)=>{
   const X=W/2,Y=H/2,a=w/2,q=[[X,Y-h],[X+a,Y-h*.5],[X+a,Y+h*.5],[X,Y+h],[X-a,Y+h*.5],[X-a,Y-h*.5]];
   poly(g,q,col);poly(g,[q[0],q[5],q[4],[X,Y+h*.35],[X,Y-h*.35]],mixRGB(col,tinge('#ffffff'),.34));poly(g,[[X,Y+h*.35],q[4],q[3],q[2]],mixRGB(col,tinge('#12001a'),.3));
   poly(g,q);g.lineWidth=2.6;g.strokeStyle=lead(p);g.stroke();g.lineWidth=1.2;g.strokeStyle=gold(p);g.stroke()
  });
  p.c.globalAlpha=al;p.c.drawImage(s,x-w/2-2,y-h-2,w+4,h*2+4);p.c.globalAlpha=1
 };
 // The rim under the measured line, with half its points: of every four neighbours the highest and the lowest stay.
 const sparse=q=>{
  if(q.length<400)return q;const o=[];
  for(let i=0;i<q.length;i+=4){let a=i,b=i;for(let j=i+1;j<i+4&&j<q.length;j++){if(q[j][1]<q[a][1])a=j;if(q[j][1]>q[b][1])b=j}o.push(q[min(a,b)]);if(a!==b)o.push(q[max(a,b)])}
  o.push(q[q.length-1]);return o
 };
 const thread=(p,pts,w,col,edge=lead(p),rim=2.2)=>{p.c.lineJoin='bevel';p.stroke(sparse(pts),edge,w+rim);p.stroke(pts,col||bright(p),w);p.c.lineJoin='round'};
 const polar=(x,y,r,t)=>[x+r*sin(t),y-r*cos(t)];
 const wedge=(g,x,y,a,b,t0,t1)=>{g.beginPath();g.arc(x,y,b,t0-PI/2,t1-PI/2);g.arc(x,y,a,t1-PI/2,t0-PI/2,true);g.closePath()};
 // The rose. Its rings of panes end at a quarter, a half and three quarters of the way out.
 const rose=(p,R,x,y,lit,inner)=>{
  // A small window has half as many panes. `lit` below zero: quiet glass, as a ground for samples.
  const n=R<64?6:12,g=p.c,at=u=>R*(inner+(1-inner)*u),w=max(min(.8,R/32),R/110),a=PI/n,quiet=lit<0,web=lit>0?lead(p):mixRGB(lead(p),p.bg,p.light?quiet?.72:.5:quiet?.3:0);
  const cames=(g,p,w)=>{g.strokeStyle=web;g.lineWidth=w;g.stroke()},paint=(col,seed)=>{g.fillStyle=quiet?mixRGB(tint(p,col,seed,false),p.bg,.55):tint(p,col,seed,lit);g.fill();cames(g,p,w)};
  for(let i=0;i<n;i++){
   const t=i*2*a;
   wedge(g,x,y,at(0),at(.25),t-a,t+a);paint(i%2?amber:ruby,i);
   wedge(g,x,y,at(.25),at(.5),t-a,t+a);paint(violet,i+20);
   g.beginPath();g.moveTo(...polar(x,y,at(.25),t-a*.72));g.quadraticCurveTo(...polar(x,y,at(.42),t-a*.85),...polar(x,y,at(.5),t));g.quadraticCurveTo(...polar(x,y,at(.42),t+a*.85),...polar(x,y,at(.25),t+a*.72));g.closePath();paint(i%2?blue:green,i+40)
  }
  for(let i=0;i<2*n;i++){
   const t=i*a+a/2,b=a/2;
   wedge(g,x,y,at(.5),at(.75),t-b,t+b);paint(blue,i+60);
   g.beginPath();g.arc(...polar(x,y,at(.625),t),min(at(.625)*sin(b)*.8,R*(1-inner)*.1),0,TAU);paint(i%2?amber:ruby,i+90);
   wedge(g,x,y,at(.75),at(1),t-b,t+b);paint(i%2?green:violet,i+120);
   g.beginPath();g.moveTo(...polar(x,y,at(.75),t-b*.8));g.quadraticCurveTo(...polar(x,y,at(.92),t-b*.95),...polar(x,y,at(1),t));g.quadraticCurveTo(...polar(x,y,at(.92),t+b*.95),...polar(x,y,at(.75),t+b*.8));g.closePath();paint(i%2?amber:blue,i+150)
  }
  for(const u of [.25,.5,.75]){g.beginPath();g.arc(x,y,at(u),0,TAU);cames(g,p,w*1.8)}
  // The boss in the middle.
  g.beginPath();g.arc(x,y,at(0),0,TAU);g.fillStyle=tint(p,blue,3,!quiet);g.fill();cames(g,p,w*2);if(quiet)return;
  for(let i=0;i<6;i++){g.beginPath();g.arc(...polar(x,y,at(0)*.58,i*PI/3),at(0)*.3,0,TAU);g.fillStyle=tint(p,i%2?ruby:amber,i+7);g.fill();cames(g,p,w)}
  g.beginPath();g.arc(x,y,at(0)*.32,0,TAU);g.fillStyle=gold(p);g.fill();cames(g,p,w)
 };
 // The lunette, for the half circle. Round lights that touch each other, the arch and the sill: [x, y, radius]. The small pair lies at L and R exactly.
 const rounds=[[0,.5,.5],[-.7071,.25,.25],[.7071,.25,.25],[-.6168,.6168,.1277],[.6168,.6168,.1277],[-.4142,.0858,.0858],[.4142,.0858,.0858]];
 const lunette=(p,R,x,y,lit)=>{
  const c=p.c,few=R<64,quiet=lit<0,w=max(min(.8,R/32),R/115),web=lit>0?lead(p):mixRGB(lead(p),p.bg,p.light?quiet?.74:.55:quiet?.3:0);
  const glass=(col,seed)=>quiet?mixRGB(tint(p,col,seed,false),p.bg,.55):tint(p,col,seed,lit),edge=k=>{c.strokeStyle=web;c.lineWidth=w*k;c.stroke()};
  const light=(X,Y,r,col,seed,k=1)=>{c.beginPath();c.arc(X,Y,r,0,TAU);c.fillStyle=glass(col,seed);c.fill();edge(k)};
  c.save();c.beginPath();c.arc(x,y,R,PI,0);c.closePath();c.clip();
  // Quarries fill what the round lights leave.
  const n=few?5:9,d=R/n;
  for(let j=0;j<=2*n;j++)for(let i=-n;i<=n;i++)if((i+j)%2===0){const X=x+i*d,Y=y-j*d*.62;poly(c,[[X,Y-d*.62],[X+d,Y],[X,Y+d*.62],[X-d,Y]],glass(j%4===1?violet:blue,i*7+j*3+200));edge(.8)}
  rounds.forEach(([u,v,s],i)=>{
   const X=x+u*R,Y=y-v*R,r=s*R;
   if(i>2){light(X,Y,r,i<5?amber:green,i+300,1.8);if(!few)light(X,Y,r*.5,i<5?ruby:blue,i+310);return}
   // A border of short panes, and in it the lights that fill a circle: seven in the middle one, four beside it.
   const m=i?few?6:12:few?10:20,b=r*(i?.8:.84),k=i?4:6,q=b*(i?Math.SQRT2-1:1/3);
   for(let j=0;j<m;j++){wedge(c,X,Y,b,r,(j-.5)*TAU/m,(j+.5)*TAU/m);c.fillStyle=glass(j%2?i?violet:green:blue,i*30+j);c.fill();edge(1)}
   light(X,Y,b,i?blue:violet,i+330,1.4);
   for(let j=0;j<k;j++){
    const [a,o]=polar(X,Y,b-q,j*TAU/k+(i?PI/4:0)),col=i?j%2?ruby:amber:j%2?blue:green;light(a,o,q,col,i*20+j+340,1.3);
    // A large window has its lights cut into panes.
    if(R>84)for(let s=0;s<(i?4:8);s++){wedge(c,a,o,q*.42,q,s*TAU/(i?4:8),(s+1)*TAU/(i?4:8));c.fillStyle=glass(col,i*90+j*11+s+500);c.fill();edge(.7)}
    if(!few)light(a,o,q*.42,i?blue:j%2?green:amber,i*20+j+360)
   }
   light(X,Y,i?q*.55:q,i?green:amber,i+390,1.3);if(!i&&!few){if(R>84)for(let s=0;s<8;s++){wedge(c,X,Y,q*.5,q,s*TAU/8,(s+1)*TAU/8);c.fillStyle=glass(amber,s*7+600);c.fill();edge(.7)}light(X,Y,q*.5,violet,395)}
   c.beginPath();c.arc(X,Y,r,0,TAU);edge(2.2)
  });
  c.restore()
 };
 const lights2=(p,g)=>p.sheet('lunette',g.cx-g.r,g.cy-g.r,2*g.r,g.r+2,()=>lunette(p,g.r,g.r,g.r,1),'no-repeat');
 return {
  type:{title:[caps,700,.98,1.5],note:[plain,500,1.03,.25],figure:['Baskerville,"Big Caslon",serif',700,1.16,0],read:[caps,700,1,.2]},
  paper(p,s){
   // The wall round the window: a moulding with hollowed corners.
   const {x,y,w,h}=s,c=p.c,d=1.5,r=p.mini?4.5:6.5,X=x+w-d,Y=y+h-d;
   c.beginPath();c.moveTo(x+d+r,y+d);c.lineTo(X-r,y+d);c.arc(X,y+d,r,PI,PI/2,true);c.lineTo(X,Y-r);c.arc(X,Y,r,-PI/2,PI,true);c.lineTo(x+d+r,Y);c.arc(x+d,Y,r,0,-PI/2,true);c.lineTo(x+d,y+d+r);c.arc(x+d,y+d,r,PI/2,0,true);c.closePath();
   c.fillStyle=p.light?tinge('#f1eee6'):tinge('#091a22');c.fill();c.lineWidth=1;c.strokeStyle=mixRGB(p.bg,p.light?tinge('#5b523c'):gold(p),p.light?.34:.3);c.stroke()
  },
  title(p,v,x,y,size){p.text(v,x,y+.5,size,p.light?p.ink:gold(p),'left','title')},
  freq:{
   still(p,z){
    const {b,end,xs,ys}=z,c=p.c,n=lights(b,p.mini),w=b.w/n;
    // The unlit lights, as high as the scale.
    c.beginPath();for(let i=0;i<n;i++)lancet(c,b.x+i*w+1,b.x+(i+1)*w-1,end,b.x+(i+.5)*w,b.y,b.y+w*1.15);
    c.fillStyle=mixRGB(p.bg,p.light?tinge('#7f9bb0'):tinge('#2f74e6'),p.light?.13:.11);c.fill();
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.8);
    p.box(b.x,end,b.w,1.6,rail(p));for(const q of xs)p.box(q.x-.8,end+1,1.6,4,p.sub)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(z.hold){c.setLineDash([2,3]);for(const q of z.hold)p.stroke(q,p.sub,1.2,.9);c.setLineDash([])}
    if(pts){
     const n=lights(b,m),w=b.w/n,pitch=b.h/max(3,round(b.h/(w*1.18))),list=p.columns(pts,b,n);p.row=y=>b.y+pitch*floor((y-b.y)/pitch+.01);
     c.beginPath();for(const q of list)if(end-q.y>1)lancet(c,q.x+1,q.x+q.w-1,end,q.at,q.y,q.y+min((end-q.y)*.7,w*1.25));
     c.fillStyle=p.sheet('lights',b.x,b.y,b.w,b.h,(g,W,H)=>{
      const h=H/max(3,round(H/(w*1.18)));
      for(let i=0;i<n;i++)for(let j=0;j*h<H;j++){
       const x=i*w,y=j*h,u=1-(y+h/2)/H,k=i*13+j*7,soft=(u,k)=>mixRGB(pane(p,u,k,true),p.light?tinge('#ffffff'):tinge('#030a16'),p.light?.2:.2);
       // Every third light holds medallions, the others lozenges.
       fill(g,x,y,w+.5,h+.5,soft(u-.16,k));
       if(u<.33){g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);cames(g,p);continue}
       if(i%3!==1){poly(g,[[x+w/2,y],[x+w,y+h/2],[x+w/2,y+h],[x,y+h/2]],soft(u+.04,k+5));cames(g,p)}
       else{g.beginPath();g.arc(x+w/2,y+h/2,min(w,h)*.4,0,TAU);g.fillStyle=soft(u+.12,k+5);g.fill();cames(g,p)}
       g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y);cames(g,p)
      }
      if(m){g.beginPath();for(let i=0;i<n;i++)for(const e of [1.5,w-1.5]){g.moveTo(i*w+e,0);g.lineTo(i*w+e,H)}cames(g,p,1.2)}
     },'no-repeat');c.fill();
     // In a small cell the lead at the sides is part of the glass: one line less to draw.
     if(!m){c.strokeStyle=lead(p);c.lineWidth=2.2;c.stroke()}
     thread(p,pts,m?1.2:1.5,z.paint,z.paint&&p.light?tinge('#fffaf0'):undefined,1.7)
    }
    if(z.other)thread(p,z.other,1.5,p.hot,p.light?tinge('#fffaf0'):undefined,1.7);
   },
   sign(p,{at:[x,y],b,alone}){const h=min((p.mini?5:7)+(alone?2:0),round(y-b.y)/2);if(h>1)stone(p,x,y-h,h)}
  },
  space:{ring:true,rim:.12,
   half:{rim:.13,
    still(p,g){
     const {cx,cy,r}=g,c=p.c,m=p.mini,foot=m?3:min(9,r*.07),stone1=p.light?tinge('#cbc3b1'):tinge('#17333f'),stone2=p.light?tinge('#ddd6c6'):tinge('#28505f'),R=r*1.12;
     // The arch of stone and the jewels in it. Those at L, mono and R are cut to a point.
     c.beginPath();c.arc(cx,cy,R,PI,0);c.closePath();c.fillStyle=stone1;c.fill();c.lineWidth=p.light?1.4:1;c.strokeStyle=rail(p);c.stroke();
     lunette(p,r,cx,cy,g.view===1?-1:0);
     if(r>24)p.ring(cx,cy,r*.5,p.light?lead(p):gold(p),.8,.45,PI,0);
     p.ring(cx,cy,r,p.light?lead(p):gold(p),1.3,1,PI,0);
     const n=m?8:16;
     for(let i=0;i<=n;i++){
      const at=i*180/n,[x,y]=g.at(at,1.062);if(i===0||i===n)continue;
      if(i%(n/4)){p.disc(x,y,r*.026,tint(p,[blue,violet,green][i%3],i));if(p.light&&!m)p.ring(x,y,r*.026,lead(p),.9)}
      else{const t=(at-90)*PI/180,q=[[0,-.052],[.034,0],[0,.052],[-.034,0]].map(([a,b])=>[x+r*(a*cos(t)-b*sin(t)),y+r*(a*sin(t)+b*cos(t))]);poly(c,q,p.light?amber:gold(p));c.lineWidth=1;c.strokeStyle=lead(p);c.stroke()}
     }
     // The sill: a slab, and the course under it.
     const X=r*1.13;p.box(cx-X+foot*.8,cy+foot*.5,2*X-foot*1.6,foot*.5,stone1);p.box(cx-X,cy,2*X,foot*.62,stone2);
     p.line2(cx-X,cy,cx+X,cy,rail(p),p.light?1.6:1.2);if(!m)p.line2(cx-X,cy+foot*.62,cx+X,cy+foot*.62,p.light?lead(p):rail(p),.8,.7)
    },
    live(p,g,body,edge){
     const c=p.c,q=p.outline(g,body),k=g.r<64?.7:1;c.fillStyle=lights2(p,g);c.fill(q);c.strokeStyle=lead(p);c.lineWidth=1.6;if(!edge||g.r>64)c.stroke(q);
     if(!edge&&p.sectors(body,36).filter(v=>v.u>.02).length<3)edge=body;
     if(edge){const o=p.outline(g,edge);c.lineWidth=(p.light?4:2.8)*k;c.stroke(o);c.lineWidth=(p.light?1.9:1.3)*k;c.strokeStyle=bright(p);c.stroke(o)}
    },
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?1:2;c.save();c.lineCap='butt';c.lineWidth=g.r>90?1.7:1.2;
     if(past){c.strokeStyle=violet;c.globalAlpha=.5;p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
     // Light that falls through the window: the panes colour it.
     const lit=lights2(p,g),q=p.outline(g,body);c.strokeStyle=lit;c.lineWidth*=1.5;p.spokes(g,edge,body,k);c.stroke();
     c.fillStyle=lit;c.fill(q);c.strokeStyle=lead(p);c.lineWidth=3;c.stroke(q);c.strokeStyle=bright(p);c.lineWidth=1.3;c.stroke(q);c.restore()
    },
    // Each sample is a chip of the pane it falls on.
    dots(p,g,spots,layers){
     const c=p.c,s=g.r>90?2.7:2;c.save();c.lineCap='butt';c.strokeStyle=lights2(p,g);
     layers.forEach((q,i)=>{
      const now=i===layers.length-1,d=now?s:s*.75;c.beginPath();p.spread(g,spots,q,d*1.25,(x,y)=>{c.moveTo(x-d/2,y-d/2);c.lineTo(x+d/2,y+d/2)});
      c.globalAlpha=now?1:q.age;c.lineWidth=d*1.414;c.stroke()
     });
     c.restore()
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c;
    if(plane){
     // A leaded square: its border of small panes begins where sound must end.
     const side=(d,i)=>[cx+d*sin(i*PI/2),cy-d*cos(i*PI/2)],mixp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],R=r*1.1,n=8;
     for(let i=0;i<4;i++)for(let k=0;k<n;k++){
      const A=side(r,i),B=side(r,i+1),C=side(R,i),D=side(R,i+1);
      poly(c,[mixp(A,B,k/n),mixp(A,B,(k+1)/n),mixp(C,D,(k+1)/n),mixp(C,D,k/n)],tint(p,[ruby,blue,amber,blue][(k+i)%4],i*9+k));cames(c,p,1.4)
     }
     const N=4,P=(a,b)=>{const u=a/N*2-1,v=b/N*2-1;return [cx+(u-v)*r/2,cy+(u+v)*r/2]};
     for(let i=0;i<N;i++)for(let j=0;j<N;j++){poly(c,[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],tint(p,[blue,violet,green][(i*2+j)%3],i*5+j,false));cames(c,p,1.2)}
     poly(c,[0,1,2,3].map(i=>side(r,i)));c.strokeStyle=gold(p);c.lineWidth=1.3;c.stroke()
    }else{
     const n=r>60?24:12,R=r*1.055;
     p.disc(cx,cy,r*1.115,p.light?tinge('#cfc8b8'):lead(p));p.ring(cx,cy,r*1.115,rail(p),p.light?1.4:1);
     for(let i=0;i<n;i++){const [x,y]=polar(cx,cy,R,(i+.5)*TAU/n);p.disc(x,y,r*.043,tint(p,i%2?blue:ruby,i));if(p.light)p.ring(x,y,r*.043,lead(p),1)}
     rose(p,r,cx,cy,g.view===1?-1:0,.17);p.ring(cx,cy,r,p.light?lead(p):gold(p),1.3)
    }
   },
   live(p,g,body,edge){
    const c=p.c,R=g.r,lit=p.sheet('rose',g.cx-R,g.cy-R,2*R,2*R,(q,w)=>rose(p,w/2,w/2,w/2,1,.17),'no-repeat');
    const path=p.outline(g,body,.17);c.fillStyle=lit;c.fill(path);c.strokeStyle=lead(p);if(!edge||R>64){c.lineWidth=1.6;c.stroke(path)}
    // A sound too narrow for a pane keeps the bright line, or it is lead on black.
    if(!edge&&p.sectors(body,36).filter(v=>v.u>.02).length<3)edge=body;
    if(edge){const q=p.outline(g,edge,.17);const k=R<64?.7:1;c.lineWidth=(p.light?4:2.8)*k;c.stroke(q);c.lineWidth=(p.light?1.9:1.3)*k;c.strokeStyle=bright(p);c.stroke(q)}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.save();c.lineCap='butt';c.lineWidth=g.r>90?1.7:1.2;
    if(past){c.strokeStyle=p.b;c.globalAlpha=.75;p.spokes(g,past,edge,k,.17);c.stroke();c.globalAlpha=1}
    c.strokeStyle=p.light?p.a:gold(p);p.spokes(g,body,null,k,.17);c.stroke();c.strokeStyle=p.hot;p.spokes(g,edge,body,k,.17);c.stroke();c.restore()
   },
   dots(p,g,spots,layers){
    const c=p.c,{cx,cy}=g,s=g.r>90?4.2:2.8;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,L=now?s:s*.75,w=L*.24;c.beginPath();
     // Splinters that point away from the middle.
     p.spread(g,spots,q,L*.62,(x,y)=>{let a=x-cx,b=y-cy;const d=hypot(a,b)||1;a/=d;b/=d;c.moveTo(x+a*L,y+b*L);c.lineTo(x-a*L*.5-b*w,y-b*L*.5+a*w);c.lineTo(x-a*L*.5+b*w,y-b*L*.5-a*w)});
     c.globalAlpha=now?1:q.age;c.fillStyle=now?p.light?p.hot:gold(p):p.b;c.fill()
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.8;c.lineWidth=now?1.1:.8;c.strokeStyle=now?p.light?p.ink:gold(p):p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const up=q.x0===q.x1,s=p.mini?2:2.6,col=rail(p);
    for(const e of [-s,s])up?p.line2(q.x0+e,q.y0,q.x1+e,q.y1,col,1.1):p.line2(q.x0,q.y0+e,q.x1,q.y1+e,col,1.1);
    for(const u of [0,.25,.5,.75,1]){const x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,d=s+(u===.5?2.2:0);up?p.line2(x-d,y,x+d,y,col,1.4):p.line2(x,y-d,x,y+d,col,1.4)}
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const up=q.x0===q.x1,x=q.x0+(q.x1-q.x0)*(v+1)/2,y=q.y0+(q.y1-q.y0)*(v+1)/2,X=(q.x0+q.x1)/2,Y=(q.y0+q.y1)/2,s=p.mini?1.4:2,col=q.kind==='corr'?v<0?ruby:green:amber;
    up?p.box(X-s,min(y,Y),2*s,abs(y-Y),col):p.box(min(x,X),Y-s,abs(x-X),2*s,col);
    stone(p,x,y,p.mini?6:8,q.kind==='corr'&&v>=0?blue:ruby)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,rail(p),1.2,.8)},
   live(p,z){
    const c0=p.c;
    // Each light leans from the height of the one before it to its own, so one came runs along them all.
    z.steps(p.mini?9:14,'frieze',({x,w,y,amp,lo,hi,was={lo,hi},l,i})=>{
     const H=max(hi*amp,.6),D=max(-lo*amp,.6),h=max(was.hi*amp,.6),d=max(-was.lo*amp,.6);
     if(max(H,D,h,d)<1)return;
     const c=p.c,u=max(hi,-lo),top=[[x,y],[x,y-h],[x+w,y-H],[x+w,y]],low=[[x,y],[x,y+d],[x+w,y+D],[x+w,y]];
     poly(c,top,pane(p,u**1.2,i*3+l*11,true));poly(c,low,pane(p,u**1.2-.3,i*5+l*7+3,true));
     c.beginPath();c.moveTo(x,y-h);c.lineTo(x,y+d);c.moveTo(x,y);c.lineTo(x+w,y);cames(c,p,1.8);
     c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y-H);c.moveTo(x,y+d);c.lineTo(x+w,y+D);c.strokeStyle=p.light?lead(p):gold(p);c.lineWidth=p.light?1.8:1.1;c.stroke()
    },{wide:true}).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,s=p.mini?3:3.6;z.raster(b,[mixRGB(p.bg,violet,.2),...jewels.map(v=>p.light?mixRGB(v,tinge('#ffffff'),.2):v)],round(b.w/s),round(b.h/s));
    // The frame of a window of many lights stands before it.
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('lattice',b.x,b.y,b.w,b.h,(g,w,h)=>{
     const n=max(3,round(w/46)),W=w/n,H=W*1.25;
     g.beginPath();for(let u=-round(h/H)-2;u<n*2+4;u++){g.moveTo(u*W/2,0);g.lineTo(u*W/2+h/H*W,h);g.moveTo(u*W/2,0);g.lineTo(u*W/2-h/H*W,h)}
     g.globalAlpha=.62;cames(g,p,1);g.globalAlpha=1;
     g.beginPath();for(let i=0;i<n;i++){const x=i*W,k=W*.95;g.moveTo(x,k);g.quadraticCurveTo(x,k*.36,x+W/2,1);g.quadraticCurveTo(x+W,k*.36,x+W,k)}cames(g,p,2.4);
     g.beginPath();for(let i=0;i<=n;i++){g.moveTo(i*W,0);g.lineTo(i*W,h)}cames(g,p,3.4);g.strokeStyle=rail(p);g.lineWidth=1;g.stroke()
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/14),5,9),m=cmp(round(b.w/19),10,30),dx=b.w*.1,rise=b.h*.5,w=(b.w-dx)/m;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),y=b.y+rise+(b.h-rise-1)*row.u;c.beginPath();
     for(let i=0;i<m;i++){let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,row.v(k));const Y=y-2-v*rise*.96,X=x0+i*w;lancet(c,X,X+w,y,X+w/2,Y,Y+w*1.1)}
     c.fillStyle=p.tile('arcade'+row.j,x0,0,b.w-dx,4,(g,W)=>{for(let i=0;i<m;i++)fill(g,i*w,0,w+1,4,mixRGB(p.bg,tint(p,jewels[[1,0,2,3,4,1,2,0][(i+row.j*3)%8]],i+row.j*31),.4+.6*row.u))});c.fill();
     c.lineWidth=1.7;c.strokeStyle=lead(p);c.stroke()
    }
   }
  },
  vol:{
   layout(p,z){if(!z.up&&!p.mini)for(const t of z.tracks){const h=min(t.h*1.3,z.h*.19);t.y-=(h-t.h)/2;t.h=h}},
   still(p,z){
    for(const t of z.tracks)p.c.drawImage(p.sprite('row0'+z.up,t.w,t.h,(g,w,h)=>quarries(p,w,h,z.up,false)),t.x,t.y,t.w,t.h);
    const [a]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
     else if(a.h>9&&a.w>140)for(const t of z.tracks)p.box(t.x+t.w*u-.8,t.y+t.h+3,1.6,4,db>-7?p.hot:p.sub);
     if(!z.up&&!p.mini&&!z.bare&&a.w>260&&[0,-6,-12,-24,-48].includes(db)&&z.tracks[1].y+a.h+21<z.y+z.h){const t=z.tracks[1];p.text(num(db,0),t.x+t.w*u,t.y+t.h+15,10,p.sub,'center')}
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const lit=p.sprite('row'+z.up,t.w,t.h,(g,w,h)=>quarries(p,w,h,z.up,true));
     p.part(lit,t,t.body,t.peak,z.up,.48);p.part(lit,t,0,t.body,z.up);
     // A came of gold closes the body.
     if(t.body>.004)for(const [d,col] of [[2,lead(p)],[.8,bright(p)]])z.up?p.box(t.x-2,t.y+t.h*(1-t.body)-d,t.w+4,2*d,col):p.box(t.x+t.w*t.body-d,t.y-2,2*d,t.h+4,col);
     if(t.hold>0){const u=min(1,t.hold),col=t.hold>z.hot?ruby:blue;z.up?stone(p,t.x+t.w/2,t.y+t.h*(1-u),min(12,t.w*.55),col):stone(p,t.x+t.w*u,t.y+t.h/2,t.h*.62,col)}
    }
   }
  },
  loud:{
   still(p,z){
    const o=oculus(z);if(!o)return;const {x,y,r}=o;
    p.disc(x,y,r*1.09,p.light?tinge('#cfc8b8'):lead(p));p.ring(x,y,r*1.09,rail(p),p.light?1.4:1);wheel(p,x,y,r,false);p.disc(x,y,r*.34,blue);p.ring(x,y,r*.34,lead(p),max(1.4,r/18));p.ring(x,y,r*.19,tinge('#f2c465'),max(1,r/26));p.ring(x,y,r,lead(p),2);
    if(z.goal!=null){const [X,Y]=polar(x,y,r*1.04,z.goal*TAU);p.disc(X,Y,3.4,lead(p));p.disc(X,Y,2.3,p.hot)}
   },
   live(p,z){
    const {big}=z,o=oculus(z),c=p.c;
    if(o&&z.now>.002){const {x,y,r}=o;wedge(c,x,y,r*.36,r,0,z.now*TAU);c.fillStyle=p.sheet('wheel',x-r,y-r,2*r,2*r,(g,w)=>wheel(p,w/2,w/2,w/2,true),'no-repeat');c.fill()}
    const size=p.fits('−88.8',(o?o.x-o.r*1.09-8:big.x+big.w)-big.x-8,big.h*(o?.98:1)),y=big.y+big.h*.54;
    p.text('',0,0,size,p.ink,'left','figure');c.lineJoin='round';c.strokeStyle=lead(p);c.lineWidth=3;c.strokeText(z.value,big.x+2,y);
    p.text(z.value,big.x+2,y,size,bright(p),'left','figure')
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.8);
    p.box(z.b.x,z.end,z.b.w,1.6,rail(p));
    for(const q of z.cols){
     p.c.drawImage(p.sprite('window0',q.w,z.b.h,(g,w,h)=>tracery(p,w,h,0)),q.x-q.w/2,z.b.y,q.w,z.b.h);
     if(q.lo!=null&&q.hi!=null)for(const e of [-1,1]){const x=q.x+e*(q.w/2+6);p.line2(x,q.lo,x,q.hi,gold(p),2.4);for(const y of [q.lo,q.hi])p.line2(x,y,x-e*5,y,gold(p),2.4)}
    }
   },
   live(p,z){
    for(const q of z.cols)if(q.v>.004){
     const box={x:q.x-q.w/2,y:z.b.y,w:q.w,h:z.b.h};
     p.part(p.sprite('window'+(q.out?2:1),q.w,z.b.h,(g,w,h)=>tracery(p,w,h,q.out?2:1)),box,0,q.v,true);
     // The bar of gold is as wide as the arch is there.
     const t=fit((q.y-z.b.y)/min(z.b.h*.42,q.w*.95)),half=q.w/2*Math.sqrt(t*(2-t))+3;
     p.box(q.x-half,q.y-1.8,2*half,3.6,lead(p));p.box(q.x-half,q.y-.8,2*half,1.6,q.out?p.hot:bright(p))
    }
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)for(const e of [-1,1])stone(p,q.x+e*(q.w/2+(p.mini?5:7)),q.hold,p.mini?5:6.5)
   }
  },
  tone:{
   // One window of tall lights. Its bars of lead are arrows that point away from the middle, one for every step of the scale.
   // Daylight falls through the panes between the middle and the song: cold glass within the target, ruby beyond it.
   still(p,z){
    // In a small cell the frame starts below the buttons.
    const {b,band}=z,c=p.c,d=p.mini?6:0,top=b.y+d,tall=b.h-d;
    p.box(b.x-2.5,top-2.5,b.w+5,tall+5,lead(p));
    c.save();clipBox(c,{x:b.x,y:top,w:b.w,h:tall});c.drawImage(p.sprite('sash0'+z.off,b.w,b.h,(g,w,h)=>sash(p,z,w,h,0)),b.x,b.y,b.w,b.h);c.restore();
    if(band){
     // Pale clear glass marks the target.
     poly(c,[...band.hi,...band.lo.slice().reverse()]);c.fillStyle=p.sheet('sash1',b.x,b.y,b.w,b.h,(g,w,h)=>sash(p,z,w,h,1),'no-repeat');c.fill();
     for(const q of [band.hi,band.lo]){p.stroke(q,lead(p),p.light?1.7:2.4);if(!p.light)p.stroke(q,rail(p),.9)}
    }
    c.strokeStyle=rail(p);c.lineWidth=1;c.strokeRect(b.x-3,top-3,b.w+6,tall+6)
   },
   live(p,z){
    const {b,pts,band,zero}=z,c=p.c;
    const lit=k=>p.sheet('sash'+k,b.x,b.y,b.w,b.h,(g,w,h)=>sash(p,z,w,h,k),'no-repeat');
    c.beginPath();c.moveTo(b.x,zero);for(const q of pts)c.lineTo(q[0],q[1]);c.lineTo(b.x+b.w,zero);c.closePath();c.fillStyle=lit(2);c.fill();
    if(z.out){
     // From the edge of the target out to the song, one shape for every stretch outside.
     c.beginPath();
     for(let i=0;i<181;){
      const side=z.out[i];let e=i;while(e<181&&z.out[e]===side)e++;
      if(side){const edge=side>0?band.hi:band.lo,q=pts.slice(max(0,i-1),e);c.moveTo(q[0][0],i?q[0][1]:edge[0][1]);for(const v of q)c.lineTo(v[0],v[1]);for(let j=e-1;j>=i;j--)c.lineTo(edge[j][0],edge[j][1]);c.closePath()}
      i=e
     }
     c.fillStyle=lit(3);c.fill()
    }
    if(z.off){p.box(b.x,zero-1.6,b.w,3.2,lead(p));p.box(b.x,zero-.6,b.w,1.2,rail(p))}
    thread(p,pts,p.mini?1.4:1.8)
   }
  },
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.8);p.box(z.b.x,z.end,z.b.w,1.4,rail(p));if(z.goal!=null){p.c.setLineDash([3,3]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1.3);p.c.setLineDash([])}},
   live(p,z){
    const c=p.c,{b,end}=z,s=p.mini?13:18;c.beginPath();
    for(const run of z.lines[0]){c.moveTo(run[0][0],end);for(const v of run)c.lineTo(v[0],v[1]);c.lineTo(run.at(-1)[0],end);c.closePath()}
    c.fillStyle=p.tile('net',b.x,b.y,s*8,b.h,(g,W,H)=>{
     const h=s*1.3;
     for(let j=-1;j*h/2<H+h;j++)for(let i=-1;i<9;i++){const x=(i+(j%2?.5:0))*s,y=j*h/2,k=((i+8)%8)*7+j*5;poly(g,[[x,y-h/2],[x+s/2,y],[x,y+h/2],[x-s/2,y]],tint(p,[green,blue,green,violet,blue][k%5],k));cames(g,p,1.2)}
    });c.fill();
    z.lines.forEach((runs,i)=>{for(const run of runs)thread(p,run,i===2?2:1.3,z.inks[i])});
    const tip=z.lines[2].at(-1)?.at(-1);if(tip)stone(p,...tip,6)
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,rail(p),1.2)},
   live(p,z){
    const h=z.amp*2.1;
    z.lines.forEach((pts,l)=>{
     const y=z.lanes[l];
     // Above the axis warm glass, below it cold.
     polygon(p.c,[[pts[0][0],y],...pts,[pts.at(-1)[0],y]],p.sheet('waves'+l,z.b.x,y-h/2,z.b.w,h,(g,W,H)=>{
      const n=max(6,round(W/20)),w=W/n;
      for(let i=0;i<n;i++){fill(g,i*w,0,w+1,H/2,tint(p,i%3===1?ruby:amber,i+l*40));fill(g,i*w,H/2,w+1,H/2,tint(p,i%3===2?green:i%2?violet:blue,i+9+l*40));fill(g,i*w-.8,0,1.6,H,lead(p))}
      fill(g,0,H/2-.9,W,1.8,lead(p))
     },'no-repeat'));
     thread(p,pts,1.7,l&&!p.light?tinge('#ffe6ad'):undefined)
    })
   }
  },
  vu:{
   // Two fanlights over a door. A pane is worth two decibels.
   layout(p,z){
    z.own=true;const top=z.y+(p.mini?25:36),low=z.y+z.h-(p.mini?20:28),tall=low-top,wide=min(z.w*.245-25,tall-12);
    // The numbers stand round the arch where there is room for them.
    z.told=wide>40;const r=z.told?wide:min(z.w*.205,tall*.94);
    for(const t of z.tracks)Object.assign(t,{cx:z.x+z.w*(t.l?.745:.255),cy:low-(tall-r-(z.told?12:0))*.45,r})
   },
   still(p,z){
    for(const t of z.tracks){
     const {cx,cy,r}=t;fan(p,cx,cy,r,false,z.zero);
     if(z.told)for(const v of z.marks){const a=(z.at(v)-.5)*PI,[x,y]=polar(cx,cy,r+9,a);p.text(num(v,0),x,y,9.5,v>0?p.hot:p.sub,abs(a)<.15?'center':a<0?'right':'left')}
     p.text(t.name,cx-r*.62,cy+(p.mini?11:15),p.mini?10:12,p.sub,'center')
    }
   },
   live(p,z){
    const c=p.c;
    for(const t of z.tracks){
     const {cx,cy,r,u}=t;
     if(u>0){
      wedge(c,cx,cy,r*.3,r,-PI/2,-PI/2+u*PI);c.fillStyle=p.sheet('fan',cx-r,cy-r,2*r,r*1.02,(g,w)=>fan(p,w/2,w/2,w/2,true,z.zero),'no-repeat');c.fill();
      const a=(u-.5)*PI;p.line2(...polar(cx,cy,r*.3,a),...polar(cx,cy,r+3,a),lead(p),4);p.line2(...polar(cx,cy,r*.3,a),...polar(cx,cy,r+3,a),bright(p),1.9)
     }
     p.text(t.v< -160?'−∞':(t.v>0?'+':'')+num(t.v),cx,cy+(p.mini?11:15),p.mini?11:14,t.v>0?p.hot:p.ink,'center','read')
    }
   }
  },
  corr:{
   still(p,z){itself.slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,c=p.c,R=min(big.h*.46,big.w*.1),cx=big.x+big.w-2*R-3,cy=big.y+big.h*.5;
    // At −1 the discs stand side by side: the number leaves room for that.
    const size=p.fits('+0.88',big.w-4*R-12,big.h*.74);p.text('',0,0,size,p.ink,'left','figure');c.lineJoin='round';c.strokeStyle=lead(p);c.lineWidth=3;c.strokeText(z.text,big.x+2,cy);
    p.text(z.text,big.x+2,cy,size,v<0?p.hot:bright(p),'left','figure');
    if(!Number.isFinite(v))return;
    // Blue glass over yellow glass is green: all of it when the channels agree, none when they oppose each other.
    const d=(1-v)/2*R,t=acos(fit(d/R));
    p.disc(cx-d,cy,R,blue);p.disc(cx+d,cy,R,amber);
    c.beginPath();c.arc(cx-d,cy,R,-t,t);c.arc(cx+d,cy,R,PI-t,PI+t);c.closePath();
    // The green glass is a net of small panes.
    c.fillStyle=p.sheet('green',cx-R,cy-R,2*R,2*R,(g,w)=>{
     fill(g,0,0,w,w,green);const s=w/5;
     for(let j=0;j<=10;j++)for(let i=0;i<=5;i++){const x=(i+(j%2?.5:0))*s,y=j*s/2*1.25;poly(g,[[x,y-s*.625],[x+s/2,y],[x,y+s*.625],[x-s/2,y]],tint(p,green,i*7+j*3));cames(g,p,1.2)}
    },'no-repeat');c.fill();
    c.beginPath();for(const e of [-1,1]){c.moveTo(cx+e*d+R,cy);c.arc(cx+e*d,cy,R,0,TAU)}c.strokeStyle=lead(p);c.lineWidth=2.4;c.stroke();
    itself.slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   // An arcade of twelve arches, two decibels each.
   still(p,z){for(const r of z.rows){const b=aisle(r);p.c.drawImage(p.sprite('aisle0'+r.i,b.w,b.h,(g,w,h)=>arches(p,w,h,r.i,false)),b.x,b.y,b.w,b.h);p.box(b.x,b.y+b.h,b.w,1.4,rail(p))}},
   live(p,z){for(const r of z.rows)if(r.v>.004){const b=aisle(r);p.part(p.sprite('aisle'+r.i,b.w,b.h,(g,w,h)=>arches(p,w,h,r.i,true)),b,0,r.v);const x=b.x+b.w*r.v;p.line2(x,b.y-1,x,b.y+b.h+2,lead(p),3.6);p.line2(x,b.y-1,x,b.y+b.h+2,bright(p),1.8)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.24;fill(c,swing[0],0,swing[1]-swing[0],b.h,blue);c.globalAlpha=1}
   // What the filter takes away stands behind a lattice of small panes.
   const Z=z.zero,s=17;c.beginPath();c.moveTo(0,Z);for(const q of z.pts)c.lineTo(q[0],max(Z,q[1]));c.lineTo(b.w,Z);c.closePath();
   c.fillStyle=p.tile('screen',0,Z,s*6,s*8.4,(g,w,h)=>{
    const H=s*1.4;for(let j=0;j<=12;j++)for(let i=0;i<=6;i++){const X=(i+(j%2?.5:0))*s,Y=j*H/2,k=(i%6)*7+(j%12)*5;poly(g,[[X,Y-H/2],[X+s/2,Y],[X,Y+H/2],[X-s/2,Y]]);g.globalAlpha=p.light?.2:.26;g.fillStyle=tint(p,[blue,violet,blue,green][k%4],k);g.fill();g.globalAlpha=p.light?.5:.75;cames(g,p,1.1)}
   });c.fill();
   c.strokeStyle=lead(p);c.lineWidth=7;c.stroke(path);c.strokeStyle=p.light?tinge('#c98d17'):tinge('#d9a441');c.lineWidth=4.2;c.stroke(path);c.strokeStyle=tinge('#ffe9b0');c.lineWidth=1.2;c.stroke(path);
   p.line2(x,20,x,b.h,lead(p),3);p.line2(x,20,x,b.h,gold(p),1.2);
   // The handle: a cut stone in a round setting.
   p.disc(x,y,13.5,lead(p));p.disc(x,y,12,gold(p));p.disc(x,y,9.4,lead(p));
   const q=(r,i)=>polar(x,y,r,(i+.5)*PI/4);
   for(let i=0;i<8;i++)poly(c,[q(8.4,i),q(8.4,i+1),q(4.4,i+1),q(4.4,i)],mixRGB(ruby,i<2||i>5?tinge('#ffffff'):tinge('#1a0010'),[.1,.3,.12,.34,.42,.2,.34,.5][i]));
   poly(c,Array.from({length:8},(_,i)=>q(4.4,i)),mixRGB(ruby,tinge('#ffffff'),.28));
   const w=p.wide(z.info,11.5)+20,X=cmp(x-w/2,0,b.w-w);
   p.box(X,0,w,20,lead(p));c.strokeStyle=tinge('#f2c465');c.lineWidth=1;c.strokeRect(X+2,2,w-4,16);p.text(z.info,X+w/2,10.5,11.5,tinge('#fbe7bd'),'center')
  }
 };
 function lights(b,m){return cmp(round(b.w/(m?17:25)),8,64)}
 // A row of square panes, each a lozenge in its four corners.
 function quarries(p,w,h,up,lit){
  const c=p.c,len=up?h:w,t=up?w:h,n=max(4,round(len/t/(up?.92:1.02))),s=len/n,at=(a,b)=>up?[b,len-a]:[a,b];
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,x=i*s,k=i*5;
   for(const [e,q] of [[0,[[x,0],[x+s/2,0],[x,t/2]]],[1,[[x+s/2,0],[x+s,0],[x+s,t/2]]],[2,[[x,t/2],[x+s/2,t],[x,t]]],[3,[[x+s,t/2],[x+s,t],[x+s/2,t]]]])poly(c,q.map(v=>at(...v)),pane(p,u-.28,k+(e===1||e===2?1:3),lit));
   poly(c,[[x,t/2],[x+s/2,0],[x+s,t/2],[x+s/2,t]].map(v=>at(...v)),tint(p,jewels[min(4,floor(u*5))],k+4,lit));cames(c,p,1.7)
  }
  c.beginPath();for(const e of [0,t]){c.moveTo(...at(0,e));c.lineTo(...at(len,e))}for(let i=0;i<=n;i++){c.moveTo(...at(i*s,0));c.lineTo(...at(i*s,t))}cames(c,p,1.7)
 }
 function oculus({big,bare}){const r=min(big.h*(bare?.42:.47),big.w*.15);return r<(bare?11.6:13)?null:{r,x:big.x+big.w-r*1.12-min(26,big.w*.07),y:big.y+big.h*.53}}
 // The small round window: twelve panes round a stone.
 function wheel(p,x,y,r,lit){
  const c=p.c,w=max(1,r/26);
  for(let i=0;i<12;i++){
   const a=i*PI/6,e=a+PI/6,m=(a+e)/2;wedge(c,x,y,r*.34,r,a,e);c.fillStyle=tint(p,i%2?blue:violet,i,lit);c.fill();cames(c,p,w);
   c.beginPath();c.moveTo(...polar(x,y,r*.34,m));c.lineTo(...polar(x,y,r*.68,a+.06));c.arc(x,y,r*.93,a+.05-PI/2,e-.05-PI/2);c.lineTo(...polar(x,y,r*.68,e-.06));c.closePath();c.fillStyle=pane(p,.2+i/13,i*3,lit);c.fill();cames(c,p,w)
  }
  p.disc(x,y,r*.34,tint(p,ruby,4,lit));p.ring(x,y,r*.34,lead(p),w*1.6);p.ring(x,y,r*.19,lit?tinge('#f2c465'):rail(p),w)
 }
 // One tall light. kind: 0 unlit, 1 lit, 2 lit in the colours of fire.
 function tracery(p,w,h,kind){
  const c=p.c,lit=kind>0,spring=min(h*.42,w*.95),n=max(3,round((h-spring*.4)/(w*.62))),s=h/n;c.save();
  c.beginPath();lancet(c,1.4,w-1.4,h,w/2,1,spring);c.clip();
  // Unlit glass is plain, so that a number can stand on it.
  if(!lit){fill(c,0,0,w,h,mixRGB(p.bg,blue,p.light?.12:.1));c.beginPath();for(let j=1;j<n;j++){c.moveTo(0,h-j*s);c.lineTo(w*.14,h-j*s);c.moveTo(w*.86,h-j*s);c.lineTo(w,h-j*s)}c.moveTo(w*.14,0);c.lineTo(w*.14,h);c.moveTo(w*.86,0);c.lineTo(w*.86,h);c.globalAlpha=.3;cames(c,p,1.2);c.globalAlpha=1}
  else
  for(let j=0;j<n;j++){
   const y=h-(j+1)*s,u=(j+.5)/n,k=j*17+3,hue=(a,b)=>kind===2?tint(p,[ruby,amber,ruby][(j+b)%3],k+b,true):pane(p,a,k+b,lit),rim=min(w*.13,8);
   fill(c,0,y,w,s+1,hue(u-.35,1));fill(c,0,y,rim,s+1,hue(u+.1,2));fill(c,w-rim,y,rim,s+1,hue(u+.1,2));
   poly(c,[[rim,y],[w-rim,y],[w/2,y+s/2]],hue(u-.15,6));cames(c,p,1.2);poly(c,[[rim,y+s],[w-rim,y+s],[w/2,y+s/2]],hue(u-.15,7));cames(c,p,1.2);
   c.beginPath();c.ellipse(w/2,y+s/2,(w-2*rim)*.36,s*.4,0,0,TAU);c.fillStyle=hue(u,4);c.fill();cames(c,p,1.8);
   poly(c,[[w/2,y+s*.26],[w/2+(w-2*rim)*.17,y+s/2],[w/2,y+s*.74],[w/2-(w-2*rim)*.17,y+s/2]],hue(u+.22,5));cames(c,p,1.1);
   c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.moveTo(rim,y);c.lineTo(rim,y+s);c.moveTo(w-rim,y);c.lineTo(w-rim,y+s);cames(c,p,1.6)
  }
  c.restore();c.beginPath();lancet(c,1.4,w-1.4,h,w/2,1,spring);c.lineWidth=2.6;c.strokeStyle=lit||!p.light?lead(p):tinge('#a3a7a6');c.stroke();
  if(!p.light){c.lineWidth=1;c.strokeStyle=lit?rail(p):mixRGB(p.bg,rail(p),.55);c.stroke()}
 }
 function fan(p,x,y,r,lit,zero){
  const c=p.c,n=15,w=max(1,r/52);
  for(let i=0;i<n;i++){
   const a=-PI/2+PI*i/n,e=a+PI/n,m=(a+e)/2,hot=(i+.5)/n>zero;
   wedge(c,x,y,r*.3,r,a,e);c.fillStyle=tint(p,hot?ruby:i%2?violet:blue,i,lit);c.fill();cames(c,p,w);
   c.beginPath();c.moveTo(...polar(x,y,r*.38,m));c.lineTo(...polar(x,y,r*.72,a+.035));c.quadraticCurveTo(...polar(x,y,r*.88,a+.03),...polar(x,y,r*.97,m));c.quadraticCurveTo(...polar(x,y,r*.88,e-.03),...polar(x,y,r*.72,e-.035));c.closePath();
   c.fillStyle=tint(p,hot?amber:jewels[min(3,1+floor(i/n*3.6))],i+20,lit);c.fill();cames(c,p,w)
  }
  if(!lit){c.beginPath();c.arc(x,y,r*.3,PI,TAU);c.closePath();c.fillStyle=tint(p,ruby,2,false);c.fill();cames(c,p,w*1.5);c.beginPath();c.arc(x,y,r+1,PI,TAU);c.closePath();c.lineWidth=3;c.strokeStyle=lead(p);c.stroke();c.lineWidth=1.2;c.strokeStyle=rail(p);c.stroke()}
 }
 // The panes of the tonal balance. kind: 0 dark, 1 clear, 2 lit, 3 lit in ruby.
 function sash(p,z,w,h,kind){
  const c=p.c,b=z.b,n=cmp(round(b.w/46),8,16),W=w/n,Y=v=>z.Y(v)-b.y,step=z.off?3:12,rows=z.off?4:7,dip=min(W*.3,abs(Y(step)-Y(0))*.85);
  fill(c,0,0,w,h,lead(p));
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++)for(const e of z.off?[1,-1]:[1]){
   // The tip of an arrow stands on its step, its wings hang towards the middle.
   const x=i*W,at=k=>z.off?Y(e*k*step):h-h*k/rows,A=at(j),B=at(j+1),d=e*dip,last=j===rows-1,foot=j?A+d:A,q=[[x,foot],[x+W/2,A],[x+W/2,B],[x,last?B:B+d]],r=[[x+W/2,A],[x+W,foot],[x+W,last?B:B+d],[x+W/2,B]];
   for(const [s,o] of [[q,0],[r,1]]){
    const k=i*17+j*5+o*3+(e<0?90:0),cold=[blue,green,blue,violet,green][floor(rnd(k*3+1)*5)%5];
    poly(c,s,kind===3?tint(p,o^(j&1)?ruby:mixRGB(ruby,tinge('#7a0f3a'),.3),k):kind===2?tint(p,z.off?cold:jewels[min(3,floor((j+rnd(k)*.9)/1.7))],k):kind===1?mixRGB(p.light?tinge('#dfeaf2'):tinge('#5d7f93'),p.light?tinge('#b9d3e6'):tinge('#33546a'),rnd(k)):mixRGB(tint(p,cold,k,false),p.bg,p.light?.45:.25))
   }
  }
  // The lead between the panes.
  c.beginPath();
  for(let i=0;i<n;i++){
   const x=i*W;c.moveTo(x+W/2,0);c.lineTo(x+W/2,h);
   for(let j=1;j<=rows;j++)for(const e of z.off?[1,-1]:[1]){const y=z.off?Y(e*j*step):h-h*j/rows;c.moveTo(x,y+e*dip);c.lineTo(x+W/2,y);c.lineTo(x+W,y+e*dip)}
  }
  c.strokeStyle=kind>1?lead(p):mixRGB(lead(p),kind?p.light?tinge('#b9d3e6'):tinge('#33546a'):p.bg,kind?p.light?.62:.35:p.light?.66:.1);c.lineWidth=1.1;c.stroke();
  c.beginPath();for(let i=0;i<=n;i++){c.moveTo(i*W,0);c.lineTo(i*W,h)}c.lineWidth=2.6;c.stroke()
 }
 function aisle(r){const h=min(34,r.h*.4);return {x:r.x,y:r.y+r.h*.95-h,w:r.w,h}}
 function arches(p,w,h,row,lit){
  const c=p.c,W=w/12;
  for(let i=0;i<12;i++){
   const x=i*W;c.beginPath();lancet(c,x+.8,x+W-.8,h,x+W/2,1,min(h*.62,W));c.fillStyle=tint(p,row?[violet,blue,blue,ruby][floor(i/3)]:[blue,green,green,amber][floor(i/3)],i*3+row*50,lit);c.fill();cames(c,p,1.8);
   c.beginPath();c.moveTo(x+W/2,h*.42);c.lineTo(x+W/2,h);c.moveTo(x+1,h*.62);c.lineTo(x+W-1,h*.62);cames(c,p,1)
  }
 }
});
