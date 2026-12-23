import {useState} from 'react';
import {Link} from 'react-router-dom';
import {makeBackup,parseBackup,mergeBackup,summarizeBackup,MAX_BACKUP_BYTES} from '../lib/backup.js';

export default function Backup({games,restore}){
 const [busy,setBusy]=useState(false);
 const [incoming,setIncoming]=useState(null),[error,setError]=useState(''),[message,setMessage]=useState('');
 const [confirm,setConfirm]=useState(false),[saved,setSaved]=useState(false),[ack,setAck]=useState(false);
 function download(){
  try{
   const backup=makeBackup(games);
   const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download='ZOZO-games-'+backup.createdAt.slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);setSaved(true);setError('');
   setMessage('백업 파일 저장을 시작했습니다. 다운로드 폴더를 확인해 주세요.');
  }catch(e){setError(e.message);}
 }
 async function readFile(e){
  const file=e.target.files?.[0];
  e.target.value='';setIncoming(null);setConfirm(false);setSaved(false);setAck(false);setError('');setMessage('');
  if(!file)return;
  if(file.size>MAX_BACKUP_BYTES){setError('백업 파일이 너무 큽니다. 12MB 이하의 파일을 선택해 주세요.');return;}
  try{const data=parseBackup(await file.text());setIncoming(data);}catch(e){setError(e.message);}
 }
 async function apply(mode){
  try{
   if(!incoming)return;
   const next=mode==='replace'?incoming.games:mergeBackup(games,incoming.games);
   if(mode==='replace'&&(!confirm||!saved||!ack))return;
   setBusy(true);await restore(next);
   setMessage(mode==='replace'?'백업에 저장된 전체 목록을 복원했습니다.':'기존 데이터는 그대로 두고 새 게임만 추가했습니다.');
   setIncoming(null);setConfirm(false);setSaved(false);setAck(false);setError('');
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 const summary=incoming?summarizeBackup(games,incoming.games):null;
 return <section className="form-page backup-page">
   <Link className="back" to="/games">← 소장 목록</Link>
   <p className="eyebrow">BACKUP & RESTORE</p><h1>자료 백업 및 복원</h1>
   <p className="backup-intro">등록한 보드게임과 소장 사진을 JSON 파일로 저장하거나 다른 컴퓨터로 옮길 수 있습니다. 이 파일에는 현재 소장 데이터가 포함되며, 그림과 웹페이지 소스는 포함되지 않습니다.</p>
   <section className="backup-section"><h2>내보내기</h2><p>현재 소장 목록 {games.length}종을 백업합니다.</p><button className="button" onClick={download}>JSON 백업 저장</button></section>
   <section className="backup-section"><h2>불러오기</h2><label className="field" htmlFor="backup-file">ZOZO JSON 백업 파일<input id="backup-file" type="file" accept=".json,application/json" disabled={busy} onChange={readFile}/></label>
   {incoming&&<div className="backup-preview"><h3>백업 검토</h3><p>백업에 담긴 게임 {incoming.games.length}종 · 현재 {games.length}종</p>
   <dl><div><dt>새로 추가할 게임</dt><dd>{summary.newCount}종</dd></div><div><dt>이미 있는 게임</dt><dd>{summary.existingCount}종</dd></div><div><dt>내용이 다른 기존 게임</dt><dd>{summary.changedCount}종</dd></div><div><dt>백업에 없는 현재 게임</dt><dd>{summary.missingCount}종</dd></div></dl>
   <div className="actions"><button className="button" disabled={busy} onClick={()=>apply('merge')}>{busy?'복원 중…':'새 게임만 추가'}</button><button className="button secondary" onClick={()=>{setConfirm(true);setSaved(false);setAck(false)}}>백업 전체 복원</button></div>
   {confirm&&<div className="confirm"><strong>전체 복원 전 확인</strong><p>현재 목록을 백업 당시의 목록으로 바꿉니다. 수정된 데이터와 새 게임, 소장 사진이 사라질 수 있습니다. 기존 목록을 먼저 다운로드하고 안전한 곳에 저장해 주세요.</p>
    <button className="button secondary" onClick={download}>현재 목록 먼저 백업</button>
    <p><label className="backup-confirm"><input type="checkbox" checked={ack} disabled={!saved} onChange={e=>setAck(e.target.checked)}/> 다운로드 폴더에서 현재 목록의 백업 파일을 확인했습니다.</label></p>
    <div className="actions"><button className="button danger" disabled={busy||!saved||!ack} onClick={()=>apply('replace')}>확인 후 전체 복원</button><button className="button secondary" onClick={()=>setConfirm(false)}>취소</button></div>
   </div>}</div>}
   </section>
   {error&&<p role="alert" className="error">{error}</p>}{message&&<p role="status" className="backup-message">{message}</p>}
 </section>;
}
