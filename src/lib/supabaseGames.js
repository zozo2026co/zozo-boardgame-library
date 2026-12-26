import {createClient} from '@supabase/supabase-js';
import {isGameList} from './games.js';

export function createGameRepository(url,key){
 if(!url||!key)throw new Error('Supabase 연결 설정이 필요합니다. 관리자에게 문의해 주세요.');
 const client=createClient(url,key);
 let sessionPromise=null;
 function ensureSession(){
  if(!sessionPromise){
   sessionPromise=(async()=>{
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    if(data.session)return data.session;
    const result=await client.auth.signInAnonymously();
    if(result.error)throw result.error;
    if(!result.data.session)throw new Error('게스트 세션을 시작할 수 없습니다.');
    return result.data.session;
   })().finally(()=>{sessionPromise=null;});
  }
  return sessionPromise;
 }
 async function result(query){
  const {data,error}=await query;
  if(error)throw new Error(error.message);
  return data;
 }
 return {
  async ownerId(){return (await ensureSession()).user.id;},
  async initialize(defaults){await ensureSession();await result(client.rpc('zozo_initialize',{p_games:defaults}));},
  async list(){
   await ensureSession();
   const rows=[];
   for(let offset=0;;offset+=500){
    const batch=await result(client.from('zozo_games').select('game').order('sort_order').order('game_id').range(offset,offset+499));
    rows.push(...batch);
    if(batch.length<500)break;
   }
   const games=rows.map(row=>row.game);
   if(!isGameList(games))throw new Error('원격 데이터 형식이 올바르지 않습니다.');
   return games;
  },
  async create(game){await ensureSession();await result(client.from('zozo_games').insert({game_id:game.id,game,sort_order:Date.now()}).select('game').single());},
  async append(games){
   const session=await ensureSession();
   if(!games.length)return;
   const start=Date.now();
   await result(client.from('zozo_games').upsert(games.map((game,i)=>({owner_id:session.user.id,game_id:game.id,game,sort_order:start+i})),{onConflict:'owner_id,game_id',ignoreDuplicates:true}));
  },
  async update(game){await ensureSession();await result(client.from('zozo_games').update({game}).eq('game_id',game.id).select('game').single());},
  async remove(id){await ensureSession();await result(client.from('zozo_games').delete().eq('game_id',id).select('game_id').single());},
  // Match the original JSON as well as the ID to avoid overwriting concurrent edits.
  async updateStock(before,after){await ensureSession();const rows=await result(client.from('zozo_games').update({game:after}).eq('game_id',before.id).eq('game',JSON.stringify(before)).select('game_id'));return rows.length===1;},
  async removeStock(before){await ensureSession();const rows=await result(client.from('zozo_games').delete().eq('game_id',before.id).eq('game',JSON.stringify(before)).select('game_id'));return rows.length===1;},
  async replace(games){await ensureSession();await result(client.rpc('zozo_replace',{p_games:games}));}
 };
}
