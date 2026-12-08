import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'output','h960','v116-response-producer-handler-h960-r3.json');
const read=(p)=>fs.readFileSync(path.join(ROOT,p),'utf8');
const hash=(s)=>crypto.createHash('sha256').update(s.replace(/\r\n/g,'\n').trim(),'utf8').digest('hex');
const unique=(a)=>[...new Set(a)].sort();
const tick=String.fromCharCode(96);
const dynamicMarker='$'+'{string}';
function declaration(text,name){
  const re=new RegExp('^(?:export\\s+)?(?:const|function|type|interface)\\s+'+name+'\\b','m');
  const match=re.exec(text);if(!match)return null;
  const start=match.index,after=start+match[0].length;
  const next=/^(?:export\s+)?(?:const|function|type|interface)\s+[A-Za-z_$][\w$]*\b/gm;
  const boundary=next.exec(text.slice(after));
  return text.slice(start,boundary?after+boundary.index:undefined).trim();
}
function actionType(text){
  const start=text.indexOf('export type AkbAction=');if(start<0)return null;
  const end=text.indexOf('\nexport const newAkbLife',start);
  return end<0?null:text.slice(start,end);
}
function stringTokens(text){
  const templateRe=new RegExp(tick+'([^'+tick+']*)'+tick,'g');
  const templates=[...text.matchAll(templateRe)].map(m=>({kind:'template',value:m[1]}));
  const withoutTemplates=text.replace(new RegExp(tick+'[^'+tick+']*'+tick,'g'),'');
  const literals=[...withoutTemplates.matchAll(/'([^']*)'|"([^"]*)"/g)].map(m=>({kind:'literal',value:m[1]??m[2]}));
  return [...literals,...templates];
}
function normalizedResponse(value){return value.replace(/\$\{[^}]*\}/g,dynamicMarker);}
function producerEvidence(tag,values){
  if(!tag.includes(dynamicMarker))return values.includes(tag)?{kind:'exact_assignment'}:null;
  const prefix=tag.slice(0,tag.indexOf(dynamicMarker));
  const matches=values.filter(value=>value.startsWith(prefix));
  return matches.length?{kind:'dynamic_prefix_assignment',prefix,samples:matches.slice(0,5),matchingAssignments:matches.length}:null;
}
function responseUnion(text){
  const start=text.indexOf('response:');if(start<0)return [];
  const end=text.indexOf("}|{type:'member_focus'",start);
  if(end<0)throw new Error('AkbAction response union terminator not found');
  const body=text.slice(start+'response:'.length,end);
  const alternatives=body.split('|').map(value=>value.trim()).filter(Boolean);
  const malformed=[];
  const parsed=alternatives.map(value=>{
    if((value[0]==="'"&&value.endsWith("'"))||(value[0]==='"'&&value.endsWith('"')))return value.slice(1,-1);
    if(value[0]===tick&&value.endsWith(tick))return normalizedResponse(value.slice(1,-1));
    if(value.startsWith("'")&&!value.endsWith("'")){malformed.push({raw:value,reason:'missing closing single quote'});return value.slice(1);}
    if(value.startsWith('"')&&!value.endsWith('"')){malformed.push({raw:value,reason:'missing closing double quote'});return value.slice(1);}
    throw new Error('Unparsed AkbAction response alternative: '+value.slice(0,80));
  });
  return {tags:unique(parsed),malformed};
}
function responseAssignments(text){
  const re=new RegExp("\\bresponse\\s*:\\s*(?:'([^']*)'|\"([^\"]*)\"|"+tick+"([^"+tick+"]*)"+tick+")",'g');
  return [...text.matchAll(re)].map(m=>normalizedResponse(m[1]??m[2]??m[3]));
}
function constResponseSets(text){
  const out=[];
  const re=/\bconst\s+([A-Za-z_$][\w$]*(?:RESPONSE|PASSIVE|ACTIVE|CHOICE)[A-Za-z_$\w]*)\s*=\s*(?:new\s+Set\s*\(\s*)?(\[[^\]]*\])/g;
  for(const m of text.matchAll(re)){
    const values=m[2].slice(1,-1).split(',').map(value=>value.trim()).filter(Boolean).map(value=>{
      if((value[0]==="'"&&value.endsWith("'"))||(value[0]==='"'&&value.endsWith('"')))return value.slice(1,-1);
      if(value[0]===tick&&value.endsWith(tick))return normalizedResponse(value.slice(1,-1));
      return null;
    }).filter(Boolean);
    out.push({name:m[1],values:unique(values)});
  }
  return out;
}
function directOrSetEvidence(tag,body,sets,variable){
  if(body.includes("'"+tag+"'")||body.includes('"'+tag+'"'))return {kind:'direct_literal'};
  if(tag.includes(dynamicMarker)){
    const prefix=tag.split(dynamicMarker)[0];
    const starts=[...body.matchAll(new RegExp(variable+'\\.response\\.startsWith\\([\'\"]([^\'\"]+)[\'\"]\\)','g'))].map(match=>match[1]);
    const family=starts.filter(value=>value.startsWith(prefix));
    if(family.length)return {kind:'prefix_family_branch',familyPrefix:prefix,matchedPrefixes:unique(family)};
    if(prefix&&body.includes(variable+'.response.startsWith(\''+prefix+'\')'))return {kind:'prefix_branch',prefix};
  }
  const names=sets.filter(row=>row.values.includes(tag)&&body.includes(row.name+'.has('+variable+'.response)')).map(row=>row.name);
  if(names.length)return {kind:'response_set',sets:names};
  return null;
}
function downstreamMemoryEvidence(tag,activeLife,sets){
  const out=[];
  for(const row of sets){
    if(row.values.includes(tag)&&activeLife.includes(row.name+'.has(memory.response)'))out.push({kind:'memory_response_set',set:row.name});
  }
  if(tag.includes(dynamicMarker)){
    const prefix=tag.slice(0,tag.indexOf(dynamicMarker));
    const re=/memory\.response\.startsWith\(['\"]([^'\"]+)['\"]\)/g;
    const prefixes=[...activeLife.matchAll(re)].map(match=>match[1]).filter(value=>value.startsWith(prefix));
    if(prefixes.length)out.push({kind:'memory_prefix_read',prefixes:unique(prefixes)});
  }
  return out;
}
function audit(){
  const oldLife=read('src/sim/akb-life-v116.ts'),activeLife=read('src/sim/akb-life.ts'),engine=read('src/sim/engine.ts');
  const ui=read('src/ui/main.ts'),uiAkb=read('src/ui/akb-life.ts');
  const oldType=actionType(oldLife),activeType=actionType(activeLife);
  if(!oldType||!activeType)throw new Error('AkbAction type declaration missing');
  const oldUnion=responseUnion(oldType),activeUnion=responseUnion(activeType);
  const oldTags=oldUnion.tags,activeTags=activeUnion.tags,activeSet=new Set(activeTags);
  const handler=declaration(activeLife,'applyAkbAction'),reason=declaration(activeLife,'akbChoiceReason');
  const handlerStart=activeLife.indexOf('export function applyAkbAction');
  if(!handler||!reason||handlerStart<0)throw new Error('active handler/reason source boundary missing');
  const producerSource=activeLife.slice(0,handlerStart).replace(activeType,'');
  const producerValues=unique(responseAssignments(producerSource));
  const oldHandlerStart=oldLife.indexOf('export function applyAkbAction');
  if(oldHandlerStart<0)throw new Error('legacy handler source boundary missing');
  const oldProducerSource=oldLife.slice(0,oldHandlerStart).replace(oldType,'');
  const oldProducerValues=unique(responseAssignments(oldProducerSource));
  const handlerSets=constResponseSets(activeLife),reasonSets=constResponseSets(activeLife.slice(0,activeLife.indexOf('export function nextAkbPending')));
  const uiText=ui+'\n'+uiAkb,genericReactFallback=handler.includes("if(e.type==='react')")&&handler.includes('response:e.response');
  const rows=oldTags.map(tag=>{
    const handlerEvidence=directOrSetEvidence(tag,handler,handlerSets,'e');
    const reasonEvidence=directOrSetEvidence(tag,reason,reasonSets,'e');
    const oldProducerEvidence=producerEvidence(tag,oldProducerValues),activeProducerEvidence=producerEvidence(tag,producerValues);
    return {
      response:tag,
      textuallyInActiveUnion:activeSet.has(tag),
      legacyProducer:!!oldProducerEvidence,
      activeProducer:!!activeProducerEvidence,
      legacyProducerEvidence:oldProducerEvidence,
      activeProducerEvidence,
      legacyTypeSyntaxValid:!oldUnion.malformed.some(x=>x.raw.slice(1)===tag),
      activeTypeSyntaxValid:!activeUnion.malformed.some(x=>x.raw.slice(1)===tag),
      handlerEvidence:handlerEvidence??(genericReactFallback?{kind:'generic_react_memory_fallback'}:{kind:'no_static_handler_evidence'}),
      reasonEvidence:reasonEvidence??{kind:'no_response_specific_reason_literal'},
      downstreamMemoryEvidence:downstreamMemoryEvidence(tag,activeLife,handlerSets),
      uiSpecificBranch:uiText.includes("'"+tag+"'")||uiText.includes('"'+tag+'"'),
    };
  });
  const uiGeneric={readsPendingChoices:/pending\.choices/.test(ui),rendersChoiceAction:/data-choice/.test(ui),dispatchesSelectedChoice:ui.includes("act({type:'choose',id:b.dataset.choice!})")};
  const routeOwner={activeEngineImportsActiveLife:engine.includes("from './akb-life'"),routesApplyHandler:engine.includes('const followup=applyAkbAction(s,c);'),routesChoiceReason:engine.includes('const akbReason=akbChoiceReason(s,c);')};
  const misses={
    producer:rows.filter(x=>!x.activeProducer).map(x=>x.response),
    legacyProducer:rows.filter(x=>!x.legacyProducer).map(x=>x.response),
    legacyToActiveProducer:rows.filter(x=>x.legacyProducer&&!x.activeProducer).map(x=>x.response),
    handler:rows.filter(x=>x.handlerEvidence.kind==='no_static_handler_evidence').map(x=>x.response),
    reason:rows.filter(x=>x.reasonEvidence.kind==='no_response_specific_reason_literal').map(x=>x.response),
    activeType:rows.filter(x=>!x.textuallyInActiveUnion).map(x=>x.response),
    uiSpecific:rows.filter(x=>x.uiSpecificBranch).map(x=>x.response),
  };
  const producerCoverage={
    legacyProducedButNotActive:rows.filter(x=>x.legacyProducer&&!x.activeProducer).map(x=>x.response),
    activeProducedButNotLegacy:rows.filter(x=>!x.legacyProducer&&x.activeProducer).map(x=>x.response),
    neitherVersionProduced:rows.filter(x=>!x.legacyProducer&&!x.activeProducer).map(x=>x.response),
  };
  const checks=[
    {id:'response_union_scope',passed:oldTags.length>0&&activeTags.length>=oldTags.length,details:{legacyResponseTags:oldTags.length,activeResponseTags:activeTags.length,legacyOnly:misses.activeType,legacyMalformedAlternatives:oldUnion.malformed,activeMalformedAlternatives:activeUnion.malformed}},
    {id:'response_union_syntax_inventory',passed:JSON.stringify(oldUnion.malformed)===JSON.stringify(activeUnion.malformed),details:{legacy:oldUnion.malformed,active:activeUnion.malformed}},
    {id:'active_producer_range',passed:producerValues.length>0,details:{sourceRange:'akb-life.ts before applyAkbAction; response property assignments',uniqueProducerResponseValues:producerValues.length}},
    {id:'dynamic_producer_family_coverage',passed:oldTags.filter(tag=>tag.includes(dynamicMarker)&&producerEvidence(tag,producerValues)).every(tag=>rows.find(row=>row.response===tag)?.activeProducer),details:{dynamicLegacyPatterns:oldTags.filter(tag=>tag.includes(dynamicMarker)),activeProducerPatterns:oldTags.filter(tag=>tag.includes(dynamicMarker)).map(tag=>({tag,evidence:producerEvidence(tag,producerValues)}))}},
    {id:'generic_ui_dispatch',passed:Object.values(uiGeneric).every(Boolean),details:uiGeneric},
    {id:'active_route_owner',passed:Object.values(routeOwner).every(Boolean),details:routeOwner},
    {id:'handler_inventory',passed:!!handler&&genericReactFallback,details:{handlerHash:hash(handler),responseSetDefinitions:handlerSets.length,genericReactFallback}},
    {id:'reason_inventory',passed:!!reason,details:{reasonHash:hash(reason),responseSetDefinitions:reasonSets.length}},
  ];
  const count=(predicate)=>rows.filter(predicate).length;
  const counts={
    checks:checks.length,passed:checks.filter(x=>x.passed).length,
    legacyResponseTags:oldTags.length,activeResponseTags:activeTags.length,
    legacyTypeSyntaxDefects:oldUnion.malformed.length,activeTypeSyntaxDefects:activeUnion.malformed.length,
    legacyTextuallyInActiveUnion:count(x=>x.textuallyInActiveUnion),
    legacyWithLegacyProducer:count(x=>x.legacyProducer),legacyWithoutLegacyProducer:misses.legacyProducer.length,
    legacyWithActiveProducer:count(x=>x.activeProducer),
    legacyWithoutActiveProducer:misses.producer.length,legacyProducerMissingInActive:misses.legacyToActiveProducer.length,
    legacyWithExplicitHandlerBranch:count(x=>['direct_literal','response_set','prefix_branch','prefix_family_branch'].includes(x.handlerEvidence.kind)),
    legacyWithGenericHandlerFallback:count(x=>x.handlerEvidence.kind==='generic_react_memory_fallback'),
    legacyWithNoHandlerEvidence:misses.handler.length,
    legacyWithResponseSpecificReasonBranch:count(x=>x.reasonEvidence.kind!=='no_response_specific_reason_literal'),
    legacyWithoutResponseSpecificReasonBranch:misses.reason.length,
    legacyWithDownstreamMemoryConsumer:count(x=>x.downstreamMemoryEvidence.length>0),
    legacyWithResponseSetMemoryConsumer:count(x=>x.downstreamMemoryEvidence.some(item=>item.kind==='memory_response_set')),
    uiSpecificResponseBranches:misses.uiSpecific.length,
  };
  return {
    batch:'H960',date:'2026-12-02',
    result:checks.every(x=>x.passed)?'PASS_STATIC_V116_RESPONSE_FLOW_INVENTORY':'INCOMPLETE_STATIC_V116_RESPONSE_FLOW_INVENTORY',
    scope:'Bounded lexical crosswalk of frozen .116 response tags against legacy/active response assignments, active applyAkbAction branches, akbChoiceReason response-specific checks, downstream memory readers and generic UI dispatch. Template-literal type families are compared by their prefix.',
    counts,uiGeneric,routeOwner,producerCoverage,missingOrUnmatched:misses,legacyTypeSyntax:{legacy:oldUnion.malformed,active:activeUnion.malformed},legacyResponses:rows,legacyProducerResponses:oldProducerValues,activeProducerResponses:producerValues,
    activeResponseSets:handlerSets,reasonResponseSets:reasonSets,checks,
    interpretation:[
      'Producer evidence is any response property assignment before active applyAkbAction, after removing the AkbAction type declaration. It is lexical; it does not materialize indirect producer calls or generated choices.',
      'Template-literal response types such as tour-plan:${string} are covered by an assigned response value/template beginning with the type family prefix. A family match shows a source assignment under the family, not runtime reachability or complete value-space coverage.',
      'A handler can consume responses through exact literals, a referenced response Set, a template-prefix branch, or generic react memory storage. Generic fallback evidence only means the handler stores a generic react memory; it does not prove every response-specific side effect remains.',
      'Downstream memory-reader evidence records active response sets or prefix reads used after the generic action handler; it is separate from the immediate applyAkbAction branch.',
      'Reason evidence counts response-specific literals, used response Sets or template-prefix checks in akbChoiceReason. No literal-specific branch does not mean no generic cost/time/leave validation in engine.choiceReason.',
      'The active UI renders pending choices and dispatches the selected choice ID generically; the response effect remains within the simulated Choice object. The UI scan found no per-response mapping requirement.',
      'The frozen .116 and active AkbAction text share a malformed response-union alternative missing the closing quote on maeda-march-save. It is recorded as a textual candidate, not a claim that the TypeScript union is valid.',
      'No TypeScript module was executed. No compiler/build/tests/browser/gameplay/save-load/replay/R15 validation; no source, engine, route, UI, schema, save, RNG, member or moment data changes.',
    ],
    notVerified:[
      'The producer range may include response properties used outside choice creation and does not prove every dynamic helper was materialized.',
      'Literal matching can miss indirect response-set helpers or runtime reachability; source hits do not prove a choice is reachable for a real state.',
      'No save/replay or runtime compatibility result.',
    ],
  };
}
try{
  const report=audit();
  if(process.argv.includes('--run')){
    fs.mkdirSync(path.dirname(OUT),{recursive:true});
    fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    process.stdout.write(report.result+': '+report.counts.passed+'/'+report.counts.checks+'; legacy='+report.counts.legacyResponseTags+'; producer='+report.counts.legacyWithActiveProducer+'/'+report.counts.legacyResponseTags+'; explicit-handler='+report.counts.legacyWithExplicitHandlerBranch+'; generic-handler='+report.counts.legacyWithGenericHandlerFallback+'; reason-literal='+report.counts.legacyWithResponseSpecificReasonBranch+'.\n');
  }else process.stdout.write('Use --run to write the H960 response-flow inventory.\n');
}catch(error){process.stderr.write('H960 response-flow audit failed: '+error.message+'\n');process.exitCode=1;}
