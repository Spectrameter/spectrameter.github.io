'use strict';
// Basic. A star chart from a plotter: hairlines, fine dots on a fixed grid and round runners. Nothing is filled but dots.
looks[17]=(()=>{
 const {PI,sin,cos,min,max,round,floor,ceil,abs,sqrt,hypot,atan2,exp}=Math,TAU=PI*2,sf='-apple-system,"SF Pro Text","Helvetica Neue",sans-serif';
 // Dots of one colour in one path: [x, y, r].
 const dots=(p,list,col,al=1)=>{
  const c=p.c;c.globalAlpha=al;c.beginPath();
  for(let i=0;i<list.length;i++){const q=list[i],r=q[2];c.moveTo(q[0]+r,q[1]);c.arc(q[0],q[1],r,0,TAU)}
  c.fillStyle=col;c.fill();c.globalAlpha=1
 };
 // A row of round dots along whatever `path` traces.
 const dotted=(p,path,col,w=1.3,gap=4,al=1)=>{
  const c=p.c;c.globalAlpha=al;c.lineCap='round';c.setLineDash([0,gap]);c.lineWidth=w;c.strokeStyle=col;
  if(path instanceof Path2D)c.stroke(path);else{c.beginPath();path(c);c.stroke()}
  c.setLineDash([]);c.globalAlpha=1
 };
 const ring=(p,x,y,r,col,w=1.2)=>{p.disc(x,y,r,p.bg);p.ring(x,y,r,col,w)};
 // The dots of the grid inside a dial by their direction 0 to 180: [x, y, radius 0 to 1].
 const fields=new Map(),field=g=>{
  const key=[g.r,g.ring,g.half&&g.view===1].join();let q=fields.get(key);if(q)return q;
  if(fields.size>12)fields.clear();
  if(g.half){
   // Rows of seats in a half round: even steps of the scale, and as many dots to each eighth of a turn as fit, so that L, mono and R are straight rows.
   const e=g.view===1?0:INNER,m=2*max(3,round(g.r*(1-e)/cmp(g.r/25,4.2,8)/2)),d=(1-e)/m;q=[];
   for(let k=1;k<m;k++){
    const u=e+d*k,n=4*max(1,round(u/d));
    for(let j=1;j<n;j++){const i=180*j/n,[x,y]=g.at(i,u);(q[round(i)]??=[]).push([x-g.cx,y-g.cy,u,k===m/2])}
   }
   fields.set(key,q);return q
  }
  const s=cmp(g.r/25,4.2,8),n=floor(g.r/s);q=[];
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const x=i*s,y=j*s,u=hypot(x,y)/g.r,a=atan2(x,-y)*180/PI;
   if(u<.97)(q[round(90+(g.ring?a/2:a))]??=[]).push([x,y,u])
  }
  fields.set(key,q);return q
 };
 const INNER=.12;
 return {
  type:{title:[sf,500,1.04,.3,'','Aa'],note:[sf,400,.96,.1],figure:[sf,200,1,-1],read:[sf,400,1,0]},
  paper(){},
  title(p,v,x,y,size){p.text(v,x,y,size,p.ink,'left','title')},
  freq:{
   still(p,z){
    const {b,end,xs,ys}=z,{s,cols,rows,w}=grid(p,b),list=[];
    for(let i=0;i<cols;i++)for(let j=1;j<=rows;j++)list.push([b.x+w*(i+.5),end-s*j,.5]);
    dots(p,list,p.sub,.3);
    for(const q of ys)p.line2(b.x-3,q.y,b.x,q.y,p.sub,.8,.8);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);
    dots(p,xs.map(q=>[q.x,end,1.7]),p.sub)
   },
   live(p,z){
    const {b,end,pts,paint}=z,c=p.c,m=p.mini;
    if(z.hold)for(const q of z.hold)dotted(p,()=>p.trace(q),p.sub,1.2,3.6,.9);
    if(pts){
     const {s,cols,rows,w}=grid(p,b),N=pts.length,plain=!!paint&&state.colorScale===2;
     // The lit dots of the whole field are one sheet, opened up to each column's height. The grid stands still.
     const top=Array.from({length:cols},(_,i)=>{const j=round((i+.5)/cols*(N-1));return min(rows,floor((end-max(pts[j][1],pts[max(0,j-1)][1],pts[min(N-1,j+1)][1])-2)/s))});
     // Rows counted down from the top, and their size of dot.
     for(const [from,to,r] of [[0,1,m?1.5:1.85],[1,2,m?1.2:1.5],[2,4,m?.9:1.1],[4,rows,.65]]){
      c.beginPath();top.forEach((k,i)=>{if(k>from)c.rect(b.x+w*i,end-s*(k-from+.5),w,s*(min(k,to)-from))});
      c.fillStyle=p.sheet(['lit',r,plain,state.hotDB,state.floor].join(),b.x,end-(rows+.5)*s,b.w,rows*s,g=>{
       for(let j=0;j<rows;j++){g.fillStyle=plain?p.sub:p.tone(1+(state.floor*(1-(j+1)/rows)-state.hotDB)/60);g.beginPath();for(let i=0;i<cols;i++){const x=w*(i+.5),y=s*(rows-j-.5);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}g.fill()}
      });c.fill()
     }
     p.stroke(pts,paint||p.ink,m?1:1.15)
    }
    if(z.other)p.stroke(z.other,p.hot,1.15);
   },
   sign(p,{at:[x,y],end,alone}){const r=p.mini?3:4.4;if(alone)p.line2(x,y+r,x,end,p.ink,.8,.7);ring(p,x,y,r,p.ink,1.3)}
  },
  space:{ring:true,rim:.07,mark:.76,
   half:{rim:.05,
    still(p,g){
     const {cx,cy,r}=g,e=g.view===1?0:INNER,big=r>70,all=field(g).flat(),mid=e+(1-e)/2,at=q=>[cx+q[0],cy+q[1]];
     dots(p,all.filter(q=>!q[3]).map(q=>[...at(q),.5]),p.sub,.36);
     dots(p,all.filter(q=>q[3]).map(q=>[...at(q),big?.95:.7]),p.sub,.8);
     p.ring(cx,cy,r,p.sub,big?1.1:.9,.95,PI,TAU);
     p.line2(cx-r,cy,cx+r,cy,p.sub,.8,.9);
     dots(p,[[cx-r,cy,big?2:1.5],[cx+r,cy,big?2:1.5]],p.sub);
     // The base is a ruler: a dot under every row, a larger one at the half of the scale.
     if(!p.mini&&r>60){
      const rows=[...new Set(all.map(q=>q[2]))].flatMap(u=>[-1,1].map(s=>[cx+s*u*r,cy+min(5,r*.045),Math.abs(u-mid)<1e-6?1.3:.6]));
      dots(p,rows,p.sub,.75)
     }
     if(e){p.disc(cx,cy,r*e,p.bg);p.ring(cx,cy,r*e,p.sub,.8,.9,PI,TAU);p.line2(cx-r*e,cy,cx+r*e,cy,p.sub,.8,.9)}
     dots(p,[[cx,cy,1.6]],p.sub);
     for(const i of [45,90,135])ring(p,...g.at(i),r>110?3.4:big?2.6:2,p.sub,r>110?1.2:1)
    }
   },
   still(p,g){
    const {cx,cy,r,plane}=g,n=r>60?72:36,tick=[];
    if(plane){
     // A square board of dots that stands on its corner: its rows run along L and R, its outermost row is the limit.
     const k=2*cmp(round(r/11),4,9),at=(l,q)=>[cx+(q-l)*r/k,cy-(l+q-k)*r/k],air=[],axis=[],rim=[];
     for(let l=0;l<=k;l++)for(let q=0;q<=k;q++){
      const end=l%k===0||q%k===0,mid=l===k/2||q===k/2;
      if(!(l%k===0&&q%k===0))(end?rim:mid?axis:air).push([...at(l,q),end?1.7:mid?1.05:.6])
     }
     dots(p,air,p.sub,.55);dots(p,axis,p.sub,.8);
     // Smaller ones in each gap make the limit a line.
     for(let i=0;i<k;i++)for(const u of r/k*sqrt(2)<9?[.5]:[1/3,2/3])rim.push(...[[i+u,0],[i+u,k],[0,i+u],[k,i+u]].map(q=>[...at(...q),.8]));
     dots(p,rim,p.ink);
     dotted(p,c=>{c.moveTo(cx,cy-r);c.lineTo(cx,cy+r);c.moveTo(cx-r,cy);c.lineTo(cx+r,cy)},p.sub,1,4,.5);
     for(const [x,y] of [[0,-1],[1,0],[0,1],[-1,0]])ring(p,cx+x*r,cy+y*r,r>70?4.6:3.2,p.ink,1.3);
     return
    }
    p.ring(cx,cy,r,p.sub,.8,.9);
    for(let i=0;i<n;i++){const a=TAU*i/n,big=i%(n/8)===0;tick.push([cx+r*1.05*sin(a),cy-r*1.05*cos(a),big?1.8:.7])}
    dots(p,tick,p.sub,.95);
    dots(p,field(g).flat().filter(q=>q[2]>INNER+.03).map(([x,y])=>[cx+x,cy+y,.5]),p.sub,.3);
    p.ring(cx,cy,r*INNER,p.sub,.8,.7);
    dotted(p,c=>{c.arc(cx,cy,r*(INNER+(1-INNER)*.5),0,TAU)},p.sub,1.1,4,.75);
    dots(p,[[cx,cy,1.6]],p.sub)
   },
   live(p,g,body,edge){
    const {cx,cy,r}=g,sizes=[[],[],[]],c=p.c;let top=0;
    for(let i=1;i<=180;i++)if(body[i]>body[top])top=i;
    if(body[top+2]===body[top])top++; // A peak fills three directions alike: the middle one is its own.
    const from=INNER+.03,all=field(g),size=[.85,1.25,1.7].map(v=>v*(r>70?1:.8));
    for(let i=0;i<=180;i++){
     const near=all[i],reach=body[i];if(!reach||!near)continue;
     for(let j=0;j<near.length;j++){
      const q=near[j],d=reach-(q[2]-INNER)/(1-INNER);
      if(q[2]>=from&&d>.02){const k=d<.1?2:d<.24?1:0;sizes[k].push([cx+q[0],cy+q[1],size[k]])}
     }
    }
    sizes.forEach((q,k)=>q.length&&dots(p,q,k===2?p.tone(.72):p.a,.9));
    if(edge)dotted(p,p.outline(g,edge,INNER),p.sub,1.3,3.6);
    c.lineWidth=r>70?1.2:.9;c.strokeStyle=p.ink;c.stroke(p.outline(g,body,INNER));
    if(body[top]>.02){const [x,y]=g.at(top,INNER+(1-INNER)*body[top]);p.disc(x,y,r>70?4.2:3,p.hot)}
   },
   rays(p,g,body,edge,past){
    const c=p.c,k=g.r>110?2:3;
    if(past){c.globalAlpha=.4;c.lineWidth=.8;c.strokeStyle=p.b;p.spokes(g,past,edge,k,INNER);c.stroke();c.globalAlpha=1}
    c.lineWidth=.9;c.strokeStyle=p.a;p.spokes(g,body,null,k,INNER);c.stroke();
    const tips=[];
    for(let i=0;i<=180;i+=k){let j=i;for(let q=i+1;q<min(181,i+k);q++)if(edge[q]>edge[j])j=q;if(edge[j]>.01)tips.push([...g.at(j,INNER+(1-INNER)*edge[j]),1.5])}
    dots(p,tips,p.hot)
   },
   dots(p,g,spots,layers){
    const c=p.c,size=g.r>90?1.15:.95;
    layers.forEach((q,i)=>{
     const now=i===layers.length-1,d=now?size:size*.8;
     c.beginPath();
     // At two points across, four corners pass for a disc and cost half of it.
     p.spread(g,spots,q,d*2,(x,y)=>{c.moveTo(x,y-d);c.lineTo(x+d,y);c.lineTo(x,y+d);c.lineTo(x-d,y)});
     c.globalAlpha=now?1:q.age*.9;c.fillStyle=now?p.ink:p.a;c.fill()
    });
    c.globalAlpha=1
   },
   wire(p,g,spots,layers){
    layers.forEach((q,i)=>{
     const c=p.c,now=i===layers.length-1;c.beginPath();
     for(let j=q.from;j<q.to;j+=2)c.lineTo(spots[j],spots[j+1]);
     c.globalAlpha=now?.95:q.age*.6;c.lineWidth=now?.9:.7;c.strokeStyle=now?p.a:p.b;c.stroke()
    });
    p.c.globalAlpha=1
   }
  },
  slider:{
   still(p,q){
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
    p.line2(...at(0),...at(1),p.sub,.8,.7);
    dots(p,[0,.25,.75,1].map(u=>[...at(u),1.3]),p.sub);p.ring(...at(.5),2.6,p.sub,.9)
   },
   live(p,q,v){
    if(!Number.isFinite(v))return;
    const at=u=>[q.x0+(q.x1-q.x0)*u,q.y0+(q.y1-q.y0)*u];
    const col=q.kind==='corr'&&v<0?p.hot:p.a;
    p.line2(...at(.5),...at((v+1)/2),col,1.6);p.disc(...at((v+1)/2),p.mini?3.4:4.6,col)
   }
  },
  flow:{
   still(p,z){for(const y of z.lanes)dotted(p,c=>{c.moveTo(z.x0,y);c.lineTo(z.x1,y)},p.sub,1,5,.7)},
   live(p,z){
    z.steps(p.mini?5:6,'pin',({x,w,y,amp,lo,hi})=>{
     const u=max(hi,-lo);if(u<.004)return;
     const r=min(1.7,w*.28),a=y-max(0,hi*amp-r),b=y+max(0,-lo*amp-r),mid=x+w/2,col=u>.71?p.hot:p.a; // two pens: the second for the last 3 dB
     p.line2(mid,a,mid,b,col,.9,.45);dots(p,[[mid,a,r],[mid,b,r]],col)
    },{under:mixRGB(p.a,p.bg,.84)}).show()
   }
  },
  gram:{
   live(p,z){
    const {b}=z,s=p.mini?3.6:4,cols=round(b.w/s),rows=round(b.h/s),w=b.w/cols,h=b.h/rows;
    z.raster(b,[p.bg,mixRGB(p.bg,p.tones[0],.45),p.tones[0],p.tones[2],p.tones[3],p.tones[4]],cols,rows);
    fill(p.c,b.x,b.y,b.w,b.h,p.sheet('holes',b.x,b.y,b.w,b.h,g=>{
     const r=min(w,h)*.4;g.beginPath();g.rect(0,0,b.w,b.h);
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const x=w*(i+.5),y=h*(j+.5);g.moveTo(x+r,y);g.arc(x,y,r,0,TAU)}
     g.fillStyle=p.bg;g.fill('evenodd')
    }))
   }
  },
  fall:{
   live(p,z){
    const {b}=z,n=cmp(round(b.h/12),6,13),dx=b.w*.14,rise=b.h*.46;
    for(const row of z.rows(n)){
     const x0=b.x+dx*(1-row.u),w=b.w-dx,y=b.y+rise+(b.h-rise-5)*row.u,front=row.j===n-1;let top=0;
     const pts=Array.from({length:144},(_,i)=>{const v=row.v(i);if(v>row.v(top))top=i;return [x0+w*i/143,y-v*rise*.94]});
     p.c.globalAlpha=1;polygon(p.c,[...pts,[x0+w,y+1],[x0,y+1]],p.bg);
     p.stroke(pts,front?p.ink:p.a,front?1.2:.8,front?1:.25+.6*row.u);
     // The loudest band of each moment.
     p.disc(...pts[top],front?4:1.2+1.2*row.u,front?p.hot:p.ink,.4+.6*row.u)
    }
   }
  },
  vol:{
   layout(p,z){if(z.up)for(const t of z.tracks){const w=min(t.w,30);t.x+=z.bare?(t.w-w)/2:t.l*(w-t.w+4);t.w=w}},
   still(p,z){
    const [a,b]=z.tracks,m=p.mini,fine=[],bold=[],hot=[],step=(z.up?a.h:a.w)<170?6:3;
    for(const t of z.tracks){
     const k=line(z,t);p.line2(...k.at(0),...k.at(1),p.sub,.8,.75);
     for(let db=0;db>=-51;db-=step)(db>-7?hot:db%12?fine:bold).push([...k.at(z.at(db),k.off),db%12?.9:1.5])
    }
    dots(p,fine,p.sub);dots(p,bold,p.sub);dots(p,hot,p.hot);
    for(const t of z.tracks)z.up?p.text(t.name,t.x+t.w/2,t.y+t.h+12,11,p.sub,'center'):p.text(t.name,t.x-(p.mini?8:11),t.y+t.h/2,p.mini?10:11,p.sub,'right');
    if(z.up)for(const db of z.marks)p.text(num(db,0),a.x-(z.bare?7:5),a.y+a.h*(1-z.at(db)),9.5,p.sub,'right');
    else{const k=line(z,b),[,y]=k.at(0,k.off+12);if(!m&&z.y+z.h-y>12)for(let db=0;db>-49;db-=12)p.text(num(db,0),k.at(z.at(db))[0],y,9.5,p.sub,'center')}
   },
   live(p,z){
    for(const t of z.tracks){
     const k=line(z,t);
     if(t.body>0)p.line2(...k.at(0),...k.at(t.body),p.a,k.w);
     if(t.hold>0)ring(p,...k.at(min(1,t.hold)),k.r+2.2,t.hold>z.hot?p.hot:p.ink,1.1);
     if(t.peak>0)p.disc(...k.at(t.peak),k.r,t.peak>z.hot?p.hot:p.ink)
    }
   }
  },
  loud:{
   still(p,z){
    const f=gauge(z);f.comb(p,0,f.n,p.sub,.55);
    if(z.goal!=null)p.ring(...f.at(z.goal,1.17),2.6,p.hot,1.2)
   },
   live(p,z){
    const {big}=z,f=gauge(z);
    if(z.now>0){f.comb(p,0,floor(z.now*f.n)+1,p.a,1,1.3);p.disc(...f.at(z.now,.72),f.r>34?3.2:2.4,p.ink)}
    p.text(z.value,big.x-1,big.y+big.h*.54,p.fits('−88.8',f.left-big.x-14,big.h*1.02),p.ink,'left','figure')
   }
  },
  towers:{
   still(p,z){
    const {b,end}=z;
    for(const q of z.ys)dotted(p,c=>{c.moveTo(b.x,q.y);c.lineTo(b.x+b.w,q.y)},p.sub,1,6,.55);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);
    for(const q of z.cols)if(q.lo!=null&&q.hi!=null)for(const e of [-1,1]){
     const x=q.x+e*(knob(q,z)+9);p.stroke([[x-e*4,q.hi],[x,q.hi],[x,q.lo],[x-e*4,q.lo]],p.sub,1.1)
    }
   },
   live(p,z){
    for(const q of z.cols)if(q.v!=null){
     const r=min(knob(q,z),max(0,z.end-q.y),q.y-z.b.y+6),col=q.out?p.hot:p.a;
     if(q.hold!=null&&q.hold<q.y-r-3){if(q.y-r-q.hold>10)dotted(p,c=>{c.moveTo(q.x,q.y-r-3);c.lineTo(q.x,q.hold+3)},p.sub,1.2,4);p.ring(q.x,q.hold,3,p.ink,1.1)}else q.hold=null // no ring here, so the number needs no room for it
     p.line2(q.x,z.end,q.x,q.y,col,1.2);p.disc(q.x,q.y,r,col);
     q.y=max(z.b.y-(p.mini?3:4),q.y-r) // the number stands clear of the disc, and of the title
    }
   }
  },
  // The target is a halftone: its dots are fullest where the song should lie and fade towards the exact edges.
  tone:{
   still(p,z){
    const {b,band,end,zero}=z;
    for(const y of z.ys)p.line2(b.x-3,y,b.x,y,p.sub,.8,.8);
    p.line2(b.x,end,b.x+b.w,end,p.sub,.8,.7);dots(p,z.xs.map(x=>[x,end,1.7]),p.sub);
    if(!band){for(const y of z.ys)dotted(p,c=>{c.moveTo(b.x,y);c.lineTo(b.x+b.w,y)},p.sub,1,6,.45);return}
    const s=p.mini?4.4:5.4,n=round(b.w/s),list=[];
    for(let i=0;i<=n;i++){
     const x=b.x+b.w*i/n,j=round(180*i/n),hi=band.hi[j][1],lo=band.lo[j][1];
     for(let k=-ceil((zero-hi)/s);zero+k*s<lo;k++){
      const y=zero+k*s,u=1-(k<0?(zero-y)/(zero-hi):(y-zero)/(lo-zero));if(u>.08)list.push([x,y,.45+u*s*.33])
     }
    }
    dots(p,list,p.a,.92);
    for(const q of [band.hi,band.lo])dotted(p,()=>p.trace(q),p.a,1.3,3.2)
   },
   live(p,z){
    const {pts,out,band,end}=z,m=p.mini,step=max(4,round(181*(m?11:13)/z.b.w)),list=[],c=p.c;
    if(!out){
     // Without a target: a runner on the line for every third of an octave, hung on dotted stems.
     dotted(p,c=>{for(let i=3;i<181;i+=6){c.moveTo(pts[i][0],end-4);c.lineTo(pts[i][0],pts[i][1]+3)}},p.a,1.3,4.4,.8);
     p.stroke(pts,p.ink,1.3);dots(p,Array.from({length:30},(_,i)=>[...pts[3+6*i],m?1.9:2.5]),p.a);return
    }
    // Each stretch outside is marked from its farthest point on.
    for(let i=0,e=0;i<181;i=e){
     const way=out[i],edge=way>0?band.hi:band.lo;e=i+1;while(e<181&&out[e]===way)e++;
     if(!way||e-i<3)continue;
     let top=i;for(let j=i;j<e;j++)if(way*(edge[j][1]-pts[j][1])>way*(edge[top][1]-pts[top][1]))top=j;
     for(let j=top-floor((top-i)/step)*step;j<e;j+=step){const [x,y]=pts[j],Y=edge[j][1];if(abs(y-Y)>1.5)list.push([x,y,Y,cmp(2+abs(y-Y)*.09,2.2,m?3.2:4.4)])}
    }
    p.stroke(pts,p.bg,5.5,.85);
    c.beginPath();for(const [x,y,e] of list){c.moveTo(x,e);c.lineTo(x,y)}c.lineWidth=1.1;c.strokeStyle=p.hot;c.stroke();
    p.stroke(pts,p.ink,1.6);
    dots(p,list.map(q=>[q[0],q[1],q[3]+.6]),p.hot);dots(p,list.map(q=>[q[0],q[1],q[3]-.7]),p.bg)
   }
  },
  history:{
   still(p,z){
    const {b}=z;
    for(const y of z.ys)p.line2(b.x-3,y,b.x,y,p.sub,.8,.8);
    dots(p,Array.from({length:13},(_,i)=>[b.x+b.w*i/12,z.end,i%6?.9:1.7]),p.sub);
    if(z.goal!=null){p.line2(b.x,z.goal,b.x+b.w,z.goal,p.hot,.8,.8);p.ring(b.x,z.goal,2.6,p.hot,1.1)}
   },
   live(p,z){
    const {b,end}=z,c=p.c,[mom,short,whole]=z.lines,list=[],slip=frames[tick].t*b.w/12; // the beads travel with the sound, or they would flicker
    c.fillStyle=p.tile('past',b.x,end-3,7,6,()=>dots(p,[[1.5,3,.5],[5,3,.5]],z.inks[0]));
    for(const run of mom){
     c.beginPath();c.moveTo(run[0][0],end-3);for(const [x,y] of run)c.lineTo(x,min(end-3,y+3));c.lineTo(run.at(-1)[0],end-3);c.fill();
     p.stroke(run,z.inks[0],.7,.7);
     for(let i=1;i<run.length;i++){const [x,y]=run[i-1],[X,Y]=run[i],at=floor((X+slip)/3.6)*3.6-slip;if(at>x)list.push([at,y+(Y-y)*(at-x)/(X-x),1.2])}
    }
    dots(p,list,z.inks[0]);
    for(const run of short)p.stroke(run,z.inks[1],1.1);
    for(const run of whole)p.stroke(run,z.inks[2],1.4);
    const e=whole.at(-1)?.at(-1);if(e)ring(p,...e,3.6,z.inks[2],1.4)
   }
  },
  scope:{
   still(p,z){for(const y of z.lanes)dotted(p,c=>{c.moveTo(z.b.x,y);c.lineTo(z.b.x+z.b.w,y)},p.sub,1,5,.7)},
   live(p,z){
    z.lines.forEach((pts,l)=>{
     const n=max(2,round(z.b.w/11)),list=[];for(let i=0;i<=n;i++)list.push([...pts[round((pts.length-1)*i/n)],1.7]);
     p.stroke(pts,l?p.b:p.a,1.1);dots(p,list,l?p.b:p.a)
    })
   }
  },
  // A comb with a tooth for every half decibel. It rises like water round the value.
  vu:{
   layout(p,z){const [a,b]=z.tracks,h=min(96,(b.y-a.y)*.76);for(const t of z.tracks){t.y+=t.h/2-h*.5;t.h=h}},
   still(p,z){for(const t of z.tracks){comb(p,z,t,()=>.16);p.c.globalAlpha=.75;p.c.lineWidth=.9;p.c.strokeStyle=p.sub;p.c.stroke();p.c.globalAlpha=1;dots(p,z.marks.map(v=>[t.x+t.w*z.at(v),t.y+t.h+5,v?.9:1.7]),p.sub)}},
   live(p,z){
    const c=p.c;
    for(const t of z.tracks)if(t.u>0){
     const wide=t.h*.34,X=t.x+t.w*t.u,tall=x=>.16+.62*exp(-(((x-X)/wide)**2));
     c.lineWidth=1.2;
     for(const [lo,hi,col] of [[0,z.zero-.001,p.a],[z.zero,1,p.hot]]){comb(p,z,t,tall,lo,min(hi,t.u));c.strokeStyle=col;c.stroke()}
     comb(p,z,t,tall,t.u,1,.17);c.lineWidth=.9;c.globalAlpha=.75;c.strokeStyle=p.sub;c.stroke();c.globalAlpha=1;
     const col=t.v>0?p.hot:p.ink,y=t.y+t.h*.12,r=p.mini?3.4:4.6;p.line2(X,t.y+t.h,X,y,col,1.7);p.disc(X,y,r,col)
    }
   }
  },
  corr:{
   still(p,z){
    looks[17].slider.still(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2});
    const q=orbit(z);dotted(p,c=>{c.arc(q.x,q.y,q.r,0,TAU)},p.sub,1.1,4,.8);
    p.line2(q.x,q.y-q.r,q.x,q.y+q.r,p.sub,.7,.35);p.line2(q.x-q.r,q.y,q.x+q.r,q.y,p.sub,.7,.35)
   },
   live(p,z){
    const {big,v}=z,q=orbit(z),col=v<0?p.hot:p.a;
    p.text(z.text,big.x,q.y,min(big.h*.66,big.w*.21,p.fits('+0.88',q.x-q.r-big.x-6,big.h)),v<0?p.hot:p.ink,'left','figure');
    if(!Number.isFinite(v))return;
    // What a scope shows for two tones with this correlation: upright for mono, a circle for 0, flat for −1.
    const c=p.c;c.beginPath();c.ellipse(q.x,q.y,max(.01,q.r*sqrt((1-v)/2)),max(.01,q.r*sqrt((1+v)/2)),0,0,TAU);c.lineWidth=1.5;c.strokeStyle=col;c.stroke();
    looks[17].slider.live(p,{x0:z.at(-1),y0:z.b.y+z.b.h/2,x1:z.at(1),y1:z.b.y+z.b.h/2,kind:'corr'},v)
   }
  },
  dynamics:{
   // A dot for every decibel up to 24.
   still(p,z){for(const r of z.rows)dots(p,Array.from({length:25},(_,i)=>[r.x+r.w*i/24,r.y+r.h*.88,i%6?.8:1.6]),p.sub)},
   live(p,z){
    for(const r of z.rows)if(r.v!=null){
     const c=p.c,y=r.y+r.h*.88,w=r.w*r.v,col=r.i?p.b:p.a;
     c.beginPath();c.ellipse(r.x+w/2,y,w/2,min(w/2,r.h*.4),0,PI,TAU);c.lineWidth=1.3;c.strokeStyle=col;c.stroke();
     ring(p,r.x,y,2.6,col);p.disc(r.x+w,y,4.2,col)
    }
   }
  },
  eq(p,z){
   const {b,x,y,path,swing}=z,c=p.c;
   // What the filter takes away: the deeper the cut, the larger its dots. They sit between those of the spectrum.
   c.beginPath();c.moveTo(0,z.zero);p.trace(z.pts,false);c.lineTo(b.w,z.zero);c.closePath();c.globalAlpha=.3;c.fillStyle=p.bg;c.fill();c.globalAlpha=.62;
   c.fillStyle=p.sheet('away'+state.floor,0,0,b.w,b.h,(g,w,h)=>{const q=grid(p,b);for(let j=0;j<q.rows;j++){const y=h-q.s*(j+.5);if(y>z.zero)dots(p,Array.from({length:q.cols},(_,i)=>[q.w*i,y,.5+1.3*(y-z.zero)/(h-z.zero)]),p.ink)}},'no-repeat');c.fill();c.globalAlpha=1;
   if(swing)for(const X of swing)dotted(p,c=>{c.moveTo(X,0);c.lineTo(X,b.h)},p.a,1.4,4);
   c.strokeStyle=p.bg;c.lineWidth=5;c.globalAlpha=.75;c.stroke(path);c.globalAlpha=1;c.strokeStyle=p.a;c.lineWidth=1.9;c.stroke(path);
   p.line2(x,20,x,b.h,p.a,.8,.8);ring(p,x,y,8,p.a,1.5);p.disc(x,y,2.2,p.ink);
   const w=p.wide(z.info,11.5)+16,X=cmp(x-w/2,0,b.w-w);p.box(X,0,w,18,p.bg,9,.9);p.text(z.info,X+w/2,9.5,11.5,p.ink,'center')
  }
 };
 // Dots at even distances, with a whole number of rows between any two marks of the scale, which are 12, 18 or 24 dB apart.
 function grid(p,b){const t=b.h*(p.mini?12:6)/-state.floor,s=t/max(1,round(t/(p.mini?5.6:6.4))),cols=max(1,round(b.w/s));return {s,cols,rows:round(b.h/s),w:b.w/cols}}
 // A level as a line: at(u) is its place at u, `off` points beside it.
 function line({up},t){
  const k=min(up?t.w:t.h,30);
  return {w:cmp(k*.16,2.4,4),r:cmp(k*.26,2.8,6),off:cmp(k*.55,5.5,13),at:(u,o=0)=>up?[t.x+t.w/2+o,t.y+t.h*(1-u)]:[t.x+t.w*u,t.y+t.h/2+o]}
 }
 function knob(q,{b}){return cmp(min(q.w*.2,b.h*.075),3.6,11)}
 // The open ring beside the number: fine ticks from 0 at the lower left to 1 at the lower right.
 function gauge({big}){
  const r=min(big.h*.54,big.w*.19),cx=big.x+big.w-r*1.22-4,cy=big.y+big.h*.5+r*.15,n=r>46?60:r>24?45:30;
  const at=(u,k=1)=>{const a=(-.75+1.5*u)*PI;return [cx+r*k*sin(a),cy-r*k*cos(a)]};
  return {r,n,at,left:cx-r*1.2,comb(p,a,b,col,al,w=.9){
   const c=p.c;c.globalAlpha=al;c.beginPath();
   for(let i=a;i<=min(n,b);i++){c.moveTo(...at(i/n,i%(n/3)?.86:.8));c.lineTo(...at(i/n))}
   c.lineWidth=w;c.strokeStyle=col;c.stroke();c.globalAlpha=1
  }}
 }
 // The teeth between lo and hi of the scale as one path, `from` to tall(x) of the height, 0 to 1.
 function comb(p,z,t,tall,lo=0,hi=1,from=0){
  const c=p.c,n=t.w<150?30:60,foot=t.y+t.h;c.beginPath();
  for(let i=ceil(lo*n-1e-6);i<=n*hi+1e-6;i++){const x=t.x+t.w*i/n,u=tall(x);if(u>from){c.moveTo(x,foot-t.h*from);c.lineTo(x,foot-t.h*u)}}
 }
 function orbit({big}){const r=min(big.h*.44,big.w*.18);return {r,x:big.x+big.w-r*1.3,y:big.y+big.h*.5}}
})();
