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
