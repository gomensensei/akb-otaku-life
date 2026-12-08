import fs from 'node:fs';

const engineFile='src/sim/engine.ts',saveFile='src/sim/save.ts';
let engine=fs.readFileSync(engineFile,'utf8').replace(/^\uFEFF/,''),save=fs.readFileSync(saveFile,'utf8').replace(/^\uFEFF/,'');
const escape=value=>value.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&');
const replaceSymbol=(text,name,replacement)=>text.replace(new RegExp('\\b'+escape(name)+'\\b','g'),replacement);
const current="export const ENGINE_VERSION = 'growth-0.79.0';";
if(!engine.includes(current)||!engine.includes("import * as v78 from './engine-v78';")||!fs.existsSync('src/sim/engine-v79.ts')||!fs.existsSync('src/sim/akb-life-v79.ts'))throw new Error('Expected .79 frozen snapshot and active engine');
const aliasPattern=/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g;
const names=[...engine.matchAll(aliasPattern)].map(match=>match[1]);
if(names.length!==66||names[0]!=='PREVIOUS_ENGINE_VERSION'||names.at(-1)!=='PREVIOUS_SIXTY_SIXTH_ENGINE_VERSION')throw new Error('Unexpected H730 engine aliases: '+names.length);
for(const name of names){const count=(save.match(new RegExp('\\b'+escape(name)+'\\b','g'))??[]).length;if(count<3)throw new Error('Missing save references for '+name+': '+count);}
const shifted=[...names.slice(1),'PREVIOUS_SIXTY_SEVENTH_ENGINE_VERSION'];
for(let i=0;i<names.length;i++){const token='__H730_ALIAS_'+i+'__';engine=replaceSymbol(engine,names[i],token);save=replaceSymbol(save,names[i],token);}
for(let i=0;i<names.length;i++){const token='__H730_ALIAS_'+i+'__';engine=engine.replaceAll(token,shifted[i]);save=save.replaceAll(token,shifted[i]);}
engine=engine.replace(current,"export const ENGINE_VERSION = 'growth-0.80.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.79.0';");
engine=engine.replace("import * as v78 from './engine-v78';","import * as v78 from './engine-v78';\nimport * as v79 from './engine-v79';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v79.create(config);\n  if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.resources(s as v78.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v79.resources(s as v79.State);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.resources(s as v78.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.choiceReason(s as v78.State,c as v78.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v79.choiceReason(s as v79.State,c as v79.Choice);if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.choiceReason(s as v78.State,c as v78.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.command(session as v78.Session,input as v78.Command);","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v79.command(session as v79.Session,input as v79.Command);if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v78.command(session as v78.Session,input as v78.Command);"],
];
for(const [before,after] of routes){if(!engine.includes(before))throw new Error('Missing .78 route: '+before);engine=engine.replace(before,after);}
const savePatches=[
  ['ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','ENGINE_VERSION, PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_ENGINE_VERSION, PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['engine:z.enum([ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION','engine:z.enum([ENGINE_VERSION,PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_ENGINE_VERSION,PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION'],
  ['/ \${ENGINE_VERSION}、\${PREVIOUS_PREVIOUS_ENGINE_VERSION}、\${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}','/ \${ENGINE_VERSION}、\${PREVIOUS_ENGINE_VERSION}、\${PREVIOUS_PREVIOUS_ENGINE_VERSION}、\${PREVIOUS_PREVIOUS_PREVIOUS_ENGINE_VERSION}'],
];
for(const [before,after] of savePatches){const count=save.split(before).length-1;if(count!==1)throw new Error('Save patch anchor expected once, found '+count);save=save.replace(before,after);}
for(const [file,text]of [[engineFile,engine],[saveFile,save]])fs.writeFileSync(file,text,'utf8');
for(const file of ['package.json','package-lock.json']){const json=JSON.parse(fs.readFileSync(file,'utf8'));if(json.version!=='0.79.0')throw new Error(file+' expected .79.0, got '+json.version);json.version='0.80.0';if(file==='package-lock.json'&&json.packages?.[''])json.packages[''].version='0.80.0';fs.writeFileSync(file,JSON.stringify(json,null,2)+'\n','utf8');}
console.log('H730 engine/package set to .80; frozen .79 receives dispatcher routes and remains in schema 1.');
