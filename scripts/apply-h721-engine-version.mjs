import fs from 'node:fs';

const file='src/sim/engine.ts';
let source=fs.readFileSync(file,'utf8');
const bom=source.charCodeAt(0)===0xfeff;
source=source.replace(/^\uFEFF/,'');
const current='export const ENGINE_VERSION = \'growth-0.70.0\';';
if(!source.includes(current)){
  if(source.includes("export const ENGINE_VERSION = 'growth-0.71.0';")&&source.includes("return v70.create(config)")){
    console.log('H721 engine routing already applied');
    process.exit(0);
  }
  throw new Error('Expected active growth-0.70.0 engine before H721 version update');
}

const declarationPattern=/export const (PREVIOUS(?:_[A-Z]+)*_ENGINE_VERSION) = 'growth-0\.\d+\.0';/g;
const names=[...source.matchAll(declarationPattern)].map(match=>match[1]);
if(names.length!==57||names[0]!=='PREVIOUS_ENGINE_VERSION'||names.at(-1)!=='PREVIOUS_FIFTY_SEVENTH_ENGINE_VERSION'){
  throw new Error(`Unexpected legacy version alias inventory: ${names.length}`);
}
const shifted=[...names.slice(1),'PREVIOUS_FIFTY_EIGHTH_ENGINE_VERSION'];
for(let i=0;i<names.length;i++)source=source.replaceAll(names[i],`__H721_VERSION_ALIAS_${i}__`);
for(let i=0;i<names.length;i++)source=source.replaceAll(`__H721_VERSION_ALIAS_${i}__`,shifted[i]);
source=source.replace(current,"export const ENGINE_VERSION = 'growth-0.71.0';\nexport const PREVIOUS_ENGINE_VERSION = 'growth-0.70.0';");

const anchor="import * as v69 from './engine-v69';";
if(!source.includes(anchor))throw new Error('Could not find legacy engine import anchor');
source=source.replace(anchor,anchor+"\nimport * as v70 from './engine-v70';");
const routes=[
  ["if(version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v69.create(config);","if(version===PREVIOUS_ENGINE_VERSION)return v70.create(config);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v69.resources(s as v69.State);","if(s.version===PREVIOUS_ENGINE_VERSION)return v70.resources(s as v70.State);"],
  ["if(s.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v69.choiceReason(s as v69.State,c as v69.Choice);","if(s.version===PREVIOUS_ENGINE_VERSION)return v70.choiceReason(s as v70.State,c as v70.Choice);"],
  ["if(session.state.version===PREVIOUS_PREVIOUS_ENGINE_VERSION)return v69.command(session as v69.Session,input as v69.Command)","if(session.state.version===PREVIOUS_ENGINE_VERSION)return v70.command(session as v70.Session,input as v70.Command);"],
];
for(const [oldRoute,newRoute] of routes){
  if(!source.includes(oldRoute))throw new Error(`Missing expected H720 route: ${oldRoute}`);
  source=source.replace(oldRoute,newRoute+oldRoute);
}
fs.writeFileSync(file,(bom?'\uFEFF':'')+source,'utf8');
console.log(`H721 engine route updated; ${names.length+1} legacy aliases now span growth-0.70.0 through growth-0.13.0`);
