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
