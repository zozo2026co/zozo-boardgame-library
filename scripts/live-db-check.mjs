import {createGameRepository} from '../src/lib/supabaseGames.js';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Runs against the configured Supabase project, creating isolated guest sessions.
// Only the temporary game created by this test is removed.
const url=process.env.VITE_SUPABASE_URL, key=process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const games=JSON.parse(readFileSync(new URL('../public/games.json',import.meta.url),'utf8'));
const repo=createGameRepository(url,key);
const id='test-'+crypto.randomUUID();
await repo.initialize(games);
const before=await repo.list();
assert.equal(before.length,132);
console.log('PASS initialize + list: 132');
const temp={...before[0],id,title:'ZOZO 연결 테스트',english:'ZOZO connection test'};
await repo.create(temp);
try {
 assert.equal((await repo.list()).find(g=>g.id===id).title,temp.title);
 console.log('PASS create + read');
 await repo.update({...temp,title:'ZOZO 연결 테스트 수정'});
 assert.equal((await repo.list()).find(g=>g.id===id).title,'ZOZO 연결 테스트 수정');
 console.log('PASS update');
} finally {await repo.remove(id);}
assert.deepEqual(await repo.list(),before);
console.log('PASS delete test record only + preserve 132');
const independent=createGameRepository(url,key);
assert.equal((await independent.list()).length,0);
console.log('PASS guest isolation');
process.exit(0);
