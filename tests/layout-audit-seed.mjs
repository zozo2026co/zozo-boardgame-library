import fs from 'node:fs';
import {planCatalogCleanup} from '../src/lib/catalogCleanup.js';
import {planCatalogRevisions} from '../src/lib/catalogRevisions.js';
import {missingExpansion} from '../src/lib/expansion.js';
const g=JSON.parse(fs.readFileSync('public/games.json'));
const e=JSON.parse(fs.readFileSync('public/expansion-games.json'));
const base=planCatalogCleanup(g,g).games;
const all=planCatalogRevisions([...base,...missingExpansion(base,e)]).games;
fs.writeFileSync('/tmp/layout-audit-seed.json',JSON.stringify(all));
