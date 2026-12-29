import {applyCatalogRevisions,planCatalogRevisions} from '../lib/catalogRevisions.js';
import {useCallback,useEffect,useState} from 'react';
import {fetchExpansion,missingExpansion,applyExpansionOnce,expansionMarkerKey,applyRecoveredCatalogOnce,recoveredCatalogMarkerKey,applyLectioOnce,lectioMarkerKey,applyVerifiedOmissionsOnce,verifiedOmissionsMarkerKey} from '../lib/expansion.js';
import {planCatalogCleanup} from '../lib/catalogCleanup.js';
import {correctedStockTitle} from '../lib/catalogTitles.js';
import {createGameRepository} from '../lib/supabaseGames.js';
import {isGameList,validateGame,upsertGame,removeGame} from '../lib/games.js';

let repository;
function getRepository(){
 if(!repository)repository=createGameRepository(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);
 return repository;
}
async function defaults(){
 const response=await fetch(import.meta.env.BASE_URL+'games.json');
 if(!response.ok)throw new Error('초기 게임 목록 요청에 실패했습니다.');
 const data=await response.json();
 if(!isGameList(data))throw new Error('초기 게임 목록 형식이 올바르지 않습니다.');
 return data;
}
export function useRemoteGames(){
 const [games,setGames]=useState([]);
 const [status,setStatus]=useState('loading');
 const [error,setError]=useState('');
 const load=useCallback(async(ignore=()=>false)=>{
  setStatus('loading');setError('');
  try{
   const repo=getRepository();
   const stock=await defaults();
   const extra=await fetchExpansion(import.meta.env.BASE_URL);
   const initial=planCatalogCleanup(stock,stock).games;
   await repo.initialize(planCatalogRevisions([...initial,...missingExpansion(initial,extra)]).games);
   const current=await repo.list();
   if(ignore())return;
   const plan=planCatalogCleanup(current,stock);
   let next=current;
   if(plan.update||plan.remove.length){
    try{
     const merged=plan.update?await repo.updateStock(plan.update.before,plan.update.after):true;
     for(const game of plan.remove){
      if(game.id==='gofish-hanja-2'&&!merged)continue;
      await repo.removeStock(game);
     }
    }catch(e){console.warn('선택적 기본 목록 정리를 완료하지 못했습니다.',e.message);}
    next=await repo.list();
   }
   try{
    const ownerId=await repo.ownerId();
    next=await applyExpansionOnce({repository:repo,ownerId,current:next,initial,extra,storage:localStorage});
    next=await applyRecoveredCatalogOnce({repository:repo,ownerId,current:next,initial,extra,storage:localStorage});
    next=await applyLectioOnce({repository:repo,ownerId,current:next,initial,extra,storage:localStorage});
    next=await applyVerifiedOmissionsOnce({repository:repo,ownerId,current:next,initial,extra,storage:localStorage});
   }catch(e){console.warn('추가 소장 목록 자동 반영 실패; 목록에서 다시 가져올 수 있습니다.',e.message);}
   // Match exact stock title and remote JSON; do not overwrite user edits.
   for(const game of next){
    const corrected=correctedStockTitle(game);
    if(corrected!==game){
     try{if(await repo.updateStock(game,corrected))next=next.map(g=>g.id===game.id?corrected:g);}
     catch(e){console.warn('기본 게임 제목 갱신 실패',e.message);}
    }
   }
   try{next=await applyCatalogRevisions(repo,next);}catch(e){console.warn('기본 카탈로그 정리 실패',e.message);}
   if(!ignore()){setGames(next);setStatus('ready');}
  }catch(e){if(!ignore()){setError(e.message||'원격 요청에 실패했습니다.');setStatus('error');}}
 },[]);
 useEffect(()=>{let cancelled=false;load(()=>cancelled);return()=>{cancelled=true;};},[load]);
 async function save(game,id){
  const errors=validateGame(game,games,id);
  if(Object.keys(errors).length)throw new Error(Object.values(errors)[0]);
  const next=upsertGame(games,game,id);
  const item=id?next.find(g=>g.id===id):next.at(-1);
  if(!item)throw new Error('수정할 게임이 없습니다.');
  if(id)await getRepository().update(item);else await getRepository().create(item);
  setGames(current=>id?current.map(g=>g.id===id?item:g):[...current,item]);
 }
 async function remove(id){await getRepository().remove(id);setGames(current=>removeGame(current,id));}
 async function restore(next){
  if(!isGameList(next))throw new Error('게임 목록 형식이 잘못되었습니다.');
  const repo=getRepository();
  await repo.replace(next);
  try{const owner=await repo.ownerId();localStorage.setItem(expansionMarkerKey(owner),'1');localStorage.setItem(recoveredCatalogMarkerKey(owner),'1');localStorage.setItem(lectioMarkerKey(owner),'1');localStorage.setItem(verifiedOmissionsMarkerKey(owner),'1');}catch{}
  setGames(next);
 }
 async function importExpansion(){
  const repo=getRepository();
  const extra=await fetchExpansion(import.meta.env.BASE_URL);
  const current=await repo.list();
  const missing=missingExpansion(current,extra).filter(g=>g.id!=='candidate-118'||!current.some(x=>x.id==='six-nimmt'&&x.title==='젝스님트'));
  await repo.append(missing);
  try{const owner=await repo.ownerId();localStorage.setItem(expansionMarkerKey(owner),'1');localStorage.setItem(recoveredCatalogMarkerKey(owner),'1');localStorage.setItem(lectioMarkerKey(owner),'1');localStorage.setItem(verifiedOmissionsMarkerKey(owner),'1');}catch{}
  setGames(await repo.list());
  return missing.length;
 }
 // No reset of an unreadable remote collection: retry without destructive operations.
 return {games,status,error,retry:load,save,remove,restore,importExpansion,mode:'remote'};
}
