import {getGameDetails,getPendingDetails} from '../data/gameDetails.js';
export default function RuleSummary({id,game}){
 const data=getGameDetails(id,game)??getPendingDetails(id);
 if(!data)return <section className="rule-summary" aria-label="게임 기본 정보"><h2>게임 정보와 간단한 룰</h2><p className="rule-note">해당 판본의 인원·연령·시간 및 룰은 아직 확인 중입니다.</p></section>;
 return <section className="rule-summary" aria-label="게임 기본 정보와 간단한 룰">
   <dl className="game-facts">
    <div><dt>인원</dt><dd>{data.players}</dd></div>
    <div><dt>권장 연령</dt><dd>{data.age}</dd></div>
    <div><dt>플레이 시간</dt><dd>{data.duration}</dd></div>
   </dl>
   {(data.publisher||data.year)&&<p className="rule-note">{[data.publisher,data.year].filter(Boolean).join(" · ")} (참고 제품 정보)</p>}
   <h2>간단한 룰</h2>
   {data.pending?<p className="rule-note">소장판 설명서 확인 후 작성할 예정입니다.</p>:<ol className="rule-steps">{data.rules.map((rule,i)=><li key={i}>{rule}</li>)}</ol>}
   {!data.pending&&<p className="rule-note">기본 진행 흐름을 요약한 내용입니다. 세부 규칙은 해당 판본의 설명서를 확인하세요.</p>}
   {data.note&&<p className="rule-note">{data.note}</p>}
   {data.evidenceImage&&<p className="rule-note"><a href={import.meta.env.BASE_URL+data.evidenceImage} target="_blank" rel="noreferrer">소장판 상자 뒷면 · 구성품 및 규칙 사진 보기 ↗</a></p>}
   {data.sources.length>0&&<div className="rule-sources"><span>참고 자료</span>{data.sources.map(s=><a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>)}</div>}
 </section>
}
