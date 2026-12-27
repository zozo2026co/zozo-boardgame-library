// Recognize the independent anniversary edition even when manually registered with a UUID.
// Never use a broad base-game name: it would incorrectly display another edition's box.
const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s:&·!?.()_-]/g,'');
const anniversaryTitles=new Set(['티켓투라이드10주년기념판','티켓투라이드10주년기념','티켓투라이드10주년','tickettoride10thanniversary','tickettoride10thanniversaryedition']);
export const isAnniversaryGame=game=>Boolean(game&&(game.id==='ticket-ride-10th'||[game.title,game.english].some(value=>anniversaryTitles.has(normalize(value)))));
export function findBoxPhotoReference(game,boxImages,expansionBoxImages){
 const existing=boxImages[game.id]||expansionBoxImages[game.id];
 if(existing)return existing;
 if(isAnniversaryGame(game))return boxImages['ticket-ride-10th'];
 return undefined;
}
