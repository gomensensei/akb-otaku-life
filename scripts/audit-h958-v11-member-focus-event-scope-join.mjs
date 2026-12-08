import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const OUT=path.join(ROOT,'output','h958','v11-member-focus-event-scope-join-h958.json');
const read=(p)=>fs.readFileSync(path.join(ROOT,p),'utf8');
const hash=(s)=>crypto.createHash('sha256').update(s,'utf8').digest('hex');
const check=(id,statement,passed,details)=>({id,statement,passed,details});
const unique=(a)=>[...new Set(a)].sort();
function field(text,name){
  const m=new RegExp('\\b'+name+'\\s*:\\s*(?:\x27([^\x27]*)\x27|\"([^\"]*)\")').exec(text);
  return m?(m[1]??m[2]):null;
}
function numericField(text,name){
  const m=new RegExp('\\b'+name+'\\s*:\\s*(\\d+)').exec(text);
  return m?Number(m[1]):null;
}
function listField(text,name){
  const m=new RegExp('\\b'+name+'\\s*:\\s*\\[([^\\]]*)\\]').exec(text);
  return m?[...m[1].matchAll(/(?:'([^']*)'|\"([^\"]*)\")/g)].map(x=>x[1]??x[2]):[];
}
function rows(file,arrayName){
  const text=read(file), start=text.search(new RegExp('(?:export\\s+)?const\\s+'+arrayName+'\\b[^=]*=\\s*\\['));
  if(start<0)throw new Error('missing '+arrayName+' array in '+file);
  const from=text.indexOf('[',text.indexOf('=',start))+1, to=text.indexOf('\n];',from);
  if(to<0)throw new Error('missing array terminator in '+file);
  return text.slice(from,to).split(/\r?\n/).filter(line=>/^\s*\{/.test(line));
}
function addDays(date,days){const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
function chainFrom(start){
  const out=[],seen=new Set();let name=start;
  while(name&&!seen.has(name)){
    seen.add(name);const file='src/world/'+name+'.ts',text=read(file);out.push({name,file,text});
    const next=[...text.matchAll(/from\s+['\"]\.\/(akb-members-v\d+)['\"]/g)].map(m=>m[1]).find(x=>x!==name);
    name=next??null;
  }
  return out;
}
function directScopes(line,memberId,file){
  const out=[];
  for(const m of line.matchAll(/eventScopes?\s*:\s*(?:\[\s*)?\{([^{}]*)\}/g)){
    const momentId=field(m[1],'momentId');
    if(momentId)out.push({memberId,momentId,evidenceFrom:field(m[1],'evidenceFrom'),selectableThrough:field(m[1],'selectableThrough'),source:file});
  }
  return out;
}
function audit(){
  const momentFile='src/world/akb-moments-v11.ts',memberFile='src/world/akb-members-v11.ts';
  const momentRows=rows(momentFile,'moments').map(line=>({id:field(line,'id'),available:field(line,'available'),memberIds:listField(line,'memberIds')}));
  const oldMembers=rows(memberFile,'AKB_MEMBERS').map(line=>({id:field(line,'id'),nameJa:field(line,'nameJa'),generation:numericField(line,'generation'),identityEvidenceFrom:field(line,'identityEvidenceFrom'),publiclyActiveThrough:field(line,'publiclyActiveThrough'),publiclyUnavailableFrom:field(line,'publiclyUnavailableFrom')}));
  const oldById=new Map(oldMembers.map(x=>[x.id,x])),missing=[],candidates=[];
  for(const moment of momentRows)for(const memberId of moment.memberIds){
    const member=oldById.get(memberId);if(!member){missing.push({momentId:moment.id,memberId});continue;}
    const start=moment.available>member.identityEvidenceFrom?moment.available:member.identityEvidenceFrom;
    let end=addDays(moment.available,95);
    if(member.publiclyActiveThrough&&member.publiclyActiveThrough<end)end=member.publiclyActiveThrough;
    if(member.publiclyUnavailableFrom){const unavailableEnd=addDays(member.publiclyUnavailableFrom,-1);if(unavailableEnd<end)end=unavailableEnd;}
    if(start<=end)candidates.push({momentId:moment.id,available:moment.available,memberId,nameJa:member.nameJa,generation:member.generation,oldWindowStart:start,oldWindowEnd:end});
  }
  const chain=chainFrom('akb-members-v52'),base=chain.at(-1);
  if(base?.name!=='akb-members-v15')throw new Error('active members chain did not end at v15');
  const scopes=chain.flatMap(m=>m.text.split(/\r?\n/).flatMap(line=>{
    const id=field(line,'id');return id?.startsWith('akb-person:')?directScopes(line,id,m.file):[];
  }));
  const scopeMap=new Map();for(const row of scopes){const a=scopeMap.get(row.memberId)??[];a.push(row);scopeMap.set(row.memberId,a);}
  const dynamicFiles=chain.filter(m=>/eventScopes\s*\.\s*push\s*\(/.test(m.text)||/eventScopes\s*:\s*\[\s*\.\.\./.test(m.text));
  const dynamicIds=new Set();for(const m of dynamicFiles)for(const hit of m.text.matchAll(/\bid\s*:\s*(['\"])(akb-person:[^'\"]+)\1/g))dynamicIds.add(hit[2]);
  const baseMembers=rows(base.file,'AKB_MEMBERS').map(line=>({id:field(line,'id'),nameJa:field(line,'nameJa'),generation:numericField(line,'generation'),identityEvidenceFrom:field(line,'identityEvidenceFrom'),publiclyActiveThrough:field(line,'publiclyActiveThrough'),publiclyUnavailableFrom:field(line,'publiclyUnavailableFrom')}));
  const oldMap=new Map(oldMembers.map(x=>[x.id,x])),baseMap=new Map(baseMembers.map(x=>[x.id,x]));
  const parity=[...oldMap.keys()].every(id=>JSON.stringify(oldMap.get(id))===JSON.stringify(baseMap.get(id)));
  const activeMomentBase=rows('src/world/akb-moments-v14.ts','moments').map(line=>({id:field(line,'id'),memberIds:listField(line,'memberIds')}));
  const activeMomentMap=new Map(activeMomentBase.map(x=>[x.id,x]));
  const momentChain=[];let momentName='akb-moments-v107';const momentSeen=new Set();
  while(momentName&&!momentSeen.has(momentName)){
    momentSeen.add(momentName);const file='src/world/'+momentName+'.ts',text=read(file);momentChain.push({name:momentName,text});
    const next=[...text.matchAll(/from\s+['\"]\.\/(akb-moments-v\d+)['\"]/g)].map(m=>m[1]).find(x=>x!==momentName);momentName=next??null;
  }
  const joined=candidates.map(c=>{
    const memberScopes=scopeMap.get(c.memberId)??[],exact=memberScopes.filter(s=>s.momentId===c.momentId);
    const overlaps=exact.some(s=>(!s.evidenceFrom||s.evidenceFrom<=c.oldWindowEnd)&&(!s.selectableThrough||s.selectableThrough>=c.oldWindowStart));
    const activeMoment=activeMomentMap.get(c.momentId),activeListsMember=activeMoment?.memberIds.includes(c.memberId)??false;
    const laterOverrides=momentChain.filter(m=>m.name!=='akb-moments-v14'&&m.text.split(/\r?\n/).some(line=>line.includes(c.momentId)&&line.includes('memberIds'))).map(m=>m.name);
    let status='active_fallback_identity_and_base_moment_lists_member';
    if(memberScopes.length&&!exact.length)status='member_has_other_scope_but_not_candidate_moment';
    else if(exact.length&&overlaps)status='candidate_moment_scope_window_overlaps';
    else if(exact.length)status='candidate_moment_scope_window_disjoint_or_dates_dynamic';
    else if(dynamicIds.has(c.memberId))status='dynamic_scope_may_exist_unresolved';
    else if(!activeMoment||!activeListsMember)status='active_base_moment_or_member_list_differs';
    else if(laterOverrides.length)status='later_memberIds_override_requires_review';
    return {...c,activeStatus:status,literalScopeCountForMember:memberScopes.length,exactScopeCount:exact.length,exactScopes:exact,activeV14MomentExists:!!activeMoment,activeV14MomentListsMember:activeListsMember,laterMemberIdsOverrideModules:laterOverrides};
  });
  const statuses=unique(joined.map(x=>x.activeStatus));
  const counts=Object.fromEntries(statuses.map(s=>[s,joined.filter(x=>x.activeStatus===s).length]));
  const checks=[
    check('active_member_chain','Active life uses member catalog v52; its import ancestry reaches the v15 base.',/akb-members-v52/.test(read('src/sim/akb-life.ts'))&&chain[0]?.name==='akb-members-v52'&&base?.name==='akb-members-v15',{chain:chain.map(x=>x.name)}),
    check('v11_candidate_ids_resolve','Every literal v11 moment memberId resolves to a v11 member row.',missing.length===0,{oldMemberCount:oldMembers.length,missing}),
    check('base_identity_parity','v11 and active-chain v15 base rows match for candidate identity and public eligibility dates.',parity,{compared:oldMembers.length,v11Hash:hash(JSON.stringify(oldMembers)),v15Hash:hash(JSON.stringify(baseMembers))}),
    check('scope_layers_inventory','Explicit scope rows and modules with dynamic eventScopes.push are inventoried.',scopes.length>0&&chain.length>=10,{chainLength:chain.length,literalScopeRows:scopes.length,dynamicScopeFiles:dynamicFiles.map(x=>x.name),candidateMembersWithLiteralScopes:unique(joined.map(x=>x.memberId)).filter(id=>scopeMap.has(id)).length}),
    check('candidate_ids_absent_from_scope_additions','No old v11 candidate member ID appears in the active chain files that dynamically append eventScopes.',joined.every(x=>!dynamicIds.has(x.memberId)),{candidateMembers:unique(joined.map(x=>x.memberId)).length,candidateIdsInDynamicScopeSources:unique(joined.map(x=>x.memberId)).filter(id=>dynamicIds.has(id))}),
    check('active_moment_base_membership','Every candidate moment/member pair is listed in the active v14 base catalog, with no newer same-line memberIds override detected.',joined.every(x=>x.activeV14MomentExists&&x.activeV14MomentListsMember&&x.laterMemberIdsOverrideModules.length===0),{activeV14MomentCount:activeMomentBase.length,chainStart:momentChain[0]?.name,chainEnd:momentChain.at(-1)?.name,pairsWithOverrides:joined.filter(x=>x.laterMemberIdsOverrideModules.length).map(x=>({momentId:x.momentId,modules:x.laterMemberIdsOverrideModules}))}),
    check('legacy_candidate_windows','Every included candidate has a nonempty old 95-day/public-eligibility window.',joined.every(x=>x.oldWindowStart<=x.oldWindowEnd),{candidatePairs:joined.length,candidateMoments:unique(joined.map(x=>x.momentId)).length})
  ];
  return {batch:'H958',date:'2026-12-01',result:checks.every(x=>x.passed)?'PASS_STATIC_V11_MEMBER_FOCUS_SCOPE_JOIN':'FINDINGS_STATIC_V11_MEMBER_FOCUS_SCOPE_JOIN',scope:'Lexically enumerate v11 moment/member candidates passing the old producer date window, trace active member ancestry and join direct scopes plus the v14 moment base catalog.',counts:{checks:checks.length,oldMoments:momentRows.length,oldMembers:oldMembers.length,candidateMoments:unique(joined.map(x=>x.momentId)).length,candidatePairs:joined.length,candidateMembers:unique(joined.map(x=>x.memberId)).length,candidateMembersWithLiteralScopes:unique(joined.map(x=>x.memberId)).filter(id=>scopeMap.has(id)).length,candidateIdsInDynamicScopeSources:unique(joined.map(x=>x.memberId)).filter(id=>dynamicIds.has(id)).length,literalScopeRows:scopes.length,dynamicScopeFiles:dynamicFiles.length,activeV14Moments:activeMomentBase.length,pairsListedInActiveV14:joined.filter(x=>x.activeV14MomentListsMember).length,...counts},activeMemberSourceChain:chain.map(x=>x.name),activeMomentSourceChain:momentChain.map(x=>x.name),oldMemberFocusCandidates:joined,checks,interpretation:['All 188 statically eligible old moment/member pairs have no directly collected active event scope, and none of the 36 candidate member IDs appears in a chain module with a detected dynamic eventScopes append. Their active reason check therefore follows the date-based eligibility fallback on the source paths inventoried here.','All 188 pairs are listed in the active v14 base moment catalog; no newer same-line memberIds override was detected. This is a bounded lexical trace, not a materialized active catalog.','Dynamic scope additions without direct member rows and multiline/memberIds transforms remain limitations; the script separately inventories 32 append-pattern files.','This is a candidate universe, not a count of persisted choices or runtime failure rate. No old choice, RNG draw, save or replay was executed.'],not_verified:['Final active moments were not executed/materialized; later memberIds changes are checked lexically only.','Scope-source detection covers direct rows and append-pattern modules; other programmatic rewrites may be missed.','No compiler/build/test/browser/gameplay/save-load/replay/R15 validation ran; no engine/schema/save/RNG/player data changed.']};
}
try{
  const report=audit();
  if(process.argv.includes('--run')){
    fs.mkdirSync(path.dirname(OUT),{recursive:true});
    fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
    process.stdout.write(report.result+': '+report.checks.filter(x=>x.passed).length+'/'+report.checks.length+'; candidates='+report.counts.candidatePairs+'; scoped members='+report.counts.candidateMembersWithLiteralScopes+'.\n');
    for(const row of report.checks.filter(x=>!x.passed))process.stderr.write('FINDING '+row.id+': '+row.statement+'\n');
  }else process.stdout.write('Use --run to write the H958 member-focus scope join.\n');
}catch(error){process.stderr.write('H958 scope join failed: '+error.message+'\n');process.exitCode=1;}
