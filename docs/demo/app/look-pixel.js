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
