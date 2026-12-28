// User-approved 2026-12-26 catalog corrections. Existing custom data is never
// overwritten or deleted: compare the complete legacy stock record first.
const oldMetro={id:'metro',title:'메트로',english:'Metro',category:'가족 전략',difficulty:'쉬움',size:'large',shape:'square',color:'#386b63',description:'파리 지하철의 철도 노선을 연결하는 타일 게임.',image:''};
export const newMetro={...oldMetro,id:'trans-europa',title:'트렌스 유로파',english:'Trans Europa',description:'라벤스부르거 2018년판. 유럽과 미국 양면 지도를 이용해 목표 도시 다섯 곳을 철도로 연결하는 공동망 건설 경쟁 게임.'};
const oldHorno={id:'candidate-118',title:'호르녹센',english:'Hornochsen!',size:'small',shape:'rectangle',color:'#ad8a40',category:'협동·카드',difficulty:'보통',image:'',description:'소장 목록 추가 항목입니다. 분류와 난이도는 임시 분류이며, 상세 규칙 및 실물 사진은 확인 후 보완합니다.'};
export const retiredCoyoteStock={"id":"candidate-138","title":"코요테","english":"Coyote","size":"small","shape":"rectangle","color":"#b85d50","category":"협동·카드","difficulty":"보통","image":"","description":"소장 목록 추가 항목입니다. 분류와 난이도는 임시 분류이며, 상세 규칙 및 실물 사진은 확인 후 보완합니다."};
export const retiredPenguinStock={"id":"candidate-59","title":"펭귄","english":"Penguin","size":"large","shape":"rectangle","color":"#496e70","category":"가족 전략","difficulty":"보통","image":"","description":"소장 목록 추가 항목입니다. 분류와 난이도는 임시 분류이며, 상세 규칙 및 실물 사진은 확인 후 보완합니다."};
const canonical=g=>JSON.stringify(Object.fromEntries(Object.entries(g).sort(([a],[b])=>a.localeCompare(b))));
const same=(a,b)=>Boolean(a&&canonical(a)===canonical(b));
export function planCatalogRevisions(games){
 const metro=games.find(g=>g.id===oldMetro.id),horn=games.find(g=>g.id===oldHorno.id);
 const update=same(metro,oldMetro)?{before:metro,after:newMetro}:null;
 const remove=games.some(g=>g.id==='six-nimmt'&&g.title==='젝스님트')&&same(horn,oldHorno)?horn:null;
 const coyote=games.find(g=>same(g,retiredCoyoteStock))||null;
 const penguin=games.find(g=>same(g,retiredPenguinStock))||null;
 const existing=games.some(g=>g.id===newMetro.id||g.english==='Trans Europa');
 return {update,remove,coyote,penguin,games:games.filter(g=>g!==remove&&g!==coyote&&g!==penguin&&!(existing&&g===update?.before)).map(g=>g===update?.before?update.after:g)};
}
export async function applyCatalogRevisions(repository,games){
 const plan=planCatalogRevisions(games);
 if(!plan.update&&!plan.remove&&!plan.coyote&&!plan.penguin)return games;
 if(plan.update){
  // The replacement gets its own identity; only remove the old stock row after verifying insertion.
  if(!games.some(g=>g.id===newMetro.id||g.english==='Trans Europa'))await repository.append([newMetro]);
  const confirmed=await repository.list();
  if(confirmed.some(g=>g.id===newMetro.id||g.english==='Trans Europa'))await repository.removeStock(plan.update.before);
 }
 if(plan.remove)await repository.removeStock(plan.remove);
 if(plan.coyote)await repository.removeStock(plan.coyote);
 if(plan.penguin)await repository.removeStock(plan.penguin);
 return repository.list();
}
