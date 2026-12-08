import fs from 'node:fs';

let engine=fs.readFileSync('src/sim/engine.ts','utf8');
let save=fs.readFileSync('src/sim/save.ts','utf8');
const current="export const ENGINE_VERSION = 'growth-0.82.0';";
if(!engine.includes(current)||!engine.includes("import * as v81 from './engine-v81';")||!fs.existsSync('src/sim/engine-v82.ts')||!fs.existsSync('src/sim/akb-life-v82.ts'))throw new Error('Expected pinned .82 snapshot and active .82 engine.');
const aliases=[...engine.matchAll(/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g)].map(m=>m[1]);
if(aliases.length!==69||aliases[0]!=='PREVIOUS_ENGINE_VERSION'||aliases.at(-1)!=='PREVIOUS_SIXTY_NINTH_ENGINE_VERSION')throw new Error(`Unexpected .82 alias list ${aliases.length}.`);
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const rename=(text,name,to)=>text.replace(new RegExp(`\\b${escape(name)}\\b`,'g'),to);
for(const name of aliases){const token=`__H733_${name}__`;engine=rename(engine,name,token);save=rename(save,name,token);}
const shifted=[...aliases.slice(1),'PREVIOUS_SEVENTIETH_ENGINE_VERSION'];
for(let i=0;i<aliases.length;i++){const token=`__H733_${aliases[i]}__`;engine=engine.replaceAll(token,shifted[i]);save=save.replaceAll(token,shifted[i]);}
engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.83.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.82.0';");
engine=engine.replace("import * as v81 from './engine-v81';","import * as v81 from './engine-v81';\nimport * as v82 from './engine-v82';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v82.create(config);if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.resources(s as v81.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v82.resources(s as v82.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.resources(s as v81.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.choiceReason(s as v81.State,c as v81.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v82.choiceReason(s as v82.State,c as v82.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.choiceReason(s as v81.State,c as v81.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.command(session as v81.Session,input as v81.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v82.command(session as v82.Session,input as v82.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v81.command(session as v81.Session,input as v81.Command);"],
];
for(const [before,after] of routes){if(!engine.includes(before))throw new Error(`Missing shifted .81 route: ${before}`);engine=engine.replace(before,after);}
if(!save.includes('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION'))throw new Error('Expected schema import allowlist after alias shift.');
save=save.replace('ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save=save.replace('engine:z.enum([ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION');
save=save.replace('${ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}','${ENGINE_VERSION}、${PREVIOUS_ENGINE_VERSION}、${PREVIOUS_PREVIOUS_ENGINE_VERSION}');
if(!save.includes('engine:z.enum([ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION'))throw new Error('New .82 version missing from schema allowlist.');
fs.writeFileSync('src/sim/engine.ts',engine,'utf8');
fs.writeFileSync('src/sim/save.ts',save,'utf8');
for(const file of ['package.json','package-lock.json']){const json=JSON.parse(fs.readFileSync(file,'utf8'));if(json.version!=='0.82.0')throw new Error(`${file} expected .82.0, got ${json.version}`);json.version='0.83.0';if(file==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.83.0';fs.writeFileSync(file,JSON.stringify(json,null,2)+'\n','utf8');}
console.log(`Activated .83; .82 now routes to the frozen snapshot; save aliases shifted from ${aliases.length} to ${aliases.length+1}.`);
