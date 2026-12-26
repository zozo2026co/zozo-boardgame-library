import {Routes,Route,Link} from 'react-router-dom';
import Layout from './components/Layout.jsx';
import {StatePanel,Empty} from './components/States.jsx';
import {useGames} from './hooks/useGames.js';
import {useRemoteGames} from './hooks/useRemoteGames.js';
const useCollection=import.meta.env.VITE_DATA_MODE==='local'?useGames:useRemoteGames;
import Shelf from './pages/Shelf.jsx';
import GameList from './pages/GameList.jsx';
import GameDetail from './pages/GameDetail.jsx';
import GameForm from './pages/GameForm.jsx';
import About from './pages/About.jsx';
import Backup from './pages/Backup.jsx';
export default function App(){const store=useCollection();const withData=element=><StatePanel {...store}>{element}</StatePanel>;return <Routes><Route element={<Layout/>}><Route index element={withData(<Shelf games={store.games}/>)}/><Route path="games" element={withData(<GameList games={store.games} importExpansion={store.importExpansion}/>)}/><Route path="games/new" element={withData(<GameForm key="new" games={store.games} save={store.save}/>)}/><Route path="games/:id" element={withData(<GameDetail games={store.games} remove={store.remove}/>)}/><Route path="games/:id/edit" element={withData(<GameForm key="edit" games={store.games} save={store.save} edit/>)}/><Route path="backup" element={withData(<Backup games={store.games} restore={store.restore}/>)}/><Route path="about" element={<About/>}/><Route path="*" element={<Empty title="페이지를 찾을 수 없습니다."><Link className="button" to="/">책가도로 돌아가기</Link></Empty>}/></Route></Routes>}
