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
