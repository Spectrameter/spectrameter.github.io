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
