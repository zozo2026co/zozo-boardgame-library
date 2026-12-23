import {useState} from 'react';
export function StatePanel({status,error,retry,recover,children}){
 const [confirm,setConfirm]=useState(false);
 if(status==='loading')return <div className="state" role="status"><span className="spinner"/> 게임 목록을 불러오는 중입니다.</div>;
 if(status==='error')return <div className="state" role="alert"><h2>목록을 불러올 수 없습니다</h2><p>{error}</p><button className="button" onClick={()=>retry()}>다시 시도</button> {recover&&<button className="button secondary" onClick={()=>setConfirm(!confirm)}>초기 목록 복구</button>}{recover&&confirm&&<div className="confirm"><p>이 브라우저에서 등록하거나 수정한 게임 목록이 초기화됩니다. 복구할까요?</p><button className="button danger" onClick={()=>{setConfirm(false);recover()}}>복구 확인</button> <button className="button secondary" onClick={()=>setConfirm(false)}>취소</button></div>}</div>;
 return children;
}
export function Empty({title='조건에 맞는 게임이 없습니다.',children}){return <div className="state"><h2>{title}</h2>{children}</div>}
