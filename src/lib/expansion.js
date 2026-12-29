import {isGameList} from './games.js';
const normalize=s=>s.trim().replace(/\s+/g,'').toLocaleLowerCase();
export function missingExpansion(current,expansion){
 const seen=[...current];
 const added=[];
 for(const game of expansion){
  // Retired stock must never be restored by a stale catalog import.
  if(['candidate-138','candidate-59'].includes(game.id))continue;
  if(game.id==='candidate-118'&&seen.some(g=>g.id==='six-nimmt'&&g.title==='젝스님트'))continue;
  const english=normalize(game.english);
  if(game.id==='lectio-classic'&&seen.some(isLectio))continue;
  if(seen.some(g=>g.id===game.id||normalize(g.title)===normalize(game.title)||(english&&english===normalize(g.english))))continue;
  added.push(game);seen.push(game);
 }
 return added;
}
export async function fetchExpansion(base){
 const response=await fetch(base+'expansion-games.json');
 if(!response.ok)throw new Error('추가 소장 목록을 불러오지 못했습니다.');
 const data=await response.json();
 if(!isGameList(data))throw new Error('추가 소장 목록 형식이 올바르지 않습니다.');
 return data;
}

// The version marker belongs to an anonymous owner, not to the browser globally.
export const expansionMarkerKey=ownerId=>'zozo-expansion-2026-12-26:'+ownerId;
export function automaticExpansion(current,initial,extra,alreadyApplied){
 if(alreadyApplied)return [];
 const expansionIds=new Set(extra.map(g=>g.id));
 // An already expanded collection may contain intentionally deleted games.
 if(current.some(g=>expansionIds.has(g.id)))return [];
 const stockIds=new Set(initial.map(g=>g.id));
 // Upgrade old complete/nearly complete collections, but do not fill an intentionally empty
 // or heavily customized collection. Missing old entries are never added.
 const retained=current.filter(g=>stockIds.has(g.id)).length;
 if(retained<Math.ceil(initial.length*.8))return [];
 return missingExpansion(current,extra);
}
export async function applyExpansionOnce({repository,ownerId,current,initial,extra,storage}){
 const key=expansionMarkerKey(ownerId);
 // Without durable client storage do not perform an automatic write.
 let applied;
 try {applied=storage.getItem(key)==='1';storage.setItem(key,applied?'1':'0');}
 catch {return current;}
 if(applied)return current;
 const pending=automaticExpansion(current,initial,extra,false);
 if(pending.length)await repository.append(pending);
 // Only mark a successful append; subsequent loads never re-add deletions.
 storage.setItem(key,'1');
 return pending.length?repository.list():current;
}


// Only the newly verified omitted titles are eligible for this one-time upgrade.
export const recoveredCatalogIds=['puerto-rico','bruxelles-1893','sushi-wasabi','notre-dame','om-nom-nom','speicherstadt','ciub'];
export const recoveredCatalogMarkerKey=ownerId=>'zozo-recovered-2026-12-27:'+ownerId;
export async function applyRecoveredCatalogOnce({repository,ownerId,current,initial,extra,storage}){
 const key=recoveredCatalogMarkerKey(ownerId);
 try{if(storage.getItem(key)==='1')return current;storage.setItem(key,'0');}
 catch{return current;}
 const initialIds=new Set(initial.map(g=>g.id));
 const retained=current.filter(g=>initialIds.has(g.id)).length;
 const recovered=extra.filter(g=>recoveredCatalogIds.includes(g.id));
 const pending=retained>=Math.ceil(initial.length*.8)?missingExpansion(current,recovered):[];
 if(pending.length)await repository.append(pending);
 storage.setItem(key,'1');
 return pending.length?repository.list():current;
}

// New owned edition: only add once to an existing mostly intact collection.
export const lectioMarkerKey=ownerId=>'zozo-lectio-2026-12-28:'+ownerId;
const isLectio=g=>g.id==='lectio-classic'||['렉시오','렉시오클래식'].includes(normalize(g.title))||['lectioclassic','lexioclassic','lectio','lexio'].includes(normalize(g.english));
export async function applyLectioOnce({repository,ownerId,current,initial,extra,storage}){
 const key=lectioMarkerKey(ownerId);
 try{if(storage.getItem(key)==='1')return current;storage.setItem(key,'0');}catch{return current;}
 const ids=new Set(initial.map(g=>g.id));
 const eligible=current.filter(g=>ids.has(g.id)).length>=Math.ceil(initial.length*.8);
 const pending=eligible?missingExpansion(current,extra.filter(g=>g.id==='lectio-classic')):[];
 if(pending.length)await repository.append(pending);
 storage.setItem(key,'1');
 return pending.length?repository.list():current;
}

// The final audit found only these two stock records absent from older guest
// collections. Match common title/edition spellings as well as canonical IDs.
export const verifiedOmissionIds=['terraforming-mars-amazonis','streams-metro'];
export const verifiedOmissionsMarkerKey=ownerId=>'zozo-verified-omissions-2026-12-29:'+ownerId;
const compactTitle=s=>(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function isVerifiedEdition(game,id){
 if(game.id===id)return true;
 const names=[game.title,game.english].map(compactTitle);
 if(id==='streams-metro')return names.some(n=>n.includes('스트림스메트로')||n.includes('스트림즈메트로')||n.includes('streamsmetro'));
 if(id==='terraforming-mars-amazonis')return names.some(n=>/아마조니스|아마조니아|보레알리스|보레아리스|amazonis|vastitas|borealis/.test(n));
 return false;
}
export function missingVerifiedOmissions(current,extra){
 return missingExpansion(current,extra.filter(g=>verifiedOmissionIds.includes(g.id)&&!current.some(x=>isVerifiedEdition(x,g.id))));
}
export async function applyVerifiedOmissionsOnce({repository,ownerId,current,initial,extra,storage}){
 const key=verifiedOmissionsMarkerKey(ownerId);
 try{if(storage.getItem(key)==='1')return current;storage.setItem(key,'0');}catch{return current;}
 const initialIds=new Set(initial.map(g=>g.id));
 // Do not auto-populate an intentionally empty or substantially customized collection.
 if(current.filter(g=>initialIds.has(g.id)).length<Math.ceil(initial.length*.8)){storage.setItem(key,'1');return current;}
 const latest=await repository.list();
 const pending=missingVerifiedOmissions(latest,extra);
 if(pending.length)await repository.append(pending);
 const confirmed=pending.length?await repository.list():latest;
 if(!missingVerifiedOmissions(confirmed,extra).length)storage.setItem(key,'1');
 return confirmed;
}
