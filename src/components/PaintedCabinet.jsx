import {Link} from 'react-router-dom';
import {useState} from 'react';
import GameSpine from './GameSpine.jsx';
import {makePanels} from '../data/paintedLayouts.js';
import {getBoxShape} from '../data/boxProfiles.js';
const pct=(v,n)=>100*v/n+'%';

function Painting({panel}){
 const [overview,setOverview]=useState(false);
 return <><div className="painting-mobile-tools"><button className="text-button" onClick={()=>setOverview(!overview)} aria-pressed={overview}>{overview?'확대해서 보기':'전체 그림 보기'}</button></div><div className={'painting-scroll'+(overview?' overview':'')} tabIndex={0} aria-label="책가도. 좁은 화면에서는 좌우로 움직여 보세요.">
  <div className="painting-canvas">
    <img className="painting-image" src={import.meta.env.BASE_URL+'images/'+panel.artwork} alt={panel.title+' 전통 민화 책가도'} />
    {panel.slots.map(([id,x,y,w,h,tx,ty,tw],i)=>{
      const game=panel.games[i];
      const style={left:pct(x,1536),top:pct(y,1024),width:pct(w,1536),height:pct(h,1024),'--label-x':tx+'%','--label-y':ty+'%','--label-w':tw+'%'};
      const label=<span className="painted-label"><span className="painted-title">{game?.title??'비어 있음'}</span>{game&&<span className="painted-english">{game.english}</span>}</span>;
      return game?<Link key={game.id} className="game-box painted-game" style={style} data-shape={getBoxShape(game)} data-size={game.size} to={'/games/'+game.id} aria-label={game.title+' 상세 보기'}>{label}</Link>:<div key={id} className="painted-vacancy" style={style}>{label}</div>
    })}
  </div>
 </div></>
}
function ExpansionShelf({games,green}){
 const rows=[];
 for(let i=0;i<games.length;i+=5)rows.push(games.slice(i,i+5));
 return <div className={'expansion-cabinet'+(green?' green':'')} aria-label="확장 게임 진열장">{rows.map((row,i)=><div className="expansion-shelf" key={i}>{row.map(game=><GameSpine key={game.id} game={game}/>)}</div>)}</div>;
}
export default function PaintedCabinet({games}){
 const [page,setPage]=useState(0);
 const panels=makePanels(games);
 const count=panels.length;
 const current=Math.min(page,Math.max(0,count-1));
 const panel=panels[current];
 if(!panel)return null;
 return <>
  {panel.artwork?<Painting key={panel.artwork} panel={panel}/>:<ExpansionShelf games={panel.games} green={current%2===1}/>}
  {count>1&&<nav className="painting-pages" aria-label="책가도 페이지"><button className="button secondary compact" disabled={current===0} onClick={()=>setPage(current-1)}>이전 폭</button><span>{current+1} / {count}폭 · {panel.title}</span><button className="button secondary compact" disabled={current===count-1} onClick={()=>setPage(current+1)}>다음 폭</button></nav>}
  {panel.artwork&&<p className="shelf-note mobile-pan">좌우로 움직여 책가도를 감상하세요.</p>}
 </>
}
