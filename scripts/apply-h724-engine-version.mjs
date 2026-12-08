import fs from 'node:fs';

const engineFile='src/sim/engine.ts';
const saveFile='src/sim/save.ts';
let engine=fs.readFileSync(engineFile,'utf8').replace(/^\uFEFF/,'');
let save=fs.readFileSync(saveFile,'utf8').replace(/^\uFEFF/,'');
const escapeRegExp=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const replaceSymbol=(text,name,replacement)=>text.replace(new RegExp(`\\b${escapeRegExp(name)}\\b`,'g'),replacement);
const current="export const ENGINE_VERSION = 'growth-0.73.0';";
if(!engine.includes(current)||!engine.includes("import * as v72 from './engine-v72';"))throw new Error('Expected active .73 engine and frozen v72 import');
if(!save.includes('PREVIOUS_SIXTIETH_ENGINE_VERSION'))throw new Error('Expected save allowlist through the frozen .13 alias');

const aliasPattern=/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g;
const names=[...engine.matchAll(aliasPattern)].map(match=>match[1]);
if(names.length!==60||names[0]!=='PREVIOUS_ENGINE_VERSION'||names.at(-1)!=='PREVIOUS_SIXTIETH_ENGINE_VERSION')throw new Error(`Unexpected H723 aliases: ${names.length}`);
for(const name of names){
  const count=(save.match(new RegExp(`\\b${escapeRegExp(name)}\\b`,'g'))??[]).length;
  if(count<3)throw new Error(`Expected save import/schema/error references for ${name}, found ${count}`);
}

const shifted=[...names.slice(1),'PREVIOUS_SIXTY_FIRST_ENGINE_VERSION'];
for(let i=0;i<names.length;i++){
  const token=`__H724_ALIAS_${i}__`;
  engine=replaceSymbol(engine,names[i],token);
  save=replaceSymbol(save,names[i],token);
}
for(let i=0;i<names.length;i++){
  const token=`__H724_ALIAS_${i}__`;
  engine=engine.replaceAll(token,shifted[i]);
  save=save.replaceAll(token,shifted[i]);
}

engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.74.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.73.0';");
engine=engine.replace("import * as v72 from './engine-v72';","import * as v72 from './engine-v72';\nimport * as v73 from './engine-v73';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v72.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v73.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v72.resources(s as v72.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v73.resources(s as v73.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v72.choiceReason(s as v72.State,c as v72.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v73.choiceReason(s as v73.State,c as v73.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v72.command(session as v72.Session,input as v72.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v73.command(session as v73.Session,input as v73.Command);"],
];
for(const [oldRoute,newRoute] of routes){
  if(!engine.includes(oldRoute))throw new Error(`Missing expected shifted route: ${oldRoute}`);
  engine=engine.replace(oldRoute,newRoute+oldRoute);
}

fs.writeFileSync(engineFile,engine,'utf8');
fs.writeFileSync(saveFile,save,'utf8');
for(const packageFile of ['package.json','package-lock.json']){
  const json=JSON.parse(fs.readFileSync(packageFile,'utf8'));
  if(json.version!=='0.73.0')throw new Error(`Unexpected ${packageFile} version ${json.version}`);
  json.version='0.74.0';
  if(packageFile==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.74.0';
  fs.writeFileSync(packageFile,JSON.stringify(json,null,2)+'\n','utf8');
}
console.log('H724 engine/package version set to .74; frozen .73 receives all four active dispatcher routes; aliases now retain .73 through .13.');
