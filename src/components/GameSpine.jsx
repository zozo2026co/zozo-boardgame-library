import {Link} from 'react-router-dom';
import {getBoxShape} from '../data/boxProfiles.js';

// Each object is a game box, not a book. No original package artwork is fabricated.
export const displayProfiles = {
 azul: {color:'#e9e5d7',ink:'#234e70',accent:'#356e9b',pattern:'tile'},
 splendor: {color:'#d7ad45',ink:'#423527',accent:'#f6d276',pattern:'gem'},
 carcassonne: {color:'#406a8e',ink:'#fff6df',accent:'#ceb888',pattern:'field'},
 'thats-life': {color:'#91475c',ink:'#fff5cf',accent:'#deb46a',pattern:'trail'},
 alacarte: {color:'#dbc1a0',ink:'#4b3226',accent:'#9f7652',pattern:'check'},
 innovation: {color:'#785247',ink:'#f8e5c7',accent:'#b68a6f',pattern:'field'},
 odin: {color:'#48829f',ink:'#f9edc8',accent:'#9cbbbe',pattern:'wave'},
 agricola: {color:'#d69a42',ink:'#3e472b',accent:'#8e9a53',pattern:'field'},
 'gravity-maze': {color:'#3075a5',ink:'#fff7de',accent:'#8dc9e9',pattern:'grid'},
 architecto: {color:'#315a92',ink:'#f6e7bf',accent:'#719ebf',pattern:'grid'},
 quoridor: {color:'#4e443a',ink:'#f8e7ca',accent:'#a88e65',pattern:'check'},
 dobble: {color:'#e3ba35',ink:'#422959',accent:'#735994',pattern:'dots',tin:true},
 'halli-galli': {color:'#b94238',ink:'#fff3c5',accent:'#e7b749',pattern:'dots'},
 tweegles: {color:'#263d65',ink:'#fff4dd',accent:'#8fbd6c',pattern:'dots',tin:true},
 dixit: {color:'#a97458',ink:'#fff2c9',accent:'#dec29a',pattern:'wave'},
 telestrations: {color:'#3a6299',ink:'#fff1d0',accent:'#bde1e5',pattern:'grid'},
 portrayal: {color:'#415c48',ink:'#fff1d2',accent:'#b6a362',pattern:'check'},
 hanabi: {color:'#263e6b',ink:'#f9e7bf',accent:'#b2a3d2',pattern:'stars',tin:true},
 'penguin-party': {color:'#e9e3d4',ink:'#354d59',accent:'#89a6a5',pattern:'dots'},
 bonanza: {color:'#e3bd37',ink:'#633323',accent:'#a66d42',pattern:'field'},
};
const fallback = game => ({color:game.color,ink:'#fff6df',accent:'#e3ca94',pattern:'plain'});
export default function GameSpine({game, orientation='front'}){
 const p = displayProfiles[game.id] || fallback(game);
 const color = game.color || p.color;
 const rgb = color.match(/[0-9a-f]{2}/gi)?.map(c=>parseInt(c,16)) || [80,60,40];
 const ink = color === p.color && displayProfiles[game.id] ? p.ink : (rgb[0]*.299+rgb[1]*.587+rgb[2]*.114>155?'#35291f':'#fff6df');
 const physicalShape=getBoxShape(game);
 const shape = physicalShape.endsWith('-tin')?'tin':orientation==='stack'?'stack-box':'face-box';
 return <Link className={'game-box '+shape+' '+game.size+' shape-'+physicalShape+' pattern-'+p.pattern+(game.image?' has-photo':'')} style={{'--box-color':color,'--box-ink':ink,'--box-accent':p.accent}} to={'/games/'+game.id} data-shape={physicalShape} aria-label={game.title+' 상세 보기'}>
  <span className="box-face">
   {game.image?<img className="box-photo" src={game.image} alt=""/>:<><span className="box-motif" aria-hidden="true"/><span className="box-title">{game.title}</span><span className="box-english">{game.english}</span></>}
   {game.image&&<span className="photo-title">{game.title}</span>}
  </span>
 </Link>
}
