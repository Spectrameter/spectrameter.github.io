// Liquid — a continuous, music-sculpted chrome knot. Its only clock is integrated audio time.
const drawLiquid=(()=>{
 let surface=null,gl=null,program=null,mesh=null,count=0,failed=false,uniforms={},softMesh=null;
 const tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
 const vert=`
 attribute vec2 uv;
 uniform float time,bass,mids,treble,hit,build,impact,heat,aspect,part;
 varying vec3 world,normal;
 mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
 mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
 mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
 vec3 center(float u){float r=.72+.22*cos(3.*u+time*.12);return vec3(r*cos(2.*u),r*sin(2.*u),.31*sin(3.*u+time*.12));}
 vec3 shape(vec2 q){
 float u=q.x,v=q.y;
 vec3 p=center(u),t=normalize(center(u+.003)-center(u-.003));
 vec3 b=normalize(cross(t,vec3(0.,0.,1.))),n=normalize(cross(b,t));
 float r=.235+.045*cos(3.*u+time*.23)+.042*bass+.035*hit+.035*impact;
 r*=1.-.24*build;
 r+=.015*mids*cos(6.*u+time*.6)+.006*treble*cos(9.*v+5.*u+time);
 p+=r*(cos(v)*b+sin(v)*n);
 p.xy*=1.+.085*bass+.10*impact;
 p.z*=1.+.25*mids;
 return rz(-.27+time*.055)*ry(.35+sin(time*.13)*.35)*rx(.45+sin(time*.19)*.15)*p;
 }
 void main(){
 vec3 p,n;
 if(part<.5){p=shape(uv);n=normalize(cross(shape(uv+vec2(.001,0.))-shape(uv-vec2(.001,0.)),shape(uv+vec2(0.,.001))-shape(uv-vec2(0.,.001))));}
 else{float i=part;float ang=i*2.399+time*.08;float rr=1.38+.13*sin(i*3.)+.25*impact+.09*heat;float size=.047+.025*(.5+.5*sin(i*7.))+.025*impact;
 n=vec3(cos(uv.x)*sin(uv.y*.5),cos(uv.y*.5),sin(uv.x)*sin(uv.y*.5));
 p=vec3(cos(ang)*rr,sin(ang)*rr*.80,.3*sin(ang*1.7))+n*size;
 }
 world=p;normal=n;
 float z=4.6-p.z;
 float framing=min(1.,aspect*1.05);
 gl_Position=vec4(p.x*2.85*framing/aspect,p.y*2.85*framing+.05,z*.95-1.,z);
 }`;
 const frag=`precision highp float;
 varying vec3 world,normal;
 uniform vec3 colorA,colorB,colorC;
 uniform float heat,impact,treble,night;
 vec3 environment(vec3 r){
 float y=r.y;
 vec3 c=mix(vec3(.60,.68,.75),vec3(.96,.98,1.),smoothstep(-.5,.8,y));
 c=mix(c,vec3(.93,.95,.98),.72*smoothstep(-.5,-.92,y));
 c=mix(c,vec3(.10,.15,.21),.82*exp(-pow((y+.20)/.12,2.)));
 c=mix(c,vec3(.025,.045,.067),.92*exp(-pow((r.x+.35+.18*y)/.16,2.))*smoothstep(-.8,.6,y));
 c+=vec3(.32,.30,.29)*exp(-pow((r.x-.48)/.095,2.))*smoothstep(-.6,.5,y);
 c+=vec3(.48)*pow(max(0.,dot(r,normalize(vec3(-.65,.75,1.)))),26.);
 c+=vec3(.55,.6,.63)*pow(max(0.,dot(r,normalize(vec3(.7,.25,1.)))),45.);
 vec3 tint=mix(vec3(.34,.86,.95),colorA,heat*.88);
 vec3 pink=mix(vec3(.98,.62,.78),colorB,heat*.85);
 vec3 gold=mix(vec3(1.,.80,.62),colorC,heat*.85);
 c=mix(c,tint,exp(-pow((r.x+r.z*.45-.05)/.20,2.))*.40);
 c=mix(c,pink,exp(-pow((y-.34+r.x*.30)/.13,2.))*.40);
 c=mix(c,gold,exp(-pow((y+.47-r.x*.2)/.095,2.))*.35);
 return c;
 }
 // The same sculpture in a dark blue room: tall cool lamps, a line of light at the horizon, coloured gels.
 vec3 midnight(vec3 r){
 float y=r.y;
 vec3 c=mix(vec3(.030,.042,.085),vec3(.34,.41,.56),smoothstep(-.35,.95,y));
 c+=vec3(.27,.36,.55)*exp(-pow((y+.08)/.15,2.));
 c=mix(c,vec3(.006,.010,.026),.92*exp(-pow((y+.36)/.12,2.)));
 c+=vec3(.95,.98,1.04)*exp(-pow((r.x+.35+.18*y)/.15,2.))*smoothstep(-.45,.6,y);
 c+=vec3(.74,.80,.96)*exp(-pow((r.x-.50)/.085,2.))*smoothstep(-.6,.5,y);
 c+=vec3(.75,.80,.95)*pow(max(0.,dot(r,normalize(vec3(-.65,.75,1.)))),26.);
 c+=vec3(.45,.55,.80)*pow(max(0.,dot(r,normalize(vec3(.7,.25,1.)))),45.);
 vec3 blue=mix(vec3(.24,.62,1.),colorA,heat*.88),pink=mix(vec3(1.,.42,.82),colorB,heat*.85),violet=mix(vec3(.52,.34,1.),colorC,heat*.85);
 c+=blue*exp(-pow((r.x+r.z*.45-.05)/.20,2.))*(.15+.25*heat);
 c+=pink*exp(-pow((y-.34+r.x*.30)/.11,2.))*(.24+.30*heat);
 c+=mix(vec3(.45,.52,.72),violet,.45+.4*heat)*exp(-pow((y+.68-r.x*.2)/.15,2.))*.62;
 return c;
 }
 void main(){
 vec3 n=normalize(normal),v=normalize(vec3(0.,0.,4.6)-world);if(dot(n,v)<0.)n=-n;
 vec3 r=reflect(-v,n),col=night>.5?midnight(r):environment(r);
 float edge=pow(1.-max(0.,dot(v,n)),4.);
 col=night>.5?mix(col,vec3(.55,.72,1.),edge*.5):mix(col,vec3(.20,.27,.35),edge*.55);
 float shine=pow(max(0.,dot(reflect(-normalize(vec3(-.6,.8,1.)),n),v)),150.);
 col+=shine*vec3(1.,.98,.96)*.85;
 col*=.83+.17*max(0.,n.y);
 col=pow(max(col,vec3(0.)),vec3(.88));
 gl_FragColor=vec4(col,1.);
 }`;
 function init(){
 if(surface||failed)return;
 try{
 surface=document.createElement('canvas');gl=surface.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,depth:true});
 if(!gl){failed=true;return}
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;});
 surface.addEventListener('webglcontextrestored',()=>{surface=null;gl=null;failed=false;});
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vert));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,frag));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 // The knot's topology never changes. Reuse shared vertices between triangles.
 const nu=240,nv=40,row=nv+1,points=new Float32Array((nu+1)*row*2);
 // The satellites occupy only a few pixels. Reuse every eighth meridian
 // and every other parallel instead of redrawing the 19,200-triangle knot.
 count=nu*nv*6;
 const triangles=new Uint16Array(count+30*20*6);
 let cursor=0;
 for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
  const k=i*row+j;
  points[2*k]=i*tau/nu;points[2*k+1]=j*tau/nv;
  if(i===nu||j===nv)continue;
  triangles[cursor++]=k;triangles[cursor++]=k+row;triangles[cursor++]=k+1;
  triangles[cursor++]=k+1;triangles[cursor++]=k+row;triangles[cursor++]=k+row+1
 }
 for(let i=0;i<nu;i+=8)for(let j=0;j<nv;j+=2){
  const k=i*row+j,next=k+8*row;
  triangles[cursor++]=k;triangles[cursor++]=next;triangles[cursor++]=k+2;
  triangles[cursor++]=k+2;triangles[cursor++]=next;triangles[cursor++]=next+2
 }
 mesh=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
 gl.useProgram(program);const loc=gl.getAttribLocation(program,'uv');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 for(let k of ['time','bass','mids','treble','hit','build','impact','heat','night','aspect','part','colorA','colorB','colorC'])uniforms[k]=gl.getUniformLocation(program,k);
 }catch(e){failed=true;gl=null;}
 }
 function palette(a){let p=[[.38,.80,.94],[.91,.52,.78],[1,.78,.59]];if(typeof dropRGB!=='undefined'&&typeof chosenDrop==='function'){let q=dropRGB[chosenDrop()];p=[q[0],q[1],q[2]]}return p}
 // A white floor by day, a midnight studio by night. The direct layer carries the same room as a CSS picture.
 const rooms={
  light:{wall:['#dfe5ec','#f7f9fb','#d3dae3'],glow:'255,255,255',shine:.9,floor:'38,52,72',shade:.36},
  dark:{wall:['#0e1630','#1b2850','#0c122a'],glow:'74,104,190',shine:.42,floor:'2,4,14',shade:.95}
 },room=()=>rooms[state.light?'light':'dark'];
 function background(c,w,h,a){
 const k=room();
 let g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,k.wall[0]);g.addColorStop(.48,k.wall[1]);g.addColorStop(1,k.wall[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 let glow=c.createRadialGradient(w*.38,h*.30,0,w*.48,h*.40,h*.76);glow.addColorStop(0,`rgba(${k.glow},${k.shine})`);glow.addColorStop(1,`rgba(${k.glow},0)`);c.fillStyle=glow;c.fillRect(0,0,w,h);
 const R=Math.min(w*.30,h*.34),y=h*.91;
 c.save();c.translate(w*.5,y);c.scale(1,.16);let sh=c.createRadialGradient(0,0,0,0,0,R*1.15);sh.addColorStop(0,`rgba(${k.floor},${k.shade})`);sh.addColorStop(.35,`rgba(${k.floor},${k.shade*.6})`);sh.addColorStop(1,`rgba(${k.floor},0)`);c.fillStyle=sh;c.fillRect(-R*1.2,-R*1.2,R*2.4,R*2.4);c.restore();
 }
 function backdrop(w,h){
 const id=[w,h,state.light].join();if(surface.room===id)return;surface.room=id;
 const k=room(),R=Math.min(w*.30,h*.34)*1.15;
 surface.style.background=`radial-gradient(${R}px ${R*.16}px at 50% 91%,rgba(${k.floor},${k.shade}),rgba(${k.floor},${k.shade*.6}) 35%,rgba(${k.floor},0)),radial-gradient(circle ${h*.76}px at 44% 36%,rgba(${k.glow},${k.shine}),rgba(${k.glow},0)),linear-gradient(170deg,${k.wall[0]},${k.wall[1]} 48%,${k.wall[2]})`
 }
 function fallback(c,w,h,a,p){
 // A software 3D mesh retains the sculpture and its reflected studio even without WebGL.
 let t=a.t||0,b=a.low||0,m=a.mid||0,hit=a.hit||0,slam=a.slam||0,heat=a.heat||0,build=a.rise||0;
 let nu=84,nv=24,scale=Math.min(h*.31,w*.30),verts=[],faces=[];
 const rot=(x,y,z)=>{let ax=.45+Math.sin(t*.19)*.15,ay=.35+Math.sin(t*.13)*.35,az=-.27+t*.055;let Y=y*Math.cos(ax)-z*Math.sin(ax),Z=y*Math.sin(ax)+z*Math.cos(ax);y=Y;z=Z;let X=x*Math.cos(ay)+z*Math.sin(ay);Z=-x*Math.sin(ay)+z*Math.cos(ay);x=X;z=Z;X=x*Math.cos(az)-y*Math.sin(az);Y=x*Math.sin(az)+y*Math.cos(az);return [X,Y,z]};
 const center=u=>{let r=.72+.22*Math.cos(3*u+t*.12);return [r*Math.cos(2*u),r*Math.sin(2*u),.31*Math.sin(3*u+t*.12)]};
 const norm=q=>{let l=Math.hypot(...q);return q.map(v=>v/l)};
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 for(let i=0;i<=nu;i++){
 let u=i*tau/nu,C=center(u),P=center(u+.003),Q=center(u-.003),T=norm(P.map((v,k)=>v-Q[k])),B=norm(cross(T,[0,0,1])),N=norm(cross(B,T));
 for(let j=0;j<=nv;j++){
 let v=j*tau/nv,r=(.235+.045*Math.cos(3*u+t*.23)+.042*b+.035*hit+.035*slam)*(1-.24*build)+.015*m*Math.cos(6*u+t*.6)+.006*(a.high||0)*Math.cos(9*v+5*u+t);
 let normal=rot(...B.map((q,k)=>q*Math.cos(v)+N[k]*Math.sin(v))),pos=C.map((q,k)=>q+r*(B[k]*Math.cos(v)+N[k]*Math.sin(v)));pos[0]*=1+.085*b+.10*slam;pos[1]*=1+.085*b+.10*slam;pos[2]*=1+.25*m;pos=rot(...pos);
 let z=4.6-pos[2],pers=4.6/z;verts.push({x:w*.5+pos[0]*scale*pers,y:h*.49-pos[1]*scale*pers,z:pos[2],n:normal});
 }
 }
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){let k=i*(nv+1)+j,vs=[verts[k],verts[k+nv+1],verts[k+nv+2],verts[k+1]];let n=norm(vs.reduce((s,v)=>s.map((q,k)=>q+v.n[k]),[0,0,0]));if(n[2]<-.12)continue;faces.push({vs,n,z:vs.reduce((s,v)=>s+v.z,0)/4})}
 faces.sort((a,b)=>a.z-b.z);
 const shade=n=>{let rx=2*n[0]*n[2],ry=2*n[1]*n[2],rz=2*n[2]*n[2]-1;
 let light=.72+.18*ry,dark=.76*Math.exp(-Math.pow((ry+.19)/.105,2)),black=.82*Math.exp(-Math.pow((rx+.35+.18*ry)/.16,2))*clamp((ry+.8)/1.4);
 let col=[light*.96,light,light*1.04].map(v=>v*(1-dark)*(1-black));
 if(!state.light){
  const bell=(v,s)=>Math.exp(-v*v/(s*s)),up=clamp((ry+.35)/1.3),near=clamp((ry+.5)/1.1);
  const lamp=bell(rx+.35+.18*ry,.15)*near+.8*Math.pow(Math.max(0,(-.65*rx+.75*ry+rz)/1.41),26),side=bell(rx-.5,.085)*near;
  const line=bell(ry+.08,.15),deep=1-.92*bell(ry+.36,.12),gel=[[.24,.62,1],[1,.42,.82],[.48,.44,.85]].map((q,i)=>q.map((v,k)=>v*(1-heat*.86)+p[i][k]*heat*.86));
  const s=[(.15+.25*heat)*bell(rx+rz*.45-.05,.2),(.24+.3*heat)*bell(ry-.34+rx*.3,.11),.62*bell(ry+.68-rx*.2,.15)];
  return [0,1,2].map(k=>{
   const v=([.03,.042,.085][k]+[.31,.368,.475][k]*up+[.27,.36,.55][k]*line)*deep+[.95,.98,1.04][k]*lamp+[.74,.8,.96][k]*side+gel[0][k]*s[0]+gel[1][k]*s[1]+gel[2][k]*s[2];
   return Math.round(clamp(Math.pow(v,.88))*255)
  })
 }
 let mix=(q,s)=>{col=col.map((v,k)=>v*(1-s)+q[k]*s)};
 mix([.34,.86,.95].map((v,k)=>v*(1-heat*.88)+p[0][k]*heat*.88),.40*Math.exp(-Math.pow((rx+rz*.45-.05)/.20,2)));
 mix([.98,.62,.78].map((v,k)=>v*(1-heat*.85)+p[1][k]*heat*.85),.40*Math.exp(-Math.pow((ry-.34+rx*.30)/.13,2)));
 mix([1,.80,.62].map((v,k)=>v*(1-heat*.85)+p[2][k]*heat*.85),.35*Math.exp(-Math.pow((ry+.47-rx*.2)/.095,2)));
 let white=.34*Math.exp(-Math.pow((rx-.48)/.095,2))*clamp(ry+.6)+.48*Math.pow(Math.max(0,(-.65*rx+.75*ry+rz)/1.41),26);
 col=col.map(v=>Math.round(clamp(Math.pow(Math.max(0,v+white),.88))*255));
return col};
 const quality=Math.min(1,850/w,650/h),W=Math.ceil(w*quality),H=Math.ceil(h*quality);
 if(!softMesh||softMesh.width!==W||softMesh.height!==H){let canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;softMesh={canvas,ctx:canvas.getContext('2d'),width:W,height:H,depth:new Float32Array(W*H)}}
 let pixels=softMesh.ctx.createImageData(W,H),data=pixels.data,depth=softMesh.depth;depth.fill(-Infinity);
 const triangle=(A,B,C)=>{
 let ax=A.x*quality,ay=A.y*quality,bx=B.x*quality,by=B.y*quality,cx=C.x*quality,cy=C.y*quality;
 let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(det)<.0001)return;
 let xmin=Math.max(0,Math.floor(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),ymin=Math.max(0,Math.floor(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
 for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
 let a=((by-cy)*(x+.5-cx)+(cx-bx)*(y+.5-cy))/det,b=((cy-ay)*(x+.5-cx)+(ax-cx)*(y+.5-cy))/det,d=1-a-b;if(a<0||b<0||d<0)continue;
 let index=y*W+x,z=a*A.z+b*B.z+d*C.z;if(z<depth[index])continue;depth[index]=z;
 let nx=a*A.n[0]+b*B.n[0]+d*C.n[0],ny=a*A.n[1]+b*B.n[1]+d*C.n[1],nz=a*A.n[2]+b*B.n[2]+d*C.n[2],l=Math.hypot(nx,ny,nz),col=shade([nx/l,ny/l,nz/l]);index*=4;data[index]=col[0];data[index+1]=col[1];data[index+2]=col[2];data[index+3]=255;
 }
 };
 for(let f of faces){triangle(f.vs[0],f.vs[1],f.vs[2]);triangle(f.vs[0],f.vs[2],f.vs[3])}
 softMesh.ctx.putImageData(pixels,0,0);c.drawImage(softMesh.canvas,0,0,w,h);
 for(let i=1;i<=5+(slam>.2?3:0);i++){
 let angle=i*2.399+t*.08,rr=1.38+.13*Math.sin(i*3)+.25*slam+.09*heat,x=w*.5+Math.cos(angle)*rr*scale,y=h*.49-Math.sin(angle)*rr*.80*scale,r=(.047+.025*(.5+.5*Math.sin(i*7))+.025*slam)*scale;
 let g=c.createRadialGradient(x-r*.32,y-r*.42,r*.02,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.27,'#edf6fb');g.addColorStop(.49,'#b7dce2');g.addColorStop(.65,'#526773');g.addColorStop(.72,'#e2cedc');g.addColorStop(.80,'#283b49');g.addColorStop(.92,'#dceaf2');g.addColorStop(1,'#a0b7c4');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
 }
 }
 function render(c,w,h,a,n,layer=null){
 c.save();let p=palette(a);init();
 const live=gl&&!failed&&!gl.isContextLost();
 if(!live||!layer)background(c,w,h,a);
 if(live){
 let d=Math.min(c.getTransform().a,2,Math.sqrt((economy?1100000:2000000)/(w*h))),W=Math.max(2,Math.round(w*d)),H=Math.max(2,Math.round(h*d));if(surface.width!==W||surface.height!==H){surface.width=W;surface.height=H}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 let vals={time:a.t||0,bass:a.low||0,mids:a.mid||0,treble:a.high||0,hit:a.hit||0,build:a.rise||0,impact:a.slam||0,heat:a.heat||0,night:state.light?0:1,aspect:w/h};for(let k in vals)gl.uniform1f(uniforms[k],vals[k]);['colorA','colorB','colorC'].forEach((k,i)=>gl.uniform3fv(uniforms[k],p[i]));
 for(let part=0;part<6+((a.slam||0)>.2?3:0);part++){gl.uniform1f(uniforms.part,part);gl.drawElements(gl.TRIANGLES,part?30*20*6:count,gl.UNSIGNED_SHORT,part?count*2:0)}
 if(layer){
  if(surface.parentNode!==layer){
   surface.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
   layer.replaceChildren(surface);surface.room=''
  }
  backdrop(w,h)
 }else c.drawImage(surface,0,0,w,h);
 if(c.canvas?.dataset)c.canvas.dataset.renderer='gpu';
 c.restore();return true
 }
 if(!layer){fallback(c,w,h,a,p);if(c.canvas?.dataset)c.canvas.dataset.renderer='canvas'}
 c.restore();return false
 }
 render.prepare=()=>{
  if(surface||failed)return;
  init();if(!gl||failed)return;
  const tile=document.createElement('canvas');tile.width=tile.height=12;
  render(tile.getContext('2d'),12,12,{},0)
 };
 return render;
})();
