import fs from 'node:fs';
const date='2026-11-23';
const readJson=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const writeJson=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const src='AKB15-S1262; AKB15-S1263';
const criteria=[
  ['A','Keep the July 28 announcement, August 2–3 planned stages, August 6 official retrospective, and simulated encounter dates distinct.',`${src}; src/world/akb-moments-v65.ts`],
  ['B','Attribute Aore Nagaoka, the 15:00/15:15 schedule, possible timing changes, free admission, and 16 planned members to the July 28 official notice.',`AKB15-S1262; src/world/akb-moments-v65.ts`],
  ['C','Keep the sixteen names as a scheduled roster only; the report confirms sixteen total participants but not the final names or their daily split.',`AKB15-S1262; AKB15-S1263; data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-nagaoka-festival-two-day-stage`],
  ['D','Attribute the approximately one-hour stage and eight-song set to the August 6 official retrospective; do not infer a viewer/player was present.',`AKB15-S1263; src/world/akb-moments-v65.ts`],
  ['E','Attribute the official report’s exact wording 「計4000人」 to the two-day Team 8 stage; do not reinterpret it as a verified unique-person count or player attendance.',`AKB15-S1263; data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-nagaoka-festival-two-day-stage`],
  ['F','Keep the six named public reflections separate from the complete sixteen-person scheduled and final participant rosters.',`AKB15-S1263; src/world/akb-moments-v65.ts; src/world/akb-members-v37.ts`],
  ['G','Offer the sixteen planned names and six attributed reflection names through the same canonical member register, with event-specific selection windows.',`src/world/akb-members-v37.ts; src/sim/akb-life.ts`],
  ['H','Keep all twenty-two existing member-event records source-linked; do not add membership dates, generation claims, or duplicate event-year credit.',`data/research/2026-10-25-akb-milestones/member-events.json; data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json`],
  ['I','Let age, school, work/shift, household care, residence, and transport needs change optional schedule wording only; free admission does not erase travel or time costs.',`src/sim/akb-life.ts`],
  ['J','Allow reading, schedule comparison, retrospective comparison, saving, delay or skip without modeling travel, accommodation, costs, leave approval, entry or attendance.',`src/sim/akb-life.ts`],
  ['K','Connect the announcement and retrospective only through the player’s own reading memory; do not infer causation or member-private response.',`src/sim/akb-life.ts`],
  ['L','Reuse two reopened official sources and existing claims/events/member-events; update one group event and twenty-two member-event statuses, with zero new member-year credit.',`${src}; data/research/2026-10-25-akb-milestones/member-year-candidate-event-reconciliation-h725.json`],
  ['M','Compare no more than three pre-indexed candidates; retire the selected Nagaoka event family and nine candidate assignments without changing the 1,330/526/1,688 known member-year baseline.',`data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json`],
  ['N','Freeze growth-0.74.0 with moments v64 and members v36; activate growth-0.75.0 with moments v65 and members v37, retaining schema 1.',`src/sim/engine-v74.ts; src/sim/akb-life-v74.ts; src/sim/engine.ts`],
  ['O','Route growth-0.74.0 through all four engine dispatchers and preserve legacy routes through growth-0.13.0.',`src/sim/engine.ts; src/sim/engine-v74.ts`],
  ['P','Keep save schema 1 imports, enum and rejection message aligned with each exported engine version, including growth-0.74.0 through growth-0.13.0.',`src/sim/save.ts; src/sim/engine.ts`],
  ['Q','Preserve the distinction between official public comments and invented member-player dialogue; do not invent private reactions or universal fan sentiment.',`src/world/akb-moments-v65.ts; src/sim/akb-life.ts`],
  ['R','Update research, roster, matrices and handoff; mark every H725 criterion statically wired and runtime unverified.',`config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json; H725 runtime manifest`],
].map(([suffix,criterion,source])=>({id:`H725-${suffix}`,criterion,source,implemented:true,runtime_verified:false}));

const playablePath='config/qa/playable-slice-matrix.json';
const playable=readJson(playablePath);
if(playable.engine_version!=='growth-0.74.0'||playable.features.length!==141||playable.features.some(row=>row.id.startsWith('H725-')))throw new Error('Unexpected playable matrix baseline for H725');
playable.engine_version='growth-0.75.0';playable.updated_at=date;
playable.features.push({
  id:'H725-2014-team8-nagaoka-festival-two-day-stage',
  title:'2014 Team 8長岡まつり：免費地方舞台與事後回顧',
  status:'runtime_code_wired_unverified',
  scope:'Two optional dated text encounters: the advance schedule for a free Nagaoka festival stage and an official post-event report with a set summary and six named public reflections. The player can compare life schedules, read a member list and later revisit the report; no travel, cost, leave, entry or attendance is generated.',
  acceptance:criteria,runtime_verified:false,
  evidence:['AKB15-S1262','AKB15-S1263','AKB15-C1251','AKB15-C1252','AKB15-C1253','data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-nagaoka-festival-two-day-stage','src/world/akb-moments-v65.ts','src/world/akb-members-v37.ts','src/sim/akb-life.ts'],
  verification_note:'Static source, response, roster, version, matrix and backup inspection only. No research validator, typecheck, build, tests, browser, gameplay, save/load, old-save or replay was run.',
});
writeJson(playablePath,playable);

const historyPath='config/qa/history-interaction-matrix.json';
const history=readJson(historyPath);
if(history.runtime!=='growth-0.74.0'||history.counts.rows!==579||history.rows.some(row=>row.id==='H725'))throw new Error('Unexpected history matrix baseline for H725');
history.date=date;history.runtime='growth-0.75.0';history.current_engine='growth-0.75.0';
history.rows.push({
  id:'H725',subject:'2014 Team 8長岡まつり兩日舞台與官方活動日記回顧',year_range:'2014',claim_ids:['AKB15-C1251','AKB15-C1252','AKB15-C1253'],claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'Reopened two official pages. The July 28 notice schedules sixteen named Team 8 participants for free stages at Aore Nagaoka on Aug 2 and 3, with times subject to change. The Aug 6 diary confirms sixteen participants in total but does not give the complete final named roll call; six members have individually attributed public reflections.',
  runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.75.0 code-wired; static inspection only',
  acceptance_contract:'Two optional dated cards in one Nagaoka festival event family. Preserve planned time versus retrospective, 16 scheduled names versus 16 aggregate participants, the six named public reflection authors, the official report wording 「計4000人」 without a unique-person inference, and unknown final cast/day split. Free entry does not erase travel, time or care constraints. Age, school, work/shift and residence affect only optional fictional schedule text. Provide canonical roster suggestions/full-list choice, delay and skip; no actual attendance, travel, cost, leave or member-player reply. Reading order is personal memory only; zero member-year credit added.',
  evidence:['AKB15-S1262','AKB15-S1263','AKB15-C1251','AKB15-C1252','AKB15-C1253','data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-nagaoka-festival-two-day-stage','docs/research/akb-2014-team8-nagaoka-runtime-h725.md'],
  note:'Static wiring only; trigger, UI roster, event costs, save/load, old-save and replay behavior remain unverified.',
});
history.counts={rows:580,checks:579,fully_verified_contracts:0,partial_mechanism:56,gap:521,reference_study_only:2,runtime_verified_contracts:0};history.overall_completion_percentage=null;
history.research_budget_checkpoints.push({id:'H725',scope:'Compared three pre-indexed candidates and selected the two-source 2014 Nagaoka Team 8 festival family for distinct regional free-stage and official-retrospective gameplay; retired nine candidate assignments. Full member-year denominator remains unknown.',candidate_comparison_multiplier:2,hard_candidate_ceiling_multiplier:3,candidate_families_compared:3,selected_distinct_event_families:1,existing_families_reused:1,existing_sources_reused:2,new_sources:0,new_claims:0,new_group_events:0,new_member_events:0,existing_group_events_updated:1,existing_member_events_updated:22,new_member_years:0,new_topics:0,runtime_moments_added:2,runtime_verified:false,validation:'static source/reference/version/matrix/backup inspection only; no validator, typecheck, build, tests, browser, gameplay, save/load or replay'});
writeJson(historyPath,history);

const manifest={
  id:'H725',date,status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.74.0',moments:'v64',members:'v36',save_schema:1,playable_features:141,history:{rows:579,checks:578,partial_mechanism:55,gap:521,reference_study_only:2,runtime_verified:0}},
  candidate_comparison:[
    {family:'2009 RIVER national handshake schedule',candidate_leads:4,source_ids:['AKB15-S1360','AKB15-S1361','AKB15-S1362','AKB15-S1363','AKB15-S1365','AKB15-S1366'],decision:'not selected this slice; resembles H724 access/time mechanism and retained for a later handshake-focused pass'},
    {family:'2014 Team 8 Nagaoka festival two-day stage',candidate_leads:9,source_ids:['AKB15-S1262','AKB15-S1263'],decision:'selected; official announcement plus post-event diary support scheduled-versus-reported work, local context, free-entry/time choice and six attributed member reflections'},
    {family:'2019 Tokyo tour dual-team shows',candidate_leads:8,source_ids:['AKB15-S1888'],decision:'not selected; one indexed official schedule source and no separate post-event report in this candidate record'},
  ],
  additions:{engine:'growth-0.75.0',moments:'v65',members:'v37',save_schema:1,moment_ids:['akb-2014-team8-nagaoka-festival-planned-stage-notice','akb-2014-team8-nagaoka-festival-official-retrospective'],event_families_retired:1,candidate_assignments_retired:9,central_source_rows:0,central_claim_rows:0,central_group_events:0,central_member_events:0,existing_group_events_updated:1,existing_member_events_updated:22,central_member_years:0,central_topics:0,runtime_source_links_added:2,source_records_reopened:2,member_roster_scopes_added:22,scheduled_roster_names:16,retrospective_named_public_commenters:6,playable_features:142,criteria:criteria.length,criteria_code_wired:criteria.length,criteria_runtime_verified:0},
  sources:{reused_ids:['AKB15-S1262','AKB15-S1263'],newly_opened:2,runtime_catalog_links_added:2,central_research_source_rows_added:0,retrieved_at_updated:2},
  event:{event_date:'2014-08-02/2014-08-03',announcement_date:'2014-07-28',retrospective_date:'2014-08-06',planned_roster_names:16,reported_aggregate_participants:16,final_named_roster_known:false,reported_two_day_attendance:'計4000人 (exact official wording); deduplication basis not stated',individual_attendance_modeled:false,member_year_credit_added:0},
  coverage:{known_member_year_rows:1330,owner_floor_rows_met:526,remaining_assignment_slots:1688,full_member_year_denominator:null,candidate_pool_before:{families:23,leads:89},candidate_pool_after:{families:22,leads:80}},
  verification:{history_rows:580,history_checks:579,history_partial:56,history_gap:521,runtime_verified:0,research_validator:'not run',typecheck:'not run',build:'not run',tests:'not run',browser:'not run',gameplay:'not run',save_load:'not run',old_save:'not run',replay:'not run'},
  evidence:['AKB15-S1262','AKB15-S1263','AKB15-C1251','AKB15-C1252','AKB15-C1253','data/research/2026-10-25-akb-milestones/events.json#akb-2014-team8-nagaoka-festival-two-day-stage','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json','src/world/akb-moments-v65.ts','src/world/akb-members-v37.ts','src/sim/akb-life.ts','src/sim/engine.ts','src/sim/save.ts'],
  acceptance:criteria,
};
writeJson('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h725.json',manifest);
console.log(`Wrote H725 matrices and manifest: ${criteria.length} static criteria, runtime 0.`);
