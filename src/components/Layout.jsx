import {NavLink,Link,Outlet} from 'react-router-dom';
import {useEffect,useState} from 'react';
export default function Layout(){
 const [dark,setDark]=useState(()=>{try{return localStorage.getItem('zozo-theme')==='dark'}catch{return false}});
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('zozo-theme',dark?'dark':'light')}catch{}},[dark]);
 return <><header className="topbar"><div className="top-inner"><Link className="brand" to="/"><span className="seal" aria-hidden="true">藏</span><span>ZOZO <small>BOARDGAME LIBRARY</small></span></Link><nav aria-label="주 메뉴"><NavLink end to="/">책가도</NavLink><NavLink to="/games">소장 목록</NavLink><NavLink to="/about">소개</NavLink></nav><div className="top-actions"><button className="theme" onClick={()=>setDark(!dark)} aria-label={dark?'밝은 테마로 전환':'어두운 테마로 전환'}>{dark?'☀':'☾'}</button><Link className="button compact" to="/games/new">+ 게임 등록</Link></div></div></header><main className="container"><Outlet/></main><footer><span>ZOZO · 보드게임 책가도 · {import.meta.env.VITE_DATA_MODE==='local'?'로컬 시험 모드':'Supabase 게스트 컬렉션'}</span><a href="https://zozo2026co.github.io/portfolio/">ZOZO 포트폴리오 ↗</a></footer></>;
}
