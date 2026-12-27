import {getReferenceEnglish} from '../data/phaseOneCatalog.js';
import {motifLabels,boxTemplateIds,boxColorIds} from '../data/boxArt.js';
import {reserveGallerySlot} from "../data/paintedLayouts.js";
export const categories=['가족 전략','심화 전략','두뇌·퍼즐','순발력·관찰','언어·표현','협동·카드'];
export const levels=['쉬움','보통','어려움'];
export const sizes=['small','medium','large'];
export const STORAGE_KEY='zozo-games-v1';
export function filterGames(games,{query='',category='',difficulty=''}={}){
 const q=query.trim().toLocaleLowerCase().replace(/\s+/g,'');
 return games.filter(g=>(!q||[g.title,getReferenceEnglish(g)].some(t=>t.toLocaleLowerCase().replace(/\s+/g,'').includes(q)))&&(!category||g.category===category)&&(!difficulty||g.difficulty===difficulty));
}
export function validateGame(game, games=[], id){
 const errors={};
 if(typeof game.title!=='string'||!game.title.trim()) errors.title='한글 게임명을 입력해 주세요.';
 if(typeof game.english!=='string') errors.english='원어 게임명은 텍스트여야 합니다.';
 if(!categories.includes(game.category)) errors.category='게임 분류를 선택해 주세요.';
 if(!levels.includes(game.difficulty)) errors.difficulty='난이도를 선택해 주세요.';
 if(game.shape&&!['round-tin','square-tin','square','rectangle'].includes(game.shape))errors.shape='상자 형태를 선택해 주세요.';
 if(game.motif!==undefined&&(typeof game.motif!=='string'||!Object.hasOwn(motifLabels,game.motif)))errors.motif='상자 문양을 선택해 주세요.';
 if(game.boxTemplate!==undefined&&!boxTemplateIds.has(game.boxTemplate)) errors.boxTemplate='민화 상자 디자인을 선택해 주세요.';
 if(game.boxColor!==undefined&&!boxColorIds.has(game.boxColor))errors.boxColor='민화 상자 색상을 선택해 주세요.';
 if(!sizes.includes(game.size)) errors.size='상자 크기를 선택해 주세요.';
 if(!errors.title&&!errors.english&&games.some(g=>g.id!==id&&g.title.trim().toLowerCase()===game.title?.trim().toLowerCase()&&(!g.english.trim()||!game.english.trim()||g.english.trim().toLowerCase()===game.english.trim().toLowerCase()))) errors.title='동일한 게임이 이미 등록되어 있습니다.';
 if(typeof game.color!=='string'||!/^#[0-9a-f]{6}$/i.test(game.color)) errors.color='색상을 선택해 주세요.';
 if(typeof game.image!=='string'||(game.image&&!/^data:image\/(png|jpeg|webp|gif);base64,/.test(game.image))) errors.image='PNG, JPG, WebP 또는 GIF 이미지를 선택해 주세요.';
 if(typeof game.description!=='string')errors.description='게임 소개는 텍스트여야 합니다.';
 return errors;
}
export function isGameList(value){return Array.isArray(value)&&value.every(g=>g&&typeof g==='object'&&typeof g.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(g.id)&&Object.keys(validateGame(g)).length===0)&&new Set(value.map(g=>g.id)).size===value.length;}
export function upsertGame(games,game,id){const next={...game,title:game.title.trim(),english:game.english.trim(),id:id||crypto.randomUUID()};const slot=reserveGallerySlot(games,{...next,gallerySlot:games.find(g=>g.id===id)?.gallerySlot});if(slot)next.gallerySlot=slot;else delete next.gallerySlot;return id?games.map(g=>g.id===id?next:g):[...games,next];}
export function removeGame(games,id){return games.filter(g=>g.id!==id);}

// Append only additions after the saved version; never restore deleted old entries or overwrite edits.
export const CATALOG_VERSION_KEY="zozo-catalog-version";
export const CATALOG_VERSION="5";
export function mergeNewSamples(saved,defaults,fromVersion="1"){
 const next=[...saved];
 for(const game of defaults.slice(fromVersion==="5"?defaults.length:fromVersion==="4"?66:fromVersion==="3"?44:fromVersion==="2"?40:20)){if(!next.some(g=>g.id===game.id||g.english.trim().toLowerCase()===game.english.trim().toLowerCase()))next.push(game);}
 return next;
}
