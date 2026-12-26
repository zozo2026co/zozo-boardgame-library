// Correct only the legacy stock title; preserve custom edits and all other fields.
const corrections={
 'candidate-60':{before:'인 더 이어 오브 더 드래곤',english:'In the Year of the Dragon',after:'진년'},
 'candidate-51':{before:'헌터 앤 개더러',english:'Jäger und Sammler',after:'사냥꾼과 채집가'},
 'candidate-48':{before:'저츠',english:'Zertz',after:'제르츠'},
 'forbidden-city':{before:'자금성',english:'Forbidden City',after:'자금성',afterEnglish:'Gùgōng'},
 'candidate-41':{before:'플라잉 팬케이크',english:'',after:'플라잉 팬케이크',afterEnglish:'Yummy Yummy Pancake'}
};
export function correctedStockTitle(game){
 const item=corrections[game.id];
 return item&&game.title===item.before&&game.english===item.english?{...game,title:item.after,...(item.afterEnglish?{english:item.afterEnglish}:{})}:game;
}
