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
export function allocateFutureGames(games){
 const assigned=new Map();
 const overflow=[];
 const pending=[];
 for(const game of games){
  if(futureSlots.some(s=>s.id===game.gallerySlot)&&!assigned.has(game.gallerySlot))assigned.set(game.gallerySlot,game);
  else pending.push(game);
 }
 for(const game of pending){
  const slot=futureSlots.find(s=>s.size===game.size&&!assigned.has(s.id))||futureSlots.find(s=>!assigned.has(s.id));
  if(slot)assigned.set(slot.id,game);else overflow.push(game);
 }
 return {assigned,overflow};
}
