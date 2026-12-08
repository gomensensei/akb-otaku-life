import fs from 'node:fs';

let engine=fs.readFileSync('src/sim/engine.ts','utf8');
let save=fs.readFileSync('src/sim/save.ts','utf8');
const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const replaceSymbol=(text,name,replacement)=>text.replace(new RegExp('\\b'+escape(name)+'\\b','g'),replacement);
const current="export const ENGINE_VERSION = 'growth-0.80.0';";
if(!engine.includes(current)||!engine.includes("import * as v79 from './engine-v79';")||!fs.existsSync('src/sim/engine-v80.ts')||!fs.existsSync('src/sim/akb-life-v80.ts'))throw new Error('Expected pinned .80 snapshot and active .80 engine');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(match=>match[1]);
if(aliases.length!==67||aliases[0]!=='PREVIOUS_ENGINE_VERSION'||aliases.at(-1)!=='PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION')throw new Error('Unexpected H731 alias baseline: '+aliases.length);
for(const name of aliases){const n=(save.match(new RegExp('\\b'+escape(name)+'\\b','g'))??[]).length;if(n<3)throw new Error('Missing save schema references for '+name+': '+n);}
const shifted=[...aliases.slice(1),'PREVIOUS_SIXTY_EIGHTH_ENGINE_VERSION'];
for(let i=0;i<aliases.length;i++){const token=`__H731_ALIAS_${i}__`;engine=replaceSymbol(engine,aliases[i],token);save=replaceSymbol(save,aliases[i],token);}
for(let i=0;i<aliases.length;i++){const token=`__H731_ALIAS_${i}__`;engine=engine.replaceAll(token,shifted[i]);save=save.replaceAll(token,shifted[i]);}
engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.81.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.80.0';");
engine=engine.replace("import * as v79 from './engine-v79';","import * as v79 from './engine-v79';\nimport * as v80 from './engine-v80';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v80.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.resources(s as v79.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v80.resources(s as v80.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.resources(s as v79.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.choiceReason(s as v79.State,c as v79.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v80.choiceReason(s as v80.State,c as v80.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.choiceReason(s as v79.State,c as v79.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.command(session as v79.Session,input as v79.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v80.command(session as v80.Session,input as v80.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v79.command(session as v79.Session,input as v79.Command);"],
];
for(const [before,after] of routes){if(!engine.includes(before))throw new Error('Missing shifted .79 route: '+before);engine=engine.replace(before,after);}
for(const [file,text] of [['src/sim/engine.ts',engine],['src/sim/save.ts',save]])fs.writeFileSync(file,text,'utf8');
for(const file of ['package.json','package-lock.json']){const json=JSON.parse(fs.readFileSync(file,'utf8'));if(json.version!=='0.80.0')throw new Error(file+' expected .80.0, got '+json.version);json.version='0.81.0';if(file==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.81.0';fs.writeFileSync(file,JSON.stringify(json,null,2)+'\n','utf8');}
console.log('Activated .81; .80 and .79 engine dispatchers are preserved in schema 1.');
