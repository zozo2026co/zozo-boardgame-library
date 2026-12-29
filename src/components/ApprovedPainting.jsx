import {Link} from 'react-router-dom';
import {BoxFace} from './BoxArtwork.jsx';
import {isAnniversaryGame} from '../data/photoReference.js';

const titles=['standing-title','slim-title','vessel-title','sprite-box-caption'];
const imgUrl=name=>import.meta.env.BASE_URL+'images/'+name;
const pct=(v,n)=>100*v/n+'%';
// Reused for decorations and cropped artwork. Data is typed, not raw HTML.
function ArtworkPiece({piece,game,originalTitle}){
 if(typeof piece==='string')return piece;
 const className=piece.className||'';
 const titleNode=titles.some(t=>className.split(' ').includes(t));
 const labelAdjustments={
  'candidate-136':{'--compact-font':'13.4cqw','--compact-width':'64%'},
  'heckmeck':{'--compact-font':'13.4cqw','--compact-width':'61%'},
  'candidate-103':{'--compact-font':'17.3cqw','--compact-width':'68%'}
 };
 const adjustment=titleNode&&className.includes('compact-title')?labelAdjustments[game?.id]:null;
 const props={className,style:adjustment?{...piece.style,...adjustment,width:adjustment['--compact-width']}:piece.style};
 if(piece.tag==='img')return <img {...props} src={imgUrl(piece.image)} alt="" draggable={false}/>;
 const children=game?.id==='candidate-28'&&titleNode&&game.title==='야옹이가 돌돌돌'?<><span className="compact-title-line">야옹이가</span><span className="compact-title-line">돌돌돌</span></>:game?.id==='candidate-32'&&titleNode&&game.title==='닥터 마이크로브'?<><span className="compact-title-line">닥터</span><span className="compact-title-line">마이크로브</span></>:game&&titleNode&&game.title!==originalTitle?game.title:piece.children?.map((child,i)=><ArtworkPiece key={i} piece={child} game={game} originalTitle={originalTitle}/>);
 if(piece.tag==='div')return <div {...props}>{children}</div>;
 return <span {...props} data-template={piece.template} data-color={piece.color}>{children}</span>;
}
export default function ApprovedPainting({panel}){
 return <>
  {panel.decorations?.map((piece,index)=><ArtworkPiece key={index} piece={piece}/>)}
  {panel.placements.map(p=>{
   const style={left:pct(p.x,1536),top:pct(p.y,1024),width:pct(p.w,1536),height:pct(p.h,1024),...p.art?.style};
   const originalTitle=panel.boxes?.find(s=>s.id===p.game.id||s.art===p.art)?.title;
   return <Link key={p.game.id} className="future-box sprite-gallery-box filled draft-box" data-size={p.game.size} data-game={p.game.id} data-panel={panel.title} data-anniversary={panel.title==='쪽빛 동백'&&isAnniversaryGame(p.game)?'true':undefined} style={style} to={'/games/'+p.game.id} aria-label={p.game.title+' 상세 보기'}>
    {p.art?p.art.children.map((child,i)=><ArtworkPiece key={i} piece={child} game={p.game} originalTitle={originalTitle}/>):<BoxFace game={p.visualGame||p.game}/>}
   </Link>
  })}
 </>;
}
