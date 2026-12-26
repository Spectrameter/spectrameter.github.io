'use strict';
// Minimal. A sheet from the drawing board: hatching at 45 degrees, compass arcs that run on, dimension arrows, rulers.
design(11,tinge=>{
 const {PI,sin,cos,min,max,round,floor,ceil,hypot,acos,abs}=Math,TAU=PI*2,futura='Futura,"Avenir Next Condensed",sans-serif',narrow='"Avenir Next Condensed","Avenir Next",sans-serif';
 const CHAIN=[9,3,1.5,3],HIDDEN=[4.5,3],EDGE=.4; // EDGE: the part of a ruler that carries its divisions
 const rnd=i=>{const v=sin(i*127.1+11.7)*43758.5453;return v-floor(v)};
 // Lines of one colour in one path: [x, y, X, Y].
 const lines=(p,list,col,w=1,al=1,dash)=>{
  const c=p.c;c.globalAlpha=al;c.beginPath();for(const [x,y,X,Y] of list){c.moveTo(x,y);c.lineTo(X,Y)}
  if(dash)c.setLineDash(dash);c.lineWidth=w;c.strokeStyle=col;c.stroke();if(dash)c.setLineDash([]);c.globalAlpha=1
 };
 // Slender arrowheads with their tip at (x,y), pointing along (dx,dy).
 const heads=(p,list,col,size=6)=>{
  const c=p.c;c.beginPath();
  for(const [x,y,dx,dy] of list){const bx=x-dx*size,by=y-dy*size,k=size*.24;c.moveTo(x,y);c.lineTo(bx-dy*k,by+dx*k);c.lineTo(bx+dy*k,by-dx*k);c.closePath()}
  c.fillStyle=col;c.fill()
 };
 // A dimension line. When there is no room between its ends the arrows come from outside.
 const dim=(p,x,y,X,Y,col,size=6,w=.9)=>{
  const d=hypot(X-x,Y-y)||1,u=(X-x)/d,v=(Y-y)/d,k=d>size*2.4?1:-1,o=k<0?size*1.9:0;
  lines(p,k>0?[[x,y,X,Y]]:[[x-u*o,y-v*o,x,y],[X,Y,X+u*o,Y+v*o]],col,w);heads(p,[[x,y,-u*k,-v*k],[X,Y,u*k,v*k]],col,size)
 };
 const cross=(p,x,y,r,col,w=1)=>lines(p,[[x-r,y,x+r,y],[x,y-r,x,y+r]],col,w);
 // The tooth of the paper takes a little off every stroke that is painted once.
 const tooth=(p,g,w,h)=>{
  const q=g.createPattern(p.sprite('tooth',96,96,t=>{
   for(let i=0;i<2600;i++){t.globalAlpha=.12+.5*rnd(i+.3);t.fillStyle='#000';t.fillRect(96*rnd(i),96*rnd(i+.7),.5+.6*rnd(i+.1),.5)}
  }),'repeat');const m=g.getTransform();q.setTransform(new DOMMatrix([1/m.a,0,0,1/m.d,0,0]));
  g.globalAlpha=1;g.globalCompositeOperation='destination-out';fill(g,0,0,w,h,q);g.globalCompositeOperation='source-over'
 };
 // Strokes by hand at 45 degrees over w × h, `gap` apart, from y0 to y1. back = the other diagonal.
 const strokes=(g,w,h,gap,col,{width=.9,al=1,y0=0,y1=h,back=false,seed=1,wild=1,shift=0}={})=>{
  g.strokeStyle=col;const step=gap*Math.SQRT2;
  for(let i=0,s=-h+step*shift;s<w;s+=step,i++){
   const r=rnd(i*3.1+seed),o=(rnd(i*1.7+seed)-.5)*gap*.3*wild,a=y0+(r-.5)*3,b=y1<h?y1*(.78+.44*rnd(i*2.3+seed)):h;
   const X=y=>back?w-(s+o+h-y):s+o+h-y;
   g.globalAlpha=al*(1-.38*wild*rnd(i*5.3+seed));g.lineWidth=width*(1+wild*(.45*r-.2));
   g.beginPath();g.moveTo(X(b),b);g.lineTo(X(a),a);g.stroke()
  }
  g.globalAlpha=1
 };
 const upright=(p,g,h)=>{const q=g.createLinearGradient(0,h,0,0);p.tones.forEach((v,i)=>q.addColorStop(i/(p.tones.length-1),v));return q};
 // Hatch paper for a box: light at the foot, tighter from the middle on, crossed at the top.
 const shaded=(p,name,b,gap)=>p.sheet(['shade',name,gap].join(),b.x,b.y,b.w,b.h,(g,w,h)=>{
  const col=upright(p,g,h);
  strokes(g,w,h,gap,col,{al:.85});
  strokes(g,w,h,gap,col,{al:.8,y1:h*.66,seed:7,shift:.5});
  strokes(g,w,h,gap*1.15,col,{al:.75,y1:h*.4,back:true,seed:3});tooth(p,g,w,h)
 },'no-repeat');
 // Even hatching in one colour.
 const plain=(p,name,b,gap,col,al=1,both=false)=>p.sheet(['plain',name,gap,col,al,both].join(),b.x,b.y,b.w,b.h,(g,w,h)=>{
  strokes(g,w,h,gap,col,{al});if(both)strokes(g,w,h,gap,col,{al:al*.8,back:true,seed:5});tooth(p,g,w,h)
 },'no-repeat');
 const pencil=(p,pts,col,w=1.2)=>{p.stroke(pts,col,w+1.3,.2);p.stroke(pts,col,w)};
 const tri=(p,x,y,s,dx,dy,col)=>heads(p,[[x,y,dx,dy]],col,s); // filled marker with its tip at the value
 const wedge=(p,x,y,s,dx,dy,col,open)=>{
  const c=p.c,bx=x-dx*s,by=y-dy*s,k=s*.52;c.beginPath();c.moveTo(x,y);c.lineTo(bx-dy*k,by+dx*k);c.lineTo(bx+dy*k,by-dx*k);c.closePath();
  if(open){c.fillStyle=p.bg;c.fill();c.lineWidth=1.1;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 };
 const self={
  type:{title:[futura,500,.9,1.7],note:[narrow,500,1.06,.35],figure:[futura,700,1,0],read:[futura,500,.95,.2]},
  paper(p,s){
   if(!p.light)return; // film is clear, paper has a grain
   fill(p.c,s.x,s.y,s.w,s.h,p.tile('grain',s.x,s.y,190,170,g=>{for(let i=0;i<5200;i++){g.globalAlpha=.09*rnd(i+.5);g.fillStyle=i%3?p.ink:tinge('#ffffff');g.fillRect(190*rnd(i),170*rnd(i+.7),.5,.5)}}))
  },
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,z){
    const {b,end}=z,m=p.mini,R=b.x+b.w,o=m?3:6,tick=[],bold=[];
    lines(p,z.ys.map(q=>[b.x-o*.5,q.y,R+o*.5,q.y]),p.line,.9,.75);
    lines(p,[[b.x-o,end,R+o,end],[b.x,end+o*.7,b.x,b.y-o]],p.sub,1);
    // A real logarithmic ruler: a stroke for every 10, 100 and 1000 Hz within its decade.
    for(const d of [10,100,1000,10000])for(let k=1;k<10;k++){const hz=d*k;if(hz>gridLo*1.001&&hz<gridHi*.999)(k===1?bold:tick).push([z.X(hz),end,z.X(hz),end+(k===1?5.5:k===5?4.2:2.8)])}
    lines(p,tick,p.sub,.8,.9);lines(p,bold,p.sub,1.2)
   },
   live(p,z){
    const {b,end,pts}=z,c=p.c,m=p.mini;
    if(pts){
     c.beginPath();c.moveTo(b.x,end);p.trace(pts,false);c.lineTo(b.x+b.w,end);c.closePath();c.fillStyle=shaded(p,'spec',b,b.w<240?7:5);c.fill()
    }
    if(z.hold){c.setLineDash(HIDDEN);for(const q of z.hold)p.stroke(q,p.sub,.9,.9);c.setLineDash([])}
    if(pts)p.stroke(pts,z.paint||p.ink,m?1.15:1.4);
    if(z.other)p.stroke(z.other,p.hot,1.3);
   },
   sign(p,{at:[x,y],b,end,alone}){
    const m=p.mini,r=m?3.4:4.6,side=x>b.x+b.w-40?-1:1,X=x+side*(m?13:19);
    if(alone)lines(p,[[x,end,x,max(b.y,y-r*2.6)]],p.ink,.8,.8,CHAIN);
    p.ring(x,y,r,p.ink,1.1);lines(p,[[x-r*2,y,alone?X+side*4:x+r*2,y]],p.ink,.8);
    if(alone&&y-b.y>10&&!audition.armed)dim(p,X,b.y+.5,X,y,p.ink,m?5:6.5) // the room left up to full scale; a filter puts its name there
   }
  },
  space:{ring:false,rim:.045,mark:.78,
   still(p,g){
    const {cx,cy,r,plane}=g,k=p.sub;
    if(p.mini&&!plane&&g.w<200)g.marks=g.marks.filter(q=>q[0]!=='MONO'); // it would stand under the buttons
    if(plane){
     // The limit of the sound, drawn with the set square: the sides run on past their corners, and the axes of L and R are rulers.
     const e=.07*r,h=r/2,n=r>90?20:10,tick=[],bold=[];
     lines(p,[[cx-e,cy-r-e,cx+r+e,cy+e],[cx+r+e,cy-e,cx-e,cy+r+e],[cx+e,cy+r+e,cx-r-e,cy-e],[cx-r-e,cy+e,cx+e,cy-r-e]],p.ink,1.3);
     lines(p,[[cx-r-e*1.6,cy,cx+r+e*1.6,cy],[cx,cy-r-e*1.6,cx,cy+r+e*1.6]],k,.8,.8,CHAIN);
     lines(p,[[cx-h,cy-h,cx+h,cy+h],[cx+h,cy-h,cx-h,cy+h]],k,.9,.75);
     for(const d of [1,-1])for(let i=-n;i<=n;i++)if(i){
      const x=cx+h*i/n,y=cy+d*h*i/n,q=(i%(n/2)===0?.034:i%(n/10)===0?.02:.012)*r+1;(i%(n/2)===0?bold:tick).push([x-q,y+d*q,x+q,y-d*q])
     }
     lines(p,tick,k,.75,.85);lines(p,bold,p.ink,1.1);
     // A right angle at every corner.
     const a=r*.055;lines(p,[[0,-1],[1,0],[0,1],[-1,0]].flatMap(([u,v])=>{const X=cx+u*(r-2*a),Y=cy+v*(r-2*a),A=cx+u*(r-a),B=cy+v*(r-a);return [[X,Y,A+v*a,B+u*a],[X,Y,A-v*a,B-u*a]]}),k,.9);
     cross(p,cx,cy,r*.05+2,p.ink,1.2);
     return
    }
    const run=.055,rays=[],fine=[],mid=[],bold=[],step=r>95?2:r>50?5:15;
    p.ring(cx,cy,r,k,1.1,1,PI-run,TAU+run);p.ring(cx,cy,r*1.065,k,.8,.6,PI-run*.5,TAU+run*.5);
    for(let i=0;i<=180;i+=step)(i%45===0?bold:i%10===0||step===15?mid:fine).push([...g.at(i,1),...g.at(i,i%45===0?1.065:i%10===0?1.046:1.024)]);
    lines(p,fine,k,.7,.85);lines(p,mid,k,.9);lines(p,bold,k,1.2);
    for(const u of [.25,.5,.75])p.ring(cx,cy,r*u,k,.75,.5,PI-run/u*.8,TAU+run/u*.8);
    lines(p,[[cx-r*1.065-5,cy,cx+r*1.065+5,cy]],k,1);
    lines(p,[[...g.at(45,-.05),...g.at(45,1)],[...g.at(135,-.05),...g.at(135,1)]],k,.75,.55);
    lines(p,[[cx,cy+min(11,r*.12),cx,cy-r]],k,.85,.85,CHAIN)
   },
   live(p,g,body,edge){
    const {cx,cy,r}=g,c=p.c,shape=p.outline(g,body);let top=0;
    for(let i=1;i<=180;i++)if(body[i]>body[top])top=i;
    if(body[top+2]===body[top])top++; // A peak fills three directions alike: the middle one is its own.
    c.fillStyle=dial(p,g);c.fill(shape);
    if(edge){c.setLineDash(HIDDEN);c.lineWidth=.9;c.strokeStyle=p.sub;c.stroke(p.outline(g,edge));c.setLineDash([])}
    c.lineWidth=r>70?1.35:1;c.strokeStyle=p.ink;c.stroke(shape);
    if(body[top]>.02){
     // The pointer reads the angle on the scale; a stroke of the compass crosses it at the measured radius.
     const u=body[top],a=(top-180)*PI/180,w=min(.3,9/(r*u));
     lines(p,[[...g.at(top,-.06),...g.at(top,1)]],p.hot,1.1);heads(p,[[...g.at(top,1),...[cos(a),sin(a)]]],p.hot,r>70?8:5.5);
     p.ring(cx,cy,r*u,p.hot,1.2,1,a-w,a+w)
    }
    p.disc(cx,cy,r>70?3:2,p.bg);p.ring(cx,cy,r>70?3:2,p.ink,1)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3;
    if(past){c.globalAlpha=.4;c.lineWidth=.8;c.strokeStyle=p.b;p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
    c.lineWidth=1.1;c.strokeStyle=p.a;p.spokes(g,body,null,k);c.stroke();
    c.setLineDash([2.5,2]);c.lineWidth=1;c.strokeStyle=p.hot;p.spokes(g,edge,body,k);c.stroke();c.setLineDash([]);
    p.disc(g.cx,g.cy,3,p.bg);p.ring(g.cx,g.cy,3,p.ink,1)
   },
   dots(p,g,spots,layers){
    const c=p.c,big=g.r>90;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=big?2.2:1.7,h=.34;c.beginPath();
     if(now)p.spread(g,spots,q,big?2.6:2,(x,y)=>{c.rect(x-d,y-h,2*d,2*h);c.rect(x-h,y-d,2*h,2*d)});
     else p.spread(g,spots,q,2,(x,y)=>c.rect(x-.5,y-.5,1,1));
     c.globalAlpha=now?.92:min(1,q.age*1.3);c.fillStyle=now?p.ink:p.a;c.fill()
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.9:q.age*.6;c.lineWidth=now?.9:.7;c.strokeStyle=now?p.ink:p.a;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const f=rule(q),n=f.len>150?40:f.len>70?20:10,list=[];
    for(let i=0;i<=n;i++)list.push([...f.at(i/n),...f.at(i/n,i%(n/2)===0?7:i%(n/10)===0&&n>10?4.5:i%(n/10)===0?4:2.6)]);
    lines(p,[[...f.at(0,0,-4),...f.at(1,0,4)]],p.sub,1);lines(p,list,p.sub,.8,.9)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const f=rule(q),u=(v+1)/2,col=q.kind==='corr'&&v<0?p.hot:p.a;
    lines(p,[[...f.at(.5),...f.at(u)]],col,2.4);lines(p,[[...f.at(u),...f.at(u,-7)]],p.ink,1);wedge(p,...f.at(u,1),p.mini?7:8.5,...f.up,p.ink)
   }
  },
  flow:{
   still(p,z){lines(p,z.lanes.map(y=>[z.x0-4,y,z.x1+4,y]),p.sub,.8,.75,CHAIN)},
   live(p,z){
    // The sound moves through hatching that stays on the paper, warm where it is loud. A pencil line goes around it.
    const b={x:z.x0,y:z.top,w:z.len,h:z.end-z.top},a=p.c.getTransform().a,unit=max(1,round(a))/a,u=max(1,round(max(6,z.pace)/unit));
    const s=z.strip(['hatch',u].join(),o=>{
     const c=p.c;
     for(let l=0;l<2;l++){
      c.beginPath();z.contour(o,l);
      if(o.layer){c.lineJoin='bevel';c.strokeStyle=p.tone(.55);c.lineWidth=.7;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;continue}
      c.fillStyle=p.a;c.fill();c.globalCompositeOperation='source-atop';
      for(let i=floor((o.first+o.from)/u);i*u<o.first+o.cols;i++){
       let v=0;for(let j=max(0,i*u-o.first);j<min(o.cols,(i+1)*u-o.first);j++)v=max(v,o.hi(j,l),-o.lo(j,l));
       if(v>.71)fill(c,o.at(i*u-o.first),z.lanes[l]-z.amp*1.1,u*unit,z.amp*2.2,p.hot)
      }
      c.globalCompositeOperation='source-over'
     }
    },2,u);
    s.tint(g=>{g.globalCompositeOperation='destination-in';fill(g,b.x,b.y,b.w,b.h,plain(p,'flow',b,p.mini?2.6:3.4,p.ink))});s.show(1)
   }
  },
  gram:{
   live(p,z){
    const {b}=z,s=p.mini?3.2:3.4;
    z.raster(b,[p.bg,mixRGB(p.bg,p.tones[0],.35),p.tones[0],p.tones[2],p.tones[3],p.tones[4]],round(b.w/s),round(b.h/s));
    // The ground covers all but the strokes of the pencil.
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('grille',b.x,b.y,b.w,b.h,(g,w,h)=>{
     fill(g,0,0,w,h,p.bg);g.globalCompositeOperation='destination-out';strokes(g,w,h,b.w<240?3.4:3,'#000',{width:b.w<240?2.6:1.9,wild:.35});g.globalCompositeOperation='source-over'
    },'no-repeat'))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,n=cmp(round(b.h/18),5,8),m=48,depth=min(b.w*.2,b.h*.42),x0=b.x+5,w=b.w-depth-10,foot=b.y+b.h-8,rise=b.h*.44;
    const at=(u,k)=>[x0+w*u+depth*(1-k),foot-depth*(1-k)];
    lines(p,[[...at(0,1),...at(0,-.08)],[...at(1,1),...at(1,-.08)]],p.sub,.9);heads(p,[[...at(1,-.08),.707,-.707]],p.sub,6);
    for(const row of z.rows(n)){
     const pts=[],front=row.j===n-1;
     for(let i=0;i<m;i++){let v=0;for(let k=3*i;k<3*i+3;k++)v=max(v,row.v(k));const [a,y]=at(i/m,row.u),[A]=at((i+1)/m,row.u);pts.push([a,y-v*rise],[A,y-v*rise])}
     const all=[at(0,row.u),...pts,at(1,row.u)];
     polygon(p.c,all,p.bg);
     if(front)polygon(p.c,all,shaded(p,'fall',{x:x0,y:foot-rise,w,h:rise},4.6));
     p.stroke([...all,at(0,row.u)],front?p.ink:p.tone(.1+.6*row.u),front?1.3:.8,front?1:.4+.5*row.u)
    }
   }
  },
  vol:{
   layout(p,z){if(z.up)for(const t of z.tracks){const w=min(t.w-9,34);t.x+=z.bare?(t.w-8-w)/2*(t.l?.6:1):t.l*(w-t.w+12);t.w=max(5,w)}},
   still(p,z){
    const [a,b]=z.tracks,len=z.up?a.h:a.w,th=z.up?a.w:a.h,fine=[],bold=[],box=[],k=th*EDGE;
    for(const t of z.tracks){
     const at=(u,k)=>z.up?[t.x+k,t.y+t.h*(1-u)]:[t.x+t.w*u,t.y+t.h-k];
     for(let top=0;top>-54;top-=6){
      const room=(z.at(top)-z.at(top-6))*len,step=[1,2,3].find(s=>room*s/6>=3)||6;
      bold.push([...at(z.at(top),0),...at(z.at(top),k)]);
      for(let db=top-step;db>top-6;db-=step)fine.push([...at(z.at(db),0),...at(z.at(db),k*((db-top)%3?.5:.75))])
     }
     box.push([...at(0,k),...at(1,k)],[...at(0,0),...at(1,0)],[...at(0,th),...at(1,th)],[...at(0,-3),...at(0,th+3)],[...at(1,-3),...at(1,th+3)])
    }
    lines(p,fine,p.sub,.7,.8);lines(p,bold,p.sub,.9);lines(p,box,p.sub,1);
    for(const t of z.tracks)z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:11,p.sub,'right');
    if(z.up)for(const db of z.marks)p.text(num(db,0),a.x-5,a.y+a.h*(1-z.at(db)),9.5,p.sub,'right');
    // Where the lanes lie close, the marker of the lower one would stand on the numbers of the upper one.
    else if(!p.mini&&a.h>13&&a.w>190)for(const t of z.tracks.slice(b.y-a.y-a.h<24?1:0))for(const db of [-6,-12,-18,-24,-36,-48])p.text(num(db,0),t.x+t.w*z.at(db),t.y+t.h+9,9.5,p.sub,'center')
   },
   live(p,z){
    for(const t of z.tracks){
     // The strip lies above the divisions of the ruler, or to the right of them.
     const k=z.up?t.w*EDGE:t.h*EDGE,q=z.up?{x:t.x+k,y:t.y,w:t.w-k,h:t.h}:{x:t.x,y:t.y,w:t.w,h:t.h-k};
     const s=p.sprite(['strip',z.up,z.hot].join(),q.w,q.h,(g,w,h)=>strip45(p,g,w,h,z)),at=(u,k)=>z.up?[t.x+t.w+k,t.y+t.h*(1-u)]:[t.x+t.w*u,t.y-k],d=z.up?[-1,0]:[0,1];
     p.part(s,q,t.body,t.peak,z.up,.42);p.part(s,q,0,t.body,z.up);
     if(t.body>0)lines(p,[z.up?[...at(t.body,0),...at(t.body,-t.w)]:[...at(t.body,0),...at(t.body,-t.h)]],p.ink,1.5);
     if(t.hold>0){const u=min(1,t.hold),o=z.up?t.w:t.h;lines(p,[[...at(u,3),...at(u,-o-3)]],u>z.hot?p.hot:p.ink,1.3)}
     if(t.peak>0)wedge(p,...at(t.peak,0),cmp((z.up?t.w:t.h)*.42,5,9),...d,p.ink)
    }
   }
  },
  loud:{
   still(p,z){
    const {big}=z,f=quadrant(z),k=p.sub,size=p.fits('−88.8',f.left-big.x-20,big.h),y=big.y+big.h*.54;
    lines(p,[[f.x-6,f.y,f.x+f.r+7,f.y],[f.x,f.y+6,f.x,f.y-f.r-7]],k,1);
    const tick=[];for(let i=1;i<=12;i++)tick.push([f.x+f.r*i/12,f.y,f.x+f.r*i/12,f.y+(i%4?2.6:5)]);lines(p,tick,k,.8);
    for(const u of [1/3,2/3,1])p.ring(f.x,f.y,f.r*u,k,.8,u===1?.9:.55,-PI/2-.1/u,.1/u);
    if(z.goal!=null){p.c.setLineDash(CHAIN);p.ring(f.x,f.y,f.r*z.goal,p.hot,1,1,-PI/2-.12,.12);p.c.setLineDash([])}
    // Guide lines for the lettering, at the foot and the head of the figures.
    if(size>26){p.text('',0,0,size,p.ink,'left','figure');const q=p.c.measureText('8'),x1=big.x+p.wide('−88.8',size,'figure')*.98;lines(p,[y-q.actualBoundingBoxAscent,y+q.actualBoundingBoxDescent].map(Y=>[big.x-4,Y,x1,Y]),k,.7,.6)}
   },
   live(p,z){
    const {big}=z,f=quadrant(z),r=f.r*z.now,c=p.c,size=p.fits('−88.8',f.left-big.x-20,big.h),y=big.y+big.h*.54;
    if(r>1){
     c.beginPath();c.moveTo(f.x,f.y);c.arc(f.x,f.y,r,-PI/2,0);c.closePath();c.fillStyle=plain(p,'quad',{x:f.x,y:f.y-f.r,w:f.r,h:f.r},4,p.a);c.fill();
     p.ring(f.x,f.y,r,p.ink,1.4,1,-PI/2-.06,.06);
     const k=Math.SQRT1_2;lines(p,[[f.x,f.y,f.x+r*k,f.y-r*k]],p.ink,1);if(r>12)heads(p,[[f.x+r*k,f.y-r*k,k,-k]],p.ink,min(8,r*.3))
    }
    if(size>30){
     // Outlined and hatched, as on a title block. Lettered once for each value: it costs more than all else here.
     const o={x:floor(big.x)-4,y:floor(big.y-big.h*.2),w:ceil(f.left-big.x)+8,h:ceil(big.h*1.4)},u=big.x-o.x,v=y-o.y;
     c.drawImage(p.sprite(['digits',z.value,u,v,size].join(),o.w,o.h,g=>{
      p.text(z.value,u,v,size,plain(p,'hatch',{x:0,y:0,w:o.w,h:o.h},size>70?3.6:2.7,p.a),'left','figure');
      g.lineWidth=1.2;g.strokeStyle=p.ink;g.strokeText(z.value,u,v)
     }),o.x,o.y,o.w,o.h)
    }else p.text(z.value,big.x,y,size,p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    const {b,end}=z;
    lines(p,z.ys.map(q=>[b.x-3,q.y,b.x+b.w,q.y]),p.line,.9,.75);lines(p,[[b.x-5,end,b.x+b.w+5,end]],p.sub,1);
    for(const q of z.cols){
     const w=pillar(q);
     // The tolerance: two extension lines, held apart by arrows.
     const o=airy(z)?15:5;
     if(q.lo!=null&&q.hi!=null){lines(p,[q.hi,q.lo].map(y=>[q.x-w/2-o,y,q.x+w/2+(o>5?0:5),y]),p.sub,o>5?.9:1.2,1,HIDDEN);if(o>5)dim(p,q.x-w/2-10,q.lo,q.x-w/2-10,q.hi,p.sub,5)}
    }
   },
   live(p,z){
    const {b,end}=z;
    for(const q of z.cols)if(q.v!=null){
     const w=pillar(q),x=q.x-w/2,X=x+w+9,col=q.out?p.hot:p.ink;
     if(end-q.y>1){
      fill(p.c,x,q.y,w,end-q.y,q.out?plain(p,'out',b,4.2,p.hot):shaded(p,'pillar',b,4.6));
      p.stroke([[x,end],[x,q.y],[x+w,q.y],[x+w,end]],col,1.4)
     }
     if(airy(z)&&end-q.y>1){lines(p,[[x+w+3,q.y,X+4,q.y]],p.sub,.8);dim(p,X,end,X,q.y,p.sub,5.5)}
     if(q.hold!=null&&q.hold<q.y-2)lines(p,[[x-4,q.hold,x+w+4,q.hold]],p.ink,1.2);
     q.w=(w/2+(airy(z)?7:-3))/.3 // a number beside the pillar stands clear of its dimension
    }
   }
  },
  // A beam between its two limits. What leaves it is measured with an arrow from the edge, in decibels.
  tone:{
   still(p,z){
    const {b,band,end,zero}=z,c=p.c,o=p.mini?3:5,tick=[],R=b.x+b.w;
    if(!band)lines(p,z.ys.map(y=>[b.x-3,y,R,y]),p.line,.9,.7);else lines(p,z.ys.map(y=>[b.x-o,y,b.x-1,y]),p.sub,.8);
    for(let i=0;i<=30;i++)tick.push([b.x+b.w*i/30,end,b.x+b.w*i/30,end-(i%10?2.6:6)]);
    lines(p,[[b.x-o,end,R+o,end]],p.sub,1);lines(p,tick,p.sub,.8);
    if(!band)return;
    const {hi,lo}=band;
    c.save();c.beginPath();p.trace(hi);p.trace(lo.slice().reverse(),false);c.closePath();c.clip();
    c.translate(b.x,b.y);strokes(c,b.w,b.h,p.mini?5:6.5,p.a,{al:.62,width:.8,wild:.5});c.restore();
    lines(p,[[b.x-o,zero,R+o,zero]],p.a,1,1,CHAIN);
    p.stroke(hi,p.a,1.5);p.stroke(lo,p.a,1.5);
    lines(p,[[b.x,hi[0][1]-o,b.x,lo[0][1]+o],[R,hi[180][1]-o,R,lo[180][1]+o]],p.a,1.2)
   },
   live(p,z){
    const {b,pts,out,band,end}=z,m=p.mini,c=p.c;
    if(!out){
     // A cut through the ground: the line of the song with short strokes below it.
     const deep=m?9:13;c.beginPath();p.trace(pts);for(let i=180;i>=0;i--)c.lineTo(pts[i][0],min(end,pts[i][1]+deep));c.closePath();c.fillStyle=plain(p,'cut',b,m?4:4.6,p.a);c.fill();
     p.stroke(pts,p.ink,2);return
    }
    const runs=[],{now,info}=z;
    c.beginPath();
    for(let i=0,e=0;i<181;i=e){
     const way=out[i],edge=way>0?band.hi:band.lo;e=i+1;while(e<181&&out[e]===way)e++;
     if(!way||e-i<3)continue;
     let top=i;for(let j=i;j<e;j++){if(way*(edge[j][1]-pts[j][1])>way*(edge[top][1]-pts[top][1]))top=j;c[j===i?'moveTo':'lineTo'](...edge[j])}
     for(let j=e-1;j>=i;j--)c.lineTo(...pts[j]);c.closePath();
     const [x,y]=pts[top],Y=edge[top][1],db=way*(now[top]-(way>0?info.hi:info.lo)[top]); // from the reading: the line itself stops at the edge of the box
     if(db>=.5)runs.push({x,y,Y,way,db,top})
    }
    c.fillStyle=plain(p,'off',b,m?3.4:4,p.hot,.8);c.fill();
    p.stroke(pts,p.bg,5,.8);p.stroke(pts,p.ink,2.1);
    runs.sort((a,b)=>b.db-a.db);
    for(const q of runs.slice(0,b.w<300?2:3)){
     const {x,y,Y,way}=q,size=m?10:11.5,w=size*3.6,h=size*1.5;
     lines(p,[[x-9,y,x+9,y]],p.hot,1);dim(p,x,Y,x,y,p.hot,m?5:6,1.3);
     // The number stands past the tip, or beside it, where the line falls away faster, when the axis or the buttons are in the way.
     const beyond=y-way*(h*.5+3),free=beyond-h/2>z.y+(x>z.x+z.w*.5?30:25)&&beyond+h/2<end-5,j=round((w+8)/b.w*180);
     const drop=e=>{const v=pts[q.top+e*j];return v&&x+e*(w+8)>b.x&&x+e*(w+8)<b.x+b.w?way*(v[1]-y):-99},side=drop(-1)>drop(1)?-1:1;
     if(!z.hover)c.drawImage(p.sprite(['off',num(way*q.db),size].join(),w,h,g=>{
      const v=(way>0?'+':'−')+q.db.toFixed(1);p.text('',0,0,size,p.hot,'center','read');
      p.text(v,w/2,h/2,size,p.hot,'center','read');g.globalCompositeOperation='destination-over';g.lineWidth=4;g.strokeStyle=p.bg;g.strokeText(v,w/2,h/2)
     }),free?x-w/2:x+side*(w/2+9)-w/2,(free?beyond:cmp(y-way*3,z.y+30+h*.4,end-5-h*.4))-h/2,w,h)
    }
   }
  },
  history:{
   still(p,z){
    const {b,end}=z;lines(p,z.ys.map(y=>[b.x-3,y,b.x+b.w,y]),p.line,.9,.7);
    lines(p,Array.from({length:25},(_,i)=>[b.x+b.w*i/24,end,b.x+b.w*i/24,end-(i%2?2.4:i%12?4.5:8)]),p.sub,.8);lines(p,[[b.x-3,end,b.x+b.w+4,end]],p.sub,1);
    if(z.goal!=null)lines(p,[[b.x-3,z.goal,b.x+b.w+4,z.goal]],p.hot,1,1,CHAIN)
   },
   live(p,z){
    const {b,end}=z,[mom,short,whole]=z.lines,c=p.c;
    for(const run of mom)if(run.length>1){
     c.beginPath();c.moveTo(run[0][0],end);p.trace(run,false);c.lineTo(run.at(-1)[0],end);c.closePath();c.fillStyle=plain(p,'past',b,5,p.a,.8);c.fill()
    }
    for(const run of mom)p.stroke(run,z.inks[0],1.1);for(const run of short)p.stroke(run,z.inks[1],1.2);for(const run of whole)p.stroke(run,z.inks[2],1.8);
    const e=whole.at(-1)?.at(-1);if(e)wedge(p,e[0]+1,e[1],p.mini?6:8,-1,0,z.inks[2])
   }
  },
  scope:{
   still(p,z){lines(p,z.lanes.map(y=>[z.b.x-3,y,z.b.x+z.b.w+3,y]),p.sub,.8,.85,CHAIN)},
   live(p,z){
    const {b}=z,c=p.c;
    z.lines.forEach((pts,l)=>{
     let hi=pts[0],lo=pts[0];for(const q of pts){if(q[1]<hi[1])hi=q;if(q[1]>lo[1])lo=q}
     c.beginPath();c.moveTo(b.x,z.lanes[l]);p.trace(pts,false);c.lineTo(b.x+b.w,z.lanes[l]);c.closePath();c.fillStyle=plain(p,'wave'+l,b,5,l?p.b:p.a,.8);c.fill();
     p.stroke(pts,l?p.sub:p.ink,1.5);
     // Peak to peak, dimensioned at the edge of the drawing.
     const X=b.x+b.w+(p.mini?4:8);lines(p,[hi,lo].map(q=>[q[0]+3,q[1],X+2,q[1]]),p.sub,.6,.7);if(lo[1]-hi[1]>2)dim(p,X,hi[1],X,lo[1],p.ink,5)
    })
   }
  },
  // A vernier caliper: the sliding jaw stands at the value, and what it holds is the level.
  vu:{
   layout(p,z){const [a,b]=z.tracks,h=min(100,(b.y-a.y)*.74);for(const t of z.tracks){t.y+=t.h/2-h*.5;t.h=h}},
   still(p,z){
    for(const t of z.tracks){
     const f=caliper(p,t),tick=[],bold=[],c=p.c,R=t.x+t.w+f.w;
     for(let v=-24;v<=6;v++){const big=z.marks.includes(v);(big?bold:tick).push([t.x+t.w*z.at(v),f.y1,t.x+t.w*z.at(v),f.y1-(f.y1-f.y0)*(big?.62:.34)])} // the long strokes stand over the numbers
     lines(p,[[t.x,f.y0,R,f.y0],[t.x,f.y1,R,f.y1],[R,f.y0,R,f.y1]],p.sub,1);lines(p,tick,p.sub,.8);lines(p,bold,p.sub,1.1);
     const X=t.x+t.w*z.zero;lines(p,[[X,f.y0-4,X,f.foot+2]],p.hot,1,1,CHAIN);
     jaw(p,t.x,f,-1)
    }
   },
   live(p,z){
    for(const t of z.tracks)if(t.u>0){
     const f=caliper(p,t),X=t.x+t.w*t.u,q={x:t.x,y:f.y1+1,w:t.w,h:f.foot-f.y1-3},k=5;
     p.part(p.sprite('held'+z.zero,q.w,q.h,(g,w,h)=>{
      const X=w*z.zero,half=(x,w,paint)=>{g.save();g.beginPath();g.rect(x,0,w,h);g.clip();paint();g.restore()},gap=p.mini?3.6:4.4;
      half(0,X,()=>strokes(g,w,h,gap,p.a,{width:1.1}));half(X,w-X,()=>{strokes(g,w,h,gap,p.hot,{width:1.1});strokes(g,w,h,gap,p.hot,{back:true})});tooth(p,g,w,h)
     }),q,0,t.u);
     const W=f.w+2*k,H=t.h+2*k,img=p.sprite('jaw',W,H,()=>jaw(p,k,{...caliper(p,{y:k,h:t.h}),w:f.w},1));
     p.c.drawImage(img,X-k,t.y-k,W,H);
     lines(p,[[X,f.y0-3,X,f.foot]],t.v>0?p.hot:p.ink,1.8)
    }
   }
  },
  corr:{
   still(p,z){
    self.slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2});
    const q=angle(z);lines(p,[[q.x-q.r-5,q.y,q.x+q.r+5,q.y]],p.sub,1);p.ring(q.x,q.y,q.r,p.sub,.8,.8,PI-.08,TAU+.08);
    lines(p,Array.from({length:13},(_,i)=>{const a=-PI*i/12,k=i%6?1.07:1.13;return [q.x+q.r*cos(a),q.y+q.r*sin(a),q.x+q.r*k*cos(a),q.y+q.r*k*sin(a)]}),p.sub,.8)
   },
   live(p,z){
    const {big,v}=z,q=angle(z);
    p.text(z.text,big.x,big.y+big.h*.5,min(big.h*.58,big.w*.19,p.fits('+0.88',q.x-q.r-big.x-6,big.h,'read')),v<0?p.hot:p.ink,'left','read');
    if(!Number.isFinite(v))return;
    // The correlation is the cosine of the angle between the two channels.
    const c=p.c,a=acos(cmp(v,-1,1)),r=q.r*.66,X=q.x+q.r*cos(a),Y=q.y-q.r*sin(a),col=v<0?p.hot:p.ink;
    c.beginPath();c.moveTo(q.x,q.y);c.arc(q.x,q.y,r,-a,0);c.closePath();c.fillStyle=plain(p,'angle',{x:q.x-q.r,y:q.y-q.r,w:2*q.r,h:q.r},3.6,v<0?p.hot:p.a);c.fill();
    p.ring(q.x,q.y,r,p.ink,1,1,-a,0);
    lines(p,[[q.x,q.y,X,Y],[q.x,q.y,q.x+q.r,q.y]],col,1.6);heads(p,[[X,Y,cos(a),-sin(a)],[q.x+q.r,q.y,1,0]],col,min(9,q.r*.2));
    self.slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){
    for(const r of z.rows){
     const y=r.y+r.h*.9;lines(p,[[r.x-3,y,r.x+r.w+3,y]],p.sub,1);
     lines(p,Array.from({length:25},(_,i)=>[r.x+r.w*i/24,y,r.x+r.w*i/24,y-(i%6?2.6:6)]),p.sub,.8)
    }
   },
   live(p,z){
    for(const r of z.rows)if(r.v!=null){
     const y=r.y+r.h*.66,X=r.x+r.w*r.v,col=r.i?p.b:p.a,s=cmp(r.h*.2,6,15);
     lines(p,[[r.x,y-s*.7,r.x,r.y+r.h*.9],[X,y-s*.7,X,r.y+r.h*.9]],p.ink,1);dim(p,r.x,y,X,y,col,s,s*.14)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   // What the filter takes away is struck out with the lightest pencil.
   c.beginPath();c.moveTo(0,z.zero);p.trace(z.pts,false);c.lineTo(b.w,z.zero);c.closePath();c.globalAlpha=.3;c.fillStyle=p.bg;c.fill();c.globalAlpha=.36;c.fillStyle=plain(p,'away',{x:0,y:0,w:b.w,h:b.h},7.5,p.ink,1,true);c.fill();c.globalAlpha=1;
   lines(p,[[0,z.zero,b.w,z.zero]],p.sub,.8,.8,CHAIN);
   if(swing){const Y=b.h*.24;lines(p,swing.map(X=>[X,Y-6,X,b.h]),p.a,.9,.9,HIDDEN);if(swing[1]-swing[0]>4)dim(p,swing[0],Y,swing[1],Y,p.a,7)}
   c.strokeStyle=p.bg;c.lineWidth=6;c.globalAlpha=.75;c.stroke(path);c.globalAlpha=.25;c.strokeStyle=p.ink;c.lineWidth=3.6;c.stroke(path);c.globalAlpha=1;c.lineWidth=1.7;c.stroke(path);
   lines(p,[[x,20,x,b.h]],p.ink,.9,.9,CHAIN);
   p.disc(x,y,8,p.bg,.8);p.ring(x,y,8,p.ink,1.3);p.ring(x,y,13,p.sub,.8,.9,-2.6,.9);cross(p,x,y,17,p.ink,.9);p.disc(x,y,1.8,p.ink);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,0,.92);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 return self;
 // Hatching that turns with the tone of the sound: darker towards the rim.
 function dial(p,g){
  const {cx,cy,r}=g,b={x:cx-r,y:cy-r,w:2*r,h:g.ring?2*r:r},gap=r>70?4.4:3.4;
  return p.sheet('dial'+gap,b.x,b.y,b.w,b.h,(q,w,h)=>{
   const col=q.createRadialGradient(r,r,0,r,r,r);p.tones.slice(0,4).forEach((v,i)=>col.addColorStop(i/3,v));
   strokes(q,w,h,gap,col);strokes(q,w,h,gap,col,{al:.7,back:true,seed:4});tooth(p,q,w,h)
  },'no-repeat')
 }
 // The strip of a level: open strokes first, tight ones next, crossed and in the second lead at the top.
 function strip45(p,g,w,h,z){
  const len=z.up?h:w,part=(a,b,paint)=>{g.save();g.beginPath();z.up?g.rect(0,h*(1-b),w,h*(b-a)):g.rect(w*a,0,w*(b-a),h);g.clip();paint();g.restore()};
  part(0,z.at(-24),()=>strokes(g,w,h,5.2,p.a,{width:1.25}));part(z.at(-24),z.at(-12),()=>strokes(g,w,h,3.6,p.a,{width:1.2}));
  part(z.at(-12),z.hot,()=>{strokes(g,w,h,3,p.a,{width:1.1});strokes(g,w,h,4.4,p.a,{back:true,al:.8})});
  part(z.hot,1,()=>{strokes(g,w,h,3,p.hot);strokes(g,w,h,3.4,p.hot,{back:true})});tooth(p,g,w,h)
 }
 // Where the beam of a caliper lies in a lane, and how wide its slide is.
 function caliper(p,t){return {y0:t.y+t.h*.17,y1:t.y+t.h*.5,top:t.y,foot:t.y+t.h,w:10}}
 // A jaw whose measuring face stands at x. side −1 is the fixed one, at the left; 1 is the slide with its vernier.
 function jaw(p,x,f,side){
  const c=p.c,{y0,y1,top,foot,w}=f,W=side<0?p.mini?5:7:w;c.beginPath();
  [[0,foot],[0,top],[side*W*.45,y0-3],[side*W,y0-3],[side*W,y1+4],[side*W*.62,y1+4+(foot-y1)*.3]].forEach(([dx,y],i)=>i?c.lineTo(x+dx,y):c.moveTo(x+dx,y));
  c.closePath();c.fillStyle=mixRGB(p.ink,p.bg,.8);c.fill();c.lineWidth=1.2;c.strokeStyle=p.ink;c.stroke();
  // The window of the slide, through which its divisions are read against those of the beam.
  if(side>0){fill(c,x+1.6,y0+1,W-3.4,y1-y0+1.5,p.bg);lines(p,Array.from({length:4},(_,i)=>[x+W*(i+1)/5,y1+2,x+W*(i+1)/5,y1-(y1-y0)*(i===1?.45:.25)]),p.ink,.8)}
 }
 function rule(q){
  const up=q.x0===q.x1,len=up?q.y0-q.y1:q.x1-q.x0;
 
  // k points off the edge on the side of the divisions, s along it: to the right of an upright rule, above a flat one.
  return {len,up:up?[1,0]:[0,-1],at:(u,k=0,s=0)=>up?[q.x0+k,q.y0-len*u-s]:[q.x0+len*u+s,q.y0-k]}
 }
 function quadrant({big}){const r=min(big.h*.86,big.w*.24),x=big.x+big.w-r-8,y=big.y+(big.h+r)/2;return {r,x,y,left:x-8}}
 function pillar(q){return min(q.w*.8,64)}
 // Whether there is room between the pillars for their dimensions.
 function airy(z){return z.b.w/z.cols.length>80}
 function angle({big}){const r=min(big.h*.74,big.w*.17);return {r,x:big.x+big.w-r*1.35,y:big.y+big.h*.5+r*.5}}
});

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

'use strict';
// Reel. A studio tape machine: brushed aluminium, brown tape, cream dials and one orange.
design(10,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,floor,ceil,hypot}=Math,TAU=PI*2,din='"DIN Alternate","Helvetica Neue",sans-serif',slim='"DIN Condensed","Helvetica Neue",sans-serif';
 // The materials that are the same on both grounds are only lit differently.
 const night={face:tinge('#eedfb8'),print:tinge('#241f17'),red:tinge('#c5301a'),well:tinge('#060707'),edge:tinge('#3c3f3e'),alu:[tinge('#f1f1ec'),tinge('#b9bbb6'),tinge('#7d807c')],tape:tinge('#5b3423'),sheen:tinge('#8a553b'),wheel:tinge('#0a0b0b'),digit:tinge('#f3ead2'),plate:tinge('#232625'),hole:tinge('#0c0d0d'),cap:[tinge('#e9e9e3'),tinge('#a8aaa5'),tinge('#6e716e')],mark:tinge('#141515')};
 const day={face:tinge('#f8efd6'),print:tinge('#241f17'),red:tinge('#c5301a'),well:tinge('#4b4f4d'),edge:tinge('#9a9d99'),alu:[tinge('#fbfcfa'),tinge('#c3c6c2'),tinge('#8f9390')],tape:tinge('#69402b'),sheen:tinge('#94644a'),wheel:tinge('#1c1e1e'),digit:tinge('#f8efd6'),plate:tinge('#d0d2ce'),hole:tinge('#a9aca8'),cap:[tinge('#4c504e'),tinge('#2b2e2d'),tinge('#141616')],mark:tinge('#f8efd6')};
 // Small red print is darker than a red hand.
 const redInk=tinge('#a82410');
 const mat=p=>p.light?day:night,clock=()=>energy[tick]?.t||0;
 const bar3=(g,x,y,X,Y,cols)=>{const q=g.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>q.addColorStop(i/(cols.length-1),v));return q};
 // A fader cap. Its line is the reading. `up`: it travels up and down.
 const cap=(p,w,h,hot,up=true)=>p.sprite(['cap',hot,up].join(),w,h,g=>{
  const m=mat(p),[a,b,d]=hot?[tinge('#ffb184'),p.hot,mixRGB(p.hot,tinge('#000000'),.35)]:m.cap,L=up?h:w;
  g.fillStyle=up?bar3(g,0,0,0,h,[b,a,b,d,b,d]):bar3(g,0,0,w,0,[b,a,b,d,b,d]);g.beginPath();g.roundRect(0,0,w,h,min(1.6,L*.2));g.fill();
  const t=max(1.1,L*.13);g.fillStyle=hot?tinge('#fff4e2'):m.mark;up?g.fillRect(0,h/2-t/2,w,t):g.fillRect(w/2-t/2,0,t,h);
  if(L>13){g.fillStyle=rgba(tinge('#000000'),.32);for(const u of [.17,.29,.71,.83])up?g.fillRect(w*.08,h*u-.5,w*.84,1):g.fillRect(w*u-.5,h*.08,1,h*.84)}
 });
 // A reel of radius r in a square of side 2r: a flange with three windows. One opens at the top, over the middle of the sound.
 const flange=(p,q,w,plate,hole)=>{
  const r=w/2;q.beginPath();q.arc(r,r,r,0,TAU);q.fillStyle=plate;q.fill();
  q.globalCompositeOperation='destination-out';q.lineWidth=.13*r;q.beginPath();
  for(let k=0;k<3;k++){const a=-PI/2+k*TAU/3;q.moveTo(r+.41*r*cos(a-.42),r+.41*r*sin(a-.42));q.arc(r,r,.41*r,a-.42,a+.42);q.arc(r,r,.81*r,a+.62,a-.62,true);q.closePath()}
  q.fill();q.stroke();
  if(hole){q.globalCompositeOperation='destination-over';q.beginPath();q.arc(r,r,r*.99,0,TAU);q.fillStyle=hole;q.fill()}
  q.globalCompositeOperation='source-over'
 };
 const hub=(p,q,w,n=3)=>{
  const r=w/2,m=mat(p);
  q.beginPath();q.arc(r,r,r,0,TAU);q.fillStyle=bar3(q,0,0,w,w,[m.alu[0],m.alu[2],m.alu[1]]);q.fill();
  q.beginPath();q.arc(r,r,r*.7,0,TAU);q.fillStyle=m.wheel;q.fill();
  q.beginPath();q.arc(r,r,r*.44,0,TAU);q.fillStyle=bar3(q,0,w,w,0,[m.alu[2],m.alu[0]]);q.fill();
  q.strokeStyle=m.wheel;q.lineWidth=r*(n>3?.09:.15);q.lineCap='butt';q.beginPath();
  for(let k=0;k<n;k++){const a=-PI/2+k*TAU/n;q.moveTo(r+r*.12*cos(a),r+r*.12*sin(a));q.lineTo(r+r*.46*cos(a),r+r*.46*sin(a))}
  q.stroke()
 };
 // The upper half of a flange, made for it: a window on each side and a spoke between them that points to the middle of the sound.
 const wings=(p,q,w,plate,hole)=>{
  const r=w/2;q.beginPath();q.arc(r,r,r,PI,TAU);q.fillStyle=plate;q.fill();
  q.fillStyle=q.strokeStyle=hole;q.lineWidth=.13*r;q.beginPath();
  for(const s of [-1,1]){const a=-PI/2+s*PI/4;q.moveTo(r+.43*r*cos(a-.46),r+.43*r*sin(a-.46));q.arc(r,r,.43*r,a-.46,a+.46);q.arc(r,r,.82*r,a+.62,a-.62,true);q.closePath()}
  q.fill();q.stroke()
 };
 const turned=(p,img,x,y,r,a)=>{const c=p.c;c.save();c.translate(x,y);c.rotate(a);c.drawImage(img,-r,-r,2*r,2*r);c.restore()};
 // Tape wound on a hub: thin rings of brown, in uneven bundles as they come off a machine.
 const pack=(p,g,r)=>{
  const m=mat(p);g.beginPath();g.arc(r,r,r,0,TAU);g.fillStyle=m.tape;g.fill();
  for(let d=r,i=0;d>1;d-=1.6,i++){const k=noiseV(i),b=noiseV(i/7|0);g.strokeStyle=k>.55?m.sheen:mixRGB(m.tape,tinge('#000000'),.3);g.globalAlpha=.25+.55*k*b;g.lineWidth=.9;g.beginPath();g.arc(r,r,d,0,TAU);g.stroke()}
  g.globalAlpha=1
 };
 // A printed dial: where its hand turns, how far, and its scale.
 const swing=.8;
 function dial(t){
  const w=t.w,h=t.h,top=max(w>120?cmp(h*.3,18,20):18,h*.2),R=min((w/2-(w>120?19:16))/sin(swing),(h-top-13)/(1-cos(swing))*.86),cx=t.x+w/2,cy=t.y+top+R;
  const at=(u,r)=>{const a=(u*2-1)*swing;return [cx+r*sin(a),cy-r*cos(a)]};
  return {R,cx,cy,at,foot:t.y+h-3,base:t.y+h-(h<70?9:10)}
 }
 const face=(p,x,y,w,h)=>{const m=mat(p);p.box(x-2,y-2,w+4,h+4,p.light?tinge('#2a2d2c'):tinge('#000000'),4);p.box(x-2,y-2,w+4,h+4,m.edge,4,p.light?0:.55);p.box(x-1,y-1,w+2,h+2,tinge('#000000'),3);p.box(x,y,w,h,m.face,2)};
 // The digits of a counter: `left` wheels before the point, the rest after it.
 function wheels(p,b,text,left,right,go){
  const n=left+right,k=.68,dot=.2,h=min(b.h-6,(b.w-6)/(n*k+dot)),w=h*k,x=b.x+3,y=b.y+(b.h-h)/2+1,[a,d='']=text.split('.'),chars=[...a.padStart(left,' '),...d.padEnd(right,' ')].slice(0,n),m=mat(p);
  const place=i=>x+i*w+(i>=left?h*dot:0);
  if(!go){
   p.box(x-3,y-3,n*w+h*dot+6,h+6,m.edge,3);p.box(x-2,y-2,n*w+h*dot+4,h+4,tinge('#000000'),2.5)
  }else chars.forEach((v,i)=>{
   const last=i===n-1&&right>0;
   p.c.drawImage(p.sprite('wheel'+v+last,w,h,g=>{
    const ground=last?m.face:m.wheel,ink=last?m.red:m.digit,size=h*.74;
    g.beginPath();g.rect(.6,0,w-1.2,h);g.clip();fill(g,0,0,w,h,ground);
    p.text(v,w/2,h*.53,size,ink,'center','figure');
    fill(g,0,0,w,h,bar3(g,0,0,0,h,[rgba(tinge('#000000'),last?.5:.62),rgba(tinge('#000000'),.1),rgba(tinge('#ffffff'),last?.1:.09),rgba(tinge('#000000'),.1),rgba(tinge('#000000'),last?.5:.62)]))
   }),place(i),y,w,h)
  });
  if(d)p.disc(x+left*w+h*dot/2,y+h*.79,h*.052,m.digit);
  return {x,y,h,right:x+n*w+h*dot}
 }
 const tapePaint=(p,name,h)=>p.tile('tape'+name,0,0,8,h,(g,w)=>{const m=mat(p);fill(g,0,0,w,h,m.tape)});
 // The lanes of the graphic equalizer.
 let slots=0;
 const tape=document.createElement('canvas');
 const lanes=(p,b)=>cmp(round(b.w/(p.mini?11:15)),8,64);
 return {
  type:{title:[slim,700,1.32,1.5],note:[din,700,.98,.25],figure:[din,700,1,0],read:[din,700,1.04,.2]},
  // The brush went over the plate from left to right.
  paper(p,s){
   fill(p.c,s.x,s.y,s.w,s.h,p.tile('brush',0,0,512,96,(g,w,h)=>{
    for(let i=0;i<230;i++){const v=noiseV(i),x=noiseV(i+400)*w,l=90+noiseV(i+800)*380;g.fillStyle=rgba(v>.5?tinge('#ffffff'):tinge('#000000'),(p.light?.055:.028)*noiseV(i+1200));for(const o of [0,-w])g.fillRect(x+o,floor(noiseV(i+90)*h*2)/2,l,.5)}
   }))
  },
  title(p,v,x,y,size){p.text(v,x,y+1,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    const n=lanes(p,b),w=b.w/n,m=mat(p),c=p.c;
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.8);
    c.beginPath();for(let i=0;i<n;i++)c.roundRect(b.x+w*(i+.5)-w*.17,b.y,w*.34,b.h,w*.17);c.fillStyle=p.light?tinge('#b3b6b1'):m.well;c.fill();
    for(const q of xs)p.line2(q.x,end+1,q.x,end+5,p.sub,1.2)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c,n=slots=lanes(p,b),w=b.w/n;
    if(z.hold)for(const q of z.hold)p.stroke(q,p.sub,.8,.75);
    if(pts){
     const row=p.columns(pts,b,n),cw=w*.84,ch=cmp(w*.55,5,10),im=cap(p,cw,ch,!!z.lit);
     c.beginPath();row.forEach((q,i)=>{if(end-q.y>1)c.rect(b.x+w*(i+.5)-w*.17,q.y,w*.34,end-q.y)});
     c.fillStyle=p.ladder('eq',b,p.light?.12:.3);c.fill();
     row.forEach((q,i)=>{if(end-q.y>1)c.drawImage(im,b.x+w*(i+.5)-cw/2,q.y-ch/2,cw,ch)});
     p.stroke(pts,z.paint||p.ink,m?1:1.25)
    }
    if(z.other){p.stroke(z.other,p.bg,3.2,.7);p.stroke(z.other,p.hot,1.4)}
   },
   bars:true,whole:true,
   sign(p,{at:[x,y],b}){
    const w=b.w/lanes(p,b),cw=w*.84,ch=cmp(w*.55,5,10),d=p.mini?4:5.5,Y=max(b.y+d*1.5,y-ceil(w*.25)-1);
    p.c.drawImage(cap(p,cw,ch,true),x-cw/2,y-ch/2,cw,ch);polygon(p.c,[[x,Y],[x-d*.75,Y-d*1.5],[x+d*.75,Y-d*1.5]],p.hot)
   }
  },
  space:snug({ring:true,mark:.8,
   half:{rim:.12,
    idle(p,g){if(g.view!==1)risen(p,g,clock()*.7)},
    still(p,g){
     const {cx,cy,r}=g,c=p.c,m=mat(p),R=r*1.1,h=p.mini?3:min(9,r*.07),inner=g.view===1?0:.24,line=p.light?tinge('#7f8380'):tinge('#000000');
     c.beginPath();c.arc(cx,cy,R,PI,TAU);c.arc(cx,cy,r,TAU,PI,true);c.closePath();c.fillStyle=bar3(c,cx-R,cy-R*.6,cx+R,cy,[m.alu[1],m.alu[0],m.alu[2],m.alu[1],m.alu[1]]);c.fill();
     p.ring(cx,cy,R,line,.8,1,PI,TAU);p.ring(cx,cy,r,line,.8,1,PI,TAU);
     if(!state.depth)c.drawImage(p.sprite('wings',2*r,r,(q,w)=>wings(p,q,w,m.plate,m.hole)),cx-r,cy-r,2*r,r);
     // Screws in the rim, and a saw cut at L, mono and R.
     for(let i=15;i<180;i+=15)if(i%45){if(r>60)p.disc(...g.at(i,1.05),r*.013,tinge('#1b1d1c'),.75)}
     else p.line2(...g.at(i,1.012),...g.at(i,1.088),tinge('#1b1d1c'),r>90?2.2:1.5);
     p.ring(cx,cy,r*(inner+(1-inner)*.5),p.sub,.9,.45,PI,TAU);
     if(inner)risen(p,g,0);else p.ring(cx,cy,r*.06,p.sub,1,.6,PI,TAU);
     // The tape leaves the reel at one guide, passes the heads and goes on at the other.
     const X=r*1.05,t=p.mini?h:h*.5;
     if(!p.mini){
      const w=r*.62;p.box(cx-w/2,cy+t,w,h-t,bar3(c,0,cy+t,0,cy+h,m.alu),1.5);
      for(const u of [-.3,0,.3])for(const s of [-1,1])p.box(cx+w*(u+s*.055)-.6,cy+t,1.2,h-t,tinge('#1b1d1c'))
     }
     p.box(cx-X,cy,2*X,t,m.tape);p.box(cx-X,cy,2*X,max(.8,t*.22),m.sheen);
     for(const s of [-1,1]){
      const w=r*.075,x=cx+s*X-w/2,y=cy-r*.085,H=cy+h-y,k=max(1.2,H*.16),q=bar3(c,x-w*.3,0,x+w*1.3,0,[m.alu[2],m.alu[0],m.alu[1],m.alu[2]]);
      p.box(x,y,w,H,q);for(const Y of [y,y+H-k])p.box(x-w*.34,Y,w*1.68,k,q,1);p.box(x,y+k,w,.8,tinge('#000000'),0,.5)
     }
    },
    live(p,g,body,edge){
     const inner=.24,c=p.c,{cx,cy,r}=g,out=p.outline(g,body,inner),path=new Path2D(out);
     path.arc(cx,cy,r*inner,0,PI,true);path.closePath();
     c.fillStyle=p.sheet('pack',cx-r,cy-r,2*r,2*r,(q,w)=>pack(p,q,w/2),'no-repeat');c.fill(path);
     c.strokeStyle=p.light?tinge('#3a2013'):p.a;c.lineWidth=r>90?1.3:1;c.stroke(out);
     if(edge){c.strokeStyle=p.hot;c.lineWidth=1.1;c.stroke(p.outline(g,edge,inner))}
     risen(p,g,clock()*.7)
    },
    // Leader tape for the level; the peak of each direction is a splice laid across it.
    rays(p,g,body,edge,past){
     const c=p.c,big=g.r>90,at=(i,u)=>g.at(cmp(i,0,180),.24+.76*u);
     // The loudest of every k directions, at equal steps.
     const comb=(v,k)=>{const out=[],e=k>>1;for(let i=0;i<=180;i+=k){let u=0;for(let j=max(0,i-e);j<=min(180,i+e);j++)u=max(u,v[j]);if(u>.01)out.push([i,u])}return out};
     if(past){c.globalAlpha=.35;c.lineWidth=.8;c.strokeStyle=p.sub;p.spokes(g,past,edge,1,.24);c.stroke();c.globalAlpha=1}
     c.beginPath();for(const [i,u] of comb(body,g.r>60?3:9)){c.moveTo(...at(i,0));c.lineTo(...at(i,u))}
     c.save();c.lineCap='butt';c.lineWidth=big?1.5:1.1;c.strokeStyle=p.light?tinge('#2a1d15'):mat(p).face;c.stroke();
     c.beginPath();for(const [i,u] of comb(edge,5)){c.moveTo(...at(i-1.5,u));c.lineTo(...at(i+1.5,u))}
     c.lineWidth=big?2.6:1.8;c.strokeStyle=p.hot;c.stroke();c.restore();
     risen(p,g,clock()*.7)
    }
   },
   get rim(){return pen.mini?-.1:state.scope===1?.065:.1},idle(p,g){if(!g.plane&&g.view!==1)turned(p,p.sprite('hub',2*g.r*.25,2*g.r*.25,(q,w)=>hub(p,q,w)),g.cx,g.cy,g.r*.25,clock()*.7)},
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,m=mat(p),e=p.mini?.06:.1,R=r*(1+e);
    if(plane){
     // A square of machined plate, lit from above. Its inner edge is the limit of the sound.
     const t=max(3,r*.045)*1.42;
     if(!state.depth)polygon(c,[[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]],p.light?tinge('#eceeea'):m.hole);
     for(const e of [1,-1])polygon(c,[[cx-r-t,cy],[cx,cy-e*(r+t)],[cx+r+t,cy],[cx+r,cy],[cx,cy-e*r],[cx-r,cy]],m.alu[e>0?0:2]);
     for(const [dx,dy] of [[1,1],[1,-1]])p.line2(cx-dx*r/2,cy-dy*r/2,cx+dx*r/2,cy+dy*r/2,p.sub,.9,.6);
     p.line2(cx,cy-r,cx,cy+r,p.sub,.9,.35);p.line2(cx-r,cy,cx+r,cy,p.sub,.9,.35);
     c.beginPath();for(const e of [-1,1])for(let i=-9;i<=9;i++){const o=r*i/20,k=i%5?r*.018:r*.04;c.moveTo(cx+e*o-k,cy+o+e*k);c.lineTo(cx+e*o+k,cy+o-e*k)}
     c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.8;c.stroke();c.globalAlpha=1;return
    }
    const inner=g.view===1?0:.24,at=u=>r*(inner+(1-inner)*u);
    if(p.mini&&!state.depth){g.marks=[];const u=room(p,g),X=min(R+8/u,(g.w/2-6)/u);if(X>R+3/u)for(const s of [-1,1])p.text(s<0?'L':'R',cx+s*X,cy,10/u,p.sub,'center')}
    // The edge of the flange carries the scale: a line for every five degrees.
    c.beginPath();c.arc(cx,cy,R,0,TAU);c.arc(cx,cy,r,0,TAU,true);c.fillStyle=bar3(c,cx-R,cy-R,cx+R,cy+R,[m.alu[0],m.alu[1],m.alu[2],m.alu[1],m.alu[0]]);c.fill();p.ring(cx,cy,R,p.light?tinge('#7f8380'):tinge('#000000'),.8);p.ring(cx,cy,r,p.light?tinge('#7f8380'):tinge('#000000'),.8);
    // In depth the older sound lies behind the reel, so only its edge is drawn.
    if(!state.depth)c.drawImage(p.sprite('flange',2*r,2*r,(q,w)=>flange(p,q,w,m.plate,m.hole)),cx-r,cy-r,2*r,2*r);
    c.beginPath();for(let i=0;i<72;i++){if(r<60&&i%2)continue;const a=i*TAU/72,k=e*(i%18?i%6?.35:.55:.85);c.moveTo(cx+(r+1)*sin(a),cy-(r+1)*cos(a));c.lineTo(cx+r*(1+k)*sin(a),cy-r*(1+k)*cos(a))}
    c.strokeStyle=tinge('#1b1d1c');c.lineWidth=r>90?1.2:.9;c.stroke();
    for(const u of [1/3,2/3])p.ring(cx,cy,at(u),p.sub,.8,.35);
    if(inner)turned(p,p.sprite('hub',2*r*.25,2*r*.25,(q,w)=>hub(p,q,w)),cx,cy,r*.25,0);else p.ring(cx,cy,r*.06,p.sub,1,.6)
   },
   live(p,g,body,edge){
    const inner=.24,c=p.c,{cx,cy,r}=g,path=p.outline(g,body,inner);
    path.moveTo(cx+r*inner,cy);path.arc(cx,cy,r*inner,0,TAU,true);
    c.fillStyle=p.sheet('pack',cx-r,cy-r,2*r,2*r,(q,w)=>pack(p,q,w/2),'no-repeat');c.fill(path,'evenodd');
    c.strokeStyle=p.light?tinge('#3a2013'):p.a;c.lineWidth=r>90?1.3:1;c.stroke(p.outline(g,body,inner));
    if(edge){c.strokeStyle=p.hot;c.lineWidth=1.1;c.stroke(p.outline(g,edge,inner))}
    turned(p,p.sprite('hub',2*r*.25,2*r*.25,(q,w)=>hub(p,q,w)),cx,cy,r*.25,clock()*.7)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.6:1.1;
    if(past){c.globalAlpha=.4;c.strokeStyle=p.sub;p.spokes(g,past,edge,k,.24);c.stroke();c.globalAlpha=1}
    c.strokeStyle=p.halo('ray',g,0,.2);p.spokes(g,body,null,k,.24);c.stroke();
    c.strokeStyle=p.hot;p.spokes(g,edge,body,k,.24);c.stroke();
    turned(p,p.sprite('hub',2*g.r*.25,2*g.r*.25,(q,w)=>hub(p,q,w)),g.cx,g.cy,g.r*.25,clock()*.7)
   },
   // Iron filings: each lies along the field of a magnet in the middle, at twice the angle of its place.
   dots(p,g,spots,layers){
    const c=p.c,{cx,cy}=g,d=g.r>90?2.1:1.5;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;c.beginPath();
     p.spread(g,spots,q,d*1.05,(x,y)=>{const X=x-cx,Y=y-cy,k=X*X+Y*Y||1,a=(X*X-Y*Y)/k*d,b=2*X*Y/k*d;c.moveTo(x-a,y-b);c.lineTo(x+a,y+b)});
     c.globalAlpha=now?1:q.age*.9;c.lineWidth=now?1.25:1;c.strokeStyle=now?p.light?tinge('#2a1d15'):tinge('#f0e6cf'):p.light?p.a:tinge('#b9794f');c.stroke()
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.7;c.lineWidth=now?1.1:.8;c.strokeStyle=now?p.a:p.light?tinge('#94644a'):tinge('#8a553b');c.stroke()
    });
    p.c.globalAlpha=1
   }
  }),
  // A panel meter seen from its edge: cream strip, black print, red hand.
  slider:{
   still(p,q){
    const m=mat(p),up=q.x0===q.x1,t=p.mini?8:10,L=hypot(q.x1-q.x0,q.y1-q.y0),c=p.c,x=min(q.x0,q.x1),y=min(q.y0,q.y1),e=p.mini?2:4;
    up?p.box(x-t/2-1,y-e-1,t+2,L+2*e+2,p.light?tinge('#2a2d2c'):tinge('#000000'),2.5):p.box(x-e-1,y-t/2-1,L+2*e+2,t+2,p.light?tinge('#2a2d2c'):tinge('#000000'),2.5);
    up?p.box(x-t/2,y-e,t,L+2*e,m.face,1.5):p.box(x-e,y-t/2,L+2*e,t,m.face,1.5);
    c.beginPath();for(let i=0;i<=20;i++){if(L<90&&i%2)continue;const o=L*i/20,k=t*(i%10?i%5?.28:.45:.95);up?(c.moveTo(x-t/2,y+o),c.lineTo(x-t/2+k,y+o)):(c.moveTo(x+o,y+t/2),c.lineTo(x+o,y+t/2-k))}
    c.lineCap='butt';c.lineWidth=.9;c.strokeStyle=m.print;c.stroke()
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const u=(fit((v+1)/2)),x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,t=(p.mini?8:10)/2+2,m=mat(p);
    q.x0===q.x1?p.box(x-t,y-1.25,2*t,2.5,m.red):p.box(x-1.25,y-t,2.5,2*t,m.red)
   }
  },
  // The sound as it was printed on two tapes.
  flow:{
   still(p,z){
    lower(p,z);const m=mat(p),h=z.amp*2.08;
    const len=z.len+1;for(const y of z.lanes){p.box(z.x0,y-h/2,len,h,m.tape);p.box(z.x0,y-h/2,len,1,m.sheen);p.box(z.x0,y+h/2-1,len,1,mixRGB(m.tape,tinge('#000000'),.45));p.box(z.x0,y-.5,len,1,m.sheen,0,.6)}
   },
   live(p,z){
    lower(p,z);z.steps(3,'flux',({x,w,y,amp,lo,hi,gap})=>{
     const u=max(hi,-lo);if(u<.003)return;const a=max(.6,hi*amp),b=max(.6,-lo*amp);
     const col=u>.8?p.light?tinge('#ff8a4d'):p.hot:tinge('#f3e3bf'),W=gap?w*.67:w;
     fill(p.c,x,y-a,W,a+b,col);if(gap)fill(p.c,x+W,y-a,w-W,a+b,mixRGB(col,mat(p).tape,.33))
    },{fine:true}).show();
    // A mark on the edge of the tape for every second.
    const c=p.c,h=z.amp*1.04;c.beginPath();
    for(let s=ceil(z.now-z.span);s<=z.now;s++){const x=z.x1-(z.now-s)*z.len/z.span;if(x>z.x0+1)for(const y of z.lanes){c.rect(x-.6,y-h,1.2,4);c.rect(x-.6,y+h-4,1.2,4)}}
    c.fillStyle=tinge('#f3e3bf');c.globalAlpha=.75;c.fill();c.globalAlpha=1
   }
  },
  // What a head leaves on the tape: upright magnetic marks in four tracks.
  gram:{
   still(p,z){const m=mat(p);for(const t of tracks(z)){p.box(t.x,t.y-1,t.w,t.h+2,p.light?tinge('#3c2316'):tinge('#1d100a'));p.box(t.x,t.y-1,t.w,.8,m.sheen)}},
   live(p,z){
    const {b}=z,c=p.c,all=tracks(z),h=all[0].h,rows=4*cmp(round(h/4),3,12),cols=round(min(b.w/4.2,z.span*24)),g=p.light?[tinge('#4a2c1c'),tinge('#85502f'),tinge('#c77a45'),tinge('#f9ddac'),tinge('#ff8a4d')]:[tinge('#2a1710'),tinge('#6b3a22'),tinge('#b9683a'),tinge('#f3cd92'),tinge('#ff7a3d')];
    // The picture is made once, a pixel for each mark, and cut into the four tracks.
    if(tape.width!==cols||tape.height!==rows){tape.width=cols;tape.height=rows}
    const q=tape.getContext('2d');q.clearRect(0,0,cols,rows);p.on(q,()=>z.raster({x:0,y:0,w:cols,h:rows},g,cols,rows));
    c.imageSmoothingEnabled=false;for(const t of all)c.drawImage(tape,0,rows/4*t.k,cols,rows/4,t.x,t.y,t.w,t.h);c.imageSmoothingEnabled=true;
    const marks=p.sprite('marks'+[cols,rows],b.w,h,(q,w)=>{const d=w/cols;for(let i=0;i<cols;i++)fill(q,d*i+d*.56,0,d*.44,h,p.light?tinge('#3c2316'):tinge('#1d100a'))});
    for(const t of all)c.drawImage(marks,t.x,t.y,t.w,t.h)
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,m=mat(p),dx=b.w*.14,rise=b.h*.46;
    for(const row of z.rows(cmp(round(b.h/13),6,11))){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/72,y=b.y+rise+(b.h-rise-2)*row.u,pts=[];
     for(let i=0;i<=72;i++){let v=0;for(let k=max(0,i*2-1);k<min(144,i*2+1);k++)v=max(v,row.v(k));pts.push([x0+w*i,y-v*rise*.96])}
     polygon(c,[...pts,[x0+w*72,y],[x0,y]],mixRGB(p.bg,m.tape,.25+.45*row.u));
     p.stroke(pts,mixRGB(m.tape,p.light?tinge('#2a1208'):p.a,row.u**1.6),1.1+row.u*.9)
    }
   }
  },
  vol:{
   // Two dials with hands where there is room, meters seen from their edge where there is not.
   layout(p,z,top=z.y+(z.bare?4:z.up?56:p.mini?25:35)){
    const {x,y,w,h,bare,up}=z,m=p.mini,X=x+(bare?4:m?11:16),W=w-(bare?8:m?22:32),H=y+h-(bare?4:m&&!up&&h>=96?21:12)-top,gap=m?10:14;
    const beside=[(W-gap)/2,H],stacked=[W,(H-gap)/2],size=([a,b])=>min(a,b*1.7),side=size(beside)>=size(stacked),[a,b]=side?beside:stacked;
    z.own=true;z.form=H>W*2.3?'tall':size([a,b])<70||b<52?'flat':'dial';
    if(z.form==='dial'){const dw=min(a,b*2.3),dh=min(b,a*.9);z.tracks.forEach((t,l)=>Object.assign(t,{x:X+(side?l*(a+gap):0)+(a-dw)/2,y:top+(side?0:l*(b+gap))+(b-dh)/2,w:dw,h:dh}));
     // A face that would reach under the gear button starts below it.
     const t=z.tracks[side?1:0];if(m&&!bare&&top<y+28&&t.y<y+28&&t.x+t.w>x+w-29)this.layout(p,z,y+28)}
    else if(z.form==='flat'){const t0=cmp(H*.34,8,34),n=m?14:18,r=w<130?0:m?34:46;z.tracks.forEach((t,l)=>Object.assign(t,{x:X+n,y:top+H*(l*.5+.25)-t0/2,w:W-n-r,h:t0}))}
    else{const s=26,bw=min(56,(W-s)/2),L=X+(W-2*bw-s)/2;z.tracks.forEach((t,l)=>Object.assign(t,{x:L+l*(bw+s),y:top+18,w:bw,h:H-36}))}
   },
   still(p,z){
    const m=mat(p),c=p.c;
    for(const t of z.tracks){
     face(p,t.x,t.y,t.w,t.h);
     if(z.form==='dial'){
      const d=dial(t),big=t.w>120,size=cmp(t.w*.066,8.5,13);
      c.beginPath();for(let db=0;db>=-54;db-=db>-12?1:db>-24?2:6){const u=z.at(db),long=z.marks.includes(db)||db===-48;c.moveTo(...d.at(u,d.R));c.lineTo(...d.at(u,d.R+(long?6:3.5)))}
      c.strokeStyle=m.print;c.lineWidth=1;c.stroke();
      p.ring(d.cx,d.cy,d.R,m.print,1.1,1,-PI/2-swing,-PI/2+swing);
      p.ring(d.cx,d.cy,d.R+2.6,m.red,big?5:4,1,-PI/2+(z.hot*2-1)*swing,-PI/2+swing);
      for(const db of big?[-48,-24,-12,-6,-3,0]:[-48,-18,-6,0])p.text(num(-db,0),...d.at(z.at(db),d.R+(big?13:11.5)),size,db>-7?redInk:m.print,'center');
      p.text(t.name,t.x+8,d.base,size*1.25,m.print,'left')
     }else{
      const up=z.form==='tall';c.beginPath();
      for(let db=0;db>=-54;db-=db>-12?1:db>-24?2:6){const u=z.at(db),k=(z.marks.includes(db)?.42:.22)*(up?t.w:t.h);if(up){const y=t.y+t.h*(1-u);c.moveTo(t.x,y);c.lineTo(t.x+k,y);c.moveTo(t.x+t.w,y);c.lineTo(t.x+t.w-k,y)}else{const x=t.x+t.w*u;c.moveTo(x,t.y+t.h);c.lineTo(x,t.y+t.h-k)}}
      c.lineCap='butt';c.strokeStyle=m.print;c.lineWidth=.9;c.stroke();
      up?p.box(t.x+t.w/2-3,t.y,6,t.h*(1-z.hot),m.red):p.box(t.x+t.w*z.hot,t.y,t.w*(1-z.hot),max(2.5,t.h*.16),m.red);
      up?p.text(t.name,t.x+t.w/2,t.y-11,12,p.ink,'center'):p.text(t.name,t.x-(p.mini?6:9),t.y+t.h/2,p.mini?10:12,p.sub,'right')
     }
    }
    if(z.form==='tall'){const [a,b]=z.tracks;for(const db of z.marks)p.text(num(-db,0),(a.x+a.w+b.x)/2,a.y+a.h*(1-z.at(db)),10.5,db>-7?p.hot:p.sub,'center')}
   },
   live(p,z){
    const m=mat(p),c=p.c;
    for(const t of z.tracks){
     if(z.form==='dial'){
      const d=dial(t),from=u=>max(d.R*.2,(d.cy-d.foot)/cos((u*2-1)*swing)),big=t.w>120;
      if(t.peak>0&&t.peak!==t.body)p.line2(...d.at(t.peak,d.R*.7),...d.at(t.peak,d.R-1),m.red,1.3);
      if(t.hold>0){const u=min(1,t.hold),[k,r]=big&&t.h>=70?[4,9]:[3.2,7],e=k/d.R/swing/2;polygon(c,[d.at(u,d.R-1),d.at(u-e,d.R-r),d.at(u+e,d.R-r)],m.red)}
      c.lineCap='butt';p.line2(...d.at(t.body,from(t.body)),...d.at(t.body,d.R+4),m.print,big?2:1.6);
      if(d.cy-d.R*.2<d.foot){c.save();c.beginPath();c.rect(t.x,t.y,t.w,t.h);c.clip();p.disc(d.cx,d.cy,d.R*.2,tinge('#1a1b1b'));c.restore()}
      if(t.w>84)p.text(t.text,t.x+t.w-7,d.base,cmp(t.w*.082,10,16),m.print,'right','read')
     }else if(z.form==='tall'){
      const Y=u=>t.y+t.h*(1-min(1,u));
      if(t.peak>0&&t.peak!==t.body)p.box(t.x,Y(t.peak)-.8,t.w,1.6,m.red);
      if(t.hold>0)for(const e of [0,1]){const x=t.x+t.w*e,k=e?-7:7;polygon(c,[[x,Y(t.hold)-4],[x+k,Y(t.hold)],[x,Y(t.hold)+4]],m.red)}
      p.box(t.x-1,Y(t.body)-1.7,t.w+2,3.4,m.print);p.text(t.text,t.x+t.w/2,t.y+t.h+12,12,p.ink,'center','read')
     }else{
      const X=u=>t.x+t.w*min(1,u);
      if(t.peak>0&&t.peak!==t.body)p.box(X(t.peak)-.7,t.y,1.4,t.h,m.red);
      if(t.hold>0){const k=min(4,t.h*.35);polygon(c,[[X(t.hold)-k,t.y],[X(t.hold)+k,t.y],[X(t.hold),t.y+k*1.7]],m.red)}
      p.box(X(t.body)-1.2,t.y-1,2.4,t.h+2,m.print);if(z.w>=130)p.text(t.text,z.x+z.w-(p.mini?8:14),t.y+t.h/2,p.mini?10.5:13,p.ink,'right','read')
     }
    }
   }
  },
  // The tape counter, and the reel that feeds it. Its pack is as full as the moment is loud.
  loud:{
   still(p,z){wheels(p,z.big,'',3,1);const s=spool(p,z);if(s)p.c.drawImage(p.sprite('spool',2*s.r,2*s.r,(g,w)=>{g.beginPath();g.arc(w/2,w/2,w/2,0,TAU);g.fillStyle=mat(p).hole;g.fill()}),s.x-s.r,s.y-s.r,2*s.r,2*s.r)},
   live(p,z){
    wheels(p,z.big,z.value,3,1,true);const s=spool(p,z);if(!s)return;
    const k=.34+.52*z.now,c=p.c;
    c.save();c.beginPath();c.arc(s.x,s.y,s.r*k,0,TAU);c.fillStyle=p.sheet('small',s.x-s.r,s.y-s.r,2*s.r,2*s.r,(q,w)=>pack(p,q,w/2),'no-repeat');c.fill();c.restore();
    turned(p,p.sprite('wheelie',2*s.r,2*s.r,(q,w)=>{const m=mat(p);flange(p,q,w,bar3(q,0,0,w,w,[m.alu[0],m.alu[1],m.alu[2],m.alu[1]]));q.save();q.translate(w*.35,w*.35);hub(p,q,w*.3);q.restore()}),s.x,s.y,s.r,clock()*.7)
   }
  },
  towers:{
   still(p,z){
    // A long line at each number of the scale, 6 dB or a tenth of the range between two lines.
    raise(p,z);const m=mat(p),c=p.c,five=z.cols[0].hold==null?5:3,n=round(z.b.h*five/Math.abs(z.ys[1].y-z.ys[0].y));
    for(const q of z.cols){
     const w=slot(q);p.box(q.x-w*.09-1,z.b.y,w*.18+2,z.b.h,p.light?tinge('#4b4f4d'):m.well,3);
     c.beginPath();for(let i=0;i<=n;i++){const y=z.b.y+z.b.h*i/n,k=i%five?.62:.8;for(const e of [-1,1]){c.moveTo(q.x+e*w*.26,y);c.lineTo(q.x+e*w*(e>0&&beside(z,w)?.62:k),y)}}
     c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.55;c.stroke();c.globalAlpha=1;
     if(q.lo!=null&&q.hi!=null){const X=q.x-w*.86;p.box(X-2,q.hi,4,q.lo-q.hi,p.a);for(const y of [q.hi,q.lo])p.box(X-2,y-.75,w*.3,1.5,p.a)}
    }
   },
   live(p,z){
    raise(p,z);const c=p.c,m=mat(p),end=z.b.y+z.b.h;
    for(const q of z.cols){
     const w=slot(q),h=cmp(w*.62,10,24);
     if(q.v>.004)p.box(q.x-w*.09,q.y,w*.18,end-q.y,q.out?p.hot:p.ladder('desk',z.b));
     if(q.hold!=null&&q.hold<end-2)for(const e of [-1,1])polygon(c,[[q.x+e*w*.52,q.hold],[q.x+e*(w*.52+5),q.hold-3.2],[q.x+e*(w*.52+5),q.hold+3.2]],p.hot);
     if(q.v==null)continue;
     c.drawImage(cap(p,w,h,q.out),q.x-w/2,q.y-h/2,w,h);
     // The number stands beside the cap, or above it where the channels are narrow.
     const size=p.mini?10.5:13;
     if(beside(z,w))p.text(q.text,q.x+w/2+(q.hold==null?8:9),max(q.y,z.b.y+(p.mini?6:0)),size,q.out?p.hot:p.ink,'left','read');
     else{const up=min(q.y-h/2,(q.hold??q.y)-4)-8,y=up<z.b.y+2?q.y+h/2+9:up,W=max(p.wide(q.text,size,'read')+5,q.lo==null?w*1.62+2:w*1.12+4);p.box(q.x-W/2,y-6,W,12,p.bg,2);p.text(q.text,q.x,y,size,q.out?p.hot:p.ink,'center','read')}
     q.text=''
    }
   }
  },
  // A rack of panel meters seen from their edges, four for each decade. Their drums carry the target as a printed zone.
  tone:{
   still(p,z){
    const {b,off}=z,m=mat(p),c=p.c,q=rack(p,z),v=chart(p),cols=z.columns(q.n),y=q.y+1,h=q.h-2;
    for(const u of [1/3,2/3])p.line2(b.x+b.w*u,q.y,b.x+b.w*u,z.end+3,p.sub,1,.55);
    for(const s of cols){
     const x=s.x-q.w/2;p.box(x-3.5,q.y-1,q.w+7,q.h+2,m.edge,4);p.box(x-2.5,q.y,q.w+5,q.h,tinge('#0b0c0c'),3);p.box(x,y,q.w,h,m.face,1.5);
     if(off){p.box(x,s.hi,q.w,s.lo-s.hi,v.zone);p.box(x,s.hi-.7,q.w,1.4,m.tape);p.box(x,s.lo-.7,q.w,1.4,m.tape)}
    }
    c.beginPath();
    for(const s of cols)for(let i=off?-10:-40,d=off?b.h>130?1:2:b.h>130?5:10;i<=(off?10:40);i+=d){const y=z.Y(i);if(y<q.y+3)continue;const k=q.w*(i%(off?6:30)?.16:.4);c.moveTo(s.x-q.w/2,y);c.lineTo(s.x-q.w/2+k,y)}
    c.lineCap='butt';c.lineWidth=.9;c.strokeStyle=m.print;c.stroke();c.lineCap='round';
    // The drum turns away from the eye at both ends.
    const round=p.sprite('drum',q.w,h,(g,w)=>fill(g,0,0,w,h,bar3(g,0,0,0,h,[rgba(tinge('#000000'),.42),rgba(tinge('#000000'),.1),rgba(tinge('#000000'),0),rgba(tinge('#000000'),0),rgba(tinge('#000000'),0),rgba(tinge('#000000'),.1),rgba(tinge('#000000'),.42)])));
    for(const s of cols)c.drawImage(round,s.x-q.w/2,y,q.w,h)
   },
   live(p,z){
    const q=rack(p,z),c=p.c,cols=z.columns(q.n),t=p.mini?1.3:1.7;for(const s of cols)s.y=cmp(s.y,q.y+1+t,z.end-1-t);
    if(!z.off){c.beginPath();for(const s of cols)c.rect(s.x-q.w/2,s.y,q.w,z.end-1-s.y);c.globalCompositeOperation='multiply';c.fillStyle=tinge('#dba66d');c.fill();c.globalCompositeOperation='source-over'}
    // Orange shows how far a hand stands outside the target.
    c.beginPath();for(const s of cols)if(s.out){const y=s.out>0?s.hi:s.lo;c.rect(s.x-q.w/2,min(y,s.y),q.w,Math.abs(s.y-y))}c.fillStyle=tinge('#ff8a4a');c.fill();
    // The exact line, traced in ink on the drums. The hands show its mean over each of them.
    c.save();c.beginPath();for(const s of cols)c.rect(s.x-q.w/2,q.y+1,q.w,q.h-2);c.clip();p.stroke(z.pts,tinge('#2b1a10'),p.mini?1:1.4);c.restore();
    c.beginPath();for(const s of cols){const X=s.x+q.w/2+3.5,k=min(9,q.w*.32);c.rect(s.x-q.w/2,s.y-t,q.w+2,2*t);c.moveTo(X,s.y-k*.6);c.lineTo(X,s.y+k*.6);c.lineTo(X-k,s.y);c.closePath()}c.fillStyle=tinge('#d42a14');c.fill()
   }
  },
  // A strip-chart recorder: the paper runs to the left under three pens.
  history:{
   still(p,z){
    const {b,ys}=z,v=chart(p),flat=b.h<56;p.box(b.x-1,b.y-1,b.w+2,b.h+2,tinge('#000000'),1.5,p.light?.35:.8);p.box(b.x,b.y,b.w,b.h,v.paper,1);
    for(let i=0;i<=12;i++)if(!flat||i%4===0)p.line2(b.x,z.Y(-3*i),b.x+b.w,z.Y(-3*i),v.grid,i%4?.6:1.1);
    if(z.goal!=null){p.c.setLineDash([7,3]);p.line2(b.x,z.goal,b.x+b.w,z.goal,v.inks[2],1);p.c.setLineDash([])}
   },
   live(p,z){
    const {b}=z,c=p.c,now=frames[tick].t,v=chart(p),flat=b.h<56,X=s=>b.x+b.w-(now-s)*b.w/12;
    c.save();clipBox(c,b);
    c.beginPath();for(let s=ceil(now-12);s<=now;s++){c.moveTo(X(s),b.y);c.lineTo(X(s),z.end)}c.strokeStyle=v.grid;c.lineWidth=.8;c.stroke();
    if(!flat){const r=min(2.2,b.h*.016+.6);c.beginPath();for(let s=ceil(now*2-25);s<=now*2+1;s++)for(const y of [b.y+r+2,z.end-r-2]){const x=X(s/2);c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}c.fillStyle=v.hole;c.fill()}
    z.lines.forEach((runs,k)=>{for(const run of runs)p.stroke(run,v.inks[k],(p.mini||flat?.8:1)*[3.4,1.6,2][k])});
    c.restore();
    const arm=z.x+z.w-b.x-b.w-1;
    z.lines.forEach((runs,k)=>{const e=runs.at(-1)?.at(-1);if(!e||e[0]<b.x+b.w-6)return;const [,y]=e,x=b.x+b.w,n=min(6,arm*.6);polygon(c,[[x-1,y],[x+n,y-3.4],[x+arm,y-3.4],[x+arm,y+3.4],[x+n,y+3.4]],z.inks[k])})
   }
  },
  // The wave bends a ribbon of tape. The bright line on it is the signal.
  scope:{
   still(p,z){for(const y of z.lanes){p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.45);for(let i=0;i<=10;i++)p.line2(z.b.x+z.b.w*i/10,y-(i%5?2.5:5),z.b.x+z.b.w*i/10,y+(i%5?2.5:5),p.sub,.8,.6)}},
   live(p,z){const m=mat(p),w=p.mini?7:10;for(const pts of z.lines){p.stroke(pts,m.tape,w);p.stroke(pts,p.light?tinge('#ffe9c4'):p.a,1.6)}}
  },
  // One long meter for both channels: they share the print, L has the upper hand and R the lower.
  vu:{
   layout(p,z){
    const {x,y,w,h}=z,m=p.mini,read=w<170?0:m?38:48,top=y+(m?28:36),H=min(y+h-(m?10:14)-top,w*.34),Y=top+(y+h-(m?10:14)-top-H)/2;
    z.own=true;z.pane={x:x+(m?11:16),y:Y,w:w-(m?22:32)-read,h:H};
    z.tracks.forEach((t,l)=>Object.assign(t,{x:z.pane.x+17,w:z.pane.w-29,y:Y+(l?H*.62:0),h:H*.38}))
   },
   still(p,z){
    const c=p.c,[g,k,red,num6=red]=ground(p),{x,y,w,h}=z.pane,[a]=z.tracks,mid=y+h/2;
    p.box(x-2,y-2,w+4,h+4,mat(p).edge,4);p.box(x-1,y-1,w+2,h+2,tinge('#000000'),3.5);p.box(x,y,w,h,g,2.5);
    c.beginPath();for(let v=-20;v<=6;v+=v< -10?2:1){const X=a.x+a.w*z.at(v),q=h*(z.marks.includes(v)?.13:.075);c.moveTo(X,y+h*.34-q);c.lineTo(X,y+h*.34);c.moveTo(X,y+h*.66);c.lineTo(X,y+h*.66+q)}
    c.lineCap='butt';c.strokeStyle=k;c.lineWidth=1;c.stroke();
    for(const Y of [y+h*.34,y+h*.66]){p.line2(a.x,Y,a.x+a.w,Y,k,1);p.box(a.x+a.w*z.zero,Y-1.5,a.w*(1-z.zero),3,red)}
    for(const v of w<150?[-20,-5,0,6]:z.marks)p.text(num(v,0),a.x+a.w*z.at(v),mid,cmp(h*.15,8.5,14),v<0?k:num6,'center');
    for(const t of z.tracks)p.text(t.name,x+5,t.l?y+h-cmp(h*.12,6,12):y+cmp(h*.12,6,12),cmp(h*.13,8,13),k)
   },
   live(p,z){
    const {y,h}=z.pane;
    for(const t of z.tracks){
     const x=t.x+t.w*t.u,Y=t.l?y+h*.62:y+1,H=h*.38-1;p.box(x-1.25,Y,2.5,H,p.light?tinge('#ff7a3d'):tinge('#c5301a'));
     if(z.w>=170)p.text(t.v< -160?'−∞':(t.v>0?'+':'')+num(t.v),z.x+z.w-(p.mini?8:14),t.y+t.h/2,p.mini?11:14,t.v>0?p.hot:p.ink,'right','read')
    }
   }
  },
  corr:{
   still(p,z){wheels(p,tray(p,z),'',2,2);itself.slider.still(p,line(z))},
   live(p,z){
    const big=tray(p,z);wheels(p,big,z.text,2,2,true);itself.slider.live(p,line(z),z.v);
    // Two threads of tape, as far out of step as two tones with this correlation would be.
    const x0=big.x+6+min(big.h-6,(big.w-6)/2.92)*2.92+18,w=big.x+big.w-6-x0,m=mat(p);
    if(w<40||!Number.isFinite(z.v))return;
    const a=Math.acos(cmp(z.v,-1,1))/2,y=big.y+big.h/2+1,wave=e=>Array.from({length:41},(_,i)=>[x0+w*i/40,y-big.h*.32*sin(i/40*TAU*1.5+e*a)]);
    p.stroke(wave(1),m.sheen,cmp(big.h*.09,4,8));p.stroke(wave(-1),p.b,cmp(big.h*.035,1.6,3))
   }
  },
  // One dual knob, as on a mixing desk: the inner knob is PSR, the skirt around it PLR. They share a scale of 24 dB.
  dynamics:{
   still(p,z){
    const m=mat(p),c=p.c,k=knob(z);
    c.beginPath();for(let i=0;i<=24;i++){const [x,y]=k.at(i/24,1.09),[X,Y]=k.at(i/24,i%6?1.17:1.25);c.moveTo(x,y);c.lineTo(X,Y)}c.strokeStyle=p.sub;c.lineWidth=k.r>40?1.3:1;c.stroke();
    if(k.r>26)for(const v of k.r>44?[0,6,12,18,24]:[0,24])p.text(v+'',...k.at(v/24,1.25+9/k.r),k.r>44?11:9.5,p.sub,'center');
    z.rows.forEach((r,i)=>p.box(r.x,r.y+r.h*.3+(p.mini?8:10),p.mini?14:20,2.5,i?p.b:p.hot))
   },
   live(p,z){
    const k=knob(z),[a,b]=z.rows,turn=v=>v==null?0:(v*2-1)*PI*.75;
    turned(p,p.sprite('skirt'+(b.v!=null),2*k.r,2*k.r,(g,w)=>skirt(p,g,w,b.v!=null)),k.x,k.y,k.r,turn(b.v));
    turned(p,p.sprite('knob'+(a.v!=null),1.2*k.r,1.2*k.r,(g,w)=>knurl(p,g,w,a.v!=null)),k.x,k.y,k.r*.6,turn(a.v))
   }
  },
  // A graphic equalizer: in every slot a small cap has been pulled from 0 dB to the curve, which runs through them all.
  eq(p,z){
   const {b,x,y,path,swing,pts,zero}=z,c=p.c,m=mat(p),n=slots||lanes(p,b),w=b.w/n,cw=min(w*.74,16),ch=cw*.55;
   if(swing){c.globalAlpha=.18;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.hot);c.globalAlpha=1}
   const row=Array.from({length:n},(_,i)=>[w*(i+.5),pts[round((i+.5)/n*(pts.length-1))][1]]);
   c.beginPath();for(const [X,Y] of row)c.rect(X-w*.17,zero,w*.34,Y-zero);c.fillStyle=p.hot;c.globalAlpha=.34;c.fill();c.globalAlpha=1;
   p.line2(0,zero,b.w,zero,p.hot,1,.7);
   c.strokeStyle=p.bg;c.lineWidth=6;c.globalAlpha=.75;c.stroke(path);c.globalAlpha=1;
   c.beginPath();for(const [X,Y] of row)c.roundRect(X-cw/2,Y-ch/2,cw,ch,1.5);c.strokeStyle=p.bg;c.lineWidth=3;c.stroke();c.fillStyle=p.hot;c.fill();
   c.strokeStyle=p.hot;c.lineWidth=2.4;c.stroke(path);
   // The groove that the curve leaves in each cap.
   c.beginPath();row.forEach(([X,Y])=>{let on=false;for(const q of pts)if(Math.abs(q[0]-X)<=cw/2-1.2&&Math.abs(q[1]-Y)<=ch/2-1){on?c.lineTo(...q):c.moveTo(...q);on=true}else on=false});c.strokeStyle=p.bg;c.lineWidth=1.5;c.stroke();
   p.line2(x,20,x,b.h,p.hot,1,.8);
   c.save();c.translate(x-14,y-14);c.drawImage(p.sprite('knobeq',28,28,(g,w)=>knurl(p,g,w)),0,0,28,28);c.restore();
   const L=p.wide(z.info,12)+16,X=cmp(x-L/2,0,b.w-L);p.box(X,0,L,18,tinge('#000000'),3);p.box(X+1,1,L-2,16,m.face,2);p.text(z.info,X+L/2,9.5,12,m.print,'center')
  }
 };
 function ground(p){return p.light?[tinge('#1c1e1e'),tinge('#f8efd6'),tinge('#ff6a35')]:[tinge('#d3d5d0'),tinge('#1b1d1c'),tinge('#c5301a'),redInk]}
 // In a tall small cell the reel would pass the title or the sides, so it is drawn smaller about its middle.
 function room(p,g){const R=g.r*1.06;return p.mini&&!g.plane&&!g.half&&!state.depth?min(1,(g.w/2-14)/R,g.free/2/R):1}
 // The half of the hub that stands above the edge of the deck.
 function risen(p,g,a){
  const c=p.c,{cx,cy}=g,r=g.r*.25;c.save();c.beginPath();c.rect(cx-r,cy-r,2*r,r);c.clip();turned(p,p.sprite('hub8',2*r,2*r,(q,w)=>hub(p,q,w,8)),cx,cy,r,a);c.restore()
 }
 function snug(o){
  for(const k of ['still','live','rays','dots','wire','idle']){
   const draw=o[k];o[k]=(p,g,...more)=>{
    const u=room(p,g),c=p.c;if(u===1)return draw(p,g,...more);
    c.save();c.translate(g.cx*(1-u),g.cy*(1-u));c.scale(u,u);draw(p,g,...more);c.restore()
   }
  }
  return o
 }
 // The number stands beside the cap where the channels are wide.
 function beside(z,w){return z.b.w/z.cols.length/2>w*.5+33}
 // The scale ends above the foot of its cell, so that a cap at rest does not cover the name below it.
 function raise(p,z){
  if(z.raised)return;z.raised=true;
  const b=z.b,h=b.h-max(0,cmp(slot(z.cols[0])*.62,10,24)/2-(z.w<200||z.h<145?4:5)),up=y=>y==null?y:b.y+(y-b.y)*h/b.h;
  for(const q of z.cols)for(const k of ['y','hold','lo','hi'])q[k]=up(q[k]);
  for(const q of z.ys)q.y=up(q.y);
  z.b={...b,h}
 }
 // The tapes begin below the plate of the gear button, which would cut into the corner of the upper one.
 function lower(p,z){
  if(z.lowered||z.bare||!p.mini)return;z.lowered=true;
  const top=z.lanes[0]-z.amp*1.04,end=z.lanes[1]+z.amp*1.04,k=min(1,(end-z.y-(bar?26:4+cmp(innerWidth*.021,22,26)))/(end-top));
  z.lanes=z.lanes.map(y=>end-(end-y)*k);z.amp*=k
 }
 function slot(q){return min(q.w*.62,44)}
 function line(z){const y=z.b.y+z.b.h*.5;return {x0:z.at(-1),y0:y,x1:z.at(1),y1:y,kind:'corr'}}
 function tray(p,{big}){return p.mini?big:{...big,x:big.x+3,w:big.w-6}}
 function spool(p,{big}){const end=big.x+6+min(big.h-6,(big.w-6)/2.92)*2.92+12,r=min(big.h*.5,(big.x+big.w-end)/2);return r>16?{x:big.x+big.w-r,y:big.y+big.h/2+1,r}:null}
 // The dual knob fills the height between the title and the foot of its cell.
 function knob(z){const [a,b]=z.rows,top=a.y,H=b.y+b.h-top,r=min(H/2.42-(H>70?5:2),(a.w-(pen.mini?96:130))/2/1.3),x=a.x+a.w*.5,y=top+H*.54;return {x,y,r:max(8,r),at:(u,d)=>{const e=(u*2-1)*PI*.75;return [x+max(8,r)*d*sin(e),y-max(8,r)*d*cos(e)]}}}
 function skirt(p,g,w,mark){
  const r=w/2,m=mat(p),n=44;g.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n,d=r*(i%2?.93:.995);g.lineTo(r+d*sin(a),r-d*cos(a))}g.closePath();g.fillStyle=p.light?tinge('#2b2e2d'):tinge('#3b3f3d');g.fill();
  g.beginPath();g.arc(r,r,r*.84,0,TAU);g.fillStyle=bar3(g,0,0,w,w,p.light?[tinge('#5d6260'),tinge('#2f3332'),tinge('#1d2020')]:[tinge('#7d827f'),tinge('#4a4e4c'),tinge('#2c2f2e')]);g.fill();
  if(mark)g.fillStyle=p.light?tinge('#9cc3d2'):p.b,g.fillRect(r-max(1.4,r*.045),r*.02,max(2.8,r*.09),r*.34)
 }
 // Twelve meters, or nine in a narrow cell: either way the decades fall between two of them. They start below the buttons.
 function rack(p,{b,y}){const n=b.w<215?9:12,top=max(b.y,y+(p.mini?32:36));return {n,w:cmp(b.w/n*.64,9,46),y:top,h:b.y+b.h-top}}
 function chart(p){return p.light?{paper:tinge('#fdf6e3'),grid:tinge('#e6c49c'),hole:tinge('#a9aca8'),zone:tinge('#e2bf93'),inks:[tinge('#7a4320'),tinge('#3f5963'),tinge('#d8480c')]}:{paper:tinge('#d6c59c'),grid:tinge('#b99a6b'),hole:tinge('#141515'),zone:tinge('#cfa677'),inks:[tinge('#7a3d1d'),tinge('#17140f'),tinge('#c5380a')]}}
 // Four tracks from the foot up, with bare tape between them. Track k holds the k-th quarter of the range.
 function tracks({b}){const gap=cmp(b.h*.035,2,7),h=(b.h-3*gap)/4;return [0,1,2,3].map(k=>({k,x:b.x,y:b.y+k*(h+gap),w:b.w,h}))}
 function knurl(p,g,w,mark){
  const r=w/2,m=mat(p),n=26;g.beginPath();for(let i=0;i<n*2;i++){const a=i*PI/n,d=r*(i%2?.9:.99);g.lineTo(r+d*sin(a),r-d*cos(a))}g.closePath();g.fillStyle=p.light?tinge('#17191a'):tinge('#434745');g.fill();
  g.beginPath();g.arc(r,r,r*.7,0,TAU);g.fillStyle=bar3(g,0,0,w,w,[m.alu[0],m.alu[1],m.alu[2],m.alu[0]]);g.fill();
  if(mark)g.fillStyle=p.hot,g.fillRect(r-max(1.3,r*.08),r*.02,max(2.6,r*.16),r*.62)
 }
},'#b9742e');

'use strict';
// Vintage Deck. A cassette deck: everything is a lamp that is lit or not, printed next to the three stripes of the label.
design(13,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,floor,ceil,hypot,sqrt}=Math,futura='Futura,"Avenir Next",sans-serif';
 const stripes=p=>p.light?[tinge('#e4502b'),tinge('#f2982d'),tinge('#f5c644')]:[tinge('#ff6139'),tinge('#ffa63f'),tinge('#ffd65c')];
 const dim=p=>p.light?.085:.062,off=(p,k=1)=>rgba(p.ink,dim(p)*k);
 // Lamps do not blend: teal, yellow, amber, red. Printed on cream they are blocks of plain colour.
 const print=[tinge('#62aa9d'),tinge('#168478'),tinge('#e3a51f'),tinge('#df6a1d'),tinge('#c4281f')],lamps=p=>p.light?print:p.tones,zone=u=>u<.3?0:u<.52?1:u<.68?2:u<.82?3:4,lamp=(p,u)=>lamps(p)[zone(u)];
 const blocks=(c,list,r)=>{c.beginPath();for(const [x,y,w,h] of list)r?c.roundRect(x,y,w,h,max(0,min(r,w/2,h/2))):c.rect(x,y,w,h)};
 // Fills lamp by lamp: as one path two thousand rounded lamps take forty times as long.
 const light=(c,list,r,ink)=>{c.fillStyle=ink;for(const v of list){blocks(c,[v],r);c.fill()}};
 // The columns of the display: n across, rows of `step` dB counted down from 0 dBFS.
 const matrix=(p,z)=>{
  const {b}=z,db=(z.Y(-10)-z.Y(0))/10,step=[1,1.5,2,3,4,6,9,12].find(v=>v*db>=(p.mini?4.4:5.2))||12,n=cmp(round(b.w/(p.mini?10:13)),8,80);
  return {n,w:b.w/n,pitch:step*db,rows:ceil(b.h/(step*db)-.01)}
 };
 // The lattice under the last spectrum, for the filter that lies over it.
 let under=null;
 const cellsOf=(b,q)=>{const l=[];for(let j=0;j<q.rows;j++)for(let i=0;i<q.n;i++)l.push([q.w*(i+.11),q.pitch*j+.8,q.w*.78,min(q.pitch-1.6,b.h-q.pitch*j-.8)]);return l.filter(v=>v[3]>1)};
 // The arcs of the imager: 31 directions, `rings` lamps from the hub to the rim.
 const inner=.17,ways=31,rings=r=>r>110?15:r>60?11:7;
 const arcs=(c,x,y,r,k,i,gap)=>{
  const n=rings(r),d=r*(1-inner)/n,a=r*inner+d*k+gap*.5,b=a+d-gap,s=PI/ways,t=PI+s*i,e=min(gap*.5,a*s*.3);
  c.moveTo(x+a*cos(t+e/a),y+a*sin(t+e/a));c.arc(x,y,b,t+e/b,t+s-e/b);c.arc(x,y,a,t+s-e/a,t+e/a,true);c.closePath()
 };
 const wedge=(c,g,i,u0,u1)=>{const s=PI/ways,t=PI+s*i,a=g.r*(inner+(1-inner)*u0),b=g.r*(inner+(1-inner)*u1);c.moveTo(g.cx+a*cos(t),g.cy+a*sin(t));c.arc(g.cx,g.cy,b,t,t+s);c.arc(g.cx,g.cy,a,t+s,t,true);c.closePath()};
 // The diamond is a square of lamps on its corner.
 const field=g=>({n:g.r>110?31:g.r>60?21:13,side:g.r*Math.SQRT2});
 let tally=new Float32Array(1);
 // Seven segments.
 const digits={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abfgcd','−':'g','-':'g',' ':''};
 const figure=(p,w,h,v,col)=>{
  const c=p.c,t=h*.135,W=w-h*.17,H=h-1,lean=h*.1,X=(x,y)=>x+lean*(1-y/H)+1,q=t/2,mid=H/2,g=h*.016;
  const bar=(x,y,x2)=>[[x+g,y],[x+q+g,y-q],[x2-q-g,y-q],[x2-g,y],[x2-q-g,y+q],[x+q+g,y+q]],post=(x,y,y2)=>[[x,y+g],[x+q,y+q+g],[x+q,y2-q-g],[x,y2-g],[x-q,y2-q-g],[x-q,y+q+g]];
  const L=q,R=W-q,T=q+.5,B=H-q,all={a:bar(L,T,R),g:bar(L,mid,R),d:bar(L,B,R),f:post(L,T,mid),b:post(R,T,mid),e:post(L,mid,B),c:post(R,mid,B)};
  c.beginPath();
  if(v==='+'){c.rect(X(W*.14,mid),mid-q,W*.72,t);c.rect(X(W/2,mid)-q,mid-W*.36,t,W*.72)}
  else for(const s of digits[v]??'')all[s].forEach(([x,y],i)=>i?c.lineTo(X(x,y),y):c.moveTo(X(x,y),y));
  c.fillStyle=col;c.fill('nonzero')
 };
 // `left` digits before the point and `right` after it. Returns where the number ends.
 function number(p,b,text,left,right,col){
  // Without a reading every digit shows a dash: these lamps cannot write infinity.
  if(text&&!/\d/.test(text))text='−'.repeat(left)+'.'+'−'.repeat(right);
  const n=left+right,k=.66,dot=.2,h=min(b.h-2,(b.w-2)/(n*k+dot)),w=h*k,x=b.x,y=b.y+(b.h-h)/2,[a,d='']=text.split('.'),on=[...a.padStart(left,' '),...d.padEnd(right,' ')].slice(0,n);
  const at=i=>x+i*w+(i>=left?h*dot:0),c=p.c,put=(v,i,tag,ink)=>c.drawImage(p.sprite('seven'+v+tag,w,h,()=>figure(p,w,h,v,ink)),at(i),y,w,h),point=ink=>p.box(x+left*w+h*.015,y+h*.865,h*.13,h*.13,ink,h*.02);
  if(!col){for(let i=0;i<n;i++)put('8',i,'off',off(p));point(off(p))}
  else{on.forEach((v,i)=>{if(v!==' ')put(v,i,col,col)});if(d)point(col)}
  return {x,y,h,right:x+n*w+h*dot}
 }
 const ladder=(p,w,h,up,n,ink)=>{for(let i=0;i<n;i++){const L=up?h:w,s=L/n,u=(i+.5)/n;up?p.box(0,h-s*(i+1)+s*.1,w,s*.8,ink||heat(p,u),1.5):p.box(s*i+s*.1,0,s*.8,h,ink||heat(p,u),1.5)}};
 // The end of a ladder: amber from −12 dBFS, red from −3.
 const heat=(p,u)=>lamps(p)[u<.633?1:u<.855?3:4],steps=z=>{const t=z.tracks[0];return cmp(round((z.up?t.h:t.w)/(p.mini?9:11)),8,54)},p=pen;
 const strip3=(c,x,y,w,h,cols)=>cols.forEach((v,i)=>fill(c,x,y+h*i/3,w,h/3+.2,v));
 // Bars that grow towards the loud end.
 const swell=(p,w,h,z,ink)=>{const n=floor(w/3.6);for(let i=0;i<n;i++){const u=(i+.5)/n,k=h*(.22+.78*u);p.box(w*i/n,h-k,w/n*.62,k,ink||lamps(p)[u>z.zero?4:u>z.zero-.17?3:1])}};
 return {
  type:{title:[futura,700,.92,.9],note:[futura,500,.96,.2],figure:[futura,700,1,0],read:[futura,500,1,.1]},
  // The stripes of the label hang over every title.
  paper(p,s){strip3(p.c,s.x+(p.mini?10:16),s.y,p.mini?26:40,p.mini?4:6,stripes(p))},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,z){
    const {b,end,xs}=z,q=matrix(p,z);
    p.c.save();p.c.translate(b.x,b.y);light(p.c,cellsOf(b,q),1.4,off(p));p.c.restore();
    for(const x of xs)p.box(x.x-1.5,end+2,3,3,p.sub)
   },
   live(p,z){
    const {b,end,pts}=z,c=p.c,q=under=matrix(p,z);
    if(pts){
     const top=y=>b.y+q.pitch*floor((y-b.y)/q.pitch+.001),cut=p.columns(pts,b,q.n);
     c.beginPath();cut.forEach((v,i)=>{if(end-v.y>1)c.rect(b.x+q.w*i,top(v.y),q.w,end-top(v.y))});
     // The lamp that stays up in every column is the held peak.
     if(z.hold)p.columns(z.hold[0],b,q.n).forEach((v,i)=>{if(end-v.y>1&&top(v.y)<top(cut[i].y))c.rect(b.x+q.w*i,top(v.y),q.w,q.pitch)});p.cut=cut;p.row=y=>b.y+q.pitch*floor((y-b.y)/q.pitch+.01);
     c.fillStyle=p.sheet('lamps',b.x,b.y,b.w,b.h,g=>cellsOf(b,q).forEach(([x,y,w,h])=>p.box(x,y,w,h,lamp(p,z.lit?1:1-(y+h/2)/b.h),1.4)),'no-repeat');c.fill();
     p.stroke(pts,p.bg,p.mini?2.6:3.4,.6);p.stroke(pts,z.paint&&state.colorScale===2?z.paint:p.ink,p.mini?1.1:1.35)
    }
    if(z.other){p.stroke(z.other,p.bg,3.6,.7);p.stroke(z.other,p.b,1.5)}
   },
   sign(p,{at:[x,y],alone}){const d=(p.mini?3.5:4.5)+(alone?1.5:0);p.box(x-d,y-d,2*d,2*d,p.bg,1.5);p.box(x-d+1,y-d+1,2*d-2,2*d-2,p.ink,1)}
  },
  space:{ring:false,rim:.045,mark:.78,
   still(p,g){
    const {cx,cy,r,plane,view}=g,c=p.c;
    // A tiny cell has no room for this word below the buttons.
    if(!plane&&!g.bare&&cy-r*1.045-8<g.y+(p.mini?30:36))g.marks=g.marks.filter(([,i])=>i!==90);
    if(plane){
     const {n,side}=field(g),s=side/n;c.save();c.translate(cx,cy);c.rotate(PI/4);
     c.beginPath();c.roundRect(-side/2-2.4,-side/2-2.4,side+4.8,side+4.8,2.4);c.strokeStyle=p.sub;c.lineWidth=1.2;c.stroke();
     const l=[],axis=[];for(let i=0;i<n;i++)for(let j=0;j<n;j++)(i===j||i===n-1-j||i===n>>1||j===n>>1?axis:l).push([-side/2+s*(i+.12),-side/2+s*(j+.12),s*.76,s*.76]);
     light(c,l,1,off(p));light(c,axis,1,off(p,2.3));c.restore();return
    }
    p.ring(cx,cy,r*1.025,p.sub,1.4,.9,PI,2*PI);
    c.beginPath();for(let i=0;i<=12;i++){const a=PI+PI*i/12,k=i%3?1.04:1.06;c.moveTo(cx+r*1.025*cos(a),cy+r*1.025*sin(a));c.lineTo(cx+r*k*cos(a),cy+r*k*sin(a))}c.strokeStyle=p.sub;c.lineWidth=1.4;c.stroke();
    if(view===1){
     const s=dotSize(g),k=ceil(r*1.02/s),l=[];for(let i=-k;i<=k;i++)for(let j=-k;j<=0;j++)if(hypot(i,j)*s<r)l.push([cx+s*(i-.38),cy+s*(j-.38),s*.76,s*.76]);
     light(c,l,1,off(p));return
    }
    c.fillStyle=off(p);for(let k=0;k<rings(r);k++){c.beginPath();for(let i=0;i<ways;i++)arcs(c,cx,cy,r,k,i,r>110?2.2:1.5);c.fill()}
    // The hub is a label with its three stripes.
    c.save();c.beginPath();c.arc(cx,cy,max(0,r*inner-2),PI,2*PI);c.clip();fill(c,cx-r*inner,cy-r*inner,2*r*inner,r*inner,p.sub);c.restore()
   },
   live(p,g,body,edge){
    const {cx,cy,r}=g,c=p.c,n=rings(r),at=u=>min(n,ceil(u*n-.01)),sec=p.sectors(body,ways);
    c.beginPath();
    sec.forEach((s,i)=>{if(s.u>.004)wedge(c,g,i,0,at(s.u)/n)});
    if(edge)p.sectors(edge,ways).forEach((s,i)=>{const k=at(s.u);if(k>at(sec[i].u||0))wedge(c,g,i,(k-1)/n,k/n)});
    c.fillStyle=p.sheet('arcs',cx-r,cy-r,2*r,r,q=>{for(let k=0;k<n;k++){q.beginPath();for(let i=0;i<ways;i++)arcs(q,r,r,r,k,i,r>110?2.2:1.5);q.fillStyle=lamp(p,(k+.5)/n);q.fill()}},'no-repeat');c.fill();
    const path=p.outline(g,body,inner);c.strokeStyle=p.bg;c.lineWidth=3;c.globalAlpha=.6;c.stroke(path);c.globalAlpha=1;c.strokeStyle=p.ink;c.lineWidth=1.2;c.stroke(path)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3;c.lineCap='butt';c.lineWidth=g.r>90?2.4:1.8;
    if(past){c.globalAlpha=.45;c.strokeStyle=p.sub;p.spokes(g,past,edge,k,inner);c.stroke();c.globalAlpha=1}
    c.strokeStyle=p.sheet('beam',g.cx-g.r,g.cy-g.r,2*g.r,2*g.r,(q,w)=>{for(let i=40;i>0;i--){q.beginPath();q.arc(w/2,w/2,w/2*i/40,0,7);q.fillStyle=lamp(p,(i/40-inner)/(1-inner));q.fill()}},'no-repeat');p.spokes(g,body,null,k,inner);c.stroke();
    c.strokeStyle=p.ink;p.spokes(g,edge,body,k,inner);c.stroke()
   },
   // A lamp for each square that holds sound. The more it holds, the hotter it burns.
   dots(p,g,spots,layers){
    const c=p.c,lit=[[],[],[],[]],put=(u,v)=>lit[u<.16?0:u<.42?1:u<.75?2:3].push(v);
    if(g.plane){
     const {n,side}=field(g),s=side/n,k=n/(2*g.r);
     if(tally.length<n*n)tally=new Float32Array(n*n);else tally.fill(0);
     for(const q of layers){
      const one=q.age*6800/(n*n)/max(60,(q.to-q.from)/2)*6;
      for(let j=q.from;j<q.to;j+=2){const x=spots[j]-g.cx,y=spots[j+1]-g.cy,i=cmp(floor((x+y+g.r)*k),0,n-1),m=cmp(floor((y-x+g.r)*k),0,n-1);tally[m*n+i]+=one}
     }
     for(let m=0;m<n;m++)for(let i=0;i<n;i++){const u=tally[m*n+i];if(u)put(u,[-side/2+s*(i+.12),-side/2+s*(m+.12),s*.76,s*.76])}
     c.save();c.translate(g.cx,g.cy);c.rotate(PI/4)
    }else{
     const s=dotSize(g);c.save();p.crowd(g,spots,layers,s,(x,y,u)=>{while(Math.abs(x-g.cx)>g.r-s/2)x-=Math.sign(x-g.cx)*s;while(y<g.cy&&hypot(x-g.cx,y-g.cy)>=g.r)y+=s;if(y<g.cy+s*.6)put(u*.8,[x-s*.38,y-s*.38,s*.76,s*.76])})
    }
    lit.forEach((l,i)=>{if(!l.length)return;blocks(c,l,0);c.fillStyle=lamps(p)[i+1];c.fill()});c.restore()
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.7;c.lineWidth=now?1.3:.9;c.strokeStyle=now?p.a:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  // A row of lamps from the middle and a square key that slides along it.
  slider:{
   still(p,q){const l=keys(p,q);blocks(p.c,l,1);p.c.fillStyle=off(p,1.6);p.c.fill()},
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const u=fit((v+1)/2),up=q.x0===q.x1,x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,l=keys(p,q),n=l.length,a=min(.5,u)*n,b=max(.5,u)*n,t=p.mini?9:12;
    // A lamp whose middle lies under the key stays dark: nothing but a sliver of it would show.
    blocks(p.c,l.filter(([X,Y,w,h],i)=>i+.5>=a-.5&&i+.5<=b+.5&&Math.abs(up?Y+h/2-y:X+w/2-x)>=4),1);p.c.fillStyle=q.kind==='corr'&&v<0?p.hot:p.b;p.c.fill();
    const [w,h]=up?[t,5]:[5,t];p.box(x-w/2-1.5,y-h/2-1.5,w+3,h+3,p.bg,2);p.box(x-w/2,y-h/2,w,h,p.ink,1.2)
   }
  },
  // Dot matrix: one column of lamps for each step, up for the positive half and down for the negative.
  // Only the last lamps burn at full power, so that the outline of the sound stands out from its body.
  flow:{
   still(){},
   live(p,z){
    const s=p.mini?3:3.5,n=max(3,floor(z.amp/s)),d=z.amp/n,rim=n<9?1:2;
    // A column of lamps, dark, dimmed or lit, that the steps are cut from.
    const column=(w,power)=>p.sprite('column'+[power,n],w,2*z.amp,(g,W)=>{const edge=min(1,W*.24);for(const side of [-1,1])for(let j=0;j<n;j++){const v=lamps(p)[j<n*.44?1:j<n*.64?2:j<n*.82?3:4];p.box(edge/2,z.amp+side*d*(j+.5)-d*.38,W-edge,d*.76,power?power>1?v:mixRGB(lamps(p)[1],p.bg,p.light?.56:.6):off(p),1)}});
    z.steps(s,'dots',({x,w,y,amp,lo,hi})=>{
     const c=p.c,lit=column(w,2),body=column(w,1),rows=v=>v<.005?0:min(n,ceil(v*n-.35)||1),a=rows(hi),b=rows(-lo),k=lit.height/2/n;
     // Rows i to e, counted from the top of the lane.
     const part=(img,i,e)=>{if(e>i)c.drawImage(img,0,i*k,img.width,(e-i)*k,x,y-amp+i*d,w,(e-i)*d)};
     c.drawImage(column(w,0),x,y-amp,w,2*amp);
     const top=min(n,n-a+rim),foot=max(n,n+b-rim);part(lit,n-a,top);part(body,top,foot);part(lit,foot,n+b)
    }).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,cols=round(min(b.w/6.5,z.span*24)),rows=cmp(round(b.h/4.6),12,72),w=b.w/cols,h=b.h/rows;
    z.raster(b,[mixRGB(p.bg,p.ink,dim(p)),...[0,1,2,4].map(i=>lamps(p)[i])],cols,rows);
    p.c.drawImage(p.sprite('mask'+[cols,rows],b.w,b.h,g=>{const l=[];for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)l.push([i*w+w*.08,j*h+h*.12,w*.84,h*.76]);fill(g,0,0,b.w,b.h,p.bg);g.globalCompositeOperation='destination-out';light(g,l,1,p.bg)}),b.x,b.y,b.w,b.h)
   }
  },
  // Outlines in steps, the newest in front.
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/14),5,10),m=cmp(round(b.w/9),18,48),dx=b.w*.12,rise=b.h*.5;
    const rows=z.rows(n);for(const row of rows){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/m,y=b.y+rise+(b.h-rise-1)*row.u,pts=[[x0,y]];
     for(let i=0;i<m;i++){let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,row.v(k));const Y=y-v*rise*.96;pts.push([x0+w*i,Y],[x0+w*(i+1),Y])}
     pts.push([x0+w*m,y]);const front=row===rows.at(-1),col=front?p.a:p.b;
     polygon(c,pts,mixRGB(p.bg,col,front?.3:.08+.1*row.u));p.stroke(pts,mixRGB(p.bg,col,.3+.7*row.u),front?2:1.2)
    }
   }
  },
  vol:{
   layout(p,z){
    if(z.up)return;
    const [a,b]=z.tracks,mid=(a.y+b.y+a.h)/2,top=z.y+(z.bare?2:p.mini?24:33),foot=z.y+z.h-(z.bare?2:p.mini&&z.h>=96?17:6),room=(foot-top-14)/2;
    let h=min(a.h*1.35,z.h*.23),step=b.y-a.y,y=mid-(h+step)/2;
    // The numbers of the scale stand between the rows and need 14 points there.
    if(a.w>150&&step-h<14&&room>=10){h=min(h,room);step=h+14;y=cmp(mid-h-7,top,foot-h-step)}
    z.tracks.forEach((t,l)=>{t.y=y+step*l;t.h=h})
   },
   still(p,z){
    const n=steps(z),[a]=z.tracks;
    for(const t of z.tracks){
     p.c.drawImage(p.sprite('row0'+n,t.w,t.h,(g,w,h)=>ladder(p,w,h,z.up,n,off(p,1.5))),t.x,t.y,t.w,t.h);
     z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?7:9),t.y+t.h/2,p.mini?10:12,p.sub,'right')
    }
    for(const db of z.marks){
     const u=z.at(db),col=db>-4?p.hot:p.sub;
     if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,col,'right');
     else if(a.w>150&&z.tracks[1].y-a.y-a.h>13&&![-36,-18].includes(db)&&(a.w>210||db!==-3))p.text(num(db,0),a.x+a.w*u,(a.y+a.h+z.tracks[1].y)/2,p.mini?9.5:10.5,col,db?'center':'right')
    }
   },
   live(p,z){
    const n=steps(z),q=u=>min(n,ceil(u*n-.01))/n;
    for(const t of z.tracks){
     const lit=p.sprite('row'+z.up+n,t.w,t.h,(g,w,h)=>ladder(p,w,h,z.up,n));
     // The peak is the narrow row beyond the body.
     p.part(lit,z.up?{x:t.x+t.w*.32,y:t.y,w:t.w*.36,h:t.h}:{x:t.x,y:t.y+t.h*.32,w:t.w,h:t.h*.36},q(t.body),q(t.peak),z.up);p.part(lit,t,0,q(t.body),z.up);
     if(t.hold>0)p.part(lit,t,q(t.hold)-1/n,q(t.hold),z.up)
    }
   }
  },
  loud:{
   still(p,z){number(p,z.big,'',3,1);const s=tail(p,z);if(s)bands(p,s,1,true)},
   live(p,z){
    number(p,z.big,z.value,3,1,p.light?p.hot:p.a);
    const s=tail(p,z);if(!s)return;
    // The stripes run as far as the moment is loud.
    bands(p,s,z.now);if(z.goal!=null)p.box(s.x+s.w*z.goal-1.5,s.y-4,3,s.h+8,p.ink)
   }
  },
  towers:{
   still(p,z){for(const q of z.cols){const k=tower(z,q);blocks(p.c,p.mini&&z.cols.length>3?k.all.slice(0,-1):k.all,1.6);p.c.fillStyle=off(p);p.c.fill();if(q.lo!=null&&q.hi!=null){const X=k.x-7;p.box(X,q.hi,3,q.lo-q.hi,p.ink);p.box(X,q.hi,6,2,p.ink);p.box(X,q.lo-2,6,2,p.ink)}}},
   live(p,z){
    const c=p.c;
    for(const q of z.cols){
     const k=tower(z,q),n=k.all.length,row=y=>min(n,ceil((z.end-y)/k.d-.01)),top=row(q.y);
     if(q.v>.004){const y=z.end-top*k.d;c.beginPath();c.rect(k.x,y,k.w,z.end-y);if(q.hold!=null&&q.hold<z.end-2&&row(q.hold)>top)c.rect(k.x,z.end-row(q.hold)*k.d,k.w,k.d)}else c.beginPath();
     // Beside a target the colours say where the share stands: short of it, inside, beyond.
     const ink=y=>q.lo==null?lamp(p,(z.end-y)/z.b.h):lamps(p)[y<q.hi?3:y<q.lo?1:0];
     c.fillStyle=p.sheet('tower'+[q.lo,q.hi],k.x,z.b.y,k.w,z.b.h,g=>k.all.forEach(([x,y,w,h])=>p.box(x-k.x,y-z.b.y,w,h,ink(y+h/2),1.6)),'no-repeat');c.fill();
     if(!q.text)continue;
     // The number gets a window of its own among the dark lamps, two rows above the top one. Without room there it stands over the tower.
     const size=p.mini?11:14,room=p.wide(q.text,size,'read')+8,W=k.w-room<14?k.w:room,H=k.d*ceil((size+2)/k.d),base=z.end-max(top,q.hold!=null?row(q.hold):0)*k.d-H,y=base-k.d>=z.b.y?base-k.d:base>z.b.y-1?base:max(z.b.y-H,z.y+(p.mini?19:26));
     p.box(q.x-W/2,y,W,H,p.bg,2);p.text(q.text,q.x,y+H/2+.5,size,q.out?p.hot:p.ink,'center','read');q.text=''
    }
   }
  },
  // Lamps up and down from the line in the middle. Those of the target glow at half power, whatever the song does.
  tone:{
   still(p,z){
    const {b,band}=z,q=bank(p,z);
    lattice(p.c,z,q,(s,y)=>!p.mini||y>b.y+q.d,off(p,1.2));
    if(band)for(const ink of [p.bg,mixRGB(lamps(p)[1],p.bg,p.light?.66:.6)])lattice(p.c,z,q,(s,y)=>y>s.hi&&y<s.lo,ink)
    if(z.off)p.box(b.x,z.zero-.6,b.w,1.2,p.sub);
    for(const x of z.xs)p.box(x-1.5,z.end+1.5,3,3,p.sub)
   },
   live(p,z){
    const {b}=z,c=p.c,q=bank(p,z),lit=[[],[],[],[]];
    for(const s of z.columns(q.n)){
     const up=s.y<=z.zero,k=max(1,ceil(Math.abs(s.y-z.zero)/q.d-.3)),edge=s.out?up?s.hi:s.lo:0;
     // The rows inside the target, then those beyond it: orange near its edge, red from 3 dB on.
     const inside=s.out?min(k-1,max(0,round(Math.abs(edge-z.zero)/q.d))):k,put=(l,i,e)=>{if(e>i)l.push([s.x-s.w/2,up?z.zero-e*q.d:z.zero+i*q.d,s.w,(e-i)*q.d])};
     // Without a target only the last lamp of a column burns at full power.
     if(!z.off){put(lit[3],0,k-1);put(lit[0],k-1,k);continue}
     put(lit[0],0,inside);put(lit[Math.abs(s.over)>3?2:1],inside,k)
    }
    lit.forEach((l,i)=>{if(!l.length)return;blocks(c,l,0);const col=i<3?lamps(p)[[1,3,4][i]]:mixRGB(lamps(p)[1],p.bg,.5);c.fillStyle=p.sheet('bank'+i+q.n,b.x,b.y,b.w,b.h,(g,w,h)=>{lattice(g,{...z,b:{x:0,y:0,w,h},zero:z.zero-b.y,end:h,plain:true},q,()=>true,col)},'no-repeat');c.fill()});
    p.stroke(z.pts,p.bg,p.mini?3:4,.8);p.stroke(z.pts,p.ink,p.mini?1.4:1.8)
   }
  },
  history:{
   still(p,z){const {b}=z;for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.8);if(z.goal!=null){p.c.setLineDash([6,4]);p.line2(b.x,z.goal,b.x+b.w,z.goal,p.ink,1.2,.8);p.c.setLineDash([])}},
   live(p,z){
    const {b}=z,c=p.c;c.beginPath();for(const run of z.lines[0]){c.moveTo(run[0][0],z.end);for(const q of run)c.lineTo(...q);c.lineTo(run.at(-1)[0],z.end)}
    // Blinds that open towards the foot, as on the sleeves of the time.
    c.fillStyle=b.h<60?rgba(stripes(p)[1],.3):p.tile('blinds',b.x,b.y,8,b.h,(g,w,h)=>{const n=max(5,round(h/9));for(let i=0;i<n;i++){const u=(i+.5)/n;fill(g,0,h*i/n,w,h/n*(1.02-u*.86),stripes(p)[2-min(2,floor(u*u*3.2))])}});c.fill();
    // In the flat strip of the skin's own frame the lines are thin, or they would cover the sound.
    const flat=b.h<60,e=flat?2.5:4;
    z.lines.forEach((runs,k)=>{for(const run of runs){if(k)p.stroke(run,p.bg,flat?2.8:5);p.stroke(run,z.inks[k],k&&!flat?2.6:1.4)}const end=runs.at(-1)?.at(-1);if(end&&k)p.box(end[0]-e,end[1]-e,2*e,2*e,z.inks[k],1.5)})
   }
  },
  // The trace carries the three stripes on its back.
  scope:{
   still(p,z){for(const y of z.lanes){p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.4)}},
   live(p,z){const w=p.mini?2.6:3.6;for(const pts of z.lines){[2,1,0].forEach(k=>p.stroke(pts.map(([x,y])=>[x,y+w*(k+1)-w*.3]),stripes(p)[k],w+.3));p.stroke(pts,p.bg,3.6);p.stroke(pts,p.ink,1.7)}}
  },
  vu:{
   layout(p,z){const top=z.y+(p.mini?24:34),H=z.foot-top;for(const t of z.tracks){t.h=min(H*.42,60);t.y=top+H*(t.l?.76:.24)-t.h/2}},
   still(p,z){for(const t of z.tracks)p.c.drawImage(p.sprite('swell0',t.w,t.h,(g,w,h)=>swell(p,w,h,z,off(p,1.5))),t.x,t.y,t.w,t.h)},
   live(p,z){for(const t of z.tracks){p.part(p.sprite('swell',t.w,t.h,(g,w,h)=>swell(p,w,h,z)),t,0,t.u);if(t.u>0)p.box(t.x+t.w*t.u-1.5,t.y,3,t.h,p.ink)}}
  },
  corr:{
   still(p,z){number(p,z.big,'',2,2);itself.slider.still(p,line(z));const s=icon(p,z);if(s){blocks(p.c,s.all,1);p.c.fillStyle=off(p,1.4);p.c.fill()}},
   live(p,z){
    number(p,z.big,z.text,2,2,z.v<0?p.hot:p.b);itself.slider.live(p,line(z),z.v);
    // How two tones with this correlation look on the imager: upright in phase, lying down against it.
    const s=icon(p,z);if(!s||!Number.isFinite(z.v))return;
    const h=max(.09,sqrt((1+z.v)/2)),w=max(.09,sqrt((1-z.v)/2)),m=(s.n-1)/2;
    blocks(p.c,s.all.filter((_,i)=>hypot((i%s.n-m)/m/w,(floor(i/s.n)-m)/m/h)<1.03),1);p.c.fillStyle=p.a;p.c.fill()
   }
  },
  // One block for each dB. The last one ends at the value.
  dynamics:{
   still(p,z){for(const r of z.rows){const q=shelf(r);blocks(p.c,q,1.5);p.c.fillStyle=off(p,1.5);p.c.fill()}},
   live(p,z){for(const r of z.rows)if(r.v!=null){const q=shelf(r),x=r.x+r.w*r.v;blocks(p.c,q.slice(0,ceil(r.v*24)).filter(v=>x-v[0]>6).map(([X,y,w,h])=>[X,y,min(w,x-X),h]),1.5);p.c.fillStyle=r.i?p.b:p.a;p.c.fill();p.box(x-3,q[0][1]-3,6,q[0][3]+6,p.bg,1);p.box(x-1.5,q[0][1]-3,3,q[0][3]+6,p.ink,1)}}
  },
  // The three stripes run along the curve: their upper edge is the filter. The lamps above it are switched off.
  eq(p,z){
   const {b,x,y,path,swing,pts,zero}=z,c=p.c,q=under,s=min(3.4,b.h*.015),m=pts.length-1;
   if(swing){c.globalAlpha=.2;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   if(q){
    const l=[];for(let i=0;i<q.n;i++){const Y=pts[cmp(round((i+.5)/q.n*m),0,m)][1],a=ceil(zero/q.pitch-.2),e=floor(Y/q.pitch+.2);if(e>a)l.push([q.w*i,a*q.pitch,q.w,(e-a)*q.pitch])}
    blocks(c,l,0);c.fillStyle=p.sheet('dead'+[q.n,q.rows],0,0,b.w,b.h,g=>{const l=cellsOf(b,q);light(g,l,1.4,rgba(p.bg,.5));g.strokeStyle=rgba(p.ink,p.light?.42:.36);g.lineWidth=.9;for(const v of l){blocks(g,[v],1.4);g.stroke()}},'no-repeat');c.fill()
   }
   // The curve moved to its lower side, square to its own direction. A point that would run back is left out.
   const beside=d=>{let last;const l=[];pts.forEach(([X,Y],i)=>{if(!i)return;const [u,v]=pts[i-1],a=X-u,e=Y-v,k=d/(hypot(a,e)||1);for(const q of [[u-e*k,v+a*k],[X-e*k,Y+a*k]])if(!last||(q[0]-last[0])*a+(q[1]-last[1])*e>0)l.push(last=q)});return l};
   // Inside a narrow peak the lower side has no room, there the stripes end at the curve.
   const area=new Path2D(path);area.lineTo(b.w,b.h);area.lineTo(0,b.h);c.save();c.clip(area);
   p.stroke(beside(s*1.5),p.bg,s*3+5);
   stripes(p).forEach((col,i)=>p.stroke(beside(s*(i+.5)+.6),col,s+.3));c.restore();
   c.strokeStyle=p.bg;c.lineWidth=3.6;c.stroke(path);c.strokeStyle=p.ink;c.lineWidth=1.7;c.stroke(path);
   p.box(x-1,20,2,b.h-20,p.ink);
   p.box(x-13,y-13,26,26,p.bg,5);p.box(x-11,y-11,22,22,p.ink,4);p.box(x-1.5,y-7,3,14,stripes(p)[0],1);
   const w=p.wide(z.info,12)+18,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,20,p.ink,3);p.text(z.info,X+w/2,10.5,12,p.bg,'center')
  }
 };
 function dotSize(g){return g.r/(g.r>110?20:g.r>60?14:9)}
 function line(z){const y=z.b.y+z.b.h*.5;return {x0:z.at(-1),y0:y,x1:z.at(1),y1:y,kind:'corr'}}
 function keys(p,q){const up=q.x0===q.x1,L=hypot(q.x1-q.x0,q.y1-q.y0),t=p.mini?4:5,n=max(7,floor(L/(t+2.4)/2)*2+1),d=L/n;return Array.from({length:n},(_,i)=>{const o=d*(i+.5)*(up?-1:1);return up?[q.x0-t/2,q.y0+o-(d-2.2)/2,t,d-2.2]:[q.x0+o-(d-2.2)/2,q.y0-t/2,d-2.2,t]})}
 function shelf(r){const d=r.w/24,h=min(r.h*.34,34);return Array.from({length:24},(_,i)=>[r.x+d*i+d*.09,r.y+r.h*.72-h/2,d*.82,h])}
 function tower(z,q){const w=min(z.b.w/z.cols.length*.74,120),n=max(4,round(z.b.h/(z.b.h>140?9:7))),d=z.b.h/n,x=q.x-w/2;return {x,w,d,all:Array.from({length:n},(_,i)=>[x,z.end-d*(i+1)+d*.14,w,d*.72])}}
 // The lamps of the tonal balance: n columns that divide the decades evenly, and rows of d points to each side of the middle.
 function bank(p,z){
  const {b}=z,db=b.h/(z.off?24:84),step=[.5,1,1.5,2,3,4,6].find(v=>v*db>=(p.mini?4:4.8))||6,d=step*db;
  return {n:3*cmp(round(b.w/(p.mini?27:34)),5,30),d,up:floor((z.zero-b.y)/d+.01),down:z.off?floor((z.end-z.zero)/d+.01):0}
 }
 // Lights those lamps for which on(column, middle of the lamp) holds.
 function lattice(c,z,q,on,ink){
  const l=[],w=z.b.w/q.n;(z.plain?Array.from({length:q.n},(_,k)=>({x:z.b.x+w*(k+.5)})):z.columns(q.n)).forEach(s=>{for(let i=-q.down;i<q.up;i++){const y=z.zero-(i+1)*q.d;if(on(s,y+q.d/2))l.push([s.x-w*.39,y+q.d*.12,w*.78,q.d*.76])}});light(c,l,1.2,ink)
 }
 function tail(p,{big}){const h=min(big.h-2,(big.w-2)/2.84),x=big.x+h*2.84+14,w=big.x+big.w-x;const H=min(h,w*.62);return w>26?{x,w,y:big.y+(big.h-H)/2,h:H}:null}
 function bands(p,s,u,still){const c=p.c,h=s.h/3;stripes(p).forEach((col,i)=>p.box(s.x,s.y+h*i+h*.08,s.w*u,h*.84,still?off(p,1.3):col,1.5))}
 function icon(p,{big}){const h=min(big.h-2,(big.w-2)/2.84),x=big.x+h*2.84+14,n=13,r=min(big.h,big.x+big.w-x);if(r<26)return null;const s=r/n,X=big.x+big.w-r,Y=big.y+(big.h-r)/2;return {n,all:Array.from({length:n*n},(_,i)=>[X+s*(i%n+.12),Y+s*(floor(i/n)+.12),s*.76,s*.76])}}
});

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

'use strict';
// Sumi. One brush and one ink on a lot of empty paper, and in every meter one mark of seal red.
// Every stroke is painted once with noise that stays where it is; live work only copies, crops and stretches.
looks[6]=(()=>{
 const {PI,sin,cos,min,max,round,floor,ceil,hypot,abs,sqrt}=Math,TAU=PI*2,serif='Baskerville,"Times New Roman",serif';
 const H=(i,s=0)=>{const v=sin(i*127.1+s*311.7+1.7)*43758.5453;return v-floor(v)};
 const N=(x,s=0)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return H(i,s)*(1-u)+H(i+1,s)*u};
 // A smooth path through a few points, in even steps: {x, y, nx, ny, u}.
 const spine=(pts,step=1.5)=>{
  const raw=[],P=i=>pts[cmp(i,0,pts.length-1)];
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<24;k++){
   const t=k/24,[a,b,c,d]=[P(i-1),P(i),P(i+1),P(i+2)];
   raw.push([0,1].map(e=>.5*(2*b[e]+(c[e]-a[e])*t+(2*a[e]-5*b[e]+4*c[e]-d[e])*t*t+(3*b[e]-a[e]-3*c[e]+d[e])*t*t*t)))
  }
  raw.push(pts.at(-1));
  const far=[0];for(let i=1;i<raw.length;i++)far.push(far[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const len=far.at(-1),n=max(8,round(len/step)),q=[];
  for(let i=0,j=0;i<=n;i++){
   const s=len*i/n;while(j<raw.length-2&&far[j+1]<s)j++;
   const f=fit((s-far[j])/(far[j+1]-far[j]||1)),A=raw[j],B=raw[j+1],d=hypot(B[0]-A[0],B[1]-A[1])||1;
   q.push({x:A[0]+(B[0]-A[0])*f,y:A[1]+(B[1]-A[1])*f,nx:-(B[1]-A[1])/d,ny:(B[0]-A[0])/d,u:i/n})
  }
  q.len=len;return q
 };
 // One stroke, w wide. `wide(u,q)` is its pressure, `dry` how early the hairs part. Only on a sprite: it cuts holes.
 const brush=(g,pts,w,col,{seed=1,dry=.5,wide=()=>1,rough=.2,round:nose=.45,tail=.7,al=1}={})=>{
  const q=spine(pts),n=q.length-1,L=q.len,half=q.map((v,i)=>{
   const s=v.u*L,e=L-s,cap=min(1,sqrt(fit(s/(w*nose||1)))*.94+.06,sqrt(fit(e/(w*tail||1)))*.8+.2);
   return w/2*wide(v.u,v)*cap
  }),edge=(i,e)=>half[i]*e*(1+rough*((N(i/9,seed+e)-.5)*1.4+(N(i/2.3,seed+e*3)-.5)*.7));
  g.globalAlpha=al;g.fillStyle=col;g.beginPath();
  for(let i=0;i<=n;i++){const v=q[i],d=edge(i,1);g[i?'lineTo':'moveTo'](v.x+v.nx*d,v.y+v.ny*d)}
  for(let i=n;i>=0;i--){const v=q[i],d=edge(i,-1);g.lineTo(v.x+v.nx*d,v.y+v.ny*d)}
  g.closePath();g.fill();
  // The hairs of the brush: long gaps along the stroke that open as it runs dry.
  const hairs=(count,fine,k)=>{
   g.beginPath();
   for(let j=0;j<count;j++){
    const o=(H(j,seed+k)*2-1)*1.06,late=1-dry*1.15*H(j,seed+k+1)**1.5,open=H(j,seed+k+2)<.62*dry+.1,to=open?1:min(1,late+(.08+.3*H(j,seed+k+3))*(.5+dry)),a=max(0,floor(late*n)),b=floor(to*n);
    if(b-a<3)continue;
    const t=max(.22,fine*(.35+H(j,seed+k+4)));
    for(let e=-1;e<2;e+=2)for(let i=0;i<=b-a;i+=2){
     const at=e<0?a+i:b-(i-(b-a)%2>=0?i:i),v=q[cmp(at,0,n)],r=(at-a)/(b-a),h=half[cmp(at,0,n)],d=h*(o+.05*(N(at/14,seed+j)-.5))+e*t*(open?sqrt(r):sin(PI*r));
     g[e<0&&!i?'moveTo':'lineTo'](v.x+v.nx*d,v.y+v.ny*d)
    }
    g.closePath()
   }
   g.fill()
  };
  g.globalCompositeOperation='destination-out';g.fillStyle='#000';
  g.globalAlpha=.92;hairs(round(6+w*.9*dry),min(1.5,.28+w*.02),10);
  g.globalAlpha=.45;hairs(round(4+w*.7),min(2.2,.4+w*.03),20);
  g.globalCompositeOperation='source-over';g.globalAlpha=1
 };
 const put=(p,name,x,y,w,h,paint)=>p.c.drawImage(p.sprite(name,w,h,paint),x,y,w,h);
 // A straight stroke along a box, painted at full length.
 const rough8=Float32Array.from({length:111},(_,k)=>.72+.56*N(k/3.3,8)),rough9=Float32Array.from({length:111},(_,k)=>.1+.3*N(k/1.8,9));
 const press=Float32Array.from({length:181},(_,i)=>(1.02-.34*sin(PI*fit((i-20)/105))+.62*(N(i/17,3)-.5))*min(1,.35+i/9,.25+(180-i)/26));
 const slits=Array.from({length:20},(_,k)=>{const a=min(172,2*floor(7+80*H(k,195)**.62)),b=min(180,a+6+2*floor(11*H(k,196)));return [1.2*H(k,197)-.6,a,b,.45+.9*H(k,198)]});
 const bar=(p,name,w,h,up,col,o)=>p.sprite(name+up,w,h,(g,w,h)=>{
  const L=up?h:w,t=up?w:h,k=o?.lean??.05,pts=[0,.3,.65,1].map((u,i)=>{const s=t*.12+(L-t*.16)*u,d=t/2+t*k*[1,-1,.6,-.3][i];return up?[d,L-s]:[s,d]});
  brush(g,pts,t*.86,col,o)
 });
 // A drop of ink that found its own edge.
 const blot=(g,x,y,r,seed,rough=.1)=>{
  g.beginPath();
  for(let i=0;i<60;i++){const a=TAU*i/60,d=r*(1+rough*(.4*sin(2*a+seed)+.26*sin(3*a+seed*1.7)+.12*sin(5*a+seed*2.9)));g.lineTo(x+d*cos(a),y+d*sin(a))}
  g.closePath()
 };
 // The seal: cinnabar, worn at its corners, with 山 cut into it.
 const stamp=(p,x,y,s,col=p.hot,al=1)=>{
  const was=p.c;was.globalAlpha=al;
  put(p,'seal'+col,x-s/2,y-s/2,s,s,(g,s)=>{
   const k=s/16;g.fillStyle=col;g.beginPath();
   for(let i=0;i<32;i++){const t=i/8,e=floor(t),f=t-e,d=s*(.03+.05*H(i,4)),a=d+(s-2*d)*f;g.lineTo(...[[a,d],[s-d,a],[s-a,s-d],[d,s-a]][e])}
   g.closePath();g.fill();
   g.lineCap='butt';g.lineWidth=max(1,1.7*k);g.strokeStyle=p.bg;g.beginPath();
   g.moveTo(8*k,3*k);g.lineTo(8*k,12.4*k);g.moveTo(3.9*k,6.8*k);g.lineTo(3.9*k,12.4*k);g.lineTo(12.1*k,12.4*k);g.lineTo(12.1*k,6.8*k);g.stroke()
  });
  was.globalAlpha=1
 };
 // A line as a tilted nib writes it: thin where it climbs with the nib, full where it crosses it.
 const nib=(p,pts,w,col,al=1)=>{
  if(!pts.length)return;const c=p.c,d=w*.36;c.globalAlpha=al;c.beginPath();
  for(let i=0;i<pts.length;i++)c.lineTo(pts[i][0]-d,pts[i][1]-d*1.3);
  for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][0]+d,pts[i][1]+d*1.3);
  c.closePath();c.fillStyle=c.strokeStyle=col;c.fill();c.lineWidth=max(.5,w*.3);c.stroke();c.globalAlpha=1
 };
 // A stroke laid along measured points, which stay its middle. half(i,k) is its weight to one side; k is 1 where the line runs level.
 const along=(pts,half,reach=2,from=0,to=pts.length-1)=>{
  const q=new Path2D(),back=[];
  for(let i=from;i<=to;i++){
   const a=pts[max(from,i-reach)],b=pts[min(to,i+reach)],dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1,w=half(i,abs(dx)/d),[x,y]=pts[i];
   q.lineTo(x+dy/d*w,y-dx/d*w);back.push(x-dy/d*w,y+dx/d*w)
  }
  for(let i=back.length-2;i>=0;i-=2)q.lineTo(back[i],back[i+1]);
  q.closePath();return q
 };
 // The mark of a flat brush held at one angle: heavy where the line climbs, light where it falls. d(i) is its reach.
 const slant=[.66,.86],flat=(pts,d)=>{
  const q=new Path2D(),n=pts.length;
  for(let i=0;i<n;i++)q.lineTo(pts[i][0]-d(i)*slant[0],pts[i][1]-d(i)*slant[1]);
  for(let i=n-1;i>=0;i--)q.lineTo(pts[i][0]+d(i)*slant[0],pts[i][1]+d(i)*slant[1]);
  q.closePath();return q
 };
 // Slits between its hairs. lanes: [place across it −1 to 1, first point, last point, half its width]. w(i) is how far they may open at a point.
 const parted=(c,pts,d,lanes,w)=>{
  c.beginPath();
  for(const [o,a,b,t] of lanes){
   const at=(i,e)=>{const v=d(i)*o,k=e*t*w(i)*sin(PI*(i-a)/(b-a)),[x,y]=pts[max(0,i-2)],[X,Y]=pts[min(180,i+2)],n=hypot(X-x,Y-y);return [pts[i][0]+v*slant[0]-(Y-y)/n*k,pts[i][1]+v*slant[1]+(X-x)/n*k]};
   c.moveTo(...at(a,1));for(let i=a+2;i<b;i+=2)c.lineTo(...at(i,1));c.lineTo(...at(b,1));for(let i=b-2;i>a;i-=2)c.lineTo(...at(i,-1));c.closePath()
  }
 };
 // The same line for a fill below it: of points closer than the screen shows, the loudest stands for its pair.
 const fine=(pts,b)=>{const q=new Path2D(),n=pts.length,k=n>b.w*1.4?2:1;for(let i=0;i<n;i+=k){const v=k>1&&i+1<n&&pts[i+1][1]<pts[i][1]?pts[i+1]:pts[i];q.lineTo(v[0],v[1])}return q};
 // The ink of the strokes: its own black or white in this skin, the main colour of a chosen set or of another skin.
 const sumi=p=>p.skin===6&&!tint?p.ink:p.a;
 const wash=(p,u)=>mixRGB(p.bg,p.light?sumi(p):p.tones[2],u);
 const hair=(p,x,y,X,Y,w=1,al=.5)=>p.line2(x,y,X,Y,p.sub,w,al);
 const dab=(p,x,y,h,w=1.6,al=.75)=>{const c=p.c;c.globalAlpha=al;c.fillStyle=p.sub;c.beginPath();c.moveTo(x-w*.6,y);c.quadraticCurveTo(x+w,y-.6,x+w*.55,y+h*.4);c.lineTo(x,y+h);c.closePath();c.fill();c.globalAlpha=1};
 // Digits as they are written: the points a brush passes. Height 1, [advance, stroke, stroke…].
 const hand={
  0:[.64,[[.36,.03],[.13,.2],[.06,.56],[.17,.92],[.36,.97],[.53,.74],[.55,.36],[.42,.07],[.27,.05]]],
  1:[.5,[[.08,.25],[.18,.17],[.29,.03]],[[.29,.02],[.31,.45],[.28,1]]],
  2:[.64,[[.08,.25],[.2,.05],[.42,.05],[.51,.25],[.37,.55],[.05,.92]],[[.04,.93],[.24,.87],[.4,.95],[.61,.87]]],
  3:[.62,[[.08,.12],[.28,.02],[.46,.14],[.4,.34],[.2,.45]],[[.2,.45],[.46,.5],[.53,.71],[.4,.94],[.2,.99],[.03,.87]]],
  4:[.66,[[.36,.01],[.21,.34],[.03,.66],[.3,.66],[.63,.61]],[[.43,.36],[.43,.7],[.4,1.01]]],
  5:[.63,[[.16,.07],[.14,.25],[.11,.46],[.3,.39],[.5,.51],[.51,.75],[.35,.95],[.04,.92]],[[.15,.08],[.34,.08],[.57,.03]]],
  6:[.63,[[.45,.03],[.21,.26],[.07,.61],[.15,.92],[.36,.97],[.53,.76],[.42,.55],[.21,.6],[.1,.76]]],
  7:[.6,[[.03,.13],[.1,.05],[.31,.08],[.55,.05],[.4,.42],[.24,1]]],
  8:[.64,[[.49,.15],[.31,.02],[.13,.15],[.23,.4],[.45,.59],[.5,.82],[.3,.98],[.09,.83],[.17,.6],[.4,.4],[.5,.2],[.45,.08]]],
  9:[.62,[[.5,.19],[.32,.03],[.1,.16],[.11,.41],[.3,.5],[.47,.36],[.52,.14],[.5,.5],[.36,1]]],
  '−':[.58,[[.05,.56],[.25,.53],[.5,.55]]],'+':[.64,[[.06,.56],[.3,.54],[.57,.55]],[[.32,.29],[.32,.55],[.31,.82]]],
  '—':[.9,[[.05,.56],[.4,.53],[.84,.55]]],'.':[.3],
  '∞':[1.12,[[.62,.56],[.44,.38],[.24,.42],[.22,.66],[.42,.74],[.62,.56],[.82,.38],[1.02,.44],[1,.68],[.82,.74],[.62,.56]]]
 };
 const span=v=>[...v].reduce((s,q)=>s+(hand[q]?.[0]??.5),0);
 const write=(p,v,x,y,size,col)=>{
  const m=size*.12;
  for(const q of v){
   const d=hand[q];if(!d){x+=size*.5;continue}
   put(p,'fig'+q+col,x-m,y-m,d[0]*size+2*m,size+2*m,g=>{
    g.translate(m,m);
    if(q==='.'){g.fillStyle=p.hot;blot(g,size*.15,size*.93,size*.072,5,.14);g.fill();return}
    d.slice(1).forEach((pts,i)=>{
     const flat=q==='−'||q==='+'||q==='—';
     brush(g,pts.map(([a,b])=>[a*size,b*size]),size*.135,col,{seed:+q*7+i*3||11+i,dry:.42,rough:.16,nose:.3,tail:1,wide:(u,s)=>(flat?.7:.34+.76*abs(s.nx)**.8)*(1.08-.3*u)})
    })
   });
   x+=d[0]*size
  }
 };
 const line=(p,x0,y0,x1,y1,w=3,al=.8,name='rule')=>{
  const up=x0===x1,L=abs(up?y1-y0:x1-x0),x=min(x0,x1),y=min(y0,y1),c=p.c;if(L<2)return;
  c.globalAlpha=al;const img=bar(p,name,up?w:L,up?L:w,up,p.sub,{seed:3,dry:.15,rough:.5,lean:.02});c.drawImage(img,x-(up?w/2:0),y-(up?0:w/2),up?w:L,up?L:w);c.globalAlpha=1
 };
 return {
  type:{title:[serif,600,1.24,.2,'','Aa'],note:[serif,600,1.1,.2],figure:[serif,600,1,0],read:[serif,600,1.16,.2]},
  paper(p,s){
   // Long fibres of mulberry paper, or the grain of a rubbed stone.
   const c=p.c,n=min(420,round(s.w*s.h/(p.light?520:300)));c.fillStyle=c.strokeStyle=p.light?mixRGB(p.bg,p.ink,.5):p.ink;c.globalAlpha=p.light?.07:.07;c.beginPath();
   if(p.light){for(let i=0;i<n;i++){const x=s.x+s.w*H(i,31),y=s.y+s.h*H(i,32),a=TAU*H(i,33),d=2+7*H(i,34);c.moveTo(x,y);c.quadraticCurveTo(x+d*cos(a),y+d*sin(a),x+d*1.7*cos(a+.6),y+d*1.7*sin(a+.6))}c.lineWidth=.5;c.stroke()}
   else{for(let i=0;i<n;i++)c.rect(s.x+s.w*H(i,31),s.y+s.h*H(i,32),.5+1.3*H(i,33)**3,.5+.9*H(i,34)**3);c.fill()}
   c.globalAlpha=1
  },
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){for(const q of ys)hair(p,b.x,q.y,b.x+b.w,q.y,.6,.28);for(const q of xs)dab(p,q.x,end+1,5)},
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(z.hold)for(const q of z.hold)p.stroke(q,p.sub,.9,.5);
    if(pts){
     const pool=p.sheet('wash',b.x,b.y,b.w,b.h,(g,w,h)=>{
      const v=g.createLinearGradient(0,0,0,h),k=p.light?.3:.32,col=p.b;v.addColorStop(0,rgba(col,k));v.addColorStop(.6,rgba(col,k*.7));v.addColorStop(1,rgba(col,.03));fill(g,0,0,w,h,v);
      g.globalCompositeOperation='destination-out';g.beginPath();
      for(let i=0;i<w/3;i++){const x=w*H(i,41),t=h*(.45+.5*H(i,42)),e=.3+1.5*H(i,43);g.moveTo(x-e,h);g.lineTo(x,t);g.lineTo(x+e,h)}
      g.globalAlpha=.5;g.fill()
     });
     const frayed=p.sheet('frayed',b.x,b.y,b.w,b.h,(g,w,h)=>{
      g.fillStyle=mixRGB(p.tones[2],p.b,.25);
      for(const [al,k] of [[.8,0],[.4,7]]){g.globalAlpha=al;g.beginPath();for(let i=0;i<w*h/260;i++){const y=h*H(i,151+k),x=w*(H(i,152+k)*1.1-.1),d=20+120*H(i,153+k)**2,t=.25+.75*H(i,154+k)**2;g.moveTo(x,y);g.quadraticCurveTo(x+d/2,y-t,x+d,y);g.quadraticCurveTo(x+d/2,y+t,x,y)}g.fill()}
     });
     // The stroke: its upper edge is the measured line, its weight is the level.
     const n=cmp(round(b.w/8.5),24,110),low=new Float32Array(n+1),len=pts.length;
     for(let i=0;i<len;i++){const k=floor(i*n/len);low[k]=max(low[k],pts[i][1])}
     let soft=0;const foot=[];
     for(let k=0;k<n;k++){
      const lv=fit((end-low[k])/b.h),x=b.x+b.w*(k+.5)/n;soft=k?soft*.6+lv*.4:lv;
      foot.push([x,min(end,max(low[k],low[k-1]||0,low[k+1]||0)+b.h*(.012+.27*soft**1.5)*rough8[k])])
     }
     // The wash hangs from the stroke and dries towards the foot.
     const fall=d=>{for(let k=0;k<n;k++)c.lineTo(k?foot[k][0]:b.x,min(end,foot[k][1]+d(k)));c.lineTo(b.x+b.w,min(end,foot[n-1][1]+d(n-1)))};
     c.beginPath();c.moveTo(b.x,end);fall(()=>-2);c.lineTo(b.x+b.w,end);c.closePath();c.fillStyle=pool;c.fill();
     // Where the hairs part: the lower side of the stroke breaks up into dry streaks.
     c.beginPath();fall(()=>-3);for(let k=n-1;k>=0;k--)c.lineTo(k?foot[k][0]:b.x,min(end,foot[k][1]+(end-foot[k][1])*rough9[k]));c.closePath();c.fillStyle=frayed;c.fill();
     const line=new Path2D();for(let i=0;i<len;i++)line.lineTo(pts[i][0],pts[i][1]);
     const body=fine(pts,b);body.lineTo(b.x+b.w,foot[n-1][1]);for(let k=n-1;k>0;k--)body.quadraticCurveTo(...foot[k],(foot[k][0]+foot[k-1][0])/2,(foot[k][1]+foot[k-1][1])/2);body.lineTo(b.x,foot[0][1]);body.closePath();
     c.fillStyle=p.sheet('stroke',b.x,b.y,b.w,b.h,(g,w,h)=>{
      const v=g.createLinearGradient(0,0,0,h);v.addColorStop(.1,p.tones[3]);v.addColorStop(.55,p.tones[2]);v.addColorStop(1,p.tones[1]);fill(g,0,0,w,h,v);
      g.globalCompositeOperation='destination-out';
      for(const [al,k] of [[.75,0],[.35,9]]){
       g.beginPath();
       for(let i=0;i<w*h/420;i++){const y=h*H(i,51+k),x=w*(H(i,52+k)*1.1-.1),d=14+80*H(i,53+k),t=.25+.9*H(i,54+k)**2;g.moveTo(x,y);g.quadraticCurveTo(x+d/2,y-t+2*(H(i,55)-.5),x+d,y);g.quadraticCurveTo(x+d/2,y+t+2*(H(i,55)-.5),x,y)}
       g.globalAlpha=al;g.fill()
      }
     });c.fill(body);
     c.strokeStyle=z.paint||sumi(p);c.lineWidth=m?1:1.25;c.stroke(line)
    }
    if(z.other){p.stroke(z.other,p.bg,3.4,.7);p.stroke(z.other,p.hot,1.5)}
   },
   sign(p,{at:[x,y],b,alone}){
    const m=p.mini,c=p.c,s=m?30:52;
    if(alone){c.globalAlpha=.85;put(p,'spatter',cmp(x-s*.35,b.x,b.x+b.w-s),max(b.y,y-s*.95),s,s,(g,s)=>{g.fillStyle=sumi(p);for(const [a,b,r] of [[.2,.42,.045],[.62,.3,.03],[.78,.52,.05],[.5,.1,.018],[.9,.3,.014],[.08,.62,.02],[.7,.12,.012],[.33,.22,.012],[.95,.66,.018]]){blot(g,a*s,b*s,r*s,a*99,.2);g.fill()}});c.globalAlpha=1}
    stamp(p,x,y,m?9:13)
   }
  },
  space:{ring:true,get rim(){return state.scope===1?.05:.17},mark:.82,
   half:{rim:.17,
    still(p,g){
     const {cx,cy,r}=g,R=r*1.2,low=p.mini?3:min(9,r*.07);
     // One arch, pressed down at its left foot and lifted before it lands again. Its inner edge is the full scale.
     put(p,'arch',cx-R,cy-R,2*R,R+low*.7,q=>{
      const t=r*.17,wide=u=>.34+.6*(1-u)**3+.5*sin(PI*fit((u-.34)/.66))**2;
      brush(q,Array.from({length:33},(_,i)=>{const u=i/32,a=PI*(.988*u-.506),d=r*1.006+t*wide(u)/2+r*.02*u**4;return [R+d*sin(a),R-d*cos(a)]}),t,wash(p,p.light?.92:.95),{seed:14,dry:.74,rough:.1,wide,nose:.05,tail:1.1})
     });
     // The ground: written the other way, so that it is heavy where the arch runs dry.
     put(p,'ground',cx-R,cy,2*R,low,q=>brush(q,[[2*R-1,low*.5],[R*1.4,low*.46],[R*.6,low*.54],[1,low*.48]],low*.84,wash(p,p.light?.86:.86),{seed:9,dry:.8,rough:.14,wide:u=>1.08-.34*sin(PI*fit(u*1.1)),nose:.5,tail:1}));
     // Half scale, and where L, mono and R lie.
     if(r>30)put(p,'middle',cx-R,cy-R,2*R,R,q=>brush(q,Array.from({length:25},(_,i)=>{const a=PI*(.03+.94*i/24-.5),d=r*.5;return [R+d*sin(a),R-d*cos(a)]}),max(1,r*.012),p.sub,{seed:31,dry:.7,rough:.5,al:.5}));
     for(const i of [45,90,135])hair(p,...g.at(i,i===90?.93:.89),...g.at(i,.975),.9,.6)
    },
    // As in the ring, but the hairs meet on the ground.
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.6:1.1;
     if(past){c.globalAlpha=.3;c.strokeStyle=p.sub;p.spokes(g,past,edge,k);c.stroke()}
     c.globalAlpha=.6;c.strokeStyle=p.b;p.spokes(g,edge,body,k);c.stroke();
     c.globalAlpha=1;c.strokeStyle=sumi(p);p.spokes(g,body,null,k);c.stroke()
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,R=r*1.2,c=p.c;
    g.marks=g.marks.filter(([v,i])=>v!=='MONO'||!p.mini||g.at(i,1.17+8/r)[1]>g.y+32||cx+20<g.x+g.w-92); // no room under the buttons
    if(plane){
     for(const e of [-1,1])hair(p,cx-e*r*.5,cy-r*.5,cx+e*r*.5,cy+r*.5,.7,.4);
     hair(p,cx,cy-r*.94,cx,cy+r*.94,.7,.3);hair(p,cx-r*.94,cy,cx+r*.94,cy,.7,.3);
     // Nothing can sound beyond these four strokes. Their middle is the limit.
     put(p,'gate',cx-R,cy-R,2*R,2*R,g=>{
      const t=r*.075,q=.035;
      [[[-q,-1-q*.4],[.5,-.5],[1-q*2,-q*2]],[[1+q*.5,-q],[.5,.5],[q*2,1-q*2]],[[-q*2,1-q*2],[-.5,.5],[-1+q,q]],[[-1-q*.3,q*.3],[-.5,-.5],[-q*2.2,-1+q*2.2]]].forEach((v,i)=>
       brush(g,v.map(([x,y])=>[R+x*r,R+y*r]),t,wash(p,p.light?.82:.9),{seed:21+i*5,dry:[.7,.5,.85,.6][i],rough:.28,wide:u=>1.15-.75*u**1.4+.2*sin(PI*u)}))
     });return
    }
    for(const u of [.33,.66])p.ring(cx,cy,r*u,p.sub,.6,.3);
    for(let i=0;i<8;i++){const s=sin(i*PI/4),k=cos(i*PI/4),a=i%2?.88:i===4?1:.1;hair(p,cx+r*a*s,cy-r*a*k,cx+r*.97*s,cy-r*.97*k,.7,i%2?.6:.32)}
    // The circle is one stroke, and it stays open. Its inner edge is the full scale.
    put(p,'enso',cx-R,cy-R,2*R,2*R,g=>{
     const wide=u=>.55+.6*(1-u)**2+.5*sin(PI*fit((u-.42)/.5))**2-.1*u,t=r*.15;
     brush(g,Array.from({length:33},(_,i)=>{const u=i/32,a=PI+.17+u*(TAU-.44),d=r*1.012+t*wide(u)/2+r*.018*u;return [R+d*sin(a),R-d*cos(a)]}),t,wash(p,p.light?.9:.95),{seed:6,dry:.78,rough:.09,wide,nose:.6,tail:1.3})
    })
   },
   live(p,g,body,edge){
    const c=p.c,{cx,cy,r}=g,path=p.outline(g,body);
    c.fillStyle=p.sheet('blot',cx-r*1.1,cy-r*1.1,r*2.2,r*2.2,(q,w)=>{
     const v=q.createRadialGradient(w/2,w/2,0,w/2,w/2,r);v.addColorStop(0,rgba(p.tones[3],.98));v.addColorStop(.3,rgba(p.tones[2],.92));v.addColorStop(.7,rgba(p.tones[1],.8));v.addColorStop(1,rgba(p.tones[2],.9));fill(q,0,0,w,w,v);
     q.globalCompositeOperation='destination-out';q.beginPath();
     for(let i=0;i<w*1.4;i++){const a=TAU*H(i,61),d=r*(.25+.8*H(i,62)),x=w/2+d*sin(a),y=w/2-d*cos(a),e=r*(.04+.12*H(i,63)),t=.3+.7*H(i,64);q.moveTo(x+t*cos(a),y+t*sin(a));q.lineTo(x+e*sin(a),y-e*cos(a));q.lineTo(x-t*cos(a),y-t*sin(a))}
     q.globalAlpha=.4;q.fill()
    },'no-repeat');c.fill(path);
    c.strokeStyle=sumi(p);c.lineWidth=p.mini?.8:1.1;c.stroke(path);
    if(edge){c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.8;c.stroke(p.outline(g,edge));c.globalAlpha=1}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.6:1.1;
    if(past){c.globalAlpha=.3;c.strokeStyle=p.sub;p.spokes(g,past,edge,k);c.stroke()}
    c.globalAlpha=1;c.strokeStyle=sumi(p);p.spokes(g,body,null,k,.04);c.stroke();
    c.globalAlpha=.55;c.strokeStyle=p.b;p.spokes(g,edge,body,k,.04);c.stroke();c.globalAlpha=1
   },
   dots(p,g,spots,layers){
    const c=p.c,size=g.r>90?1.15:.85;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;let j=0;c.beginPath();
     // Specks of a flicked brush: a few heavy ones, many fine.
     p.spread(g,spots,q,size*2.1,(x,y)=>{const k=H((x*3.1|0)+(y*1.7|0)*7.3,2),d=size*(k>.93?2.1:k>.7?1.35:.8);if(++j&1||now){c.moveTo(x+d,y);c.arc(x,y,d,0,TAU)}});
     c.globalAlpha=now?.92:q.age*.7;c.fillStyle=now?sumi(p):p.b;c.fill()
    });c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.9:q.age*.55;c.lineWidth=now?1:.8;c.strokeStyle=now?sumi(p):p.b;c.stroke()
    });p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){line(p,q.x0,q.y0,q.x1,q.y1,p.mini?2.4:3.4,.75);const x=(q.x0+q.x1)/2,y=(q.y0+q.y1)/2,up=q.x0===q.x1,d=p.mini?3:4.5;hair(p,x-(up?d:0),y-(up?0:d),x+(up?d:0),y+(up?0:d),1.2,.9)},
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const u=(v+1)/2,x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,s=p.mini?9:12,bad=q.kind==='corr'&&v<0,col=bad?p.hot:sumi(p);
    put(p,'drop'+bad,x-s/2,y-s/2,s,s,(g,s)=>{g.fillStyle=col;blot(g,s/2,s/2,s*.42,8,.16);g.fill()})
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)hair(p,z.x0,y,z.x1,y,.6,.35)},
   live(p,z){
    // One long stroke, as thick as the sound is loud. The hairs of the brush part and leave streaks, more of them far from the middle.
    const gap=p.mini?2.1:2.8,rows=ceil(z.amp/gap),body=(o,gain,col)=>{for(let l=0;l<2;l++){p.c.beginPath();z.contour(o,l,gain);p.c.fillStyle=col;p.c.fill()}};
    z.strip('stroke',o=>{
     const c=p.c,s=4,from=floor((o.first+o.from)/s)-1,to=ceil((o.first+o.cols)/s)+1;
     body(o,.88,p.tones[3]);
     c.save();c.globalCompositeOperation='destination-out';c.beginPath();
     for(let l=0;l<2;l++)for(let r=-rows;r<=rows;r++){
      const id=l*50+r,y=z.lanes[l]+(r+.6*H(id,81)-.3)*gap,dry=.62-.3*abs(r)/rows,t=i=>max(0,N(i/9,90+id)-dry)*gap*1.1;
      for(let i=from;i<=to;i++)c[i===from?'moveTo':'lineTo'](o.at(i*s-o.first),y-t(i));
      for(let i=to;i>=from;i--)c.lineTo(o.at(i*s-o.first),y+t(i));c.closePath()
     }
     c.fillStyle='#000';c.fill();c.globalCompositeOperation='destination-over';
     body(o,1,mixRGB(p.tones[2],p.bg,.4));c.restore() // the wash beneath, exactly as high as the wave
    },1,4).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,m=p.mini,rows=max(12,round(b.h/(m?3:4))),h=b.h/rows;
    z.raster(b,[p.bg,wash(p,.12),wash(p,.36),wash(p,.75),sumi(p)],0,0);
    // Long passes of a dry brush. Paper stays between them, here a hair, there a gap.
    p.c.drawImage(p.sprite('gaps',b.w+2,b.h+2,g=>{
     const w=b.w;g.translate(1,1);g.fillStyle=p.bg;fill(g,-1,-1,w+2,1.4,p.bg);fill(g,-1,b.h-.4,w+2,1.4,p.bg);
     g.beginPath();
     for(let j=0;j<=rows;j++)for(let x=-40*H(j,190),k=0;x<w;k++){
      const L=40+200*H(j*31+k,191),t=h*(.05+.34*H(j*31+k,192)**1.7),y=j*h+h*.3*(H(j*31+k,193)-.5);
      g.moveTo(x,y);g.quadraticCurveTo(x+L*.3,y-t,x+L*.7,y-t*.5);g.lineTo(x+L,y);g.quadraticCurveTo(x+L*.6,y+t,x+L*.2,y+t*.6);g.closePath();x+=L*(.75+.5*H(j*31+k,194))
     }
     g.fill();
     g.globalAlpha=.4;g.beginPath();for(let i=0;i<w*b.h/200;i++){const x=w*H(i,81),y=b.h*H(i,82),d=8+50*H(i,83);g.rect(x,y,d,.3+.6*H(i,84)**2)}g.fill();
     // The ends of the strokes are ragged.
     g.globalAlpha=1;g.beginPath();for(let y=0,j=0;y<b.h;j++){const t=1+3*H(j,87);for(const e of [0,1]){const d=(m?3:11)*H(j,85+e)**1.5;g.rect(e?w-d:-1,y,d+1,t+.2)}y+=t}g.fill()
    }),b.x-1,b.y-1,b.w+2,b.h+2)
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/17),5,9),m=cmp(round(b.w/4.6),36,120),rise=b.h*.46;
    for(const row of z.rows(n)){
     const dx=b.w*.1*(1-row.u),y=b.y+rise+(b.h-rise-3)*row.u,top=[],low=[];
     for(let i=0;i<m;i++){
      let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,row.v(k));
      const x=b.x+dx+(b.w-b.w*.1)*i/(m-1),Y=y-v*rise*.97;top.push([x,Y]);low.push([x,Y+(.6+(1+3.4*row.u)*(.25+v)*(.6+.8*N(i/2.4,row.j))*b.h/190)])
     }
     c.beginPath();p.trace(top);c.lineTo(top[m-1][0],y+2);c.lineTo(top[0][0],y+2);c.closePath();c.fillStyle=p.bg;c.fill();
     c.beginPath();p.trace(top);p.trace(low.reverse(),false);c.closePath();c.fillStyle=wash(p,.22+.78*row.u**1.3);c.fill()
    }
   }
  },
  vol:{
   layout(p,z){
    if(z.up)return;
    // As broad as the cell allows. Where only a slimmer stroke leaves room for the numbers, the numbers go first.
    const [,e]=z.tracks,y=e.y+e.h/2,room=h=>y+h/2+18<z.y+z.h,H=e.h*1.35;
    if((z.h-60)/2.2>e.h&&(p.mini||z.bare||room(H)||!room(e.h)))for(const t of z.tracks){t.y-=(H-t.h)/2;t.h=H}
   },
   still(p,z){
    for(const t of z.tracks){
     p.c.globalAlpha=p.light?.13:.16;p.c.drawImage(bar(p,'long'+t.l,t.w,t.h,z.up,sumi(p),long(t.l)),t.x,t.y,t.w,t.h);p.c.globalAlpha=1;
     z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?7:9),t.y+t.h/2,p.mini?10:12,p.sub,'right')
    }
    const [a,e]=z.tracks,rows=e.y-a.y-a.h<12?[e]:z.tracks; // no scale squeezed between the strokes
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
     else if(a.h>9&&a.w>120)for(const t of rows)dab(p,t.x+t.w*u,t.y+t.h+2,4);
     if(!z.up&&!p.mini&&!z.bare&&a.w>190&&[0,-6,-12,-24,-48].includes(db)&&e.y+e.h+18<z.y+z.h)p.text(num(db,0),e.x+e.w*u,e.y+e.h+14,10,p.sub,'center')
    }
   },
   live(p,z){
    for(const t of z.tracks){
     const img=bar(p,'long'+t.l,t.w,t.h,z.up,sumi(p),long(t.l));
     p.part(img,t,t.body,t.peak,z.up,.45);p.part(img,t,0,t.body,z.up);
     if(t.hold>0){const u=min(1,t.hold),d=cmp((z.up?t.w:t.h)*.5,7,13);put(p,'hold',(z.up?t.x+t.w/2:t.x+t.w*u)-d/2,(z.up?t.y+t.h*(1-u):t.y+t.h/2)-d/2,d,d,(g,s)=>{g.fillStyle=p.hot;blot(g,s/2,s/2,s*.42,5,.14);g.fill()})}
    }
   }
  },
  loud:{
   still(p,z){
    const f=drop(z);if(!f.r)return;
    if(z.goal!=null)p.ring(f.x,f.y,f.r*(.18+.82*z.goal),p.sub,.9,.6)
   },
   live(p,z){
    const {big}=z,f=drop(z);
    if(f.r&&z.now>0){
     const r=f.r*(.18+.82*z.now),s=2.6*f.r;
     p.c.drawImage(p.sprite('moon',s,s,(g,s)=>{
      const R=s/2.6,k=p.light?1.25:2.3;g.fillStyle=rgba(p.b,.3*k);blot(g,s/2,s/2,R,12,.025);g.fill();
      // The water carried the ink to one side.
      g.globalCompositeOperation='source-atop';g.fillStyle=rgba(p.bg,p.light?.34:.27);for(const d of [.96,.82,.66]){blot(g,s/2+R*(1-d)*1.3+R*.07,s/2-R*(1-d)-R*.06,R*d,12+d*9,.09);g.fill()}
      g.globalCompositeOperation='source-over'
     }),f.x-1.3*r,f.y-1.3*r,2.6*r,2.6*r)
    }
    write(p,z.value,big.x,big.y+(big.h-f.size)/2,f.size,sumi(p));
    if(f.r&&z.now>0)stamp(p,big.x+big.w-f.seal*.7,big.y+(big.h+f.size)/2-f.seal*.55,f.seal)
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)hair(p,z.b.x,q.y,z.b.x+z.b.w,q.y,.6,.28);
    for(const q of z.cols)if(q.lo!=null&&q.hi!=null){
     const w=q.w*1.25,h=max(4,q.lo-q.hi);
     put(p,'range'+q.i,q.x-w/2,q.hi,w,h,(g,w,h)=>brush(g,[[0,h/2],[w/2,h/2],[w,h/2]],h,p.b,{seed:90+q.i*4,dry:.7,rough:.05,nose:.12,tail:.35,al:.34}))
    }
   },
   live(p,z){
    const under=q=>{const y=q.cap;if(q.text&&(q.hi!=null&&y+8>q.hi&&y-8<q.lo||z.ys.some(l=>abs(l.y-y)<7)))p.box(q.x-18,y-7,36,14,p.bg,3)};z.cols.forEach(under); // the reading stands clear of the target and of the scale
    // 川: the first stroke leans, the second stands, the last is long and straight.
    for(const q of z.cols)if(q.v>.004){
     const w=min(q.w*.62,z.b.h*.3),k=q.i%4,tall=z.b.h*max(.25,ceil(q.v*5)/5); // stretched little, so that a short stroke stays a stroke
     p.c.drawImage(p.sprite('river'+k+q.out,w,tall,(g,w,h)=>{
      const l=[-.1,.03,.05,-.04][k]*w;
      brush(g,[[w*.5-l*.2,1],[w*.5+l*.3,h*.3],[w*.5-l*.3,h*.7],[w*.5+l,h-1]],w*.8,q.out?p.hot:sumi(p),{seed:100+k*9,dry:[.75,.5,.62,.85][k],rough:.13,nose:.3,tail:.5,wide:u=>[1-.45*u,.86+.1*cos(u*7),.95-.12*u+.1*sin(u*5),.9-.3*u][k]})
     }),q.x-w/2,q.y,w,z.end-q.y)
    }
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)put(p,'hold',q.x-4.5,q.hold-4.5,9,9,(g,s)=>{g.fillStyle=p.hot;blot(g,s/2,s/2,s*.42,5,.14);g.fill()})
   }
  },
  tone:{
   still(p,z){
    const {b,band}=z;
    for(const y of z.ys)hair(p,b.x,y,b.x+b.w,y,.6,.28);
    for(const x of z.xs)dab(p,x,z.end-2,4);
    if(!band)return;
    // One pass of a wide, wet brush. Its two sides are the limits; its ends run dry.
    put(p,'pass'+audition.info.turn,b.x-1,b.y,b.w+2,b.h,g=>{
     g.translate(1-b.x,-b.y);const {lo,hi}=band,at=(i,u)=>[hi[i][0],hi[i][1]+(lo[i][1]-hi[i][1])*u],lay=(a,e,al)=>{g.beginPath();for(let i=0;i<181;i++)g.lineTo(...at(i,a));for(let i=180;i>=0;i--)g.lineTo(...at(i,e));g.closePath();g.fillStyle=rgba(p.b,al);g.fill()};
     lay(0,1,p.light?.27:.34);lay(.06,.44,.1);
     g.globalCompositeOperation='destination-out';g.fillStyle=g.strokeStyle='#000';
     const n=max(9,round(b.h/7));
     for(let k=0;k<n*2;k++){const u=H(k,160),i0=floor(170*H(k,161)),i1=min(180,i0+20+floor(90*H(k,162)));g.beginPath();for(let i=i0;i<=i1;i+=3)g.lineTo(...at(i,u));g.lineWidth=.5+1.3*H(k,163)**2;g.globalAlpha=.3+.4*H(k,164);g.stroke()}
     g.globalAlpha=1;
     for(const e of [0,180])for(let k=0;k<n;k++){const [x,y]=at(e,k/n),Y=at(e,(k+1)/n)[1],d=(e?-1:1)*b.w*(.004+.03*H(k,165+e)**1.6);g.beginPath();g.moveTo(x-d*.2,y-.3);g.lineTo(x+d,(y+Y)/2);g.lineTo(x-d*.2,Y+.3);g.closePath();g.fill()}
     g.globalCompositeOperation='source-over';
     for(const q of [hi,lo]){g.globalAlpha=.75;strokePts(g,q,p.b,1)}g.globalAlpha=1
    })
   },
   live(p,z){
    const {b,pts,out,band}=z,c=p.c,W=cmp(b.h*.046,3,7),d=i=>W*press[i];
    const body=flat(pts,d);c.lineWidth=max(1.3,W*.56);c.strokeStyle=c.fillStyle=sumi(p);c.fill(body);c.beginPath();p.trace(pts);c.stroke();
    // Where the hairs part, the paper shows through.
    // Only where the brush lay broad: a slim stroke stays one unbroken line.
    const broad=pts.map((q,i)=>{const [x,y]=pts[max(0,i-2)],[X,Y]=pts[min(180,i+2)];return fit((d(i)*abs(slant[1]*(X-x)-slant[0]*(Y-y))/hypot(X-x,Y-y)-3.6)/1.6)});
    parted(c,pts,d,slits,i=>W*.07*broad[i]);c.fillStyle=p.bg;c.fill();
    W>4.6?c.fill(along(pts,i=>.36*broad[i])):p.stroke(pts,sumi(p),1.1); // the measured line itself: a slit along the middle, or in a slim stroke its unbroken core
    // The seal is set where the song is farthest from what was asked for, or at its loudest place when nothing was.
    let far=0,at=-1;for(let i=0;i<181;i++){const d=band?out[i]>0?band.hi[i][1]-pts[i][1]:out[i]<0?pts[i][1]-band.lo[i][1]:0:z.end-pts[i][1];if(d>far){far=d;at=i}}
    if(at<0)return;
    stamp(p,...pts[at],p.mini?11:16)
   }
  },
  history:{
   still(p,z){for(const y of z.ys)hair(p,z.b.x,y,z.b.x+z.b.w,y,.6,.28);if(z.goal!=null)line(p,z.b.x,z.goal,z.b.x+z.b.w,z.goal,3,.9)},
   live(p,z){
    const c=p.c,{b}=z,small=b.h<110,k=small?.62:1,slip=frames[tick].t*b.w/12; // the grain of the stroke wanders off with the sound it was made for
    // Hemp-fibre strokes: in groups, leaning, soon dry.
    const gap=small?4:5.5;c.beginPath();
    for(const run of z.lines[0]){
     let i=0;
     for(let n=ceil((run[0][0]+slip)/gap);n*gap-slip<run.at(-1)[0];n++){
      const x=n*gap-slip,m=N(n/4.3,171);if(m<.36)continue;
      while(i<run.length-2&&run[i+1][0]<x)i++;
      const y=run[i][1],L=min(z.end-y,b.h*(.05+.3*(m-.3)*(.4+H(n,172)))),t=(.7+1.5*H(n,173))*k,dx=-L*(.3+.18*H(n,174));
      c.moveTo(x-t,y);c.quadraticCurveTo(x-t*.6+dx*.3,y+L*.6,x+dx,y+L);c.quadraticCurveTo(x+t*1.2+dx*.2,y+L*.5,x+t,y);c.closePath()
     }
    }
    c.fillStyle=z.inks[0];c.globalAlpha=.42;c.fill();c.globalAlpha=1;
    for(const run of z.lines[1])if(run.length>4){c.globalAlpha=.3;c.fillStyle=z.inks[1];c.fill(along(run,i=>(3+2.6*N((run[i][0]+slip)/40,176))*k));c.globalAlpha=1;p.stroke(run,z.inks[1],1.3)}
    for(const run of z.lines[0])if(run.length>4){const q=along(run,(i,f)=>(.75+(.5+2.3*N((run[i][0]+slip)/17,177))*f)*k);c.strokeStyle=p.bg;c.lineWidth=2;c.globalAlpha=.6;c.stroke(q);c.globalAlpha=1;c.fillStyle=z.inks[0];c.fill(q)}
    for(const run of z.lines[2]){p.stroke(run,p.bg,3.4,.7);p.stroke(run,z.inks[2],1.4)}
    const end=z.lines[2].at(-1)?.at(-1);if(end)stamp(p,end[0]-(p.mini?3:4),end[1],p.mini?9:12,z.inks[2])
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)hair(p,z.b.x,y,z.b.x+z.b.w,y,.6,.4)},
   live(p,z){z.lines.forEach((pts,l)=>nib(p,pts,p.mini?2.6:4.4,l?p.b:sumi(p)))}
  },
  vu:{
   // Drops that a brush lets fall, larger towards 0 VU.
   still(p,z){for(const t of z.tracks)p.c.drawImage(drops(p,z,t,false),t.x,t.y,t.w,t.h);for(const t of z.tracks)dab(p,t.x+t.w*z.zero,t.y+t.h+2,5)},
   live(p,z){for(const t of z.tracks)if(t.u>0){p.part(drops(p,z,t,true),t,0,t.u);p.line2(t.x+t.w*t.u,t.y-2,t.x+t.w*t.u,t.y+t.h+2,t.v>0?p.hot:sumi(p),1.6)}}
  },
  corr:{
   still(p,z){const y=z.b.y+z.b.h/2;line(p,z.at(-1),y,z.at(1),y,3.6,.75);for(const u of [-1,0,1])dab(p,z.at(u),y+3,5)},
   live(p,z){
    const {big,v}=z,size=min(big.h*.62,big.w*.17),r=min(big.h*.54,big.w*.16),cx=big.x+big.w-r*1.32,cy=big.y+big.h*.5;
    write(p,z.text,big.x,big.y+(big.h-size)/2,size,v<0?p.hot:sumi(p));
    if(!Number.isFinite(v))return;
    // Two carp, L and R. They swim one way while the channels agree, across at 0, and past each other when they oppose.
    [[-1,0,sumi(p)],[1,Math.acos(cmp(v,-1,1)),v<0?p.hot:p.b]].forEach(([e,a,col])=>{
     const c=p.c,fish=p.sprite('carp'+col,r*2,r*2,(g,w)=>{
      const P=q=>q.map(([x,y])=>[w*(.5+x),w*(.5+y)]);
      for(const [q,t,seed] of [[[[.05,-.16],[.15,-.1],[.2,.02]],.07,3],[[[-.05,-.15],[-.14,-.08],[-.17,.03]],.07,8],[[[.01,.2],[-.04,.32],[-.14,.45]],.08,5],[[[.01,.2],[.05,.33],[.12,.47]],.09,9]])brush(g,P(q),w*t,col,{seed,dry:.85,rough:.2,al:.62,wide:u=>.45+.8*u,tail:1.5});
      brush(g,P([[0,-.44],[.025,-.2],[-.025,.06],[.012,.27]]),w*.2,col,{seed:44,dry:.5,rough:.08,nose:.7,tail:.4,wide:u=>.28+.82*sin(PI*min(1,u*.86+.16))**1.3})
     });
     c.save();c.translate(cx+e*r*.42,cy);c.rotate(a);c.drawImage(fish,-r,-r,2*r,2*r);c.restore() // a sprite is sized before the pen is turned
    });
    looks[6].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const y=r.y+r.h*.74;hair(p,r.x,y,r.x+r.w,y,.6,.4);for(let i=0;i<=4;i++)dab(p,r.x+r.w*i/4,y+r.h*.13,4)}},
   live(p,z){
    // 二: a short stroke over a long one, each pressed at its end.
    for(const r of z.rows)if(r.v!=null){
     const h=min(20,r.h*.34),w=r.w*r.v,y=r.y+r.h*.74;if(w<3)continue;
     p.c.drawImage(p.sprite('two'+r.i,220,h,(g,w,h)=>brush(g,[[2,h*.62],[w*.3,h*.45],[w*.7,h*.42],[w-2,h*.56]],h*.8,r.i?p.b:sumi(p),{seed:120+r.i*7,dry:.45,rough:.14,tail:.4,nose:.5,wide:u=>.95-.55*sin(PI*min(1,u*1.06))+.1*u})),r.x,y-h/2,w,h)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,pts,swing,zero}=z,c=p.c,n=pts.length-1;
   // Rain from a pale sky: the wash stands for what the filter takes, and dries before it reaches the stroke.
   const sky=new Path2D(path);sky.lineTo(b.w,zero);sky.lineTo(0,zero);sky.closePath();
   c.fillStyle=p.sheet('sky',0,0,b.w,b.h,(g,w,h)=>{
    const v=g.createLinearGradient(0,zero,0,h);v.addColorStop(0,rgba(p.b,.42));v.addColorStop(.5,rgba(p.b,.26));v.addColorStop(1,rgba(p.b,.18));fill(g,0,0,w,h,v);
    g.globalCompositeOperation='destination-out';g.globalAlpha=.4;g.beginPath();for(let i=0;i<w/5;i++){const X=w*H(i,181),t=.4+2.2*H(i,182)**2,s=h*(.9*H(i,183)-.1),e=h*(.2+.5*H(i,184));g.moveTo(X,s);g.quadraticCurveTo(X+t,s+e/2,X,s+e);g.quadraticCurveTo(X-t,s+e/2,X,s)}g.fill()
   });c.fill(sky);
   c.globalCompositeOperation='destination-out';
   for(const [w,k] of [[70,.35],[34,.75]]){c.strokeStyle=p.tile('rain'+w,0,0,180,b.h,(g,w,h)=>{g.beginPath();for(let i=0;i<w*k*h/60;i++){const X=w*H(i,185),t=.4+1.5*H(i,186)**2,l=24+60*H(i,188),Y=(h+l)*H(i,187)-l;g.moveTo(X-1,Y);g.quadraticCurveTo(X+t,Y+l*.5,X,Y+l);g.quadraticCurveTo(X-t,Y+l*.5,X-1,Y)}g.fillStyle='#000';g.fill()});c.lineWidth=w;c.stroke(path)}
   c.globalCompositeOperation='source-over';
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.b);c.globalAlpha=1}
   const line=along(pts,(i,k)=>(.9+1.5*k*k+1.1*(N(i/41,187)-.4))*min(1,.4+i/14,.3+(n-i)/60));
   c.strokeStyle=p.bg;c.lineWidth=4.5;c.globalAlpha=.8;c.stroke(line);c.globalAlpha=1;c.fillStyle=sumi(p);c.fill(line);
   hair(p,x,y+12,x,b.h,.9,.8);
   stamp(p,x,y,21);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,0,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 function long(l){return {seed:l?37:29,dry:.95,rough:.16,lean:.03,wide:u=>1-.16*u+.07*sin(u*11+l*2),nose:.5,tail:.9}}
 // The number, and beside it the place where the drop of ink opens.
 function drop({big,bare}){
  const room=big.w>big.h*2.1,size=min(big.h*.86,(room&&!bare?big.w*.66:big.w)/span('−88.8')),r=room&&!bare?min(big.h*.6,(big.w-size*span('−88.8'))/2.25):0; // the drop never reaches the number
  return {size,r,seal:cmp(size*.24,9,24),x:big.x+big.w-r*1.15,y:big.y+big.h*.5}
 }
 function drops(p,z,t,wet){
  return p.sprite('drops'+wet+t.l,t.w,t.h,(g,w,h)=>{
   const n=5*max(2,round(w/(h*5.1))); // 0 VU lies at four fifths, between two drops
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,r=min(h*.46,w/n*.46)*min(1,.3+.7*(u/z.zero)**1.2)*(.9+.2*H(i,130+t.l)),x=w*u,y=h/2+(H(i,131+t.l)-.5)*(h*.96-2*r)*.6;
    blot(g,x,y,r,140+i+t.l*20,.12);
    if(wet){g.fillStyle=u>z.zero?p.hot:sumi(p);g.fill()}else{g.fillStyle=rgba(p.b,.2);g.fill();g.lineWidth=.8;g.strokeStyle=rgba(u>z.zero?p.hot:p.b,.6);g.stroke()}
   }
  })
 }
})();

'use strict';
// Ink Landscape. A valley on silk: flat ridges, one behind another, with mist at their feet, and one vermilion sun.
// By night the mist holds the light: the far ridges are pale, the near ones dark, and the sun is a moon.
design(14,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,floor,ceil,hypot,abs}=Math,TAU=PI*2,caps='"Hoefler Text",Baskerville,serif',book='Palatino,"Palatino Linotype",serif';
 const H=(i,s=0)=>{const v=sin(i*91.7+s*217.3+2.3)*27183.41;return v-floor(v)};
 const N=(x,s=0)=>{const i=floor(x),f=x-i,u=f*f*(3-2*f);return H(i,s)*(1-u)+H(i+1,s)*u};
 const rolling={};for(const k of [3,7])rolling[k]=Float32Array.from({length:61},(_,j)=>.8+.4*N(j/2.3,k));
 // The same line for a fill below it: of points closer than the screen shows, the loudest stands for its pair.
 const fine=(pts,b)=>{const q=new Path2D(),n=pts.length,k=n>b.w*1.4?2:1;for(let i=0;i<n;i+=k){const v=k>1&&i+1<n&&pts[i+1][1]<pts[i][1]?pts[i+1]:pts[i];q.lineTo(v[0],v[1])}return q};
 const thin=(p,col,u)=>mixRGB(p.bg,col,u);
 // Four tones of distance: 0 the farthest ridge, 3 the nearest.
 let kept='',range4=[];
 const far=(p,k)=>{
  const id=p.light+p.bg;if(kept!==id){kept=id;range4=[0,1,2,3].map(k=>p.light?thin(p,p.tones[k],[.42,.72,.86,1][k]):[thin(p,p.tones[1],.3),thin(p,p.tones[1],.52),thin(p,p.tones[0],.46),mixRGB(p.bg,tinge('#000000'),.4)][k])}
  return range4[k]
 };
 const mist=p=>p.light?mixRGB(p.bg,tinge('#ffffff'),.35):thin(p,p.tones[1],.2);
 const silk=p=>p.light?mixRGB(p.bg,tinge('#ffffff'),.55):thin(p,p.tones[1],.15);
 const sunR=b=>cmp(b.h*.17,9,40);
 const sunny=p=>p.light?p.hot:mixRGB(p.tones[3],p.bg,.08);
 // A paint that runs from a ridge's own tone at u0 of a box down into the mist at u1.
 const slope=(p,name,b,top,foot,u0,u1)=>p.tile(['slope',name].join(),b.x,b.y,4,b.h,(g,w,h)=>{const v=g.createLinearGradient(0,h*u0,0,h*u1);v.addColorStop(0,top);v.addColorStop(.35,mixRGB(top,foot,.22));v.addColorStop(1,foot);fill(g,0,0,w,h,v)});
 const put=(p,name,x,y,w,h,paint)=>p.c.drawImage(p.sprite(name,w,h,paint),x,y,w,h);
 const flow=(c,q,move)=>{q.forEach(([x,y],i)=>{if(!i)c[move?'moveTo':'lineTo'](x,y);else c.quadraticCurveTo(q[i-1][0],q[i-1][1],(q[i-1][0]+x)/2,(q[i-1][1]+y)/2)});c.lineTo(...q.at(-1))};
 // The skyline of a hill that nobody measured: n points across w, h high.
 const skyline=(w,h,seed,n=24)=>Array.from({length:n+1},(_,i)=>[w*i/n,h*(1-(.25+.75*N(i/4.2,seed))*(.82+.18*N(i/1.3,seed+1)))]);
 const hill=(g,w,h,q,col)=>{g.beginPath();g.moveTo(0,h);g.lineTo(...q[0]);flow(g,q);g.lineTo(w,h);g.closePath();g.fillStyle=col;g.fill()};
 // A mountain pine: a bent trunk and flat pads of needles.
 const pine=(p,w,h,col,lean=1)=>p.sprite(['pine',lean,col].join(),w,h,g=>{
  const X=u=>w*(.5+lean*(.02+.16*sin(u*3.4))*u);g.strokeStyle=g.fillStyle=col;g.lineWidth=max(.8,w*.075);g.beginPath();g.moveTo(X(0),h);for(let u=.2;u<=.9;u+=.1)g.lineTo(X(u),h*(1-u));g.stroke();
  for(const [u,d,r] of [[.4,-.24,.21],[.5,.2,.2],[.68,-.14,.25],[.79,.2,.18],[.92,0,.2]]){const x=X(u)+lean*d*w,y=h*(1-u);g.beginPath();g.ellipse(x,y,w*r,h*.075,-.08*lean,0,TAU);g.fill()}
 });
 const leaf=(g,x,y,len,w,turn)=>{const s=sin(turn),k=-cos(turn),X=x+len*s,Y=y+len*k;g.moveTo(x,y);g.quadraticCurveTo(x+len*.35*s-k*w,y+len*.35*k+s*w,X,Y);g.quadraticCurveTo(x+len*.35*s+k*w,y+len*.35*k-s*w,x,y);g.closePath()};
 // A bamboo stem as long as its track. Its joints lie closer at the foot and at the tip, as they grow.
 const bamboo=(p,w,h,up,lit)=>{
  const c=p.c,L=up?h:w,t=up?w:h,n=max(5,round(L/(t*2.1))),size=Array.from({length:n},(_,i)=>.7+.6*sin(PI*(i+.6)/n)),all=size.reduce((a,b)=>a+b,0);let s=0;
  const part=(a,b,d,e)=>up?[d,L-b,e-d,b-a]:[a,d,b-a,e-d];
  size.forEach((z,i)=>{
   const e=s+L*z/all,mid=(s+e)/2/L,col=p.tone(mid**1.25*.97),a=s+.9,b=e-.9,o=t*.09;
   if(lit){
    c.fillStyle=col;c.beginPath();
    const P=(u,d)=>up?[d,L-u]:[u,d];
    c.moveTo(...P(a,0));c.quadraticCurveTo(...P((a+b)/2,o*2),...P(b,0));c.lineTo(...P(b,t));c.quadraticCurveTo(...P((a+b)/2,t-o*2),...P(a,t));c.closePath();c.fill();
    c.fillStyle=mixRGB(col,p.light?tinge('#000000'):p.bg,p.light?.22:.38);c.beginPath();c.moveTo(...P(a,t*.64));c.quadraticCurveTo(...P((a+b)/2,t*.6),...P(b,t*.64));c.lineTo(...P(b,t));c.quadraticCurveTo(...P((a+b)/2,t-o*2),...P(a,t));c.closePath();c.fill();
    c.fillStyle=mixRGB(col,p.light?tinge('#ffffff'):p.ink,.45);c.fillRect(...part(a,min(b,a+max(1.2,t*.09)),0,t))
   }else{
    c.fillStyle=thin(p,p.tones[1],p.light?.26:.2);c.beginPath();const P=(u,d)=>up?[d,L-u]:[u,d];
    c.moveTo(...P(a,0));c.quadraticCurveTo(...P((a+b)/2,o*2),...P(b,0));c.lineTo(...P(b,t));c.quadraticCurveTo(...P((a+b)/2,t-o*2),...P(a,t));c.closePath();c.fill()
   }
   s=e
  });
  return size
 };
 // A steep rock with its summit in the middle of the top edge, one side in the light.
 const rock=(p,g,w,h,seed,lit,shade,fog=.42)=>{
  const side=e=>{const q=[[w/2,0]];for(let i=1;i<=9;i++){const u=i/9;q.push([w/2+e*w/2*(.1+.9*u**1.35)*(.8+.34*N(i*.9,seed+e)*(1-u*.6))*(u<1?1:1/(.8+.14*N(8.1,seed+e))),h*u])}return q};
  const L=side(-1),R=side(1),C=L.map(([,y],i)=>[w*(.5+.13*(N(i*.8,seed+5)-.42)*min(1,i/2)),y]);
  polygon(g,[...L,...C.slice().reverse()],lit);polygon(g,[...R,...C.slice().reverse()],shade);
  g.fillStyle=shade;g.beginPath();
  for(let i=2;i<7;i+=2){const [x,y]=C[i],d=(x-L[i][0])*(.35+.4*H(i,seed));g.moveTo(x,y-h*.05);g.lineTo(x-d,y+h*.1);g.lineTo(x-d*.2,y+h*.09);g.lineTo(x,y+h*.13);g.closePath()}g.fill();
  const v=g.createLinearGradient(0,h*(1-fog),0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.94)');
  g.globalCompositeOperation='destination-out';fill(g,0,0,w,h,v);g.globalCompositeOperation='source-over'
 };
 const hair=(p,x,y,X,Y,w=1,al=.5)=>p.line2(x,y,X,Y,p.sub,w,al);
 const rules=(p,b,ys)=>{for(const y of ys)p.line2(b.x,y,b.x+b.w,y,p.sub,.7,.24)};
 // The weave of the silk, over a whole cell s or over one place in it.
 const weave=(p,s,x=s.x,y=s.y,w=s.w,h=s.h)=>{p.c.globalAlpha=p.light?.028:.03;fill(p.c,x,y,w,h,p.tile('weave',s.x,s.y,3,3,(g,w)=>{fill(g,0,0,w,1,p.ink);fill(g,0,0,.8,w,p.ink)}));p.c.globalAlpha=1};
 // Footholds on the axis: a small stone for every labelled place.
 const stone=(p,x,y,s=1)=>{const c=p.c;c.globalAlpha=.75;c.fillStyle=p.sub;c.beginPath();c.moveTo(x-2.4*s,y+2.6*s);c.lineTo(x-1.2*s,y);c.lineTo(x+1.1*s,y+.2);c.lineTo(x+2.4*s,y+2.6*s);c.closePath();c.fill();c.globalAlpha=1};
 const bird=(p,x,y,s,col=p.ink)=>{const c=p.c;c.beginPath();c.moveTo(x-s,y-s*.42);c.quadraticCurveTo(x-s*.35,y-s*.5,x,y);c.quadraticCurveTo(x+s*.35,y-s*.5,x+s,y-s*.42);c.lineWidth=max(1.1,s*.24);c.strokeStyle=col;c.stroke()};
 return {
  type:{title:[caps,400,1.06,1.8],digit:[book,400,1.06,1.8],note:[book,400,1.02,.2],figure:[book,400,1,-.5],read:[book,400,1.12,.1]},
  paper:weave,
  title(p,v,x,y,size){
   // The capitals come with hanging figures: the 3 of "3D" is taken from the book face, so that it stands on the line.
   if(v[0]==='3'){p.text('3',x,y,size,p.ink,'left','digit');x+=p.wide('3',size,'digit');v=v.slice(1)}
   p.text(v,x,y,size,p.ink,'left','title')
  },
  freq:{
   // The sun has its place in the sky. Where the loudest peak is shown alone it stands behind that: its middle is the peak,
   // or as high as it can stand whole.
   still(p,{b,end,xs,ys,strong}){if(strong!==1)p.disc(b.x+b.w*.8,b.y+max(b.h*.2,sunR(b)),sunR(b),sunny(p));rules(p,b,ys.map(q=>q.y));for(const q of xs)stone(p,q.x,end+1)},
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(pts){
     if(z.top){const R=sunR(b);p.disc(cmp(z.top[0],b.x+R,b.x+b.w-R),max(z.top[1],b.y+R),R,sunny(p))}
     const M=mist(p),range=(q,paint)=>{c.beginPath();c.moveTo(b.x,end);flow(c,q);c.lineTo(b.x+b.w,end);c.closePath();c.fillStyle=paint;c.fill()};
     // The mean of what lies in each stretch, so that single tones do not lift the hills above the floor between them.
     const n=cmp(round(b.w/16),14,44),sum=new Float32Array(n),L=pts.length;for(let k=0,i=0;k<n;k++){const from=i,to=round(L*(k+1)/n);let v=0;for(;i<to;i++)v+=pts[i][1];sum[k]=v/max(1,to-from)}
     const calm=Array.from({length:n},(_,i)=>{let v=0,w=0;for(let j=max(0,i-2);j<=min(n-1,i+2);j++){const k=3-abs(i-j);v+=sum[j]*k;w+=k}return [b.x+b.w*(i?i<n-1?(i+.5)/n:1:0),v/w]});
     const low=(k,s,seed)=>{const o=[];for(let i=0;i<calm.length;i+=k){const j=min(calm.length-1,i);o.push([calm[j][0],end-(end-calm[j][1])*s*rolling[seed][j]])}if(o.at(-1)[0]<b.x+b.w)o.push([b.x+b.w,o.at(-1)[1]]);return o};
     // Far behind, seen only between the peaks of a large cell.
     if(!m)range(calm,far(p,0));
     const line=new Path2D();for(let i=0;i<pts.length;i++)line.lineTo(pts[i][0],pts[i][1]);
     const body=fine(pts,b);body.lineTo(b.x+b.w,end);body.lineTo(b.x,end);body.closePath();c.fillStyle=slope(p,'main',b,far(p,1),M,.1,.92);c.fill(body);
     range(low(1,.62,3),slope(p,'mid',b,far(p,2),mixRGB(far(p,2),M,.86),.42,1));
     const near=low(2,.36,7);range(near,slope(p,'near',b,far(p,3),mixRGB(far(p,3),M,p.light?.62:.5),.68,1.05));
     const s=cmp(min(b.h*.12,b.w*.11),7,24),trees=[-1,1].map(e=>pine(p,s,s*1.25,far(p,3),e));
     for(const [u,k,e] of [[.045,.8,1],[.075,1.1,-1],[.905,.75,1],[.935,1.05,-1]]){
      const X=b.x+b.w*u;let i=1;while(i<near.length-1&&near[i][0]<X)i++;
      const f=(X-near[i-1][0])/(near[i][0]-near[i-1][0]),y=near[i-1][1]+(near[i][1]-near[i-1][1])*f;const S=s*k*fit((end-y)/(b.h*.08));if(S>2&&b.h>60)c.drawImage(trees[e>0?1:0],X-S/2,y-S*1.25+2,S,S*1.25)
     }
     if(z.hold)for(const q of z.hold)p.stroke(q,p.sub,.9,.6);
     c.strokeStyle=z.paint||p.ink;c.lineWidth=m?1.05:1.3;c.stroke(line)
    }
    if(z.other){p.stroke(z.other,p.bg,3.4,.7);p.stroke(z.other,p.b,1.5)}
   },
   // Moss dots on a peak, as a brush sets them.
   sign(p,{at:[x,y],alone}){if(!alone){const r=p.mini?2:3;p.disc(x,y-r*2.1,r,p.hot);p.disc(x-r*1.5,y-r*.2,r*.8,p.hot);p.disc(x+r*1.6,y,r*.7,p.hot)}}
  },
  space:{ring:false,get rim(){return state.scope===1?.1:.045},mark:.86,
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c;
    g.marks=g.marks.filter(([v,i])=>v!=='MONO'||g.at(i,1.05+(p.mini?8:11)/r)[1]>g.y+(p.mini?32:g.bare?0:34)); // no room under the buttons
    if(plane){
     // A paper window set on its corner. The inner edge of its frame is the limit: beyond it nothing can sound.
     const square=(d,col,w,al=1)=>{c.beginPath();c.moveTo(cx,cy-d);c.lineTo(cx+d,cy);c.lineTo(cx,cy+d);c.lineTo(cx-d,cy);c.closePath();if(w){c.globalAlpha=al;c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1}else{c.fillStyle=col;c.fill()}};
     const wood=p.light?p.tones[2]:mixRGB(p.tones[0],p.bg,.12),dark=p.light?p.tones[3]:mixRGB(p.tones[0],p.bg,.52),bar=max(1.2,r*.022),T=r*.1;
     square(r+T,wood);square(r,silk(p));
     // The lower rails lie in their own shade; the joints are mitred.
     c.beginPath();c.moveTo(cx-r-T,cy);c.lineTo(cx,cy+r+T);c.lineTo(cx+r+T,cy);c.lineTo(cx+r,cy);c.lineTo(cx,cy+r);c.lineTo(cx-r,cy);c.closePath();c.fillStyle=dark;c.fill();
     for(const [e,f] of [[0,-1],[1,0],[0,1],[-1,0]])p.line2(cx+e*r,cy+f*r,cx+e*(r+T),cy+f*(r+T),p.bg,max(.7,r*.008),.8);
     // Lattice: thin bars that leave the middle of the paper free. The two diagonals of the cross are L and R.
     c.beginPath();const P=(a,b)=>[cx+(a-b)*r/2,cy+(a+b)*r/2],go=(a,b,A,B)=>{c.moveTo(...P(a,b));c.lineTo(...P(A,B))};
     for(const k of [-1,1]){go(-1,.7*k,1,.7*k);go(.7*k,-1,.7*k,1);for(const j of [-1,1]){go(.35*j,k,.35*j,.7*k);go(k,.35*j,.7*k,.35*j)}}
     for(const [a,b] of [[0,1],[1,0]])for(const k of [-1,1])go(a*k,b*k,a*k*.7,b*k*.7);
     c.lineWidth=bar;c.strokeStyle=thin(p,p.tones[0],p.light?.62:.6);c.lineCap='butt';c.stroke();c.lineCap='round';
     c.beginPath();go(0,-.7,0,.7);go(-.7,0,.7,0);c.moveTo(cx,cy-r*.7);c.lineTo(cx,cy+r*.7);c.moveTo(cx-r*.7,cy);c.lineTo(cx+r*.7,cy);c.lineWidth=.8;c.strokeStyle=p.sub;c.globalAlpha=.42;c.stroke();c.globalAlpha=1;
     return
    }
    // The fan: 24 folds of 7.5 degrees, so L, mono and R each lie on a fold.
    const I=reach(g),at=(i,u)=>g.at(i,I+(1-I)*u),n=24,foot=I||.05;
    for(let k=0;k<n;k++){
     const a=180*k/n,b=a+180/n,P=(i,R)=>[cx+R*r*sin((i-90)*PI/180),cy-R*r*cos((i-90)*PI/180)];
     c.beginPath();c.moveTo(...P(a,foot));c.lineTo(...P(a,k%2?1.012:1.045));c.lineTo(...P(b,k%2?1.045:1.012));c.lineTo(...P(b,foot));c.arc(cx,cy,r*foot,PI+b*PI/180,PI+a*PI/180,true);c.closePath();
     c.fillStyle=k%2?silk(p):mixRGB(silk(p),p.tones[1],p.light?.17:.11);c.fill()
    }
    for(const u of [.25,.5,.75]){c.beginPath();for(let i=0;i<=180;i+=3)c.lineTo(...at(i,u));c.lineWidth=.8;c.strokeStyle=p.sub;c.globalAlpha=.34;c.stroke();c.globalAlpha=1}
    p.stroke(Array.from({length:n+1},(_,k)=>g.at(180*k/n,k%2?1.012:1.045)),p.light?p.tones[2]:p.tones[1],max(1.2,r*.014));if(I)p.ring(cx,cy,r*.2,p.light?p.tones[2]:p.tones[1],1,.8,PI,TAU);
    // Bare ribs from the rivet to the paper, a heavy one at each side.
    for(let k=0;k<=n;k+=2){const [x,y]=g.at(180*k/n,k%n?foot:1.045);p.line2(cx,cy,x,y,p.light?p.tones[3]:p.tones[1],k%n?max(1,r*.012):max(2,r*.03))}
    p.disc(cx,cy,max(2.4,r*.034),p.light?tinge('#a67c2e'):tinge('#d6b465')) // brass, not red: a red disc with ribs around it would read as a rising sun
   },
   live(p,g,body,edge){
    // Painted on the paper: the measured outline is the farthest ridge, nearer ones stand in front of it.
    const c=p.c,I=.2;
    c.fillStyle=p.light?far(p,1):thin(p,p.tones[1],.62);const path=painted(g,body,I);c.fill(path);
    c.fillStyle=p.light?far(p,2):thin(p,p.tones[1],.36);c.fill(painted(g,body,I,.68));
    c.fillStyle=p.light?far(p,3):far(p,3);c.fill(painted(g,body,I,.36));
    if(edge){c.strokeStyle=p.sub;c.lineWidth=.9;c.globalAlpha=.85;c.stroke(painted(g,edge,I));c.globalAlpha=1}
    c.strokeStyle=p.ink;c.lineWidth=p.mini?.9:1.2;c.stroke(path)
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.6:1.1;
    if(past){c.globalAlpha=.4;c.strokeStyle=p.tones[0];p.spokes(g,past,edge,k,.2);c.stroke();c.globalAlpha=1}
    c.strokeStyle=p.halo('ray',g,0,.1);p.spokes(g,body,null,k,.2);c.stroke();c.strokeStyle=p.b;p.spokes(g,edge,body,k,.2);c.stroke()
   },
   dots(p,g,spots,layers){
    // Mi dots: short level dabs that build a hill out of nothing else.
    const c=p.c,d=g.r>90?1.7:1.2;c.lineCap='round';c.lineWidth=d*1.05;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;c.beginPath();p.spread(g,spots,q,d*(now?1.7:2.4),(x,y)=>{c.moveTo(x-d,y);c.lineTo(x+d,y)});
     c.globalAlpha=now?1:q.age*.8;c.strokeStyle=now?p.light&&g.plane?p.tones[3]:p.tones[2]:p.tones[0];c.stroke()
    });c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.95:q.age*.7;c.lineWidth=now?1:.8;c.strokeStyle=now?p.a:p.tones[0];c.stroke()
    });p.c.globalAlpha=1
   }
  },
  slider:{
   // A thin cane with a joint at every quarter, and a leaf laid across it at the value.
   still(p,q){const up=q.x0===q.x1,L=abs(up?q.y1-q.y0:q.x1-q.x0),w=p.mini?2.6:3.6;if(L<4)return;for(let i=0;i<4;i++){const a=L*i/4+.7,b=L*(i+1)/4-.7;p.box(...rail(q,up,a,b,w),thin(p,p.tones[1],p.light?.42:.36),1)}for(const u of [0,.25,.5,.75,1]){const k=w+(u===.5?5:2);p.box(...rail(q,up,L*u-.7,L*u+.7,k),p.light?p.tones[2]:p.tones[1],.6)}},
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const up=q.x0===q.x1,L=abs(up?q.y1-q.y0:q.x1-q.x0),u=(v+1)/2,w=p.mini?2.6:3.6,bad=q.kind==='corr'&&v<0,col=bad?p.hot:p.ink,l=p.mini?13:17,d=p.mini?4.6:6;
    if(q.kind==='corr'&&abs(v)*L>3)p.box(...rail(q,up,L*min(u,.5)+(v<0?0:1),L*max(u,.5)-(v<0?1:0),w),bad?p.hot:p.a,1);
    const [x,y]=[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],W=up?l:d+2,H=up?d+2:l;
    put(p,'mark'+up+bad,x-W/2,y-H/2,W,H,g=>{g.beginPath();up?leaf(g,.5,H/2,l-1,d,PI/2):leaf(g,W/2,.5,l-1,d,PI);g.lineWidth=2;g.strokeStyle=p.bg;g.stroke();g.fillStyle=col;g.fill()})
   }
  },
  flow:{
   still(){},
   live(p,z){
    // Above the water a ridge, below it the ridge again, broken by still water.
    const b={x:z.x0,y:z.top,w:z.len,h:z.end-z.top},hh=b.h/2,M=mist(p);
    const scene=k=>p.tile('lake'+k,b.x,b.y,4,b.h,(g,w)=>{
     const top=k?(p.light?far(p,3):thin(p,p.tones[0],.8)):(p.light?far(p,1):thin(p,p.tones[2],.84));
     for(let l=0;l<2;l++){
      const y=hh*(l+.5),a=z.amp;let v=g.createLinearGradient(0,y-a,0,y);v.addColorStop(0,top);v.addColorStop(.5,top);v.addColorStop(1,mixRGB(top,M,k?.35:.6));fill(g,0,y-hh/2,w,hh/2,v);
      for(let s=0,d=0;d<hh/2;s++){const t=max(1,1.1+s*.42),gap=.7+s*.12;fill(g,0,y+d,w,min(t,hh/2-d),mixRGB(top,p.bg,.25+.3*fit(d/a)));d+=t+gap}
     }
    });
    const near=scene(1),back=scene(0);
    z.strip('lake',o=>{for(const [paint,gain] of [[back,1],[near,.52]]){p.c.beginPath();z.contour(o,0,gain);z.contour(o,1,gain);p.c.fillStyle=paint;p.c.fill()}}).show();
    for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.light?p.tones[3]:p.ink,.9,.6)
   }
  },
  gram:{
   // A handscroll that is being unrolled: the present is at the right rod.
   still(p,z){for(const x of [z.b.x-5,z.b.x+z.b.w+5])rod(p,x,z.b.y,x,z.b.y+z.b.h+3,p.mini?3:4.5)},
   live(p,z){
    const t=p.tones,s=p.light?[silk(p),thin(p,t[0],.42),t[1],t[2],t[3]]:[thin(p,tinge('#000000'),.2),thin(p,t[0],.5),t[1],t[2],t[3]];z.raster(z.b,s,0,0)
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/24),4,7),m=cmp(round(b.w/8),20,64),rise=b.h*.5,M=mist(p);
    p.disc(b.x+b.w*.8,b.y+b.h*.2,min(b.h*.13,b.w*.09),sunny(p));
    for(const row of z.rows(n)){
     const u=row.u,y=b.y+rise+(b.h-rise)*u,q=[];
     for(let i=0;i<m;i++){let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,row.v(k));q.push([b.x+b.w*i/(m-1),y-v*rise*.95])}
     const col=p.light?mixRGB(far(p,0),far(p,3),u**1.4):mixRGB(far(p,1),far(p,3),u*.85);
     c.beginPath();c.moveTo(b.x,y+(b.h-rise)/n+2);flow(c,q);c.lineTo(b.x+b.w,y+(b.h-rise)/n+2);c.closePath();
     c.fillStyle=slope(p,['fall',row.j,n].join(),{x:b.x,y:y-rise,w:4,h:rise+(b.h-rise)/n+2},col,mixRGB(col,M,.8),.25,1);c.fill();
     if(!p.light){c.beginPath();flow(c,q,true);c.strokeStyle=thin(p,p.tones[2],.25+.4*u);c.lineWidth=.9;c.lineCap='butt';c.stroke();c.lineCap='round'}
    }
   }
  },
  vol:{
   still(p,z){
    for(const t of z.tracks){
     put(p,'cane0'+z.up,t.x,t.y,t.w,t.h,(g,w,h)=>bamboo(p,w,h,z.up,false));
     z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?7:9),t.y+t.h/2,p.mini?10:12,p.sub,'right')
    }
    const [a,b]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up){p.text(num(db,0),a.x-7,a.y+a.h*(1-u),9.5,p.sub,'right');p.disc(a.x-3,a.y+a.h*(1-u),1.1,p.sub,.85)}
     else if(a.w>120){for(const t of z.tracks)p.disc(t.x+t.w*u,t.y+t.h+3.6,1.1,p.sub,.85);if(!p.mini&&!z.bare&&a.w>190&&[0,-6,-12,-24,-48].includes(db)&&b.y+b.h+18<z.y+z.h)p.text(num(db,0),b.x+b.w*u,b.y+b.h+14,10,p.sub,'center')}
    }
   },
   live(p,z){
    const [a,e]=z.tracks,{w:W,h:H0}=a,cane=p.sprite('cane1'+z.up,W,H0,(g,w,h)=>bamboo(p,w,h,z.up,true));
    for(const t of z.tracks){
     p.part(cane,t,t.body,t.peak,z.up,.42);p.part(cane,t,0,t.body,z.up);
     if(t.hold>0){
      // A leaf across the stem marks the highest peak of the last second. It never reaches the other stem.
      const u=min(1,t.hold),q=z.up?t.w:t.h,L=min(q*1.5+5,(z.up?e.x-a.x:e.y-a.y)-5),w=max(5,min(q*.42,(z.up?t.h:t.w)*.06)),col=t.hold>z.hot?p.hot:p.ink;
      if(z.up)put(p,'leaf'+col,t.x+t.w/2-L/2,t.y+t.h*(1-u)-w/2,L,w,g=>{g.beginPath();leaf(g,0,w/2,L,w*.86,PI/2);g.fillStyle=col;g.fill()});
      else put(p,'leaf'+col,t.x+t.w*u-w/2,t.y+t.h/2-L/2,w,L,g=>{g.beginPath();leaf(g,w/2,0,L,w*.86,PI);g.fillStyle=col;g.fill()})
     }
    }
   }
  },
  loud:{
   still(p,z){
    const f=hanging(p,z);
    p.box(f.x,f.y,f.w,f.h,silk(p));const k=max(2,f.h*.07);
    for(const y of [f.y,f.y+f.h-k])p.box(f.x,y,f.w,k,p.light?thin(p,p.tones[1],.45):thin(p,p.tones[1],.3));
    if(f.cord){const c=p.c,m=f.x+f.w/2;p.stroke([[m-f.w*.14,f.y-1],[m,f.y-f.cord],[m+f.w*.14,f.y-1]],p.sub,1,.8);p.disc(m,f.y-f.cord,1.6,p.sub)}
    for(const y of [f.y,f.y+f.h])rod(p,f.x-5,y,f.x+f.w+5,y,max(3,min(5,f.h*.07)));
    if(z.goal!=null&&f.sun){const y=f.at(z.goal);for(const e of [0,1])p.line2(f.sx+e*(f.sw-7),y,f.sx+e*(f.sw-7)+7,y,p.hot,1.6)}
   },
   live(p,z){
    const f=hanging(p,z);
    if(f.sun){
     const c=p.c;if(z.now>0){c.save();clipBox(c,{x:f.sx,y:f.y,w:f.sw,h:f.h*.92});p.disc(f.sx+f.sw/2,f.at(z.now),f.sun,sunny(p));c.restore()}
     // The hills the sun rises from. They are painted after it.
     const h=f.h*.42;put(p,'home',f.sx,f.y+f.h-h-2,f.sw,h,(g,w,h)=>{hill(g,w,h,skyline(w,h*.95,21),far(p,p.light?0:1));hill(g,w,h,skyline(w,h*.62,27).map(([x,y])=>[x,y+h*.38]),far(p,2));g.globalCompositeOperation='destination-out';for(const e of [0,1]){const v=g.createLinearGradient(e*w,0,e?w*.72:w*.28,0);v.addColorStop(0,'#000');v.addColorStop(1,'rgba(0,0,0,0)');fill(g,0,0,w,h,v)}})
    }
    p.text(z.value,f.tx,f.y+f.h*.53,f.size,p.ink,f.sun?'left':'center','figure')
   }
  },
  towers:{
   still(p,z){
    rules(p,z.b,z.ys.map(q=>q.y));
    for(const q of z.cols)if(q.lo!=null&&q.hi!=null){
     // The target is a bank of mist between two exact lines.
     const w=q.w*1.3,h=max(3,q.lo-q.hi),n=max(1,round(h/9));
     for(let i=0;i<n;i++){const a=w*.16*H(i,q.i+40),b=w*.16*H(i,q.i+50);p.box(q.x-w/2+a,q.hi+h*(i+.12)/n,w-a-b,h*.76/n,p.b,99,.3)}
     for(const y of [q.lo,q.hi])p.line2(q.x-w/2,y,q.x+w/2,y,p.b,1.1,.85)
    }
   },
   live(p,z){
    const under=q=>{const y=q.cap;if(q.text&&(q.hi!=null&&y+8>q.hi&&y-8<q.lo||z.ys.some(l=>abs(l.y-y)<7))){p.box(q.x-18,y-7,36,14,p.bg,3);weave(p,z,q.x-18,y-7,36,14)}};z.cols.forEach(under); // the reading stands clear of the target and of the scale
    const n=z.cols.length,gap=z.b.w/n;
    // Far, middle and near: the lows stand in front.
    for(let i=n-1;i>=0;i--){
     const q=z.cols[i];if(!(q.v>.004))continue;
     const k=n===3?i:1,w=min(gap*[1.28,1.12,.98][k],z.b.h*1.25),tall=z.b.h*max(.2,ceil(q.v*5)/5),hue=q.out?[p.hot,mixRGB(p.hot,p.light?tinge('#000000'):p.bg,.32)]:p.light?[[far(p,2),far(p,3)],[thin(p,p.tones[1],.82),thin(p,p.tones[2],.86)],[thin(p,p.tones[0],.7),thin(p,p.tones[1],.72)]][k]:[[p.tones[2],thin(p,p.tones[1],.5)],[thin(p,p.tones[2],.66),thin(p,p.tones[1],.36)],[thin(p,p.tones[2],.44),thin(p,p.tones[1],.26)]][k];
     p.c.drawImage(p.sprite('rock'+i+q.out,w,tall,(g,w,h)=>rock(p,g,w,h,200+i*13,...hue)),q.x-w/2,q.y,w,z.end-q.y)
    }
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)bird(p,q.x,q.hold,p.mini?5:6.5,p.hot)
   }
  },
  tone:{
   still(p,z){
    const {b,band}=z;for(const x of z.xs)stone(p,x,z.end+1);
    rules(p,b,z.ys);if(!band)return;
    // The sky inside the target is clear, its two limits are drawn through.
    p.stroke(band.hi,p.b,1,.5);p.stroke(band.lo,p.b,1,.5)
   },
   live(p,z){
    const {b,end,pts,out,band}=z,c=p.c,x1=b.x+b.w,M=mist(p);
    const line=new Path2D();for(const q of pts)line.lineTo(...q);
    const land=new Path2D();for(let i=0;i<181;i+=p.mini?2:1)land.lineTo(...pts[i]);land.lineTo(x1,end);land.lineTo(b.x,end);land.closePath();
    c.fillStyle=slope(p,'crest',b,far(p,1),mixRGB(far(p,1),M,.5),.1,1);c.fill(land);
    // Two nearer slopes that only follow the ridge from afar.
    const low=(n,k,drop,seed)=>{const q=[];for(let i=0;i<=n;i++){const m=180*i/n;let s=0,w=0;for(let j=max(0,ceil(m-k));j<=min(180,m+k);j++){s+=pts[j][1];w++}q.push([b.x+b.w*i/n,min(end,s/w+(end-s/w)*(drop+.2*(N(i*.9,seed)-.5)))])}return q};
    [[15,9,.36,3,far(p,2)],[9,16,.68,8,far(p,3)]].forEach(([n,k,drop,seed,col],i)=>{c.beginPath();c.moveTo(b.x,end);flow(c,low(n,k,drop,seed));c.lineTo(x1,end);c.closePath();c.fillStyle=slope(p,'slope'+i,b,col,mixRGB(col,M,.5),.45+.2*i,1);c.fill()});
    if(band){
     // The mist is the target: what rises out of it is too much, a valley that falls short of it too little.
     p.c.drawImage(veil(p,z),b.x,b.y,b.w,b.h);
     // There a sun stands behind the ridge, at the farthest place of its part, and grows with the distance.
     const off=k=>abs(pts[k][1]-(out[k]>0?band.hi:band.lo)[k][1]),sky=new Path2D(line);sky.lineTo(x1,b.y-9);sky.lineTo(b.x,b.y-9);sky.closePath();
     c.save();c.clip(sky);c.beginPath();
     for(let i=0;i<=180;i++)if(out[i]){let k=i;for(;out[i+1]===out[k];i++)if(off(i+1)>off(k))k=i+1;const [x,y]=pts[k],r=min(b.h*.17,3+off(k)*.75,y-b.y,max(6,x1-x),max(6,x-b.x));if(off(k)>1.5&&r>0){c.moveTo(x+r,y);c.arc(x,y,r,0,TAU)}}
     c.fillStyle=p.hot;c.fill();c.restore()
    }
    else{
     // Without a target the mist lies at the heights that the scale names.
     c.fillStyle=p.sheet('levels',b.x,b.y,b.w,b.h,(g,w,h)=>{g.fillStyle=p.light?rgba(mixRGB(p.bg,tinge('#ffffff'),.6),.62):rgba(p.ink,.17);z.ys.forEach((Y,j)=>{for(let i=0;i<4;i++){g.beginPath();const t=h*(.034+.03*H(i,j+116));bank(g,w*(.27*i-.12+.1*H(i,j+110)),Y-b.y-t*.6,w*(.26+.2*H(i,j+113)),t,i+j*9);g.fill()}})});c.fill(land)
    }
    if(!p.mini){c.strokeStyle=p.bg;c.lineWidth=4;c.globalAlpha=.55;c.stroke(line);c.globalAlpha=1}c.strokeStyle=p.ink;c.lineWidth=p.mini?1.5:1.9;c.stroke(line);
    // The part of the ridge outside the mist is vermilion.
    if(band){c.beginPath();for(let i=1;i<=180;i++)if(out[i]&&out[i-1]){c.moveTo(...pts[i-1]);c.lineTo(...pts[i])}c.strokeStyle=p.hot;c.lineWidth=p.mini?2:2.6;c.stroke()}
   }
  },
  history:{
   // A folding screen of six leaves, two seconds each.
   still(p,z){
    const {b}=z,c=p.c,n=6,w=b.w/n,k=min(5,b.h*.035),y0=b.y-1,y1=z.end+1;
    for(let i=0;i<n;i++){
     const x=b.x+w*i,e=i%2,q=[[x,y0+(e?0:k)],[x+w,y0+(e?k:0)],[x+w,y1],[x,y1]];
     polygon(c,q,e?silk(p):mixRGB(silk(p),p.tones[1],p.light?.16:.1));
     const t=max(2,b.h*.035);polygon(c,[q[0],q[1],[q[1][0],q[1][1]+t],[q[0][0],q[0][1]+t]],p.light?thin(p,p.tones[1],e?.5:.62):thin(p,p.tones[1],e?.4:.3))
    }
    rules(p,b,z.ys.slice(1));
    if(z.goal!=null){c.setLineDash([7,4]);p.line2(b.x,z.goal,b.x+b.w,z.goal,p.hot,1,.85);c.setLineDash([])}
   },
   live(p,z){
    const c=p.c,{b,end}=z,M=p.light?silk(p):thin(p,p.tones[1],.2),slip=frames[tick].t*b.w/12; // hills and pines wander off with the time they stand in
    const run=z.lines[0].at(-1);
    if(run?.length>1){
     // Far, farther, farthest: the crest is the reading, the other two follow it loosely.
     const ridge=(step,k,drop,seed)=>{
      const q=[];let j=0,s=run[0][1];
      const y=x=>{while(j<run.length-1&&run[j+1][0]<x)j++;return run[j][1]};
      for(let g=ceil((run[0][0]+slip)/step);g*step-slip<run.at(-1)[0];g++){const x=g*step-slip,v=y(x);s+=(v-s)*k;q.push([x,min(end,s+(end-s)*(drop+.24*(N(g*.83,seed)-.5)))])}
      return [[run[0][0],q[0]?.[1]??end],...q,[run.at(-1)[0],q.at(-1)?.[1]??end]]
     };
     const land=(q,col,soft)=>{c.beginPath();c.moveTo(q[0][0],end);soft?flow(c,q):p.trace(q,false);c.lineTo(q.at(-1)[0],end);c.closePath();c.fillStyle=col;c.fill()};
     const tone=k=>p.light?mixRGB(silk(p),p.tones[k],[.5,.62,.6][k]):[thin(p,p.tones[1],.72),thin(p,p.tones[1],.42),mixRGB(p.bg,tinge('#000000'),.3)][k];
     for(const q of z.lines[0])if(q.length>1)land(q,slope(p,'days',b,tone(0),M,.2,.8));
     land(ridge(b.w/13,.55,.34,31),slope(p,'days1',b,tone(1),M,.42,.95),true);
     const near=ridge(b.w/9,.5,.64,37);land(near,slope(p,'days2',b,tone(2),M,.68,1.04),true);
     const s=min(b.h*.13,22);if(b.h>110)for(let i=1;i<near.length-1;i++){const g=round((near[i][0]+slip)/(b.w/9));if(H(g,39)>.3)continue;const S=s*(.75+.35*H(g,40));c.drawImage(pine(p,s,s*1.25,p.light?p.tones[2]:mixRGB(p.bg,tinge('#000000'),.25),g%2?1:-1),near[i][0]-S/2,near[i][1]*.75+(near[i-1][1]+near[i+1][1])/8-S*1.25+3,S,S*1.25)}
    }
    for(const q of z.lines[0])p.stroke(q,z.inks[0],p.mini?1.2:1.6);
    for(const q of z.lines[1]){p.stroke(q,silk(p),3.6,.6);p.stroke(q,z.inks[1],1.5)}
    for(const q of z.lines[2]){p.stroke(q,silk(p),3.2,.6);p.stroke(q,z.inks[2],1.2)}
    const sun=z.lines[2].at(-1)?.at(-1),d=cmp(b.h*.05,4,9);if(sun)p.disc(sun[0]-d*.4,sun[1],d,z.inks[2])
   }
  },
  scope:{
   // Hills above the water line, and what the water makes of them below it.
   still(p,z){for(const y of z.lanes)hair(p,z.b.x,y,z.b.x+z.b.w,y,.7,.4)},
   live(p,z){
    z.lines.forEach((pts,l)=>{
     const c=p.c,y0=z.lanes[l],col=l?p.b:p.a,a=z.amp;
     c.beginPath();c.moveTo(pts[0][0],y0);p.trace(pts,false);c.lineTo(pts.at(-1)[0],y0);c.closePath();
     c.fillStyle=p.tile('shore'+l,z.b.x,y0-a,4,2*a,(g,w)=>{
      const top=thin(p,col,p.light?.62:.58),v=g.createLinearGradient(0,0,0,a);v.addColorStop(0,top);v.addColorStop(1,thin(p,col,.2));fill(g,0,0,w,a,v);
      for(let d=1.6,i=0;d<a;i++){const t=max(.8,a*.075-i*.1);fill(g,0,a+d,w,t,thin(p,col,.46-.3*d/a));d+=t+a*(.035+.012*i)}
     });c.fill();p.stroke(pts,col,p.mini?1.4:1.8)
    })
   }
  },
  vu:{
   // One long range for each channel. Its summit stands at 0 VU, and the sun wanders over it as far as the value.
   layout(p,z){const hh=(z.foot-z.y-(p.mini?22:32))/2;z.tracks.forEach((t,l)=>{t.h=max(8,hh*(p.mini?.8:.76));t.y=z.y+(p.mini?22:32)+hh*(l+1)-t.h-(p.mini?1:3)})},
   still(p,z){
    for(const t of z.tracks){
     p.c.drawImage(range(p,z,t,false),t.x,t.y,t.w,t.h);const y=t.y+t.h;hair(p,t.x,y,t.x+t.w,y,1,.55);
     for(const v of z.marks)p.line2(t.x+t.w*z.at(v),y,t.x+t.w*z.at(v),y+(v?3:5),v>0?p.hot:p.sub,1.1,.85)
    }
   },
   live(p,z){
    for(const t of z.tracks)if(t.u>0){
     const x=t.x+t.w*t.u,R=t.h*.17,y=t.y+t.h-t.h*(.8*rise(t.u/z.zero));
     p.disc(x,max(t.y+R,y),R,t.v>0?p.hot:p.light?p.tones[2]:sunny(p));if(!(t.v>0)&&p.light)p.disc(x,max(t.y+R,y),R-1.4,silk(p)); // a pale moon by day, the red sun only above 0
     p.part(range(p,z,t,true),t,0,t.u);p.line2(x,min(t.y+t.h-3,max(t.y+R,y)+R+1.5),x,t.y+t.h+3,t.v>0?p.hot:p.ink,1.4)
    }
   }
  },
  corr:{
   still(p,z){const y=z.b.y+z.b.h/2;itself.slider.still(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y})},
   live(p,z){
    const {big,v}=z,h=min(big.h*.86,big.w*.3),w=h*1.1,cx=big.x+big.w-w*.98,foot=big.y+big.h*.5+h/2,y=z.b.y+z.b.h/2;
    p.text(z.text,big.x,big.y+big.h*.52,min(big.h*.68,big.w*.185,p.fits('+0.88',cx-w*.6-big.x,big.h)),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // Two mountains, L and R: one stands behind the other while the channels agree. Apart, they show the sun.
    const off=(1-v)/2*w*.46;p.disc(cx,foot-h*.54,h*.21,p.hot);
    [[1,'R',[thin(p,p.tones[1],p.light?.8:.66),thin(p,p.tones[1],p.light?1:.42)]],[-1,'L',p.light?[far(p,2),far(p,3)]:[p.tones[2],thin(p,p.tones[1],.5)]]].forEach(([e,name,hue])=>put(p,'twin'+name,cx+e*off-w/2,foot-h,w,h,(g,w,h)=>rock(p,g,w,h,e>0?310:331,...hue,.3)));
    itself.slider.live(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const y=r.y+r.h*.74;hair(p,r.x,y,r.x+r.w,y,1,.4);for(let i=0;i<=4;i++)p.disc(r.x+r.w*i/4,y,1.5,p.sub,.8)}},
   live(p,z){
    // A bough that has grown as far as the value, with its fruit at the end.
    for(const r of z.rows)if(r.v!=null){
     const h=min(30,r.h*.5),y=r.y+r.h*.74,q={x:r.x,y:y-h/2,w:r.w,h};
     p.part(p.sprite('bough'+r.i,r.w,h,(g,w,h)=>bough(p,g,w,h,r.i)),q,0,r.v);p.disc(r.x+r.w*r.v,y,min(5.5,h*.24),p.hot)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,pts,swing,zero}=z,c=p.c,n=pts.length-1;
   // Banks of mist lie between the clear sky at 0 dB and the bough.
   const sky=new Path2D(path);sky.lineTo(b.w,zero);sky.lineTo(0,zero);sky.closePath();
   c.fillStyle=p.sheet('banks',0,0,b.w,b.h,(g,w,h)=>{
    const col=p.tones[1];fill(g,0,0,w,h,rgba(col,p.light?.12:.1));g.fillStyle=rgba(col,p.light?.19:.16);
    for(let i=0,Y=zero+8;Y<h;i++,Y+=13+5*H(i,98)){g.beginPath();for(let X=-w*(.1+.35*H(i,91)),k=0;X<w;k++){const L=w*(.42+.34*H(i*7+k,92));bank(g,X,Y,L,14+8*H(i*7+k,99),i*7+k);X+=L*(.7+.35*H(i*7+k,93))}g.fill()}
   });c.fill(sky);
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // The bough: thick where it left the tree, thin at its tip. The measured line is its middle.
   const top=[],low=[];for(let i=0;i<=n;i++){const a=pts[max(0,i-3)],e=pts[min(n,i+3)],dx=e[0]-a[0],dy=e[1]-a[1],d=hypot(dx,dy)||1,w=2.5-1.5*i/n+.5*(N(i/19,94)-.5),k=.8+.35*sin(i/23);top.push([pts[i][0]+dy/d*w*k,pts[i][1]-dx/d*w*k]);low.push([pts[i][0]-dy/d*w,pts[i][1]+dx/d*w])}
   const bark=new Path2D();for(const q of top)bark.lineTo(...q);for(let i=n;i>=0;i--)bark.lineTo(...low[i]);bark.closePath();
   c.beginPath();for(let i=1,X=b.w*.05;X<b.w-14;i++,X+=26+52*H(i,95)){const j=round(X/b.w*n);if(!pts[j]||abs(X-x)<20&&abs(pts[j][1]-y)<26)continue;const a=pts[max(0,j-4)],e=pts[min(n,j+4)],m=Math.atan2(e[1]-a[1],e[0]-a[0])+PI/2,s=11+6*H(i,96);leaf(c,...top[j],s,3.4,m-.75);if(H(i,97)>.35)leaf(c,...low[min(n,j+5)],s*.85,3.2,m+.7)}
   c.strokeStyle=p.bg;c.lineWidth=3;c.globalAlpha=.8;c.stroke();c.lineWidth=5;c.stroke(bark);c.globalAlpha=1;c.fillStyle=p.tones[1];c.fill();c.fillStyle=p.tones[3];c.fill(bark);
   // The fruit, with the stalk it hangs from.
   hair(p,x,y+10,x,b.h,1,.8);p.disc(x,y,11.5,p.bg,.8);p.disc(x,y,9,p.hot);
   c.beginPath();leaf(c,x,y-8,17,5,PI*.36);leaf(c,x,y-8,13,4.4,-PI*.3);c.lineWidth=2.4;c.strokeStyle=p.bg;c.stroke();c.fillStyle=p.tones[2];c.fill();
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,0,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // A bank of mist: flat below, drawn out at both ends, its back a little uneven.
 function bank(g,x,y,L,t,i){const a=.25+.3*H(i,86);g.moveTo(x,y+t*.5);g.bezierCurveTo(x+L*a*.6,y+t*.45,x+L*a*.5,y-t*.5,x+L*a,y-t*.4);g.bezierCurveTo(x+L*(a+.2),y-t*.1,x+L*.7,y+t*.1,x+L,y+t*.35);g.bezierCurveTo(x+L*.7,y+t*.6,x+L*.3,y+t*.7,x,y+t*.5);g.closePath()}
 // A stretch from a to b of a rail, w thick, as x, y, width, height.
 function rail(q,up,a,b,w){return up?[q.x0-w/2,q.y0-b,w,b-a]:[q.x0+a,q.y0-w/2,b-a,w]}
 // How high the range of the VU stands at u of the way to its summit, and beyond it.
 function rise(u){return u<1?.2+.8*u**1.7:1-.55*min(1,(u-1)*2.4)}
 function range(p,z,t,lit){
  return p.sprite('range'+t.l+lit,t.w,t.h,(g,w,h)=>{
   const o=z.zero,n=max(18,round(w/7)),line=(k,seed,d)=>Array.from({length:n+1},(_,i)=>{const u=i/n;return [w*u,h*(1-k*rise(u/o)*(.78+.44*(N(u*13,seed)-.3)*(abs(u-o)<.04?0:1)+(abs(u-o)<.04?.13:0))+d)]});
   const cols=lit?(p.light?[p.tones[1],p.tones[3]]:[p.tones[1],thin(p,p.tones[1],.5)]):[thin(p,p.tones[1],p.light?.28:.24),thin(p,p.tones[1],p.light?.42:.14)];
   const q=line(.66,61+t.l*9,0),r=line(.36,67+t.l*9,0);
   hill(g,w,h,q,cols[0]);hill(g,w,h,r,cols[1]);
   // Above 0 the leaves have turned.
   g.globalCompositeOperation='source-atop';if(lit){g.globalAlpha=.85;fill(g,w*o,0,w*(1-o),h,p.hot);g.globalAlpha=1}
   g.globalCompositeOperation='destination-out';const v=g.createLinearGradient(0,h*.55,0,h);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.75)');fill(g,0,0,w,h,v)
  })
 }
 // The band of mist: pale, flat banks with rounded ends inside two exact edges.
 function veil(p,z){
  const {b,band}=z;
  return p.sprite('veil'+audition.info.turn,b.w,b.h,g=>{
   g.translate(-b.x,-b.y);const {lo,hi}=band,at=(i,u)=>[hi[i][0],hi[i][1]+(lo[i][1]-hi[i][1])*u];
   const lay=(a,e,al,i0=0,i1=180)=>{const mid=(a+e)/2,k=i=>i0||i1<180?Math.sqrt(fit(min(i0?i-i0:99,i1<180?i1-i:99)/10)):1;g.beginPath();for(let i=i0;i<=i1;i++)g.lineTo(...at(i,mid+(a-mid)*k(i)));for(let i=i1;i>=i0;i--)g.lineTo(...at(i,mid+(e-mid)*k(i)));g.closePath();g.globalAlpha=al;g.fill();g.globalAlpha=1};
   g.fillStyle=p.light?mixRGB(p.bg,tinge('#ffffff'),.72):thin(p,p.ink,.62);lay(0,1,p.light?.5:.3);
   for(const [a,e,i0,i1] of [[.06,.3,0,58],[.4,.66,16,96],[.74,.95,0,40],[.1,.36,74,140],[.62,.9,84,152],[.38,.6,120,180],[.08,.3,156,180]])lay(a,e,p.light?.55:.26,i0,i1);
   for(const q of [hi,lo]){g.globalAlpha=.9;strokePts(g,q,p.b,1)}g.globalAlpha=1
  })
 }
 // The paper starts where the ribs end. Samples are measured from the rivet itself, so there it covers the ribs.
 function reach(g){return g.view===1?0:.2}
 // The outline of a reading on the paper of the fan, which starts at I.
 function painted(g,live,I,scale=1){
  const q=new Path2D();for(let i=0;i<=180;i+=scale<1?scale<.5?4:3:1){const u=g.r*(I+(1-I)*live[i]*scale);q.lineTo(g.cx+g.dirs[i][0]*u,g.cy+g.dirs[i][1]*u)}q.arc(g.cx,g.cy,g.r*I,0,PI,true);q.closePath();return q
 }
 // A lacquered rod with turned ends.
 function rod(p,x0,y0,x1,y1,w){
  const col=p.light?p.tones[3]:mixRGB(p.tones[0],p.bg,.1),up=x0===x1,x=min(x0,x1),y=min(y0,y1),L=abs(up?y1-y0:x1-x0),k=w*.9;
  up?p.box(x-w/2,y,w,L,col,1):p.box(x,y-w/2,L,w,col,1);
  for(const e of [0,1])up?p.box(x-w*.78,y+e*L-(e?0:k),w*1.56,k,col,1.5):p.box(x+e*L-(e?0:k),y-w*.78,k,w*1.56,col,1.5)
 }
 function ends(q,h){const n=q.length-1;return q.map(([x,y],i)=>[x,h-(h-y)*min(1,min(i,n-i)/4)**.7])}
 // Where the hanging scroll is, its number, and the sky in which the sun climbs.
 function hanging(p,{big,bare}){
  const cord=big.h>74&&!bare?9:0,tight=big.h<74&&!bare?3:0,x=big.x+6,w=big.w-12-tight*3,y=big.y+cord+3+tight,h=big.h-cord-6-tight,room=w>h*2.5,pad=max(5,h*.12),wide=(w-2*pad)*(room?.6:1),size=min(h*.78,wide/2.42,p.fits('−88.8',wide,h)),end=x+pad+max(size*2.42,p.wide('−88.8',size,'figure'));
  const sx=end+6,sw=x+w-sx-3,sun=room&&sw>24?min(h*.17,sw*.2):0,lo=y+h*.88,hi=y+h*.1+sun;
  return {x,y,w,h,cord,size,sx,sw,sun,tx:sun?x+pad:x+w/2,at:u=>lo+(hi-lo)*u}
 }
 function bough(p,g,w,h,k){
  const y=x=>h/2+h*.1*sin(x/38+k*2)+h*.05*sin(x/13+k),col=p.light?p.tones[3]:p.tones[1];
  g.fillStyle=col;g.beginPath();for(let x=0;x<=w;x+=3)g.lineTo(x,y(x)-h*(.075-.045*x/w));for(let x=w;x>=0;x-=3)g.lineTo(x,y(x)+h*(.075-.045*x/w));g.closePath();g.fill();
  for(const [side,ink] of [[1,p.light?p.tones[2]:p.tones[2]],[-1,p.light?p.tones[1]:thin(p,p.tones[2],.6)]]){
   g.beginPath();for(let i=0,x=h*.4;x<w-h*.3;i++,x+=h*(.42+.5*H(i,k+side+80)))leaf(g,x,y(x),h*(.36+.16*H(i,k+81)),h*.1,PI/2-side*(.5+.35*H(i,k+82)));g.fillStyle=ink;g.fill()
  }
 }
});

'use strict';
// Pocket. A 16-bit harbour city: every shape is made of whole cells of one grid, by night and by day.
design(9,(tinge,itself)=>{
 const {PI,min,max,round,floor,ceil,abs,hypot,atan2}=Math,face='Circuit,Menlo,monospace';
 // The grid of a meter: cells of about `size` points, whole device pixels wide, counted from (x,y).
 // f… gives the cell that holds a value, n… the nearest line of the grid.
 const grid=(p,x,y,size=p.mini?1.5:2)=>{
  const m=p.c.getTransform(),a=m.a,U=max(1,round(size*a))/a,ox=(round(a*x+m.e)-m.e)/a,oy=(round(m.d*y+m.f)-m.f)/a;
  return {U,a,ox,oy,fx:v=>ox+floor((v-ox)/U+1e-4)*U,fy:v=>oy+floor((v-oy)/U+1e-4)*U,nx:v=>ox+round((v-ox)/U)*U,ny:v=>oy+round((v-oy)/U)*U,dot:v=>round(v*a)/a}
 };
 const on=(p,s,size)=>grid(p,s.x,s.y,size);
 const night={walls:[tinge('#2f2c66'),tinge('#27467f'),tinge('#432f6b'),tinge('#1f5273'),tinge('#383f86')],trim:[tinge('#5b52a6'),tinge('#4a76bd'),tinge('#7a55a3'),tinge('#3a86a0'),tinge('#6470c8')],lit:tinge('#ffd586'),dim:tinge('#1a2350'),cream:tinge('#ffeecb'),red:tinge('#f0647c'),wine:tinge('#a03a62'),rail:tinge('#5a6da3'),ground:tinge('#0c1530'),sea:tinge('#1f3a6e'),off:tinge('#24315c')};
 const day={walls:[tinge('#cfc2ee'),tinge('#a9c6f3'),tinge('#f6c6b6'),tinge('#a5dcd0'),tinge('#f3dda0')],trim:[tinge('#a893d8'),tinge('#7ba4e2'),tinge('#e29c86'),tinge('#6fbfae'),tinge('#d9b863')],lit:tinge('#fffbe9'),dim:tinge('#3c4d86'),cream:tinge('#fffdf2'),red:tinge('#d8475a'),wine:tinge('#8f2444'),rail:tinge('#7f8fb8'),ground:tinge('#b9c6e2'),sea:tinge('#a4bfe8'),off:tinge('#c9d4ea')};
 const kit=p=>p.light?day:night,rnd=(i,j=0)=>{const v=Math.sin(i*127.1+j*311.7)*43758.547;return v-floor(v)};
 const spr=(p,name,w,h,paint)=>p.sprite(name,w-1e-6,h-1e-6,paint);

 // Lettering: the font is a grid of 8 pixels to the em. Whole device pixels and places on the grid keep it
 // sharp, so this skin sets its own text. Numbers stand on a shade one pixel lower.
 const wide={' ':4,'∞':8,'!':3,"'":3,'(':5,')':5,',':3,'.':3,':':3,';':3,I:4,M:8,N:7,W:8,'[':4,']':4,i:4,m:8,n:7,w:8};
 const adv=v=>{let n=-1;for(const s of v)n+=wide[s]||6;return n};
 // Put into the pen once, not again for every set of colours the skin is made in.
 if(!looks[9]){const plain=pen.text;pen.text=(v,x,y,size,col=pen.ink,align='left',kind='note')=>{
  const p=pen;if(p.skin!==9)return plain(v,x,y,size,col,align,kind);
  const c=p.c,m=c.getTransform(),a=m.a,k=(p.type[kind]||p.type.note)[2],raw=size*k*a/8,n=max(1,kind==='figure'?floor(raw+1e-3):raw/round(raw||1)>1.25?ceil(raw):round(raw)),u=n/a;
  v=String(v).replace(/♯/g,'#').replace(/[·≈]\s*/g,s=>s[0]==='·'?'/ ':'~');
  const w=adv(v)*u,X=(round(a*(x-(align==='left'?0:align==='right'?w:w/2))+m.e)-m.e)/a,Y=(round(m.d*(y+3.5*u)+m.f)-m.f)/a;
  c.font=8*u+'px '+face;c.textAlign='left';c.textBaseline='alphabetic';
  const loop=v.indexOf('∞'),put=(d,ink)=>{
   c.fillStyle=ink;c.fillText(loop<0?v:v.replace('∞','  '),X,Y+d);
   if(loop<0)return;const o=X+(adv(v.slice(0,loop))+1)*u,r=(i,j,w,h)=>c.fillRect(o+i*u,Y+d+(j-6)*u,w*u,h*u); // the font has no ∞
   r(1,0,2,1);r(4,0,2,1);r(0,1,1,2);r(3,1,1,2);r(6,1,1,2);r(1,3,2,1);r(4,3,2,1)
  };
  if(kind!=='note')put(u,kind==='title'?mixRGB(p.bg,p.ink,p.light?.16:.0):p.light?mixRGB(p.bg,p.b,.27):dress(9,p.a).shade);
  put(0,col);c.textBaseline='middle'
 }}

 const art={
  coin:['..ooo..','.oyyyo.','oywyyso','oywyyso','oywyyso','.oyyso.','..ooo..'],
  heart:['.oo.oo.','oroorro','orwrrro','.orrro.','..oro..','...o...'],
  big:['..ooo.ooo..','.orrrorrro.','orwwrrrrrso','orwrrrrrrso','orrrrrrrrso','.orrrrrrso.','..orrrrso..','...orrso...','....oso....','.....o.....'],
  penny:['.yyy.','ywyys','ywyys','ywyys','.sss.'],
  pennant:['..rrrp','rrrrrp','..rrrp','....rp','.....p','.....p','.....p','.....p'],
  apple:['...g..','..g...','rr.rr.','rwrrrr','rrrrrr','rrrrrr','.rrrr.'],
  flag:['prrrr.','prrrrr','prrrr.','prr...','p.....','p.....','p.....','p.....'],
 };
 const pic=(p,q,name,ink,from=0,to=art[name][0].length)=>{
  const rows=art[name],U=q.U,w=(to-from)*U,h=rows.length*U;
  return {w,h,img:spr(p,[name,from,to,...Object.values(ink)].join(),w,h,c=>rows.forEach((row,j)=>{for(let i=from;i<to;i++)if(ink[row[i]])fill(c,(i-from)*U,j*U,U,U,ink[row[i]])}))}
 };
 // A picture with its middle on (x,y).
 const stamp=(p,q,s,x,y)=>p.c.drawImage(s.img,q.dot(x-s.w/2),q.dot(y-s.h/2),s.w,s.h);
 const coin=(p,q)=>pic(p,q,'coin',{o:p.light?p.ink:tinge('#8a4f3c'),y:p.light?tinge('#f2b632'):p.hot,w:tinge('#fffbe9'),s:p.light?tinge('#c9811c'):tinge('#e09a4e')});
 // The money of the tonal balance: gold where the song is right, red where it leaves the way.
 const money=(p,q,small,bad)=>{const K=kit(p),[y,w,s]=bad?[K.red,p.light?tinge('#ffc4bd'):tinge('#ffd0cb'),p.light?tinge('#8f2444'):tinge('#a03a62')]:[p.light?tinge('#f2b632'):p.hot,tinge('#fffbe9'),p.light?tinge('#c9811c'):tinge('#e09a4e')];return pic(p,q,small?'penny':'coin',{o:p.light?p.ink:p.bg,y,w,s})};
 const heart=(p,q,hot)=>pic(p,q,'heart',{o:p.light?p.ink:p.bg,r:hot?kit(p).red:p.a,w:tinge('#fffbe9')});

 // What moves is set cell by cell in a picture of one pixel to the cell, and shown enlarged.
 const abgr=(v,al=1)=>{const n=parseInt(v.slice(1),16);return (round(al*255)<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0},films=new Map();
 // A canvas may hold only one picture per frame: the browser copies it later. So each meter has its own (`who`), and each past moment of the 3D view.
 const film=(p,who,x,y,W,H,U,paint)=>{
  if(!(W>0&&H>0))return;const key=[who,p.past,W,H].join();let f=films.get(key);
  if(!f){if(films.size>24)films.clear();const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d'),img=g.createImageData(W,H);films.set(key,f={el,g,img,px:new Uint32Array(img.data.buffer)})}
  f.px.fill(0);paint(f.px);f.g.putImageData(f.img,0,0);
  const c=p.c;c.imageSmoothingEnabled=false;c.drawImage(f.el,x,y,W*U,H*U);c.imageSmoothingEnabled=true
 };
 // The same for what stands still.
 const slab=(p,x,y,W,H,U,paint)=>{
  if(!(W>0&&H>0))return;const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d'),img=g.createImageData(W,H),c=p.c;
  paint(new Uint32Array(img.data.buffer));g.putImageData(img,0,0);c.imageSmoothingEnabled=false;c.drawImage(el,x,y,W*U,H*U);c.imageSmoothingEnabled=true
 };
 // A still picture in the same cells, read back as colours, and the listener's own colours for the line.
 const taken=(W,H,paint)=>{const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d',{willReadFrequently:true});paint(g);return new Uint32Array(g.getImageData(0,0,W,H).data.buffer)};
 const once=(map,key,make,most=8)=>{let v=map.get(key);if(!v){if(map.size>=most)map.clear();map.set(key,v=make())}return v};
 const stills=new Map(),dyes=new WeakMap();
 const cells=(key,W,H,paint)=>once(stills,key,()=>taken(W,H,paint));
 const dye=(ink,key,W,H,paint)=>{let m=dyes.get(ink);if(!m)dyes.set(ink,m=new Map());return once(m,key,()=>taken(W,H,paint))};
 // A measured line in such a picture: row ys[k] in column k, joined upright. ink is a colour, or one for every cell.
 const plot=(px,W,H,ys,ink,k0=0,dy=0,only)=>{
  const n=ys.length,one=typeof ink==='number';
  for(let k=0;k<n;k++){
   if(only&&!only(k))continue;const y=ys[k],end=max(y+1,k?ys[k-1]:y,k<n-1?ys[k+1]:y),x=k0+k;
   for(let j=max(0,y+dy),e=min(H,end+dy);j<e;j++)px[j*W+x]=one?ink:ink[j*W+x]
  }
 };
 const rows=(ys,q,T)=>ys.map(y=>round((y-T)/q.U));

 // The row of the highest reading in every column of the grid from x0 to x1.
 const steps=(q,pts,x0,x1)=>{
  const U=q.U,n=max(1,round((x1-x0)/U)),ys=new Array(n);let i=0;
  for(let k=0;k<n;k++){
   const X=x0+(k+1)*U;let y=Infinity;
   while(i<pts.length&&pts[i][0]<X){if(pts[i][1]<y)y=pts[i][1];i++}
   if(y===Infinity){const A=pts[max(0,i-1)],B=pts[min(pts.length-1,i)],t=B[0]>A[0]?fit((X-U/2-A[0])/(B[0]-A[0])):0;y=A[1]+(B[1]-A[1])*t}
   ys[k]=q.fy(y)
  }
  return ys
 };
 // The same as a line of cells, joined by upright runs. `only(k)` leaves columns out.
 const stair=(q,ys,x0,only)=>{
  const path=new Path2D(),U=q.U,n=ys.length;
  for(let k=0;k<n;k++){
   if(only&&!only(k))continue;const y=ys[k],low=max(k?ys[k-1]:y,k<n-1?ys[k+1]:y);
   path.rect(x0+k*U,y,U,max(U,low-y))
  }
  return path
 };
 // An edge without its tremble: it moves only when the measured one is more than a cell away.
 const ledge=(ys,by=1)=>{let at=ys[0];return ys.map(y=>abs(y-at)>by?at=y:at)};
 const draw=(p,path,ink,dy=0)=>{const c=p.c;c.fillStyle=ink;if(dy)c.translate(0,dy);c.fill(path);if(dy)c.translate(0,-dy)};
 const dash=(p,q,x0,x1,y,ink,every=4,long=1)=>{const c=p.c,U=q.U;c.beginPath();for(let x=q.nx(x0);x<x1-U/2;x+=every*U)c.rect(x,q.fy(y),min(long*U,x1-x),U);c.fillStyle=ink;c.fill()};

 // The houses of the skyline: their widths in cells and their roofs never change while the box stays.
 const towns=new Map();
 const town=(q,b,small)=>{
  const key=[b.x-q.ox,b.w,q.U,small].join();let t=towns.get(key);
  if(!t){
   if(towns.size>12)towns.clear();
   t=[];const x0=q.nx(b.x)-q.ox,x1=q.nx(b.x+b.w)-q.ox;let x=x0,i=0;
   while(x<x1-q.U/2){
    const left=round((x1-x)/q.U);let w=(small?[4,5,6,7,4,5,8,5]:[7,9,6,11,7,8,5,9,13,6])[floor(rnd(i,3)*(small?8:10))];if(left-w<4)w=left;
    t.push({x,w,i,roof:w<5?0:floor(rnd(i,7)*4),ink:floor(rnd(i,1)*5)});x+=w*q.U;i++
   }
   towns.set(key,t)
  }
  return t
 };
 // The middle one of the rows a to b, sorted by height.
 const sorted=new Int16Array(32),middle=(ys,a,b)=>{
  let n=0;for(let i=a;i<b&&n<32;i++){const v=ys[i];let j=n++;while(j>0&&sorted[j-1]>v){sorted[j]=sorted[j-1];j--}sorted[j]=v}
  return sorted[n>>1]
 };
 // Every facade up to full height, one beside the other. The level shows as much of it as it reaches.
 const facades=(p,q,b,list,W,H,small)=>cells([p.tag,'town',b.x-q.ox,W,H].join(),W,H,c=>{
  const K=kit(p),x0=round((q.nx(b.x)-q.ox)/q.U);
  for(const h of list){
   const X=round(h.x/q.U)-x0,w=h.w,wall=p.light?K.walls[h.ink]:mixRGB(K.walls[h.ink],p.bg,.22),kind=floor(rnd(h.i,5)*3);
   fill(c,X,0,w,H,wall);fill(c,X+w-1,0,1,H,mixRGB(wall,p.light?p.ink:p.bg,p.light?.16:.45));
   // Windows of one house are alike: single, double or in one long row on every floor.
   const wide=[1,2,w-4][kind],step=[2,3,w][kind],floors=[5,5,4][kind],high=kind===2?1:2,n=max(1,floor((w-2+step-wide)/step)),x1=X+floor((w-(n*step-step+wide))/2);
   if(wide<1)continue;
   for(let f=0;f*floors+4<H;f++)for(let i=0;i<n;i++){
    const up=f*floors/H,on=rnd(h.i*31+i,f)<(p.light?.1:.2+.75*up);
    fill(c,x1+i*step,H-f*floors-4,wide,high,on?p.light?K.lit:rnd(i,f+h.i)<.1?p.a:mixRGB(wall,K.lit,.68+.32*up):p.light?mixRGB(wall,K.dim,.4):mixRGB(K.dim,wall,.25))
   }
  }
 });
 // How far each column of a roof w cells wide stays below its top.
 const roof=(kind,i,w)=>{const e=min(i,w-1-i),m=(w-1)/2;return kind===1?e<1?1:0:kind===2?min(3,floor(m-e+.5)):kind===3?abs(i-floor(m))<1||w%2===0&&abs(i-m)<1?0:2:0};

 // Every cell of a dial: the direction it lies in and how far out.
 const scans=new Map();
 const scan=(q,g)=>{
  const U=q.U,x0=q.fx(g.cx-g.r)-U,y0=q.fy(g.cy-g.r)-U,key=[x0-g.cx,y0-g.cy,g.r,U].map(v=>v.toFixed(3)).join()+(g.half?'half':'');let s=scans.get(key);
  if(!s){
   if(scans.size>6)scans.clear();
   const n=ceil(2*g.r/U)+3,i=new Uint8Array(n*n),u=new Float32Array(n*n);
   for(let k=0;k<n*n;k++){const dx=x0+(k%n+.5)*U-g.cx,dy=y0+(floor(k/n)+.5)*U-g.cy;u[k]=hypot(dx,dy)/g.r;i[k]=round(90+atan2(dx,-dy)*90/PI);if(g.half)dy<0?i[k]=round(90+atan2(dx,-dy)*180/PI):u[k]=9}
   scans.set(key,s={n,i,u,key})
  }
  return {...s,x0,y0,U}
 };
 // The cells that pass, as one path of runs.
 const runs=(s,test)=>{
  const path=new Path2D(),{n,x0,y0,U}=s;
  for(let j=0;j<n;j++){let from=-1;for(let i=0;i<=n;i++){const yes=i<n&&test(j*n+i,i,j);if(yes&&from<0)from=i;else if(!yes&&from>=0){path.rect(x0+from*U,y0+j*U,(i-from)*U,U);from=-1}}}
  return path
 };
 const dial=(p,g)=>on(p,g,g.r>120?3:p.mini||g.r<50?1.5:2);
 // By day the ramp mixes teal and rust to mud. One step of gold stands there instead.
 const tone=(p,u)=>p.light&&u>.77?u<.92?tinge('#c08a1c'):p.tones[4]:p.tone(u);
 // Steps of colour from the middle to the rim, with a checked seam between two of them.
 const glows=new Map();
 const glow=(p,s)=>{
  const key=p.tag+s.key;let v=glows.get(key);
  if(!v){
   if(glows.size>6)glows.clear();const inks=Array.from({length:8},(_,i)=>abgr(tone(p,i/6)));
   glows.set(key,v=new Uint32Array(s.n*s.n).map((_,k)=>{const d=s.u[k]*7,t=floor(d)+(d%1>.62&&(k%s.n+floor(k/s.n))%2?1:0);return inks[min(7,t)]}))
  }
  return v
 };
 const spotsOn=(s,px,spots,layer,ink)=>{for(let j=layer.from;j<layer.to;j+=2){const i=floor((spots[j]-s.x0)/s.U),k=floor((spots[j+1]-s.y0)/s.U);if(i>=0&&k>=0&&i<s.n&&k<s.n&&s.u[k*s.n+i]<9)px[k*s.n+i]=typeof ink==='number'?ink:ink[k*s.n+i]}};

 // A bar of cells with a lit top and a shaded foot. ink(u) colours the cell whose middle lies at u.
 const cellsOf=(p,q,name,w,h,up,ink,edge=1)=>spr(p,name,w,h,c=>{
  const U=q.U,len=up?h:w,t=up?w:h,step=(t>24*U?6:t>9*U?4:3)*U,n=max(1,round(len/step));
  for(let i=0;i<n;i++){
   const a=q.dot(len*i/n),b=q.dot(len*(i+1)/n)-U,col=ink((i+.5)/n),r=(s,d,l,k,v)=>up?fill(c,d,len-s-l,k,l,v):fill(c,s,d,l,k,v);
   if(b<=a)continue;r(a,0,b-a,t,col);
   if(t>4*U){if(up)fill(c,0,len-b,t,U,mixRGB(col,tinge('#ffffff'),.4*edge));else fill(c,a,0,b-a,U,mixRGB(col,tinge('#ffffff'),.4*edge));r(a,t-U,b-a,U,mixRGB(col,p.light?p.ink:p.bg,.38*edge))}
  }
 });
 // A part of a bar, cut at a whole device pixel.
 const cut=(p,q,img,t,a,b,up,al=1)=>{const len=(up?t.h:t.w)*q.a,r=v=>round(fit(v)*len)/len;p.part(img,t,r(a),r(b),up,al)};
 // The spectrogram on a strip that runs in a circle: column i of the time since the start lies at i mod W, and
 // a frame sets only the columns that are new. The mixing pattern belongs to the column, so it moves along.
 const reels=new Map(),bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
 const reel=(p,key,W,H)=>once(reels,key,()=>{const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d');return {el,g,img:g.createImageData(1,H),end:-Infinity}},4);
 const advance=(r,W,H,span,now,inks)=>{
  const step=span/W,end=ceil(now/step),from=end<r.end||r.end<end-W?end-W:max(end-W,r.end-2),px=new Uint32Array(r.img.data.buffer),n=inks.length-1;
  let k=historyRows.length-1;while(k>=0&&historyRows[k].t>=from*step)k--;
  for(let i=from;i<end;i++){
   // The loudest moment within a column. One that holds none repeats the last.
   const list=[];while(k+1<historyRows.length&&historyRows[k+1].t<(i+1)*step)list.push(historyRows[++k].s);
   if(!list.length&&k>=0&&(i+1)*step-historyRows[k].t<.15)list.push(historyRows[k].s);
   for(let j=0;j<H;j++){
    const a=floor(144*j/H),e=max(a+1,floor(144*(j+1)/H));let v=-1e9;for(const s of list)for(let m=a;m<e;m++)if(s[m]>v)v=s[m];
    px[H-1-j]=v>-1e9?inks[min(n,floor(fit((v+84)/72)*n+bayer[(j&3)*4+(i&3)]))]:0
   }
   r.g.putImageData(r.img,(i%W+W)%W,0)
  }
  r.end=end
 };
 const heat=(p,z)=>u=>u>z.hot?kit(p).red:p.tone(u*.92);

 // The train of the harbour line, its nose at the right end.
 const train=(p,q,w,h)=>spr(p,'train',w,h,c=>{
  const K=kit(p),U=q.U,H=round(h/U),W=round(w/U),car=24,edge=p.light?p.ink:K.dim,r=(i,j,a,b,v)=>fill(c,w-(i+a)*U,j*U,a*U,b*U,v);
  for(let k=0;k*car<W;k++){
   const o=k*car,L=car-1,belly=max(2,round(H*.24)),roof=max(1,round(H*.16)),win=max(2,H-belly-roof-3);
   r(o+(k?0:2),0,L-(k?0:2),roof,K.cream);r(o,roof,L,H-roof-1,K.cream);r(o,H-1-belly,L,belly,p.a);r(o,H-1-belly,L,1,edge);
   if(!k){r(0,0,2,roof,tinge('#00000000'));r(1,roof,4,win,p.light?K.dim:tinge('#3c6fae'));r(0,H-1-belly,2,1,K.red)}
   for(let i=k?2:7;i+3<L;i+=5)r(o+i,roof+1,3,win-1,edge),r(o+i,roof+1,3,max(1,win-2),p.light?tinge('#8fb4ee'):(k*7+i)%4<2?K.lit:tinge('#5f86c8'));
   for(const i of [3,5,L-6,L-4])r(o+i,H-1,1,1,p.light?p.ink:K.rail);r(o+L,H-3,1,1,K.rail)
  }
 });

 // A lighthouse from E up to exactly T, `W` cells wide at its foot.
 const beacon=(p,q,x,T,E,W,ink)=>{
  const K=kit(p),U=q.U,L=[],mid=q.fx(x),r=(i,j,w,h,v)=>{const y=T+j*U,k=min(h*U,E-y);if(k>0)(L[v]=L[v]||[]).push([mid+i*U,y,w*U,k])};
  const n=round((E-T)/U),m=max(2,W>>1),t=max(2,m-2),edge=p.light?p.ink:K.dim,a='edge',lamp='lamp';
  // cap, lamp, gallery
  r(0,0,1,1,'roof');r(-1,1,3,1,'roof');r(-t+1,2,2*t-1,1,'roof');r(-t,3,2*t+1,1,'roof');
  r(-t+1,4,2*t-1,4,lamp);r(-t+1,4,1,4,a);r(t-1,4,1,4,a);if(t>2)r(0,4,1,4,a);r(-t-1,8,2*t+3,1,a);r(-t,9,2*t+1,1,'cream');
  for(let j=10,s=0;j<n;s++){const h=6,k=min(m,t+floor((j-10)/max(6,(n-10)/(m-t+1))));r(-k,j,2*k+1,h,s%2?ink:'cream');r(k-(k>3?1:0),j,k>3?2:1,h,s%2?ink+'_':'shade');if(s%2&&n-j>7)r(0,j+1,1,3,lamp);j+=h}
  const C={roof:ink,lamp:p.light?tinge('#ffcf4a'):K.lit,edge,cream:K.cream,shade:p.light?tinge('#c3c9de'):tinge('#b9a7b5'),[ink]:ink,[ink+'_']:mixRGB(ink,p.light?p.ink:p.bg,.38)};
  const c=p.c;for(const k in L){c.beginPath();for(const v of L[k])c.rect(...v);c.fillStyle=C[k];c.fill()}
 };
 const rail=(p,q,g,x0,x1,y)=>{const U=q.U;fill(p.c,q.dot(x0),q.dot(y),x1-x0,U,g.rail);p.c.beginPath();for(let x=q.dot(x0);x<x1-U;x+=4*U)p.c.rect(x,q.dot(y)+U,2*U,U);p.c.fillStyle=g.off;p.c.fill()};
 // Ten coins on a pile, counted from the foot.
 const pile=(p,z)=>{
  const {big}=z,a=grid(p,big.x,big.y).a,n=10,U=max(1,min(floor(big.h*a/(n*3+3)),floor(big.w*.26*a/15)))/a,q=grid(p,big.x,big.y,U),w=15*U,x=q.nx(big.x+big.w-w-min(20,big.w*.05)),foot=q.ny(big.y+big.h*.5+(n*3+2)*U/2);
  const one=lit=>spr(p,'chip'+lit,w,5*U,c=>{
   const K=kit(p),[o,y,s,l]=lit?[p.light?p.ink:tinge('#8a4f3c'),p.light?tinge('#f2b632'):p.hot,p.light?tinge('#c9811c'):tinge('#e09a4e'),tinge('#fffbe9')]:[mixRGB(K.off,p.light?p.ink:p.bg,p.light?.16:.3),K.off,K.off,mixRGB(K.off,p.light?tinge('#ffffff'):p.b,.25)],r=(i,j,W,h,v)=>fill(c,i*U,j*U,W*U,h*U,v);
   r(2,0,11,5,o);r(0,1,15,3,o);r(2,1,11,1,l);r(1,2,13,1,y);r(1,3,13,1,s);for(const i of [4,7,10])r(i,3,1,1,o)
  });
  return {q,n,U,w,x,left:x,y:i=>foot-(i+1)*3*U-2*U,at:i=>x+[0,1,0,-1,1,0,-1,1,0,0][i]*U,one}
 };
 return {
  shade:tinge('#5d3c5c'),
  type:{title:[face,400,1],note:[face,400,.78],figure:[face,400,1],read:[face,400,.9]},
  // The window of a game: one thin frame with notched corners.
  paper(p,s){
   const q=on(p,s),U=q.U,x=q.ox+U,y=q.oy+U,w=floor(s.w/U)*U-2*U,h=floor(s.h/U)*U-2*U,ink=mixRGB(p.bg,p.b,p.light?.4:.26),c=p.c;
   if(w<20||h<20)return;
   c.beginPath();c.rect(x+2*U,y,w-4*U,U);c.rect(x+2*U,y+h-U,w-4*U,U);c.rect(x,y+2*U,U,h-4*U);c.rect(x+w-U,y+2*U,U,h-4*U);
   for(const [i,j] of [[x+U,y+U],[x+w-2*U,y+U],[x+U,y+h-2*U],[x+w-2*U,y+h-2*U]])c.rect(i,j,U,U);
   c.fillStyle=ink;c.fill()
  },
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,z){
    const {b,end,xs,ys}=z,q=on(p,z),U=q.U,K=kit(p),E=q.ny(end),x0=q.nx(b.x),W=q.nx(b.x+b.w)-x0;
    // Sky: a few stars by night, two flat clouds by day.
    const c=p.c;c.beginPath();
    if(p.light)for(const [u,v,k] of [[.63,.14,1],[.86,.3,.8]]){const X=q.nx(b.x+b.w*u),Y=q.ny(b.y+b.h*v),r=(i,j,w)=>c.rect(X+i*U,Y+j*U,w*U,U);if(b.w>260&&b.h>90){r(4,0,6);r(2,1,13);r(0,2,20);r(-3,3,27*k)}}
    else for(let i=0;i<b.w/16;i++)c.rect(x0+floor(rnd(i,11)*W/U)*U,q.fy(b.y+rnd(i,12)*b.h*.55),U,U);
    c.fillStyle=p.light?tinge('#ffffff'):mixRGB(p.bg,p.b,.5);c.fill();
    for(const v of ys)if(v.y<end-4)dash(p,q,b.x,b.x+b.w,v.y,mixRGB(p.bg,p.b,p.light?.42:.36),4);
    // The quay, with a post at each number.
    fill(c,x0,E,W,U,p.light?p.ink:K.rail);c.beginPath();for(const v of xs)c.rect(min(x0+W-U,q.fx(v.x)),E+U,U,U);c.fillStyle=p.sub;c.fill()
   },
   live(p,z){
    const {b,end,pts}=z,q=on(p,z),U=q.U,K=kit(p),c=p.c,E=q.ny(end),x0=q.nx(b.x),x1=q.nx(b.x+b.w);
    const T=q.fy(b.y),W=round((x1-x0)/U),H=round((E-T)/U),line=v=>rows(steps(q,v,x0,x1),q,T).map(y=>min(H-1,y));
    if(W>0&&H>0)film(p,'freq',x0,T,W,H,U,px=>{
     if(pts){
      const ys=line(pts),list=town(q,b,p.mini),wall=facades(p,q,b,list,W,H),tops=[],doors=[],back=[],behind=once(stills,'behind'+p.tag,()=>kit(p).walls.map(v=>abgr(mixRGB(v,p.bg,p.light?.32:.3)))),edge=abgr(p.light?mixRGB(p.ink,p.bg,.2):mixRGB(p.bg,p.b,.45)),halo=abgr(p.light?tinge('#ffffff'):p.bg);
      for(const h of list){
       // A house is as high as the middle of its stretch. What the line reaches above it is a tower behind.
       const k=tops.length,top=middle(ys,k,min(W,k+h.w));
       doors[k]=true;for(let i=0;i<h.w;i++){tops.push(H-top<2?H:top+(H-top>7?roof(h.roof,i,h.w):0));back.push(behind[h.ink])}
      }
      for(let k=0;k<W;k++){
       const top=tops[k],side=p.light?max(k?tops[k-1]:H,k<W-1?tops[k+1]:H):0;
       // A peak is the mast on a tower seven cells wide.
       let far=ys[k]-5;for(let i=k>3?k-3:0,e=k+3<W?k+3:W-1;i<=e;i++)if(ys[i]<far)far=ys[i];far+=5;
       for(let j=far;j<top;j++)px[j*W+k]=back[k];
       for(let j=top;j<H;j++)px[j*W+k]=j===top||j<side||p.light&&doors[k]?edge:wall[j*W+k]
      }
      const own=z.lit?abgr(z.paint):z.paint?dye(z.paint,[p.tag,W,H,b.x-x0,b.y-T].join(),W,H,c=>{c.setTransform(1/U,0,0,1/U,-x0/U,-T/U);fill(c,x0,T,W*U,H*U,z.paint)}):abgr(p.light?p.hot:p.a);
      plot(px,W,H,ys,halo,0,-1);plot(px,W,H,ys,halo,0,1);plot(px,W,H,ys,own)
     }
     if(z.hold)for(const h of z.hold){const ink=abgr(p.sub);line(h).forEach((y,k)=>{if(k%3===0&&y>=0)px[y*W+k]=ink})}
     if(z.other){const ys=line(z.other);plot(px,W,H,ys,abgr(p.bg),0,1);plot(px,W,H,ys,abgr(p.light&&!z.paint?p.b:K.red))}
    });
   },
   whole:true,
   // The house under the peak lights up.
   lit(p,z,x){
    const q=on(p,z),X=q.nx(z.b.x),k=(q.fx(x)-X)/q.U;let i=0;p.row=q.fy;
    for(const h of town(q,z.b,p.mini)){if(i+h.w>k)return [X+i*q.U,X+(i+h.w)*q.U];i+=h.w}
   },
   sign(p,z){
    const q=on(p,z),U=q.U,X=q.fx(z.at[0]),Y=q.fy(z.at[1]),{red}=kit(p),f=pic(p,q,'flag',{p:p.ink,r:red});
    if(Y-f.h>=z.b.y-U)p.c.drawImage(f.img,X,Y-f.h,f.w,f.h);
    else fill(p.c,X-U,Y-U,3*U,3*U,red)
   }
  },
  space:{ring:true,rim:.05,mark:.8,
   half:{rim:.13,
    // A planetarium by night, seen from the street. The inner edge of its shell is the full scale.
    still(p,g){
     const q=dial(p,g),s=scan(q,g),{U,n,u,i,x0,y0}=s,{cx,cy,r}=g,K=kit(p),c=p.c,small=r<60,Y=q.ny(cy);
     const thick=max(small?2:4,round(r*.075/U)),shell=1+thick*U/r,rim=p.light?p.ink:tinge('#dfe8ff'),wall=mixRGB(p.bg,p.b,p.light?.5:.36),row=k=>(u[k]-1)*r/U;
     const grown=scan(q,{...g,r:r*1.12}),m=grown,R=k=>(m.u[k]*r*1.12-r)/U,sky=(v)=>mixRGB(p.bg,p.b,v);
     // The sky is a shade lighter above the roofs.
     draw(p,runs(s,k=>u[k]<=1),sky(p.light?.13:.09));
     draw(p,runs(s,k=>u[k]<=.5),sky(p.light?.2:.14));
     const dots=t=>{const m=round(t*r/U*1.6);c.beginPath();for(let j=0;j<=m;j++){const e=PI*(j/m-.5);c.rect(q.fx(cx+t*r*Math.sin(e)),min(Y-U,q.fy(cy-t*r*Math.cos(e))),U,U)}c.fillStyle=sky(p.light?.62:.5);c.fill()};
     dots(.5);
     // The shell: one bright step inside, panes of glass, a dark coping.
     draw(p,runs(m,k=>m.u[k]<9&&R(k)>0&&R(k)<=thick),wall);
     if(!small){
      const panes=28,pane=k=>{const a=m.i[k]/180*panes;return abs(a-round(a))>.17};
      draw(p,runs(m,k=>m.u[k]<9&&R(k)>1&&R(k)<=thick-1&&pane(k)),mixRGB(wall,p.light?K.dim:p.bg,p.light?.4:.8))
     }
     draw(p,runs(m,k=>m.u[k]<9&&R(k)>0&&R(k)<=1),rim);
     // Lit windows at L, mono and R.
     for(const d of [45,90,135]){const [X,Z]=g.at(d,(1+shell)/2),e=small?2:3;fill(c,q.fx(X-(e-1)*U/2),q.fy(Z-(e-1)*U/2),e*U,e*U,p.hot)}
     const x1=q.nx(cx-r*1.13),x2=q.nx(cx+r*1.13),low=cy+(p.mini?3:min(9,r*.07)),rows=max(1,floor((low-Y)/U+1e-4));
     if(r>90)for(const v of [0,1]){const x=v?x2-U:x1;fill(c,x,Y-9*U,U,9*U,p.sub);fill(c,x-v*U,Y-9*U,2*U,U,p.sub);fill(c,x+(v?-U:U),Y-8*U,U,2*U,p.hot)}
     // The street: a kerb of blocks and two lamps.
     fill(c,x1,Y,x2-x1,U,rim);
     if(rows>1){
      const L=6*U;fill(c,x1,Y+U,x2-x1,(rows-1)*U,mixRGB(p.bg,K.rail,.75));
      c.beginPath();for(let j=0,x=q.nx(cx)-ceil((cx-x1)/L)*L;x<x2;x+=2*L,j++)c.rect(max(x,x1),Y+U,min(x+L,x2)-max(x,x1),(rows-1)*U);c.fillStyle=mixRGB(p.bg,K.rail,.4);c.fill()
     }
    },
    // Cool beams of a projector, never the colours of a sun: average in one ink, peak in the other, its last cell bright.
    rays(p,g,body,edge,past){
     const s=scan(dial(p,g),g),{n,U}=s,[a,b,tip]=[p.a,p.b,p.ink].map(v=>abgr(v)),old=abgr(p.b,.4),by=g.r>120?4:6;
     const far=(q,d)=>q?max(q[d-2]||0,q[d-1]||0,q[d],q[d+1]||0,q[d+2]||0):0;
     film(p,'dial',s.x0,s.y0,n,n,U,px=>{for(let d=90%by;d<=180;d+=by){
      const now=far(body,d),top=far(edge,d),e=max(now,top,far(past,d)),[x,y]=g.at(d,1),m=ceil(e*g.r/U*1.5);
      for(let j=0;j<=m;j++){const v=e*j/(m||1),X=floor((g.cx+(x-g.cx)*v-s.x0)/U),Z=floor((g.cy+(y-g.cy)*v-s.y0)/U),k=Z*n+X;if(k>=0&&k<n*n&&s.u[k]<9)px[k]=v<=now?a:v>top?old:v>top-1.5*U/g.r?tip:b}
     }})
    }
   },
   still(p,g){
    const q=dial(p,g),s=scan(q,g),{U,n,u}=s,K=kit(p),rim=p.light?p.ink:p.sub,out=1+2*U/g.r,c=p.c;
    if(g.plane){
     // A floor of tiles that hangs in the air. Its outermost cells lie where |x|+|y| is full scale, and each tile
     // is a quarter of the way from the middle to an edge.
     const m=ceil(g.r/U)+2,X=q.fx(g.cx),Y=q.fy(g.cy),W=2*m+1,deep=max(2,round(g.r*.075/U)),R=g.r/U,ox=(g.cx-X)/U-.5,oy=(g.cy-Y)/U-.5,put=v=>abgr(v);
     const [one,two,edge,left,right,seam,way]=(p.light?[tinge('#f6f8ff'),tinge('#c3cff2'),p.ink,tinge('#7f8dc6'),tinge('#97a4d8'),tinge('#5e6cac'),tinge('#7f92d6')]:[tinge('#17244c'),tinge('#22336a'),tinge('#dfe8ff'),tinge('#4b3f92'),tinge('#5d54ae'),tinge('#322a6c'),tinge('#6f8be0')]).map(put);
     slab(p,X-m*U,Y-m*U,W,W+deep,U,px=>{for(let j=0;j<W+deep;j++)for(let i=0;i<W;i++){
      const x=i-m-ox,y=j-m-oy,far=(abs(x)+abs(y))/R;let v=0;
      if(far<=1){
       const a=(x+y)/R*4+4,b=(x-y)/R*4+4;
       v=far>1-1.45/R?edge:(i===m||j===m)&&(i+j)%2===0?way:(floor(a)+floor(b))%2?one:two
      }else if(y>0&&(abs(x)+abs(y-deep))/R<=1||y>0&&y<=deep&&abs(x)<=R)v=floor(abs(x)/R*8)!==floor((abs(x)+1)/R*8)?seam:x<0?left:right;
      if(v)px[j*W+i]=v
     }})
    }else{
     draw(p,runs(s,k=>u[k]<=1),mixRGB(p.bg,p.b,p.light?.13:.1));
     draw(p,runs(s,(k,i,j)=>u[k]<1&&(i%8===0||j%8===0)),mixRGB(p.bg,p.b,p.light?.22:.17));
     for(const t of g.r>50?[1/3,2/3]:[.5]){const m=round(t*g.r/U*1.6);p.c.beginPath();for(let i=0;i<m*2;i++){const e=PI*i/m;p.c.rect(q.fx(g.cx+t*g.r*Math.sin(e)),q.fy(g.cy-t*g.r*Math.cos(e)),U,U)}p.c.fillStyle=mixRGB(p.bg,p.b,.6);p.c.fill()}
     draw(p,runs(s,k=>u[k]>1&&u[k]<=out),rim)
    }
    const mx=q.fx(g.cx),my=q.fy(g.cy),b=round(g.r/U);if(g.plane)return;c.beginPath();
    for(let i=1;i<b;i+=2)for(const [x,y] of [[i,0],[-i,0],[0,i],[0,-i]])c.rect(mx+x*U,my+y*U,U,U);
    c.fillStyle=mixRGB(p.bg,p.b,.6);c.fill();
    c.beginPath();for(const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]])c.rect(mx+(x*(b+1)-1)*U,my+(y*(b+1)-1)*U,3*U,3*U);c.fillStyle=p.hot;c.fill()
   },
   live(p,g,body,edge){
    const s=scan(dial(p,g),g),{n,u,i}=s,ink=glow(p,s),rim=abgr(p.ink),far=k=>u[k]<9&&u[k]>edge[i[k]]; // 9 lies under the base line of a half
    film(p,'dial',s.x0,s.y0,s.n,s.n,s.U,px=>{for(let k=n;k<n*n-n;k++)if(edge&&!far(k)&&(far(k-1)||far(k+1)||far(k-n)||far(k+n)))px[k]=rim;else if(u[k]<=body[i[k]])px[k]=ink[k]})
   },
   rays(p,g,body,edge,past){
    const s=scan(dial(p,g),g),{n}=s,ink=glow(p,s),hot=abgr(p.hot),b=abgr(p.b);
    // One stepped spoke for every third direction, as far as its loudest neighbour reaches.
    const far=(q,d)=>q?max(q[d-1]||0,q[d],q[d+1]||0):0;
    film(p,'dial',s.x0,s.y0,n,n,s.U,px=>{for(let d=0;d<=180;d+=3){
     const now=far(body,d),top=far(edge,d),old=far(past,d),[x,y]=g.at(d,1),e=max(now,top,old),m=ceil(e*g.r/s.U*1.5);
     for(let j=0;j<=m;j++){const v=e*j/(m||1),X=floor((g.cx+(x-g.cx)*v-s.x0)/s.U),Y=floor((g.cy+(y-g.cy)*v-s.y0)/s.U),k=Y*n+X;if(k>=0&&k<n*n)px[k]=v<=now?ink[k]:v<=top?hot:(X+Y)%2?b:px[k]}
    }})
   },
   dots(p,g,spots,layers){
    const s=scan(dial(p,g),g),ink=glow(p,s);
    film(p,'dial',s.x0,s.y0,s.n,s.n,s.U,px=>layers.forEach((v,i)=>spotsOn(s,px,spots,v,i===layers.length-1?ink:abgr(p.b,v.age))))
   },
   wire(p,g,spots,layers){
    const s=scan(dial(p,g),g),{n,U,x0,y0}=s,ink=glow(p,s),last=layers.at(-1);
    film(p,'dial',s.x0,s.y0,s.n,s.n,s.U,px=>{
     for(const v of layers)if(v!==last)spotsOn(s,px,spots,v,abgr(p.b,v.age*.7));
     if(last)for(let j=last.from+2;j<last.to;j+=2){
      const ax=(spots[j-2]-x0)/U,ay=(spots[j-1]-y0)/U,dx=(spots[j]-x0)/U-ax,dy=(spots[j+1]-y0)/U-ay,m=max(1,ceil(max(abs(dx),abs(dy))));
      for(let k=0;k<m;k++){const i=floor(ax+dx*k/m),r=floor(ay+dy*k/m);if(i>=0&&r>=0&&i<n&&r<n)px[r*n+i]=ink[r*n+i]}
     }
    })
   }
  },
  slider:{
   still(p,q){
    const s=grid(p,q.x0,q.y0),U=s.U,up=q.x0===q.x1,len=abs(up?q.y1-q.y0:q.x1-q.x0),c=p.c,x=s.dot(q.x0),y=s.dot(q.y0);c.beginPath();
    for(let i=0;i<=len;i+=2*U)up?c.rect(x-U/2,y-s.dot(i)-U/2,U,U):c.rect(x+s.dot(i)-U/2,y-U/2,U,U);
    for(const u of [0,.25,.5,.75,1]){const d=s.dot(len*u),k=(u===.5?5:3)*U;up?c.rect(x-k/2,y-d-U/2,k,U):c.rect(x+d-U/2,y-k/2,U,k)}
    c.fillStyle=mixRGB(p.bg,p.sub,.7);c.fill()
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const s=grid(p,q.x0,q.y0,p.mini?1:2),U=s.U,u=(v+1)/2,x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,mx=s.dot((q.x0+q.x1)/2),my=s.dot((q.y0+q.y1)/2);
    p.c.fillStyle=q.kind==='corr'&&v<0?p.hot:p.a;
    if(q.x0===q.x1)p.c.fillRect(s.dot(q.x0)-1.5*U,min(my,s.dot(y)),3*U,abs(s.dot(y)-my));else p.c.fillRect(min(mx,s.dot(x)),s.dot(q.y0)-1.5*U,abs(s.dot(x)-mx),3*U);
    stamp(p,s,coin(p,s),x,y)
   }
  },
  flow:{
   still(p,z){const q=on(p,z);for(const y of z.lanes)dash(p,q,z.x0,z.x1,y,mixRGB(p.bg,p.b,.5),4,2)},
   live(p,z){
    // Above the water line the lit wall of a quay, below it the same in shade.
    const q=on(p,z),U=q.U,w0=p.mini?3:4;
    z.steps(w0,'quay',({x,w,y,amp,lo,hi,gap})=>{
     const c=p.c,u=max(hi,-lo);if(u<.004)return;
     const Y=q.fy(y),top=min(Y,q.ny(y-hi*amp)),low=max(Y+U,q.ny(y-lo*amp)),col=u>.86?kit(p).red:tone(p,u**.8),d=q.dot(1);
     fill(c,x,top,w,Y-top,col);if(gap)fill(c,x+w-d,top,d,Y-top,mixRGB(col,p.bg,.4)); // the joint between two walls
     fill(c,x,top,w,U,mixRGB(col,p.light?p.ink:tinge('#ffffff'),p.light?.5:.6));
     fill(c,x,Y+U,w,low-Y-U,mixRGB(col,p.bg,p.light?.42:.5))
    },{fine:true}).show()
   }
  },
  gram:{
   live(p,z){
    // A picture in six colours. What lies between two of them is mixed from both, cell by cell.
    const {b,span,now}=z,q=on(p,z),U=q.U,W=floor(b.w/U),H=floor(b.h/U),x=q.dot(b.x+(b.w-W*U)/2),y=q.dot(b.y+(b.h-H*U)/2),r=reel(p,[z.id,W,H,span,p.tag].join(),W,H);
    const inks=(p.light?[mixRGB(p.bg,p.b,.12),tinge('#a9c0f0'),tinge('#5f86dc'),tinge('#0c8f86'),tinge('#f0a63a'),tinge('#d8475a')]:[tinge('#1a2350'),tinge('#443a94'),tinge('#4d74cf'),tinge('#4fc7c4'),tinge('#ffd586'),tinge('#fff3d6')]).map(v=>abgr(v)),c=p.c;
    advance(r,W,H,span,now,inks);
    const at=(r.end%W+W)%W;c.imageSmoothingEnabled=false;
    c.drawImage(r.el,at,0,W-at,H,x,y,(W-at)*U,H*U);if(at)c.drawImage(r.el,0,0,at,H,x+(W-at)*U,y,at*U,H*U);
    c.imageSmoothingEnabled=true
   }
  },
  fall:{
   live(p,z){
    const {b}=z,q=on(p,z),U=q.U,c=p.c,n=cmp(round(b.h/16),4,8),dx=round(b.w*.1/U)*U,rise=b.h*.52,k=p.mini?2:3,m=floor((b.w-dx)/(k*U));
    // Lit windows on every house, dim in the distance.
    const panes=u=>p.tile('rows'+round(u*3),q.ox,q.oy,35*U,20*U,()=>{for(let j=0;j<4;j++)for(let i=0;i<7;i++)if(rnd(i+3,j)<.55)p.box((i*5+1)*U,(j*5+1)*U,2*U,2*U,p.light?tinge('#ffffff'):kit(p).lit,0,.1+.5*round(u*3)/3)});
    for(const row of z.rows(n)){
     const x0=q.nx(b.x+dx*(1-row.u)),y=q.ny(b.y+rise+(b.h-rise-1)*row.u),i=row.j%5,wall=mixRGB(p.bg,kit(p).walls[i],.45+.55*row.u),top=mixRGB(p.bg,p.tone(.2+.5*row.u),.4+.6*row.u),A=new Path2D(),B=new Path2D();
     for(let j=0;j<m;j++){
      let v=0;for(let a=floor(144*j/m);a<max(floor(144*j/m)+1,floor(144*(j+1)/m));a++)v=max(v,row.v(a));
      const Y=q.ny(y-U-v*rise*.96);A.rect(x0+j*k*U,Y,k*U,y-Y);B.rect(x0+j*k*U,Y,k*U,U)
     }
     draw(p,A,wall);draw(p,A,panes(row.u));draw(p,B,top)
    }
   }
  },
  vol:{
   layout(p,z){
    const q=on(p,z),U=q.U;
    for(const t of z.tracks){
     if(!z.up&&!p.mini){const h=min(z.h*(z.bare?.26:.2),40);t.y+=(t.h-h)/2;t.h=h}
     const x=q.nx(t.x),y=q.ny(t.y);t.w=max(U,round(t.w/U)*U);t.h=max(U,round(t.h/U)*U);t.x=x;t.y=y
    }
   },
   still(p,z){
    const q=on(p,z),U=q.U,K=kit(p),c=p.c;
    for(const t of z.tracks){
     const o=t.h>6*U||z.up?2*U:U,{x,y,w,h}=t;
     // The frame of a health bar, without its corners.
     c.beginPath();c.rect(x-o+U,y-o,w+2*o-3*U,U);c.rect(x-o+U,y+h+o-U,w+2*o-3*U,U);c.rect(x-o,y-o+U,U,h+2*o-2*U);c.rect(x+w+o-2*U,y-o+U,U,h+2*o-2*U);
     c.fillStyle=p.light?p.ink:mixRGB(p.bg,p.sub,.75);c.fill();
     c.drawImage(cellsOf(p,q,'gone',w,h,z.up,()=>K.off,.3),x,y,w,h);
     if(z.up)p.text(t.name,x+w/2,y+h+13,11,p.sub,'center');else p.text(t.name,z.x+(p.mini?9:14),y+h/2,p.mini?10:15,p.ink)
    }
    const [a,b]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-7,a.y+a.h*(1-u),10,p.sub,'right');
     else if(!p.mini&&a.w>220&&z.y+z.h-b.y-b.h>18)p.text(num(db,0),min(b.x+b.w*u,b.x+b.w-4),b.y+b.h+12,10,p.sub,'center')
    }
   },
   live(p,z){
    const q=on(p,z),ink=heat(p,z);
    for(const t of z.tracks){
     const img=cellsOf(p,q,'life'+z.up,t.w,t.h,z.up,ink);
     cut(p,q,img,t,t.body,t.peak,z.up,p.light?.42:.45);cut(p,q,img,t,0,t.body,z.up);
     if(t.hold>0){const u=min(1,t.hold),s=grid(p,z.x,z.y,(z.up?t.w:t.h)>50?3:(z.up?t.w:t.h)>16?2:1.5),h=heart(p,s,t.hold>z.hot);z.up?stamp(p,s,h,t.x+t.w/2,t.y+t.h*(1-u)):stamp(p,s,h,t.x+t.w*u,t.y+t.h/2)}
    }
   }
  },
  loud:{
   still(p,z){
    const s=pile(p,z),off=s.one(0);for(let i=0;i<s.n;i++)p.c.drawImage(off,s.at(i),s.y(i),s.w,5*s.U);
    if(z.goal!=null){const y=s.y(z.goal*s.n-1)+3*s.U;p.c.fillStyle=kit(p).red;for(let i=0;i<3;i++)p.c.fillRect(s.x-(7-i)*s.U,s.q.dot(y)-(2-i)*s.U,s.U,(5-2*i)*s.U)}
   },
   live(p,z){
    const {big}=z,s=pile(p,z),lit=s.one(1),k=round(z.now*s.n);
    for(let i=0;i<k;i++)p.c.drawImage(lit,s.at(i),s.y(i),s.w,5*s.U);
    if(!z.wide&&z.h<110)for(const r of z.rest)r.y1-=2; // or they stand on the frame
    p.text(z.value,big.x,big.y+big.h*.5,8*min((s.left-big.x-8*s.U)/27,big.h/8.2),p.light?p.ink:p.hot,'left','figure')
   }
  },
  towers:{
   still(p,z){
    const q=on(p,z),U=q.U,K=kit(p),c=p.c,E=q.ny(z.end),{b}=z;
    for(const v of z.ys)dash(p,q,b.x,b.x+b.w,v.y,mixRGB(p.bg,p.b,.42),4);
    for(const t of z.cols){
     const x=q.fx(t.x),w=round(t.w*.42/U);
     if(t.lo!=null&&t.hi!=null){
      // The wanted share: a checked field behind the tower.
      const y0=q.ny(t.hi),y1=q.ny(t.lo),W=max(w+7,round(t.w*.66/U));c.beginPath();
      for(let j=0;y0+j*U<y1;j++)for(let i=-W;i<=W;i++)if(abs(i)>w+2&&(!j||y0+(j+1.5)*U>y1||(i+j)%2===0))c.rect(x+i*U,y0+j*U,U,U);
      c.fillStyle=p.b;c.globalAlpha=.75;c.fill();c.globalAlpha=1
     }
     c.beginPath();c.rect(x-(w+2)*U,E-U,(2*w+5)*U,2*U);c.rect(x-w*U,E-2*U,(2*w+1)*U,U);c.fillStyle=p.light?tinge('#8d9cc4'):tinge('#3a4a80');c.fill()
    }
    dash(p,q,b.x,b.x+b.w,E+U,p.light?p.b:K.rail,6,4)
   },
   live(p,z){
    const q=on(p,z),U=q.U,K=kit(p),E=q.ny(z.end),c=p.c,inks=p.light?[tinge('#4a5fc4'),tinge('#0c8f86'),tinge('#8f5fc0'),tinge('#1b7fa3')]:[tinge('#6f8df0'),tinge('#3fbfae'),tinge('#b08be8'),tinge('#4db6da')];
    for(const t of z.cols)if(t.v>.004){
     const T=q.fy(t.y),W=max(5,round(t.w*[.42,.36,.3,.26][t.i]/U));
     beacon(p,q,t.x,min(T,E-U),E,min(W,19),t.out?K.red:inks[t.i]);
    }
    for(const t of z.cols)if(t.hold!=null&&t.hold<z.end-2){const x=q.fx(t.x),y=q.fy(t.hold);c.fillStyle=p.ink;c.fillRect(x-4*U,y,3*U,U);c.fillRect(x+2*U,y,3*U,U);c.fillRect(x-U,y-U,3*U,U);c.fillRect(x-U,y,3*U,U)}
   }
  },
  tone:{
   still(p,z){
    const {b,band}=z,q=on(p,z),U=q.U,c=p.c,x0=q.nx(b.x),x1=q.nx(b.x+b.w),T=q.ny(b.y),E=q.ny(z.end),W=round((x1-x0)/U),H=round((E-T)/U),soft=mixRGB(p.bg,p.b,.5);
    if(band){
     // A way through the rock: the floor reaches up to the lower edge of the target, the roof hangs down to the upper one.
     const [hi,lo]=[band.hi,band.lo].map(v=>ledge(rows(steps(q,v,x0,x1),q,T))),m=(a,b,u)=>abgr(mixRGB(a,b,u));
     const top=p.light?tinge('#a9bbe6'):tinge('#27356b'),low=p.light?tinge('#b9a5df'):tinge('#3a2f6e'),one=[m(top,p.bg,.12),m(top,tinge('#ffffff'),p.light?.4:.1),m(top,p.light?p.b:tinge('#0a1128'),p.light?.28:.4)],two=[m(low,p.bg,.12),m(low,tinge('#ffffff'),p.light?.4:.1),m(low,p.light?p.b:tinge('#0a1128'),p.light?.28:.4)],rim=abgr(p.b);
     slab(p,x0,T,W,H,U,px=>{for(let k=0;k<W;k++){
      // Square blocks hang from above, long ones lie below.
      for(let j=0;j<min(H,hi[k]);j++){const i=k%10,r=(j-H%10+20)%10,e=hi[k]-j;px[j*W+k]=one[e<4?0:i===9||r===9?2:i===0||r===0?1:0]}
      for(let j=max(0,lo[k]+1);j<H;j++){const r=(H-1-j)%7,row=(H-1-j)/7|0,i=(k+(row%2?8:0))%16,e=j-lo[k];px[j*W+k]=two[e<4?0:i===15||r===0?2:r===6||i===0?1:0]}
     }
     plot(px,W,H,hi.map(y=>y-1),rim);plot(px,W,H,lo.map(y=>y+1),rim)})
    }
    for(const y of z.ys)dash(p,q,x0,x1,y,y===z.zero&&band?p.sub:soft,4);
    c.beginPath();for(const x of z.xs)c.rect(min(x1-U,q.fx(x)),E,U,2*U);c.fillStyle=p.sub;c.fill()
   },
   live(p,z){
    const {pts,out,b,band}=z,q=on(p,z),U=q.U,K=kit(p),x0=q.nx(b.x),x1=q.nx(b.x+b.w),T=q.ny(b.y),E=q.ny(z.end),small=b.h<130,step=small?7:10,wide=small?5:7;
    const ys=rows(steps(q,pts,x0,x1),q,T),W=ys.length,H=round((E-T)/U),n=max(2,floor((W+2)/step)),place=k=>round((k+.5)*W/n-.5);
    const line=abgr(p.light?tinge('#a8620c'):tinge('#c99a5a')),hot=abgr(K.red),pit=abgr(p.bg),dust=abgr(mixRGB(p.bg,K.red,p.light?.42:.5));
    film(p,'tone',x0,T,W,H,U,px=>{
     if(!band){
      // Without a target the coins lie on stairs of stone, as high as each part of the song.
      const v=p.light?tinge('#b9a5df'):tinge('#3a2f6e'),ink=[v,mixRGB(v,tinge('#ffffff'),p.light?.4:.16),mixRGB(v,p.light?p.b:tinge('#0a1128'),p.light?.3:.45)].map(v=>abgr(v));
      for(let i=0;i<n;i++){const k0=i?round((place(i-1)+place(i)+1)/2):0,k1=i<n-1?round((place(i)+place(i+1)+1)/2):W,w=k1-k0,top=ys[place(i)]+(wide>>1)+1;for(let j=max(0,top);j<H;j++){const r=(j-top)%step;for(let e=0;e<w;e++)px[j*W+k0+e]=j<top+2?line:r===0||e===w-1?ink[2]:r===1||e===0?ink[1]:ink[0]}}
     }else for(let k=0;k<W;k++){
      // Where the song leaves the way it digs into the rock, as far as it is off.
      const i=round(180*(k+.5)/W),o=out[i];if(!o)continue;
      const e=round(((o>0?band.hi:band.lo)[i][1]-T)/U),from=o>0?ys[k]:e-1,to=o>0?e+1:ys[k];
      for(let j=max(0,from);j<=min(H-1,to);j++)px[j*W+k]=(j+k)%2?pit:dust
     }
     plot(px,W,H,ys,pit,0,1);plot(px,W,H,ys,pit,0,-1);
     plot(px,W,H,ys,line,0,0);if(out)plot(px,W,H,ys,hot,0,0,k=>out[round(180*(k+.5)/W)])
    });
    const good=money(p,q,small,false),bad=money(p,q,small,true);
    const off=k=>{const i=round(180*(k+.5)/W);return out?.[i]?abs(pts[i][1]-(out[i]>0?band.hi:band.lo)[i][1]):0};
    for(let i=0;i<n;i++){
     // A coin sits where its stretch of the song is worst, up to halfway to the next coin.
     let k=place(i);const from=max(0,k-ceil(step/2)),to=min(W-1,k+(step>>1)+1);let e=from;for(let j=from;j<=to;j++)if(off(j)>off(e))e=j;if(off(k)&&e>from&&e<to)k=e;
     const s=off(k)?bad:good;p.c.drawImage(s.img,x0+(k-(wide>>1))*U,T+(ys[k]-(wide>>1))*U,s.w,s.h)}
   }
  },
  history:{
   still(p,z){const q=on(p,z);for(const y of z.ys)dash(p,q,z.b.x,z.b.x+z.b.w,y,mixRGB(p.bg,p.b,.42),4);if(z.goal!=null)dash(p,q,z.b.x,z.b.x+z.b.w,z.goal,kit(p).red,5,3)},
   live(p,z){
    const {b}=z,q=on(p,z),U=q.U,E=q.ny(z.end),x0=q.nx(b.x),T=q.fy(b.y),W=round((q.nx(b.x+b.w)-x0)/U),H=round((E-T)/U),shift=round(frames[tick].t*b.w/12/U);
    // Momentary is the land of a platform game that runs past: turf on top, earth with a few stones below.
    const earth=abgr(p.light?tinge('#dcc6a6'):tinge('#33305a')),loam=abgr(p.light?tinge('#cfb48f'):tinge('#292750')),stone=abgr(p.light?tinge('#b8986f'):tinge('#4d4a80')),turf=abgr(z.inks[0]),shade=abgr(mixRGB(z.inks[0],p.light?p.ink:p.bg,p.light?.3:.45));
    const crust=[];film(p,'past',x0,T,W,H,U,px=>{z.lines.forEach((all,k)=>{
     for(const run of all){
      if(run.length<2)continue;
      const X=q.nx(run[0][0]),k0=round((X-x0)/U),ys=rows(steps(q,run,X,max(X+U,min(x0+W*U,q.nx(run.at(-1)[0])))),q,T);
      if(k===2){plot(px,W,H,ys,abgr(z.inks[k]),k0);continue}
      if(k===1){
       // Short-term flies over it as a row of sparks.
       const ink=abgr(z.inks[1]);ys.forEach((y,i)=>{if((k0+i+shift)%5<2)for(let j=max(0,y);j<min(H,y+2);j++)px[j*W+k0+i]=ink});continue
      }
      crust.push([k0,ys]);
      ys.forEach((y,i)=>{
       const a=k0+i+shift,blade=3+floor(rnd(a>>1,2)*4),mid=round(H*.74)+(rnd(a>>3,9)*3|0),e=a%23,g=a/23|0;
       for(let j=max(0,y);j<H;j++){const d=j-y,r=(H-1-j)%11,s=(H-1-j)/11|0,o=floor(rnd(g,s)*18);px[j*W+k0+i]=d<2?turf:d<blade?shade:d>7&&rnd(s,g+3)<.55&&r>3&&r<6&&e>=o&&e<o+3+(r===4?1:0)?stone:j>mid?loam:earth}
      })
     }
    });
     // The line of the turf stays on top of the others.
     for(const [k0,ys] of crust)plot(px,W,H,ys,turf,k0)
    });
    const end=z.lines[2].at(-1)?.at(-1);
    if(end){const f=pic(p,q,'pennant',{p:p.ink,r:z.inks[2]}),X=min(q.fx(end[0]),x0+(W-1)*U),Y=q.fy(end[1]);p.c.drawImage(f.img,X-5*U,Y-7*U,f.w,f.h)}
   }
  },
  scope:{
   still(p,z){
    const {b}=z,q=on(p,z),U=q.U,c=p.c,s=6*U;for(const y of z.lanes)dash(p,q,b.x,b.x+b.w,y,mixRGB(p.bg,p.b,.5),4,2);
    c.beginPath();for(let x=q.nx(b.x);x<b.x+b.w;x+=s*2)for(const y of z.lanes)for(const d of [-1,1])c.rect(x,q.fy(y+d*z.amp),U,U);c.fillStyle=mixRGB(p.bg,p.b,.5);c.fill()
   },
   live(p,z){
    const {b}=z,q=on(p,z),U=q.U,x0=q.nx(b.x),x1=q.nx(b.x+b.w);
    const T=q.fy(b.y),W=round((x1-x0)/U),H=round(b.h/U);
    film(p,'scope',x0,T,W,H,U,px=>z.lines.forEach((pts,l)=>{
     const ys=rows(steps(q,pts,x0,x1),q,T),Y=round((q.fy(z.lanes[l])-T)/U),ink=l?p.b:p.a,body=abgr(mixRGB(ink,p.bg,p.light?.55:.62));
     ys.forEach((y,k)=>{if(k%2===0)for(let j=max(0,min(y,Y));j<min(H,max(y,Y));j++)px[j*W+k]=body});
     plot(px,W,H,ys,abgr(ink),0,1);plot(px,W,H,ys,abgr(p.light?ink:mixRGB(ink,tinge('#ffffff'),.45)))
    }))
   }
  },
  vu:{
   layout(p,z){const q=on(p,z),U=q.U;for(const t of z.tracks){const h=max(7*U,min(14*U,round(t.h*1.4/U)*U));t.y=q.ny(t.y+(t.h-h)/2);t.h=h;t.x=q.nx(t.x);t.w=round(t.w/U)*U}},
   still(p,z){
    const q=on(p,z),U=q.U,K=kit(p),c=p.c;
    for(const t of z.tracks){
     rail(p,q,K,t.x,t.x+t.w,t.y+t.h);
     // The signal stands at 0 VU.
     const x=q.dot(t.x+t.w*z.zero),top=t.y-4*U;fill(c,x-U/2,top,U,t.h+4*U,p.light?p.ink:p.sub);fill(c,x-1.5*U,top-U,3*U,3*U,K.red)
    }
   },
   live(p,z){
    const q=on(p,z);
    for(const t of z.tracks){const img=train(p,q,t.w,t.h),L=round(t.w*t.u*q.a),W=img.width;if(L>0)p.c.drawImage(img,W-L,0,L,img.height,t.x,t.y,L/q.a,t.h)}
   }
  },
  corr:{
   still(p,z){const y=z.b.y+z.b.h/2;itself.slider.still(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y})},
   live(p,z){
    const {big,v}=z,a=grid(p,0,0).a,U=max(1,min(floor(big.h*.8*a/10),floor(big.w*.3*a/22)))/a,q=grid(p,big.x,big.y,U),cy=big.y+big.h*.48,y=z.b.y+z.b.h/2;
    p.text(z.text,big.x,cy,8*min(big.w*.56/27,big.h*.62/7),v<0?p.hot:p.light?p.ink:p.hot,'left','figure');
    if(!Number.isFinite(v))return;
    // One heart when both channels agree. It breaks the more they oppose each other.
    const cx=big.x+big.w-11*U,off=(1-v)/2*10*U,o=p.light?p.ink:kit(p).cream;
    for(const [e,r,s,from,to] of [[-1,p.a,mixRGB(p.a,p.bg,.35),0,5],[1,p.b,mixRGB(p.b,p.light?p.ink:p.bg,.35),5,11]]){const h=pic(p,q,'big',{o,r,w:tinge('#fffbe9'),s},from,to);p.c.drawImage(h.img,q.dot(cx+(from-5.5)*U+e*off/2),q.dot(cy-h.h/2),h.w,h.h)}
    itself.slider.live(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){
    // A pellet for every decibel, an apple at the end of the scale.
    const s=snake(p,z,r),{q}=s,U=q.U,c=p.c;c.beginPath();for(let i=0;i<24;i++){const k=i%6?1:2;c.rect(s.x+s.w*i/24-(i?U*k/2:0),s.y+s.h/2-U*k/2,U*k,U*k)}c.fillStyle=mixRGB(p.bg,p.sub,.65);c.fill();
    stamp(p,q,pic(p,q,'apple',{r:kit(p).red,w:tinge('#ffffff'),g:p.light?tinge('#0c766f'):p.a}),s.x+s.w,s.y+s.h/2)
   }},
   live(p,z){for(const r of z.rows)if(r.v!=null){
    const s=snake(p,z,r),{q}=s,U=q.U,len=r.v*s.w,c=p.c,k=max(0,round(len/U)-1),y=s.y+(s.up(k)?0:s.h-s.t*U);cut(p,q,s.img,s,0,r.v);
    const X=s.x+q.dot(len),h=(s.t+2)*U,w=min(h+U,X-s.x),bg=p.light?p.ink:tinge('#ffffff');if(w<=2*U)continue;
    fill(c,X-w,y-U,w,h,p.bg);fill(c,X-w,y,w,h-2*U,s.ink);fill(c,X-w+U,y-U,w-2*U,h,s.ink);fill(c,X-3*U,y,U,U,bg);if(s.t>2)fill(c,X-3*U,y+h-3*U,U,U,bg)
   }}
  },
  eq(p,z){
   const {b,x,y,swing}=z,c=p.c,q=grid(p,0,0,2),U=q.U,H=ceil(b.h/U),Q=grid(p,0,0,3),V=Q.U;
   if(!(b.w>2*V&&H>1))return;
   if(swing){c.beginPath();for(let j=0;j<H;j+=2)c.rect(q.nx(swing[0]),j*U,q.nx(swing[1])-q.nx(swing[0]),U);c.globalAlpha=.3;c.fillStyle=p.a;c.fill();c.globalAlpha=1}
   // What the filter takes away is a chequered field between 0 dB and a flight of stairs.
   const ys=steps(Q,z.pts,0,b.w);
   // The bottom of a notch may be narrower than a stair, and it is still the depth that counts.
   for(let i=1;i<z.pts.length-1;i++){const [X,Y]=z.pts[i];if(Y>z.pts[i-1][1]&&Y>=z.pts[i+1][1]){const k=min(ys.length-1,floor(X/V));ys[k]=max(ys[k],Q.fy(Y))}}
   const zero=Q.ny(z.zero),area=new Path2D(),edge=new Path2D(),ink=p.light?p.b:p.hot;
   ys.forEach((v,k)=>{if(v>zero+V){area.rect(k*V,zero,V,v-zero-V);edge.rect(k*V,max(zero,v-4*V),V,min(3*V,v-zero-V))}});
   const check=(n,al)=>p.tile('check'+n+al,0,0,V*2*n,V*2,g=>{g.globalAlpha=al;for(let i=0;i<n;i+=1)if(i%2===0||n<2)fill(g,i*2*V,0,V,V,ink),fill(g,(i*2+1)*V,V,V,V,n<2?ink:tinge('#00000000'))});
   c.fillStyle=check(1,p.light?.26:.22);c.fill(area);c.fillStyle=check(1,.5);c.fill(edge);
   const line=stair(Q,ys,0);draw(p,line,p.bg,-V);draw(p,line,p.light?p.ink:tinge('#7a4a63'),V);draw(p,line,ink);
   c.beginPath();const X=q.fx(x),Y=q.fy(y);for(let j=Y+8*U;j<b.h;j+=3*U)c.rect(X,j,U,U);for(let j=Y-8*U;j>20;j-=3*U)c.rect(X,j,U,U);c.fillStyle=p.ink;c.fill();
   // The cross of a game pad.
   const r=(k,v)=>{fill(c,X-k*U,Y-(k-3)*U,(2*k+1)*U,(2*k-5)*U,v);fill(c,X-(k-3)*U,Y-k*U,(2*k-5)*U,(2*k+1)*U,v)};r(6,p.light?p.ink:p.bg);r(5,p.light?p.hot:p.ink);fill(c,X-U,Y-U,3*U,3*U,p.light?'#fff':p.bg);
   const w=ceil((adv(z.info.replace('·','/'))*1.5+14)/U)*U,left=q.nx(cmp(x-w/2,0,max(0,b.w-w)));fill(c,left+U,0,w-2*U,20,p.light?p.ink:p.ink);fill(c,left,U,w,20-2*U,p.ink);fill(c,left+U,U,w-2*U,20-2*U,p.bg);p.text(z.info,left+w/2,10,15,p.ink,'center')
  }
 };
 // The snake of an old telephone. It turns up and down and is as long as the scale; the value shows a part of it.
 function snake(p,z,r){
  const q=on(p,z,r.h>90?3:p.mini?1.5:2),U=q.U,t=max(2,min(4,round(r.h*.075/U))),H=t*3,run=t*4,x=q.nx(r.x),w=round((r.w-3*U)/U)*U,h=H*U,ink=r.i?p.b:p.a,dark=mixRGB(ink,p.light?tinge('#ffffff'):p.bg,.34);
  const up=k=>floor(k/run)%2===0;
  return {q,t,x,y:q.ny(r.y+r.h*.72-h/2),w,h,ink,up,img:spr(p,'snake'+r.i,w,h,c=>{
   for(let k=0;k*U<w;k+=run){const top=up(k),y=top?0:(H-t)*U;for(let i=0;i<run+t;i+=t)fill(c,(k+i)*U,y,t*U,t*U,(i/t)%2?dark:ink);if(k)for(let j=1;j<2;j++)fill(c,k*U,j*t*U,t*U,t*U,dark)}
  })}
 }
},'#5676c7');

'use strict';
// Brick. Everything is built from one box of plastic bricks: seen from above, from the front, and once as towers.
design(4,(tinge,itself)=>{
 const {PI,min,max,round,floor,ceil,abs,hypot,atan2,sin,cos}=Math,face='"Arial Rounded MT Bold","Helvetica Neue",sans-serif';
 // The five plastics, quiet to loud, the plate they stand on and its studs.
 const box=[tinge('#2f78c4'),tinge('#1fa088'),tinge('#f2c036'),tinge('#f08a33'),tinge('#e5503c')];
 const plate=p=>p.light?tinge('#ebe5d5'):tinge('#1e2f45'),loose=p=>p.light?tinge('#d6ceb9'):tinge('#2f445e');
 const hue=u=>box[max(0,min(4,floor(u*5)))];
 const mixed=new Map(),mix=(v,to,u)=>{const key=v+to+u;let s=mixed.get(key);if(!s){if(mixed.size>400)mixed.clear();mixed.set(key,s=mixRGB(v,to,u))}return s};
 const lit=(v,u=.28)=>mix(v,tinge('#ffffff'),u),deep=(v,u=.28)=>mix(v,tinge('#0b1626'),u);
 // Whole device pixels, counted from the corner of the cell.
 const snap=(p,s)=>{const m=p.c.getTransform(),a=m.a,ox=(round(a*s.x+m.e)-m.e)/a,oy=(round(m.d*s.y+m.f)-m.f)/a;return {a,one:1/a,x:v=>ox+round((v-ox)*a)/a,y:v=>oy+round((v-oy)*a)/a,n:v=>round(v*a)/a}};

 // Light and shade of studs seen from above, one per square. It lies over any colour, so a lit stud is a coloured square under it.
 const studs=(p,cols,rows,d,flat=false)=>p.sprite(['studs',cols,rows,flat].join(),cols*d,rows*d,c=>{
  const e=max(.5,d*.055);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=i*d,y=j*d;
   if(!flat){fill(c,x+d-e,y,e,d,tinge('#0b162640'));fill(c,x,y+d-e,d,e,tinge('#0b162640'));fill(c,x,y,d,e,tinge('#ffffff30'))}
   knob(c,x+d/2,y+d/2,d*.3)
  }
 });
 // One stud from above: its lit top, a bright edge to the upper left, its shadow to the lower right.
 function knob(c,x,y,r,col){
  dot(c,x,y,r,col||(pen.light?tinge('#ffffff2a'):tinge('#ffffff1a')));const w=max(.5,r*.26);
  c.lineWidth=w;c.lineCap='round';
  c.beginPath();c.arc(x,y,r-w/2,PI*1.02,PI*1.62);c.strokeStyle=pen.light||col?tinge('#ffffff5c'):tinge('#ffffff38');c.stroke();
  c.beginPath();c.arc(x+w*.2,y+w*.3,r,PI*-.06,PI*.68);c.strokeStyle=tinge('#0b162652');c.stroke()
 }
 // Squares of colour, one pixel each, shown enlarged. paint(px) fills them. A canvas may hold only one picture
 // per frame, because the browser copies it later. So each meter has its own (`who`), and each past moment of the 3D view.
 const films=new Map(),abgr=v=>{const n=parseInt(v.slice(1),16);return (255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0};
 const film=(p,who,x,y,W,H,d,paint)=>{
  const key=[who,p.past,W,H].join();let f=films.get(key);
  if(!f){if(films.size>16)films.clear();const el=document.createElement('canvas');el.width=W;el.height=H;const g=el.getContext('2d'),img=g.createImageData(W,H);films.set(key,f={el,g,img,px:new Uint32Array(img.data.buffer)})}
  f.px.fill(0);paint(f.px);f.g.putImageData(f.img,0,0);
  const c=p.c;c.imageSmoothingEnabled=false;c.drawImage(f.el,x,y,W*d,H*d);c.imageSmoothingEnabled=true
 };
 // A brick from the front: lit top edge, flat face, shaded side.
 const front=(c,x,y,w,h,col)=>{const e=min(1,h*.14),s=max(.8,min(w*.12,2.4));fill(c,x,y,w,h,col);fill(c,x+w-s,y,s,h,deep(col,.22));fill(c,x,y,w,e,lit(col,.35));fill(c,x,y+h-e,w,e,deep(col,.34))};
 // Studs on a top edge, seen from the front: n of them over the width w, h high.
 const teeth=(c,x,y,w,h,n,col)=>{const d=w/n,k=d*.56;for(let i=0;i<n;i++){const X=x+i*d+(d-k)/2;fill(c,X,y,k,h,col);fill(c,X,y,k,min(.8,h*.35),lit(col,.4));fill(c,X+k*.74,y,k*.26,h,deep(col,.24))}};
 // The round piece that marks a place.
 const button=(p,x,y,r,col)=>{const d=r*2.5;p.c.drawImage(p.sprite('button'+col,d,d,(c,w)=>{dot(c,w/2+r*.1,w/2+r*.16,r,tinge('#0b162666'));dot(c,w/2,w/2,r,col);knob(c,w/2,w/2,r*.6,lit(col,.22))}),x-d/2,y-d/2,d,d)};
 // The same line with fewer points: nothing it leaves out lies more than a third of a point off.
 const lean=pts=>{
  const out=[pts[0]];let a=pts[0],last=a,lo=-1e9,hi=1e9;
  for(const v of pts.slice(1)){
   let d=max(1e-6,v[0]-a[0]);const s=(v[1]-a[1])/d;
   if(s<lo||s>hi){out.push(a=last);lo=-1e9;hi=1e9;d=max(1e-6,v[0]-a[0])}
   lo=max(lo,(v[1]-.33-a[1])/d);hi=min(hi,(v[1]+.33-a[1])/d);last=v
  }
  out.push(last);return out
 };
 // One path for the dark edge and the cord itself.
 const cord=(p,pts,ink,w=1.6)=>{const c=p.c;c.beginPath();p.trace(pts);c.lineJoin='bevel';c.strokeStyle=p.bg;c.lineWidth=w+2.2;c.stroke();c.strokeStyle=ink;c.lineWidth=w;c.stroke();c.lineJoin='round'};

 // Numbers laid out of square tiles, five high.
 const glyphs={0:'7 5 5 5 7',1:'6 2 2 2 7',2:'7 1 7 4 7',3:'7 1 3 1 7',4:'5 5 7 1 1',5:'7 4 7 1 7',6:'7 4 7 5 7',7:'7 1 1 2 2',8:'7 5 7 5 7',9:'7 5 7 1 7','−':'0 0 7 0 0','-':'0 0 7 0 0','—':'0 0 7 0 0','+':'0 2 7 2 0','.':'0 0 0 0 1','∞':'0 27 21 27 0'};
 const wide=s=>s==='.'?1:s==='∞'?5:3;
 const span=v=>[...v].reduce((n,s)=>n+wide(s)+1,-1);
 const spell=(px,W,v,k,j0,ink,point)=>{
  for(const s of v){const g=glyphs[s],w=wide(s);if(g)g.split(' ').forEach((bits,j)=>{for(let i=0;i<w;i++)if(bits>>(w-1-i)&1&&k+i<W)px[(j+j0)*W+k+i]=s==='.'?point:ink});k+=w+1}
 };
 const digits=p=>p.light?tinge('#24507f'):tinge('#f4f1e6');
 // The number and a staircase of five steps stand on one plate.
 const desk=(p,z)=>{
  // A small face has room for the number alone.
  const {big}=z,q=snap(p,z),bare=min(big.h/5.2,big.w/23)<5,least=bare?17:23,d=max(q.one,floor(min(big.h/5.2,big.w/least)*q.a)/q.a),W=max(least,floor(big.w/d)),x=q.x(big.x),y=q.y(big.y+(big.h-5*d)/2);
  return {bare,d,W,x,y}
 };
 const stairs=[];for(let k=0;k<5;k++)for(let j=0;j<=k;j++)stairs.push([k,j]);

 // Which stud of the plate lies in which direction, and how far out.
 const grids=new Map();
 const dial=(p,g)=>{
  const n=max(9,min(33,round(2*g.r/(p.mini?6.5:9.5))|1)),d=2*g.r/n,key=[n,g.r,g.half].join();let s=grids.get(key);
  if(!s){
   if(grids.size>8)grids.clear();const i=new Uint8Array(n*n),u=new Float32Array(n*n),v=new Float32Array(n*n);
   for(let k=0;k<n*n;k++){const dx=(k%n-(n-1)/2)*d,dy=(floor(k/n)-(n-1)/2)*d;u[k]=hypot(dx,dy)/g.r;v[k]=(abs(dx)+abs(dy))/g.r;i[k]=round(90+atan2(dx,-dy)*90/PI)}
   // In the half circle the lowest row of studs stands on the base line.
   if(g.half)for(let k=0;k<n*n;k++){const dx=(k%n-(n-1)/2)*d,dy=(floor(k/n)-n/2)*d;u[k]=dy<0?hypot(dx,dy)/g.r:9;i[k]=round(90+atan2(dx,-dy)*180/PI)}
   grids.set(key,s={n,i,u,v})
  }
  return {...s,d,x:g.cx-g.r,y:g.cy-g.r-(g.half?d/2:0)}
 };
 const rims=box.map(abgr);
 const over=(p,s,plane)=>p.sprite('over'+plane,s.n*s.d,s.n*s.d,c=>{for(let k=0;k<s.n*s.n;k++)if(!plane||s.v[k]<=1)knob(c,(k%s.n+.5)*s.d,(floor(k/s.n)+.5)*s.d,s.d*.32)});
 const lay=(p,s,plane)=>p.c.drawImage(over(p,s,plane),s.x,s.y,s.n*s.d,s.n*s.d);
 // The colours of the half circle are cut along its arch.
 const within=(p,g,paint)=>{const c=p.c;c.save();c.beginPath();c.rect(g.cx-g.r*1.2,g.cy-g.r*1.2,g.r*2.4,g.r*1.2);c.clip();c.beginPath();c.arc(g.cx,g.cy,g.r+.5,PI,PI*2);c.closePath();c.clip();paint();c.restore()};

 // A row of bricks from above, two studs deep. ink(u) is the colour of the brick around u. One joint lies at `hot`,
 // so that red begins at the same level however many bricks there are.
 const row=(p,name,w,h,up,ink,hot)=>p.sprite(name,w,h,c=>{
  const len=up?h:w,t=up?w:h,n=max(3,round(len/(t*1.5))),b=min(n-1,round(n*hot));
  for(let i=0;i<n;i++){
   const L=len*(i<b?hot/b:(1-hot)/(n-b)),a=i<b?L*i:len*hot+L*(i-b),m=max(2,round(L/(t/2))),col=ink((a+L/2)/len),g=.5,X=up?0:a+g,Y=up?len-a-L+g:0,W=up?t:L-2*g,H=up?L-2*g:t;
   fill(c,X,Y,W,H,col);fill(c,X,Y,W,1,lit(col,.32));fill(c,X,Y+H-1.4,W,1.4,deep(col,.32));fill(c,X+W-1.4,Y,1.4,H,deep(col,.2));
   for(let k=0;k<m;k++)for(const e of [.27,.73])knob(c,up?t*e:a+L*(k+.5)/m,up?len-a-L*(k+.5)/m:t*e,min(t*.15,L/m*.34))
  }
 });
 // A beam with a hole for every step.
 const beam=(p,name,w,h,n,ink)=>p.sprite(name,w,h,c=>{
  c.save();c.beginPath();c.roundRect(0,0,w,h,h/2);c.clip();
  for(let i=0;i<n;i++){const col=ink((i+.5)/n);fill(c,w*i/n,0,w/n+1,h,col);fill(c,w*i/n,0,w/n+1,h*.14,lit(col,.3));fill(c,w*i/n,h*.84,w/n+1,h*.16,deep(col,.3))}
  c.restore();
  for(let i=0;i<n;i++){const x=w*(i+.5)/n,r=min(w/n*.34,h*.27),col=ink((i+.5)/n);dot(c,x,h/2,r*1.22,deep(col,.3));dot(c,x+r*.06,h/2+r*.1,r,p.bg)}
 });
 // A tower from its foot up to full height, and the square top that closes it wherever it ends.
 const tower=(p,w,H,col)=>p.sprite('tower'+col,w,H,c=>{
  const a=w/2,s=a/2,h=max(5,w*.26);
  polygon(c,[[0,-s],[a,0],[a,H],[0,H-s]],col);polygon(c,[[a,0],[w,-s],[w,H-s],[a,H]],deep(col,.3));
  for(let j=0,y=H;y>-s;y-=h,j++)for(const e of [0,1]){
   const X=e?w:0,ink=deep(col,e?.5:.24),u=j%2?.5:.75,x=a+(X-a)*u,k=-s*u;
   seg(c,a,y,X,y-s,ink,1);seg(c,a,y-h+1,X,y-h-s+1,e?deep(col,.16):lit(col,.3),.9);
   seg(c,x,y+k,x,y+k-h,ink,1);if(j%2===0)seg(c,a+(X-a)*.25,y-s*.25,a+(X-a)*.25,y-s*.25-h,ink,1)
  }
 });
 const lid=(p,w,col)=>p.sprite('lid'+col,w,w/2+w*.09,(c,W,H)=>{
  const k=H-w/2,a=w/2,s=a/2;polygon(c,[[0,k+s],[a,k],[w,k+s],[a,k+2*s]],lit(col,.26));
  for(const [i,j] of [[0,0],[0,1],[1,0],[1,1]]){
   const x=a+(j-i)*a*.5,y=k+s+(i+j-1)*s*.5,r=w*.115;
   c.beginPath();c.ellipse(x,y-k*.0,r,r*.5,0,0,PI);c.lineTo(x-r,y-k*.8);c.lineTo(x+r,y-k*.8);c.closePath();c.fillStyle=deep(col,.16);c.fill();
   c.beginPath();c.ellipse(x,y-k*.8,r,r*.5,0,0,2*PI);c.fillStyle=lit(col,.42);c.fill()
  }
 });
 const posts=p=>[box[0],box[2],box[1],p.light?tinge('#5b8fd0'):tinge('#69a5e4')];
 return {
  type:{title:[face,400,.94,.8],note:['"Avenir Next","Helvetica Neue",sans-serif',600,1],figure:[face,400,1],read:[face,700,1]},
  // A base plate: rows of studs, hardly lighter than the ground.
  paper(p,s){
   const d=p.mini?10:14,c=p.c,x0=s.x+(s.w%d)/2+d/2,y0=s.y+(s.h%d)/2+d/2;if(s.w<20||s.h<20)return;
   const put=(dx,dy,r,col)=>{c.beginPath();for(let y=y0;y<s.y+s.h;y+=d)for(let x=x0;x<s.x+s.w;x+=d){c.moveTo(x+dx+r,y+dy);c.arc(x+dx,y+dy,r,0,7)}c.fillStyle=col;c.fill()};
   put(.5,.7,d*.3,deep(p.bg,p.light?.05:.2));put(0,0,d*.3,p.light?tinge('#ffffff'):lit(p.bg,.026))
  },
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.sub,1,p.light?.24:.2);
    front(p.c,b.x,end,b.w,p.mini?2:3,loose(p))
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c,q=snap(p,z);
    if(pts){
     const list=p.columns(pts,b,cmp(b.w/(m?13:22),8,54)),w0=list[0].w,h=q.n(m?5:cmp(w0*.62,7,12)),k=q.n(m?1.8:3),E=q.y(end),at=(i,y)=>z.lit?box[4]:hue(min(.99,(floor((E-y)/h)+.5)*h/b.h*1.12));p.row=y=>E-ceil((E-y)/h-.01)*h;
     const wall=p.sheet(['wall',list.length,round(list[1]?.x),b.h].join(),b.x,E-ceil(b.h/h)*h,b.w,ceil(b.h/h)*h,(g,W,H)=>list.forEach((v,i)=>{const x=q.n(v.x-b.x),w=q.n(v.x+v.w-b.x)-x-q.one;for(let y=H-h;y>-h;y-=h)front(g,x,y,w,h-q.one,at(i,E-H+y+h/2))}),'no-repeat');
     c.beginPath();const tops=[];
     list.forEach((v,i)=>{const x=q.x(v.x),w=q.x(v.x+v.w)-x-q.one,y=q.y(v.y);if(E-y<k+1)return;c.rect(x,y+k,w,E-y-k);tops.push([x,y,w,at(i,y+k+q.one)])});
     c.fillStyle=wall;c.fill();
     // The studs take the colour of the brick they stand on.
     for(const ink of box){c.beginPath();for(const [x,y,w,col] of tops)if(col===ink)for(let i=0,n=m||w<9?1:2;i<n;i++)c.rect(q.x(x+w/n*(i+.22)),y,q.n(w/n*.56),k);c.fillStyle=ink;c.fill()}
     c.beginPath();for(const [x,y,w] of tops)c.rect(x,y+k,w,1);c.fillStyle=tinge('#ffffff66');c.fill();
     cord(p,lean(pts),p.ink,m?1.2:1.5)
    }
    if(z.hold)for(const h of z.hold){c.setLineDash([1,4.5]);p.stroke(h,p.sub,2.2,.9);c.setLineDash([])}
    if(z.other)cord(p,z.other,p.hot,1.6);
   },
   // A light rim, or a red stud is lost on red bricks.
   sign(p,z){const r=p.mini?3.6:5.2;dot(p.c,...z.at,r+1.5,p.light?tinge('#ffffff'):p.ink);button(p,...z.at,r,box[4])}
  },
  space:{ring:true,rim:.05,mark:.84,
   half:{rim:.135,
    // A gate of arch bricks on a green plate. The inner edge of the arch is the full scale.
    still(p,g){
     const c=p.c,{cx,cy,r}=g,s=dial(p,g),m=p.mini,small=r<60,t=r*.095,h=r*.028,low=m?3:min(9,r*.07),X=r*1.13;
     c.beginPath();c.arc(cx,cy,r+1,PI,PI*2);c.closePath();c.fillStyle=plate(p);c.fill();
     // Half scale is a row of flat tiles.
     c.save();c.clip();c.fillStyle=loose(p);c.beginPath();
     for(let k=0;k<s.n*s.n;k++)if(abs(s.u[k]-.5)*r<=s.d*.5)c.rect(s.x+(k%s.n)*s.d,s.y+floor(k/s.n)*s.d,s.d,s.d);
     c.fill();lay(p,s,false);c.restore();
     const wedge=(a,b,u,v,col)=>{const A=PI*(a/180-1),B=PI*(b/180-1);c.beginPath();c.arc(cx,cy,u,A,B);c.arc(cx,cy,v,B,A,true);c.closePath();c.fillStyle=col;c.fill()};
     // Foot stones are longer, so that one brick each lies exactly over L, mono and R.
     const all=[],w=9;let a=0;for(const e of [13.5,...Array(17).fill(w),13.5]){all.push([a,a+e]);a+=e}
     all.forEach(([a,b],i)=>{
      const mid=(a+b)/2,key=[45,90,135].includes(mid),col=key?box[2]:i%2?box[0]:deep(box[0],.16),e=small?.35:.8/r*57.3,A=a+(i?e/2:0),B=b-(i<18?e/2:0),n=2;
      if(!small)for(let k=0;k<n;k++){const v=a+(b-a)*(k+.5)/n,q=2;wedge(v-q*.75,v+q*.75,r+t-1,r+t+h,col);wedge(v-q*.75,v+q*.75,r+t+h-1,r+t+h,lit(col,.35))}
      wedge(A,B,r,r+t,col);wedge(A,B,r+t-max(.8,t*.1),r+t,lit(col,.32));wedge(A,B,r,r+max(.8,t*.12),deep(col,.34));
      if(!small)wedge(B-.7,B,r,r+t,deep(col,.26))
     });
     // The plate it stands on. Its studs end at the base line.
     const teethed=low>4,y=cy+(teethed?low*.26:0),n=small?6:12,L=2*X/n;
     for(let k=0;k<n;k++){const col=k%2?box[1]:deep(box[1],.14);if(teethed)teeth(c,cx-X+k*L,cy,L,low*.26+.5,4,col);front(c,cx-X+k*L+(k?.4:0),y,L-(k?.8:.4),cy+low-y,col)}
    },
    live(p,g,body,edge){within(p,g,()=>itself.space.live(p,g,body,edge))},
    dots(p,g,spots,layers){within(p,g,()=>itself.space.dots(p,g,spots,layers))},
    // Rods in blue, green and yellow alone: no red or orange may fan out from a base line.
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?3:4,w=max(1.4,g.r*.02),{r}=g;c.lineCap='butt';
     if(past){c.globalAlpha=.45;c.lineWidth=w;c.strokeStyle=loose(p);p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
     c.lineWidth=w;c.strokeStyle=p.ink;p.spokes(g,edge,body,k);c.stroke();
     c.strokeStyle=p.sheet('cool',g.cx-r,g.cy-r,2*r,2*r,q=>{for(const [u,v] of [[1.05,2],[.66,1],[.33,0]])dot(q,r,r,r*u,box[v])},'no-repeat');p.spokes(g,body,null,k);c.stroke();c.lineCap='round'
    }
   },
   still(p,g){
    const c=p.c,{cx,cy,r,plane}=g,s=dial(p,g),e=max(2,r*.035);
    if(plane){
     // Everything that can sound lies within the square of tiles that stands on its corner.
     polygon(c,[[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]],plate(p));lay(p,s,true);
     const n=max(6,round(r*1.414/16)),w=max(3,r*.055);
     for(let k=0;k<4;k++)for(let i=0;i<n;i++){
      c.save();c.translate(cx,cy);c.rotate(k*PI/2);c.translate(0,-r);c.rotate(PI/4);
      front(c,r*1.414*i/n+.4,-w,r*1.414/n-.8,w,box[[0,1,0,1][k]]===box[0]?i%2?box[0]:deep(box[0],.22):i%2?box[1]:deep(box[1],.22));c.restore()
     }
     p.line2(cx-r,cy,cx+r,cy,p.sub,1,.6);p.line2(cx,cy-r,cx,cy+r,p.sub,1,.6);
     p.line2(cx-r*.5,cy-r*.5,cx+r*.5,cy+r*.5,p.sub,1,.3);p.line2(cx+r*.5,cy-r*.5,cx-r*.5,cy+r*.5,p.sub,1,.3)
    }else{
     p.box(cx-r-e,cy-r-e+1.5,2*(r+e),2*(r+e),deep(plate(p),.35),e*1.4);p.box(cx-r-e,cy-r-e,2*(r+e),2*(r+e),plate(p),e*1.4);
     lay(p,s,false);
     for(const u of r>60?[1/3,2/3]:[])p.ring(cx,cy,r*u,p.sub,1,.34);p.ring(cx,cy,r,p.sub,1.4,.9);
     for(let k=0;k<4;k++){const a=k*PI/4;p.line2(cx-r*sin(a),cy+r*cos(a),cx+r*sin(a),cy-r*cos(a),p.sub,1,k%2?.16:.4)}
    }
   },
   live(p,g,body,edge){
    const s=dial(p,g),{n,u,i}=s;
    film(p,'dial',s.x,s.y,n,n,s.d,px=>{for(let k=0;k<n*n;k++)if(u[k]<=body[i[k]])px[k]=rims[min(4,floor(u[k]*5))]});
    lay(p,s,false);
    const c=p.c;c.lineJoin='round';
    const own=p.outline(g,body);c.strokeStyle=p.ink;c.lineWidth=g.r>70?1.4:1;c.stroke(own);
    if(edge){c.globalAlpha=.6;c.lineWidth=.9;c.stroke(p.outline(g,edge));c.globalAlpha=1}
   },
   rays(p,g,body,edge,past){
    // Rods pushed into the plate, one for every direction that sounds.
    const c=p.c,k=g.r>110?3:4,w=max(1.4,g.r*.02);c.lineCap='butt';
    if(past){c.globalAlpha=.45;c.lineWidth=w;c.strokeStyle=box[0];p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
    c.lineWidth=w;c.strokeStyle=p.sheet('rods',g.cx-g.r,g.cy-g.r,2*g.r,2*g.r,q=>{for(let i=5;i>0;i--)dot(q,g.r,g.r,g.r*i/5*(i===5?1.05:1),box[i-1])},'no-repeat');p.spokes(g,body,null,k);c.stroke();
    c.strokeStyle=p.ink;p.spokes(g,edge,body,k);c.stroke();c.lineCap='round'
   },
   dots(p,g,spots,layers){
    // The more sound falls on a stud, the hotter its colour. The wider circle makes up for the large studs of a small dial.
    const s=dial(p,g),n=s.n;
    film(p,'dial',s.x,s.y,n,n,s.d,px=>p.crowd({...g,cy:g.cy-(g.half?s.d/2:0),r:g.r*max(1,(31/n)**2)},spots,layers,s.d,(x,y,u)=>{
     let i=floor((x-s.x)/s.d),k=floor((y-s.y)/s.d);const m=n>>1;if(!(i>=0&&k>=0&&i<n&&k<n))return;
     // A square on the frame itself belongs to the last stud within it.
     if(g.plane)while(s.v[k*n+i]>1)if(abs(k-m)>=abs(i-m))k-=Math.sign(k-m);else i-=Math.sign(i-m);
     px[k*n+i]=rims[min(4,floor(u*5))]
    }));
    lay(p,s,g.plane)
   },
   wire(p,g,spots,layers){
    const q=layers.at(-1);itself.space.dots(p,g,spots,layers.slice(0,-1));if(!q)return;
    const c=p.c;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);c.lineWidth=.9;c.strokeStyle=p.ink;c.globalAlpha=.7;c.stroke();c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const up=q.x0===q.x1,len=abs(up?q.y1-q.y0:q.x1-q.x0),t=p.mini?5:8,x=min(q.x0,q.x1),y=min(q.y0,q.y1),n=max(2,round(len/t/2)*2);
    const [X,Y,W,H]=up?[x-t/2,y-t/2,t,len+t]:[x-t/2,y-t/2,len+t,t];
    p.box(X,Y+1,W,H,deep(loose(p),.35),2);p.box(X,Y,W,H,loose(p),2);
    for(let i=0;i<=n;i++){const d=len*i/n;knob(p.c,up?x:x+d,up?y+d:y,t*(i===n/2?.4:.24),i===n/2?lit(loose(p),.35):undefined)}
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const u=(v+1)/2,x=q.x0+(q.x1-q.x0)*u,y=q.y0+(q.y1-q.y0)*u,mx=(q.x0+q.x1)/2,my=(q.y0+q.y1)/2,t=p.mini?3:5,col=q.kind==='corr'?v<0?box[4]:box[1]:box[0];
    if(q.x0===q.x1){p.box(x-t/2,min(y,my),t,abs(y-my),col);p.box(x+t/2-1.2,min(y,my),1.2,abs(y-my),deep(col,.25))}
    else{p.box(min(x,mx),y-t/2,abs(x-mx),t,col);p.box(min(x,mx),y+t/2-1.2,abs(x-mx),1.2,deep(col,.25))}
    button(p,x,y,p.mini?5:7.5,q.kind==='corr'?col:box[2])
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)front(p.c,z.x0,y-2,z.len,4,loose(p))},
   live(p,z){
    // Flat plates piled up on both sides of a rail, quiet ones inside, loud ones outside. The studs end at the peak.
    const w0=p.mini?7:12,t=p.mini?3:4.5,k=p.mini?1.2:2;
    z.steps(w0,'pile',({x,w,y,amp,lo,hi,i})=>{
     const c=p.c,u=max(hi,-lo);if(u<.004)return;
     const W=w-1,shade=i%2?0:.14,tint=v=>deep(hue(min(.99,v)),shade);
     for(const e of [-1,1]){
      const len=max(1,(e<0?hi:-lo)*amp);if(len<=k+1){fill(c,x,e<0?y-len:y,W,len,tint(0));continue}
      const end=y+e*(len-k),n=max(1,round((len-k)/t)),d=(len-k)/n;
      const cap=tint((len-k)/amp);
      for(let j=0;j<n;j++){const Y=e<0?y-d*(j+1):y+d*j,v=j===n-1?cap:tint(d*(j+.5)/amp);fill(c,x,Y,W,d,v);fill(c,x,Y,W,.9,lit(v,.35));fill(c,x,Y+d-1.1,W,1.1,deep(v,.4))}
      fill(c,x+W-1.4,min(y,end),1.4,len-k,tinge('#0b162638'));
      const s=W/2,b=s*.6;for(let j=0;j<2;j++)fill(c,x+s*j+(s-b)/2,e<0?end-k:end,b,k,e<0?lit(cap,.18):deep(cap,.3))
     }
    }).show()
   }
  },
  gram:{
   live(p,z){
    // Every cell is one whole stud, and its colour is the level.
    const {b}=z,q=snap(p,z),d=q.n(max(p.mini?4:5,min(6,b.h/34))),cols=floor(b.w/d),rows=floor(b.h/d),B={x:q.x(b.x+(b.w-cols*d)/2),y:q.y(b.y+(b.h-rows*d)/2),w:cols*d,h:rows*d};
    const low=p.light?tinge('#c9d6e4'):tinge('#22344c');z.raster(B,[low,mixRGB(low,box[0],.5),...box],cols,rows);
    p.c.drawImage(p.sprite(['caps',cols,rows].join(),B.w,B.h,c=>{
     // The plate between the studs lies in the shade of its own colour, the top of each stud catches the light.
     c.beginPath();c.rect(0,0,B.w,B.h);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=(i+.5)*d,y=(j+.5)*d,r=d*.39;c.moveTo(x+r,y);c.arc(x,y,r,0,2*PI,true)}
     c.fillStyle=p.light?tinge('#0b16264d'):tinge('#0b16267a');c.fill('evenodd');
     const arc=(dx,dy,r,from,to,col,w)=>{c.beginPath();for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=(i+.5)*d+dx,y=(j+.5)*d+dy;c.moveTo(x+r*cos(from),y+r*sin(from));c.arc(x,y,r,from,to)}c.strokeStyle=col;c.lineWidth=w;c.stroke()};
     arc(d*.02,d*.05,d*.41,PI*-.1,PI*.75,tinge('#0b16266e'),max(.6,d*.1));arc(0,0,d*.27,PI*1.0,PI*1.6,tinge('#ffffff8c'),max(.6,d*.12));
     // Four studs by two are one brick. The joints of every second row are shifted by half a brick.
     const J=max(1,d*.24);c.beginPath();for(let j=0;j<rows;j+=2){if(j)c.rect(0,j*d-J/2,B.w,J);for(let i=j%4?2:4;i<cols;i+=4)c.rect(i*d-J/2,j*d,J,2*d)}c.fillStyle=p.light?tinge('#fffdf4'):tinge('#0c141d');c.fill()
    }),B.x,B.y,B.w,B.h)
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/22),4,7),m=cmp(round(b.w/15),10,40),dx=b.w*.1,rise=b.h*.5,w=(b.w-dx)/m,t=p.mini?1.6:2.6;
    for(const r of z.rows(n)){
     const x0=b.x+dx*(1-r.u),y=b.y+rise+(b.h-rise-1)*r.u,col=mixRGB(p.bg,[box[0],box[1],box[2],box[3],box[4]][(n-1-r.j)%5],.35+.65*r.u),tops=[];
     for(let i=0;i<m;i++){let v=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)v=max(v,r.v(k));tops.push(min(y-2,y-v*rise*.96+t))}
     const put=(dx,dy,W,H,ink)=>{c.beginPath();tops.forEach((T,i)=>c.rect(x0+i*w+dx,T+dy,W,H||y-T));c.fillStyle=ink;c.fill()};
     put(0,0,w-.8,0,col);put(w-3,0,2.2,0,deep(col,.25));put(0,0,w-.8,1.2,lit(col,.4));
     put(w*.1,-t,w*.3,t,lit(col,.12));put(w*.55,-t,w*.3,t,lit(col,.12))
    }
   }
  },
  vol:{
   layout(p,z){
    const q=snap(p,z);
    for(const t of z.tracks){if(!z.up&&!p.mini){const h=min(z.h*(z.bare?.26:.2),40);t.y+=(t.h-h)/2;t.h=h}for(const k of ['x','w','h'])t[k]=q.n(t[k]);t.x=q.x(t.x);t.y=q.y(t.y)}
   },
   still(p,z){
    const c=p.c;
    for(const t of z.tracks){
     p.box(t.x-2,t.y-2,t.w+4,t.h+5,deep(plate(p),.3),3);
     c.drawImage(row(p,'bed'+z.up,t.w,t.h,z.up,()=>plate(p),z.hot),t.x,t.y,t.w,t.h);
     if(z.up)p.text(t.name,t.x+t.w/2,t.y+t.h+13,11,p.sub,'center');else p.text(t.name,z.x+(p.mini?9:14),t.y+t.h/2,p.mini?11:14,p.ink,'left','read')
    }
    const [a,b]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-7,a.y+a.h*(1-u),10,p.sub,'right');
     else if(!p.mini&&a.w>220&&z.y+z.h-b.y-b.h>18)p.text(num(db,0),min(b.x+b.w*u,b.x+b.w-4),b.y+b.h+13,10,p.sub,'center')
    }
   },
   live(p,z){
    const c=p.c,ink=u=>u>z.hot?box[4]:hue(u*.87);
    for(const t of z.tracks){
     const img=row(p,'bricks'+z.up,t.w,t.h,z.up,ink,z.hot);
     p.part(img,t,t.body,t.peak,z.up,p.light?.45:.62);p.part(img,t,0,t.body,z.up);
     const line=(u,w,col)=>z.up?p.box(t.x-2,t.y+t.h*(1-u)-w/2,t.w+4,w,col,1):p.box(t.x+t.w*u-w/2,t.y-2,w,t.h+4,col,1);
     if(t.body>0)line(t.body,1.5,p.ink);
     // The highest moment stays as a flat tile laid across.
     if(t.hold>0){const u=min(1,t.hold),col=t.hold>z.hot?box[4]:digits(p);line(u,6,deep(col,.45));line(u-(z.up?-1:1)/(z.up?t.h:t.w),4,col)}
    }
   }
  },
  loud:{
   still(p,z){
    const {bare,d,W,x,y}=desk(p,z);if(bare)return;p.box(x-1,y-1,W*d+2,5*d+3.5,deep(plate(p),.35),2);fill(p.c,x,y,W*d,5*d,plate(p));p.c.drawImage(studs(p,W,5,d),x,y,W*d,5*d)
   },
   live(p,z){
    const {bare,d,W,x,y}=desk(p,z),on=z.now*stairs.length,white=abgr(digits(p)),red=rims[4],goal=z.goal==null?-1:round(z.goal*stairs.length);
    film(p,'loud',x,y,W,5,d,px=>{
     spell(px,W,z.value,0,0,white,red);
     if(!bare)stairs.forEach(([k,j],i)=>{const at=(4-j)*W+W-5+k;if(i<on)px[at]=rims[k];else if(i===goal)px[at]=white});
    });
    if(!bare)p.c.drawImage(studs(p,W,5,d),x,y,W*d,5*d)
   }
  },
  towers:{
   still(p,z){
    const {b,end}=z,c=p.c;
    for(const q of z.ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.sub,1,p.light?.24:.2);
    for(const t of z.cols){
     const w=min(t.w*.8,54),a=w*.82,s=a/2;
     polygon(c,[[t.x-a,end-w*.25],[t.x,end-w*.25-s],[t.x+a,end-w*.25],[t.x,end-w*.25+s]],plate(p));
     // The wanted share: a strip of tiles on either side.
     if(t.lo!=null&&t.hi!=null)for(const e of [-1,1]){const n=max(1,round((t.lo-t.hi)/8)),h=(t.lo-t.hi)/n;for(let i=0;i<n;i++)front(c,t.x+e*(w*.5+9)-4,t.hi+i*h,8,h-.6,i%2?p.b:deep(p.b,.2))}
    }
   },
   live(p,z){
    const c=p.c,inks=posts(p),{b,end}=z;
    for(const t of z.cols){
     const w=min(t.w*.8,54),col=t.out?box[4]:inks[t.i],h=w/2+w*.09,H=b.h+w;
     // The highest moment is a flat tile that still hangs in the air.
     if(t.hold!=null&&t.hold<end-h-2&&t.hold<t.y-1.5)c.drawImage(p.sprite('lift',w,w/2+3,g=>{const s=w/4,v=p.light?tinge('#8ea2b8'):tinge('#f4f1e6');polygon(g,[[0,s],[w/2,2*s],[w/2,2*s+3],[0,s+3]],deep(v,.2));polygon(g,[[w/2,2*s],[w,s],[w,s+3],[w/2,2*s+3]],deep(v,.45));polygon(g,[[0,s],[w/2,0],[w,s],[w/2,2*s]],v)}),t.x-w/2,t.hold,w,w/2+3);
     if(t.v>.004){
      // The back corner of the lid lies behind the studs and marks the level. A quiet block still has its lid, and the number stands over it.
      const back=w*.086,y=min(t.y-back,end-h);t.y=y+back;const from=y+w*.09+w/4,img=tower(p,w,H,col),k=img.height/H;
      c.drawImage(img,0,(H-(end-from))*k,img.width,(end-from)*k,t.x-w/2,from,w,end-from);c.drawImage(lid(p,w,col),t.x-w/2,y,w,h)
     }
    }
   }
  },
  tone:{
   still(p,z){
    const {b,band,zero}=z,c=p.c,s=site(p,z);
    for(const y of z.ys)if(y!==zero)p.line2(b.x,y,b.x+b.w,y,p.sub,1,p.light?.24:.2);
    if(band){
     // The plan of the target: outlines of the bricks that may be there, one for each step of the scale.
     const edge=p.light?p.a:lit(p.a,.1);
     for(const v of s.list){
      const x=v.x-s.w/2;fill(c,x,v.hi,s.w,v.lo-v.hi,mixRGB(p.bg,p.a,p.light?.12:.16));
      c.beginPath();
      for(const e of [-1,1]){const to=e<0?v.hi:v.lo;for(let j=0,y=zero;e<0?y>to+1:y<to-1;j++,y+=e*s.h){const h=min(s.h,abs(to-y)),Y=e<0?y-h:y;c.rect(x+1,Y+1,s.w-2,max(.1,h-2))}}
      c.strokeStyle=p.a;c.globalAlpha=p.light?.45:.42;c.lineWidth=.9;c.stroke();c.globalAlpha=1;
      fill(c,v.x-v.w/2,v.hi-1,v.w,2,edge);fill(c,v.x-v.w/2,v.lo-1,v.w,2,edge)
     }
    }
    front(c,b.x,zero-2,b.w,band?4:3,loose(p));
    for(const x of z.xs)p.line2(x,z.end+1,x,z.end+4,p.sub,1.4,.8)
   },
   live(p,z){
    const {b,band,zero}=z,c=p.c,s=site(p,z),k=min(4,s.h*.42),half=band?2:0;
    // One picture of the whole wall in each colour, counted from the zero line. The columns show parts of it.
    const wall=(name,ink)=>p.sheet(['wall',name,s.n,s.h].join(),b.x,b.y,b.w,b.h,(g,W,H)=>{
     const m=zero-b.y;for(const v of s.list){const x=v.x-b.x-s.w/2,col=ink(v.k);for(const e of [-1,1])for(let j=0,y=m;e<0?y>0:y<H;j++,y+=e*s.h)for(const [f,q] of j%2?[[0,.5],[.5,1]]:[[0,1]])front(g,x+s.w*f,e<0?y-s.h:y,s.w*(q-f)-.7,s.h-.7,(j+(f?1:0))%2?col:deep(col,.09))}
    },'no-repeat');
    const good=[],bad=[],edge=[],add=(list,x,y0,y1,w=s.w)=>{if(y1-y0>.3)list.push([x,y0,w,y1-y0])},put=(list,ink)=>{if(!list.length)return;c.beginPath();for(const r of list)c.rect(...r);c.fillStyle=ink;c.fill()};
    const tips=[[],[]],m=max(2,round(s.w/9)),d=s.w/m;
    for(const v of s.list){
     // The point of the song that is furthest off within the column. Without a target, the loudest one.
     let y=zero;for(let i=round(v.k*180/s.n),e=round((v.k+1)*180/s.n);i<=e;i++){const Y=z.pts[i][1];if(band?abs(Y-zero)>abs(y-zero):Y<y)y=Y}
     y=max(b.y+k,min(z.end,y));
     const x=v.x-s.w/2,up=y<zero,e=band?up?max(y,min(zero,v.hi)):min(y,max(zero,v.lo)):y;
     if(up){add(good,x,e,zero-half);add(bad,x,y,e);if(zero-y>3)for(let i=0;i<m;i++)add(tips[band&&y<v.hi?1:0],x+d*(i+.22),y-k,y,d*.56)}
     else{add(good,x,zero+half,e);add(bad,x,e,y)}
     edge.push([x,up?y:y-1.4,s.w,1.4])
    }
    const four=k=>posts(p)[min(3,floor(4*k/s.n))];
    put(good,band?wall('good',()=>box[1]):wall('four',four));put(bad,wall('bad',()=>box[4]));
    put(tips[0],band?lit(box[1],.16):p.tile('fours'+s.n,b.x,b.y,b.w,4,(g,W,H)=>{for(const v of s.list)fill(g,v.x-b.x-s.w/2-1,0,s.w+2,H,lit(four(v.k),.16))}));put(tips[1],lit(box[4],.16));
    // The bright edge is the reading. The studs stand on it.
    put(edge,p.light?p.ink:digits(p))
   }
  },
  history:{
   still(p,z){
    const {b}=z;for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.sub,1,p.light?.24:.2);
    if(z.goal!=null)for(let x=b.x;x<b.x+b.w-4;x+=16)p.box(x,z.goal-1.5,11,3,box[4],1)
   },
   live(p,z){
    // Momentary loudness is a wall in running bond, cut off where it was measured.
    const {b,end}=z,c=p.c,h=p.mini?6:9,w=h*2.2,wall=p.tile('bond',b.x,end-4*h,w*4,h*4,g=>{for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const v=[box[0],deep(box[0],.12),lit(box[0],.08)][(i*2+j*3+9)%3];front(g,i*w+(j%2?w/2:0),j*h,w-.8,h-.8,v)}});
    c.beginPath();for(const run of z.lines[0])if(run.length>1){c.moveTo(run[0][0],end);for(const v of run)c.lineTo(...v);c.lineTo(run.at(-1)[0],end);c.closePath()}
    c.fillStyle=wall;c.fill();for(const run of z.lines[0])p.stroke(run,lit(box[0],.45),1.4);
    for(const k of [1,2]){for(const run of z.lines[k])cord(p,run,z.inks[k],1.8);const at=z.lines[k].at(-1)?.at(-1);if(at)button(p,...at,p.mini?4:5.4,z.inks[k])}
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)for(let x=z.b.x+6;x<z.b.x+z.b.w;x+=12)knob(p.c,x,y,2.6,plate(p))},
   live(p,z){
    // Columns of bricks stand on the line of 0 and hang from it. The cord over them is the exact signal.
    const c=p.c,{b}=z,n=max(8,round(b.w/(p.mini?8:12))),W=b.w/n,k=p.mini?4.5:6;
    z.lines.forEach((pts,l)=>{
     const col=l?box[2]:box[0],o=z.lanes[l],faces=[],joints=[],tops=[];
     for(let i=0;i<n;i++){
      const y=pts[round((i+.5)/n*(pts.length-1))][1],x=b.x+W*i+.6,w=W-1.2,h=abs(y-o),a=min(y,o);if(h<1)continue;
      faces.push([x,a,w,h]);tops.push([x,a,w,1]);joints.push([x+w-1.6,a,1.6,h]);for(let d=k;d<h;d+=k)joints.push([x,y<o?o-d:o+d-.9,w,.9])
     }
     for(const [list,v] of [[faces,col],[tops,lit(col,.4)],[joints,deep(col,.28)]]){c.beginPath();for(const q of list)c.rect(...q);c.fillStyle=v;c.fill()}
     cord(p,lean(pts),p.ink)
    })
   }
  },
  vu:{
   layout(p,z){const q=snap(p,z);for(const t of z.tracks){const h=min(t.h*1.25,26);t.y=q.y(t.y+(t.h-h)/2);t.h=q.n(h);t.x=q.x(t.x);t.w=q.n(t.w)}},
   still(p,z){for(const t of z.tracks){p.box(t.x,t.y+2,t.w,t.h,deep(plate(p),.35),t.h/2);p.c.drawImage(beam(p,'beam0',t.w,t.h,15,()=>loose(p)),t.x,t.y,t.w,t.h);p.box(t.x+t.w*z.zero-1,t.y-5,2,4,p.ink)}},
   live(p,z){
    for(const t of z.tracks){
     p.part(beam(p,'beam',t.w,t.h,15,u=>u>z.zero?box[4]:u>z.zero-.17?box[2]:box[1]),t,0,t.u);
     if(t.u>0)p.box(t.x+t.w*t.u-1.5,t.y-3,3,t.h+6,p.ink,1.5)
    }
   }
  },
  corr:{
   still(p,z){
    const y=z.b.y+z.b.h/2;itself.slider.still(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y})
   },
   live(p,z){
    const {big,v}=z,c=p.c,y=z.b.y+z.b.h/2,q=snap(p,z),W=17,d=max(q.one,floor(min(big.h*.8/5,big.w*.6/W)*q.a)/q.a),x=q.x(big.x),Y=q.y(big.y+(big.h-5*d)/2);
    if(Number.isFinite(v)){
     film(p,'corr',x,Y,W,5,d,px=>spell(px,W,z.text,0,0,v<0?rims[4]:abgr(digits(p)),v<0?abgr(digits(p)):rims[4]));
     c.save();c.beginPath();cover(c,z.text,x,Y,d);c.clip();c.drawImage(studs(p,W,5,d),x,Y,W*d,5*d);c.restore();
     // Two bricks: pressed together when both channels agree, pulled apart the more they oppose each other.
     const w=min(big.w*.24,big.h*.72),h=w*.36,k=h*.24,X=big.x+big.w-w-big.w*.03,gap=(1-v)/2*(big.h-2*h-k*2),foot=big.y+(big.h+2*h+gap+k)/2;
     const one=col=>p.sprite('pair'+col,w,h+k,g=>{teeth(g,0,0,w,k+1,4,col);front(g,0,k,w,h,col)});
     c.drawImage(one(box[0]),X,foot-h-k,w,h+k);c.drawImage(one(box[2]),X,foot-2*h-k-gap,w,h+k);
     itself.slider.live(p,{x0:z.at(-1),y0:y,x1:z.at(1),y1:y,kind:'corr'},v)
    }else p.text(z.text,big.x,big.y+big.h/2,min(30,big.h*.6),p.sub,'left','figure')
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const t=long(p,r);p.c.drawImage(t.img(loose(p)),t.x,t.y,t.w,t.h)}},
   live(p,z){for(const r of z.rows)if(r.v!=null){const t=long(p,r);p.part(t.img(r.i?box[3]:box[1]),t,0,r.v);p.box(t.x+t.w*r.v-1,t.y,2,t.h,p.ink,1)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.2;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // What the filter takes away: the outlines of bricks that are missing, from 0 dB down to the rail.
   c.beginPath();c.moveTo(z.pts[0][0],z.zero);for(const v of z.pts)c.lineTo(v[0],max(z.zero,v[1]));c.lineTo(z.pts.at(-1)[0],z.zero);c.closePath();
   c.fillStyle=mixRGB(p.bg,box[1],.5);c.globalAlpha=p.light?.12:.16;c.fill();c.globalAlpha=1;
   c.fillStyle=p.tile('missing',0,z.zero,44,24,g=>{g.globalAlpha=p.light?.42:.4;g.strokeStyle=p.light?p.ink:p.sub;g.lineWidth=.9;for(const [x,y] of [[0,0],[-22,12],[22,12]]){g.strokeRect(x+1.5,y+3.5,41,8);for(let i=0;i<4;i++)g.strokeRect(x+5+i*10,y+1.2,5,2.3)}});c.fill();
   // A bent rail with its studs.
   for(const [w,col,dx] of [[11,p.bg,0],[8.5,deep(box[1],.4),1],[7.4,box[1],0]]){c.save();c.translate(0,dx);c.lineCap='butt';c.lineWidth=w;c.strokeStyle=col;c.stroke(path);c.restore()}
   c.beginPath();let way=0,[X0,Y0]=z.pts[0];for(const [u,v] of z.pts){const d=hypot(u-X0,v-Y0);for(;way<=d;way+=9){const k=d?way/d:0,a=X0+(u-X0)*k,q=Y0+(v-Y0)*k;c.moveTo(a+1.7,q);c.arc(a,q,1.7,0,2*PI)}way-=d;X0=u;Y0=v}c.fillStyle=lit(box[1],.45);c.fill();
   p.box(x-1.5,22,3,max(0,y-32),p.ink,1.5,.55);p.box(x-1.5,y+10,3,max(0,b.h-y-10),p.ink,1.5,.55);
   // The handle is a round-ended piece with two studs.
   p.box(x-16,y-8,32,18,deep(box[4],.45),9);p.box(x-16,y-9,32,17,box[4],8.5);knob(c,x-7.5,y-.8,4.6,lit(box[4],.24));knob(c,x+7.5,y-.8,4.6,lit(box[4],.24));
   const w=p.wide(z.info,12,'read')+18,X=cmp(x-w/2,0,max(0,b.w-w));p.box(X,1,w,20,deep(box[2],.35),3);p.box(X,0,w,19,box[2],3);p.text(z.info,X+w/2,10,12,tinge('#1b2430'),'center','read')
  }
 };
 // The squares that a number covers, as a path.
 function cover(c,v,x,y,d){let k=0;for(const s of v){const g=glyphs[s],w=wide(s);if(g)g.split(' ').forEach((bits,j)=>{for(let i=0;i<w;i++)if(bits>>(w-1-i)&1)c.rect(x+(k+i)*d,y+j*d,d,d)});k+=w+1}}
 // The building site of the tonal balance: n columns, and bricks as high as 1, 2 or 3 dB (3, 6 or 12 without a target).
 function site(p,z){
  const {b}=z,px=b.h/(z.off?24:84),h=(z.off?[1,2,3]:[3,6,12]).map(v=>v*px).find(v=>v>=(p.mini?4.5:6))||3*px,n=cmp(round(b.w/(p.mini?22:27)),8,24),list=z.columns(n);
  return {n,h,list,w:b.w/n-(p.mini?2:4)}
 }
 // A plate from the side, 24 studs long: one for each decibel.
 function long(p,r){
  const h=max(5,min(20,r.h*.32)),k=h*.34,t={x:r.x,y:r.y+r.h*.74-h/2,w:r.w,h};
  t.img=col=>p.sprite('long'+col,t.w,h,c=>{teeth(c,0,0,t.w,k+1,24,col);for(let i=0;i<6;i++)front(c,t.w*i/6,k,t.w/6-.6,h-k,i%2?col:deep(col,.1))});
  return t
 }
});

'use strict';
// Cubism. A collage of 1913: every meter is cut from the same few papers and pasted a little beside its own outline.
design(5,(tinge,itself)=>{
 const {PI,sin,cos,min,max,round,floor,hypot,abs}=Math,TAU=PI*2;
 const cut='"Futura Condensed ExtraBold","Futura","Avenir Next Condensed",sans-serif',plain='Futura,"Avenir Next",sans-serif';
 const night={blue:tinge('#4f87c9'),teal:tinge('#5c978a'),ochre:tinge('#e2ab42'),clay:tinge('#d9694a'),cream:tinge('#f1e3c3'),black:tinge('#0c0d11'),news:tinge('#e4d6b6'),print:tinge('#4a4337'),grain:tinge('#a9701f'),mute:tinge('#34353c')};
 const day={blue:tinge('#2b5c9e'),teal:tinge('#4c8a7d'),ochre:tinge('#e0a63c'),clay:tinge('#cf5636'),cream:tinge('#fffaf0'),black:tinge('#1b191a'),news:tinge('#dfcfa9'),print:tinge('#6a5d47'),grain:tinge('#a56c1c'),mute:tinge('#e2d5ba')};
 const K=p=>p.light?day:night,rnd=noiseV;
 // The papers. Plain ones are a colour, printed ones a sheet that starts at (x,y).
 const stock=(p,kind,x=0,y=0)=>{
  const k=K(p);
  if(kind==='news'||kind==='dim')return p.tile(kind,x,y,92,70,(g,w,h)=>{
   const pale=kind==='dim',ink=pale?mixRGB(k.mute,p.ink,.17):k.print;fill(g,0,0,w,h,pale?k.mute:k.news);
   for(let col=0;col<2;col++)for(let j=0;j<14;j++){
    const X=col*46+2,Y=j*5+1.6;
    if(col===1&&j>3&&j<6){if(j===4)fill(g,X,Y,38,6.4,ink);continue}
    for(let u=0,i=0;u<40;i++){const d=3+rnd(col*91+j*17+i)*9;fill(g,X+u,Y,min(d,41-u),1.5,ink);u+=d+1.8}
   }
  });
  // A strip of newspaper with headlines, columns and one picture. Quiet enough for other papers to lie on it.
  if(kind==='strip')return p.tile(kind,x,y,276,70,(g,w,h)=>{
   fill(g,0,0,w,h,p.light?k.news:tinge('#cdbd98'));const ink=p.light?mixRGB(k.news,k.print,.62):tinge('#8a7c61');
   for(let col=0;col<6;col++)for(let j=0;j<14;j++){
    const X=col*46+2,Y=j*5+1.6,head=[3,9,6,1,11,5][col];
    if(j===head+1)continue;if(j===head){fill(g,X,Y,38,6.4,ink);continue}
    for(let u=0,i=0;u<40;i++){const d=3+rnd(col*91+j*17+i)*9;fill(g,X+u,Y,min(d,41-u),1.4,ink);u+=d+1.8}
   }
  });
  if(kind==='wood')return p.tile(kind,x,y,96,54,(g,w,h)=>{
   fill(g,0,0,w,h,k.ochre);g.strokeStyle=k.grain;
   for(let j=0;j<9;j++){
    g.beginPath();g.lineWidth=j%3?.8:1.7;
    for(let u=-4;u<=w+4;u+=4)g.lineTo(u,j*6+3+2.1*sin(TAU*u/w+j*.9)+1.1*sin(TAU*2*u/w+j*2.1));g.stroke()
   }
  });
  if(kind==='dots')return p.tile(kind,x,y,9,9,(g,w,h)=>{fill(g,0,0,w,h,k.cream);fill(g,2.6,2.6,3.8,3.8,k.black)});
  if(kind==='hatch'||kind==='stripe')return p.tile(kind,x,y,6,6,(g,w,h)=>{
   fill(g,0,0,w,h,kind==='hatch'?k.cream:k.clay);g.strokeStyle=kind==='hatch'?k.black:k.cream;g.lineWidth=kind==='hatch'?1.5:1.2;
   g.beginPath();for(const d of [-6,0,6]){g.moveTo(d-1,h+1);g.lineTo(d+h+1,-1)}g.stroke()
  });
  return k[kind]
 };
 const shape=(c,q)=>{for(let i=0;i<q.length;i++)i?c.lineTo(q[i][0],q[i][1]):c.moveTo(q[0][0],q[0][1]);c.closePath()};
 // Many pieces of one paper in one go.
 const paste=(p,list,col,al=1)=>{if(!list.length)return;const c=p.c;c.globalAlpha=al;c.beginPath();for(const q of list)shape(c,q);c.fillStyle=col;c.fill();c.globalAlpha=1};
 const outline=(p,list,col=p.ink,w=1,dx=0,dy=0,al=1)=>{
  if(!list.length)return;const c=p.c;c.save();c.translate(dx,dy);c.lineJoin='miter';c.miterLimit=3;c.beginPath();for(const q of list)shape(c,q);
  c.globalAlpha=al;c.lineWidth=w;c.strokeStyle=col;c.stroke();c.restore()
 };
 // The rim under the measured line, with half its points: of every four neighbours the highest and the lowest stay.
 const sparse=q=>{
  if(q.length<400)return q;const o=[];
  for(let i=0;i<q.length;i+=4){let a=i,b=i;for(let j=i+1;j<i+4&&j<q.length;j++){if(q[j][1]<q[a][1])a=j;if(q[j][1]>q[b][1])b=j}o.push(q[min(a,b)]);if(a!==b)o.push(q[max(a,b)])}
  o.push(q[q.length-1]);return o
 };
 const bold=(p,pts,w,col=p.ink,edge=2.2)=>{const c=p.c;c.lineJoin='bevel';if(edge)p.stroke(sparse(pts),p.light?K(p).cream:K(p).black,w+edge);p.stroke(pts,col,w);c.lineJoin='round'};
 // The pointer of this skin: a black wedge whose tip stands on the value.
 const wedge=(p,x,y,size,dir=0,col=p.ink)=>{
  const s=size,q=[[0,0],[-s*.62,-s*1.25],[s*.5,-s*1.05]].map(([a,b])=>dir===1?[x+b,y+a]:[x+a,dir?y-b:y+b]);
  outline(p,[q],p.bg,2.4);paste(p,[q],col)
 };
 // A still life for the half circle: a guitar stands on the table in front of a few papers. The sound is cut out of this sheet.
 const guitar=(p,r)=>{
  const c=p.c,k=K(p),P=(u,v)=>[r+u*r,r-v*r],at=q=>q.map(v=>P(...v)),put=(q,s,...o)=>paste(p,[at(q)],stock(p,s,...P(...(o.length?o:q[0]))));
  const w=max(.8,r/170);c.lineCap='butt';c.lineJoin='miter';
  fill(c,0,0,2*r,r,k.blue);
  put([[-1,.3],[-.36,1],[-1,1]],'teal');put([[-1,0],[-.72,0],[-.46,.62],[-1,.36]],'news');put([[-.62,.42],[-.36,.66],[-.5,1],[-.86,.62]],'hatch');put([[-.36,.6],[-.04,.72],[-.04,1],[-.3,1]],'teal');put([[-.36,.6],[-.2,.66],[-.3,1]],'news');
  put([[.16,1],[.3,.3],[.86,.5],[.7,1]],'news',.1,1);put([[.52,0],[1,0],[1,.56],[.7,.52]],'teal');put([[.34,.62],[.62,.44],[.74,.8],[.5,.98]],'clay');put([[.66,0],[.84,0],[.76,.34]],'hatch');
  // One side of the body is wood, the other is paper and sits a little lower: the two halves do not meet.
  const side=(s,d,x,flat)=>{
   const [X,Y]=P(x,-d),f=(u,v)=>[X+s*u*r,Y-v*r];c.beginPath();c.moveTo(...f(0,0));c.lineTo(...f(.44,0));
   c.bezierCurveTo(...f(.6,.2),...f(.46,.36),...f(.31,.4));c.bezierCurveTo(...f(.24,.44),...f(.33,.5),...f(.33,.57));c.bezierCurveTo(...f(.33,.7),...f(.14,.72),...f(0,.68));c.closePath();
   c.fillStyle=flat;c.fill();c.strokeStyle=k.black;c.lineWidth=w*1.5;c.stroke()
  };
  side(-1,0,.02,stock(p,'wood',...P(0,0)));side(1,.07,.03,k.cream);
  put([[.03,0],[.36,0],[.03,.24]],'hatch');put([[-.45,.02],[-.24,0],[-.02,.2],[-.3,.3]],'blue',-.3,.1);put([[-.3,.3],[-.02,.2],[-.02,.12],[-.16,.12]],'black');
  // The hole in two halves, the neck and its strings.
  for(const [a,b,R,x,col] of [[PI/2,PI*1.5,.125,.012,k.black],[-PI/2,PI/2,.1,.034,k.blue]]){c.beginPath();c.arc(...P(x,.36),R*r,a,b);c.closePath();c.fillStyle=col;c.fill()}
  put([[-.055,.4],[.085,.43],[.07,1],[-.03,1]],'black');
  c.strokeStyle=k.ochre;c.lineWidth=w;c.beginPath();for(let v=.5;v<1;v+=.07){c.moveTo(...P(-.05,v));c.lineTo(...P(.08,v+.01))}c.stroke();
  for(const [x,X] of [[-.045,-.02],[-.01,.004],[.03,.03],[.065,.055]]){p.line2(...P(x,.1),...P(X,.42),k.black,w);p.line2(...P(X,.42),...P(X,1),k.cream,w)}
  put([[-.11,.07],[.13,.085],[.13,.12],[-.11,.105]],'black');
  outline(p,[[[-.36,1],[-1,.3]],[[-.72,0],[-.46,.62]],[[.235,.62],[.16,1]],[[.52,0],[.7,.52],[1,.56]],[[.34,.62],[.62,.44],[.74,.8]]].map(at),k.black,w,0,0,.55)
 };
 const papers=['news','blue','wood','clay','hatch','teal'];
 return {
  type:{title:[cut,800,1.16,.7],note:[plain,500,.95,.1],figure:[cut,800,1.08,0],read:[cut,800,1.06,.3]},
  paper(p,s){
   const k=K(p),{x,y,w,h}=s,t=rnd(round(x*3+y*7+w)),u=rnd(round(x+y*5+h)),c=p.c;
   c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
   paste(p,[[[x+w*(.5+.3*t),y],[x+w,y],[x+w,y+h*(.55+.3*u)]]],mixRGB(p.bg,u>.5?k.ochre:k.blue,p.light?.11:.09));
   paste(p,[[[x,y+h*(.5+.3*u)],[x+w*(.2+.3*t),y+h],[x,y+h]]],mixRGB(p.bg,t>.5?k.clay:k.teal,p.light?.1:.085));
   c.restore()
  },
  // The first letter is a scrap of its own.
  title(p,v,x,y,size){
   const k=K(p),d=size*.78,w=p.wide(v[0],size,'title');
   paste(p,[[[x-3,y-d-.5],[x+w+3.2,y-d+1.2],[x+w+2,y+d],[x-1.6,y+d-1]]],p.light?k.black:k.ochre);
   p.text(v[0],x,y+.5,size,p.light?k.cream:k.black,'left','title');p.text(v.slice(1),x+w+5,y+.5,size,p.ink,'left','title')
  },
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.7);
    paste(p,xs.map(q=>[[q.x-1,end+1],[q.x+2.4,end+1],[q.x+.6,end+6]]),p.sub)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini,c=p.c;
    if(pts){
     const unit=p.columns(pts,b,cmp(b.w/(m?3.6:5),40,190)),runs=[7,5,9,4,8,6,4,10,6,5,9,4],rows=papers.map(()=>[]);
     for(let i=0,j=0;i<unit.length;j++){
      const left=unit.length-i,n=left<runs[j%12]+4?left:runs[j%12];let q=unit[i];const x0=q.x,last=unit[i+n-1],x1=last.x+last.w;
      for(let a=1;a<n;a++)if(unit[i+a].y<q.y)q=unit[i+a];
      i+=n;const H=end-q.y;if(H<1)continue;
      const w=x1-x0,s=[.44,.6,.36,.52,.4][j%5],piece=j%2?[[x0-w*.12,end],[x0-w*.3,q.y+H*s],[q.at,q.y],[x1+w*.12,end]]:[[x0-w*.12,end],[q.at,q.y],[x1+w*.3,q.y+H*s],[x1+w*.12,end]];
      rows[j%6].push(piece)
     }
     rows.forEach((q,i)=>paste(p,q,stock(p,papers[i])));p.cut=null // the papers are no columns
    }
    if(z.hold){c.setLineDash([7,4]);for(const q of z.hold)p.stroke(q,p.ink,1.1,.65);c.setLineDash([])}
    if(pts)bold(p,pts,m?1.5:1.9,z.paint||p.ink,m?1.4:1.8);
    if(z.other)bold(p,z.other,1.6,z.paint?p.hot:p.a,1.6);
   },
   sign(p,z){wedge(p,...z.at,p.mini?6:8.5,0,p.hot)}
  },
  space:{ring:true,rim:.13,
   half:{rim:.12,
    // Half a round table: its top is three papers with a gap between them, its rim jumps at each, and its edge is a plank.
    still(p,g){
     const {cx,cy,r}=g,c=p.c,k=K(p),m=p.mini,P=(u,v)=>[cx+u*r,cy-v*r],R=r*1.02,foot=m?3:min(9,r*.07);
     c.save();c.lineCap='butt';
     c.save();c.beginPath();c.arc(cx,cy,r,PI,0);c.closePath();c.clip();
     for(const [q,col] of [[[[-1,0],[-.36,0],[-.7,1],[-1,1]],mixRGB(p.bg,k.blue,p.light?.15:.24)],[[[-.335,0],[.2,0],[.46,1],[-.675,1]],p.light?k.cream:mixRGB(p.bg,k.black,.62)],[[[.225,0],[1,0],[1,1],[.485,1]],stock(p,'dim',cx+r*.225,cy)]])paste(p,[q.map(v=>P(...v))],col);
     c.restore();
     for(const [a,b,i,o,s] of [[-1,68,0,.085,'blue'],[65,119,.028,.052,p.light?'black':'cream'],[116,181,.006,.092,'teal']]){
      const t=v=>v*PI/180-PI,A=R+i*r,B=A+o*r;c.beginPath();c.arc(cx,cy,B,t(max(0,a+1.6)),t(min(180,b-1.2)));c.arc(cx,cy,A,t(min(180,b)),t(max(0,a)),true);c.closePath();c.fillStyle=k[s];c.fill()
     }
     // Notches in the rim: L, mono and R.
     paste(p,[45,90,135].map(i=>{const d=m?3.4:2.1;return [g.at(i,1.005),g.at(i-d,1.13),g.at(i+d,1.13)]}),p.bg);
     p.ring(cx,cy,r,p.ink,1.1,.9,PI,0);
     if(r>24){p.ring(cx,cy,r*.5,p.sub,.8,.42,PI,0);for(const i of [45,90,135]){const [x,y]=g.at(i,.5),s=m?1.3:2;p.box(x-s,y-s,2*s,2*s,p.sub)}}
     const X=r*1.115,cut=r*.3;
     paste(p,[[[cx-X,cy],[cx+cut,cy],[cx+cut-foot*.9,cy+foot*.86],[cx-X+foot*.5,cy+foot]]],m?k.ochre:stock(p,'wood',cx-X,cy-1));
     paste(p,[[[cx+cut+2,cy+foot*.2],[cx+X,cy],[cx+X-foot*.3,cy+foot*.8],[cx+cut+2-foot*.9,cy+foot]]],p.light?k.black:k.cream);
     p.line2(cx-X,cy,cx+X,cy,p.ink,1.1);c.restore()
    },
    live(p,g,body,edge){
     const c=p.c,r=g.r,q=p.outline(g,body);
     c.fillStyle=p.sheet('guitar',g.cx-r,g.cy-r,2*r,r,()=>guitar(p,r),'no-repeat');c.fill(q);
     c.lineJoin='miter';c.miterLimit=3;
     if(edge){c.strokeStyle=K(p).black;c.lineWidth=1.2;c.stroke(q)}
     const o=edge?p.outline(g,edge):q;c.strokeStyle=p.bg;c.lineWidth=3.6;if(p.light)c.stroke(o);c.strokeStyle=p.ink;c.lineWidth=r<64?1.3:1.8;c.stroke(o);c.lineJoin='round'
    },
    rays(p,g,body,edge,past){
     const c=p.c,s=g.r>110?2:3,k=K(p);c.save();c.lineCap='butt';c.lineWidth=g.r>90?2.6:1.8;
     if(past){c.globalAlpha=.3;c.strokeStyle=p.ink;p.spokes(g,past,edge,s);c.stroke();c.globalAlpha=1}
     c.strokeStyle=k.teal;p.spokes(g,edge,body,s);c.stroke();
     for(const [lo,hi,col] of [[0,89,k.blue],[90,180,p.light?k.black:k.cream]]){c.strokeStyle=col;p.spokes(g,body,null,s,0,lo,hi);c.stroke()}
     c.restore()
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,c=p.c,k=K(p);
    c.save();c.lineCap='butt';
    if(plane){
     // A tilted sheet: its edge is the limit of all that can sound.
     const d=r*1.05,a=.1,back=[0,1,2,3].map(i=>[cx+r*.03+d*sin(i*PI/2+a),cy+r*.03-d*cos(i*PI/2+a)]),sheet=[[cx,cy-r],[cx+r,cy],[cx,cy+r],[cx-r,cy]];
     paste(p,[back],stock(p,'wood'));paste(p,[[back[2],back[3],[cx,cy]]],k.blue);
     paste(p,[sheet],p.light?k.cream:k.black);paste(p,[[sheet[0],sheet[1],[cx,cy]]],stock(p,'dim',cx,cy));
     outline(p,[sheet],p.ink,1.4);
     p.line2(cx-r*.5,cy-r*.5,cx+r*.5,cy+r*.5,p.sub,.8,.6);p.line2(cx+r*.5,cy-r*.5,cx-r*.5,cy+r*.5,p.sub,.8,.6)
    }else{
     const off=r*.022,band=r*.085;
     // Two quarters of the table lie under the dial.
     for(const [i,col] of [[0,stock(p,'dim',cx,cy)],[2,p.light?mixRGB(p.bg,k.blue,.13):mixRGB(p.bg,k.blue,.2)]]){
      c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,r,i*PI/2-PI/2,i*PI/2);c.closePath();c.fillStyle=col;c.fill()
     }
     ['blue','wood','clay',p.light?'black':'cream'].forEach((v,i)=>{
      const a=i*PI/2-PI/2,q=a+PI/4,s=off*[.6,2.2,1.2,1.7][i],X=cx+s*cos(q),Y=cy+s*sin(q),A=r+2+(i%2?0:band*.12),B=A+band*[1.05,.8,1.15,.74][i],[f,t]=[[-.04,.06],[.07,-.05],[-.06,-.08],[.03,.09]][i];
      c.beginPath();c.arc(X,Y,B,a+f,a+PI/2+t);c.lineTo(X+A*cos(a+PI/2+t-.05),Y+A*sin(a+PI/2+t-.05));c.arc(X,Y,A,a+PI/2+t-.05,a+f+.04,true);c.closePath();c.fillStyle=stock(p,v,X,Y);c.fill()
     });
     p.ring(cx,cy,r,p.ink,1.1,.9);
     p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.55);p.line2(cx,cy-r,cx,cy+r,p.sub,.8,.55);
     for(const u of r<24?[]:r<60?[.5]:[.25,.5,.75])for(let i=0;i<4;i++){const s=u===.5?2:1.4,X=cx+r*u*sin(i*PI/2),Y=cy-r*u*cos(i*PI/2);p.box(X-s,Y-s,2*s,2*s,p.sub)}
    }
    c.restore()
   },
   live(p,g,body,edge){
    const n=43,o=[g.cx,g.cy],v=p.sectors(body,n),rows=[[],[],[],[]],all=[];
    for(let i=0;i<n;i++){
     const a=v[i],b=v[(i+1)%n];if(a.u<.015&&b.u<.015)continue;
     const q=[o,g.at(a.i,a.u),g.at(b.i,b.u)];rows[i%4].push(q);all.push(q)
    }
    ['blue','hatch','clay','wood'].forEach((s,i)=>paste(p,rows[i],stock(p,s)));
    outline(p,all,p.light?K(p).black:K(p).black,1.1);
    // A sound too narrow for a piece of paper keeps a line, or it is black on black.
    const line=edge||all[0]&&!all[3]&&body;
    if(line){const c=p.c;c.lineJoin='miter';c.strokeStyle=p.ink;c.lineWidth=1.5;c.stroke(p.outline(g,line));c.lineJoin='round'}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3,k0=K(p);c.save();c.lineCap='butt';c.lineWidth=g.r>90?2.6:1.8;
    if(past){c.globalAlpha=.4;c.strokeStyle=p.ink;p.spokes(g,past,edge,k);c.stroke();c.globalAlpha=1}
    for(const [lo,hi,col] of [[0,89,k0.blue],[90,180,p.light?k0.black:k0.cream]]){c.strokeStyle=col;p.spokes(g,body,null,k,0,lo,hi);c.stroke()}
    c.strokeStyle=k0.teal;p.spokes(g,edge,body,k);c.stroke();c.restore()
   },
   dots(p,g,spots,layers){
    const c=p.c,k=K(p),s=g.r>90?1.5:1.1;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=now?s:s*.8,A=new Path2D(),B=new Path2D();let n=0;
     p.spread(g,spots,q,d*2,(x,y)=>{
      if(n++%2)A.rect(x-d,y-d,2*d,2*d);else{B.moveTo(x-d*1.3,y+d);B.lineTo(x+d*1.3,y+d*1.1);B.lineTo(x-d*.2,y-d*1.4)}
     });
     c.globalAlpha=now?1:q.age;c.fillStyle=now?p.ink:k.teal;c.fill(A);c.fillStyle=now?k.clay:k.blue;c.fill(B)
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    const c=p.c;c.save();c.lineJoin='bevel';
    layers.forEach((q,i)=>{
     const now=i===layers.length-1;c.beginPath();for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?1:q.age*.8;c.lineWidth=now?1.3:.9;c.strokeStyle=now?p.ink:K(p).clay;c.stroke()
    });
    c.restore()
   }
  },
  slider:{
   still(p,q){
    const up=q.x0===q.x1,k=K(p),at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],[a,b]=[at(0),at(1)],s=p.mini?1.5:2;
    paste(p,[up?[[a[0]-s,a[1]],[a[0]+s,a[1]+2],[b[0]+s,b[1]],[b[0]-s,b[1]-2]]:[[a[0]-2,a[1]+s],[a[0],a[1]-s],[b[0]+2,b[1]-s],[b[0],b[1]+s]]],mixRGB(p.bg,p.ink,.24));
    for(const u of [0,.5,1]){const [x,y]=at(u),d=u===.5?5:3.4;up?p.box(x-d,y-.7,2*d,1.4,p.sub):p.box(x-.7,y-d,1.4,2*d,p.sub)}
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const up=q.x0===q.x1,at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],[x,y]=at((v+1)/2),[X,Y]=at(.5),k=K(p),s=p.mini?2:3,col=q.kind==='corr'?v<0?k.clay:k.blue:k.ochre;
    paste(p,[up?[[X-s,Y],[X+s,Y],[x+s,y],[x-s,y]]:[[X,Y+s],[X,Y-s],[x,y-s],[x,y+s]]],col);
    // It points from the side where no name can stand.
    up?wedge(p,x-s,y,p.mini?6:8,1):wedge(p,x,y+s-1,p.mini?5:7,2)
   }
  },
  flow:{
   still(p,z){const c=p.c;c.setLineDash([9,3,2,3]);for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,1,.6);c.setLineDash([])},
   live(p,z){
    const k=K(p),front=['teal','blue','wood','blue','news','wood'];
    z.steps(p.mini?8:15,'scrap',({x,w,y,amp,lo,hi,l,i})=>{
     if(max(hi,-lo)<.004)return;
     i+=1200; // the steps before the start count below zero
     const c=p.c,cut=i*53%97;c.save();c.translate(x-cut,0);x=cut; // the print sticks to its scrap while that grows
     const up=(i+l)%2?1:-1,A=max((up>0?hi:-lo)*amp,.8),B=max((up>0?-lo:hi)*amp,.8),s=[.52,.8,.64,.9][(i*3+l)%4],turn=i%4<2,g=w*.07;
     // The larger scrap reaches the peak with one corner, the other half of the wave is a printed one.
     paste(p,[turn?[[x+g,y],[x+w*.1,y-up*A],[x+w-g,y-up*A*s],[x+w-g,y]]:[[x+g,y],[x+g,y-up*A*s],[x+w*.92,y-up*A],[x+w-g,y]]],stock(p,A/amp>.72?'clay':front[(i*5+l*2)%6]));
     paste(p,[turn?[[x+g,y],[x+w*.22,y+up*B*s],[x+w-g,y+up*B],[x+w-g,y]]:[[x+g,y],[x+w*.1,y+up*B],[x+w*.8,y+up*B*s],[x+w-g,y]]],i%3?p.light?k.black:k.cream:stock(p,'hatch'));
     c.restore()
    }).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,k=K(p),cols=round(b.w/(p.mini?4:5)),rows=round(b.h/(p.mini?4:5));
    // Quiet is bare paper, loud is dark: the printing inks of a poster.
    z.raster(b,p.light?[k.cream,tinge('#efdcae'),tinge('#e5b655'),k.teal,k.blue,k.black]:[k.black,tinge('#24406b'),k.blue,k.teal,k.ochre,k.cream],cols,rows);
    // The picture is cut into angular pieces: every second one is printed with a hatch.
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('cuts',b.x,b.y,b.w,b.h,(g,w,h)=>{
     const n=max(4,round(w/70)),X=i=>i<=0?-2:i>=n?w+2:w*(i+(rnd(i*7+2)-.5)*.5)/n,Y=i=>i<=0?-2:i>=n?w+2:w*(i+(rnd(i*5+9)-.5)*.9)/n;
     g.strokeStyle=p.bg;
     for(let i=0;i<n;i+=2){
      g.save();g.beginPath();g.moveTo(X(i),-1);g.lineTo(X(i+1),-1);g.lineTo(Y(i+1),h+1);g.lineTo(Y(i),h+1);g.closePath();g.clip();
      g.beginPath();for(let u=-h;u<w+h;u+=5){g.moveTo(u,0);g.lineTo(u+h*(i%4?.6:-.6),h)}g.lineWidth=1.1;g.globalAlpha=.55;g.stroke();g.restore()
     }
     g.lineWidth=2;g.beginPath();for(let i=1;i<n;i++){g.moveTo(X(i),-1);g.lineTo(Y(i),h+1)}
     g.moveTo(0,h*.62);g.lineTo(w,h*.34);g.stroke()
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,n=cmp(round(b.h/15),5,9),m=cmp(round(b.w/16),12,34),dx=b.w*.1,rise=b.h*.46,kinds=['teal','wood','news','clay','blue','hatch'];
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/m,y=b.y+rise+(b.h-rise-1)*row.u,q=[[x0,y]];
     for(let i=0;i<m;i++){let v=0,at=0;for(let k=floor(144*i/m);k<floor(144*(i+1)/m);k++)if(row.v(k)>v){v=row.v(k);at=k}q.push([x0+(b.w-dx)*(at+.5)/144,y-1-v*rise*.95])}
     q.push([x0+b.w-dx,y]);
     paste(p,[q],stock(p,kinds[(n-1-row.j)%6]));p.c.lineJoin='miter';p.stroke(q.slice(1,-1),K(p).black,1.3);p.c.lineJoin='round'
    }
   }
  },
  vol:{
   layout(p,z){if(!z.up&&!p.mini)for(const t of z.tracks){const h=min(t.h*1.5,z.h*.2);t.y-=(h-t.h)/2;t.h=h}},
   still(p,z){
    const k=K(p),list=z.tracks.map(t=>plank(z,t,0,1));
    outline(p,list,p.ink,.9,-2.5,2.5,.6);paste(p,list,stock(p,'dim'));
    const [a]=z.tracks;
    for(const db of z.marks){
     const u=z.at(db);
     if(z.up)p.text(num(db,0),a.x-7,a.y+a.h*(1-u),9.5,p.sub,'right');
     else if(a.h>9&&a.w>140)paste(p,z.tracks.map(t=>{const x=t.x+t.w*u;return [[x-1.6,t.y+t.h+7],[x+1.4,t.y+t.h+7],[x,t.y+t.h+3]]}),db>-7?p.hot:p.sub);
     if(!z.up&&!p.mini&&!z.bare&&a.w>260&&[0,-6,-12,-24,-48].includes(db)&&z.tracks[1].y+a.h+21<z.y+z.h){const t=z.tracks[1];p.text(num(db,0),t.x+t.w*u,t.y+t.h+15,10,p.sub,'center')}
    }
   },
   live(p,z){
    paste(p,z.tracks.filter(t=>t.peak>.004).map(t=>plank(z,t,0,t.peak)),K(p).blue);
    const body=z.tracks.filter(t=>t.body>.004).map(t=>plank(z,t,0,t.body));
    paste(p,body,stock(p,'wood',z.tracks[0].x,z.tracks[0].y));outline(p,body,K(p).black,1.1);
    for(const t of z.tracks)if(t.hold>0){
     const u=min(1,t.hold),d=min(9,(z.up?t.w:t.h)*.5),q=z.up?(Y=>[[t.x-3,Y],[t.x+t.w+3,Y],[t.x-3,Y-d]])(t.y+t.h*(1-u)):(X=>[[X,t.y-3],[X,t.y+t.h+3],[X+d,t.y-3]])(t.x+t.w*u);
     outline(p,[q],p.bg,2);paste(p,[q],t.hold>z.hot?p.hot:p.ink)
    }
   }
  },
  loud:{
   still(p,z){
    const f=strum(z),k=K(p),c=p.c;if(!f)return;const {x,y,r}=f,X=x-r*.34;
    // A guitar sawn in two: the halves of its curve were pasted a little apart.
    const half=(e,dx,dy,far)=>{
     const at=(a,b)=>[X+dx+e*a*r*far,y+dy+b*r];
     c.beginPath();c.moveTo(X+dx,y+dy-r*.54);c.lineTo(...at(.2,-.54));c.bezierCurveTo(...at(.44,-.52),...at(.4,-.26),...at(.3,-.12));
     c.bezierCurveTo(...at(.26,-.02),...at(.56,.0),...at(.55,.27));c.bezierCurveTo(...at(.54,.5),...at(.3,.56),X+dx,y+dy+r*.56);c.closePath()
    };
    half(-1,-3,3,1);c.lineWidth=1;c.strokeStyle=p.ink;c.globalAlpha=.7;c.stroke();c.globalAlpha=1;
    half(1,r*.02,r*.05,.62);c.fillStyle=p.light?k.black:k.cream;c.fill();half(-1,0,0,1);c.fillStyle=stock(p,'wood',X,y);c.fill();
    c.beginPath();c.arc(X,y,r*.15,PI/2,PI*1.5);c.fillStyle=k.black;c.fill();c.beginPath();c.arc(X+r*.02,y+r*.03,r*.15,-PI/2,PI/2);c.fillStyle=p.light?k.cream:k.black;c.fill();
    p.box(X-r*.2,y+r*.31,r*.32,r*.06,k.clay);
    for(let i=0;i<4;i++)p.line2(X-r*.13+i*r*.06,y-r*.62,X-r*.13+i*r*.06,y+r*.33,i>1&&p.light?k.cream:k.black,max(.6,r*.012));
    for(let i=0;i<9;i++)outline(p,[f.ray(i,1)],p.sub,.8,0,0,.45);
    if(z.goal!=null){const [X,Y]=f.at(z.goal*9-.5,.9);p.box(X-2.5,Y-2.5,5,5,p.hot)}
   },
   live(p,z){
    const {big}=z,f=strum(z),k=K(p),c=p.c;
    if(f){
     const cols=['blue','wood','clay','cream','teal'],lit=z.now*9;
     cols.forEach((v,k)=>{const q=[];for(let i=k;i<lit;i+=5)q.push(f.ray(i,min(1,lit-i)));paste(p,q,stock(p,p.light&&k===3?'black':v))})
    }
    const w=(f?f.left:big.x+big.w)-big.x-6,size=p.fits('−88.8',w,big.h*(f?1:.98)),y=big.y+big.h*.54,W=size*2.3;
    p.text(z.value,big.x,y,size,p.ink,'left','figure');
    // The lower half is the same number again, cut from another paper.
    c.save();c.beginPath();shape(c,[[big.x-4,y+size*.14],[big.x+W,y-size*.17],[big.x+W,y+size*.6],[big.x-4,y+size*.6]]);c.clip();p.text(z.value,big.x,y,size,p.light?k.clay:k.ochre,'left','figure');c.restore()
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.7);
    p.box(z.b.x,z.end,z.b.w,1.4,p.sub);
    for(const q of z.cols)if(q.lo!=null&&q.hi!=null){
     // The target is a slip of newspaper on either side.
     p.c.setLineDash([4,3]);for(const y of [q.lo,q.hi])p.line2(q.x-q.w*.6,y,q.x+q.w*.6,y,p.sub,1,.6);p.c.setLineDash([]);
     const y=[q.lo,q.hi],e=q.w;paste(p,[[[q.x-e*.76,y[0]],[q.x-e*.72,y[1]],[q.x-e*.56,y[1]],[q.x-e*.58,y[0]]],[[q.x+e*.58,y[0]],[q.x+e*.56,y[1]],[q.x+e*.74,y[1]],[q.x+e*.76,y[0]]]],stock(p,'news'))
    }
   },
   live(p,z){
    const k=K(p),front=['wood','blue','teal','clay'];
    for(const q of z.cols)if(q.v>.004){
     const H=z.end-q.y,w=q.w*.5,cap=min(w*1.25,H*.45),y=q.y+cap,m=q.x+w*.22;
     const left=[[q.x-w,z.end],[q.x-w*.72,y],[m,y+cap*.24],[m+w*.06,z.end]],right=[[m+w*.06,z.end],[m,y+cap*.24],[q.x+w*.72,y-cap*.05],[q.x+w,z.end]];
     outline(p,[[[q.x-w,z.end],[q.x-w*.72,y],[q.x,q.y],[q.x+w*.72,y-cap*.05],[q.x+w,z.end]]],p.ink,1,-3,2,.8);
     paste(p,[left],stock(p,q.out?'clay':front[q.i%4],q.x,z.end));paste(p,[right],p.light?k.black:q.i%2?stock(p,'news'):k.cream);
     paste(p,[[[q.x-w*.72,y],[q.x,q.y],[m,y+cap*.24]]],stock(p,'hatch'));paste(p,[[[m,y+cap*.24],[q.x,q.y],[q.x+w*.72,y-cap*.05]]],q.out?k.ochre:q.i===3?k.ochre:k.clay)
    }
    paste(p,z.cols.filter(q=>q.hold!=null&&q.hold<z.end-2).map(q=>[[q.x-q.w*.3,q.hold],[q.x+q.w*.3,q.hold],[q.x+q.w*.3,q.hold-4.5]]),p.ink)
   }
  },
  tone:{
   // A few large planes stand between the middle of the target and the song. Every corner of them lies on the song.
   still(p,z){
    const {b,band,zero}=z,k=K(p);
    for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.7);
    paste(p,z.xs.map(x=>[[x-1.6,z.end-1],[x+1.8,z.end-1],[x,z.end+4]]),p.sub);
    if(band){const q=[...band.hi,...band.lo.slice().reverse()];outline(p,[q],p.ink,1,-3,3,.6);paste(p,[q],stock(p,'strip',b.x,b.y))}
   },
   live(p,z){
    const {b,pts,out,band,zero}=z,kinds=['blue','wood','teal','hatch',p.light||z.off?'black':'cream'],rows=kinds.map(()=>[]),cuts=[],c=p.c,n=z.off?b.w>420?12:9:b.w>420?9:7;
    const cut=i=>round(180*cmp(i+(i%n?[0,.22,-.2,.12,-.26][i%5]:0),0,n)/n),far=i=>zero-pts[i][1];
    for(let i=0;i<n;i++){
     const e=cut(i),f=cut(i+1);let m=z.off?e:round(e+(f-e)*(i%2?.4:.6));if(z.off)for(let j=e;j<=f;j++)if(abs(far(j))>abs(far(m)))m=j;
     // The cut between two planes leans as far as the song has room for it.
     const up=far(m)>0?1:-1,X=pts[m][0],H=far(m)||1,way=i%2?1:-1;let lean=(pts[f][0]-pts[e][0])*[.42,.3,.5,.24,.36][i%5];
     for(let j=m;j>=e&&j<=f;j+=way)lean=min(lean,abs(pts[j][0]-X)/max(.001,1-max(0,far(j)/H))||lean);
     const foot=[cmp(X+way*lean,pts[e][0],pts[f][0]),zero];
     // Two cuts side by side would be a blot: a sliver joins the plane beside it.
     const near=[e,f].find(j=>max(abs(X-pts[j][0]),abs(foot[0]-pts[j][0]))<8);if(near!=null){m=near;foot[0]=pts[m][0]}
     const M=pts[m],edge=(q,r,way=up)=>{const o=[];for(let j=q;j<=r;j++)o.push(far(j)*way>0?pts[j]:[pts[j][0],zero]);return o};
     const one=[[pts[e][0],zero],...edge(e,m),foot],two=[foot,...edge(m,f),[pts[f][0],zero]];
     // Where the song crosses the middle within a plane, the other side is a hatched scrap.
     if(far(e)*up<0||far(f)*up<0)rows[3].push([[pts[e][0],zero],...edge(e,f,-up),[pts[f][0],zero]]);
     rows[(i*2)%5].push(one);rows[(i*2+3)%5].push(two);if(near==null)cuts.push([M,foot]);if(i)cuts.push([pts[e],[pts[e][0],zero]])
    }
    rows.forEach((q,i)=>paste(p,q,stock(p,kinds[i],b.x,b.y)));
    if(out){
     // What lies outside the strip is red paper, up to the song itself.
     const red=[];let run=null;
     for(let i=0;i<=181;i++){
      if(run&&(i===181||out[i]!==run.side)){red.push([...run.top,...run.foot.reverse()]);run=null}
      if(i<181&&out[i]){if(!run){run={side:out[i],top:[],foot:[]};if(i)run.top.push(pts[i-1])}run.top.push(pts[i]);run.foot.push((out[i]>0?band.hi:band.lo)[i])}
     }
     paste(p,red,K(p).clay)
    }
    c.beginPath();for(const [q,v] of cuts){c.moveTo(q[0],q[1]);c.lineTo(v[0],v[1])}c.lineWidth=1.2;c.strokeStyle=K(p).black;c.stroke();
    p.box(b.x,zero-.7,b.w,1.4,p.ink);
    bold(p,pts,p.mini?1.8:2.2,p.ink,p.mini?1.4:1.8)
   }
  },
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.7);if(z.goal!=null){p.c.setLineDash([8,5]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1.4);p.c.setLineDash([])}},
   live(p,z){
    const now=frames[tick].t,{b,end}=z,rate=12/b.w,kinds=['blue','wood','news','clay','teal'],rows=kinds.map(()=>[]),edges=[0,.8,1.3,2.5,3.1,4],when=x=>now-(b.x+b.w-x)*rate;
    // Strips of paper of uneven widths, which travel with the time they were cut from.
    const slot=x=>{const t=when(x),n=floor(t/4),d=t-4*n;let i=0;while(d>=edges[i+1])i++;return n*5+i};
    for(const run of z.lines[0]){
     let q=null,at=null;
     const shut=x=>{if(q){q.push([x,end]);rows[(at%5+5)%5].push(q)}};
     for(const v of run){const s=slot(v[0]);if(s!==at){q?.push(v);shut(v[0]);q=[[v[0],end]];at=s}q.push(v)}
     shut(run.at(-1)[0])
    }
    kinds.forEach((s,i)=>paste(p,rows[i],stock(p,s)));
    z.lines.forEach((runs,i)=>{for(const run of runs)bold(p,run,i===2?2.6:1.6,z.inks[i],1.6)});
    const tip=z.lines[2].at(-1)?.at(-1);if(tip)wedge(p,...tip,7,0,p.hot)
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,1,.7)},
   live(p,z){
    const c=p.c;
    z.lines.forEach((pts,l)=>{
     const y=z.lanes[l],q=[[pts[0][0],y],...pts,[pts.at(-1)[0],y]];
     paste(p,[q],stock(p,l?'wood':'hatch'));bold(p,pts,2.6,l?K(p).clay:K(p).blue,0)
    })
   }
  },
  vu:{
   // Two guitar necks: a fret stands at every mark.
   layout(p,z){for(const t of z.tracks){const h=min(t.h*1.55,(z.h-60)*.36);if(h>t.h){t.y-=(h-t.h)/2;t.h=h}}},
   still(p,z){
    const k=K(p);
    for(const t of z.tracks){
     const q=neck(t,0,1);outline(p,[q],p.ink,1,-3,3,.7);paste(p,[q],p.light?k.black:k.mute);paste(p,[neck(t,z.zero,1)],mixRGB(p.light?k.black:k.mute,k.clay,.55));
    }
    frets(p,z,k.cream)
   },
   live(p,z){
    const k=K(p),lit=z.tracks.filter(t=>t.u>.004);
    paste(p,lit.map(t=>neck(t,0,min(t.u,z.zero))),stock(p,'wood',z.tracks[0].x,z.tracks[0].y));
    paste(p,lit.filter(t=>t.u>z.zero).map(t=>neck(t,z.zero,t.u)),k.clay);
    frets(p,z,k.black,true);
    const c=p.c;c.beginPath();for(const t of z.tracks)for(const e of [.36,.5,.64]){const y=t.y+t.h*e;c.moveTo(t.x,y);c.lineTo(t.x+t.w,y+(e-.5)*t.h*.5)}c.lineWidth=.8;c.strokeStyle=p.light?k.cream:k.black;c.stroke();
    for(const t of lit)wedge(p,t.x+t.w*t.u,t.y+t.h*.25,min(10,t.h*.6))
   }
  },
  corr:{
   still(p,z){itself.slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,k=K(p),h=min(big.h*.98,big.w*.34),w=h*.8,cx=big.x+big.w-w*.62,cy=big.y+big.h*.47;
    p.text(z.text,big.x,cy,min(big.h*.72,big.w*.24,p.fits('+0.88',cx-w*.6-big.x,big.h)),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // One face when both channels agree. Its halves slide apart when they do not.
    const off=(1-v)/2;
    p.c.drawImage(p.sprite('left',w,h,(g,w,h)=>face(p,w,h,0)),cx-w*.5-off*w*.22,cy-h/2-off*h*.12,w,h);
    p.c.drawImage(p.sprite('right',w,h,(g,w,h)=>face(p,w,h,1)),cx-w*.5+off*w*.22,cy-h/2+off*h*.12,w,h);
    itself.slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   // A crescendo cut from paper, open to 24 dB.
   still(p,z){for(const r of z.rows){const q=[swell(r,0,1)];outline(p,q,p.ink,.9,-2.5,2.5,.7);paste(p,q,stock(p,'dim'));for(let i=1;i<4;i++){const [,a,b]=swell(r,0,i/4);p.line2(...a,...b,p.sub,1,.6)}}},
   live(p,z){for(const r of z.rows)if(r.v>.004){const q=swell(r,0,r.v);paste(p,[q],stock(p,r.i?'clay':'blue',r.x,r.y));p.line2(q[1][0],q[1][1]-3,q[2][0],q[2][1]+3,p.ink,2.6)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c,k=K(p);
   if(swing){c.globalAlpha=.4;fill(c,swing[0],0,swing[1]-swing[0],b.h,stock(p,'news'));c.globalAlpha=1}
   // What the filter takes away is a sheet of striped paper, torn off at 0 dB and cut along the curve.
   const Z=z.zero,torn=[];for(let i=0;i<=40;i++)torn.push([b.w*i/40,Z+(rnd(i*7+3)-.5)*3.2]);
   c.beginPath();p.trace(torn);for(let i=z.pts.length-1;i>=0;i-=2)c.lineTo(z.pts[i][0],max(z.pts[i][1],Z));c.closePath();
   c.fillStyle=p.sheet('torn',0,Z,b.w,b.h-Z,(g,w,h)=>{
    // Two cuts turn the stripes round.
    const cuts=[0,w*.3,w*.68,w],lean=[0,h*.16,-h*.13,0];
    for(let i=0;i<3;i++){
     g.save();g.beginPath();shape(g,[[cuts[i]-lean[i],0],[cuts[i+1]-lean[i+1],0],[cuts[i+1]+lean[i+1],h],[cuts[i]+lean[i],h]]);g.clip();
     g.globalAlpha=.16;fill(g,0,0,w,h,p.light?k.black:k.cream);g.globalAlpha=.3;g.strokeStyle=p.light?k.black:k.cream;g.lineWidth=3;g.lineCap='butt';
     g.beginPath();
     // The middle piece is newsprint.
     if(i===1)for(let j=0;j*9<h;j++)for(let u=cuts[1]-h*.2,n=0;u<cuts[2]+h*.2;n++){const d=10+rnd(j*17+n)*26;g.moveTo(u,j*9+6);g.lineTo(u+d,j*9+6);u+=d+7}
     else for(let u=-h;u<w+h;u+=9){g.moveTo(u,0);g.lineTo(u+(i?-1:1)*h*.8,h)}
     g.stroke();g.restore()
    }
   },'no-repeat');c.fill();
   p.stroke(torn,p.light?k.black:k.cream,1.1,.75);
   c.save();c.lineJoin='miter';c.strokeStyle=p.light?k.cream:k.black;c.lineWidth=8.5;c.stroke(path);
   c.strokeStyle=k.clay;c.lineWidth=5.5;c.stroke(path);c.restore();
   p.line2(x,18,x,b.h,p.ink,1.2);
   // The handle is an eye.
   const e=[[-17,2],[-5,-10],[9,-8],[18,1],[6,9],[-7,8]].map(([a,q])=>[x+a,y+q]);
   outline(p,[e],p.light?k.black:k.black,3.2,-2,2);paste(p,[e],k.cream);outline(p,[e],k.black,1.4);
   paste(p,[[[x-7,y-1],[x-1,y-7],[x+7,y-2],[x+4,y+6],[x-4,y+6]]],k.blue);p.box(x-2.4,y-2.4,4.8,4.8,k.black);
   const w=p.wide(z.info,11.5)+18,X=cmp(x-w/2,0,b.w-w);
   paste(p,[[[X,1],[X+w-3,0],[X+w,19],[X+4,18]]],p.light?k.black:k.cream);p.text(z.info,X+w/2,10,11.5,p.light?k.cream:k.black,'center')
  }
 };
 // A plank with slanting ends. The corner beside the scale stands on the value.
 function plank(z,t,a,b){
  const {x,y,w,h}=t;
  if(z.up){const d=min(w*.3,(b-a)*h),A=y+h*(1-a),B=y+h*(1-b);return [[x,A],[x,B],[x+w,B+d],[x+w,A]]}
  const d=min(h*.55,(b-a)*w),A=x+w*a,B=x+w*b;return [[A,y],[B-d,y],[B,y+h],[A,y+h]]
 }
 function neck(t,a,b){const e=u=>t.h*(.1+.2*(1-u)),X=u=>t.x+t.w*u;return [[X(a),t.y+e(a)],[X(a),t.y+t.h-e(a)],[X(b),t.y+t.h-e(b)],[X(b),t.y+e(b)]]}
 // Frets at the marks, over the whole neck or over the lit part of it.
 function frets(p,z,col,lit){
  const c=p.c;c.save();c.lineCap='butt';
  for(const zero of [false,true]){
   c.beginPath();
   for(const t of z.tracks)for(const v of z.marks){const u=z.at(v);if(!v===zero&&u<.999&&!(lit&&u>t.u)){const [a,b]=neck(t,u,u);c.moveTo(...a);c.lineTo(...b)}}
   c.lineWidth=zero?3:1.6;c.strokeStyle=col;c.stroke()
  }
  c.restore()
 }
 function swell(r,a,b){const y=r.y+r.h*.75,s=u=>(.12+.88*u)*min(24,r.h*.21),X=u=>r.x+r.w*u;return [[X(a),y+s(a)],[X(b),y+s(b)],[X(b),y-s(b)],[X(a),y-s(a)]]}
 // The strum beside the number: slips of paper that fly from a guitar, one after another as it gets louder.
 function strum({big,bare}){
  // A bare cell cuts off whatever is larger than `big`.
  const r=min(big.h*(bare?.75:.86),big.w*.26);if(r<(bare?17:20))return null;
  const x=big.x+big.w-r*.86,y=big.y+big.h*(bare?.5:.54),at=(i,u)=>{const t=PI*(.84-.68*(i+.5)/9);return [x+r*u*sin(t),y+r*u*cos(t)]};
  return {x,y,r,left:x-r*.94,at,ray(i,u){
   const t=PI*(.84-.68*(i+.5)/9),far=.12+(.72+.28*rnd(i*3+5))*.68*u,s=sin(t),k=cos(t),A=.018,B=.012+.058*u;
   return [[x+r*(.12*s-A*k),y+r*(.12*k+A*s)],[x+r*(far*s-B*k),y+r*(far*k+B*s)],[x+r*((far-.07)*s+B*k),y+r*((far-.07)*k-B*s)],[x+r*(.12*s+A*k),y+r*(.12*k-A*s)]]
  }}
 }
 function face(p,w,h,side){
  const k=K(p),P=q=>q.map(([a,b])=>[a*w,b*h]);
  if(!side){
   paste(p,[P([[.5,.04],[.24,.1],[.12,.4],[.2,.72],[.42,.96],[.5,.96]])],p.light?k.black:k.cream);
   const a=p.light?k.cream:k.black;
   paste(p,[P([[.18,.4],[.3,.33],[.42,.4],[.3,.46]])],p.light?k.cream:k.blue);p.box(w*.28,h*.36,w*.06,h*.07,p.light?k.blue:k.black);
   paste(p,[P([[.17,.29],[.4,.24],[.42,.28]])],a);paste(p,[P([[.36,.76],[.5,.72],[.5,.8]])],k.clay)
  }else{
   paste(p,[P([[.5,.04],[.74,.08],[.9,.34],[.82,.7],[.58,.96],[.5,.96]])],k.clay);
   paste(p,[P([[.5,.04],[.74,.08],[.86,.26],[.5,.2]])],stock(p,'wood'));
   paste(p,[P([[.5,.26],[.62,.58],[.5,.62]])],k.ochre);
   paste(p,[P([[.6,.4],[.71,.34],[.82,.38],[.7,.46]])],k.cream);p.box(w*.69,h*.365,w*.06,h*.065,k.black);
   paste(p,[P([[.5,.72],[.66,.76],[.5,.82]])],k.black)
  }
 }
});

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

'use strict';
// Opal. Every meter is cut from the mandala: pointed petals, each with a lit and a shaded side.
looks[12]=(()=>{
 const {PI,sin,cos,min,max,round,hypot,abs}=Math,TAU=PI*2,thin='"Avenir Next","Helvetica Neue",sans-serif';
 // A petal from (x,y) to its tip (X,Y), w wide at `waist` of its length.
 const petals=(p,list,lit,shade,al=1,waist=.36)=>{
  const c=p.c;c.globalAlpha=al;
  for(const side of [1,-1]){
   c.beginPath();
   for(const [x,y,X,Y,w] of list){
    const dx=X-x,dy=Y-y,len=hypot(dx,dy)||1,nx=dy/len*side*w/2,ny=-dx/len*side*w/2;
    c.moveTo(x,y);c.lineTo(x+dx*waist+nx,y+dy*waist+ny);c.lineTo(X,Y);c.closePath()
   }
   c.fillStyle=side<0?lit:shade;c.fill()
  }
  c.globalAlpha=1
 };
 const star=(p,x,y,r,col=p.ink,al=1)=>{
  const c=p.c,k=r*.15;c.globalAlpha=al;c.beginPath();
  for(let i=0;i<8;i++){const a=i*PI/4,d=i%2?k*1.41:r;c.lineTo(x+d*sin(a),y-d*cos(a))}
  c.closePath();c.fillStyle=col;c.fill();c.globalAlpha=1
 };
 const gem=(p,x,y,w,h,col,al=1)=>{const c=p.c;c.globalAlpha=al;c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.lineTo(x-w,y);c.closePath();c.fillStyle=col;c.fill();c.globalAlpha=1};
 const dark=(p,col,u=.52)=>mixRGB(col,p.bg,u);
 // n petals round (x,y), from radius a to b.
 const rosette=(x,y,a,b,n,w,turn=0,span=TAU)=>Array.from({length:n},(_,i)=>{
  const t=turn+span*(i+(span<TAU?.5:0))/n,s=sin(t),k=-cos(t);return [x+a*s,y+a*k,x+b*s,y+b*k,w]
 });
 // A garland along a track: pairs of leaves on a stem.
 const garland=(p,w,h,up,ink)=>{
  const len=up?h:w,t=up?w:h,step=max(6,t*.52),n=round(len/step),at=(s,d)=>up?[t/2+d,len-s]:[s,t/2+d];
  for(let i=0;i<n;i++){
   const s=len*i/n,q=ink?dark(p,ink,.72):p.tone((i+.5)/n),reach=len/n*1.35;
   petals(p,[-1,1].map(e=>[...at(s,e*.4),...at(min(len,s+reach),e*t*.5),t*.3]),q,ink?dark(p,ink,.84):dark(p,q),1,.5)
  }
  p.line2(...at(0,0),...at(len,0),ink?dark(p,ink,.6):p.ink,.7,.6)
 };
 // A short one stays a petal: never wider than half its length.
 const needle=(p,x,y,X,Y,w,col)=>{const l=hypot(X-x,Y-y);if(l>1)petals(p,[[x,y,X,Y,min(w,l/2)]],col,dark(p,col),1,.3)};
 const faces=weight=>({title:[thin,500,1,1.7],note:[thin,450,1,.2],figure:['Avenir,'+thin,weight,1,-.4],read:[thin,500,1,.2]}),night=faces(300),day=faces(400);
 return {
  // Dark hairlines on a light ground look grey, so the figure is firmer there.
  get type(){return state.light?day:night},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,{b,end,xs,ys}){
    for(const q of ys)p.line2(b.x,q.y,b.x+b.w,q.y,p.line,1,.55);
    for(const q of xs)gem(p,q.x,end+1,2,3.4,p.sub,.7)
   },
   live(p,z){
    const {b,end,pts}=z,m=p.mini;
    if(z.hold){p.c.setLineDash([1,4]);for(const q of z.hold)p.stroke(q,p.sub,1.4,.9);p.c.setLineDash([])}
    if(pts){
     const lit=p.ladder('spec',b,.12),shade=p.ladder('spec',b,.58),row=[[],[]];
     // The first and the last are as wide as the plot has room, so none is cut at its edge.
     p.columns(pts,b,cmp(b.w/(m?9:13),14,90)).forEach((q,i)=>{if(end-q.y>1)row[i%2].push([q.mid,end,q.at,q.y,min(q.w*2.2,2*(q.mid-b.x),2*(b.x+b.w-q.mid))])});
     petals(p,row[1],p.ladder('spec',b,.5),p.ladder('spec',b,.76),1,.3);
     petals(p,row[0],lit,shade,1,.3);p.cut=null; // crystals are no columns
     p.stroke(pts,z.paint||p.ink,m?1.1:1.35)
    }
    if(z.other){p.stroke(z.other,p.bg,3.4,.7);p.stroke(z.other,p.hot,1.5)}
   },
   sign(p,{at,alone}){star(p,...at,(p.mini?6:9)+(alone?3:0),p.ink)}
  },
  space:{ring:true,rim:.075,mark:.98,
   half:{rim:.15,
    // A tiara: facets on a band, higher towards the middle, and a string of diamonds under it.
    still(p,g){
     const {cx,cy,r}=g,m=p.mini,n=r>60?24:12,k0=n/12,rows=[[],[],[]],foot=m?3:min(9,r*.07),hole=g.view===1?0:.2,at=u=>r*(hole+(1-hole)*u);
     for(let i=1;i<n;i++){
      // Every third facet is a tall one: L, mono and R among them. Lower ones stand between, wide ones behind.
      const a=180*i/n,big=!(i%3),h=(.035+.105*sin(PI*i/n)**1.5)*(big?1:.66),tip=v=>[...g.at(a,1.012),...g.at(a,1.012+v)];
      rows[big?2:1].push([...tip(h),r*(big?.105:.1)*2/k0]);if(!big&&!m)rows[0].push([...tip(h*1.3),r*.15*2/k0])
     }
     petals(p,rows[0],mixRGB(p.b,p.bg,.62),mixRGB(p.b,p.bg,.8),1,.24);petals(p,rows[1],mixRGB(p.b,p.bg,.18),mixRGB(p.b,p.bg,.55),1,.26);petals(p,rows[2],p.a,mixRGB(p.a,p.bg,.55),1,.3);
     p.ring(cx,cy,r*1.012,p.sub,.8,.8,PI,0);p.ring(cx,cy,r,p.sub,.8,.8,PI,0);
     if(r>24)for(const u of m?[.5]:[.25,.5,.75])p.ring(cx,cy,at(u),p.sub,.7,u===.5?.45:.2,PI,0);
     for(const i of [45,90,135])gem(p,...g.at(i),m?1.6:2.6,m?2.4:4,p.ink);
     const X=r*1.13,k=4*max(1,round(X/foot/(m?7:4.6)))+1,wide=2*X/(k*.725+.275);p.line2(cx-X,cy,cx+X,cy,p.sub,.8,.8);
     // Long and short stones by turns, each touching the next, the longest in the middle.
     petals(p,Array.from({length:k},(_,i)=>{const long=i%2===0,x=cx-X+wide*(.5*long+(i-(long?0:1))/2*1.45+(long?0:1.225)),h=foot*(long?.5:.3);return [x,cy+foot*.5-h,x,cy+foot*.5+h,long?wide:wide*.45]}),p.a,mixRGB(p.b,p.bg,.3),1,.5);
     if(!hole)return;
     petals(p,rosette(cx,cy,r*.03,r*.185,9,r*.05,-PI/2,PI),p.b,dark(p,p.b),.95);petals(p,rosette(cx,cy,r*.02,r*.11,4,r*.046,-PI/2,PI),p.a,dark(p,p.a))
    },
    live(p,g,body,edge){
     const inner=.2,at=u=>inner+(1-inner)*u,row=[[],[]],n=g.r>70?45:27,w=PI*g.r*.62/n*1.75,c=p.c;
     p.sectors(body,n).forEach((s,i)=>{if(s.u>.03)row[i%2].push([...g.at(s.mid,inner*.93),...g.at(s.mid,at(s.u)),min(w*(.4+.6*s.u),g.r*(at(s.u)-inner*.93)/2)])});
     // The outermost facets lie on the base line: what would hang below it is cut.
     c.save();c.beginPath();c.rect(g.cx-g.r*1.1,g.cy-g.r*1.1,g.r*2.2,g.r*1.1);c.clip();
     petals(p,row[1],p.halo('dial',g,.48,.1),p.halo('dial',g,.75,.1),1,.44);petals(p,row[0],p.halo('dial',g,0,.1),p.halo('dial',g,.55,.1),1,.44);c.restore();
     if(edge){c.strokeStyle=p.ink;c.lineWidth=1.1;c.globalAlpha=.8;c.stroke(p.outline(g,edge,inner));c.globalAlpha=1}
    },
    rays(p,g,body,edge,past){
     const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.5:1.1;
     if(past){c.globalAlpha=.3;c.strokeStyle=p.sub;p.spokes(g,past,edge,k,.2);c.stroke();c.globalAlpha=1}
     c.strokeStyle=p.b;p.spokes(g,edge,body,k,.2);c.stroke();c.strokeStyle=p.halo('ray',g,.1,.1);p.spokes(g,body,null,k,.2);c.stroke()
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,n=r>60?72:36,lace=[];
    if(plane){brilliant(p,g);return}
    for(let i=0;i<n;i++){
     const a=TAU*i/n,out=r*(i%2?1.035:1.075),q=PI/n;
     lace.push([cx+r*sin(a-q),cy-r*cos(a-q)],[cx+out*sin(a),cy-out*cos(a)])
    }
    lace.push(lace[0]);p.stroke(lace,p.sub,.8,.75);p.ring(cx,cy,r,p.sub,.8,.6);
    // Single samples fall as far in as the middle: there the scale starts at 0 and the star leaves them the room.
    const hole=g.view===1?0:.2,at=u=>r*(hole+(1-hole)*u);
    for(const u of [.25,.5,.75])p.ring(cx,cy,at(u),p.sub,.7,.26);
    for(let i=0;i<8;i++){const s=sin(i*PI/4),k=cos(i*PI/4);p.line2(cx+at(0)*s,cy-at(0)*k,cx+r*s,cy-r*k,p.sub,.8,i%2?.16:.4)}
    if(!hole)return;
    petals(p,rosette(cx,cy,r*.03,r*.185,16,r*.062),p.b,dark(p,p.b),.95);
    petals(p,rosette(cx,cy,r*.02,r*.1,8,r*.05,PI/8),p.hot,dark(p,p.hot))
   },
   live(p,g,body,edge){
    const inner=.2,at=u=>inner+(1-inner)*u,row=[[],[]],n=g.r>70?61:37,w=TAU*g.r*.62/n*1.75;
    p.sectors(body,n).forEach((s,i)=>{if(s.u>.03)row[i%2].push([...g.at(s.mid,inner*.93),...g.at(s.mid,at(s.u)),min(w*(.4+.6*s.u),g.r*(at(s.u)-inner*.93)/2)])});
    petals(p,row[1],p.halo('dial',g,.48,.1),p.halo('dial',g,.75,.1),1,.44);
    petals(p,row[0],p.halo('dial',g,0,.1),p.halo('dial',g,.55,.1),1,.44);
    if(edge){const c=p.c;c.strokeStyle=p.ink;c.lineWidth=.9;c.globalAlpha=.62;c.stroke(p.outline(g,edge,inner));c.globalAlpha=1}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?1:2;c.lineWidth=g.r>90?1.5:1.1;
    if(past){c.globalAlpha=.34;c.strokeStyle=p.b;p.spokes(g,past,edge,k,.2);c.stroke()}
    c.globalAlpha=1;c.strokeStyle=p.halo('ray',g,.1,.1);p.spokes(g,body,null,k,.2);c.stroke();
    c.strokeStyle=p.hot;p.spokes(g,edge,body,k,.2);c.stroke()
   },
   dots(p,g,spots,layers){
    const c=p.c,size=g.r>90?1.9:1.4;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=now?size:size*.8;
     c.beginPath();
     // A short slanted line as wide as it is long is a lozenge, and cheaper than four corners.
     p.spread(g,spots,q,d*1.4,(x,y)=>{c.moveTo(x-d/2,y-d/2);c.lineTo(x+d/2,y+d/2)});
     c.lineCap='butt';c.lineWidth=d*1.414;c.globalAlpha=now?.95:q.age;c.strokeStyle=now?p.halo('dust',g,0,0):p.b;c.stroke()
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
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
    p.line2(...at(0),...at(1),p.sub,.8,.55);
    for(const u of [0,.25,.5,.75,1])gem(p,...at(u),u===.5?2.4:1.6,u===.5?4.4:2.8,p.sub,u===.5?1:.7)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u],[x,y]=at((v+1)/2),col=q.kind==='corr'&&v<0?p.hot:p.a;
    needle(p,...at(.5),x,y,p.mini?6:8,col);star(p,x,y,p.mini?5:7,p.ink)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)p.line2(z.x0,y,z.x1,y,p.sub,.8,.45)},
   live(p,z){
    z.steps(p.mini?5:7,'petal',({x,w,y,amp,lo,hi})=>{
     const c=p.c,u=max(hi,-lo);if(u<.004)return;
     // From teal to orange the ramp is olive on light, and a cream on dark that outshines every other meter: only the loudest petals are orange.
     const mid=x+w/2,top=y-max(hi*amp,.8),low=y+max(-lo*amp,.8),col=u>.8?p.hot:p.tone(u*.6);
     for(const side of [1,-1]){
      c.beginPath();c.moveTo(mid,top);c.lineTo(mid+side*w*.78,y);c.lineTo(mid,low);c.closePath();
      c.fillStyle=side<0?col:dark(p,col,.5);c.fill()
     }
    },{wide:true,under:dark(p,p.tone(.3),.68)}).show()
   }
  },
  gram:{
   live(p,z){
    // Rhombs set edge to edge, each cut into four facets. A facet shows the sound of its own quarter.
    const {b}=z,cols=2*round(b.w/(p.mini?8:10)),rows=2*round(b.h/(p.mini?10:13)),w=b.w/cols,h=b.h/rows;
    const [q,r,s,t,hot]=p.tones;z.raster(b,[p.bg,dark(p,q),q,r,...(p.light?[dark(p,s,.3),s]:[s,t]),hot],cols,rows);
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('pave',b.x,b.y,b.w,b.h,g=>{
     const all=draw=>{g.beginPath();for(let j=0;j<rows;j+=2)for(let i=0;i<cols;i+=2)draw(i*w,j*h)};
     const cut=(list,col,al)=>{all((a,b)=>{for(const [x,y,X,Y,u,v] of list){g.moveTo(a+x,b+y);g.lineTo(a+X,b+Y);g.lineTo(a+u,b+v);g.closePath()}});g.globalAlpha=al;g.fillStyle=col;g.fill();g.globalAlpha=1};
     // One rhomb in the middle of four cells, quarters of four others in the corners.
     cut([[w,0,2*w,h,w,h],[0,0,w,0,0,h],[0,h,w,2*h,0,2*h]],p.bg,.34);
     cut([[w,h,2*w,h,w,2*h]],p.bg,.56);cut([[0,0,w,0,0,h]],p.bg,.33);
     all((a,b)=>{g.moveTo(a+w,b);g.lineTo(a+2*w,b+h);g.lineTo(a+w,b+2*h);g.lineTo(a,b+h);g.closePath()});g.strokeStyle=p.bg;g.lineWidth=.8;g.globalAlpha=.5;g.stroke()
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,c=p.c,n=cmp(round(b.h/11),6,12),m=cmp(round(b.w/13),14,40),dx=b.w*.12,rise=b.h*.5,rows=z.rows(n);
    for(const row of rows){
     const x0=b.x+dx*(1-row.u),w=(b.w-dx)/m,y=b.y+rise+(b.h-rise-1)*row.u,col=mixRGB(p.bg,p.tone(.1+row.u*.4),.25+.75*row.u);
     // Between low petals the row behind shows, not the ground.
     if(row!==rows.at(-1))p.box(x0,y,b.w-dx-dx/(n-1),(b.h-rise-1)/(n-1),dark(p,col,.55));
     const tips=Array.from({length:m},(_,i)=>{let v=0;for(let k=Math.floor(144*i/m);k<Math.floor(144*(i+1)/m);k++)v=max(v,row.v(k));return y-2-v*rise*.98});
     for(const side of [1,-1]){
      c.beginPath();
      for(let i=0;i<m;i++){const X=x0+w*(i+.5);c.moveTo(X,y);c.lineTo(X+side*w*.8,y);c.lineTo(X,tips[i]);c.closePath()}
      c.fillStyle=side<0?col:dark(p,col,.55);c.fill()
     }
    }
   }
  },
  vol:{
   still(p,z){for(const t of z.tracks)p.c.drawImage(p.sprite('leaf0',t.w,t.h,(g,w,h)=>garland(p,w,h,z.up,p.sub)),t.x,t.y,t.w,t.h);marks(p,z)},
   live(p,z){
    for(const t of z.tracks){
     const lit=p.sprite('leaf'+z.up,t.w,t.h,(g,w,h)=>garland(p,w,h,z.up));
     p.part(lit,t,t.body,t.peak,z.up,.5);p.part(lit,t,0,t.body,z.up);
     if(t.hold>0){const u=min(1,t.hold);z.up?star(p,t.x+t.w/2,t.y+t.h*(1-u),min(9,t.w*.4),t.hold>z.hot?p.hot:p.ink):star(p,t.x+t.w*u,t.y+t.h/2,min(9,t.h*.6),t.hold>z.hot?p.hot:p.ink)}
    }
   }
  },
  loud:{
   still(p,z){const f=fan(z);petals(p,f.list(0,f.n),dark(p,p.sub,.66),dark(p,p.sub,.82),1,.42);if(z.goal!=null){const [x,y,X,Y]=f.one(z.goal*f.n-.5);star(p,X+(X-x)*.12,Y+(Y-y)*.12,4.5,p.hot)}},
   live(p,z){
    const {big}=z,f=fan(z),lit=z.now*f.n;
    for(let i=0;i<lit;i++){const col=p.tone((i+.5)/f.n);petals(p,[f.one(i)],col,dark(p,col),min(1,lit-i),.42)}
    p.text(z.value,big.x-1,big.y+big.h*.56,p.fits('−88.8',f.left-big.x-max(10,big.w*.06),big.h*.96),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    for(const q of z.ys)p.line2(z.b.x,q.y,z.b.x+z.b.w,q.y,p.line,1,.55);
    for(const q of z.cols){
     gem(p,q.x,z.end+1,2,3.4,p.sub,.7);
     if(q.lo!=null&&q.hi!=null)for(const e of [-1,1])petals(p,[[q.x+e*q.w*.6,q.lo,q.x+e*q.w*.6,q.hi,5]],p.b,dark(p,p.b),1,.5)
    }
   },
   live(p,z){
    const box={...z.b},lit=p.ladder('spear',box,.05),shade=p.ladder('spear',box,.52);
    for(const q of z.cols)if(q.v>.004){
     petals(p,[[q.x-q.w*.17,z.end,q.x-q.w*.27,z.end-(z.end-q.y)*.52,q.w*.3],[q.x+q.w*.17,z.end,q.x+q.w*.27,z.end-(z.end-q.y)*.52,q.w*.3]],p.ladder('spear',box,.5),p.ladder('spear',box,.72),1,.4);
     petals(p,[[q.x,z.end,q.x,q.y,q.w*.62]],q.out?p.hot:lit,q.out?dark(p,p.hot):shade,1,.32)
    }
    for(const q of z.cols)if(q.hold!=null&&q.hold<z.end-2)star(p,q.x,q.hold,5,p.ink)
   }
  },
  // The target is a garland that hangs straight. Petals grow from it: up for too much, down for too little.
  tone:{
   still(p,z){
    const {b,band,zero}=z;
    for(const y of z.ys)p.line2(b.x,y,b.x+b.w,y,p.line,1,.5);
    for(const x of z.xs)gem(p,x,z.end+1,2,3.4,p.sub,.7);
    if(!band)return;
    polygon(p.c,[...band.hi,...band.lo.slice().reverse()],rgba(p.b,p.light?.13:.17));
    for(const q of [band.hi,band.lo])p.stroke(q,p.b,1,.95);
    if(z.off)p.line2(b.x,zero,b.x+b.w,zero,p.b,1,.8)
   },
   live(p,z){
    const {b,pts,zero}=z,m=p.mini;
    if(!z.off){
     // Without a target the song is a string of cut stones.
     const c=p.c,q=z.columns(cmp(round(b.w/(m?13:19)),9,42)),r=min(m?5:7.5,q[0].w*.44);
     p.stroke(pts,p.ink,1.2,.9);
     for(const e of [-1,1]){c.beginPath();for(const {x,k} of q){const y=pts[round((k+.5)*180/q.length)][1];c.moveTo(x,y-r*1.45);c.lineTo(x+e*r,y);c.lineTo(x,y+r*1.45);c.closePath()}c.fillStyle=e<0?p.a:dark(p,p.a,.46);c.fill()}
     return
    }
    const n=cmp(round(b.w/(m?9:12.5)),12,54),lists=[[],[]];
    // Every petal ends on the line of the song. Outside the target the one nearest to a crest leans to it, so the farthest points are reached.
    const far=j=>abs(pts[j][1]-zero),mid=k=>round((k+.5)*180/n);
    for(let k=0,w=b.w/n;k<n;k++){
     const o=mid(k),x=pts[o][0];let i=o;
     for(let j=max(1,Math.ceil((mid(k-1)+o)/2));j<min(180,(o+mid(k+1))/2);j++)if(z.out[j]&&far(j)>far(i)&&far(j)>=far(j-1)&&far(j)>=far(j+1))i=j;
     if(far(i)>1)lists[+!!z.out[i]].push([x,zero,...pts[i],w*(k&&k<n-1?1.32:1)])
    }
    lists.forEach((list,k)=>{if(list.length)petals(p,list,k?p.hot:p.a,dark(p,k?p.hot:p.a,.46),1,.42)});
    p.line2(b.x,zero,b.x+b.w,zero,p.ink,1,.75);p.stroke(pts,p.ink,.9,.6)
   }
  },
  history:{
   still(p,z){for(const y of z.ys)p.line2(z.b.x,y,z.b.x+z.b.w,y,p.line,1,.5);if(z.goal!=null){p.c.setLineDash([2,4]);p.line2(z.b.x,z.goal,z.b.x+z.b.w,z.goal,p.hot,1,.9);p.c.setLineDash([])}},
   live(p,z){
    const c=p.c;
    // Two tiers of folded paper hang from M and move on with the sound.
    const {b,end}=z,w=b.w/round(b.w/(p.mini?6:9)),from=frames[tick].t*b.w/12-b.x-b.w,folds=Array.from({length:4},()=>new Path2D()),deep=[b.h*.17,b.h*.34],zig=min(6,b.h*.045);
    for(const run of z.lines[0])for(let i=1,k=Math.floor((run[0][0]+from)/w),part=run.slice(0,1);i<run.length;i++){
     const last=i===run.length-1,[x,y]=run[i-1],[X,Y]=run[i];
     const hang=()=>deep.forEach((d,t)=>{
      const q=folds[t*2+abs(k+t)%2],[x0,y0]=part[0],[x1,y1]=part.at(-1),hem=(u,v)=>{const f=abs((u+from)/w)%2;return min(end,v+d+zig*(f<1?f:2-f))};
      part.forEach((v,j)=>q[j?'lineTo':'moveTo'](...v));q.lineTo(x1,hem(x1,y1));q.lineTo(x0,hem(x0,y0));q.closePath()
     });
     for(;(k+1)*w-from<X;k++){const at=(k+1)*w-from,cut=[at,y+(Y-y)*(at-x)/(X-x)];part.push(cut);hang();part=[cut]}
     part.push([X,Y]);if(last)hang()
    }
    [[2,.74],[3,.85],[0,.12],[1,.5]].forEach(([i,u])=>{c.fillStyle=dark(p,z.inks[0],u);c.fill(folds[i])});
    z.lines.forEach((runs,k)=>{for(const run of runs){if(k)p.stroke(run,p.bg,4,.75);p.stroke(run,z.inks[k],k?1.7:1)}const end=runs.at(-1)?.at(-1);if(end&&k)star(p,...end,6,z.inks[k])})
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes){p.line2(z.b.x,y,z.b.x+z.b.w,y,p.sub,.8,.4);for(const u of [0,.5,1])gem(p,z.b.x+z.b.w*u,y,1.6,2.8,p.sub,.8)}},
   live(p,z){z.lines.forEach((pts,l)=>{for(const [k,al] of [[.36,.35],[.68,.5],[1,1]])p.stroke(k===1?pts:pts.map(([x,y])=>[x,z.lanes[l]+(y-z.lanes[l])*k]),l?p.b:p.a,k===1?1.5:.9,al)})}
  },
  vu:{
   layout(p,z){for(const t of z.tracks){const h=cmp(t.h*1.8,10,46);t.y-=(h-t.h)/2;t.h=h}},
   still(p,z){for(const t of z.tracks)p.c.drawImage(p.sprite('crown0',t.w,t.h,(g,w,h)=>crown(p,w,h,z,p.sub)),t.x,t.y,t.w,t.h)},
   live(p,z){for(const t of z.tracks){p.part(p.sprite('crown',t.w,t.h,(g,w,h)=>crown(p,w,h,z)),t,0,t.u);if(t.u>0)star(p,t.x+t.w*t.u,t.y+t.h*.5,min(8,t.h*.5),p.ink)}}
  },
  corr:{
   still(p,z){looks[12].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2})},
   live(p,z){
    const {big,v}=z,r=min(big.h*.42,big.w*.135),cx=big.x+big.w-r*2.05,cy=big.y+big.h*.5;
    p.text(z.text,big.x,cy,p.fits('+0.88',big.w-r*4.1-8,big.h*.62),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // Two flowers: one when both channels agree, side by side when they oppose each other.
    const off=(1-v)/2*r*1.02;
    [[-1,p.a],[1,p.b]].forEach(([e,col])=>p.c.drawImage(p.sprite('bloom'+e,r*2,r*2,(g,w)=>petals(p,rosette(w/2,w/2,w*.07,w*.49,16,w*.12),col,dark(p,col),.9)),cx+e*off-r,cy-r,r*2,r*2));
    looks[12].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   still(p,z){for(const r of z.rows){const y=r.y+r.h*.74;p.line2(r.x,y,r.x+r.w,y,p.sub,.8,.45);for(let i=0;i<=4;i++)gem(p,r.x+r.w*i/4,y,1.6,2.8,p.sub,.7)}},
   live(p,z){for(const r of z.rows)if(r.v!=null){const y=r.y+r.h*.74,col=r.i?p.b:p.a;needle(p,r.x,y,r.x+r.w*r.v,y,min(13,r.h*.3),col);star(p,r.x+r.w*r.v,y,6,p.ink)}}
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   if(swing){c.globalAlpha=.16;fill(c,swing[0],0,swing[1]-swing[0],b.h,p.a);c.globalAlpha=1}
   // What the filter takes away: paper folded into points that end at the curve.
   c.beginPath();p.trace(z.pts);c.lineTo(b.w,z.zero);c.lineTo(0,z.zero);c.closePath();c.globalAlpha=.09;c.fillStyle=p.a;c.fill();
   const n=max(8,round(b.w/19));
   petals(p,Array.from({length:n},(_,k)=>{const [X,Y]=z.pts[round((k+.5)/n*(z.pts.length-1))];return [X,z.zero,X,Y,b.w/n]}),p.a,dark(p,p.a),.34,.02);
   p.line2(0,z.zero,b.w,z.zero,p.sub,.8,.7);
   c.strokeStyle=p.bg;c.lineWidth=6;c.globalAlpha=.6;c.stroke(path);c.globalAlpha=1;
   c.strokeStyle=p.ink;c.lineWidth=3.4;c.stroke(path);c.strokeStyle=p.bg;c.lineWidth=1.3;c.stroke(path);
   petals(p,[[x,b.h,x,20,4]],p.a,dark(p,p.a),.9,.5);
   p.disc(x,y,10,p.bg,.75);p.ring(x,y,9,p.a,1);star(p,x,y,9,p.ink);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 function marks(p,z){
  const [a,o]=z.tracks,room=!p.mini&&!z.bare&&a.w>260&&o.y+o.h+21<z.y+z.h;
  for(const t of z.tracks)z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?6:9),t.y+t.h/2,p.mini?10:11,p.sub,'right');
  for(const db of z.marks){
   const u=z.at(db);
   if(z.up)p.text(num(db,0),a.x-6,a.y+a.h*(1-u),9.5,p.sub,'right');
   else if(a.h>9&&a.w>190)for(const t of z.tracks)gem(p,t.x+t.w*u,t.y+t.h+4,1.4,2.2,db>-7?p.hot:p.sub,.8);
   if(!z.up&&room&&[0,-6,-12,-24,-48].includes(db))p.text(num(db,0),o.x+o.w*u,o.y+o.h+15,10,p.sub,'center')
  }
 }
 // A stone seen from above. Its table is the diamond that holds every sound: a side of it is one full channel.
 function brilliant(p,{cx,cy,r}){
  const c=p.c,at=(i,u)=>[cx+r*u*sin(i*PI/4),cy-r*u*cos(i*PI/4)],out=i=>at(i,i%2?.93:1.075),facet=(list,col)=>{c.beginPath();p.trace(list);c.closePath();c.fillStyle=col;c.fill()};
  const table=[0,2,4,6].map(i=>at(i,1));
  for(let i=1;i<8;i+=2)for(const e of [-1,1]){
   // The light comes from the upper left.
   const lit=(1+cos((i+e*.6)*PI/4+PI/4))/2,rim=(1+cos((i+e*.85)*PI/4+PI/4))/2;
   facet([at(i+e,1),at(i,Math.SQRT1_2),out(i)],mixRGB(e<0?p.a:p.b,p.bg,.76-.56*lit));
   facet([at(i+e,1),out(i),out(i+e)],mixRGB(p.sub,p.bg,.7-.6*rim))
  }
  c.beginPath();p.trace(Array.from({length:8},(_,i)=>out(i)));c.closePath();
  for(let i=0;i<8;i++){c.moveTo(...(i%2?at(i,Math.SQRT1_2):at(i,1)));c.lineTo(...out(i))}
  for(let i=1;i<8;i+=2)for(const e of [-1,1]){c.moveTo(...at(i+e,1));c.lineTo(...out(i))}
  c.strokeStyle=p.bg;c.lineWidth=max(.8,r*.009);c.stroke();
  facet(table,p.bg);
  // What shines through from below: quiet edges, and the axes of L and R.
  c.beginPath();for(const u of [1,.5]){p.trace([1,3,5,7,1].map(i=>at(i,Math.SQRT1_2*u)))}for(let i=0;i<4;i++){c.moveTo(...at(i,i%2?Math.SQRT1_2:1));c.lineTo(...at(i+4,i%2?Math.SQRT1_2:1))}
  for(let i=0;i<8;i+=2)for(const e of [-1,1]){c.moveTo(...at(i,1));c.lineTo(...at(i+e,Math.SQRT1_2*.5))}
  c.strokeStyle=p.sub;c.lineWidth=.8;c.globalAlpha=.32;c.stroke();c.globalAlpha=1;
  c.beginPath();p.trace(table);c.closePath();c.strokeStyle=p.ink;c.lineWidth=r>60?1.4:1.1;c.stroke()
 }
 // The dial beside the number: a half flower that opens with the loudness.
 function fan({big}){
  const r=min(big.h*.86,big.w*.24),n=13,cx=big.x+big.w-r-min(22,big.w*.07),cy=big.y+big.h*.54+r*.46;
  const one=i=>{const t=-PI/2+PI*(i+.5)/n,s=sin(t),k=cos(t);return [cx+r*.16*s,cy-r*.16*k,cx+r*s,cy-r*k,r*.25]};
  return {r,n,one,left:cx-r,list:(a,b)=>Array.from({length:b-a},(_,i)=>one(a+i))}
 }
 // Petals that grow towards 0 VU and stand full above it.
 function crown(p,w,h,z,ink){
  const n=round(w/6.5);
  for(let i=0;i<n;i++){
   const u=(i+.5)/n,q=ink?dark(p,ink,.72):u>z.zero?p.hot:p.tone(u*.8),tall=h*min(1,.35+.65*u/z.zero);
   petals(p,[[w*u,(h+tall)/2,w*u,(h-tall)/2,w/n*1.5]],q,ink?dark(p,ink,.84):dark(p,q),1,.5)
  }
 }
})();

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
