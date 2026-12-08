import fs from 'node:fs';

const engineFile='src/sim/engine.ts';
const saveFile='src/sim/save.ts';
let engine=fs.readFileSync(engineFile,'utf8').replace(/^\uFEFF/,'');
let save=fs.readFileSync(saveFile,'utf8').replace(/^\uFEFF/,'');
const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const replaceSymbol=(text,name,replacement)=>text.replace(new RegExp(`\\b${escape(name)}\\b`,'g'),replacement);
const current="export const ENGINE_VERSION = 'growth-0.76.0';";
if(!engine.includes(current)||!engine.includes("import * as v75 from './engine-v75';")||!fs.existsSync('src/sim/engine-v76.ts')||!fs.existsSync('src/sim/akb-life-v76.ts'))throw new Error('Expected .76 frozen snapshot and active engine');
const aliasPattern=/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g;
const names=[...engine.matchAll(aliasPattern)].map(match=>match[1]);
if(names.length!==63||names[0]!=='PREVIOUS_ENGINE_VERSION'||names.at(-1)!=='PREVIOUS_SIXTY_THIRD_ENGINE_VERSION')throw new Error(`Unexpected H726 aliases: ${names.length}`);
for(const name of names){const count=(save.match(new RegExp(`\\b${escape(name)}\\b`,'g'))??[]).length;if(count<3)throw new Error(`Missing save references for ${name}: ${count}`);}
const shifted=[...names.slice(1),'PREVIOUS_SIXTY_FOURTH_ENGINE_VERSION'];
for(let i=0;i<names.length;i++){const token=`__H727_ALIAS_${i}__`;engine=replaceSymbol(engine,names[i],token);save=replaceSymbol(save,names[i],token);}
for(let i=0;i<names.length;i++){const token=`__H727_ALIAS_${i}__`;engine=engine.replaceAll(token,shifted[i]);save=save.replaceAll(token,shifted[i]);}
engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.77.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.76.0';");
engine=engine.replace("import * as v75 from './engine-v75';","import * as v75 from './engine-v75';\nimport * as v76 from './engine-v76';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v75.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v76.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v75.resources(s as v75.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v76.resources(s as v76.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v75.choiceReason(s as v75.State,c as v75.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v76.choiceReason(s as v76.State,c as v76.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v75.command(session as v75.Session,input as v75.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v76.command(session as v76.Session,input as v76.Command);"],
];
for(const [before,after] of routes){if(!engine.includes(before))throw new Error(`Missing .75 dispatcher route: ${before}`);engine=engine.replace(before,after+before);}
const savePatches=[
  ['ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['/ ${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}','/ ${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}'],
];
for(const [before,after] of savePatches){const count=save.split(before).length-1;if(count!==1)throw new Error(`Save patch anchor ${before.slice(0,60)}: ${count}`);save=save.replace(before,after);}
for(const [file,text] of [[engineFile,engine],[saveFile,save]])fs.writeFileSync(file,text,'utf8');
for(const file of ['package.json','package-lock.json']){const json=JSON.parse(fs.readFileSync(file,'utf8'));if(json.version!=='0.76.0')throw new Error(`${file} expected .76.0, got ${json.version}`);json.version='0.77.0';if(file==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.77.0';fs.writeFileSync(file,JSON.stringify(json,null,2)+'\n','utf8');}
console.log('H727 engine/package set to .77; frozen .76 receives four dispatch routes and remains in schema 1 allowlist.');
