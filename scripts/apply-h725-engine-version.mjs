import fs from 'node:fs';

const engineFile='src/sim/engine.ts';
const saveFile='src/sim/save.ts';
let engine=fs.readFileSync(engineFile,'utf8').replace(/^\uFEFF/,'');
let save=fs.readFileSync(saveFile,'utf8').replace(/^\uFEFF/,'');
const escapeRegExp=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const replaceSymbol=(text,name,replacement)=>text.replace(new RegExp(`\\b${escapeRegExp(name)}\\b`,'g'),replacement);
const current="export const ENGINE_VERSION = 'growth-0.74.0';";
if(!engine.includes(current)||!engine.includes("import * as v73 from './engine-v73';"))throw new Error('Expected active .74 engine and frozen v73 import');
const aliasPattern=/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g;
const names=[...engine.matchAll(aliasPattern)].map(match=>match[1]);
if(names.length!==61||names[0]!=='PREVIOUS_ENGINE_VERSION'||names.at(-1)!=='PREVIOUS_SIXTY_FIRST_ENGINE_VERSION')throw new Error(`Unexpected H724 aliases: ${names.length}`);
for(const name of names){
  const count=(save.match(new RegExp(`\\b${escapeRegExp(name)}\\b`,'g'))??[]).length;
  if(count<3)throw new Error(`Expected save import/schema/error references for ${name}, found ${count}`);
}

const shifted=[...names.slice(1),'PREVIOUS_SIXTY_SECOND_ENGINE_VERSION'];
for(let i=0;i<names.length;i++){
  const token=`__H725_ALIAS_${i}__`;
  engine=replaceSymbol(engine,names[i],token);
  save=replaceSymbol(save,names[i],token);
}
for(let i=0;i<names.length;i++){
  const token=`__H725_ALIAS_${i}__`;
  engine=engine.replaceAll(token,shifted[i]);
  save=save.replaceAll(token,shifted[i]);
}

engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.75.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.74.0';");
engine=engine.replace("import * as v73 from './engine-v73';","import * as v73 from './engine-v73';\nimport * as v74 from './engine-v74';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v73.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v74.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v73.resources(s as v73.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v74.resources(s as v74.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v73.choiceReason(s as v73.State,c as v73.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v74.choiceReason(s as v74.State,c as v74.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v73.command(session as v73.Session,input as v73.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v74.command(session as v74.Session,input as v74.Command);"],
];
for(const [oldRoute,newRoute] of routes){
  if(!engine.includes(oldRoute))throw new Error(`Missing expected shifted route: ${oldRoute}`);
  engine=engine.replace(oldRoute,newRoute+oldRoute);
}

const savePatches=[
  ['ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['/ ${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}','/ ${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}'],
];
for(const [before,after] of savePatches){
  const count=save.split(before).length-1;
  if(count!==1)throw new Error(`Expected one save patch anchor, found ${count}: ${before.slice(0,80)}`);
  save=save.replace(before,after);
}

fs.writeFileSync(engineFile,engine,'utf8');
fs.writeFileSync(saveFile,save,'utf8');
for(const packageFile of ['package.json','package-lock.json']){
  const json=JSON.parse(fs.readFileSync(packageFile,'utf8'));
  if(json.version!=='0.74.0')throw new Error(`Unexpected ${packageFile} version ${json.version}`);
  json.version='0.75.0';
  if(packageFile==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.75.0';
  fs.writeFileSync(packageFile,JSON.stringify(json,null,2)+'\n','utf8');
}
console.log('H725 engine/package version set to .75; frozen .74 receives all four dispatcher routes; save schema retains .74 through .13.');
