import {approvedPanels} from './approvedPanels.js';
import {getBoxTemplate} from './boxArt.js';

// Existing painted crops grouped by their visible dominant colour, not the
// collection's metadata colour. Only the image changes; the nameplate and size stay intact.
const groups={
 burgundy:['candidate-33'],blue:['candidate-39','candidate-85','candidate-141'],
 red:['candidate-2','candidate-113','candidate-147'],
 green:['candidate-42','candidate-140','candidate-106'],
 pink:['candidate-84'],ivory:['candidate-87','candidate-143','candidate-153'],
 gold:['candidate-46','candidate-60','candidate-93'],black:['candidate-48','candidate-150'],
 orange:['candidate-117']
};
const key=face=>JSON.stringify([face?.className,face?.children?.[0]?.image,face?.children?.[0]?.style]);
const faces=new Map(approvedPanels.flatMap(p=>p.boxes.map(b=>[b.id,b.art.children[0]])));
const palette=new Map(Object.entries(groups).flatMap(([color,ids])=>ids.map(id=>[key(faces.get(id)),color])));
palette.set(key(faces.get('candidate-25')),'blue');
const options=[...new Map([...faces.values()].filter(f=>palette.has(key(f))).map(f=>[key(f),f])).values()];
const templateColor={ '#a4453d':'red','#344d75':'blue','#b85d50':'pink','#496e70':'green','#936578':'burgundy','#ded0aa':'ivory','#292925':'black','#ad8a40':'gold','#426f68':'green','#80577c':'burgundy'};
export const placementColor=p=>p.art?palette.get(key(p.art.children[0]))|| (p.art.children[0].className.includes('bottle')?'black':'burgundy'):templateColor[getBoxTemplate(p.visualGame||p.game).color];
export function areAdjacent(a,b){
 const overlapX=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
 const overlapY=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
 const gapX=Math.max(a.x-b.x-b.w,b.x-a.x-a.w,0);
 const gapY=Math.max(a.y-b.y-b.h,b.y-a.y-a.h,0);
 return (gapX<=28&&overlapY>=Math.min(a.h,b.h)*.25)||(gapY<=28&&overlapX>=Math.min(a.w,b.w)*.25);
}
export function paletteConflicts(placements){
 return placements.flatMap((a,i)=>placements.slice(i+1).filter(b=>areAdjacent(a,b)&&placementColor(a)===placementColor(b)).map(b=>[a.game.id,b.game.id]));
}
function alternatives(p){
 const face=p.art?.children[0];
 if(!face||!palette.has(key(face)))return [];
 return options.filter(f=>f.className===face.className&&f.template===face.template).map(f=>{
  const replacement={...face,template:f.template,color:f.color,children:[f.children[0],...face.children.slice(1)]};
  return {...p,art:{...p.art,children:[replacement,...p.art.children.slice(1)]}};
 });
}
export function balancePalette(placements){
 const result=[...placements];
 // Deterministic local improvement: never recolour explicit user choices.
 // Each accepted replacement strictly lowers the conflict count.
 for(let pass=0;pass<placements.length;pass++){
  let changed=false;
  for(let i=0;i<result.length;i++){
   const p=result[i],near=result.filter((q,j)=>i!==j&&areAdjacent(p,q));
   const score=q=>near.filter(n=>placementColor(n)===placementColor(q)).length;
   let best=p,cost=score(p);
   if(!cost)continue;
   for(const candidate of alternatives(p)){const next=score(candidate);if(next<cost){best=candidate;cost=next;}}
   if(best!==p){result[i]=best;changed=true;}
  }
  if(!changed)break;
 }
 return result;
}
