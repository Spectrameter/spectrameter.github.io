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
