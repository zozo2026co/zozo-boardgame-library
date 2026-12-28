// Recognize the independent anniversary edition even when manually registered with a UUID.
// Never use a broad base-game name: it would incorrectly display another edition's box.
const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
export const isAnniversaryGame=game=>Boolean(game&&(game.id==='ticket-ride-10th'||[game.title,game.english].some(value=>{const n=normalize(value);return (n.includes('티켓투라이드')&&(n.includes('10주년')||n.includes('10th')))||(n.includes('tickettoride')&&(n.includes('10thanniversary')||n.includes('10주년')));}))); 
export function findBoxPhotoReference(game,boxImages,expansionBoxImages){
 const existing=boxImages[game.id]||expansionBoxImages[game.id];
 if(existing)return existing;
 if(isAnniversaryGame(game))return boxImages['ticket-ride-10th'];
 return undefined;
}
