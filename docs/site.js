// The window and the bar on the page are the app's own page (demo/), each in a frame. This file does what the app's
// native side does there: it measures the music and hands both the packets.
import {makeFeed} from './feed.js';

const $=id=>document.getElementById(id),root=document.documentElement,{min,max,round,floor}=Math;
const make=(tag,props,...kids)=>{const el=Object.assign(document.createElement(tag),props);el.append(...kids);return el};
const b64=v=>{const b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);if(b.toBase64)return b.toBase64();
 let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};

// In the order of the app: skin, its visual, name.
const skins=[
 [17,21,'Basic'],[11,21,'Minimal'],[2,2,'Chrome'],[10,10,'Reel'],[13,16,'Vintage Deck'],[7,7,'Tide'],[6,6,'Sumi'],[14,17,'Ink Landscape'],
 [9,9,'Pocket'],[4,4,'Brick'],[5,5,'Cubism'],[8,8,'Stained Glass'],[12,15,'Opal'],[12,20,'Aurora'],[15,18,'Kaleidoscope'],[16,19,'Spiral']];
let worn=skins[0],dark=1;
const board={el:$('board'),few:['art','freq','space','loud']},bar={el:$('bar')},views=[board,bar];
const width=()=>innerWidth<760?0:innerWidth<1000?1:2; // a phone, a tablet, a computer

function dress(v){
 if(!v.win)return;
 const small=!width(),[skin,art]=v.all?worn:skins[0];if(v===bar)v.few=[['freq','loud'],['art','freq','space','loud'],['art','freq','space','flow','loud']][width()]; // as many as fit
 v.win.configure([skin,art,v===bar?0:small?7:8,v===bar,small,100,v.few.join(),0,false,-14,1-dark,0]);
 ask(v)
}
// Which meters a page shows decides what has to be measured for it, as in the app.
function ask(v){
 if(!v.page)return;
 for(const k in v.page.wants)v.page.wants[k]=!!v.few?.includes(k);
 if(!going())hand(v) // while it stands still, show the same moment with what is asked for now
}
const link=v=>{v.page=feed?.page();if(v.focus)v.page?.message(v.focus);ask(v)};
function wear(){
 const mode=dark?'dark':'light',t=board.win?.app.skinTones[worn[1]===20?20:worn[0]][mode];
 for(const k in t)root.style.setProperty('--'+k,t[k]);
 $('worn').textContent=worn[2];$('dark').setAttribute('aria-pressed',!!dark);
 for(const i of $('tiles').querySelectorAll('img'))i.src=picture(i.skin)
}
const change=()=>{still=worn===skins[0]&&!!dark;views.forEach(v=>{dress(v);if(v===bar||!still)show(v)});wear()};
const picture=s=>`skins/skin-${s[1]===20?'aurora':s[0]}-${dark?'d':'l'}.webp`;

// ---- the frames
let still=true,arrived; // still: the picture in the window is right, the first skin in the dark
const here=new Promise(r=>arrived=r);
const show=v=>v.win&&v.el.classList.add('on');
window.ready=win=>{
 const v=views.find(v=>v.el.contentWindow===win);if(!v)return;
 win.startBoard('');v.win=win;v.all=false;dress(v);if(!v.page)link(v); // in this order: a packet before configure() finds no skin
 if(v===bar||!still)show(v); // the window keeps its picture until there is something to show
 // The other skins come after the first one, and the second frame after the first, whose files it can use.
 const more=()=>{const rest=win.document.createElement('script');rest.src='looks.js';rest.onload=()=>{v.all=true;if(worn!==skins[0]){dress(v);show(v)}};rest.onerror=()=>setTimeout(more,3000);win.document.body.append(rest)};more();
 if(v===board){setTimeout(()=>{if(!bar.win)bar.el.src=v.el.src},500);arrived()} // after Back the browser has brought it back by itself
 wear()
};
window.heard=(win,m)=>{
 const v=views.find(v=>v.el.contentWindow===win);if(!v||!m.focus)return;
 v.focus=m;v.page?.message(m);if(!going())hand(v)
};

// ---- the music: it runs silently until someone turns it on, and the meters read the same samples either way
let feed,song,rate=48000,done=0,began=0,held=null,sound=null;
const clock=()=>held??(sound?sound.currentTime-(sound.outputLatency||sound.baseLatency||0):performance.now()/1000)-began;
const going=()=>held===null&&sound?.state!=='suspended';
const wrap=n=>n<song.end?n:song.start+(n-song.start)%(song.end-song.start);
const cut=(buffer,start,end)=>({buffer,left:buffer.getChannelData(0),right:buffer.getChannelData(1),start:round(start*rate),end:round(end*rate)});
function play(buffer,start,end){
 rate=buffer.sampleRate;song=cut(buffer,start,end);
 feed=makeFeed(rate);views.forEach(link);
 for(let i=0;i<150;i++){measure(rate/30);if(i>60)views.forEach(hand)} // the window opens with a few seconds behind it, not empty, and on the moment of its picture
 began=performance.now()/1000-done/rate;if(held!==null)held=done/rate;
 $('keys').hidden=false;buttons()
}
function measure(n){while(n>0){const from=wrap(done),count=min(n,song.end-from);feed.push(song.left,song.right,from,count);done+=count;n-=count}}
function hand(v){
 if(!v.win||!v.page)return;
 const q=v.page.packet(-65,false);if(q){v.win.ingest(b64(q.data),q.ratios,q.bands);show(v)}
}
function loud(){
 const at=clock();sound=new AudioContext({latencyHint:'interactive'});sound.onstatechange=buttons;began=sound.currentTime-at;held=null;
 source();return sound.resume()
}
function source(old){
 const from=sound.source=sound.createBufferSource(),when=sound.currentTime+.06;
 from.buffer=song.buffer;from.loop=true;from.loopStart=song.start/rate;from.loopEnd=song.end/rate;from.connect(sound.destination);
 old?.stop(when);from.start(when,wrap(round((when-began)*rate))/rate) // where the meters are by then
}
function quiet(){const at=clock();sound.close();sound=null;began=performance.now()/1000-at;buttons()}
function go(on){
 if(sound){if(on)sound.resume();else sound.suspend()}
 else if(on){began=performance.now()/1000-held;held=null}else held=clock();
 buttons()
}
function buttons(){
 const on=going(),run=$('run');run.setAttribute('aria-label',run.title=on?'Pause':'Play');$('sound').setAttribute('aria-pressed',!!sound&&on)
}
$('sound').onclick=()=>{if(sound&&going())quiet();else if(sound)go(true);else loud()};
$('run').onclick=e=>go(e.currentTarget.title==='Play'); // what the button says: a sound that is only starting is not running yet
$('dark').onclick=()=>{dark=1-dark;change()};

// ---- everything that moves
const seen=new Set(),eye=new IntersectionObserver(list=>{list.forEach(e=>seen[e.isIntersecting?'add':'delete'](e.target));if(!going())views.forEach(hand)}); // what comes into view during a pause shows its moment
let last=0;
function frame(now){
 requestAnimationFrame(frame);
 if(!song||now-last<13)return;last=now; // about 60 a second on a faster screen too
 let n=floor(clock()*rate)-done;
 if(n>rate/4){done+=n-round(rate/10);n=round(rate/10)} // the tab was away
 if(n>0){measure(n);for(const v of views)if(seen.has(v.el))hand(v)}
}

// ---- the page itself
$('tiles').append(...skins.map(s=>{
 const i=make('img',{alt:s[2],title:s[2],width:44,height:44});i.skin=s;
 return make('label',{},make('input',{type:'radio',name:'skin',autocomplete:'off',checked:s===worn,onchange(){worn=s;change()}}),i)}));
wear();
for(const v of views)eye.observe(v.el);
if(board.el.contentDocument?.defaultView.app)ready(board.el.contentWindow); // it was quicker than this file
let was=width();addEventListener('resize',()=>{if(was!==(was=width()))views.forEach(dress)});
const tick=()=>document.querySelector('time').textContent=new Date().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).replace(/,| at/g,'');tick();setInterval(tick,10000);
if(matchMedia('(prefers-reduced-motion: reduce)').matches)held=0;
requestAnimationFrame(frame);
// Without the music the meters stand still, and there is nothing to press.
const get=(f,as)=>fetch(f).then(r=>r[as]()),tune=f=>get(f,'arrayBuffer').then(b=>new OfflineAudioContext(2,1,48000).decodeAudioData(b));
// The first four of its sixteen bars are enough to begin with.
Promise.all([tune('song-start.m4a'),get('song.json','json'),here]).then(async([b,{loopStart,loopEnd}])=>{
 play(b,loopStart,loopStart+(loopEnd-loopStart)/4);
 song=cut(await tune('song.m4a'),loopStart,loopEnd);if(sound)source(sound.source)
}).catch(console.warn);
