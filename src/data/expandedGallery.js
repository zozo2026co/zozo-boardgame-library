import {approvedPanels} from './approvedPanels.js';
import {getBoxShape} from './boxProfiles.js';
import {getBoxTemplate} from './boxArt.js';
import {balancePalette,paletteConflicts} from './expandedPalette.js';
import {makePanels} from './paintedLayouts.js';
import {isAnniversaryGame as isAnniversary} from './photoReference.js';

// The exact approved artwork compositions are data, independent of the live collection.
// Game IDs are never manufactured by the view. A deleted game is not a clickable box.
const W=1536,H=1024;
const curatedIds=new Set([...approvedPanels.flatMap(p=>p.boxes.map(s=>s.id)),'lectio-classic']);
const curatedTitles=new Set(approvedPanels.flatMap(p=>p.boxes.map(s=>s.title.trim().replace(/\s+/g,'').toLowerCase())));
const normalized=s=>s.trim().replace(/\s+/g,'').toLowerCase();
const rectOf=art=>({x:parseFloat(art.style.left)*W/100,y:parseFloat(art.style.top)*H/100,w:parseFloat(art.style.width)*W/100,h:parseFloat(art.style.height)*H/100});
const bounds=(x,y,right,bottom)=>({x,y,w:right-x,h:bottom-y});
const reserve=[
 {title:'쪽빛 동백',artwork:'minhwa-chaekgado-10-reserve.webp',rows:[bounds(65,92,1100,360),bounds(340,416,1460,640),bounds(65,690,1190,916)]},
 {title:'연비취 붓꽃',artwork:'minhwa-chaekgado-11-reserve.webp',rows:[bounds(230,92,1460,360),bounds(65,416,1460,640),bounds(65,690,1250,916)]},
 {title:'홍토빛 수국',artwork:'minhwa-chaekgado-12-reserve.webp',rows:[bounds(65,92,1260,360),bounds(65,416,1460,640),bounds(170,690,1460,916)]},
 {title:'꿀빛 진달래',artwork:'minhwa-chaekgado-13-reserve.webp',rows:[bounds(65,92,1170,360),bounds(65,416,1460,640),bounds(245,690,1460,916)]}
];
const fit=(game,slot)=>{
 const {rect}=getBoxTemplate(game),ratio=rect[2]/rect[3];
 const width=Math.min(slot.w,slot.h*ratio);
 return {x:slot.x+(slot.w-width)/2,y:slot.y+slot.h-width/ratio,w:width,h:width/ratio};
};
function dimensions(game){
 const {rect}=getBoxTemplate(game),ratio=rect[2]/rect[3];
 const height={large:220,medium:178,small:130}[game.size]||178;
 const w=Math.min({large:350,medium:245,small:140}[game.size]||245,height*ratio);
 return {w,h:w/ratio};
}
function packRows(rows,queue){
 // A guillotine split leaves a supported area above a box and a new bay alongside it.
 // Neither the image nor the box dimensions are stretched to satisfy a count.
 const free=rows.map(r=>({...r}));
 const placements=[],gap=6;
 for(let i=0;i<queue.length;){
  const game=queue[i],{w,h}=dimensions(game);
  const k=free.findIndex(r=>w<=r.w&&h<=r.h);
  if(k<0){i++;continue;}
  const r=free.splice(k,1)[0],x=r.x,y=r.y+r.h-h;
  placements.push({game,x,y,w,h});
  if(r.w>w+gap)free.splice(k,0,{x:x+w+gap,y:r.y,w:r.w-w-gap,h:r.h});
  if(r.h>h)free.splice(k,0,{x,y:r.y,w:w,h:r.h-h});
  queue.splice(i,1);
 }
 return placements;
}
// The approved tenth painting has three clear shelves and three ornamental
// objects. Use a stable display plan for the ten owned titles instead of
// packing identical size classes in catalog order. Display choices are never
// written back to the collection, and the background art is unmodified.
const tenthBays={
 'puerto-rico':{bay:bounds(75,92,365,360),boxTemplate:'gold-chrysanthemum',boxColor:'accent'},
 'om-nom-nom':{bay:bounds(385,92,500,360),boxTemplate:'jade-bamboo',boxColor:'original'},
 'bruxelles-1893':{bay:bounds(520,92,800,360),galleryMotif:'ivory-blossom',boxColor:'original'},
 'sushi-wasabi':{bay:bounds(350,416,725,640),boxTemplate:'coral-plum',boxColor:'ink'},
 'terraforming-mars-amazonis':{bay:bounds(740,416,1000,640),galleryMotif:'blue-lattice',boxColor:'original',title:'아마조니스\n& 보레알리스'},
 'notre-dame':{bay:bounds(1020,416,1450,640),boxTemplate:'coral-plum',boxColor:'original'},
 'speicherstadt':{bay:bounds(85,690,455,916),galleryMotif:'wine-wave',boxColor:'original',title:'슈파이어\n슈타트'},
 'streams-metro':{bay:bounds(470,690,655,916),boxTemplate:'coral-plum',boxColor:'accent'},
 'ciub':{bay:bounds(680,690,890,916),boxTemplate:'gold-chrysanthemum',boxColor:'original',title:'치우브\nCiúb'}
};
function curatedTenth(queue){
 const result=[];
 const anniversaryCount=queue.filter(isAnniversary).length;
 const hasOverflow=queue.some(g=>!isAnniversary(g)&&!tenthBays[g.id]);
 let anniversaryIndex=0;
 for(let i=0;i<queue.length;){
  const game=queue[i];
  if(isAnniversary(game)&&anniversaryIndex<2){
   const visualGame={...game,size:'large',shape:'square',title:'티켓 투 라이드\n10주년',english:''};
   const bay=anniversaryIndex++===0?bounds(820,92,1090,360):bounds(815,690,1100,916);
   result.push({game,visualGame,...fit(visualGame,bay)});
   queue.splice(i,1);continue;
  }
  const plan=tenthBays[game.id];
  if(!plan){i++;continue;}
  let {bay,boxTemplate,boxColor,title,galleryMotif}=plan;
  if(anniversaryCount>1&&hasOverflow&&game.id==='notre-dame')bay=bounds(1210,416,1450,640);
  if(anniversaryCount>1){
   if(game.id==='speicherstadt')bay=bounds(85,690,390,916);
   if(game.id==='streams-metro')bay=bounds(410,690,535,916);
   if(game.id==='ciub')bay=bounds(555,690,790,916);
  }
  const custom=Boolean(game.boxTemplate&&game.boxTemplate!=='auto'||game.boxColor);
  const compatible=getBoxShape(game)==='rectangle';
  const visualGame={...game,...(!custom&&compatible?{...(galleryMotif?{galleryMotif}:{boxTemplate}),boxColor}:{}),...(title?{title}:{}),english:''};
  const d=dimensions(visualGame),scale=game.id==='om-nom-nom'?1.12:1,ratio=d.w/d.h,w=Math.min(d.w*scale,bay.w,bay.h*ratio),h=w/ratio;
  result.push({game,visualGame,x:bay.x+(bay.w-w)/2,y:bay.y+bay.h-h,w,h});
  queue.splice(i,1);
 }
 // Pull exactly one overflow record into the open tenth-panel bay. Omit nothing
 // and leave the 1–9 approved panels and all other overflow records intact.
 if(result.length&&queue.length){
  const bay=anniversaryCount>1?bounds(1015,416,1190,640):bounds(910,690,1190,916);
  const index=queue.findIndex(g=>{const d=dimensions(g);return d.w<=bay.w&&d.h<=bay.h;});
  const i=index<0?0:index,game=queue[i];
  const place=visualGame=>{const d=dimensions(visualGame),ratio=d.w/d.h,w=Math.min(d.w,bay.w,bay.h*ratio),h=w/ratio;return {game,visualGame,x:bay.x+(bay.w-w)/2,y:bay.y+bay.h-h,w,h};};
  const custom=Boolean(game.boxTemplate&&game.boxTemplate!=='auto'||game.boxColor);
  const variants=custom?[{...game,english:''}]:['original','accent','ink'].map(boxColor=>({...game,boxColor,english:''}));
  const choices=variants.map(place).sort((a,b)=>paletteConflicts([...result,a]).length-paletteConflicts([...result,b]).length);
  result.push(choices[0]);queue.splice(i,1);
 }
 return result;
}

// Match the approved divider geometry but crop every post and cap from its
// own reserve painting, so the border's green/gold and flower colors match.
const dividerArt=approvedPanels[2].decorations.find(d=>d.className==='draft-divider');
const ownFrameCrop=(image,rect)=>({tag:'img',image,style:{
 width:W/rect.w*100+'%',height:H/rect.h*100+'%',
 left:-rect.x/rect.w*100+'%',top:-rect.y/rect.h*100+'%'
}});
const dividerChildren=artwork=>[
 {tag:'span',className:'wood-crop wood-post',children:[ownFrameCrop(artwork,{x:39,y:134,w:22,h:215})]},
 {tag:'span',className:'wood-crop wood-cap',children:[ownFrameCrop(artwork,{x:19,y:79,w:73,h:50})]}
];
const rowLimits=[[80,380],[410,665],[690,945]];
const preferredCuts=[
 [[535,782],[1075],[665]],
 [[650,1110],[490,1000],[815]],
 [[550,1010],[880],[520,1080]],
 [[510,950],[625,1130],[850]]
];
const makeDivider=(center,row,artwork)=>({...dividerArt,children:dividerChildren(artwork),style:{
 left:(center-8)/W*100+'%',top:rowLimits[row][0]/H*100+'%',
 width:16/W*100+'%',height:(rowLimits[row][1]-rowLimits[row][0])/H*100+'%'
}});
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function safeDivider(center,row,placements){
 const [y,bottom]=rowLimits[row],h=bottom-y;
 return !placements.some(p=>overlap({x:center-10,y,w:20,h},p)||
  overlap({x:center-38,y,w:76,h:h*.17},p));
}
function tenthDividers(design,placements){
 return preferredCuts[0].flatMap((targets,row)=>{
  const r=design.rows[row],chosen=[];
  for(const target of targets){
   const candidates=Array.from({length:121},(_,i)=>target+(i===0?0:(i%2?1:-1)*Math.ceil(i/2)*2));
   const center=candidates.find(c=>c>=r.x+40&&c<=r.x+r.w-40&&chosen.every(n=>Math.abs(n-c)>150)&&safeDivider(c,row,placements));
   if(center!==undefined)chosen.push(center);
  }
  return chosen.map(c=>makeDivider(c,row,design.artwork));
 });
}
function partitionedReserve(design,index,queue){
 const cuts=preferredCuts[index];
 const rows=design.rows.flatMap((r,row)=>{
  const centers=cuts[row];let left=r.x;
  return [...centers.map(center=>{const slot={...r,x:left,w:center-40-left};left=center+40;return slot;}),{...r,x:left,w:r.x+r.w-left}].filter(r=>r.w>0);
 });
 return {placements:packRows(rows,queue),decorations:cuts.flatMap((centers,row)=>centers.map(c=>makeDivider(c,row,design.artwork)))};
}
function settleTenth(placements){
 // Rest the box on the visible wooden shelf rather than its back edge.
 return placements.map(p=>({...p,y:p.y+14}));
}

// Anniversary edition is recognized by title as well as its stock ID (manual registration).
export function makeExpandedPanels(games){
 const fixed=makePanels(games).slice(0,6);
 const occupied=new Set(fixed.flatMap(p=>p.games.filter(Boolean).map(g=>g.id)));
 const available=games.filter(g=>!occupied.has(g.id));
 const panels=[...fixed];
 for(const design of approvedPanels){
  const placements=[];
  for(const slot of design.boxes){
   const lec=slot.id==='candidate-138'?available.findIndex(g=>g.id==='lectio-classic'&&g.size===slot.size&&getBoxShape(g)===slot.shape):-1;
   const i=lec>=0?lec:available.findIndex(g=>g.id===slot.id||normalized(g.title)===normalized(slot.title));
   if(i<0)continue;
   if(available[i].size!==slot.size||getBoxShape(available[i])!==slot.shape)continue;
   const game=available.splice(i,1)[0];
   let art=slot.art;
   if(game.id==='lectio-classic'&&slot.id==='candidate-138'){
    // Preserve the exact approved slim-box artwork and geometry; only change its title.
    art=JSON.parse(JSON.stringify(art));
    art.children[0].children[1].children[0].children=['렉시오'];
   }
   const geometry=rectOf(art);
   // Pictionary was transferred to the fixed sixth panel. Rest Turmoil on the
   // Tour Korea box instead of preserving its now unsupported original position.
   if(slot.id==='candidate-2'&&!placements.some(p=>p.game.id==='candidate-39')){
    const support=placements.find(p=>p.game.id==='candidate-33');
    geometry.y=(support?.y??37.109375*H/100)-geometry.h+1;
    art={...art,style:{...art.style,top:geometry.y/H*100+'%'}};
   }
   // Updated palette/template uses the user's selected art; exact approved crops otherwise.
   const customized=Boolean(game.boxTemplate&&game.boxTemplate!=='auto'||game.boxColor&&game.boxColor!=='original');
   placements.push({game,...(customized?fit(game,geometry):geometry),art:customized?null:art});
  }
  // Fill the gaps left by the two known transfers or subsequent deletions only if a new box fits
  // without shrinking its actual size or overlapping another approved slot.
  const filled=new Set(placements.map(p=>p.game.id));
  const empty=design.boxes.filter(s=>!placements.some(p=>p.art===s.art||p.game.id===s.id||normalized(p.game.title)===normalized(s.title)));
  for(const slot of empty){
   // Leave the removed Penguin's bay empty; do not relocate a reserve game.
   if(slot.id==='candidate-59'||slot.id==='candidate-138'||slot.id==='candidate-118')continue;
   const geometry=rectOf(slot.art);
   const i=available.findIndex(g=>{const d=dimensions(g);return !isAnniversary(g)&&!filled.has(g.id)&&!curatedIds.has(g.id)&&!curatedTitles.has(normalized(g.title))&&d.w<=geometry.w&&d.h<=geometry.h&&!placements.some(p=>p.x<geometry.x+geometry.w&&p.x+p.w>geometry.x&&p.y<geometry.y+geometry.h&&p.y+p.h>geometry.y)});
   if(i<0)continue;
   const game=available.splice(i,1)[0];
   const d=dimensions(game);
   placements.push({game,x:geometry.x+(geometry.w-d.w)/2,y:geometry.y+geometry.h-d.h,...d});
  }
  const decorations=design.decorations;
  if(design===approvedPanels[2]){
   // Stack only on actual, present boxes. The ninth painting's decorations stay intact.
   const chicken=placements.find(p=>p.game.id==='candidate-119');
   const wolf=placements.find(p=>p.game.id==='candidate-144');
   const move=(p,x,y)=>{p.x=x;p.y=y;if(p.art)p.art={...p.art,style:{...p.art.style,left:x/W*100+'%',top:y/H*100+'%'}};};
   if(chicken&&wolf)move(chicken,wolf.x+(wolf.w-chicken.w)/2,wolf.y-chicken.h+1);
   if(chicken&&!wolf)move(chicken,35.05665*W/100,658-chicken.h);
   let support=placements.find(p=>p.game.id==='candidate-137');
   for(const id of ['lectio-classic','candidate-138','candidate-126','candidate-128']){
    const p=placements.find(q=>q.game.id===id);if(!p)continue;
    move(p,p.x,(support?support.y:658)-p.h+1);support=p;
   }
  }
  const balanced=balancePalette(placements);
  panels.push({...design,decorations,future:true,expanded:true,placements:balanced,games:balanced.map(p=>p.game)});
 }
 // Only reveal a future panel when its predecessor is occupied or it contains real games.
 if(!available.length){const last=panels.findLastIndex(p=>p.games.some(Boolean));return panels.slice(0,Math.max(7,last+1));}
 for(const design of reserve){
  if(!available.length)break;
  const curated=design===reserve[0]?curatedTenth(available):[];
  // Only one extra record fills the open tenth-panel bay; remaining games start on the next reserve painting.
  const index=reserve.indexOf(design);
  const packed=curated.length?null:partitionedReserve(design,index,available);
  const placements=settleTenth(curated.length?curated:packed.placements);
  const decorations=curated.length?tenthDividers(design,placements):packed.decorations;
  panels.push({...design,future:true,expanded:true,placements,games:placements.map(p=>p.game),decorations});
 }
 // A collection may grow beyond the approved thirteenth panel.
 for(let i=0;i<available.length;i+=20)panels.push({title:'확장 진열',games:available.slice(i,i+20)});
 return panels;
}

