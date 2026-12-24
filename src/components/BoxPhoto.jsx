import {useState} from 'react';
import {Link} from 'react-router-dom';
import {boxImages} from '../data/boxImages.js';
export default function BoxPhoto({game}){
 const reference=boxImages[game.id];
 const url=game.image||(reference?.localImage ? import.meta.env.BASE_URL+reference.localImage : reference?.image);
 const [failed,setFailed]=useState('');
 const available=url&&failed!==url;
 return <div className="product-photo">
 {available?<img className="product-box-image" src={url} alt={game.title+' '+(game.image?'소장 사진':'제품 패키지')} referrerPolicy="no-referrer" onError={()=>setFailed(url)}/>:<div className="photo-unavailable" role="status"><strong>{url?'제품 사진을 불러오지 못했습니다.':'제품 사진 미등록'}</strong><p>{game.title}</p><Link to={'/games/'+game.id+'/edit'}>소장 사진 추가</Link></div>}
 {game.image?<p className="art-caption">직접 등록한 소장 사진</p>:reference?.localImage?<p className="art-caption">{available?'사용자 제공 제품 참고 사진':'사용자 제공 사진을 불러오지 못했습니다.'}</p>:reference?<p className="art-caption">{available?'실물 제품 참고 이미지 · 소장 판본과 다를 수 있습니다.':'제품 정보 출처 · 사진 미확인.'} <a href={reference.url} target="_blank" rel="noreferrer">{available?'이미지 출처':'제품 정보'}</a></p>:null}
 </div>;
}
