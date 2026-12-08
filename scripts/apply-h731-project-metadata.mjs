import fs from 'node:fs';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const family='akb-2010-tokyo-aki-matsuri-day-one-live-and-nmb-debut';
const sourceIds=['AKB15-S460','AKB15-S461'];
const claimIds=['AKB15-C445','AKB15-C446'];
const momentIds=['akb-2010-tokyo-aki-matsuri-day-one-media-report-2010-10-09','akb-2010-tokyo-aki-matsuri-next-day-report-2010-10-11'];

const sources=read(base+'sources.json');
for(const id of sourceIds){
  const row=sources.find(item=>item.id===id);
  if(!row)throw new Error('Missing H731 source '+id);
  row.retrieved_at='2026-11-23';
  const prefix=id==='AKB15-S460'?'Directly reopened WEBザテレビジョン on 2026-11-23; ':'Directly reopened MANTANWEB on 2026-11-23; ';
  if(!row.observed_via.startsWith(prefix))row.observed_via=prefix+row.observed_via;
}
write(base+'sources.json',sources);

const claims=read(base+'claims.json');
for(const id of claimIds)if(!claims.some(item=>item.id===id))throw new Error('Missing H731 claim '+id);
const events=read(base+'events.json');
const event=events.find(item=>item.id===family);
if(!event||!event.playability.startsWith('research_only'))throw new Error('Keep the central group event research_only; runtime belongs in QA matrices.');

const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json';
const reconciliation=read(reconciliationPath),reserve=reconciliation.remaining_candidate_pool_after_h730;
if(reserve.distinct_event_families!==18||reserve.candidate_member_year_assignment_leads!==50)throw new Error('Unexpected H731 candidate reserve baseline');
reconciliation.candidate_comparison.push(
  {event_family_id:family,source_ids:['AKB15-S456','AKB15-S457','AKB15-S460','AKB15-S461'],fit:'Weather, Beginner pre-release debut and NMB48 first public appearance make a high-color cross-regional fan-news path; the original pre-event official notice URLs returned cache miss in this run, so no ticket or entry rules are modeled.'},
  {event_family_id:'akb-2010-beginner-japan-record-award-excellence-and-2011-callback',source_ids:['AKB15-S1444','AKB15-S1445','AKB15-S1446'],fit:'Strong award-result tension and later-year callback; deferred to avoid stacking another chart/award results slice immediately after H730.'},
  {event_family_id:'akb-2010-oricon-year-end-singles-ranking-beginner-and-heavy-rotation',source_ids:['AKB15-S1450','AKB15-S1451'],fit:'High-confidence annual chart and clear sales metric, but less variety of life choices than an outdoor festival and sister-group debut; defer as an indexed must-include work record.'},
);
reconciliation.selected_h731={
  event_family_id:family,
  event_date_range:'2010-10-09 to 2010-10-11',
  available_dates:momentIds.map(id=>id.slice(-10)),
  source_ids:sourceIds,
  claim_ids:claimIds,
  existing_group_event_rows_reused:1,
  existing_member_event_rows_reused:0,
  central_event_rows_updated:0,
  new_source_rows:0,
  new_claim_rows:0,
  new_group_event_rows:0,
  new_member_event_rows:0,
  new_member_year_rows:0,
  member_year_credit_added:0,
  candidate_family_retired:0,
  candidate_leads_retired:0,
  reason:'Convert an already-indexed and counted 2010 outdoor-event family into two optional dated report encounters. Keep the reserve unchanged because no candidate assignment or uncounted member-year lead was accepted.'
};
reconciliation.remaining_candidate_pool_after_h731={...reserve};
reconciliation.status='bounded_candidate_comparison_and_static_runtime_reconciliation';
reconciliation.runtime_verified=false;
write(reconciliationPath,reconciliation);

const criteria=[
 ['A','Load v71 while retaining all prior moments, including the H730 v70 story.','src/world/akb-moments-v71.ts'],
 ['B','Expose two optional report encounters in date order: 2010-10-09 and 2010-10-11.','src/world/akb-moments-v71.ts'],
 ['C','Link the same-day report to AKB15-S461 and the later recap to AKB15-S460.','src/world/akb-moments-v71.ts'],
 ['D','Distinguish the 2010-10-09 event date from each article publication date.','AKB15-S460; AKB15-S461'],
 ['E','Attribute the about-26,000 two-session figure to the same-day report and mark it as a media estimate.','AKB15-C445; src/sim/akb-life.ts'],
 ['F','Keep the near-downpour description and outdoor venue as contemporary reporting, without making player attendance or injury an outcome.','AKB15-S461; src/sim/akb-life.ts'],
 ['G','Describe Beginner as first performed at the event before its 2010-10-27 single release; do not turn reading into purchase/listening.','AKB15-S461; AKB15-C940'],
 ['H','Attribute the six center-specific choreography versions and the event-day Maeda Atsuko center to the report.','AKB15-S460; AKB15-S461'],
 ['I','Present NMB48 as a sister group from Osaka/Namba and the public trainee presentation as separate from AKB generation membership.','AKB15-C446; src/world/akb-moments-v71.ts'],
 ['J','Keep the contemporaneous 26-person description as a dated media count, not a complete or permanent roster.','AKB15-S460; AKB15-S461'],
 ['K','Attribute the two approximately 13,000-per-session figures in the October 11 recap to WEBザテレビジョン, not ticket scans.','AKB15-S460'],
 ['L','Paraphrase 高橋みなみ’s public press comment with attribution; do not invent member dialogue or private reaction.','AKB15-S460; src/world/akb-moments-v71.ts'],
 ['M','Vary news framing by student/age, work/rotating shift, Tokyo/Osaka/Japan/overseas residence without claiming local access.','src/sim/akb-life.ts'],
 ['N','Keep all six options free; do not model ticket purchase, travel, leave, attendance, broadcast or member contact.','src/sim/akb-life.ts'],
 ['O','Allow first contact at either dated report; make any later callback a player memory only.','src/sim/akb-life.ts'],
 ['P','Type, account and handle all six response IDs and keep them in delayed personal memory.','src/sim/akb-life.ts'],
 ['Q','Do not add an AKB member roster, member-event row, year row or member-year credit for this group-news slice.','src/world/akb-moments-v71.ts; member-events.json'],
 ['R','Keep the central event family research_only; record code wiring only in the acceptance matrices.','events.json; config/qa/history-interaction-matrix.json'],
 ['S','Activate .81 while pinning .80 and retaining .79, .78 and schema-1 version routes.','src/sim/engine.ts; src/sim/save.ts'],
 ['T','Update the playable/history matrices and preserve the 18/50 candidate reserve and unknown denominator.','config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
];
const acceptance=criteria.map(([id,criterion,source])=>({id:`H731-${id}`,criterion,source,implemented:true,runtime_verified:false}));

const playablePath='config/qa/playable-slice-matrix.json',playable=read(playablePath);
if(playable.features.length!==147||playable.features.some(item=>item.id==='H731-2010-tokyo-aki-matsuri-weather-and-sister-group-reports'))throw new Error('Unexpected H731 playable-matrix baseline');
playable.engine_version='growth-0.81.0';playable.updated_at='2026-11-23';
playable.features.push({
  id:'H731-2010-tokyo-aki-matsuri-weather-and-sister-group-reports',
  title:'2010東京秋祭：雨中《Beginner》初披露與NMB48首次公開亮相',
  status:'runtime_code_wired_unverified',
  scope:'Two optional news encounters reuse the already-indexed 2010 Tokyo Aki Matsuri event family. The same-day report and October 11 recap offer separate entry points around outdoor weather, Beginner before its release, six center-specific choreography versions and the Osaka/Namba sister group public introduction. Player residence and life stage alter the reading cue; no ticket, purchase, attendance, local reach or member response is inferred.',
  acceptance,
  runtime_verified:false,
  evidence:[...sourceIds,...claimIds,family,...momentIds,'akb-2010-beginner-single-release','AKB15-C940','src/world/akb-moments-v71.ts','src/sim/akb-life.ts','src/sim/engine-v80.ts','src/sim/akb-life-v80.ts','src/sim/engine.ts','src/sim/save.ts'],
  verification_note:'Static source/data/code/matrix review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'
});
write(playablePath,playable);

const historyPath='config/qa/history-interaction-matrix.json',history=read(historyPath);
const historyRow={
  id:'H731',
  subject:'2010東京秋祭り雨中戶外公演、《Beginner》初披露與NMB48公開亮相的同期媒體報道',
  year_range:'2010',
  claim_ids:claimIds,
  claim_source:base+'claims.json',
  research_status:'Two contemporaneous reports directly reopened on 2026-11-23. MANTANWEB published its same-day report on 2010-10-09; WEBザテレビジョン published a recap on 2010-10-11. Crowd numbers remain outlet-attributed estimates. The older official pre-event notice pages returned cache miss in this run and are not used for ticket or admission mechanics.',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  partial_mechanism_verified:false,
  tested_engine:'growth-0.81.0 code-wired; static inspection only',
  acceptance_contract:'Create two optional dated report encounters, at 2010-10-09 and 2010-10-11, for one existing group event. Attribute event counts, weather, Beginner first performance and NMB48 public introduction to the contemporaneous reports. Keep Beginner release date distinct from first performance; retain estimated attendance and 26-person trainee count as media-reported values. Present NMB48 as a sister group, not AKB numbered cohort. Vary player news cues by age, work/shift, Tokyo/Osaka/other residence and overseas life, while allowing first contact on either date, deferral and skip. Keep the central group event research_only; do not create purchase, travel, leave, ticket, attendance, broadcast access, member roster, member-year credit or private response.',
  evidence:[...sourceIds,...claimIds,family,...momentIds,'AKB15-C940','src/world/akb-moments-v71.ts','src/sim/akb-life.ts','src/sim/engine-v80.ts','src/sim/akb-life-v80.ts','src/sim/engine.ts','src/sim/save.ts',reconciliationPath],
  notes:'Contemporaneous reports say 26 NMB48 first-generation trainees were publicly introduced; a later undated official group overview uses 25. This slice uses only the dated press count and does not treat either figure as the full permanent roster.'
};
if(history.rows.some(row=>row.id==='H731'))throw new Error('H731 matrix row already exists');
history.rows.push(historyRow);
history.counts.rows++;
history.counts.checks++;
history.counts.partial_mechanism++;
history.date='2026-11-23';
write(historyPath,history);

const manifest={
  id:'H731',status:'runtime_code_wired_unverified',runtime_verified:false,
  event_family_id:family,moment_ids:momentIds,source_ids:sourceIds,claim_ids:claimIds,
  criteria:acceptance,event_roster_scopes_added:0,member_year_credit_added:0,
  candidate_pool:{event_families:18,assignment_leads:50,full_member_year_denominator:null},
  evidence_note:'Two contemporaneous reports were directly reopened; official pre-event notice pages returned cache miss. The story uses no ticket or access rules. Central group-event row remains research_only.'
};
write(base+'runtime-vertical-slice-h731.json',manifest);
console.log(`Applied H731 metadata: ${acceptance.length} criteria, one matrix feature, one history row, reserve 18/50 unchanged.`);
