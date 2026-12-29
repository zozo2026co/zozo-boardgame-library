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
export function getBaseBoxTemplate(game){
 const shape=getBoxShape(game);
 const compatible=boxTemplates.filter(t=>t.shape===shape);
 return compatible.find(t=>t.id===game.boxTemplate)||compatible.find(t=>t.size===game.size)||compatible[0]||boxTemplates[2];
}
// A palette choice changes the actual painted artwork, never the original image by filter.
// Optional field: previous records and backups without boxColor use their original artwork.
const paintedVariants={
 ink:Object.fromEntries(boxTemplates.map((t,i)=>[t.id,{
  sprite:'minhwa-box-ink.webp',
  rect:[[23,73,621,372],[686,50,408,397],[1184,39,270,415],[105,501,271,449],[475,488,477,488],[1034,504,443,449]][i]
 }])),
 accent:Object.fromEntries(boxTemplates.map((t,i)=>[t.id,{
  sprite:'minhwa-box-accent.webp',
  rect:[[22,73,621,374],[686,50,410,397],[1184,39,270,416],[106,500,269,450],[474,487,479,489],[1031,502,445,450]][i]
 }]))
};
export const boxColorIds=new Set(['original','ink','accent']);
const accentColors={
 'gold-chrysanthemum':['황토 금빛','#ad8a40'],
 'indigo-lotus':['비취 청록','#426f68'],
 'coral-plum':['쪽빛','#344d75'],
 'jade-bamboo':['자주빛','#80577c'],
 'plum-round':['비취 청록','#426f68'],
 'ivory-peony':['진홍빛','#a4453d']
};
const originalColors={
 'gold-chrysanthemum':'홍금빛','indigo-lotus':'쪽빛','coral-plum':'산호빛',
 'jade-bamboo':'비취빛','plum-round':'자주빛','ivory-peony':'상아빛'
};
export function getBoxColorOptions(game){
 const base=getBaseBoxTemplate(game),[name,color]=accentColors[base.id];
 return [
  {id:'original',label:originalColors[base.id]+' (원래 색)',color:base.color},
  {id:'ink',label:'먹빛 · 흑금',color:'#292925'},
  {id:'accent',label:name,color}
 ];
}
// Display-only crops reuse the approved painting's distinct motifs. They are
// never selectable catalogue values or stored in the user's game record.
const galleryMotifs={
 'ivory-blossom':{id:'ivory-blossom',label:'상아빛 꽃가지',shape:'rectangle',rect:[1121,755,155,191],labelAt:[50,56,70],color:'#ded0aa',sprite:'minhwa-chaekgado-6-v19.png'},
 'blue-lattice':{id:'blue-lattice',label:'청화 격자',shape:'rectangle',rect:[955,272,326,114],labelAt:[50,57,70],color:'#344d75',sprite:'minhwa-chaekgado-6-v19.png'},
 'wine-wave':{id:'wine-wave',label:'자주 물결',shape:'rectangle',rect:[960,146,315,126],labelAt:[50,57,64],color:'#936578',sprite:'minhwa-chaekgado-6-v19.png'}
};
export function getBoxTemplate(game){
 const motif=galleryMotifs[game.galleryMotif];
 if(motif&&getBoxShape(game)===motif.shape)return motif;
 const base=getBaseBoxTemplate(game);
 const choice=getBoxColorOptions(game).find(c=>c.id===game.boxColor);
 if(!choice||choice.id==='original')return base;
 const variant=paintedVariants[choice.id]?.[base.id];
 return variant?{...base,...variant,id:base.id,color:choice.color,label:base.label.split(' · ').at(-1)+' · '+choice.label}:base;
}
// Retain validation compatibility with older backups from the design preview.
export const motifLabels={auto:'자동 추천',wave:'물결',flower:'꽃잎',geometry:'기하 문양',star:'별빛',mountain:'산 능선',plain:'문양 없음'};
