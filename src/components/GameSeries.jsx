import {Link} from 'react-router-dom';
import {getOwnedBase,getOwnedExpansions} from '../data/gameSeries.js';

export default function GameSeries({gameId,games}){
  const expansions=getOwnedExpansions(gameId,games);
  const base=getOwnedBase(gameId,games);
  if(!base&&!expansions.length)return null;
  return <section className="game-series" aria-label="본판 및 확장판">
    {base&&<p>본판: <Link to={'/games/'+base.id}>{base.title}</Link></p>}
    {expansions.length>0&&<><h2>보유 확장판 ({expansions.length})</h2>
      <ul>{expansions.map(game=><li key={game.id}><Link to={'/games/'+game.id}>{game.title}</Link>{game.english&&<small>{game.english}</small>}</li>)}</ul>
    </>}
  </section>;
}
