import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {filterGames,validateGame,isGameList,upsertGame,removeGame} from '../src/lib/games.js';
const games=JSON.parse(fs.readFileSync(new URL('../public/games.json',import.meta.url)));
test('초기 게임 132종 및 유효한 데이터',()=>{assert.equal(games.length,132);assert.ok(isGameList(games))});
test('한글, 영문, 공백 무시 검색',()=>{assert.equal(filterGames(games,{query:'포트레이얼'})[0].id,'portrayal');assert.equal(filterGames(games,{query:"that'slife"})[0].id,'thats-life');assert.equal(filterGames(games,{query:'오딘을 위하여'})[0].id,'odin')});
test('종류와 난이도 복합 필터',()=>{const result=filterGames(games,{category:'가족 전략',difficulty:'쉬움'});assert.ok(result.length>=2);assert.ok(result.every(g=>g.category==="가족 전략"&&g.difficulty==="쉬움"));assert.equal(filterGames(games,{query:'no-such-game'}).length,0)});
test('필수 항목, 중복 제목, 색상 검증',()=>{assert.ok(validateGame({...games[0],title:' '}).title);assert.ok(validateGame(games[0],games).title);assert.deepEqual(validateGame(games[0],games,games[0].id),{});assert.ok(validateGame({...games[0],color:'bad'}).color)});
test('신규 등록, 수정, 삭제',()=>{const item={...games[0],title:'새 게임',english:'New Game'};const added=upsertGame(games,item);assert.equal(added.length,133);const id=added.at(-1).id;const edited=upsertGame(added,{...item,title:'수정된 게임'},id);assert.equal(edited.at(-1).title,'수정된 게임');assert.equal(edited.at(-1).id,id);assert.equal(removeGame(edited,id).length,132);assert.equal(games.length,132)});
test('잘못된 저장 데이터 및 중복 ID 거부',()=>{assert.equal(isGameList(null),false);assert.equal(isGameList([games[0],games[0]]),false);assert.equal(isGameList([{id:'bad'}]),false);assert.equal(isGameList([]),true)});

import {getGameDetails,getPendingDetails} from '../src/data/gameDetails.js';
test('기본 66종의 읽기 전용 기본 정보와 규칙',()=>{
 for(const g of games.slice(0,66)){const info=getGameDetails(g.id);assert.ok(info);assert.ok(info.players&&info.age&&info.duration);assert.equal(info.rules.length,3);assert.ok(info.sources.every(s=>s.url.startsWith('https://')))}
 assert.equal(getGameDetails('new-game'),null);
});
test('소장 정보 수정은 읽기 전용 카탈로그를 바꾸지 않는다',()=>{
 const updated=upsertGame(games,{...games[0],title:'아줄 나의 소장판'},'azul');
 assert.equal(updated[0].title,'아줄 나의 소장판');assert.equal(getGameDetails('azul').players,'2~4명');
});

import {mergeNewSamples} from "../src/lib/games.js";
test("새 카탈로그는 기존 수정 및 삭제를 보존하고 추가 112종만 합친다",()=>{const saved=games.slice(1,20).map(g=>({...g,title:g.title+" 소장판"})); const merged=mergeNewSamples(saved,games);assert.equal(merged.length,131);assert.equal(merged[0].title,saved[0].title);assert.ok(!merged.some(g=>g.id===games[0].id));assert.equal(mergeNewSamples(merged,games).length,131);});

import {makePanels,paintedLayouts} from '../src/data/paintedLayouts.js';
import {getBoxShape} from '../src/data/boxProfiles.js';
test('132종은 중복 없이 고정한 6폭에 배치되며 삭제가 다른 위치를 바꾸지 않는다',()=>{
 const panels=makePanels(games);
 assert.equal(panels.length,7);
 assert.deepEqual(panels.map(p=>p.games.length),[22,22,22,22,22,22,22]);
 assert.equal(new Set(panels.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,132);
 const deleted=makePanels(games.filter(g=>g.id!=='dobble'));
 const i=panels[0].slots.findIndex(s=>s[0]==='dobble');
 assert.equal(deleted[0].games[i],null);
 assert.equal(deleted[0].games[i+1].id,panels[0].games[i+1].id);
 assert.equal(getBoxShape(games.find(g=>g.id==='dobble')),'round-tin');
 assert.equal(getBoxShape(games.find(g=>g.id==='hanabi')),'square-tin');
 assert.equal(getBoxShape(games.find(g=>g.id==='tweegles')),'square-tin');
 assert.equal(paintedLayouts.flatMap(p=>p.slots).length,132);
});
test('추가 게임은 실제 입력한 모양으로 확장 진열장에 배치된다',()=>{
 const extra={...games[0],id:'extra',shape:'round-tin',size:'small'};
 const panels=makePanels([...games,extra]);
 assert.equal(panels.length,7);
 assert.equal(getBoxShape(panels[6].games.find(Boolean)),'round-tin');
 assert.equal(panels[6].artwork,"minhwa-chaekgado-7-v22.png");
});

test("기존 상자 형태를 수정하면 원본 그림 대신 확장 진열장에 놓인다",()=>{const changed=games.map(g=>g.id==="dobble"?{...g,shape:"square"}:g);const p=makePanels(changed);assert.equal(p[6].games.find(Boolean).id,"dobble");assert.ok(p[0].games.includes(null));});

test('v1.5에서 6폭으로 변경하면 기존 삭제를 복원하지 않고 추가한다',()=>{const saved=games.slice(1,40);const result=mergeNewSamples(saved,games,'2');assert.equal(result.length,131);assert.ok(!result.some(g=>g.id===games[0].id));assert.deepEqual(result.slice(39,43).map(g=>g.id),['terraforming-mars','streams','haenyeo','trans-europa']);});

test('v1.6~1.7의 기존 수정·삭제를 유지하며 이후 88종 추가',()=>{const saved=games.slice(1,44);const result=mergeNewSamples(saved,games,'3');assert.equal(result.length,131);assert.deepEqual(result.slice(43).map(g=>g.id),games.slice(44).map(g=>g.id));assert.ok(!result.some(g=>g.id===games[0].id));});

test('v1.8 저장 데이터에서 66종만 추가하고 기존 편집·삭제를 유지',()=>{const saved=games.slice(1,66).map(g=>({...g,title:g.title+' 보유판'}));const merged=mergeNewSamples(saved,games,'4');assert.equal(merged.length,131);assert.equal(merged[0].title,saved[0].title);assert.equal(mergeNewSamples(merged,games,'5').length,131);assert.ok(!merged.some(g=>g.id===games[0].id));assert.ok(merged.some(g=>g.id==='gofish-hanja-1'));assert.ok(merged.some(g=>g.id==='gofish-hanja-2'));});
test('딕싯과 기념일 확장은 인접 배치되고 첫 폭 매직 폴드와 중복되지 않는다',()=>{const p=makePanels(games);assert.ok(p[0].games.some(g=>g.id==='magic-fold'));const i=p[4].games.findIndex(g=>g.id==='dixit');assert.equal(p[4].games[i+1].id,'dixit-anniversary');assert.equal(p.flatMap(x=>x.games).filter(g=>g?.id==='dixit').length,1);});
test('추가 기본 목록 상세는 3개 요약 규칙과 출처를 가지며 미확인 판본은 구분한다',()=>{for(const g of games.slice(66)){const info=getGameDetails(g.id);if(!info)continue;assert.equal(info.rules.length,3);assert.ok(info.sources.every(s=>s.url.startsWith('https://')));}assert.equal(getGameDetails('up-and-down').rules.length,3);assert.equal(getPendingDetails('up-and-down'),null);assert.equal(getPendingDetails('akkilantis').pending,true);});

import {makeBackup,parseBackup,mergeBackup,summarizeBackup} from '../src/lib/backup.js';
test('백업 JSON 왕복 시 등록 데이터와 사진을 보존한다',()=>{
 const input=[{...games[0],image:'data:image/png;base64,AAAA',title:'개인 소장판'}];
 const output=parseBackup(JSON.stringify(makeBackup(input)));
 assert.deepEqual(output.games,input);
});
test('손상 파일, 다른 형식, 중복 ID, 잘못된 필드 백업을 거부한다',()=>{
 assert.throws(()=>parseBackup('잘못된 JSON'));
 assert.throws(()=>parseBackup(JSON.stringify(games)));
 assert.throws(()=>parseBackup(JSON.stringify({...makeBackup(games),games:[games[0],games[0]]})));
 assert.throws(()=>parseBackup(JSON.stringify({...makeBackup(games),games:[{...games[0],title:123}]})));
});
test('백업 병합은 기존 수정 내용을 덮어쓰지 않고 신규 항목만 추가한다',()=>{
 const old=[{...games[0],title:'내가 수정한 제목'}];
 const incoming=[games[0],games[1]];
 const result=mergeBackup(old,incoming);
 assert.equal(result.length,2);assert.equal(result[0].title,old[0].title);
 assert.equal(summarizeBackup(old,incoming).changedCount,1);
 assert.equal(summarizeBackup(old,incoming).newCount,1);
});

test('잘못된 필드 자료형과 ID는 예외 없이 거부한다',()=>{
 for(const field of ['title','english','description','image','color']){
  assert.equal(isGameList([{...games[0],[field]:123}]),false);
 }
 assert.equal(isGameList([{...games[0],id:'bad/id'}]),false);
 assert.ok(validateGame({...games[0],title:42},games).title);
});

test('제7폭 22개 빈 상자, 등록 위치 유지, 삭제 시 빈 상자 복원, 154종 이후 확장',()=>{
 const empty=makePanels(games)[6];assert.equal(empty.games.length,22);assert.ok(empty.games.every(g=>g===null));
 const a=upsertGame(games,{...games[0],title:'신규 A',english:'New A',size:'small',shape:'round-tin'});
 const b=upsertGame(a,{...games[0],title:'신규 B',english:'New B',size:'small'});
 const first=a.at(-1),second=b.at(-1);assert.notEqual(first.gallerySlot,second.gallerySlot);
 const edited=upsertGame(b,{...second,title:'신규 B 수정'},second.id);
 assert.equal(edited.at(-1).gallerySlot,second.gallerySlot);
 const panel=makePanels(removeGame(edited,first.id))[6];
 assert.equal(panel.games[panel.slots.findIndex(s=>s.id===first.gallerySlot)],null);
 assert.equal(panel.games[panel.slots.findIndex(s=>s.id===second.gallerySlot)].id,second.id);
 const big=[...games,...Array.from({length:23},(_,i)=>({...games[0],id:'overflow-'+i,size:'small'}))];
 const expanded=makePanels(big);assert.equal(expanded.length,8);assert.equal(expanded[6].games.filter(Boolean).length,22);assert.equal(expanded[7].games.length,22);assert.equal(expanded[7].games.filter(Boolean).length,1);
});

import {planCatalogCleanup} from '../src/lib/catalogCleanup.js';
test('승인된 기본 목록 정리만 적용하고 고피쉬 두 판본을 보존한다',()=>{
 const p=planCatalogCleanup(games,games);
 assert.equal(p.games.length,130);
 assert.deepEqual(p.remove.map(g=>g.id),['gofish-hanja-2','neofix']);
 assert.equal(p.update.after.title,'고피쉬');
 assert.match(p.update.after.description,/노란색.*분홍색/);
 assert.equal(planCatalogCleanup(p.games,games).remove.length,0);
 const edited=games.map(g=>g.id==='gofish-hanja-2'?{...g,description:'내 기록'}:g.id==='neofix'?{...g,title:'내 교구'}:g);
 const preserved=planCatalogCleanup(edited,games);
 assert.deepEqual(preserved.games,edited);
 const deleted=games.filter(g=>g.id!=='gofish-hanja-1');
 assert.ok(planCatalogCleanup(deleted,games).games.some(g=>g.id==='gofish-hanja-2'));
});

import {boxImages} from '../src/data/boxImages.js';
test('사용자 제공 제품 사진 7종이 해당 게임에 연결되어 있으며 실제 WebP 파일이다',()=>{
 const ids=['portrayal','layers','great-western','clue','survive','noah','akkilantis'];
 for(const id of ids){assert.ok(games.some(g=>g.id===id));const ref=boxImages[id];assert.equal(ref.localImage,'images/products/'+id+'.webp');const bin=fs.readFileSync(new URL('../public/'+ref.localImage,import.meta.url));assert.equal(bin.toString('ascii',0,4),'RIFF');assert.equal(bin.toString('ascii',8,12),'WEBP');}
});

test('제8~10폭은 앞선 22개 슬롯을 채운 뒤 열리고 기존 위치를 보존한다',()=>{
 const extra=Array.from({length:89},(_,i)=>({...games[0],id:'expansion-test-'+i,size:'small'}));
 for(const [n,count] of [[0,7],[22,7],[23,8],[44,8],[45,9],[66,9],[67,10],[88,10],[89,11]]){
  const panels=makePanels([...games,...extra.slice(0,n)]);
  assert.equal(panels.length,count);
  const ids=panels.flatMap(p=>p.games.filter(Boolean).map(g=>g.id));
  assert.equal(ids.length,games.length+n);assert.equal(new Set(ids).size,ids.length);
 }
 const panels=makePanels([...games,...extra.slice(0,23)]);
 const index=panels[7].games.findIndex(Boolean);
 const placed={...panels[7].games[index],gallerySlot:panels[7].slots[index].id};
 const after=makePanels([...games,...extra.slice(1,22),placed]);
 assert.equal(after[7].games[index].id,placed.id);
});


test('한글 제목만으로 등록하고 검색할 수 있으며 중복 등록은 거부한다',()=>{
 const item={...games[0],title:'다다다',english:''};
 assert.deepEqual(validateGame(item,games),{});
 const next=upsertGame(games,item);const saved=next.at(-1);
 assert.equal(saved.english,'');assert.ok(isGameList(next));
 assert.equal(filterGames(next,{query:'다다다'})[0].id,saved.id);
 assert.ok(validateGame({...item,english:'DaDaDa'},next).title);
 assert.ok(validateGame({...item,title:''},games).title);
});

import {futurePlacements,futureLayouts} from '../src/data/futureLayout.js';
import {boxTemplates,getBoxTemplate,getBoxColorOptions} from '../src/data/boxArt.js';
test('민화 상자 6종은 실제 비율 유지, 각 선반 안에 배치, 서로 겹치지 않음',()=>{
 const shapes=['rectangle','square','rectangle','rectangle','round-tin','square-tin'];
 const sizes=['large','large','medium','small','small','small'];
 const extra=Array.from({length:88},(_,i)=>({...games[0],id:'sprite-'+i,shape:shapes[i%6],size:sizes[i%6]}));
 assert.deepEqual(extra.slice(0,6).map(getBoxTemplate).map(t=>t.id),boxTemplates.map(t=>t.id));
 for(const panel of makePanels([...games,...extra]).slice(6,10)){
  const placements=futurePlacements(panel);assert.ok(placements.length>=18&&placements.length<=22);
  for(const a of placements){
   const [,,w,h]=getBoxTemplate(a.game).rect;
   assert.ok(Math.abs(a.w/a.h-w/h)<0.001);
   assert.ok(a.y>=a.slot.y-0.001&&a.y+a.h<=a.slot.y+a.slot.h+0.001);
   const rowSlots=panel.slots.filter(s=>s.id.split('-')[1]===a.slot.id.split('-')[1]);
   assert.ok(a.x>=rowSlots[0].x&&a.x+a.w<=rowSlots.at(-1).x+rowSlots.at(-1).w+0.001);
   for(const b of placements.filter(b=>b!==a))assert.ok(a.x+a.w<=b.x+0.001||b.x+b.w<=a.x+0.001||a.y+a.h<=b.y+0.001||b.y+b.h<=a.y+0.001);
  }
 }
 for(const layout of futureLayouts.slice(1)){
  const bin=fs.readFileSync(new URL('../public/images/'+layout.artwork,import.meta.url));assert.equal(bin.toString('ascii',8,12),'WEBP');
 }
 assert.ok(validateGame({...games[0],boxTemplate:'invalid'}).boxTemplate);
 assert.deepEqual(validateGame({...games[0],boxTemplate:'auto'}),{});
});

test('유동 배치: 대형 18종, 중형 20종, 소형 22종 이후 다음 폭을 열고 혼합 배치도 보존',()=>{
 for(const [size,capacity] of [['large',18],['medium',20],['small',22]]){
  const extra=Array.from({length:capacity+1},(_,i)=>({...games[0],id:size+'-'+i,size}));
  assert.equal(makePanels([...games,...extra.slice(0,capacity)]).length,7);
  const p=makePanels([...games,...extra]);
  assert.equal(p[6].games.filter(Boolean).length,capacity);
  assert.equal(p[7].games.filter(Boolean).length,1);
 }
 const mixed=Array.from({length:23},(_,i)=>({...games[0],id:'mixed-'+i,size:['large','medium','small'][i%3]}));
 const p=makePanels([...games,...mixed]);
 assert.ok(p[6].games.filter(Boolean).length>=18&&p[6].games.filter(Boolean).length<=22);
 assert.equal(p.slice(6).flatMap(x=>x.games.filter(Boolean)).length,23);
 // Existing saved positions remain, even if the old 22-slot rule exceeded the new budget.
 const old=futureLayouts[0].slots.map((s,i)=>({...games[0],id:'old-'+i,size:'large',gallerySlot:s.id}));
 const retained=makePanels([...games,...old,{...games[0],id:'next',size:'small'}]);
 assert.deepEqual(retained[6].games.map(g=>g?.gallerySlot),old.map(g=>g.gallerySlot));
 assert.equal(retained[7].games.filter(Boolean).length,1);
});

test('민화 6종 각각 원래 색·먹빛·추가 색을 지원하고 백업과 기존 기록을 보존한다',()=>{
 for(const base of boxTemplates){
  const game={...games[0],shape:base.shape,size:base.size,boxTemplate:base.id};
  assert.equal(getBoxTemplate(game),base);
  assert.equal(getBoxColorOptions(game).length,3);
  for(const choice of ['ink','accent']){
   const selected={...game,boxColor:choice};
   const art=getBoxTemplate(selected);
   assert.equal(art.id,base.id);
   assert.equal(art.sprite,'minhwa-box-'+choice+'.webp');
   assert.ok(Math.abs(art.rect[2]/art.rect[3]-base.rect[2]/base.rect[3])<0.08);
   assert.deepEqual(validateGame(selected),{});
   assert.deepEqual(parseBackup(JSON.stringify(makeBackup([selected]))).games,[selected]);
   const bin=fs.readFileSync(new URL('../public/images/'+art.sprite,import.meta.url));
   assert.equal(bin.toString('ascii',8,12),'WEBP');
  }
 }
 assert.ok(validateGame({...games[0],boxColor:'invalid'}).boxColor);
});

test('제6폭 정리한 두 자리에는 등록된 대체 게임만 연결되고 기존 위치는 보존된다',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const replacements=[
  {...games[0],id:'candidate-39',title:'픽셔너리 패밀리',english:'Pictionary Family',size:'large',shape:'rectangle'},
  {...games[0],id:'candidate-135',title:'방방곡곡 세계유랑',english:'',size:'small',shape:'rectangle'}
 ];
 const before=makePanels(clean)[5];
 const after=makePanels([...clean,...replacements]);
 for(const [retired,index] of [['neofix',0],['gofish-hanja-2',1]]){
  const position=before.slots.findIndex(s=>s[0]===retired);
  assert.equal(before.games[position],null);
  assert.equal(after[5].games[position].id,replacements[index].id);
 }
 assert.equal(after.flatMap(p=>p.games.filter(Boolean)).length,132);
 assert.equal(new Set(after.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,132);
 assert.equal(after[5].games.find(g=>g?.id==='gofish-hanja-1').title,'고피쉬');
 assert.ok(!after.flatMap(p=>p.games).some(g=>g?.id==='neofix'||g?.id==='gofish-hanja-2'));
 assert.equal(makePanels([...games,...replacements])[5].games.find(g=>g?.id==='neofix').id,'neofix');
});

import {makeExpandedPanels} from '../src/data/expandedGallery.js';
import {missingExpansion,recoveredCatalogIds,applyRecoveredCatalogOnce,recoveredCatalogMarkerKey} from '../src/lib/expansion.js';
const latestExtraStock=JSON.parse(fs.readFileSync(new URL('../public/expansion-games.json',import.meta.url)));
const currentExtraStock=latestExtraStock.filter(g=>g.id!=='lectio-classic');
// Historical regression cases use the exact catalog version they were written against.
const allExtraStock=currentExtraStock.filter(g=>!recoveredCatalogIds.includes(g.id));
const extraStock=allExtraStock.filter(g=>!['terraforming-mars-amazonis','streams-metro','ticket-ride-10th'].includes(g.id));
test('승인 추가 목록에서 고피쉬·호르녹센 통합 및 네오픽스 제외 이후 217종 배치',()=>{
 const clean=planCatalogCleanup(games,games).games;
 assert.equal(extraStock.length,88);assert.ok(isGameList(extraStock));
 const all=[...clean,...missingExpansion(clean,extraStock)];
 assert.equal(all.length,217);
 const panels=makeExpandedPanels(all);
 assert.deepEqual(panels.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,27]);
 assert.equal(new Set(panels.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,217);
 assert.equal(panels[8].games.find(g=>g.title==='200가지 게임 모음').id,'candidate-81');
 assert.equal(missingExpansion(all,extraStock).length,0);
 const changed=[{...extraStock[0],title:'내가 수정한 제목'},...all.filter(g=>g.id!==extraStock[0].id)];
 assert.equal(missingExpansion(changed,extraStock).length,0);
});
test('추가 소장 목록에서 한글 제목만 있는 게임끼리 중복 처리하지 않음',()=>{
 const a={...extraStock[0],id:'a',english:'',title:'사과'},b={...a,id:'b',title:'배'};
 assert.deepEqual(missingExpansion([a],[b]),[b]);
 assert.deepEqual(missingExpansion([{...a,title:' 배 '}],[b]),[]);
});
test('제10~13폭 예비 원본과 확장 시 등록 게임 보존',()=>{
 const all=[...planCatalogCleanup(games,games).games,...extraStock];
 const more=Array.from({length:150},(_,i)=>({...extraStock[0],id:'new-'+i,title:'신규 '+i,size:'large',shape:'square'}));
 const p=makeExpandedPanels([...all,...more]);
 assert.ok(p.length>=13);
 assert.equal(new Set(p.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,368);
 for(const panel of p.slice(9,13)){
  assert.ok(panel.artwork.endsWith('-reserve.webp'));
  for(const a of panel.placements){
   assert.ok(a.x>=0&&a.y>=0&&a.x+a.w<=1536&&a.y+a.h<=1024);
   for(const b of panel.placements.filter(b=>b!==a))assert.ok(a.x+a.w<=b.x+.001||b.x+b.w<=a.x+.001||a.y+a.h<=b.y+.001||b.y+b.h<=a.y+.001);
  }
 }
});

import {automaticExpansion,applyExpansionOnce,expansionMarkerKey} from '../src/lib/expansion.js';
test('기존 방문자의 원래 130종은 중복 제외 추가 목록을 자동 병합하되 기존 수정·삭제와 수동 추가 항목 보존',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const arosa=extraStock.find(g=>g.title==='아로사의 살인사건');
 const old=[...clean.slice(1).map((g,i)=>i===0?{...g,description:'개인 기록'}:g),{...arosa,id:'my-arosa'}];
 const pending=automaticExpansion(old,clean,extraStock,false);
 assert.equal(pending.length,86);
 assert.ok(!pending.some(g=>g.title===arosa.title));
 assert.ok(!pending.some(g=>g.id===clean[0].id));
 assert.equal(automaticExpansion([],clean,extraStock,false).length,0);
 assert.equal(automaticExpansion([...old,extraStock[0]],clean,extraStock,false).length,0);
 assert.equal(automaticExpansion(old,clean,extraStock,true).length,0);
});
test('자동 확장 저장은 소장자별 1회, 실패 시 재시도, 이후 삭제 후 재접속해도 재등록하지 않는다',async()=>{
 const clean=planCatalogCleanup(games,games).games;
 let db=[...clean],calls=0,fail=true;
 const map=new Map(),storage={getItem:key=>map.get(key),setItem:(key,v)=>map.set(key,v)};
 const repository={append:async rows=>{calls++;if(fail)throw Error('network');db.push(...rows)},list:async()=>[...db]};
 const options={repository,ownerId:'guest-a',initial:clean,extra:extraStock,storage};
 await assert.rejects(()=>applyExpansionOnce({...options,current:db}));
 assert.notEqual(map.get(expansionMarkerKey('guest-a')),'1');
 fail=false;
 assert.equal((await applyExpansionOnce({...options,current:db} )).length,217);
 assert.equal(map.get(expansionMarkerKey('guest-a')),'1');
 db=db.filter(g=>!extraStock.some(a=>a.id===g.id));
 assert.equal((await applyExpansionOnce({...options,current:db})).length,130);
 assert.equal(calls,2);
 assert.equal(map.get(expansionMarkerKey('guest-b')),undefined);
});

import {expansionBoxImages} from '../src/data/expansionBoxImages.js';
test('확장 제품 사진은 실제 추가 목록의 ID와 HTTPS 출처를 사용한다',()=>{
 const expansion=JSON.parse(fs.readFileSync(new URL('../public/expansion-games.json',import.meta.url)));
 const ids=new Set(expansion.map(g=>g.id));
 for(const [id,photo] of Object.entries(expansionBoxImages)){assert.ok(ids.has(id)||id==='candidate-138'||id==='candidate-59');assert.ok(photo.image.startsWith('https://'));assert.ok(photo.url.startsWith('https://'));assert.ok(photo.source);}
 assert.equal(Object.keys(expansionBoxImages).length,81);
});

import {correctedStockTitle} from '../src/lib/catalogTitles.js';
import {getOwnedExpansions,getOwnedBase} from '../src/data/gameSeries.js';
test('기존 원격 제목만 정정하고 개인 수정/사진은 보존',()=>{
 for(const [id,old,title] of [['candidate-51','헌터 앤 개더러','사냥꾼과 채집가'],['candidate-60','인 더 이어 오브 더 드래곤','진년']]){
  const item={...extraStock.find(g=>g.id===id),title:old,image:'my-photo',description:'내 기록'};
  assert.deepEqual(correctedStockTitle(item),{...item,title});
  const custom={...item,title:'나의 판본'};
  assert.equal(correctedStockTitle(custom),custom);
 }
});
test('격동 상자는 투어 코리아 위에 지지되고 218종의 배치를 유지',()=>{
 const all=[...planCatalogCleanup(games,games).games,...extraStock];
 const panels=makeExpandedPanels(all);
 const placements=panels[6].placements;
 const top=placements.find(p=>p.game.id==='candidate-2'),bottom=placements.find(p=>p.game.id==='candidate-33');
 assert.ok(Math.abs(top.y+top.h-bottom.y)<=1.01);
 assert.ok(top.x>=bottom.x&&top.x+top.w<=bottom.x+bottom.w);
 assert.equal(panels.flatMap(p=>p.games.filter(Boolean)).length,218);
});
test('본판과 보유 확장판 링크는 삭제된 소장 정보를 되살리지 않음',()=>{
 const all=[...games,...extraStock];
 assert.deepEqual(getOwnedExpansions('haenyeo',all).map(g=>g.id),['candidate-42']);
 assert.deepEqual(getOwnedExpansions('terraforming-mars',all).map(g=>g.id),['candidate-88','candidate-3','candidate-2']);
 assert.equal(getOwnedBase('candidate-2',all).id,'terraforming-mars');
 assert.equal(getOwnedBase('candidate-2',all.filter(g=>g.id!=='terraforming-mars')),null);
 assert.equal(getOwnedExpansions('terraforming-mars',all.filter(g=>g.id!=='candidate-2')).length,2);
});

test('추가 명칭 정정과 사용자 블랙 스완 실물 사진',()=>{
 assert.equal(correctedStockTitle({id:'candidate-48',title:'저츠',english:'Zertz'}).title,'제르츠');
 assert.equal(correctedStockTitle({id:'forbidden-city',title:'자금성',english:'Forbidden City'}).english,'Gùgōng');
 assert.equal(correctedStockTitle({id:'candidate-41',title:'플라잉 팬케이크',english:''}).english,'Yummy Yummy Pancake');
 assert.ok(fs.existsSync(new URL('../public/images/products/black-swan.webp',import.meta.url)));
});

test('신규 지도 확장 및 기존 217종, 사진과 중복 방지 보존',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const original=[...clean,...missingExpansion(clean,extraStock)];
 const added=missingExpansion(original,allExtraStock);
 assert.equal(added.length,3);
 assert.deepEqual(added.map(g=>g.id),['terraforming-mars-amazonis','streams-metro','ticket-ride-10th']);
 assert.ok(isGameList(allExtraStock));
 const all=[...original,...added];
 const panels=makeExpandedPanels(all);
 assert.equal(all.length,220);
 assert.equal(new Set(panels.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,220);
 assert.equal(getOwnedExpansions('terraforming-mars',all).length,4);
 assert.equal(getOwnedBase(added[0].id,all).id,'terraforming-mars');
 assert.equal(all.filter(g=>g.id==='trans-europa'||g.id==='streams').length,2);
 assert.equal(missingExpansion(all,allExtraStock).length,0);
 for(const name of ['200-games','chameleon'])assert.ok(fs.existsSync(new URL('../public/images/products/'+name+'.webp',import.meta.url)));
});

test('티켓 투 라이드 10주년 독립판은 기본판과 유럽판을 보존하며 제10폭에 대형 상자로 배치',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const all=[...clean,...missingExpansion(clean,allExtraStock)];
 const anniversary=all.find(g=>g.id==='ticket-ride-10th');
 assert.equal(anniversary.size,'large');assert.equal(anniversary.shape,'square');
 assert.ok(all.some(g=>g.id==='ticket-ride'));assert.ok(all.some(g=>g.id==='ticket-europe'));
 const panels=makeExpandedPanels(all);assert.equal(panels[9].games.some(g=>g.id===anniversary.id),true);
 assert.deepEqual(panels.slice(0,9).map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,27]);
});

import {planCatalogRevisions,applyCatalogRevisions,retiredCoyoteStock,retiredPenguinStock} from '../src/lib/catalogRevisions.js';
import {paletteConflicts,placementColor} from '../src/data/expandedPalette.js';
test('메트로를 트렌스 유로파 독립 ID로 교체하고 개인 사진이나 메모는 보존',async()=>{
 const old={...games.find(g=>g.id==='trans-europa'),id:'metro',title:'메트로',english:'Metro',description:'파리 지하철의 철도 노선을 연결하는 타일 게임.'},six=games.find(g=>g.id==='six-nimmt'),horn=allExtraStock.find(g=>g.id==='candidate-118');
 const original=[old,six,horn];
 const plan=planCatalogRevisions(original);
 assert.deepEqual(plan.games.map(g=>g.id),['trans-europa','six-nimmt']);
 assert.equal(plan.games[0].title,'트렌스 유로파');
 assert.equal(planCatalogRevisions([{...old,description:'개인 메모'},six,{...horn,image:'사진'}]).games.length,3);
 let db=[...original];const repo={append:async a=>db.push(...a),list:async()=>[...db],removeStock:async g=>{db=db.filter(x=>x!==g)}};
 const result=await applyCatalogRevisions(repo,db);assert.deepEqual(new Set(result.map(g=>g.id)),new Set(['six-nimmt','trans-europa']));
});
test('220종: 제10폭 티켓 10주년판, 인접 동일 색상 없음, 원본 6폭 자리 보존',()=>{
 const initial=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,allExtraStock)]).games;
 const panels=makeExpandedPanels(all);
 assert.equal(all.length,220);
 assert.deepEqual(panels.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,27,3]);
 assert.equal(panels[1].games.find(g=>g?.id==='trans-europa').title,'트렌스 유로파');
 assert.ok(!all.some(g=>g.id==='metro'||g.id==='candidate-118'));
 for(const p of panels.slice(6,9))assert.deepEqual(paletteConflicts(p.placements),[]);
 const anniversary=panels[9].placements.find(p=>p.game.id==='ticket-ride-10th');
 assert.ok(anniversary.w>=260&&anniversary.h>=250);
 assert.ok(panels[9].placements.filter(p=>p!==anniversary).every(p=>p.x>=anniversary.x+anniversary.w||p.y>=anniversary.y+anniversary.h||p.x+p.w<=anniversary.x||p.y+p.h<=anniversary.y));
 const manual=all.map(g=>g.id==='ticket-ride-10th'?{...g,id:'manual-anniversary',title:'티켓 투 라이드 10주년',size:'medium',shape:'rectangle'}:g);
 assert.equal(makeExpandedPanels(manual)[9].placements.find(p=>p.game.id==='manual-anniversary').visualGame.shape,'square');
});

test('전체 기본 소장 자료 227종 중 223종에 규칙 요약이 있으며 나머지 4종은 미확인',()=>{const clean=planCatalogCleanup(games,games).games;const all=planCatalogRevisions([...clean,...missingExpansion(clean,currentExtraStock)]).games;assert.equal(all.length,227);const pending=all.filter(g=>!getGameDetails(g.id,g));assert.equal(pending.length,4);assert.deepEqual(pending.map(g=>g.id).sort(),['akkilantis','candidate-42','candidate-90','candidate-134'].sort());for(const g of all.filter(g=>getGameDetails(g.id,g))){const data=getGameDetails(g.id,g);assert.ok(data.players&&data.age&&data.duration);assert.equal(data.rules.length,3);assert.ok(data.sources.every(s=>s.url.startsWith('https://')));}});

test('투어 코리아 소장판의 정확한 인원·시간·채점 조건',()=>{const d=getGameDetails('candidate-33');assert.equal(d.players,'2~5명');assert.equal(d.duration,'30분');assert.equal(d.age,'6세 이상');assert.equal(getPendingDetails('candidate-33'),null);assert.match(d.rules[2],/40·30·20·10·0점/);});

test('누락 7종은 제10폭에만 추가되며 앞선 9폭의 원본과 배치를 유지한다',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const old=planCatalogRevisions([...clean,...missingExpansion(clean,allExtraStock)]).games;
 const next=[...old,...missingExpansion(old,currentExtraStock)];
 assert.equal(next.length,227);assert.ok(isGameList(next));
 const before=makeExpandedPanels(old),after=makeExpandedPanels(next);
 assert.deepEqual(after.slice(0,9),before.slice(0,9));
 assert.deepEqual(after[9].games.slice(3).map(g=>g.id),recoveredCatalogIds);
 for(const p of after[9].placements)for(const q of after[9].placements.filter(q=>q!==p))assert.ok(p.x+p.w<=q.x+.001||q.x+q.w<=p.x+.001||p.y+p.h<=q.y+.001||q.y+q.h<=p.y+.001);
 for(const id of recoveredCatalogIds){assert.equal(getGameDetails(id).rules.length,3);assert.ok(fs.existsSync(new URL('../public/'+boxImages[id].localImage,import.meta.url)));}
});
test('기존 컬렉션에 누락 7종만 한번 추가하고 삭제·사용자 기록을 보존한다',async()=>{
 const initial=planCatalogCleanup(games,games).games;
 const old=planCatalogRevisions([...initial,...missingExpansion(initial,allExtraStock)]).games;
 let db=old.slice(1).map((g,i)=>i===0?{...g,description:'개인 기록'}:g);
 const manual={...currentExtraStock.find(g=>g.id==='puerto-rico'),id:'my-puerto-rico',description:'내 기록'};db.push(manual);
 const store=new Map();const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const repository={append:async rows=>db.push(...rows),list:async()=>db};
 const options={repository,ownerId:'test',initial,extra:currentExtraStock,storage};
 const result=await applyRecoveredCatalogOnce({...options,current:db});
 assert.equal(result.length,226);assert.equal(result.find(g=>g.id===manual.id).description,'내 기록');assert.ok(!result.some(g=>g.id===initial[0].id));
 assert.equal(store.get(recoveredCatalogMarkerKey('test')),'1');
 db=db.filter(g=>g.id!=='notre-dame');assert.equal((await applyRecoveredCatalogOnce({...options,current:db} )).length,225);
});


import {phaseOneIntroductions,phaseOneDetailUpdates,getGameIntroduction,getReferenceEnglish} from '../src/data/phaseOneCatalog.js';

test('제1~6폭 132종 전체의 소개, 사진 참조, 규칙 및 기본 사양을 점검한다',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...clean,...missingExpansion(clean,currentExtraStock)]).games;
 const panels=makeExpandedPanels(all).slice(0,6);
 const first=panels.flatMap(p=>p.games.filter(Boolean));
 assert.deepEqual(panels.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22]);
 assert.equal(new Set(first.map(g=>g.id)).size,132);
 assert.deepEqual(panels.map(p=>p.games.filter(g=>g&&getGameIntroduction(g)!==g.description).length),[1,0,0,22,21,21]);
 assert.equal(Object.keys(phaseOneIntroductions).length,65);
 for(const g of first){
  assert.ok(getGameIntroduction(g));
  assert.doesNotMatch(getGameIntroduction(g),/소장 목록 (추가 항목|에 등록된 게임)/);
  assert.ok(getReferenceEnglish(g),g.id);
  const photo=boxImages[g.id]||expansionBoxImages[g.id];
  assert.ok(photo||g.image,g.id);
  if(photo?.localImage)assert.ok(fs.existsSync(new URL('../public/'+photo.localImage,import.meta.url)));
  const detail=getGameDetails(g.id,g)||getPendingDetails(g.id);
  assert.ok(detail?.players&&detail?.age&&detail?.duration&&detail.sources.length,g.id);
  assert.ok(detail.sources.every(s=>s.url.startsWith('https://')));
 }
 const pending=first.filter(g=>!getGameDetails(g.id,g));
 assert.deepEqual(pending.map(g=>g.id).sort(),['akkilantis']);
 assert.ok(pending.every(g=>getPendingDetails(g.id).pending&&getPendingDetails(g.id).rules.length===0));
 assert.equal(Object.keys(phaseOneDetailUpdates).length,24);
 for(const id of Object.keys(phaseOneDetailUpdates)){
  assert.ok(first.some(g=>g.id===id),id);
  const d=getGameDetails(id);
  for(const k of ['players','age','duration'])assert.match(d[k],/\d/,id+' '+k);
 }
 const travel=first.find(g=>g.id==='candidate-135');
 assert.equal(getReferenceEnglish(travel),'Itchy Feet: The Travel Game');
 assert.equal(filterGames(first,{query:'Itchy Feet'})[0].id,travel.id);
 assert.equal(getGameIntroduction({...travel,description:'나의 소장 메모'}),'나의 소장 메모');
 assert.equal(getReferenceEnglish({...travel,english:'My edition title'}),'My edition title');
 assert.equal(getGameDetails('burgundy').players,'1~4명');
 assert.equal(getGameDetails('up-and-down').publisher,'Ravensburger');
 const disney=getGameDetails('rummikub-disney');
 assert.equal(disney.players,'2~4명');assert.equal(disney.age,'4세 이상');
 assert.match(disney.rules[0],/두 장씩/);assert.match(disney.rules[1],/조커/);assert.match(disney.rules[2],/세 장 이상/);
 assert.ok(fs.existsSync(new URL('../public/'+disney.evidenceImage,import.meta.url)));
 assert.equal(getPendingDetails('rummikub-disney'),null);
});


test('옴 놈 놈과 슈파이허슈타트의 실물 판본 사양 및 뒷면 증거 사진',()=>{
 const om=getGameDetails('om-nom-nom'),sp=getGameDetails('speicherstadt');
 assert.equal(om.age,'6세 이상');assert.equal(om.players,'1~6명');assert.equal(om.duration,'20분');
 assert.match(om.note,/동물 카드 36장/);assert.match(om.note,/가상의 상대/);
 assert.equal(sp.age,'8세 이상');assert.equal(sp.players,'2~5명');assert.equal(sp.duration,'약 45분');
 assert.match(sp.note,/카드 59장/);assert.match(sp.note,/상품 큐브 45개/);
 for(const d of [om,sp]){
  assert.ok(d.publisher&&d.year&&d.evidenceImage);
  assert.equal(d.rules.length,3);
  assert.ok(fs.existsSync(new URL('../public/'+d.evidenceImage,import.meta.url)));
 }
});


test('사용자가 승인한 코요테 제외: 신규 등록·이전 기본행·다른 게임의 배치 및 개인 기록 보존',async()=>{
 const clean=planCatalogCleanup(games,games).games;
 assert.ok(!currentExtraStock.some(g=>g.id===retiredCoyoteStock.id));
 assert.deepEqual(missingExpansion([], [retiredCoyoteStock]),[]);
 const all=planCatalogRevisions([...clean,...missingExpansion(clean,currentExtraStock)]).games;
 assert.equal(all.length,227);
 const before=makeExpandedPanels([...all,retiredCoyoteStock]),after=makeExpandedPanels(all);
 assert.deepEqual(after.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,27,10]);
 assert.deepEqual(before.slice(0,8),after.slice(0,8));
 const stationary=p=>p.placements.filter(a=>![retiredCoyoteStock.id,'candidate-126','candidate-128'].includes(a.game.id)).map(({game,x,y,w,h})=>({game,x,y,w,h}));
 assert.deepEqual(stationary(before[8]),stationary(after[8]));
 assert.deepEqual(before[9],after[9]);
 let db=[...all,retiredCoyoteStock];const repo={list:async()=>db,removeStock:async g=>{db=db.filter(x=>x!==g)}};
 const result=await applyCatalogRevisions(repo,db);assert.deepEqual(result,all);
 const custom={...retiredCoyoteStock,description:'개인 메모'};
 assert.deepEqual(planCatalogRevisions([custom]).games,[custom]);
 assert.deepEqual(await applyCatalogRevisions(repo,all),all);
});


test('펭귄 삭제: 기존 기본행 제거, 사용자 편집 보존, 자동 재등록 차단 및 기존 좌표 보존',async()=>{
 const clean=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...clean,...missingExpansion(clean,currentExtraStock)]).games;
 assert.equal(all.length,227);assert.ok(!currentExtraStock.some(g=>g.id===retiredPenguinStock.id));
 assert.deepEqual(missingExpansion([], [retiredPenguinStock]),[]);
 const before=makeExpandedPanels([...all,retiredPenguinStock]),after=makeExpandedPanels(all);
 const geometry=p=>p.placements.map(({game,x,y,w,h})=>({id:game.id,x,y,w,h})).filter(p=>p.id!==retiredPenguinStock.id);
 assert.deepEqual(after.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,27,10]);
 for(let i=6;i<10;i++)assert.deepEqual(geometry(before[i]),geometry(after[i]));
 let db=[...all,retiredPenguinStock];const repo={list:async()=>db,removeStock:async g=>{db=db.filter(x=>x!==g)}};
 assert.deepEqual(await applyCatalogRevisions(repo,db),all);
 const custom={...retiredPenguinStock,description:'개인 메모'};
 assert.deepEqual(planCatalogRevisions([custom]).games,[custom]);
});

import {applyLectioOnce,lectioMarkerKey} from '../src/lib/expansion.js';
test('렉시오 클래식: 제9폭 코요테 원래 자리, 228종, 이전 컬렉션에 1회만 추가',async()=>{
 const initial=planCatalogCleanup(games,games).games;
 const previous=planCatalogRevisions([...initial,...missingExpansion(initial,currentExtraStock)]).games;
 const lectio=latestExtraStock.find(g=>g.id==='lectio-classic');assert.ok(lectio);
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,latestExtraStock)]).games;
 assert.equal(all.length,228);assert.ok(isGameList(all));
 const old=makeExpandedPanels([...previous,retiredCoyoteStock]),after=makeExpandedPanels(all);
 const slot=old[8].placements.find(p=>p.game.id===retiredCoyoteStock.id),now=after[8].placements.find(p=>p.game.id===lectio.id);
 assert.ok(now);for(const k of ['x','y','w','h'])assert.equal(now[k],slot[k]);
 assert.deepEqual(after.map(p=>p.games.filter(Boolean).length),[22,22,22,22,22,22,29,29,28,10]);
 for(let i=6;i<10;i++)assert.deepEqual(old[i].placements.filter(p=>p.game.id!==retiredCoyoteStock.id),after[i].placements.filter(p=>p.game.id!==lectio.id));
 const d=getGameDetails(lectio.id);assert.equal(d.players,'2~5명');assert.equal(d.age,'6세 이상');assert.equal(d.duration,'약 20분');assert.equal(d.rules.length,3);
 let db=[...previous];const repository={list:async()=>db,append:async rows=>db.push(...rows)};const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const options={repository,ownerId:'lectio-test',initial,extra:latestExtraStock,storage};
 assert.equal((await applyLectioOnce({...options,current:db})).length,228);assert.equal(map.get(lectioMarkerKey('lectio-test')),'1');
 db=db.filter(g=>g.id!==lectio.id);assert.equal((await applyLectioOnce({...options,current:db})).length,227);
 assert.deepEqual(missingExpansion([{...lectio,id:'my-lectio',title:'렉시오 클래식',english:'Lexio'}],[lectio]),[]);
});


test('제10폭: 세 선반의 10종에 가로·세로형 및 8가지 색상, 기존 크기 분류와 사용자 지정 보존',()=>{
 const initial=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,latestExtraStock)]).games;
 const p=makeExpandedPanels(all)[9];assert.equal(p.artwork,'minhwa-chaekgado-10-reserve.webp');
 assert.equal(p.placements.length,10);
 const shelves=[374,654,930];
 for(const [i,bottom] of shelves.entries())assert.equal(p.placements.filter(a=>Math.abs(a.y+a.h-bottom)<.01).length,[4,3,3][i]);
 assert.equal(new Set(p.placements.map(placementColor)).size,8);
 assert.deepEqual(paletteConflicts(p.placements),[]);
 assert.equal(new Set(p.placements.map(a=>getBoxTemplate(a.visualGame).id)).size,7);
 assert.ok(p.placements.some(a=>a.game.size==='large'&&a.h>a.w));
 assert.ok(p.placements.some(a=>a.game.size==='medium'&&a.w>a.h));
 for(const a of p.placements){
  assert.equal(a.game.size,a.visualGame.size);assert.equal(a.visualGame.english,'');
  assert.ok(a.w>100&&a.h>75&&a.x>=65&&a.y>=92&&a.x+a.w<=1460&&a.y+a.h<=930);
  for(const b of p.placements.filter(b=>b!==a))assert.ok(a.x+a.w<=b.x+.001||b.x+b.w<=a.x+.001||a.y+a.h<=b.y+.001||b.y+b.h<=a.y+.001);
 }
 const changed=all.map(g=>g.id==='puerto-rico'?{...g,boxTemplate:'coral-plum',boxColor:'ink'}:g);
 const selected=makeExpandedPanels(changed)[9].placements.find(a=>a.game.id==='puerto-rico');
 assert.equal(selected.visualGame.boxTemplate,'coral-plum');assert.equal(selected.visualGame.boxColor,'ink');
 const after=makeExpandedPanels(all.filter(g=>g.id!=='om-nom-nom'))[9];
 assert.deepEqual(after.placements,p.placements.filter(a=>a.game.id!=='om-nom-nom'));
});


test('사용자가 제공한 최신 상자 사진 8종과 버팔로 체스 소장판 사양',()=>{
 const photos={'burgundy':'burgundy-2019','ticket-ride-10th':'ticket-ride-10th-owned','notre-dame':'notre-dame','bruxelles-1893':'bruxelles-1893','sushi-wasabi':'sushi-wasabi','ciub':'ciub','om-nom-nom':'om-nom-nom','speicherstadt':'speicherstadt'};
 for(const [id,file] of Object.entries(photos)){
  const ref=boxImages[id];assert.equal(ref.localImage,'images/products/'+file+'.webp');assert.equal(ref.displayRotation,undefined,id);
  assert.match(ref.source,/사용자 제공/);const bin=fs.readFileSync(new URL('../public/'+ref.localImage,import.meta.url));assert.equal(bin.toString('ascii',0,4),'RIFF');assert.equal(bin.toString('ascii',8,12),'WEBP');
 }
 const buffalo=getGameDetails('candidate-127');assert.equal(buffalo.age,'8세 이상');assert.equal(buffalo.duration,'15분');assert.equal(buffalo.players,'2명');
});

 test('렉시오 클래식 실물 앞면 사진',()=>{const ref=boxImages['lectio-classic'];assert.equal(ref.localImage,'images/products/lectio-classic.webp');assert.equal(ref.displayRotation,undefined);const bin=fs.readFileSync(new URL('../public/'+ref.localImage,import.meta.url));assert.equal(bin.toString('ascii',0,4),'RIFF');assert.equal(bin.toString('ascii',8,12),'WEBP');});

 test('제9폭 오른쪽 중단: 소형 상자가 받침 위에 밀착하고 빈 위 칸에는 문방 장식',()=>{
 const initial=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,latestExtraStock)]).games;
 const panel=makeExpandedPanels(all)[8];
 const ids=['candidate-137','lectio-classic','candidate-126','candidate-128'];
 const stack=ids.map(id=>panel.placements.find(p=>p.game.id===id));
 assert.ok(stack.every(Boolean));for(let i=1;i<stack.length;i++){const below=stack[i-1],above=stack[i];assert.ok(Math.abs(above.y+above.h-below.y)<3,'support contact: '+ids[i]);assert.ok(above.x>=below.x-3&&above.x+above.w<=below.x+below.w+3,'supported width: '+ids[i]);}
 assert.ok(stack.at(-1).y>=410);assert.ok(panel.decorations.some(d=>d.className==='finishing-ornament'&&d.style.left==='81.44%'));
 const chicken=panel.placements.find(p=>p.game.id==='candidate-119'),wolf=panel.placements.find(p=>p.game.id==='candidate-144');
 assert.ok(Math.abs(chicken.y+chicken.h-wolf.y)<3&&chicken.x>=wolf.x&&chicken.x+chicken.w<=wolf.x+wolf.w);
 assert.equal(panel.games.length,28);
});

import {isAnniversaryGame,findBoxPhotoReference,boxPhotoSources} from '../src/data/photoReference.js';
test('직접 등록한 10주년판도 제10폭과 제공된 사진에 연결하고 별도 소장 기록은 보존',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...clean,...missingExpansion(clean,latestExtraStock)]).games;
 const original=all.find(g=>g.id==='ticket-ride-10th');
 const manual={...original,id:'manual-anniversary-extra',title:'티켓투라이드 10주년 기념판 (2014)',english:''};
 assert.ok(isAnniversaryGame(manual));assert.equal(findBoxPhotoReference(manual,boxImages,expansionBoxImages),boxImages['ticket-ride-10th']);
 assert.ok(!isAnniversaryGame({title:'티켓 투 라이드 유럽 15주년'}));
 const panel=makeExpandedPanels([...all,manual])[9];assert.equal(panel.games.filter(isAnniversaryGame).length,2);
 assert.ok(panel.placements.filter(p=>isAnniversaryGame(p.game)).every(p=>p.visualGame.title==='티켓 투 라이드\n10주년'));
 assert.equal(panel.games.length,11);
});

test('제11폭은 추가 게임이 있을 때만 표시하고 1~10폭 및 소장 기록을 보존',()=>{
 const clean=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...clean,...missingExpansion(clean,latestExtraStock)]).games;
 const extra=[{...all[0],id:'overflow-one',title:'추가 소장품 가',english:'Extra A',size:'large',shape:'square'},{...all[0],id:'overflow-two',title:'추가 소장품 나',english:'Extra B',size:'medium',shape:'rectangle'}];
 const before=makeExpandedPanels(all),after=makeExpandedPanels([...all,...extra]);
 assert.equal(before.length,10);
 assert.deepEqual(after.slice(0,10),before);
 assert.equal(after[9].games.length,10);
 assert.equal(makeExpandedPanels([...all,extra[0]])[10].games.length,1);
 assert.deepEqual(after[10].games,extra);
 assert.equal(after[10].artwork,'minhwa-chaekgado-11-reserve.webp');
 assert.ok(after[10].decorations.length>=3);
 assert.ok(after[10].placements.every(p=>p.visualGame.english===''));
 assert.equal(makeExpandedPanels(all).length,10);
 assert.equal(new Set(after.flatMap(p=>p.games.filter(Boolean).map(g=>g.id))).size,all.length+2);
 const tenth=after[9];assert.equal(tenth.placements.filter(p=>getBoxTemplate(p.visualGame).id==='gold-chrysanthemum').length,2);
 assert.equal(tenth.placements.find(p=>p.game.id==='ciub').visualGame.title,'치우브\nCiúb');
 assert.equal(tenth.placements.find(p=>p.game.id==='speicherstadt').visualGame.title,'슈파이어\n슈타트');
 for(const a of tenth.placements)for(const b of tenth.placements.filter(b=>b!==a))assert.ok(a.x+a.w<=b.x+.001||b.x+b.w<=a.x+.001||a.y+a.h<=b.y+.001||b.y+b.h<=a.y+.001);
});
test('10주년판은 사용자가 교체 요청한 실물 사진 우선, 구 사진은 보존·폴백',()=>{
 const photo=boxImages['ticket-ride-10th'];assert.equal(photo.localImage,'images/products/ticket-ride-10th-owned.webp');
 const manual={id:'custom-ttr',title:'티켓 투 라이드: 10주년 기념',english:'Ticket to Ride: 10th',image:'old-photo'};
 assert.equal(findBoxPhotoReference(manual,{...boxImages,'custom-ttr':{localImage:'old-photo'}},expansionBoxImages),photo);
 assert.deepEqual(boxPhotoSources(manual,'verified-photo'),['verified-photo','old-photo']);
 assert.deepEqual(boxPhotoSources({...manual,title:'티켓 투 라이드 유럽',english:'Ticket to Ride Europe'},'verified-photo'),['old-photo','verified-photo']);
});


test('사용자가 전달한 정확한 등록 ID는 명칭과 관계없이 10주년 실물 사진에 연결',()=>{
 const manual={id:'7d4b3de8-f83a-4460-afdf-17ca226f461f',title:'티켓투라이드',english:''};
 assert.ok(isAnniversaryGame(manual));
 assert.equal(findBoxPhotoReference(manual,boxImages,expansionBoxImages),boxImages['ticket-ride-10th']);
 assert.equal(getGameDetails(manual.id,manual),getGameDetails('ticket-ride-10th'));
});
test('10~13폭 칸막이는 상자나 머리장식과 겹치지 않으며 각 층에 비대칭 배치',()=>{
 const all=planCatalogRevisions([...planCatalogCleanup(games,games).games,...missingExpansion(planCatalogCleanup(games,games).games,latestExtraStock)]).games;
 const more=Array.from({length:70},(_,i)=>({...all[0],id:'divider-test-'+i,title:'확장 테스트 '+i,size:'large',shape:'square'}));
 const panels=makeExpandedPanels([...all,...more]);
 for(const panel of panels.slice(9,13)){
  const dividers=panel.decorations.filter(d=>d.className==='draft-divider');
  assert.ok(dividers.length>=3,panel.title);
  for(const divider of dividers)assert.deepEqual(divider.children.map(c=>c.children[0].image),[panel.artwork,panel.artwork]);
  const rect=d=>({x:parseFloat(d.style.left)*15.36,y:parseFloat(d.style.top)*10.24,w:parseFloat(d.style.width)*15.36,h:parseFloat(d.style.height)*10.24});
  const intersects=(a,b)=>a.x<b.x+b.w-.01&&a.x+a.w>b.x+.01&&a.y<b.y+b.h-.01&&a.y+a.h>b.y+.01;
  for(const d of dividers){const r=rect(d);const cap={x:r.x-r.w*1.75,y:r.y,w:r.w*4.5,h:r.h*.17};for(const p of panel.placements){assert.ok(!intersects(r,p),panel.title+' '+p.game.id);assert.ok(!intersects(cap,p),panel.title+' cap '+p.game.id);}}
 }
});


test('소장판 뒷면으로 확인한 아낄란티스와 내맘대로 스케치 기본정보',()=>{
 const a=getPendingDetails('akkilantis');assert.deepEqual([a.players,a.age,a.duration],['2~4명','9세 이상','30분 내외']);assert.equal(a.pending,true);
 const s=getGameDetails('candidate-150');assert.deepEqual([s.players,s.age,s.duration],['3~8명','10세 이상','약 30분 (원판 참고)']);assert.equal(s.rules.length,3);assert.equal(getPendingDetails('candidate-150'),null);
});


test('아이스크림 졸업작품 소장판은 스쿱스 후속판과 구분하고 랜드로드는 1998년판 정보를 사용한다',()=>{
 const ice=getGameDetails('candidate-154');assert.deepEqual([ice.players,ice.age,ice.duration],['3~6명','8세 이상','20분']);assert.match(ice.note,/스쿱스\(Scoops\)/);assert.match(getGameIntroduction({id:'candidate-154'}),/우보펀앤런의 스쿱스/);assert.match(ice.rules[0],/후속판/);
 const l=getGameDetails('candidate-121');assert.deepEqual([l.players,l.age,l.duration],['2~6명','10세 이상','20분']);assert.equal(l.year,'1998년 영어판');assert.equal(l.rules.length,3);
});

import {applyVerifiedOmissionsOnce,missingVerifiedOmissions,verifiedOmissionsMarkerKey} from '../src/lib/expansion.js';
test('최종 누락 점검: 두 종만 추가하고 동일 판본·수정 기록·다른 누락 및 삭제는 보존',async()=>{
 const initial=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,latestExtraStock)]).games;
 const ids=['terraforming-mars-amazonis','streams-metro'];
 const removed=all.filter(g=>!ids.includes(g.id)&&g.id!=='ticket-ride-10th');
 assert.deepEqual(missingVerifiedOmissions(removed,latestExtraStock).map(g=>g.id),ids);
 const alias={...all.find(g=>g.id==='streams-metro'),id:'manual-streams-metro',title:'스트림스메트로 (소장판)',english:'',description:'내 기록'};
 assert.deepEqual(missingVerifiedOmissions([...removed,alias],latestExtraStock).map(g=>g.id),[ids[0]]);
 const mapAlias={...all.find(g=>g.id===ids[0]),id:'manual-mars-map',title:'테라포밍 마스 아마조니스·보레알리스',english:''};
 assert.deepEqual(missingVerifiedOmissions([...removed,alias,mapAlias],latestExtraStock),[]);
 let db=[...removed,alias],batches=[];
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const repository={list:async()=>db,append:async rows=>{batches.push(rows);db=[...db,...rows];}};
 const options={repository,ownerId:'final-audit',initial,extra:latestExtraStock,storage};
 const out=await applyVerifiedOmissionsOnce({...options,current:db});
 assert.equal(batches.length,1);assert.deepEqual(batches[0].map(g=>g.id),[ids[0]]);
 assert.ok(out.includes(alias));assert.ok(!out.some(g=>g.id==='ticket-ride-10th'));
 assert.equal(map.get(verifiedOmissionsMarkerKey('final-audit')),'1');
 db=db.filter(g=>g.id!==ids[0]);assert.deepEqual(await applyVerifiedOmissionsOnce({...options,current:db}),db);assert.equal(batches.length,1);
 // A game registered under its alternate name on another tab must not duplicate.
 db=[...removed,alias,mapAlias];await applyVerifiedOmissionsOnce({...options,ownerId:'second-audit',current:removed});
 assert.equal(batches.length,1);
});

test('10폭 스시와 치우브 박스 디자인만 교환: 제목·지정 크기·선반·칸막이 및 나머지 모든 배치 보존',()=>{
 const initial=planCatalogCleanup(games,games).games;
 const all=planCatalogRevisions([...initial,...missingExpansion(initial,latestExtraStock)]).games;
 const original=all.map(g=>g.id==='sushi-wasabi'?{...g,boxTemplate:'gold-chrysanthemum',boxColor:'original'}:g.id==='ciub'?{...g,boxTemplate:'coral-plum',boxColor:'ink'}:g);
 const before=makeExpandedPanels(original),after=makeExpandedPanels(all);
 assert.deepEqual(after.slice(0,9),before.slice(0,9));
 const a=after[9],b=before[9],other=p=>!['sushi-wasabi','ciub'].includes(p.game.id);
 assert.deepEqual(a.placements.filter(other),b.placements.filter(other));assert.deepEqual(a.decorations,b.decorations);
 for(const [id,template,color] of [['sushi-wasabi','coral-plum','ink'],['ciub','gold-chrysanthemum','original']]){
  const x=a.placements.find(p=>p.game.id===id),y=b.placements.find(p=>p.game.id===id);
  assert.deepEqual([x.visualGame.boxTemplate,x.visualGame.boxColor],[template,color]);
  assert.equal(x.game.title,y.game.title);assert.equal(x.game.size,y.game.size);
  assert.ok(Math.abs(x.y+x.h-y.y-y.h)<.001);
 }
});
