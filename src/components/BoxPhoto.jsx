import {useState} from 'react';
import {Link} from 'react-router-dom';
import {boxImages} from '../data/boxImages.js';
import {expansionBoxImages} from '../data/expansionBoxImages.js';
import {findBoxPhotoReference,boxPhotoSources,isAnniversaryGame} from '../data/photoReference.js';
import anniversaryPhoto from '../assets/ticket-ride-10th-owned.webp?inline';

// Personal photo always wins; references stay in code so existing remote records
// receive images without migrations or overwriting a user's photo.
function useBoxPhoto(game){
 const reference=findBoxPhotoReference(game,boxImages,expansionBoxImages);
 const referenceUrl=reference?.localImage ? import.meta.env.BASE_URL+reference.localImage : reference?.image;
 const [failed,setFailed]=useState([]);
 const sources=boxPhotoSources(game,referenceUrl);
 const url=(isAnniversaryGame(game)?[anniversaryPhoto,...sources]:sources).find(src=>src&&!failed.includes(src));
 return {url,reference,referenceUrl,personal:Boolean(game.image&&url===game.image),fail:()=>setFailed(old=>[...old,url])};
}
export function BoxThumbnail({game}){
 const {url,fail,referenceUrl,reference,personal}=useBoxPhoto(game);
 const zoom=!personal&&reference?.displayZoom;
 const rotation=!personal&&reference?.displayRotation;
 return <div className={'mini-cover'+(zoom?' product-image-zoom':'')+(rotation?' photo-rotated':'')} style={{'--spine':game.color,'--photo-zoom':zoom||1,'--photo-rotation':(rotation||0)+'deg'}}>
  {url?<img src={url} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={fail}/>:<span className="photo-placeholder">사진<br/>{game.image||referenceUrl?'로드 실패':'미등록'}</span>}
 </div>;
}
export default function BoxPhoto({game}){
 const {url,reference,referenceUrl,personal,fail}=useBoxPhoto(game);
 const zoom=!personal&&reference?.displayZoom;
 const rotation=!personal&&reference?.displayRotation;
 return <div className="product-photo" data-game={game.id}>
 {url?<a className={'product-photo-link'+(zoom?' product-image-zoom':'')+(rotation?' photo-rotated':'')} style={{'--photo-zoom':zoom||1,'--photo-rotation':(rotation||0)+'deg'}} href={url===anniversaryPhoto?referenceUrl:url} target="_blank" rel="noreferrer" aria-label={game.title+' 사진 원본 크기로 보기'}><img className="product-box-image" src={url} alt={game.title+' '+(personal?'소장 사진':'제품 참고 사진')} referrerPolicy="no-referrer" onError={fail}/></a>:<div className="photo-unavailable" role="status"><strong>{game.image||referenceUrl?'제품 사진을 불러오지 못했습니다.':'제품 사진 미등록'}</strong><p>{game.title}</p><Link to={'/games/'+game.id+'/edit'}>소장 사진 추가</Link></div>}
 {personal?<p className="art-caption">직접 등록한 소장 사진</p>:reference?.localImage&&!reference.url?<p className="art-caption">{url?'사용자 제공 제품 참고 사진':'사용자 제공 사진을 불러오지 못했습니다.'}</p>:reference?<p className="art-caption">{url?'실물 제품 참고 이미지 · 소장 판본과 다를 수 있습니다.':'제품 정보 출처 · 사진 미확인.'} <a href={reference.url} target="_blank" rel="noreferrer">{url?'이미지 출처':'제품 정보'}</a></p>:null}
 </div>;
}

