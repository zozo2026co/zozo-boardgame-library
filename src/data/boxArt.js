import {getBoxShape} from './boxProfiles.js';

// Original hand-painted transparent sprite sheet, 1536 × 1024.
// Coordinates and nameplate centers are measured from the approved artwork.
export const boxTemplates=[
 {id:'gold-chrysanthemum',label:'홍금 국화 · 가로형',shape:'rectangle',size:'large',rect:[22,74,622,372],labelAt:[49,55,34],color:'#a4453d'},
 {id:'indigo-lotus',label:'쪽빛 연꽃 · 정사각형',shape:'square',size:'large',rect:[686,50,408,397],labelAt:[45,58,42],color:'#344d75'},
 {id:'coral-plum',label:'산호빛 매화 · 세로형',shape:'rectangle',size:'medium',rect:[1185,39,269,415],labelAt:[44,55,57],color:'#b85d50'},
 {id:'jade-bamboo',label:'비취 대나무 · 카드형',shape:'rectangle',size:'small',rect:[107,499,268,450],labelAt:[46,52,57],color:'#496e70'},
 {id:'plum-round',label:'자주 매화 · 원형 틴',shape:'round-tin',size:'small',rect:[476,488,476,487],labelAt:[50,42,45],color:'#936578'},
 {id:'ivory-peony',label:'상아 청화 모란 · 사각 틴',shape:'square-tin',size:'small',rect:[1033,502,442,449],labelAt:[50,52,45],color:'#ded0aa'}
];
export const boxTemplateIds=new Set(['auto',...boxTemplates.map(t=>t.id)]);
export function getBoxTemplate(game){
 const shape=getBoxShape(game);
 const compatible=boxTemplates.filter(t=>t.shape===shape);
 return compatible.find(t=>t.id===game.boxTemplate)||compatible.find(t=>t.size===game.size)||compatible[0]||boxTemplates[2];
}
// Retain validation compatibility with older backups from the design preview.
export const motifLabels={auto:'자동 추천',wave:'물결',flower:'꽃잎',geometry:'기하 문양',star:'별빛',mountain:'산 능선',plain:'문양 없음'};
