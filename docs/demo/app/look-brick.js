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
