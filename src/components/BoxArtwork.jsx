import {getBoxTemplate} from '../data/boxArt.js';


export function BoxFace({game}){
 const t=getBoxTemplate(game);
 const [x,y,w,h]=t.rect;
 const [cx,cy,labelWidth]=t.labelAt;
 const [sheetW,sheetH]=t.sheetSize||[1536,1024];
 const spriteUrl=import.meta.env.BASE_URL+'images/'+(t.sprite||'minhwa-box-templates.webp');
 return <span className="sprite-box-face" data-template={t.id} data-color={game.boxColor||'original'} style={{aspectRatio:w+'/'+h}}>
  <img className="sprite-box-sheet" src={spriteUrl} alt="" draggable={false} style={{width:sheetW/w*100+'%',height:sheetH/h*100+'%',left:-x/w*100+'%',top:-y/h*100+'%'}}/>
  <span className="sprite-box-caption" style={{left:cx+'%',top:cy+'%',width:labelWidth+'%'}}>
   <span className="sprite-box-title">{game.title||'게임 제목'}</span>
   {game.english?.trim()&&<span className="sprite-box-english">{game.english}</span>}
  </span>
 </span>
}
export function BoxPreview({game}){
 const t=getBoxTemplate(game),ratio=t.rect[2]/t.rect[3];
 const maxHeight={large:205,medium:170,small:130}[game.size]||170;
 const width=Math.min(290,maxHeight*ratio);
 return <div className="box-design-preview" aria-label="책가도 상자 미리보기">
  <div className="box-preview-shelf">
   <div className="sprite-preview" style={{width}}><BoxFace game={game}/></div>
  </div>
  <p className="box-preview-name">{t.label}</p>
 </div>
}
