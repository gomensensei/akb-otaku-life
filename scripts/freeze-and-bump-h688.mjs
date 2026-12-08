import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const p=(...parts)=>path.join(root,...parts);
const backup=p('output/r15/backups/H688-2026-11-22-prewrite');
const fromVersion='growth-0.38.0',nextVersion='growth-0.39.0';
for(const file of ['src/sim/engine-v38.ts','src/sim/akb-life-v38.ts'])if(fs.existsSync(p(file)))throw new Error(`Freeze target exists; refusing to overwrite ${file}`);
const backupManifest=JSON.parse(fs.readFileSync(p('output/r15/backups/H688-2026-11-22-prewrite/manifest.json'),'utf8'));
if(backupManifest.length!==18)throw new Error('H688 pre-write backup is incomplete.');
let frozenEngine=fs.readFileSync(p('output/r15/backups/H688-2026-11-22-prewrite/src/sim/engine.ts'),'utf8');
let frozenLife=fs.readFileSync(p('output/r15/backups/H688-2026-11-22-prewrite/src/sim/akb-life.ts'),'utf8');
if(!frozenEngine.includes(`export const ENGINE_VERSION = '${fromVersion}'`)||!frozenLife.includes("from '../world/akb-moments-v28';")||!frozenLife.includes("from '../world/akb-members-v27';"))throw new Error('Backup does not contain the expected growth-0.38 / moments-v28 / members-v27 baseline.');
if(frozenLife.split("from './engine';").length-1!==1)throw new Error('Could not identify the frozen engine import exactly once.');
frozenEngine=frozenEngine.replace("from './akb-life';","from './akb-life-v38';");
frozenLife=frozenLife.replace("from './engine';","from './engine-v38';");
fs.writeFileSync(p('src/sim/engine-v38.ts'),frozenEngine,'utf8');
fs.writeFileSync(p('src/sim/akb-life-v38.ts'),frozenLife,'utf8');

const sequence=['PREVIOUS_ENGINE_VERSION','PREVIOUS_PREVIOUS_ENGINE_VERSION','PREVIOUS_THIRD_ENGINE_VERSION','PREVIOUS_FOURTH_ENGINE_VERSION','PREVIOUS_FIFTH_ENGINE_VERSION','PREVIOUS_SIXTH_ENGINE_VERSION','PREVIOUS_SEVENTH_ENGINE_VERSION','PREVIOUS_EIGHTH_ENGINE_VERSION','PREVIOUS_NINTH_ENGINE_VERSION','PREVIOUS_TENTH_ENGINE_VERSION','PREVIOUS_ELEVENTH_ENGINE_VERSION','PREVIOUS_TWELFTH_ENGINE_VERSION','PREVIOUS_THIRTEENTH_ENGINE_VERSION','PREVIOUS_FOURTEENTH_ENGINE_VERSION','PREVIOUS_FIFTEENTH_ENGINE_VERSION','PREVIOUS_SIXTEENTH_ENGINE_VERSION','PREVIOUS_SEVENTEENTH_ENGINE_VERSION','PREVIOUS_EIGHTEENTH_ENGINE_VERSION','PREVIOUS_NINETEENTH_ENGINE_VERSION','PREVIOUS_TWENTIETH_ENGINE_VERSION','PREVIOUS_TWENTY_FIRST_ENGINE_VERSION','PREVIOUS_TWENTY_SECOND_ENGINE_VERSION','PREVIOUS_TWENTY_THIRD_ENGINE_VERSION','PREVIOUS_TWENTY_FOURTH_ENGINE_VERSION','PREVIOUS_TWENTY_FIFTH_ENGINE_VERSION','PREVIOUS_TWENTY_SIXTH_ENGINE_VERSION'];
const rename=new Map(sequence.slice(0,-1).map((name,index)=>[name,sequence[index+1]]));
const shiftNames=value=>value.replace(/\bPREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION\b/g,name=>rename.get(name)??name);
function replaceOnce(value,from,to,label){const count=value.split(from).length-1;if(count!==1)throw new Error(`${label}: expected one match for ${from}, found ${count}`);return value.replace(from,to);}
const read=file=>fs.readFileSync(p(file),'utf8');
const write=(file,value)=>fs.writeFileSync(p(file),value,'utf8');
let engine=shiftNames(read('src/sim/engine.ts'));
engine=replaceOnce(engine,"import * as v37 from './engine-v37';","import * as v37 from './engine-v37';\nimport * as v38 from './engine-v38';",'engine imports');
engine=replaceOnce(engine,"export const AKB_LIFE_VERSION = 'growth-0.12.0';","export const AKB_LIFE_VERSION = 'growth-0.12.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.38.0';",'engine version constants');
engine=replaceOnce(engine,`export const ENGINE_VERSION = '${fromVersion}'`,`export const ENGINE_VERSION = '${nextVersion}'`,'engine current version');
engine=replaceOnce(engine,'  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.create(config);','  if(version===PREVIOUS_ENGINE_VERSION)return v38.create(config);\n  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.create(config);','engine create route');
engine=replaceOnce(engine,'  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.resources(s as v37.State);','  if(s.version===PREVIOUS_ENGINE_VERSION)return v38.resources(s as v38.State);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.resources(s as v37.State);','engine resource route');
engine=replaceOnce(engine,'  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.choiceReason(s as v37.State,c as v37.Choice);','  if(s.version===PREVIOUS_ENGINE_VERSION)return v38.choiceReason(s as v38.State,c as v38.Choice);\n  if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.choiceReason(s as v37.State,c as v37.Choice);','engine choice route');
engine=replaceOnce(engine,'  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.command(session as v37.Session,input as v37.Command);','  if(session.state.version===PREVIOUS_ENGINE_VERSION)return v38.command(session as v38.Session,input as v38.Command);\n  if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v37.command(session as v37.Session,input as v37.Command);','engine command route');
write('src/sim/engine.ts',engine);

let life=read('src/sim/akb-life.ts');
life=replaceOnce(life,"from '../world/akb-moments-v28';","from '../world/akb-moments-v29';",'active moment import');
life=replaceOnce(life,"from '../world/akb-members-v27';","from '../world/akb-members-v28';",'active member import');
write('src/sim/akb-life.ts',life);

let save=shiftNames(read('src/sim/save.ts'));
save=replaceOnce(save,'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','save imports');
save=replaceOnce(save,'engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,','save version allowlist');
save=replaceOnce(save,'目前接受 schema 1 / ${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','目前接受 schema 1 / ${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','save message');
write('src/sim/save.ts',save);

let ui=shiftNames(read('src/ui/main.ts'));
ui=replaceOnce(ui,'ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION,','UI imports');
ui=replaceOnce(ui,'s.version===ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION','s.version===ENGINE_VERSION||s.version===PREVIOUS_ENGINE_VERSION||s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION','UI engine predicate');
ui=replaceOnce(ui,"from '../world/akb-moments-v28';","from '../world/akb-moments-v29';",'UI moment import');
write('src/ui/main.ts',ui);

for(const file of ['package.json','package-lock.json']){
  const value=read(file);
  if(!value.includes('"version": "0.38.0"'))throw new Error(`${file}: expected baseline version 0.38.0 missing.`);
  write(file,value.replaceAll('"version": "0.38.0"','"version": "0.39.0"'));
}
const matrix=JSON.parse(read('config/qa/playable-slice-matrix.json'));
if(matrix.engine_version!==fromVersion)throw new Error(`Matrix expected ${fromVersion}; found ${matrix.engine_version}`);
matrix.engine_version=nextVersion;matrix.updated_at='2026-11-22';
write('config/qa/playable-slice-matrix.json',`${JSON.stringify(matrix,null,2)}\n`);
console.log(JSON.stringify({frozen:['src/sim/engine-v38.ts','src/sim/akb-life-v38.ts'],previous:fromVersion,current:nextVersion,save_schema:1,old_routes_retained_through:'growth-0.13.0',active_moments:'v29',active_members:'v28'},null,2));
