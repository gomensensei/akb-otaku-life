import fs from 'node:fs';
import crypto from 'node:crypto';

const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').toUpperCase();
const engineFile='src/sim/engine-v79.ts';
let engine=fs.readFileSync(engineFile,'utf8');
const engineImport="from './akb-life';";
if(engine.split(engineImport).length-1!==1)throw new Error('Expected one v79 engine life import');
engine=engine.replace(engineImport,"from './akb-life-v79';");
fs.writeFileSync(engineFile,engine,'utf8');

const lifeFile='src/sim/akb-life-v79.ts';
let life=fs.readFileSync(lifeFile,'utf8');
const placeholder=/^const TEAM_B_WAITING_RESPONSES=new Set\(\[.*responses\.map.*\]\);$/m;
if(!placeholder.test(life))throw new Error('Frozen v79 H729 response placeholder not found');
life=life.replace(placeholder,"const TEAM_B_WAITING_RESPONSES=new Set(['team-b-waiting-system-read','team-b-waiting-system-compare','team-b-waiting-system-save','team-b-waiting-lineup-read','team-b-waiting-lineup-compare','team-b-waiting-lineup-save','team-b-waiting-opening-recheck','team-b-waiting-opening-reflect','team-b-waiting-opening-save','team-b-waiting-name-read','team-b-waiting-name-compare','team-b-waiting-name-save']);");
fs.writeFileSync(lifeFile,life,'utf8');

const frozenFile='output/h730/prewrite-2026-11-23/frozen-v79-sha256.json';
const frozen=JSON.parse(fs.readFileSync(frozenFile,'utf8'));
for(const row of frozen)row.sha256=hash(row.path);
fs.writeFileSync(frozenFile,JSON.stringify(frozen,null,2)+'\n','utf8');
const correction={id:'H730-v79-snapshot-pinning-correction',date:'2026-11-23',scope:'Compatibility routing correction before activating .80',changes:[
  {path:engineFile,reason:'Route archived growth-0.79.0 engine through its paired akb-life-v79.ts instead of the new active life module.'},
  {path:lifeFile,reason:'Replace the H729-generated response-set template placeholder with the 12 concrete response IDs; the placeholder would fail during module initialization.'},
],frozen_sha256:frozen};
fs.writeFileSync('output/h730/v79-snapshot-pinning-correction.json',JSON.stringify(correction,null,2)+'\n','utf8');
console.log('Pinned .79 engine to .79 life; repaired the frozen response set; updated snapshot hashes.');
