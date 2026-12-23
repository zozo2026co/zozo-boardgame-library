import {CATALOG_VERSION,isGameList} from './games.js';

export const BACKUP_FORMAT='zozo-boardgame-library';
export const BACKUP_VERSION=1;
export const MAX_BACKUP_BYTES=12*1024*1024;

export function makeBackup(games){
 if(!isGameList(games))throw new Error('게임 목록이 올바르지 않습니다.');
 return {format:BACKUP_FORMAT,version:BACKUP_VERSION,catalogVersion:CATALOG_VERSION,createdAt:new Date().toISOString(),games};
}

export function parseBackup(raw){
 let data;
 try{data=JSON.parse(raw);}catch{throw new Error('올바른 JSON 백업 파일이 아닙니다.');}
 if(!data||data.format!==BACKUP_FORMAT||data.version!==BACKUP_VERSION||!Array.isArray(data.games))throw new Error('지원하지 않는 ZOZO 백업 형식입니다.');
 const strings=['id','title','english','category','difficulty','color','size','description','image'];
 const valid=data.games.every(g=>g&&typeof g==='object'&&strings.every(k=>typeof g[k]==='string')&&/^[a-zA-Z0-9_-]+$/.test(g.id)&&g.id.length<=100&&(!g.shape||typeof g.shape==='string'));
 if(!valid||!isGameList(data.games))throw new Error('일부 게임 데이터가 올바르지 않거나 ID가 중복됩니다.');
 return data;
}

const identity=g=>g.title.trim().toLocaleLowerCase()+'|'+g.english.trim().toLocaleLowerCase();
export function mergeBackup(current,incoming){
 const result=[...current],ids=new Set(current.map(g=>g.id)),names=new Set(current.map(identity));
 for(const g of incoming){
  const name=identity(g);
  if(ids.has(g.id)||names.has(name))continue;
  result.push(g);ids.add(g.id);names.add(name);
 }
 return result;
}

export function summarizeBackup(current,incoming){
 const merged=mergeBackup(current,incoming);
 const existingById=new Map(current.map(g=>[g.id,g]));
 const changed=incoming.filter(g=>existingById.has(g.id)&&JSON.stringify(existingById.get(g.id))!==JSON.stringify(g)).length;
 const included=new Set(incoming.map(g=>g.id));
 return {newCount:merged.length-current.length,existingCount:incoming.length-(merged.length-current.length),changedCount:changed,missingCount:current.filter(g=>!included.has(g.id)).length};
}
