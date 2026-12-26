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
