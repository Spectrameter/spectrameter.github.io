'use strict';
// A meter may take another shape than its skin draws: a plain one of plain.js, or that of another skin.
// state.shapes[skin][part] names it, and without an entry the skin draws its own. Colours and lettering stay the skin's.
const shapes=(()=>{
 const names={number:'Number',bars:'Bars',line:'Line',area:'Area',cells:'Cells',dots:'Dots',ring:'Ring',needle:'Needle',layers:'Layers',mono:'One color'};
 const drawn={space:['space','slider'],four:['towers'],bands:['towers']},keys=part=>drawn[part]||[part];
 const of=id=>plains[id]||looks[id],made=new Map();
 // Which part of a look a meter shows now. `bare` is the visual slot, which draws the waterfall without its title.
 const part=(id,bare)=>id==='line'?'space':id==='tone'&&audition.info.broad?'four':id==='gram'&&(bare?state.visual===0:state.waterfall)?'fall':id;
 const chosen=part=>{const id=state.shapes[lookID()]?.[part];return id!=null&&id!=lookID()&&of(id)?.[keys(part)[0]]?id:null};
 // Rays or wedges around a hub never come in red, orange or crimson.
 // Such a drawing takes the skin's cool colours when it was lent to a warm skin, or when a warm set was chosen,
 // and the view that shows rays does so in every skin.
 const rays={space:['bars','cells','8','12','13','14','15','16','20'],vu:['8','16'],loud:['8','12'],corr:['12']};
 const warm=v=>{const [,C,h]=lch(v);return C>.05&&h>-.35&&h<1.25},cool=t=>[t.a,t.b,...t.ramp,t.sub].find(v=>!warm(v));
 // `sample` names the part and the shape of a picture in the gear (cards.js).
 function look(id,bare,sample){
  const skin=lookID(),q=sample?.part??part(id,bare),want=sample?sample.shape:chosen(q),spokes=q==='space'&&fieldView()===4;
  if(!looks[skin]||want==null&&!tint&&!spokes)return looks[skin]; // none before the first skin is set
  const t=skinTone(),calm=(spokes||!!rays[q]?.includes(String(want??skin)))&&[t.a,t.b,t.hot,...t.ramp].some(warm),main=calm?cool(t):t.a;
  const key=[skin,state.light,q,want,main,calm].join();let l=made.get(key);
  if(!l){
   const own=dress(skin,main),lend=want==null?own:plains[want]||dress(want,main);
   l={...own,calm,tag:[want??'',main,calm].join()};for(const k of keys(q))l[k]=lend[k];made.set(key,l)
  }
  return l
 }
 // The spectrum in its present shape, in the colour of the strong notes.
 const hot=sample=>{const id=(sample?sample.shape:chosen('freq'))??lookID();return (plains[id]||glowing(id,pen.hot)).freq};
 // The shapes a part can take, the plain ones first. The skin's own is not in the list.
 const list=part=>[...Object.keys(plains),...Object.keys(looks)].filter(id=>id!=lookID()&&of(id)[keys(part)[0]]);
 function choose(part,id){
  const skin=lookID(),all={...state.shapes},own={...all[skin]};
  if(id==null)delete own[part];else own[part]=id;
  if(Object.keys(own).length)all[skin]=own;else delete all[skin];
  change('shapes',all)
 }
 return {names,part,chosen,look,hot,list,choose,warm,cool}
})();
