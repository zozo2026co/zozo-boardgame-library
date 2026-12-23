import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useFilters} from '../hooks/useFilters.js';
import Filters from '../components/Filters.jsx';
import GameSpine from '../components/GameSpine.jsx';
import PaintedCabinet from '../components/PaintedCabinet.jsx';
import {Empty} from '../components/States.jsx';

export default function Shelf({games}){
 const {filters,setFilters,filtered}=useFilters(games);
 const [searchOpen,setSearchOpen]=useState(false);
 const active=Boolean(filters.query.trim()||filters.category||filters.difficulty);
 const clear=()=>{setFilters({query:'',category:'',difficulty:''});setSearchOpen(false)};
 return <section className="gallery">
  <div className="gallery-heading">
   <div className="gallery-title"><h1>보드게임 책가도</h1><span>{games.length}종의 소장품</span></div>
   <div className="gallery-heading-actions">
    <button className="gallery-tool" aria-expanded={searchOpen} aria-controls="gallery-filters" onClick={()=>setSearchOpen(v=>!v)}><span aria-hidden="true">⌕</span> 검색{searchOpen?' 닫기':''}</button>
    <Link className="gallery-tool gallery-list-link" to="/games">목록으로 보기 <span aria-hidden="true">↗</span></Link>
   </div>
  </div>
  <div id="gallery-filters" hidden={!searchOpen}><Filters filters={filters} onChange={setFilters}/></div>
  {active&&<div className="gallery-results"><span aria-live="polite">{filtered.length}종 검색 결과</span><button className="text-button" onClick={clear}>작품으로 돌아가기</button></div>}
  {active&&!filtered.length?<Empty><button className="button secondary" onClick={clear}>필터 초기화</button><Link className="button" to="/games/new">게임 등록</Link></Empty>:active?<div className="filtered-display">{filtered.map(g=><GameSpine key={g.id} game={g}/>)}</div>:<PaintedCabinet games={games}/>}
 </section>;
}
