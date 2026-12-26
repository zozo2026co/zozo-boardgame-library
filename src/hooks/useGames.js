import {planCatalogRevisions} from '../lib/catalogRevisions.js';
import {correctedStockTitle} from '../lib/catalogTitles.js';
import {fetchExpansion,missingExpansion} from '../lib/expansion.js';
import {useCallback,useEffect,useState} from 'react';
import {STORAGE_KEY,CATALOG_VERSION_KEY,CATALOG_VERSION,mergeNewSamples,isGameList,upsertGame,removeGame,validateGame} from '../lib/games.js';
export function useGames(){
 const [games,setGames]=useState([]);
 const [status,setStatus]=useState('loading');
 const [error,setError]=useState('');
 const load=useCallback(async(ignore=()=>false)=>{
  setStatus('loading');setError('');
  try{
   const saved=localStorage.getItem(STORAGE_KEY);
   let data;
   if(saved!==null){
     data=JSON.parse(saved);
     if(!isGameList(data))throw new Error('저장한 데이터 형식이 올바르지 않습니다.');
     const version=localStorage.getItem(CATALOG_VERSION_KEY);
     if(version!==CATALOG_VERSION){
      try{
       const response=await fetch(import.meta.env.BASE_URL+'games.json');
       if(response.ok){
        const defaults=await response.json();
        if(isGameList(defaults)&&!ignore()){
         const merged=mergeNewSamples(data,defaults,version);
         localStorage.setItem(STORAGE_KEY,JSON.stringify(merged));
         localStorage.setItem(CATALOG_VERSION_KEY,CATALOG_VERSION);
         data=merged;
        }
       }
      }catch{/* Existing collection remains usable if the upgrade cannot be saved. */}
     }
   }
   else{
    const response=await fetch(import.meta.env.BASE_URL+'games.json');
    if(!response.ok) throw new Error('초기 게임 데이터를 불러오지 못했습니다.');
    data=await response.json();
   }
   if(!isGameList(data)) throw new Error('저장한 데이터 형식이 올바르지 않습니다.');
   const corrected=planCatalogRevisions(data.map(correctedStockTitle)).games;
   if(!ignore()&&(corrected.length!==data.length||corrected.some((g,i)=>g!==data[i]))){localStorage.setItem(STORAGE_KEY,JSON.stringify(corrected));data=corrected;}
   if(!ignore()){if(saved===null){try{localStorage.setItem(CATALOG_VERSION_KEY,CATALOG_VERSION)}catch{}}setGames(data);setStatus('ready');}
  }catch(e){if(!ignore()){setError(e.message||'게임 목록을 불러오지 못했습니다.');setStatus('error');}}
 },[]);
 useEffect(()=>{let cancelled=false;load(()=>cancelled);return()=>{cancelled=true;};},[load]);
 function persist(next){if(!isGameList(next))throw new Error('게임 데이터가 올바르지 않습니다.');localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setGames(next);}
 function save(game,id){const errors=validateGame(game,games,id);if(Object.keys(errors).length)throw new Error(Object.values(errors)[0]);persist(upsertGame(games,game,id));}
 function remove(id){persist(removeGame(games,id));}
 function restore(next){persist(next);try{localStorage.setItem(CATALOG_VERSION_KEY,CATALOG_VERSION)}catch{}}
 async function recover(){
  setStatus('loading');setError('');
  try{
   // Download and validate before replacing anything. A failed request must not erase stored data.
   const response=await fetch(import.meta.env.BASE_URL+'games.json');
   if(!response.ok)throw new Error('초기 게임 데이터를 불러오지 못했습니다. 기존 저장 데이터는 보존됩니다.');
   const next=await response.json();
   if(!isGameList(next))throw new Error('초기 데이터 형식이 올바르지 않습니다. 기존 저장 데이터는 보존됩니다.');
   restore(next);setStatus('ready');
  }catch(e){setError(e.message||'복구할 수 없습니다.');setStatus('error');}
 }
 async function importExpansion(){
  const extra=await fetchExpansion(import.meta.env.BASE_URL);
  const saved=localStorage.getItem(STORAGE_KEY);
  const current=saved===null?games:JSON.parse(saved);
  if(!isGameList(current))throw new Error('소장 목록을 읽지 못했습니다.');
  const missing=missingExpansion(current,extra);
  const next=planCatalogRevisions([...current,...missing]).games;persist(next);return next.length-current.length;
 }
 return {games,status,error,retry:load,recover,save,remove,restore,importExpansion};
}
