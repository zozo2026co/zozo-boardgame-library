import {getBoxTemplate} from './boxArt.js';
// Seventh painting: original artwork contains only furniture/ornaments.
// Box positions are measured relative to the 1536 × 1024 image.
const colors=['#b85d50','#caaa65','#536d91','#e0cfaa','#817496','#78967a','#b98550','#597d82','#a16b76','#c8a46b','#5b718a','#a47b58','#c7c8a0','#965d4b','#b0a46c','#708b75','#c89f93','#74869d','#d4bd88','#9f6e8a','#b98251','#809d91'];
const rows=[
 {x:355,bottom:373,width:1090,count:7,height:240,size:'large'},
 {x:83,bottom:648,width:1032,count:7,height:212,size:'medium'},
 {x:443,bottom:928,width:1007,count:8,height:188,size:'small'},
];
export const futureSlots=rows.flatMap((row,r)=>Array.from({length:row.count},(_,i)=>{
 const step=row.width/row.count;
 return {id:'p7-'+r+'-'+i,x:row.x+step*i+5,y:row.bottom-row.height,w:step-10,h:row.height,size:row.size};
})).map((s,i)=>({...s,color:colors[i],shape:i%7===5?'round-tin':i%4===1?'square':'rectangle',height: [92,78,100,86,95,75,88][i%7]}));
export const futureLayout={title:'연화 청자',artwork:'minhwa-chaekgado-7-v22.png',future:true,slots:futureSlots};
// Each painting has dedicated shelf areas clear of the painted ornaments.
function layout(number,title,rows){
 const slots=rows.flatMap((row,r)=>Array.from({length:row.count},(_,i)=>{
  const step=row.width/row.count;
  return {id:'p'+number+'-'+r+'-'+i,x:row.x+step*i+5,y:row.bottom-row.height,w:step-10,h:row.height,size:row.size};
 })).map((s,i)=>({...s,color:colors[i],shape:'rectangle',height:[92,78,100,86,95,75,88][i%7]}));
 return {title,artwork:'minhwa-chaekgado-'+number+'.webp',future:true,slots};
}
export const futureLayouts=[futureLayout,
 layout(8,'모란 청화',[
  {x:74,bottom:380,width:990,count:7,height:272,size:'large'},
  {x:360,bottom:659,width:1090,count:7,height:226,size:'medium'},
  {x:74,bottom:938,width:1010,count:8,height:200,size:'small'}]),
 layout(9,'매화 문방',[
  {x:420,bottom:388,width:1030,count:7,height:270,size:'large'},
  {x:74,bottom:669,width:1010,count:7,height:226,size:'medium'},
  {x:392,bottom:942,width:1058,count:8,height:200,size:'small'}]),
 layout(10,'국화 금채',[
  {x:74,bottom:380,width:1050,count:7,height:272,size:'large'},
  {x:350,bottom:660,width:1100,count:7,height:226,size:'medium'},
  {x:74,bottom:940,width:1110,count:8,height:200,size:'small'}])
];
const allSlots=futureLayouts.flatMap(p=>p.slots);
// A full shelf budget accommodates 18 large, 20 medium, or 22 small boxes.
// Mixed collections consume proportional space; saved slot IDs are never evicted.
const spaceCost={large:1/18,medium:1/20,small:1/22};
export function canFitFutureGame(panel,assigned,game){
 const occupied=panel.slots.map(s=>assigned.get(s.id)).filter(Boolean);
 const used=occupied.reduce((sum,g)=>sum+(spaceCost[g.size]||spaceCost.medium),0);
 return occupied.length<panel.slots.length&&used+(spaceCost[game.size]||spaceCost.medium)<=1+1e-9;
}
export function allocateFutureGames(games){
 const assigned=new Map();
 const overflow=[];
 const pending=[];
 for(const game of games){
  if(allSlots.some(s=>s.id===game.gallerySlot)&&!assigned.has(game.gallerySlot))assigned.set(game.gallerySlot,game);
  else pending.push(game);
 }
 for(const game of pending){
  const panel=futureLayouts.find(p=>canFitFutureGame(p,assigned,game));
  const slot=panel?.slots.find(s=>s.size===game.size&&!assigned.has(s.id))||panel?.slots.find(s=>!assigned.has(s.id));
  if(slot)assigned.set(slot.id,game);else overflow.push(game);
 }
 return {assigned,overflow};
}

// Keep persisted slot IDs, but pack painted shapes at natural proportions along each shelf.
// When the shelf fills, scale its boxes together without overlap or stretching.
export function futurePlacements(panel){
 const rows=new Map();
 panel.slots.forEach((slot,i)=>{
  const row=slot.id.split('-')[1];
  if(!rows.has(row))rows.set(row,[]);
  rows.get(row).push({slot,game:panel.games[i]});
 });
 return [...rows.values()].flatMap(entries=>{
  const left=entries[0].slot.x,right=entries.at(-1).slot.x+entries.at(-1).slot.w;
  const bottom=entries[0].slot.y+entries[0].slot.h;
  const active=entries.filter(e=>e.game).map(e=>{
   const t=getBoxTemplate(e.game),ratio=t.rect[2]/t.rect[3];
   const preferred={large:235,medium:212,small:176}[e.game.size]||212;
   const h=Math.min(preferred,e.slot.h),w=Math.min(h*ratio,350);
   return {...e,w,h:w/ratio};
  });
  const gap=10,available=right-left-gap*Math.max(0,active.length-1);
  const total=active.reduce((sum,e)=>sum+e.w,0),scale=total?Math.min(1,available/total):1;
  let x=left;
  return active.map(e=>{
   const w=e.w*scale,h=e.h*scale;
   const placed={...e,x,y:bottom-h,w,h};x+=w+gap;return placed;
  });
 });
}
