import {Link} from 'react-router-dom';
import {categories} from '../lib/games.js';
import {useFilters} from '../hooks/useFilters.js';
import Filters from '../components/Filters.jsx';
import GameSpine from '../components/GameSpine.jsx';
import PaintedCabinet from '../components/PaintedCabinet.jsx';
import {Empty} from '../components/States.jsx';

export default function Shelf({games}){
 const {filters,setFilters,filtered}=useFilters(games);
 const active=Boolean(filters.query.trim()||filters.category||filters.difficulty);
 const sections=categories.filter(category=>games.some(g=>g.category===category));
 return <>
 <section className="minhwa-heading"><div className="minhwa-title"><p className="eyebrow">ZOZO BOARDGAME LIBRARY</p><h1>보드게임 책가도</h1><p>시간을 모으고, 놀이를 간직하다.</p></div><div className="minhwa-heading-action"><span>{games.length}종의 소장품 · {sections.length}개 분류</span><Link className="text-link" to="/games">목록으로 보기 →</Link></div></section>
 <Filters filters={filters} onChange={setFilters}/>
 <p className="result-count" aria-live="polite">{filtered.length}종</p>
 {!filtered.length?<Empty><button className="button secondary" onClick={()=>setFilters({query:'',category:'',difficulty:''})}>필터 초기화</button><Link className="button" to="/games/new">게임 등록</Link></Empty>:active?<div className="filtered-display">{filtered.map(g=><GameSpine key={g.id} game={g}/>)}</div>:<PaintedCabinet games={games}/>}
 <p className="shelf-note">게임 상자를 선택하면 상세 정보를 확인할 수 있습니다.</p>
 </>;
}
