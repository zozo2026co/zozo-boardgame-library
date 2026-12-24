// Keep user-edited records intact; only consolidate the two original stock entries.
const ordered=value=>Array.isArray(value)?value.map(ordered):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,ordered(value[key])])):value;
const same=(a,b)=>Boolean(a&&b&&JSON.stringify(ordered(a))===JSON.stringify(ordered(b)));
export function planCatalogCleanup(current,stock){
 const lookup=(list,id)=>list.find(g=>g.id===id);
 const first=lookup(stock,'gofish-hanja-1'),second=lookup(stock,'gofish-hanja-2'),neofix=lookup(stock,'neofix');
 const merged=first&&{...first,title:'고피쉬',english:'Go Fish!',description:'보유 판본: 고피쉬 한자 7급 1 (노란색), 고피쉬 한자 7급 2 (분홍색).'};
 const a=lookup(current,'gofish-hanja-1'),b=lookup(current,'gofish-hanja-2'),n=lookup(current,'neofix');
 const update=same(a,first)&&same(b,second)?{before:a,after:merged}:null;
 const remove=[];
 if((update||same(a,merged))&&same(b,second))remove.push(b);
 if(same(n,neofix))remove.push(n);
 const games=current.filter(g=>!remove.some(r=>r.id===g.id)).map(g=>update&&g.id===a.id?merged:g);
 return {games,update,remove};
}
