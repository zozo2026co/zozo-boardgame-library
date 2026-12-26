import {isGameList} from './games.js';
const normalize=s=>s.trim().replace(/\s+/g,'').toLocaleLowerCase();
export function missingExpansion(current,expansion){
 const seen=[...current];
 const added=[];
 for(const game of expansion){
  const english=normalize(game.english);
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
