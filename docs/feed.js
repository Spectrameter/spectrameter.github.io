'use strict';
// What Spectra for Mac measures, for its own page on a web site: samples in, the packets of
// Sources/AfterglowStream.swift out. Names in brackets are the Swift files a part follows.
// The analysis always runs at the rate of the sound: the page's option `rate` is treated as 0.
function makeFeed(rate){
 const SIZE=32768,MASK=SIZE-1,{PI,abs,min,max,round,floor,sqrt,log10,atan2,cos,sin,expm1,fround}=Math;
 const stores=[],store=n=>{const a=new Float64Array(n);stores.push(a);return a}; // reset() empties these
 const pair=n=>[store(n),store(n)];
 const dB=power=>power>1e-16?10*log10(power):-Infinity;
 const tiny=v=>abs(v)>1e-30?v:0;                    // still smaller numbers slow some processors down
 let total=0,version=0,epoch=0,zeros=SIZE;          // zeros: how many of the last samples were exactly 0
 // The sound, and the four bands of the imager made of it, as the last 32768 samples.
 const sound=Array.from({length:5},()=>[0,1].map(()=>{const a=new Float32Array(SIZE);stores.push(a);return a}));

 // ---- Filters [MeterDSP, FrequencyAudition, MixFieldAnalysis]
 const biquad=(b0,b1,b2,a1,a2)=>({b0,b1,b2,a1,a2,z:store(4)});
 function filter(f,l,r,n){
  const {b0,b1,b2,a1,a2,z}=f;let p=z[0],q=z[1],u=z[2],v=z[3];
  for(let i=0;i<n;i++){
   const a=l[i],b=b0*a+p,c=r[i],d=b0*c+u;
   p=b1*a-a1*b+q;q=b2*a-a2*b;l[i]=b;
   u=b1*c-a1*d+v;v=b2*c-a2*d;r[i]=d
  }
  z[0]=tiny(p);z[1]=tiny(q);z[2]=tiny(u);z[3]=tiny(v)
 }
 const pass=(hz,high)=>[.541196100146197,1.306562964876377].map(q=>{
  const w=2*PI*hz/rate,a=sin(w)/(2*q),n=1+a,b=high?1+cos(w):1-cos(w);
  return biquad(b/(2*n),(high?-b:b)/n,b/(2*n),-2*cos(w)/n,(1-a)/n)
 });
 const bands=[pass(60),[...pass(60,true),...pass(250)],[...pass(250,true),...pass(4000)],pass(4000,true)];
 const EDGES=[0,60,250,4000,Infinity];
 const weighting=(()=>{
  let k=Math.tan(PI*1681.974450955533/rate),q=.7071752369554196,a=1+k/q+k*k;
  const h=10**(3.999843853973347/20),b=h**.4996667741545416;
  const shelf=biquad((h+b*k/q+k*k)/a,2*(k*k-h)/a,(h-b*k/q+k*k)/a,2*(k*k-1)/a,(1-k/q+k*k)/a);
  k=Math.tan(PI*38.13547087602444/rate);q=.5003270373238773;a=1+k/q+k*k;
  return [shelf,biquad(1,-2,1,2*(k*k-1)/a,(1-k/q+k*k)/a)]
 })();

 // ---- True peak: BS.1770-5 Annex 2, and below 48 kHz a windowed sinc behind it, as one filter with 4 or 16 phases
 // shortcut: below 12 kHz the app puts a third stage behind these two; add it if sound of such a rate ever comes here
 const fir=(()=>{
  const a=[14,90,-161,272,-487,1125,7964,-838,390,-218,122,-68].map(v=>v/8192);
  const b=[-239,240,-424,730,-1364,3810,6388,-1641,832,-477,271,-155].map(v=>v/8192);
  const annex=[a,b,[...b].reverse(),[...a].reverse()];
  if(rate>=48000)return annex.map(row=>Float64Array.from(row).reverse());
  const sinc=[0,1,2,3].map(phase=>{
   const row=Array.from({length:32},(_,tap)=>{
    const d=tap-15+phase/4;
    return abs(d)>16?0:(d?sin(PI*d)/(PI*d):1)*(.42+.5*cos(PI*d/16)+.08*cos(PI*d/8))
   });
   const sum=row.reduce((s,v)=>s+v);return row.map(v=>v/sum)
  });
  return Array.from({length:16},(_,phase)=>{
   const row=new Float64Array(20);
   for(let t=0;t<32;t++){
    const j=(phase>>2)-t,back=-floor(j/4);
    for(let i=0;i<12;i++)row[i+back]+=sinc[phase&3][t]*annex[j&3][i]
   }
   return row.reverse()
  })
 })();
 const T=fir[0].length-1,GAIN=max(...fir.map(row=>row.reduce((s,v)=>s+abs(v),0)));

 // ---- One block of at most 5 ms. A bin is what the waveform, the peaks and the artwork need of it:
 // [time, duration, left min, max, right min, max, power below 250 Hz, up to 2 kHz, above, true peak left, right]
 const BIN=round(rate*.005),BINS=1024,FIELDS=11,bins=new Float64Array(BINS*FIELDS);
 const blank=[0,0,Infinity,-Infinity,Infinity,-Infinity,0,0,0,0,0],open=Float64Array.from(blank);
 const input=[0,1].map(()=>store(T+BIN)),work=[0,1].map(()=>new Float64Array(BIN)),soft=store(4);
 const LOW=fround(-expm1(-2*PI*250/rate)),HIGH=fround(-expm1(-2*PI*2000/rate));
 const [N100,N300,N600]=[.1,.3,.6].map(s=>round(rate*s)),squares=pair(N600),sums=pair(3),needle=pair(2);
 const HOP=round(rate*.1),M=4*HOP,S=30*HOP,energies=store(S),highest=store(2);
 let filled=0,closed=0,level=0,place=0,momentary=0,short=0,wait=HOP,dirty=false,fresh=0;
 function push(left,right,from,count){
  while(count>0){
   const n=min(count,BIN-filled);
   block(left,right,from,n);
   from+=n;count-=n;
   if(filled===BIN)close()
  }
 }
 function block(left,right,from,n){
  const [xl,xr]=input,[wl,wr]=work,[l0,r0]=sound[0];
  // One by one: V8 would allocate every number of the loop that was unpacked with [a,b]=…, 100 KB a frame.
  let lMin=open[2],lMax=open[3],rMin=open[4],rMax=open[5],low=open[6],mid=open[7],high=open[8];
  let a=soft[0],b=soft[1],c=soft[2],d=soft[3];
  for(let i=0;i<n;i++){
   let l=left[from+i],r=right[from+i];
   if(l-l!==0)l=0;                                  // NaN and infinity would stay in the filters
   if(r-r!==0)r=0;
   zeros=l||r?0:zeros+1;
   const k=total+i&MASK;
   l0[k]=xl[T+i]=l;r0[k]=xr[T+i]=r;
   if(l<lMin)lMin=l;if(l>lMax)lMax=l;
   if(r<rMin)rMin=r;if(r>rMax)rMax=r;
   a+=LOW*(l-a);b+=LOW*(r-b);c+=HIGH*(l-c);d+=HIGH*(r-d);
   low+=(a*a+b*b)*.5;mid+=((c-a)*(c-a)+(d-b)*(d-b))*.5;high+=((l-c)*(l-c)+(r-d)*(r-d))*.5
  }
  open[2]=lMin;open[3]=lMax;open[4]=rMin;open[5]=rMax;open[6]=low;open[7]=mid;open[8]=high;
  soft[0]=tiny(a);soft[1]=tiny(b);soft[2]=tiny(c);soft[3]=tiny(d);
  for(let side=0;side<2;side++){
   levels(input[side],squares[side],sums[side],needle[side],n);
   open[9+side]=truePeak(input[side],n,max(open[9+side],-open[2+2*side],open[3+2*side]))
  }
  level=(level+n)%N600;
  const take=()=>{for(let i=0;i<n;i++){wl[i]=xl[T+i];wr[i]=xr[T+i]}};
  take();filter(weighting[0],wl,wr,n);filter(weighting[1],wl,wr,n);loudness(n);
  for(let band=0;band<4;band++){
   const [l,r]=sound[band+1];
   take();for(const f of bands[band])filter(f,wl,wr,n);
   for(let i=0;i<n;i++){const k=total+i&MASK;l[k]=wl[i];r[k]=wr[i]}
  }
  xl.copyWithin(0,n,n+T);xr.copyWithin(0,n,n+T);
  total+=n;filled+=n;version++
 }
 // RMS over 100, 300 and 600 ms, and the VU needle [ChannelLevels]
 function levels(x,square,sum,vu,n){
  const dt=1/rate;let a=sum[0],b=sum[1],c=sum[2],at=vu[0],speed=vu[1];
  let i=level,j=(level+N600-N100)%N600,k=(level+N600-N300)%N600;
  for(let t=T;t<T+n;t++){
   const e=x[t]*x[t];
   a+=e-square[j];b+=e-square[k];c+=e-square[i];square[i]=e;
   if(++i===N600)i=0;
   if(++j===N600)j=0;
   if(++k===N600)k=0;
   speed+=(380.25*(abs(x[t])*(PI/2)-at)-32.37*speed)*dt;at+=speed*dt
  }
  sum[0]=a;sum[1]=b;sum[2]=c;vu[0]=tiny(at);vu[1]=tiny(speed)
 }
 // Only the highest value counts, so sixteen samples that cannot reach it are passed over.
 function truePeak(x,n,top){
  for(let i=0;i<n;i+=16){
   const end=min(n,i+16);let loud=0;
   for(let j=i;j<end+T;j++)loud=max(loud,abs(x[j]));
   if(loud*GAIN>top)for(const row of fir)for(let j=i;j<end;j++){
    let s=0;for(let t=0;t<=T;t++)s+=row[t]*x[j+t];
    s=abs(s);if(s>top)top=s
   }
  }
  return top
 }
 function close(){
  open[0]=total/rate;open[1]=filled/rate;
  for(let i=6;i<9;i++)open[i]=fround(open[i]/filled);
  bins.set(open,closed++%BINS*FIELDS);
  highest[0]=max(highest[0],open[9]);highest[1]=max(highest[1],open[10]);
  fresh=max(fresh,open[9],open[10]);
  open.set(blank);filled=0
 }

 // ---- Loudness: BS.1770 with gating, range by EBU Tech 3342 [MeterDSP]. Blocks are counted in steps of 0.01 LU
 // from -70 to +20 LUFS with their exact energy, so an hour takes no more memory than a second.
 const LEVELS=9001,loud=e=>e>1e-20?10*log10(e)-.691:-Infinity,GATE=10**((-70+.691)/10);
 const histogram=()=>({counts:store(LEVELS),sums:store(LEVELS)}),programme=histogram(),shorts=histogram();
 function loudness(n){
  const [l,r]=work;let m=momentary,s=short;
  for(let i=0;i<n;i++){
   const e=l[i]*l[i]+r[i]*r[i];
   m-=energies[place>=M?place-M:place+S-M];s-=energies[place];
   energies[place]=e;m+=e;s+=e;
   if(++place===S)place=0;
   if(--wait===0){
    wait=HOP;
    const t=total+i+1,mean=max(0,m)/M,long=max(0,s)/S;
    if(t>=M&&mean>GATE)count(programme,mean);
    if(t>=S&&long>=GATE)count(shorts,long)
   }
  }
  momentary=m;short=s
 }
 function count(h,e){
  const i=min(LEVELS-1,max(0,floor((loud(e)+70)*100)));
  h.counts[i]++;h.sums[i]+=e;dirty=true
 }
 // Blocks that lie less than `lu` below the mean of all, each step by the mean of its own blocks.
 function gated(h,lu){
  let n=0,sum=0;const kept=[];
  for(let i=0;i<LEVELS;i++)if(h.counts[i]){n+=h.counts[i];sum+=h.sums[i]}
  const floorAt=sum/n*10**(-lu/10);
  for(let i=0;i<LEVELS;i++)if(h.counts[i]&&h.sums[i]/h.counts[i]>=floorAt)kept.push(i);
  return kept
 }
 function programmeLoudness(){
  let n=0,sum=0;
  for(const i of gated(programme,10)){n+=programme.counts[i];sum+=programme.sums[i]}
  return n?loud(sum/n):-Infinity
 }
 function loudnessRange(){
  const kept=gated(shorts,20),{counts,sums}=shorts,n=kept.reduce((s,i)=>s+counts[i],0);
  if(n<2)return null;
  const at=rank=>{let seen=0;for(const i of kept)if((seen+=counts[i])>rank)return loud(sums[i]/counts[i])};
  return max(0,at(round((n-1)*.95))-at(round((n-1)*.1)))
 }

 // ---- Fourier transform: radix 4, sorts itself. x holds pairs [real, imaginary], left as the real part and right
 // as the imaginary one. n: length still to do, s: how much is done.
 function circle(n,of=n){                           // n turns [cos, sin] of a circle cut in `of` parts
  const t=new Float64Array(2*n);
  for(let i=0;i<n;i++){t[2*i]=cos(2*PI*i/of);t[2*i+1]=sin(2*PI*i/of)}
  return t
 }
 function fft(x,y,n,s,turns){
  for(let step=1;n>=4;n/=4,s*=4,step*=4){
   const m=n/4,A=2*s*m,B=2*A,C=3*A,D=2*s;
   for(let p=0;p<m;p++){
    const k=2*step*p,c1=turns[k],s1=turns[k+1],c2=turns[2*k],s2=turns[2*k+1],c3=turns[3*k],s3=turns[3*k+1];
    for(let q=0,i=D*p,o=4*D*p;q<s;q++,i+=2,o+=2){
     const a=x[i],b=x[i+1],c=x[i+A],d=x[i+A+1],e=x[i+B],f=x[i+B+1],g=x[i+C],h=x[i+C+1];
     const ae=a+e,bf=b+f,cg=c+g,dh=d+h,ur=a-e+d-h,ui=b-f-c+g,vr=ae-cg,vi=bf-dh,wr=a-e-d+h,wi=b-f+c-g;
     y[o]=ae+cg;y[o+1]=bf+dh;
     y[o+D]=ur*c1+ui*s1;y[o+D+1]=ui*c1-ur*s1;
     y[o+2*D]=vr*c2+vi*s2;y[o+2*D+1]=vi*c2-vr*s2;
     y[o+3*D]=wr*c3+wi*s3;y[o+3*D+1]=wi*c3-wr*s3
    }
   }
   [x,y]=[y,x]
  }
  if(n===2)for(let i=0,h=2*s;i<h;i++){const a=x[i],b=x[i+h];x[i]=a+b;x[i+h]=a-b}
  return x
 }
 // The last n samples under a window, not lengthened: for the polar level and the tonal balance.
 function plain(n){
  const window=Float32Array.from({length:n},(_,i)=>.5-.5*cos(2*PI*i/n)),turns=circle(n);
  const x=new Float64Array(2*n),y=new Float64Array(2*n),[l,r]=sound[0];
  return ()=>{
   for(let i=0,from=total-n&MASK;i<n;i++){const k=from+i&MASK;x[2*i]=l[k]*window[i];x[2*i+1]=r[k]*window[i]}
   return fft(x,y,n,1,turns)
  }
 }

 // ---- Spectrum [SpectrumAnalysis]: the window is followed by three times its length of zeros, then 2048 cells
 // from 10 Hz up take the strongest line inside them, or a point between two lines.
 const CENTERS=Float32Array.from({length:2048},(_,i)=>10*(rate/20)**(i/2047));
 const LINES=Float32Array.from({length:SIZE/2},(_,i)=>(i+1)*rate/SIZE); // of the longest window by itself
 const MIX=[,[1,0],[0,1],[.5,.5],[.5,-.5]];         // left, right, mid, side; 0 is the mean power of both channels
 const SHOWN=[[0],[1],[2],[3],[4],[1,2],[3,4]];     // the choices of the page
 function analyzer(size,window='Hann'){
  const length=4*size,end=2*size,ratio=sqrt(CENTERS[1]/CENTERS[0]);
  const shape=Float32Array.from({length:size},(_,i)=>{
   const a=2*PI*i/size;
   return window==='Rectangular'?1:window==='Hann'?.5-.5*cos(a):.35875-.48829*cos(a)+.14128*cos(2*a)-.01168*cos(3*a)
  });
  const scale=(1/shape.reduce((s,v)=>s+v,0))**2;
  const first=circle(size,length),turns=circle(size),x=new Float64Array(2*length),y=new Float64Array(2*length);
  const line=new Int32Array(2048),part=new Float32Array(2048),from=new Int32Array(2048),to=new Int32Array(2048);
  CENTERS.forEach((hz,i)=>{
   const at=min(end,hz*length/rate);
   line[i]=min(end-1,floor(at));part[i]=at-line[i];
   from[i]=min(end,max(1,Math.ceil(hz/ratio*length/rate)));to[i]=min(end,floor(hz*ratio*length/rate))
  });
  let z,done=-1;const powers=[],traces=[],made=[],traced=[];
  function transform(){
   const [l,r]=sound[0];done=version;
   for(let p=0,o=0,at=total-size&MASK;p<size;p++,o+=8){
    const k=at+p&MASK,a=l[k]*shape[p],b=r[k]*shape[p],c=first[2*p],s=first[2*p+1];
    const c2=c*c-s*s,s2=2*c*s,c3=c2*c-s2*s,s3=c2*s+s2*c;
    x[o]=a;x[o+1]=b;                                // the first step of the long transform, which is mostly zeros
    x[o+2]=a*c+b*s;x[o+3]=b*c-a*s;
    x[o+4]=a*c2+b*s2;x[o+5]=b*c2-a*s2;
    x[o+6]=a*c3+b*s3;x[o+7]=b*c3-a*s3
   }
   z=fft(x,y,size,4,turns)
  }
  // Power of one channel in every line, 0 dB for a full-scale sine.
  function power(channel){
   const out=powers[channel]??=new Float64Array(end+1);
   if(made[channel]===version)return out;
   if(done!==version)transform();
   made[channel]=version;
   const [g,h]=MIX[channel]||[];
   for(let i=0;i<=end;i++){
    const p=2*i,q=2*(length-i&length-1),a=z[p],b=z[p+1],c=z[q],d=z[q+1];
    if(channel){const u=g*(a+c)+h*(b+d),v=g*(b-d)+h*(c-a);out[i]=(u*u+v*v)*scale}
    else out[i]=(a*a+b*b+c*c+d*d)*scale
   }
   return out
  }
  function trace(channel){
   const out=traces[channel]??=new Float64Array(2048);
   if(traced[channel]===version)return out;
   traced[channel]=version;
   const lines=power(channel);
   for(let i=0;i<2048;i++){
    let p=lines[line[i]]*(1-part[i])+lines[line[i]+1]*part[i];
    for(let k=from[i],e=to[i];k<=e;k++)if(lines[k]>p)p=lines[k];
    out[i]=max(1e-12,p)
   }
   return out
  }
  return {size,power,trace}
 }
 const live=analyzer(2**round(Math.log2(max(256,rate*1024/48000)))),details=new Map;
 function detail(size,window){
  const key=size+window;let a=details.get(key);
  if(!a){if(details.size>3)details.clear();details.set(key,a=analyzer(size,window))}
  return a
 }
 // The 720 cells of every page, 20 Hz to 20 kHz: where each begins among the 2048.
 const OVERVIEW=Int32Array.from({length:721},(_,i)=>{const k=CENTERS.findIndex(hz=>hz>=fround(20*1000**(i/720)));return k<0?2048:k});

 // ---- Stereo field. Band 0 is the whole sound.
 const FIELD=round(rate*.064),reach=band=>min(total,band?FIELD:1536);
 const stats=Array.from({length:5},()=>({at:-1,correlation:-9,balance:0,rms:0}));
 function stat(band){                               // [ImagerDSP]
  const s=stats[band];
  if(s.at===version)return s;
  const n=min(total,band?FIELD:8192),from=total-n&MASK,[l,r]=sound[band];let ll=0,rr=0,lr=0;
  for(let i=0;i<n;i++){const k=from+i&MASK,a=l[k],b=r[k];ll+=a*a;rr+=b*b;lr+=a*b}
  const some=ll+rr>1e-16;
  s.at=version;
  s.correlation=ll>1e-16&&rr>1e-16?max(-1,min(1,lr/sqrt(ll*rr))):-9;
  s.balance=some?(sqrt(rr)-sqrt(ll))/(sqrt(rr)+sqrt(ll)):0;
  s.rms=some?sqrt((ll+rr)/(2*n)):0;
  return s
 }
 // Peaks of the 21 ms before a sample as one direction, or two for a wave out of phase [PolarPeak]
 const WINDOW=round(rate*1024/48000),STEP=round(rate*128/48000);
 function rays(band,end,out){
  const [l,r]=sound[band],from=end-WINDOW&MASK;
  let ll=0,rr=0,lr=0,lUp=0,lDown=0,rUp=0,rDown=0;
  for(let i=0;i<WINDOW;i++){
   const k=from+i&MASK,a=l[k],b=r[k];
   ll+=a*a;rr+=b*b;lr+=a*b;
   if(a>lUp)lUp=a;if(-a>lDown)lDown=-a;
   if(b>rUp)rUp=b;if(-b>rDown)rDown=-b
  }
  const size=sqrt(ll*rr),open=size>1e-20&&abs(lr)<=size*1e-6; // a quarter turn apart: both axes hold
  if(lr>=0||open)ray(max(lUp,lDown),max(rUp,rDown),out);
  if(lr<0||open){ray(lUp,-rDown,out);ray(lDown,-rUp,out)}
 }
 function ray(l,r,out){
  if(max(abs(l),abs(r))<=1e-10)return;
  let a=atan2(r-l,r+l)*180/PI;
  if(a<-90)a+=180;
  if(a>=90)a-=180;
  const at=Math.sign(a)*round(abs(a))+270,size=sqrt((r-l)*(r-l)+(r+l)*(r+l))*.5;
  for(let i=at-1;i<at+2;i++)out[i%180]=max(out[i%180],size);
  out[180]=out[0]
 }
 // Level by direction of the single samples [ImagerDSP]. peaks, then means when a pair is asked for.
 const tops=new Float64Array(181),means=new Float64Array(181),hits=new Float64Array(181);
 function samplesByAngle(band,detector,both,out){
  const n=reach(band),from=total-n&MASK,[l,r]=sound[band];
  tops.fill(0);means.fill(0);hits.fill(0);
  for(let i=0;i<n;i++){
   const k=from+i&MASK,mid=(l[k]+r[k])*.5,side=(r[k]-l[k])*.5,e=mid*mid+side*side;
   if(e<=(both?1e-20:1e-24))continue;
   const j=round((atan2(mid<0?-side:side,abs(mid))/PI+.5)*180);
   if(detector===2){const v=sqrt(e);tops[j]+=(v>tops[j]?.65:.025)*(v-tops[j])}
   else{if(e>tops[j])tops[j]=e;means[j]+=e;hits[j]++}
  }
  for(let i=0;i<181;i++){
   const mean=hits[i]?sqrt(means[i]/hits[i]):0;
   out[i]=detector===2?tops[i]:both||!detector?sqrt(tops[i]):mean;
   if(both)out[181+i]=mean
  }
 }
 // Level by direction of the frequencies [PolarEnergy]; the peak detector of the page shows the rays above instead.
 const POLAR=2**round(Math.log2(rate*.085)),polar=plain(POLAR),angles=new Float64Array(180),SPREAD=[.61,.065,.0002];
 function tonesByAngle(band,rms,out){
  if(zeros>=POLAR)return;
  const z=polar(),scale=4/(POLAR*POLAR),step=rate/POLAR;
  const add=(angle,e)=>{
   if(e<=1e-17)return;
   const at=floor(angle),f=angle-at;
   e=rms?e/3:sqrt(e);
   angles[at%180]+=e*(1-f);angles[(at+1)%180]+=e*f
  };
  angles.fill(0);
  for(let i=1;i<=POLAR/2;i++){
   if(band&&(i*step<EDGES[band-1]||i*step>=EDGES[band]))continue;
   const p=2*i,q=2*(POLAR-i),a=z[p]+z[q],b=z[p+1]-z[q+1],c=z[p+1]+z[q+1],d=z[q]-z[p];
   const ll=(a*a+b*b)*scale,rr=(c*c+d*d)*scale,e=(ll+rr)/2;
   if(!(e>1e-16))continue;
   const l=sqrt(ll),r=sqrt(rr),same=l*r>e*1e-7?max(-1,min(1,(a*c+b*d)*scale/(l*r))):1;
   const pan=atan2(r-l,r+l)*180/PI;
   add(90+pan,e*(1+same)/2);
   add(pan<0?-pan:180-pan,e*(1-same)/2)
  }
  for(let i=0;i<180;i++){
   let v=angles[i];
   for(let d=0;d<3;d++)v+=(angles[(i+179-d)%180]+angles[(i+d+1)%180])*SPREAD[d];
   out[i]=rms?sqrt(v):v*.5
  }
  out[180]=out[0]
 }

 // ---- Tonal balance [ToneAnalysis]
 const TONE=2**round(Math.log2(rate*4096/44100)),toneOf=plain(TONE),mean=new Float64Array(TONE/2+1);
 const prefix=new Float64Array(TONE/2+2);
 const stretch=(lo,hi)=>{const [a,b]=[lo,hi].map(hz=>hz*TONE/rate+.5);return {a,b,width:b-a}};
 const octaves=Array.from({length:181},(_,i)=>{
  const hz=20*1000**(i/180),third=2**(1/6);
  return stretch(max(0,hz-max(10.77,hz-hz/third)),min(22050,hz+max(10.77,hz*third-hz)))
 });
 const quarters=[[0,250],[250,2000],[2000,8000],[8000,22050]].map(q=>stretch(...q));
 const under=at=>{const i=floor(at);return prefix[i]+(prefix[i+1]-prefix[i])*(at-i)};
 let toneAt=-1,reading=null,tau=0;
 function tone(gate){
  if(tau!==feed.tau){tau=feed.tau;toneAt=-1;reading=null} // another averaging time starts the average over
  if(rate<44100||total<TONE||zeros>=TONE){toneAt=-1;return reading=null}
  if(toneAt>=0&&total-toneAt<TONE*3/8)return reading;
  const dt=toneAt<0?0:(total-toneAt)/rate,[l,r]=sound[0];let e=0;
  toneAt=total;
  for(let i=0,from=total-TONE&MASK;i<TONE;i++){const k=from+i&MASK;e+=l[k]*l[k]+r[k]*r[k]}
  if(!(e>2*TONE*10**(max(-110,min(-20,gate))/10)))return reading=null;
  const z=toneOf(),share=!reading||dt<=0||dt>.5?1:-expm1(-dt/feed.tau);
  for(let k=0;k<=TONE/2;k++){
   const p=2*k,q=2*(TONE-k&TONE-1);
   mean[k]+=share*(sqrt((z[p]*z[p]+z[p+1]*z[p+1]+z[q]*z[q]+z[q+1]*z[q+1])/4)-mean[k]);
   prefix[k+1]=prefix[k]+mean[k]
  }
  const parts=quarters.map(q=>max(0,under(q.b)-under(q.a))),all=max(1e-15,parts.reduce((s,v)=>s+v));
  const scale=quarters.reduce((s,q)=>s+q.width,0)/all,data=new Float32Array(185);
  parts.forEach((v,i)=>data[i]=v/all);
  octaves.forEach((o,i)=>data[4+i]=20*log10(max(1e-9,max(0,under(o.b)-under(o.a))*scale/o.width)));
  return reading={time:total/rate,data}
 }

 // ---- What moves the artwork [AfterglowMotion]
 function makeMotion(){
  let value=0,previous=-Infinity,holdUntil=-Infinity;                   // visual loudness
  let source=null,binTime=-Infinity,clock=0,started=false,quiet=true,sense=1,bassBed=-100,active=0;
  let breakFor=0,breakBass=-100,armed=false,armedFor=0,confirmed=0,cooldown=0,age=null,events=0;
  let accentBed=-100,accentPeak=-100,accentFor=0;
  const level=[0,0,0],pulse=[0,0,0],top=[-60,-60,-60],fast=[-100,-100,-100],db=[0,0,0];
  const unit=v=>min(1,max(0,v)),toward=(dt,tau)=>1-Math.exp(-dt/tau);
  function lift(time,momentary,hushed,lost){
   if(lost||time-previous>.5){value=0;previous=holdUntil=-Infinity;if(lost)return}
   if(time===previous)return;
   const target=hushed||momentary===-Infinity?0:unit((momentary+30)/29),last=previous;
   previous=time;
   if(target>=value){value+=(target-value)*-expm1(-(time-last)/.045);holdUntil=time+.12}
   else if(time>holdUntil)value+=(target-value)*-expm1(-(time-max(last,holdUntil))/.24);
   if(abs(target-value)<.001)value=target
  }
  // Silence, or a break without bass, for long enough: the next bass is an event.
  function arm(dt){
   breakFor+=dt;
   if(breakFor>=[.45,.22,.14][sense]&&!armed){armed=true;armedFor=0;return true}
  }
  function hush(){quiet=true;level.fill(0);pulse.fill(0);age=null}
  function strike(rest){events++;age=0;cooldown=rest;armed=false;breakFor=confirmed=0}
  function process(o,dt){
   const energy=[0,1,2].map(j=>min(1e6,max(0,bins[o+6+j]))),sum=energy[0]+energy[1]+energy[2];
   if(!(sum>1e-14)){
    hush();
    if(started&&active>1&&arm(dt))breakBass=-100;
    return
   }
   for(let j=0;j<3;j++)db[j]=10*log10(max(1e-12,energy[j]));
   const wide=10*log10(sum),was=quiet;
   quiet=false;
   if(!started){started=true;bassBed=db[0];accentBed=accentPeak=wide;for(let j=0;j<3;j++)top[j]=db[j]}
   if(was)for(let j=0;j<3;j++)fast[j]=db[j];
   active+=dt;cooldown=max(0,cooldown-dt);
   if(age!==null)age=age>4.1?null:age+dt;
   for(let j=0;j<3;j++){
    top[j]+=(db[j]-top[j])*toward(dt,db[j]>top[j]?.12:8);
    const target=unit((db[j]-top[j]+30)/32);
    level[j]+=(target-level[j])*toward(dt,target>level[j]?.04:.1);
    pulse[j]=max(was?0:unit((db[j]-fast[j]-.8)/9),pulse[j]*Math.exp(-dt/(j?.045:.075)));
    fast[j]+=(db[j]-fast[j])*toward(dt,.055)
   }
   clock+=dt*((.24+1.2*value)*(.57*level[0]+.5*level[1]+.47*level[2])+.46*pulse[0]);
   const contrast=[7,5,4][sense];
   if(active>1&&db[0]<bassBed-contrast){
    breakBass=breakFor===0?db[0]:min(breakBass,db[0]);
    arm(dt)
   }else if(!armed){breakFor=0;bassBed+=(db[0]-bassBed)*toward(dt,2)}
   if(armed){
    armedFor+=dt;
    if(db[0]>bassBed-(sense?5:3)&&db[0]>breakBass+contrast&&db[0]-wide>-13&&cooldown===0){
     confirmed+=dt;
     if(confirmed>=[.105,.14,.12][sense]){strike([3,7,5][sense]);armedFor=0}
    }else confirmed=max(0,confirmed-dt*.8);
    if(armedFor>8){armed=false;breakFor=confirmed=0}
   }
   if(sense===2&&!was&&active>2&&cooldown===0&&db[0]-wide>-13&&wide>accentBed+3&&wide>accentPeak+1.5){
    accentFor+=dt;
    if(accentFor>=.16){strike(5);accentFor=0;accentPeak=wide}
   }else accentFor=0;
   accentBed+=(wide-accentBed)*toward(dt,2);
   if(accentFor===0)accentPeak=max(wide,accentPeak-dt*.15)
  }
  return {
   height:()=>value,
   // Bins from `from` on are new. Answers [clock, low, mid, high, hit, spark, snap, quiet, rise, slam, heat, age, events].
   accept(time,momentary,peak,from,gate,sensitivity,lost){
    if(sense!==sensitivity){sense=sensitivity;armed=false;breakFor=confirmed=accentFor=0}
    const dt=source===null?0:time-source,hushed=lost||!(peak>=gate);
    source=time;
    lift(time,momentary,hushed,lost);
    if(hushed){
     if(lost){armed=false;breakFor=confirmed=accentFor=0}
     else if(started&&active>1&&arm(min(dt,1)))breakBass=-100;
     armedFor+=dt;if(armedFor>8)armed=false;
     cooldown=max(0,cooldown-dt);
     hush();binTime=max(binTime,time)
    }else for(let j=from;j<closed;j++){
     const o=j%BINS*FIELDS;
     if(bins[o]>binTime){process(o,min(bins[o+1],.1));binTime=bins[o]}
    }
    if(quiet)return [clock,0,0,0,0,0,0,1,0,0,0,90,events];
    const [a,b,c]=level,late=age===null;
    return [clock,a,b,c,pulse[0],pulse[2],pulse[1],0,armed?unit(confirmed/[.105,.14,.12][sense])*.4:0,
     late?0:Math.exp(-age*60/13),late?0:unit((4.1-age)/.9)*(.84+.16*a),late?90:age*60,events]
   }
  }
 }

 // ---- Once per position in the sound, for all pages
 let settled=-1,integrated=-Infinity,range=null,recent=[];
 function settle(){
  if(settled===version)return;
  settled=version;
  if(filled)close();
  if(dirty){integrated=programmeLoudness();range=loudnessRange();dirty=false}
  const time=total/rate,peak=20*log10(fresh);       // the highest true peak of the last three seconds [DisplayMeters]
  while(recent.length&&recent[0][0]<time-3)recent.shift();
  if(fresh){while(recent.length&&recent.at(-1)[1]<=peak)recent.pop();recent.push([time,peak])}
  fresh=0
 }
 function reset(){
  for(const a of stores)a.fill(0);
  open.set(blank);recent=[];integrated=-Infinity;range=reading=null;toneAt=-1;
  total=filled=closed=level=place=momentary=short=fresh=0;
  wait=HOP;zeros=SIZE;dirty=false;epoch++;version++
 }

 function page(){
  const s={band:0,scope:0,detector:0,level:false,pair:false,peak:false,sense:1,
   precise:false,size:8192,window:'Hann',lower:20,upper:20000,linear:false,channel:0,cells:0};
  const peaks=new Float64Array(4);
  let motion=makeMotion(),seen=epoch,last=-1,cursor=closed,from=closed,heard=total,since=total,toneTime=null,grid=null;
  // The part of the spectrum on screen: for each cell its lines, or its place between two of them.
  function makeGrid(){
   const exact=s.precise&&s.size===SIZE,xs=exact?LINES:CENTERS,n=xs.length;
   const {cells,linear}=s,[lower,upper]=ends(rate/2);
   const hz=t=>linear?lower+(upper-lower)*t:lower*(upper/lower)**t;
   const find=v=>{let lo=0,hi=n;while(lo<hi){const m=lo+hi>>1;if(xs[m]<v)lo=m+1;else hi=m}return lo};
   const lo=new Int32Array(cells),hi=new Int32Array(cells),right=new Int32Array(cells),mix=new Float32Array(cells);
   for(let i=0;i<cells;i++){
    const center=hz((i+.5)/cells),b=hz((i+1)/cells),k=min(n-1,find(center)),gap=k?xs[k]-xs[k-1]:0;
    right[i]=k;mix[i]=gap?min(1,max(0,(center-xs[k-1])/gap)):0;
    lo[i]=find(hz(i/cells));hi[i]=i===cells-1&&b>=rate/2?n:find(b)
   }
   return {exact,lo,hi,right,mix}
  }
  function ends(top){
   const lower=min(fround(s.lower),fround(top*(1-2**-24))); // at most the number next below the top
   return [lower,min(top,fround(s.upper))]
  }
  function message(m){
   const whole=Number.isInteger,upTo=(v,top)=>min(top,max(0,v)),f=m.focus,g=m.spectrum;
   if(whole(m.sensitivity))s.sense=upTo(m.sensitivity,2);
   if(!Array.isArray(f)||f.length!==4||!f.every(whole))return;
   s.band=upTo(f[0],4);s.scope=upTo(f[1],2);s.detector=upTo(f[2],2);s.precise=f[3]===1;
   s.level=m.polarLevel===true;s.pair=m.polarPair===true;s.peak=m.polarPeak===true;
   grid=null;
   if(!Array.isArray(g)||g.length!==6||!g.every(Number.isFinite)||g[0]<10||g[1]<g[0]+1||g[1]>384000)return;
   s.lower=g[0];s.upper=g[1];s.linear=!!g[2];s.channel=upTo(Math.trunc(g[3]),6);
   s.cells=[720,1440,2048].includes(g[4])?g[4]:0;
   s.size=s.precise&&[1024,2048,4096,8192,16384,32768].includes(g[5])?g[5]:8192;
   s.window=s.precise&&['Blackman–Harris','Rectangular'].includes(m.window)?m.window:'Hann'
  }
  function packet(gate,lost=false){
   const {wants}=me;
   settle();
   if(seen!==epoch){seen=epoch;motion=makeMotion();cursor=heard=0;last=-1}
   const again=last===version;                      // an answer to a setting: the same moment once more
   if(!again){
    last=version;from=max(cursor,closed-BINS);cursor=closed;since=heard;heard=total;
    peaks.fill(0);
    for(let j=from;j<closed;j++){
     const o=j%BINS*FIELDS;
     peaks[0]=max(peaks[0],-bins[o+2],bins[o+3]);peaks[1]=max(peaks[1],-bins[o+4],bins[o+5]);
     peaks[2]=max(peaks[2],bins[o+9]);peaks[3]=max(peaks[3],bins[o+10])
    }
   }
   const time=total/rate,wave=again||lost?0:min(240,closed-from),dBof=v=>lost?-Infinity:20*log10(v);
   const m=total>=M?loud(momentary/M):-Infinity,sh=total>=S?loud(short/S):-Infinity;
   const field=lost?{correlation:-9,balance:0,rms:0}:stat(s.band),list=SHOWN[s.channel];
   const a=s.precise?detail(s.size,s.window):live,hushed=lost||zeros>=a.size;
   const cells=s.cells*list.length,rows=s.scope?lost?0:2*reach(s.band):s.peak||!s.level&&s.pair&&s.detector===1?362:181;
   const tail=wants.scope||wants.vu,points=wants.scope&&!lost?reach(0):0;
   const data=new Float32Array(758+cells+11+5*wave+rows+(tail?7+2*points:0));
   const reaction=motion.accept(time,m,20*log10(max(peaks[0],peaks[1])),from,gate,s.sense,lost);
   let o=0;const put=v=>{data[o++]=Number.isFinite(v)?v:-999};
   const mean=(side,k,n)=>lost?-Infinity:dB(sums[side][k]/n),vu=side=>lost?-Infinity:dB(needle[side][0]**2);
   put(time);put(lost?0:motion.height());put(s.band);put(s.scope);
   put(s.scope?s.detector:s.peak?6:s.detector+3*s.level);put(5*wave+11);
   put(field.rms>1e-12?20*log10(field.rms):-160);put(field.balance);
   reaction.forEach(put);
   put(integrated);put(lost?-Infinity:sh);put(lost?-Infinity:m);put(range??-1);put(field.correlation);
   put(dBof(max(peaks[2],peaks[3])));put(dBof(peaks[0]));put(dBof(peaks[1]));put(mean(0,1,N300));put(mean(1,1,N300));

   if(hushed)data.fill(-1200,31,751);
   else{
    const t=a.trace(0);
    for(let i=0;i<720;i++){let p=1e-12;for(let k=OVERVIEW[i];k<OVERVIEW[i+1];k++)if(t[k]>p)p=t[k];data[31+i]=100*log10(p)}
   }
   o=751;
   const [lower,upper]=ends(lost?20000:rate/2);
   put(s.cells);put(lower);put(upper);put(lost?0:a.size);put(lost?0:rate);put(cells>s.cells?1:0);put(s.channel);
   if(hushed)data.fill(-1200,o,o+cells);
   else if(cells){
    const {exact,lo,hi,right,mix}=grid??=makeGrid(),step=exact?4:1,first=exact?4:0; // every fourth line is one of the window alone
    list.forEach((channel,row)=>{
     const t=exact?a.power(channel):a.trace(channel);
     for(let i=0,at=o+row*s.cells;i<s.cells;i++){
      let p=1e-12;
      if(lo[i]<hi[i])for(let k=lo[i];k<hi[i];k++)p=max(p,t[first+k*step]);
      else p=max(p,t[first+max(0,right[i]-1)*step])*(1-mix[i])+max(p,t[first+right[i]*step])*mix[i];
      data[at+i]=100*log10(p)
     }
    })
   }
   o+=cells;
   put(rate);put(20*log10(highest[0]));put(20*log10(highest[1]));
   put(mean(0,0,N100));put(mean(1,0,N100));put(mean(0,2,N600));put(mean(1,2,N600));put(vu(0));put(vu(1));
   put(dBof(peaks[2]));put(dBof(peaks[3]));
   for(let j=closed-wave;j<closed;j++)for(const k of [0,2,3,4,5])data[o++]=bins[j%BINS*FIELDS+k];
   if(!lost){
    const out=data.subarray(o,o+rows);
    if(s.scope){
     const [l,r]=sound[s.band];
     for(let i=0,n=rows/2,at=total-n&MASK;i<n;i++){const k=at+i&MASK;out[2*i]=(r[k]-l[k])*.5;out[2*i+1]=(r[k]+l[k])*.5}
    }else if(s.peak||s.level&&!s.detector){
     rays(s.band,floor(total/STEP)*STEP,out);       // the latest step, and beside it all since the last packet
     if(s.peak){
      // shortcut: after a gap longer than the 32768 samples kept, only its end shows; a longer ring if that matters
      const span=out.subarray(181);
      for(let end=(floor(max(since,total-SIZE+WINDOW)/STEP)+1)*STEP;end<=total;end+=STEP)rays(s.band,end,span)
     }
    }else if(s.level)tonesByAngle(s.band,s.detector===1,out);
    else samplesByAngle(s.band,s.detector,rows>181,out)
   }
   o+=rows;
   if(tail){
    const [l,r]=sound[0];
    [15101,(wants.scope?1:0)+(wants.vu?2:0),rate,points,wants.vu?vu(0):-999,wants.vu?vu(1):-999].forEach(put);
    for(let i=0,at=total-points&MASK;i<points;i++){const k=at+i&MASK;data[o++]=l[k];data[o++]=r[k]}
    put(7+2*points)
   }
   const answer={data};
   if(wants.dynamics){                              // peak over short-term and over integrated loudness
    const psr=lost?NaN:(recent[0]?.[1]??NaN)-sh,plr=20*log10(max(...highest))-integrated;
    answer.ratios=[psr,plr].map(v=>Number.isFinite(v)?v:null)
   }
   if(wants.bands){                                 // below 250 Hz, up to 4 kHz and above
    const [low,bass,mids,highs]=[1,2,3,4].map(b=>{const {rms}=stat(b);return rms>1e-9?rms*rms:0});
    answer.bands=lost||!total?[]:[low+bass,mids,highs].map(v=>v>0?10*log10(v):null)
   }
   if(wants.tone){                                  // [BoardTools] at most fifteen a second, null once when it ends
    const t=tone(gate);                             // goes on averaging while this page has no source
    if(lost||!t){if(toneTime!==null){toneTime=null;answer.tone=null}}
    else if(toneTime===null||t.time<toneTime||t.time-toneTime>=1/15){toneTime=t.time;answer.tone=t.data}
   }else toneTime=null                              // shown again, it gets a reading at once
   return answer
  }
  const me={message,packet,wants:{scope:false,vu:false,dynamics:false,bands:false,tone:false}};
  return me
 }
 const feed={push,reset,page,tau:3};                // tau: seconds the tonal balance is averaged over
 return feed
}
export {makeFeed};
