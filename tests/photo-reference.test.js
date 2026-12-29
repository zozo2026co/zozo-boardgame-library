import test from 'node:test';
import assert from 'node:assert/strict';
import {findBoxPhotoReference} from '../src/data/photoReference.js';
import {boxImages} from '../src/data/boxImages.js';
import {expansionBoxImages} from '../src/data/expansionBoxImages.js';
const photo=game=>findBoxPhotoReference(game,boxImages,expansionBoxImages);
test('manual 10th anniversary entry uses the right edition, not the base game',()=>{
 assert.equal(photo({id:'uuid',title:'티켓 투 라이드 10주년 기념판'}),boxImages['ticket-ride-10th']);
 assert.equal(photo({id:'uuid',title:'티켓투라이드',english:'Ticket to Ride'}),undefined);
 assert.equal(photo({id:'uuid',title:'티켓 투 라이드: 유럽 15주년'}),undefined);
});
test('four missing expansion references point to confirmed product sources',()=>{
 for(const id of ['candidate-138','candidate-32','candidate-153']){
  const ref=photo({id});assert.ok(ref?.image?.startsWith('https://'));assert.ok(ref?.url?.startsWith('https://'));
 }
 assert.match(photo({id:'candidate-138'}).image,/image\.yes24\.com/);
 assert.match(photo({id:'candidate-32'}).image,/blueorangegames\.com/);
 assert.equal(photo({id:'candidate-127'}).localImage,'images/products/buffalo-chess.webp');
});

test('Catan uses the owner-provided English edition photo, not the Korean edition',()=>{
 assert.equal(photo({id:'catan'}).localImage,'images/products/catan.webp');
 assert.match(photo({id:'catan'}).source,/The Settlers of Catan/);
 assert.notEqual(photo({id:'catan-junior'}).localImage,'images/products/catan.webp');
});

import fs from 'node:fs';
import {getGameDetails} from '../src/data/gameDetails.js';
test('anniversary, Florence and Tweegles images are local and available',()=>{
 for(const id of ['ticket-ride-10th','princes-florence','tweegles']){const p=photo({id});assert.ok(p.localImage);assert.ok(fs.statSync(new URL('../public/'+p.localImage,import.meta.url)).size>10000);}
 assert.equal(photo({id:'tweegles'}).displayZoom,2.65);
 assert.equal(getGameDetails('manual-id',{title:'티켓 투 라이드 10주년 기념판'}),getGameDetails('ticket-ride-10th'));
 assert.equal(getGameDetails('manual-id',{title:'티켓 투 라이드'}),null);
});

 test('Puerto Rico uses the newly supplied alea Korean edition front cover',()=>{
 const p=photo({id:'puerto-rico'});assert.equal(p.localImage,'images/products/puerto-rico-owned.webp');assert.match(p.source,/한국어 구판/);
 const bytes=fs.readFileSync(new URL('../public/'+p.localImage,import.meta.url));assert.equal(bytes.length,453232);assert.equal(bytes.toString('ascii',8,12),'WEBP');
});
