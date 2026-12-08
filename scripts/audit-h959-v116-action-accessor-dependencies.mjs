import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'output','h959','v116-action-accessor-dependencies-h959.json');
const read=(p)=>fs.readFileSync(path.join(ROOT,p),'utf8');
const hash=(s)=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n').trim(),'utf8').digest('hex');
const check=(id,statement,passed,details)=>({id,statement,passed,details});
const unique=(a)=>[...new Set(a)].sort();

function declaration(text,name){
  const re=new RegExp('^(?:export\\s+)?(?:const|function|type|interface)\\s+'+name+'\\b','m');
  const match=re.exec(text);if(!match)return null;
  const rest=text.slice(match.index+match[0].length);
  const next=/^(?:export\s+)?(?:const|function|type|interface)\s+[A-Za-z_$][\w$]*\b/gm;
  const boundary=next.exec(rest);
  return text.slice(match.index,boundary?match.index+match[0].length+boundary.index:undefined).trim();
}
function importRows(text){
  return [...text.matchAll(/^import\s+.*?from\s+['"]([^'"]+)['"];?\s*$/gm)].map(m=>m[1]);
}
function literalSet(text){
  const values=[...text.matchAll(/'([^']*)'/g)].map(m=>m[1]);
  const templates=[...text.matchAll(/`([^`]*)`/g)].map(m=>m[1]);
  return unique([...values,...templates]);
}
function typeFields(text,name){
  const body=declaration(text,name);if(!body)return [];
  return unique([...body.matchAll(/^  ([A-Za-z_$][\w$]*\??)\s*:/gm)].map(m=>m[1].replace(/\?$/,'')));
}
function actionType(text){
  const start=text.indexOf('export type AkbAction=');
  if(start<0)return null;
  const end=text.indexOf('\nexport const newAkbLife',start);
  return end<0?null:text.slice(start,end);
}
function functionSpan(text,signature,nextSignature){
  const start=text.indexOf(signature);if(start<0)return null;
  const end=text.indexOf(nextSignature,start+signature.length);
  return end<0?text.slice(start):text.slice(start,end);
}
function fallbackTail(text,startMarker,nextSignature){
  const start=text.indexOf(startMarker);if(start<0)return null;
  const end=text.indexOf(nextSignature,start+startMarker.length);
  return end<0?null:text.slice(start,end).trim();
}
function moduleChain(start,end){
  const chain=[],seen=new Set();let name=start;
  while(name&&!seen.has(name)){
    seen.add(name);const file='src/world/'+name+'.ts',text=read(file);
    chain.push({name,file,text});
    const parent=[...text.matchAll(/from\s+['"]\.\/(akb-moments-v\d+)['"]/g)].map(m=>m[1]).find(x=>x!==name);
    if(name===end)break;
    name=parent??null;
  }
  return chain;
}
function activeMomentInheritance(row){
  const text=row.text;
  if(row.name==='akb-moments-v106'){
    return /const moments:\s*AkbMomentV105\[\]\s*=\s*previous\.map\(moment\s*=>/.test(text)
      &&/if\s*\(moment\.id\s*!==\s*'akb-2013-election-final'\)\s*return moment/.test(text)
      &&/return\s*\{\s*\.\.\.moment/.test(text);
  }
  return /export const AKB_MOMENTS[^=]*=\s*\[\.\.\.previous(?:\s*,|\s*\])/.test(text);
}
function audit(){
  const router=read('src/sim/engine.ts');
  const engine116=read('src/sim/engine-v116.ts'),engine124=read('src/sim/engine-v124.ts');
  const engineActive=read('src/sim/engine.ts');
  const life116=read('src/sim/akb-life-v116.ts'),life124=read('src/sim/akb-life-v124.ts');
  const action116=actionType(life116),action124=actionType(life124);
  if(!action116||!action124)throw new Error('AkbAction type declaration boundary not found');
  const oldActions=literalSet(action116),newActions=literalSet(action124);
  const chain=moduleChain('akb-moments-v107','akb-moments-v99');
  const expectedChain=Array.from({length:9},(_,i)=>'akb-moments-v'+(107-i));
  const chainNames=chain.map(x=>x.name);
  const oldReason=declaration(life116,'akbChoiceReason'),newReason=declaration(life124,'akbChoiceReason');
  const helperNames=['memberIsEligible','memberListedForMoment'];
  const helpers=Object.fromEntries(helperNames.map(name=>{
    const oldDecl=declaration(life116,name),newDecl=declaration(life124,name);
    return [name,{oldFound:!!oldDecl,newFound:!!newDecl,oldHash:oldDecl?hash(oldDecl):null,newHash:newDecl?hash(newDecl):null,equal:!!oldDecl&&!!newDecl&&hash(oldDecl)===hash(newDecl)}];
  }));
  const choiceLines=(engine)=>({
    choice:declaration(engine,'Choice'),
    pending:declaration(engine,'Pending'),
  });
  const shape116=choiceLines(engine116),shape124=choiceLines(engine124);
  const imports116=importRows(life116),imports124=importRows(life124);
  const engineImports116=importRows(engine116),engineImports124=importRows(engine124);
  const lifeTypeImport116=imports116.find(x=>x==='./engine'||x==='./engine-v116')??null;
  const lifeTypeImport124=imports124.find(x=>x==='./engine'||x==='./engine-v124')??null;
  const state116=declaration(engine116,'State'),stateActive=declaration(engineActive,'State'),state124=declaration(engine124,'State');
  const stateFields116=typeFields(engine116,'State'),stateFieldsActive=typeFields(engineActive,'State'),stateFields124=typeFields(engine124,'State');
  const sharedTypeComparison=Object.fromEntries(['Choice','Pending','LogEntry'].map(name=>{
    const oldDecl=declaration(engine116,name),routerDecl=declaration(engineActive,name),activeDecl=declaration(engine124,name);
    return [name,{foundInAll:!!oldDecl&&!!routerDecl&&!!activeDecl,equalV116V124:!!oldDecl&&!!activeDecl&&hash(oldDecl)===hash(activeDecl),equalRouterV124:!!routerDecl&&!!activeDecl&&hash(routerDecl)===hash(activeDecl)}];
  }));
  const legacyLifeTypeInventoryOK=!!lifeTypeImport116&&!!lifeTypeImport124&&!!state116&&!!stateActive&&!!state124&&Object.values(sharedTypeComparison).every(x=>x.foundInAll);
  const version='growth-0.116.0';
  const resourcesRouter=functionSpan(router,'export function resources(s:State)','export function household(s:State)')??'';
  const reasonRouter=functionSpan(router,'export function choiceReason(s:State,c:Choice)','export function ' )??'';
  const routeEvidence={
    versionConstant:router.includes("PREVIOUS_GROWTH_116_ENGINE_VERSION = 'growth-0.116.0'"),
    createRoute:new RegExp('version===PREVIOUS_GROWTH_116_ENGINE_VERSION\\)return\\s+v116\\.create').test(router),
    commandRoute:new RegExp('session\\.state\\.version===PREVIOUS_GROWTH_116_ENGINE_VERSION\\)return\\s+v116\\.command').test(router),
    resourcesRoute:new RegExp('s\\.version===PREVIOUS_GROWTH_116_ENGINE_VERSION\\)return\\s+v116\\.resources').test(router),
    choiceReasonRoute:new RegExp('s\\.version===PREVIOUS_GROWTH_116_ENGINE_VERSION\\)return\\s+v116\\.choiceReason').test(router),
    resourcesFallbackEntry:resourcesRouter.includes('export function resources(s:State)')&&resourcesRouter.includes('const years=age(s)')&&resourcesRouter.includes('return {hours,leave:'),
    choiceReasonFallbackEntry:reasonRouter.includes('export function choiceReason(s:State,c:Choice)')&&reasonRouter.includes('const akbReason=akbChoiceReason(s,c);'),
  };
  const fallbackBodies={
    resourcesV116:fallbackTail(engine116,'const years=age(s), month=Number(s.date.slice(5,7));','export function household(s:State)'),
    resourcesRouter:fallbackTail(router,'const years=age(s), month=Number(s.date.slice(5,7));','export function household(s:State)'),
    resourcesV124:fallbackTail(engine124,'const years=age(s), month=Number(s.date.slice(5,7));','export function household(s:State)'),
    choiceReasonV116:fallbackTail(engine116,'const akbReason=akbChoiceReason(s,c);','export function ruleIds()'),
    choiceReasonRouter:fallbackTail(router,'const akbReason=akbChoiceReason(s,c);','export function ruleIds()'),
    choiceReasonV124:fallbackTail(engine124,'const akbReason=akbChoiceReason(s,c);','export function ruleIds()'),
  };
  const fallbackParity={
    resourcesV116Router:!!fallbackBodies.resourcesV116&&!!fallbackBodies.resourcesRouter&&hash(fallbackBodies.resourcesV116)===hash(fallbackBodies.resourcesRouter),
    resourcesV116V124:!!fallbackBodies.resourcesV116&&!!fallbackBodies.resourcesV124&&hash(fallbackBodies.resourcesV116)===hash(fallbackBodies.resourcesV124),
    choiceReasonV116Router:!!fallbackBodies.choiceReasonV116&&!!fallbackBodies.choiceReasonRouter&&hash(fallbackBodies.choiceReasonV116)===hash(fallbackBodies.choiceReasonRouter),
    choiceReasonV116V124:!!fallbackBodies.choiceReasonV116&&!!fallbackBodies.choiceReasonV124&&hash(fallbackBodies.choiceReasonV116)===hash(fallbackBodies.choiceReasonV124),
  };
  const importModules116=unique(imports116),importModules124=unique(imports124);
  const inheritanceRows=chain.filter(x=>x.name!=='akb-moments-v99').map(x=>({module:x.name,inheritsPriorCatalog:activeMomentInheritance(x)}));
  const v116MomentImport=imports116.filter(x=>x.includes('akb-moments-v99'));
  const activeMomentImports=imports124.filter(x=>x.includes('akb-moments-v107'));
  const memberImport116=imports116.find(x=>x.includes('akb-members-v52'))??null;
  const memberImport124=imports124.find(x=>x.includes('akb-members-v52'))??null;
  const jobsImport116=engineImports116.find(x=>x.endsWith('/jobs'))??null;
  const jobsImport124=engineImports124.find(x=>x.endsWith('/jobs'))??null;
  const checks=[
    check('route_inventory','The current version dispatcher contains the .116 create/command route but omits direct resources and choiceReason routes.',routeEvidence.versionConstant&&routeEvidence.createRoute&&routeEvidence.commandRoute&&!routeEvidence.resourcesRoute&&!routeEvidence.choiceReasonRoute,routeEvidence),
    check('fallback_entry_inventory','The active router exposes resources/choiceReason fallback entries that can receive states not handled by a version branch.',routeEvidence.resourcesFallbackEntry&&routeEvidence.choiceReasonFallbackEntry,routeEvidence),
    check('fallback_body_parity','After the omitted version branches, the active router fallback bodies are textually equal to the .116 and .124 versioned implementations for resources and the generic choice-reason tail.',Object.values(fallbackParity).every(Boolean),{fallbackParity,hashes:Object.fromEntries(Object.entries(fallbackBodies).map(([k,v])=>[k,v?hash(v):null]))}),
    check('choice_and_pending_shape','The v116 and active engine Choice and Pending type declarations match textually.',!!shape116.choice&&!!shape124.choice&&!!shape116.pending&&!!shape124.pending&&hash(shape116.choice)===hash(shape124.choice)&&hash(shape116.pending)===hash(shape124.pending),{v116:{choice:shape116.choice,pending:shape116.pending},active:{choice:shape124.choice,pending:shape124.pending}}),
    check('legacy_life_type_dependency_inventory','Both life type-import owners and all three versions of State/Choice/Pending/LogEntry were captured; shape and owner deltas are recorded explicitly.',legacyLifeTypeInventoryOK,{lifeTypeImport116,lifeTypeImport124,stateShapeHashes:{engineV116:state116?hash(state116):null,engineAggregator:stateActive?hash(stateActive):null,engineV124:state124?hash(state124):null},stateFields:{v116:stateFields116,active:stateFieldsActive,v124:stateFields124,activeAdded:stateFieldsActive.filter(x=>!stateFields116.includes(x)),v116Only:stateFields116.filter(x=>!stateFieldsActive.includes(x))},sharedTypeComparison}),
    check('legacy_action_literals','Every literal response/action tag declared by the v116 AkbAction union is also declared by the active union.',oldActions.every(x=>newActions.includes(x)),{v116LiteralCount:oldActions.length,activeLiteralCount:newActions.length,oldOnly:oldActions.filter(x=>!newActions.includes(x)),activeAdded:newActions.filter(x=>!oldActions.includes(x))}),
    check('reason_and_member_helpers','The choice-reason function and the two member eligibility/listing helpers are found in both life versions and have identical normalized source.',!!oldReason&&!!newReason&&hash(oldReason)===hash(newReason)&&Object.values(helpers).every(x=>x.equal),{choiceReason:{foundInV116:!!oldReason,foundInActive:!!newReason,v116Hash:oldReason?hash(oldReason):null,activeHash:newReason?hash(newReason):null,equal:!!oldReason&&!!newReason&&hash(oldReason)===hash(newReason)},helpers}),
    check('shared_member_and_job_imports','v116 and active life use the same explicit member catalog and jobs module imports.',!!memberImport116&&memberImport116===memberImport124&&!!jobsImport116&&jobsImport116===jobsImport124,{memberImport116,memberImport124,jobsImport116,jobsImport124}),
    check('moment_catalog_version_delta','v116 imports moment catalog v99 while active imports v107; v107 ancestry reaches v99 and every intervening source lexically retains the prior catalog (with v106 updating one prior row by map/spread).',v116MomentImport.length===1&&v116MomentImport[0].endsWith('akb-moments-v99')&&activeMomentImports.some(x=>x.endsWith('akb-moments-v107'))&&chainNames.join('|')===expectedChain.join('|')&&inheritanceRows.every(x=>x.inheritsPriorCatalog),{v116MomentImports:v116MomentImport,activeMomentImports,chain:chainNames,inheritanceRows,changedExistingMomentInV106:'akb-2013-election-final'}),
    check('engine_life_binding','The v116 engine imports akb-life-v116 and the active engine imports akb-life-v124.',engine116.includes("from './akb-life-v116'")&&engine124.includes("from './akb-life-v124'"),{v116LifeBinding:engine116.match(/from '\.\/akb-life-v116'/)?.[0]??null,activeLifeBinding:engine124.match(/from '\.\/akb-life-v124'/)?.[0]??null}),
  ];
  const findings=[];
  if(!fallbackParity.resourcesV116Router)findings.push('The .116 resources generic formula differs from the unversioned router fallback source.');
  if(!fallbackParity.choiceReasonV116Router)findings.push('The .116 generic choiceReason tail differs from the unversioned router fallback source.');
  if(state116&&stateActive&&hash(state116)!==hash(stateActive))findings.push('The .116 engine State declaration differs from the unversioned router State declaration.');
  const outcome=checks.every(x=>x.passed)?'PASS_STATIC_V116_ROUTE_DEPENDENCY_INVENTORY':'INCOMPLETE_STATIC_V116_ROUTE_DEPENDENCY_INVENTORY';
  return {batch:'H959',date:'2026-12-01',result:outcome,scope:'Static inventory of growth-0.116 direct version routes, AkbAction and engine type declarations, generic accessor fallback parity, shared AKB helper source, jobs/member imports, and moment catalog ancestry against growth-0.124.',counts:{checks:checks.length,passed:checks.filter(x=>x.passed).length,findings:findings.length,v116ActionLiterals:oldActions.length,activeActionLiterals:newActions.length,activeAddedActionLiterals:newActions.filter(x=>!oldActions.includes(x)).length,momentCatalogVersionsInAncestry:chain.length,interveningMomentModules:inheritanceRows.length},findings,routeEvidence,fallbackBodies:Object.fromEntries(Object.entries(fallbackBodies).map(([k,v])=>[k,v?{sha256:hash(v),length:v.length}:null])),fallbackParity,typeDependency:{lifeTypeImport116,lifeTypeImport124,stateShapeHashes:{engineV116:state116?hash(state116):null,engineAggregator:stateActive?hash(stateActive):null,engineV124:state124?hash(state124):null},stateFields116,stateFieldsActive,stateFields124,sharedTypeComparison},imports:{v116:importModules116,active:importModules124,onlyV116:importModules116.filter(x=>!importModules124.includes(x)),onlyActive:importModules124.filter(x=>!importModules116.includes(x))},actionLiteralDiff:{v116:oldActions,activeOnly:newActions.filter(x=>!oldActions.includes(x))},types:{v116:shape116,active:shape124},reasonAndMemberHelpers:{choiceReasonEqual:!!oldReason&&!!newReason&&hash(oldReason)===hash(newReason),helpers},momentSource:{v116Imports:v116MomentImport,activeImports:activeMomentImports,chain:chainNames,inheritanceRows},checks,interpretation:['The source-level reason helper and member eligibility/listing helpers are textually identical, and the engine Choice/Pending shapes plus declared legacy action literals have no observed static mismatch.','The current router has direct .116 create and command routes, but no direct .116 resources or choiceReason branch. Both generic fallback bodies are compared byte-normalized with the versioned .116 and .124 implementations below; a text match narrows this observation but is not runtime proof.','The v116 life file imports types from the unversioned ./engine aggregator, not ./engine-v116. Its State, Choice, Pending and LogEntry declarations currently match the inspected engine declarations textually; this records the owner edge without claiming assignability or future-proofing.','v116 reads the v99 moment snapshot; active reads v107. The lexical parent chain preserves the prior catalog through the inspected versions, except v106 maps and enriches one existing election result record while retaining the prior row fields. This is a versioned content delta, not proof that every old runtime-produced action is accepted.','No engine, route, UI, save, replay, schema, RNG, member or moment data was changed; no source modules were executed.'],not_verified:['No TypeScript compiler, build, unit/game/browser, save/load or replay run; static declarations do not prove assignability, persisted-action decoding, or live route behavior.','Import and source-preservation checks are lexical and bounded to the visible declarations; dynamic catalog transforms or imported module behavior are not executed/materialized.']};
}
try{
  const report=audit();
  if(process.argv.includes('--run')){
    fs.mkdirSync(path.dirname(OUT),{recursive:true});
    fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    process.stdout.write(report.result+': '+report.counts.passed+'/'+report.counts.checks+'; v116ActionTags='+report.counts.v116ActionLiterals+'; activeOnly='+report.counts.activeAddedActionLiterals+'; momentAncestry='+report.counts.momentCatalogVersionsInAncestry+'.\n');
    for(const row of report.checks.filter(x=>!x.passed))process.stderr.write('FINDING '+row.id+': '+row.statement+'\n');
  }else process.stdout.write('Use --run to write the H959 static dependency inventory.\n');
}catch(error){process.stderr.write('H959 dependency audit failed: '+error.message+'\n');process.exitCode=1;}
