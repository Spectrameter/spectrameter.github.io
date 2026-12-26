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
