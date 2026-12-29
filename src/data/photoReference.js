// Recognize the independent anniversary edition even when manually registered with a UUID.
// Never use a broad base-game name: it would incorrectly display another edition's box.
const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]/g,'');
export const isAnniversaryGame=game=>Boolean(game&&(['ticket-ride-10th','7d4b3de8-f83a-4460-afdf-17ca226f461f'].includes(game.id)||[game.title,game.english].some(value=>{const n=normalize(value);return (n.includes('티켓투라이드')&&(n.includes('10주년')||n.includes('10th')))||(n.includes('tickettoride')&&(n.includes('10th')||n.includes('10주년')||n.includes('10year')));}))); 
export function findBoxPhotoReference(game,boxImages,expansionBoxImages){
 if(isAnniversaryGame(game))return boxImages['ticket-ride-10th'];
 const existing=boxImages[game.id]||expansionBoxImages[game.id];
 if(existing)return existing;
 return undefined;
}

// The owner's explicitly requested replacement wins for the anniversary only.
// Keep any existing user image intact and available as a fallback.
export const boxPhotoSources=(game,referenceUrl)=>isAnniversaryGame(game)?[referenceUrl,game.image]:[game.image,referenceUrl];

