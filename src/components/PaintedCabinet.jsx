import {Link} from 'react-router-dom';
import {useEffect,useRef,useState,useMemo} from 'react';
import GameSpine from './GameSpine.jsx';
import {makePanels,retiredSlots} from '../data/paintedLayouts.js';
import {getBoxShape} from '../data/boxProfiles.js';
import {BoxFace} from './BoxArtwork.jsx';
import ApprovedPainting from './ApprovedPainting.jsx';
import {makeExpandedPanels} from '../data/expandedGallery.js';
import '../approved-gallery.css';
import {futurePlacements} from '../data/futureLayout.js';
const pct=(v,n)=>100*v/n+'%';
const imageUrl=artwork=>import.meta.env.BASE_URL+'images/'+artwork;

function FutureBox({placement,game}){
 const style={left:pct(placement.x,1536),top:pct(placement.y,1024),width:pct(placement.w,1536),height:pct(placement.h,1024)};
 return <Link className="future-box sprite-gallery-box filled" data-size={game.size} style={style} to={'/games/'+game.id} aria-label={game.title+' 상세 보기'}><BoxFace game={game}/></Link>
}
function Painting({panel,zoom,onNavigate}){
 const [status,setStatus]=useState('loading');
 const [retry,setRetry]=useState(0);
 const start=useRef(null);
 const swiped=useRef(0);
 const viewport=useRef(null);
 useEffect(()=>{if(viewport.current){viewport.current.scrollLeft=0;viewport.current.scrollTop=0}},[zoom]);
 function touchStart(e){start.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null}
 function touchEnd(e){
  if(!start.current||zoom||e.touches.length)return;
  const {x,y}=start.current;start.current=null;
  const end=e.changedTouches[0];if(!end)return;
  const dx=end.clientX-x,dy=end.clientY-y;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5){swiped.current=Date.now();onNavigate(dx<0?1:-1)}
 }
 return <div className={'painting-scroll gallery-viewport'+(zoom?' zoomed':' overview')} ref={viewport} tabIndex={0} aria-label={zoom?'확대된 책가도. 위아래와 좌우로 움직여 보세요.':'책가도 전체 그림. 좌우로 밀어 다음 폭을 감상하세요.'} onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchCancel={()=>{start.current=null}} onClickCapture={e=>{if(Date.now()-swiped.current<400){e.preventDefault();e.stopPropagation()}}}>
  <div className={'painting-canvas'+(status==='ready'?' artwork-ready':'')}>
    <img key={retry} className="painting-image" src={imageUrl(panel.artwork)} alt={panel.title+' 전통 민화 책가도'} onLoad={()=>setStatus('ready')} onError={()=>setStatus('error')} draggable={false} />
    {status==='loading'&&<div className="artwork-status" role="status"><span className="spinner"/>작품을 불러오는 중입니다.</div>}
    {status==='error'&&<div className="artwork-status" role="alert">작품을 불러오지 못했습니다.<button className="button secondary" onClick={()=>{setStatus('loading');setRetry(v=>v+1)}}>다시 시도</button></div>}
    {status==='ready'&&panel.future&&!panel.expanded&&futurePlacements(panel).map(({slot,game,...placement})=><FutureBox key={slot.id} placement={placement} game={game}/>)}
    {status==='ready'&&panel.expanded&&<ApprovedPainting panel={panel}/>}
    {status==='ready'&&!panel.future&&panel.slots.map(([id,x,y,w,h,tx,ty,tw],i)=>{
      const game=panel.games[i];
      const style={left:pct(x,1536),top:pct(y,1024),width:pct(w,1536),height:pct(h,1024),'--label-x':tx+'%','--label-y':ty+'%','--label-w':tw+'%'};
      // Preserve the original painted art without a misleading vacancy label after an approved removal.
      if(!game&&retiredSlots[id]&&!panel.games.some(g=>g?.id===id))return null;
      const label=<span className="painted-label"><span className="painted-title">{game?.title??'비어 있음'}</span>{game&&<span className="painted-english">{game.english}</span>}</span>;
      return game?<Link key={game.id} className="game-box painted-game" style={style} data-shape={getBoxShape(game)} data-size={game.size} to={'/games/'+game.id} aria-label={game.title+' 상세 보기'}>{label}</Link>:<div key={id} className="painted-vacancy" style={style}>{label}</div>
    })}
  </div>
 </div>
}
function ExpansionShelf({games,green}){
 const rows=[];
 for(let i=0;i<games.length;i+=5)rows.push(games.slice(i,i+5));
 return <div className={'expansion-cabinet'+(green?' green':'')} aria-label="확장 게임 진열장">{rows.map((row,i)=><div className="expansion-shelf" key={i}>{row.map(game=><GameSpine key={game.id} game={game}/>)}</div>)}</div>;
}
export default function PaintedCabinet({games}){
 const [page,setPage]=useState(0);
 const [zoom,setZoom]=useState(false);
 const panels=useMemo(()=>games.some(g=>g.id.startsWith('candidate-')||['forbidden-city','gravitrax','heckmeck'].includes(g.id))?makeExpandedPanels(games):makePanels(games),[games]);
 const count=panels.length;
 const current=Math.min(page,Math.max(0,count-1));
 const panel=panels[current];
 const previous=panels[current-1]?.artwork;
 const next=panels[current+1]?.artwork;
 useEffect(()=>{
  // Adjacent artwork is cached ahead of a turn; no new artwork is generated.
  const images=[previous,next].filter(Boolean).map(art=>{const img=new Image();img.src=imageUrl(art);return img});
  return ()=>{images.length=0};
 },[previous,next]);
 const navigate=delta=>{setPage(Math.max(0,Math.min(count-1,current+delta)));setZoom(false)};
 if(!panel)return null;
 return <div className="gallery-exhibit">
  <div className="gallery-stage" onKeyDown={e=>{if(e.target!==e.currentTarget||zoom)return;if(e.key==='ArrowLeft'){e.preventDefault();navigate(-1)}if(e.key==='ArrowRight'){e.preventDefault();navigate(1)}}} tabIndex={0} aria-label="작품 전환">
   <button className="gallery-arrow prev" aria-label="이전 폭" disabled={current===0} onClick={()=>navigate(-1)}>‹</button>
   <div className={"gallery-art"+(current>=8?" gallery-korean-only":"")+(current>=9?" gallery-light-labels":"")}>{panel.artwork?<Painting key={panel.artwork} panel={panel} zoom={zoom} onNavigate={navigate}/>:<ExpansionShelf games={panel.games} green={current%2===1}/>}</div>
   <button className="gallery-arrow next" aria-label="다음 폭" disabled={current===count-1} onClick={()=>navigate(1)}>›</button>
  </div>
  <div className="gallery-controls">
   <span className="gallery-position" aria-live="polite">{current+1} / {count}폭 · {panel.title}</span>
   <div className="gallery-dots" aria-label="작품 선택">{panels.map((p,i)=><button key={i} className={i===current?'selected':''} aria-label={'제'+(i+1)+'폭 '+p.title} aria-current={i===current?'true':undefined} onClick={()=>{setPage(i);setZoom(false)}}><span/></button>)}</div>
   {panel.artwork&&<button className="gallery-tool gallery-zoom" aria-pressed={zoom} onClick={()=>setZoom(v=>!v)}><span aria-hidden="true">{zoom?'⤢':'⛶'}</span> {zoom?'전체 그림 보기':'확대해서 보기'}</button>}
  </div>
 </div>
}
