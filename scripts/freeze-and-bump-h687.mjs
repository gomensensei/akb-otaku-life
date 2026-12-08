import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const backup=p('output/r15/backups/H687-2026-11-22-prewrite');
const fromVersion='growth-0.37.0';
const nextVersion='growth-0.38.0';
const frozenEnginePath=p('src/sim/engine-v37.ts');
const frozenLifePath=p('src/sim/akb-life-v37.ts');
if(!fs.existsSync(p('scripts/freeze-and-bump-h686.mjs')))throw new Error('Expected prior versioning workflow is missing.');
if(fs.existsSync(frozenEnginePath)||fs.existsSync(frozenLifePath))throw new Error('A v37 freeze target already exists; stop rather than overwrite it.');
if(!fs.existsSync(p('src/world/akb-moments-v28.ts'))||!fs.existsSync(p('src/world/akb-members-v27.ts')))throw new Error('H687 world catalogs must exist before the version bump.');
const manifest=JSON.parse(fs.readFileSync(p('output/r15/backups/H687-2026-11-22-prewrite/manifest.json'),'utf8'));
if(!manifest.some(row=>row.path==='src/sim/engine.ts')||!manifest.some(row=>row.path==='src/sim/akb-life.ts'))throw new Error('H687 prewrite backup is incomplete.');

let frozenEngine=fs.readFileSync(p('output/r15/backups/H687-2026-11-22-prewrite/src/sim/engine.ts'),'utf8');
let frozenLife=fs.readFileSync(p('output/r15/backups/H687-2026-11-22-prewrite/src/sim/akb-life.ts'),'utf8');
if(!frozenEngine.includes(`export const ENGINE_VERSION = '${fromVersion}'`)||!frozenLife.includes("from '../world/akb-moments-v27';")||!frozenLife.includes("from '../world/akb-members-v26';"))throw new Error('Backup does not capture the expected growth-0.37 / moments-v27 / members-v26 baseline.');
if(frozenLife.split("from './engine';").length-1!==1)throw new Error('Could not identify the baseline engine type import exactly once.');
frozenEngine=frozenEngine.replace("from './akb-life';","from './akb-life-v37';");
frozenLife=frozenLife.replace("from './engine';","from './engine-v37';");
fs.writeFileSync(frozenEnginePath,frozenEngine,'utf8');
fs.writeFileSync(frozenLifePath,frozenLife,'utf8');

const sequence=['PREVIOUS_ENGINE_VERSION','PREVIOUS_PREVIOUS_ENGINE_VERSION','PREVIOUS_THIRD_ENGINE_VERSION','PREVIOUS_FOURTH_ENGINE_VERSION','PREVIOUS_FIFTH_ENGINE_VERSION','PREVIOUS_SIXTH_ENGINE_VERSION','PREVIOUS_SEVENTH_ENGINE_VERSION','PREVIOUS_EIGHTH_ENGINE_VERSION','PREVIOUS_NINTH_ENGINE_VERSION','PREVIOUS_TENTH_ENGINE_VERSION','PREVIOUS_ELEVENTH_ENGINE_VERSION','PREVIOUS_TWELFTH_ENGINE_VERSION','PREVIOUS_THIRTEENTH_ENGINE_VERSION','PREVIOUS_FOURTEENTH_ENGINE_VERSION','PREVIOUS_FIFTEENTH_ENGINE_VERSION','PREVIOUS_SIXTEENTH_ENGINE_VERSION','PREVIOUS_SEVENTEENTH_ENGINE_VERSION','PREVIOUS_EIGHTEENTH_ENGINE_VERSION','PREVIOUS_NINETEENTH_ENGINE_VERSION','PREVIOUS_TWENTIETH_ENGINE_VERSION','PREVIOUS_TWENTY_FIRST_ENGINE_VERSION','PREVIOUS_TWENTY_SECOND_ENGINE_VERSION','PREVIOUS_TWENTY_THIRD_ENGINE_VERSION','PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION','PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION'];
const rename=new Map(sequence.slice(0,-1).map((name,index)=>[name,sequence[index+1]]));
const shiftNames=text=>text.replace(/\bPREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION\b/g,name=>rename.get(name)??name);
function replaceOnce(text,from,to,file){const count=text.split(from).length-1;if(count!==1)throw new Error(`${file}: expected one ${from}, found ${count}`);return text.replace(from,to);}
function read(relative){return fs.readFileSync(p(relative),'utf8');}
function write(relative,text){fs.writeFileSync(p(relative),text,'utf8');}

let engine=shiftNames(read('src/sim/engine.ts'));
engine=replaceOnce(engine,"import * as v36 from './engine-v36';","import * as v36 from './engine-v36';\nimport * as v37 from './engine-v37';",'engine.ts imports');
engine=replaceOnce(engine,"export const AKB_LIFE_VERSION = 'growth-0.12.0';","export const AKB_LIFE_VERSION = 'growth-0.12.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.37.0';",'engine.ts versions');
engine=replaceOnce(engine,`export const ENGINE_VERSION = '${fromVersion}'`,`export const ENGINE_VERSION = '${nextVersion}'`,'engine.ts current version');
engine=replaceOnce(engine,'  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.create(config);','  if(version===PREVIOUS_ENGINE_VERSION)return v37.create(config);\n  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.create(config);','engine.ts create route');
engine=replaceOnce(engine,'  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.resources(s as v36.State);','  if(s.version===PREVIOUS_ENGINE_VERSION)return v37.resources(s as v37.State);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.resources(s as v36.State);','engine.ts resources route');
engine=replaceOnce(engine,'  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.choiceReason(s as v36.State,c as v36.Choice);','  if(s.version===PREVIOUS_ENGINE_VERSION)return v37.choiceReason(s as v37.State,c as v37.Choice);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.choiceReason(s as v36.State,c as v36.Choice);','engine.ts choice route');
engine=replaceOnce(engine,'  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.command(session as v36.Session,input as v36.Command);','  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v37.command(session as v37.Session,input as v37.Command);\n  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v36.command(session as v36.Session,input as v36.Command);','engine.ts command route');
write('src/sim/engine.ts',engine);

let life=read('src/sim/akb-life.ts');
life=replaceOnce(life,"from '../world/akb-moments-v27';","from '../world/akb-moments-v28';",'active moments import');
life=replaceOnce(life,"from '../world/akb-members-v26';","from '../world/akb-members-v27';",'active member import');
write('src/sim/akb-life.ts',life);

let save=shiftNames(read('src/sim/save.ts'));
save=replaceOnce(save,'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','save imports');
save=replaceOnce(save,'engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,','save allowlist');
save=replaceOnce(save,'目前接受 schema 1 / ${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','目前接受 schema 1 / ${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','save compatibility message');
write('src/sim/save.ts',save);

let ui=shiftNames(read('src/ui/main.ts'));
ui=replaceOnce(ui,'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','main.ts engine imports');
ui=replaceOnce(ui,'s.version===ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION','s.version===ENGINE_VERSION||s.version===PREVIOUS_ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION','main.ts engine predicate');
ui=replaceOnce(ui,"from '../world/akb-moments-v27';","from '../world/akb-moments-v28';",'main.ts active moments');
write('src/ui/main.ts',ui);

for(const relative of ['package.json','package-lock.json']){
  const content=read(relative);
  if(!content.includes('"version": "0.37.0"'))throw new Error(`${relative}: expected baseline version 0.37.0 not found.`);
  write(relative,content.replaceAll('"version": "0.37.0"','"version": "0.38.0"'));
}
const matrixPath=p('config/qa/playable-slice-matrix.json');
const matrix=JSON.parse(read('config/qa/playable-slice-matrix.json'));
if(matrix.engine_version!==fromVersion)throw new Error(`QA matrix expected ${fromVersion}, found ${matrix.engine_version}`);
matrix.engine_version=nextVersion;matrix.updated_at='2026-11-22';
fs.writeFileSync(matrixPath,`${JSON.stringify(matrix,null,2)}\n`,'utf8');
console.log(JSON.stringify({frozen:['src/sim/engine-v37.ts','src/sim/akb-life-v37.ts'],previous:fromVersion,current:nextVersion,save_schema:1,old_routes_retained_through:'growth-0.13.0',active_moments:'v28',active_member_catalogue:'v27'},null,2));
