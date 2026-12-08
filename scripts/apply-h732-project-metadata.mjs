import fs from 'node:fs';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const ids={
  nomination:'akb-2010-beginner-record-award-nomination',
  result:'akb-2010-beginner-record-award-result',
  callback:'akb-2011-flying-get-record-award-result',
  family:'akb-2010-beginner-japan-record-award-excellence-and-2011-callback',
  sourceIds:['AKB15-S1444','AKB15-S1445','AKB15-S1446','AKB15-S972'],
  claimIds:['AKB15-C1451','AKB15-C1452','AKB15-C968'],
  responseIds:['record-award-nomination-note','record-award-nomination-track','record-award-nomination-defer','record-award-result-read','record-award-result-reflect','record-award-result-save','record-award-flying-get-compare','record-award-flying-get-read','record-award-flying-get-save'],
};

const sources=read(base+'sources.json');
for(const id of ids.sourceIds){
  const row=sources.find(item=>item.id===id);
  if(!row)throw new Error('Missing source '+id);
  row.retrieved_at='2026-11-23';
  const prefix=`Directly reopened ${id} on 2026-11-23; `;
  if(!row.observed_via.startsWith(prefix))row.observed_via=prefix+row.observed_via;
}
write(base+'sources.json',sources);

const claims=read(base+'claims.json');
for(const id of ids.claimIds)if(!claims.some(item=>item.id===id))throw new Error('Missing claim '+id);
const events=read(base+'events.json');
const award=events.find(item=>item.id===ids.family);
const flying=events.find(item=>item.id==='akb-2011-flying-get-japan-record-award-2011-12-30');
if(!award?.playability.startsWith('research_only')||!flying?.playability.startsWith('research_only'))throw new Error('Both central award event rows must remain research_only.');

const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json';
const reconciliation=read(reconciliationPath);
const prior=reconciliation.remaining_candidate_pool_after_h731;
if(prior.distinct_event_families!==18||prior.candidate_member_year_assignment_leads!==50)throw new Error('Unexpected reserve baseline');
reconciliation.selected_h732={
  event_family_id:ids.family,
  event_date_range:'2010-11-20 to 2011-12-30',
  available_dates:['2010-11-20','2010-12-30','2011-12-30'],
  source_ids:ids.sourceIds,
  claim_ids:ids.claimIds,
  existing_group_event_rows_reused:2,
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
  reason:'Implement interaction and delayed-memory branches for the already indexed 2010 Beginner award nomination/result, then add one 2011 official Flying Get award-result news moment. H731 had already compared this award arc against the annual ORICON ranking and selected the Aki Matsuri for H731; H732 returns to the next deferred high-signal source family without adding research rows or member-year credit.'
};
reconciliation.remaining_candidate_pool_after_h732={...prior};
reconciliation.status='bounded_candidate_integration_and_static_runtime_reconciliation';
reconciliation.runtime_verified=false;
write(reconciliationPath,reconciliation);

const playablePath='config/qa/playable-slice-matrix.json';
const playable=read(playablePath);
if(playable.features.length!==148||playable.features.some(item=>item.id==='H732-2010-beginner-record-award-and-2011-callback'))throw new Error('Unexpected H732 playable baseline');
playable.engine_version='growth-0.82.0';playable.updated_at='2026-11-23';
const criteria=[
 ['A','Freeze the .81 engine/life and keep a hash record before H732 edits.','output/h732/frozen-v81-sha256.json'],
 ['B','Activate .82 and preserve the .81 engine/life dispatcher and save version.','src/sim/engine.ts; src/sim/engine-v81.ts; src/sim/save.ts'],
 ['C','Extend the current news catalog without dropping the two existing 2010 award moments.','src/world/akb-moments-v72.ts'],
 ['D','Add one optional 2011-12-30 result moment using only existing AKB15-S972.','AKB15-S972; src/world/akb-moments-v72.ts'],
 ['E','At the 2010-11-20 announcement, distinguish ten 優秀作品賞 candidates from the later Grand Prix.','AKB15-C1451; src/sim/akb-life.ts'],
 ['F','Keep 2010-12-30 result precise: Beginner wins 優秀作品賞; EXILE wins the Grand Prix.','AKB15-C1452; src/sim/akb-life.ts'],
 ['G','Keep the planned 18:30 TBS broadcast as a pre-event schedule, not proof of actual reception.','AKB15-S1445; src/sim/akb-life.ts'],
 ['H','Model reading, saving, reflecting, deferring and calendar-checking as distinct free choices.','src/sim/akb-life.ts'],
 ['I','Let students, rotating-shift workers, other workers and family schedules shape the player cue.','src/sim/akb-life.ts'],
 ['J','Use Tokyo, Osaka, other Japanese regions and overseas residence as contextual cues only.','src/sim/akb-life.ts'],
 ['K','Do not assume TBS reception, local rebroadcast, award-show attendance or household access.','src/sim/akb-life.ts'],
 ['L','Allow a new fan to first encounter the award arc at the 2011 result.','src/sim/akb-life.ts'],
 ['M','Only create the 2010-to-2011 callback when an earlier award response is in personal memory.','src/sim/akb-life.ts'],
 ['N','Record a callback as player memory, never as universal fandom reaction or member relationship.','src/sim/akb-life.ts'],
 ['O','Type, account and route all nine response IDs.','src/sim/akb-life.ts'],
 ['P','Keep every choice free; no purchase, vote, travel, ticket, leave approval or result change.','src/sim/akb-life.ts'],
 ['Q','Keep both central award-event records research_only.','data/research/2026-10-25-akb-milestones/events.json'],
 ['R','Add no source, claim, group-event, member-event, cohort or member-year rows/credit.','data/research/2026-10-25-akb-milestones/'],
 ['S','Update existing H347 history status and playable matrix without changing unknown member-year denominator.','config/qa/history-interaction-matrix.json; config/qa/playable-slice-matrix.json'],
 ['T','Keep the candidate reserve 18 families / 50 leads.','member-year-candidate-event-reconciliation-h728.json'],
];
const acceptance=criteria.map(([id,criterion,evidence])=>({id:`H732-${id}`,criterion,evidence,implemented:true,runtime_verified:false}));
playable.features.push({
  id:'H732-2010-beginner-record-award-and-2011-callback',
  title:'2010《Beginner》優秀作品賞與2011《フライングゲット》大賞回聲',
  status:'runtime_code_wired_unverified',
  scope:'Add nine optional free responses around the existing 2010 nomination/result moments and a new official 2011 result news moment. The award remains fixed; the player changes only their media-contact route, schedule choice and personal memory. A late entrant can start in 2011.',
  acceptance,runtime_verified:false,
  evidence:[...ids.sourceIds,...ids.claimIds,ids.family,ids.nomination,ids.result,ids.callback,'src/world/akb-moments-v72.ts','src/sim/akb-life.ts','src/sim/engine-v81.ts','src/sim/akb-life-v81.ts','src/sim/engine.ts','src/sim/save.ts'],
  verification_note:'Static source/data/code/matrix review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'
});
write(playablePath,playable);

const historyPath='config/qa/history-interaction-matrix.json';
const history=read(historyPath);
const h347=history.rows.find(row=>row.id==='H347');
if(!h347||h347.runtime_status!=='gap')throw new Error('Expected H347 history gap');
h347.runtime_status='partial_mechanism';
h347.tested_engine='growth-0.82.0 code-wired; static inspection only';
h347.runtime_verified=false;
h347.partial_mechanism_verified=false;
h347.research_status+=' S1444/S1445/S1446及S972於2026-11-23重開；H732接入三個日期遭遇、九個免費回應及只在先前有個人記憶時成立的跨年回響。';
h347.acceptance_contract+=' H732 adds source-backed choices and delayed player memory but does not assume broadcast availability, viewing, voting, spending, member presence, private response or universal reaction.';
h347.notes+=' H732 code wiring is static only; no gameplay, save/load or replay acceptance.';
history.counts.partial_mechanism++;
history.counts.gap--;
history.date='2026-11-23';
write(historyPath,history);

const summaryPath='output/r15-summary.json';
const summary=read(summaryPath);
summary.history_matrix_rows=history.counts.rows;
summary.history_matrix_checks=history.counts.checks;
summary.history_matrix_gaps=history.counts.gap;
summary.history_matrix_partial_mechanism=history.counts.partial_mechanism;
summary.history_matrix_reference_study_only=history.counts.reference_study_only;
summary.history_matrix_full=history.counts.fully_verified_contracts;
summary.history_matrix_gap=history.counts.gap;
summary.history_matrix_partial=history.counts.partial_mechanism;
summary.history_matrix_reference_only=history.counts.reference_study_only;
summary.current_history_matrix={rows:history.counts.rows,checks:history.counts.checks,fully_verified_contracts:history.counts.fully_verified_contracts,partial_mechanism:history.counts.partial_mechanism,gap:history.counts.gap,reference_study_only:history.counts.reference_study_only,runtime_verified_contracts:history.counts.runtime_verified_contracts};
write(summaryPath,summary);

const manifest={
 id:'H732',status:'runtime_code_wired_unverified',runtime_verified:false,
 existing_event_family_id:ids.family,moment_ids:[ids.nomination,ids.result,ids.callback],source_ids:ids.sourceIds,claim_ids:ids.claimIds,
 response_ids:ids.responseIds,criteria:acceptance,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,new_member_year_rows:0,member_year_credit_added:0,
 candidate_pool:{event_families:18,assignment_leads:50,full_member_year_denominator:null},
 evidence_note:'H347 and its central group-event family remain research_only. H732 only wires player choices and delayed memory; 2011 official winner is sourced by existing S972. No member roster or attendance evidence added.'
};
write(base+'runtime-vertical-slice-h732.json',manifest);
console.log(`Applied H732 metadata: ${acceptance.length} criteria; Playable ${playable.features.length}; History ${history.counts.rows}/${history.counts.checks}/${history.counts.partial_mechanism}/${history.counts.gap}/${history.counts.reference_study_only}/0; reserve 18/50.`);
