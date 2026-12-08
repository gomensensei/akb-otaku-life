import fs from 'node:fs';

const date='2026-11-23';
const readJson=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const writeJson=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const sources='AKB15-S680; AKB15-S689';
const criteria=[
  ['A','Preserve the Feb 7 source date, Feb 11 planned event date and next-day simulated reading date separately.',`${sources}; src/world/akb-moments-v64.ts`],
  ['B','Attribute the venue, valid coupon types, exchange window, start/end times, no same-day ticketed-CD sale and no-overnight-queue notice to the official Feb 7 schedule.',`AKB15-S680; src/world/akb-moments-v64.ts`],
  ['C','Keep the first 16 names as a scheduled roster only; do not imply final attendance, verified completion or player entry.',`AKB15-S680; data/research/2026-10-25-akb-milestones/events.json#akb-2013-uza-fukuoka-event-schedule-and-roster`],
  ['D','Describe mini-FM as a planned listening option whose frequency was to be announced at the venue and whose reception could vary.',`AKB15-S680; src/world/akb-moments-v64.ts`],
  ['E','Keep the Feb 8 lane update distinct from the Feb 7 16-name notice.',`AKB15-S689; src/world/akb-moments-v64.ts`],
  ['F','Represent the later lane table as 26 unique names; identify six as explicitly additional/broadcast-club members and four lane-only names without inventing their addition timing.',`AKB15-S689; AKB15-C683; src/world/akb-members-v36.ts`],
  ['G','Do not treat the 26-name lane list or 16-name initial notice as a complete event-day attendance list.',`AKB15-S680; AKB15-S689; src/world/akb-moments-v64.ts`],
  ['H','Offer event-specific 16-person and 26-person member lists from the same canonical register, with randomized suggestions, full-list choice, delay and skip behavior inherited from the roster system.',`src/world/akb-members-v36.ts; src/sim/akb-life.ts`],
  ['I','Restrict list selection to the event-choice window; do not convert it into a membership start/end date.',`src/world/akb-members-v36.ts; src/sim/akb-life.ts`],
  ['J','Let age, school, work/shift, household resources and residence change only optional schedule wording; no automatic travel or access inference.',`src/sim/akb-life.ts`],
  ['K','Allow reading, personal schedule comparison, update comparison, saving or default skip without buying a CD, purchasing a ticket, queueing, travelling, taking leave or attending.',`src/sim/akb-life.ts`],
  ['L','Connect the later card to the earlier one only as the player’s own reading order; do not record member-private responses or affection.',`src/sim/akb-life.ts`],
  ['M','Reuse S680/S689 and C674/C683; add two runtime source links, update two existing group events and 22 existing member-event statuses, add four lane-table-only member-event rows, and add zero member-year credits.',`${sources}; AKB15-C674; AKB15-C683; data/research/2026-10-25-akb-milestones/member-year-candidate-event-reconciliation-h724.json`],
  ['N','Choose one regional UZA Fukuoka story from at most three pre-indexed candidate topics; retire exactly two linked candidate families and 19 candidate assignments without altering the 1,330/526/1,688 known member-year baseline.',`data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h724.json`],
  ['O','Freeze growth-0.73.0 with moments v63 and members v35; activate growth-0.74.0 with moments v64 and members v36, retaining save schema version 1.',`src/sim/engine-v73.ts; src/sim/akb-life-v73.ts; src/sim/engine.ts`],
  ['P','Route growth-0.73.0 through all four engine dispatchers and preserve legacy aliases through growth-0.13.0.',`src/sim/engine.ts; src/sim/engine-v73.ts`],
  ['Q','Keep save schema 1 aligned with every engine version constant and its rejection message, including growth-0.73.0 through growth-0.13.0 and older supported constants.',`src/sim/save.ts; src/sim/engine.ts`],
  ['R','Update matrices and handoff to mark all H724 conditions statically wired and runtime unverified; do not claim compiled or playable acceptance.',`config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json; H724 runtime manifest`],
].map(([suffix,criterion,source])=>({id:`H724-${suffix}`,criterion,source,implemented:true,runtime_verified:false}));

const playablePath='config/qa/playable-slice-matrix.json';
const playable=readJson(playablePath);
if(playable.engine_version!=='growth-0.73.0'||playable.features.length!==140||playable.features.some(row=>row.id.startsWith('H724-')))throw new Error('Unexpected playable matrix baseline for H724');
playable.engine_version='growth-0.74.0';
playable.updated_at=date;
playable.features.push({
  id:'H724-2013-uza-fukuoka-schedule-and-lane-update',
  title:'2013「UZA」福岡九州場：預定行程與lane更新',
  status:'runtime_code_wired_unverified',
  scope:'Two linked dated official notices for the Fukuoka Kyushu route. Players can read ticket/time/safety/radio details, compare their own life schedule, and optionally inspect the dated roster. No purchase, queue, trip, leave approval, attendance, completed performance or private member interaction is modeled.',
  acceptance:criteria,runtime_verified:false,
  evidence:['AKB15-S680','AKB15-S689','AKB15-C674','AKB15-C683','data/research/2026-10-25-akb-milestones/events.json#akb-2013-uza-fukuoka-event-schedule-and-roster','data/research/2026-10-25-akb-milestones/events.json#akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','src/world/akb-moments-v64.ts','src/world/akb-members-v36.ts','src/sim/akb-life.ts'],
  verification_note:'Static source, roster, response-handler, matrix, version-route, save-allowlist and backup inspection only. No research validator, typecheck, build, tests, browser, gameplay, save/load, old-save or replay was run.',
});

const historyPath='config/qa/history-interaction-matrix.json';
const history=readJson(historyPath);
if(history.runtime!=='growth-0.73.0'||history.counts.rows!==578||history.rows.some(row=>row.id==='H724'))throw new Error('Unexpected history matrix baseline for H724');
history.date=date;history.runtime='growth-0.74.0';history.current_engine='growth-0.74.0';
history.rows.push({
  id:'H724',subject:'2013「UZA」福岡九州場官方行程與lane更新',year_range:'2013',claim_ids:['AKB15-C674','AKB15-C683'],claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'Reopened two official notices. Feb 7 names 16 planned members and event conditions; Feb 8 lane list contains 26 distinct names, six explicitly called additions/broadcast-club members, plus four lane-only names whose addition timing is not stated. All remain scheduled-only.',
  runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.74.0 code-wired; static inspection only',
  acceptance_contract:'Present two optional text-only dated notices within one regional event story. Preserve the official time, coupon, no on-site ticketed-CD sale, mini-FM reception caveat and no-overnight-queue rule. Let life conditions affect only a fictional schedule comparison. Offer the source-bounded 16-name initial and 26-name updated roster through the canonical register; preserve the six explicitly added/broadcast names and four lane-only names without inventing addition dates. Do not infer completion, attendance, travel, purchase, leave approval or member response. Reading order creates only personal memory. No member-year credit.',
  evidence:['AKB15-S680','AKB15-S689','AKB15-C674','AKB15-C683'],
  note:'Static wiring only; actual trigger, roster UI, resource costs, save/load, old-save and replay behavior are unverified.',
});
history.counts={rows:579,checks:578,fully_verified_contracts:0,partial_mechanism:55,gap:521,reference_study_only:2,runtime_verified_contracts:0};
history.overall_completion_percentage=null;
history.research_budget_checkpoints.push({id:'H724',scope:'Selected a pre-indexed 2013 regional route and its directly linked official lane update after comparing three topics; 2 linked event families were retired as one playable story. The remaining full member-year denominator is unknown.',candidate_comparison_multiplier:2,hard_candidate_ceiling_multiplier:3,candidate_families_compared:3,selected_distinct_event_families:2,existing_families_reused:2,existing_sources_reused:2,new_sources:0,new_claims:0,new_group_events:0,new_member_events:4,existing_group_events_updated:2,existing_member_events_updated:22,new_member_years:0,new_topics:0,runtime_moments_added:2,runtime_verified:false,validation:'static source/reference/version/matrix/backup inspection only; no research validator, typecheck, build, tests, browser, gameplay, save/load or replay'});

const manifest={
  id:'H724',date,status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.73.0',moments:'v63',members:'v35',save_schema:1,playable_features:140,history:{rows:578,checks:577,partial_mechanism:54,gap:521,reference_study_only:2,runtime_verified:0}},
  candidate_comparison:[
    {family:'2013 AKB48 Theater planned cast and optional charity shirt',candidate_leads:15,source_ids:['AKB15-S988'],decision:'not selected; keep as separate sensitivity-aware future item'},
    {family:'2013 UZA Fukuoka schedule and Feb 8 lane update',candidate_leads:19,source_ids:['AKB15-S680','AKB15-S689'],decision:'selected; two official pages support regional access, time, ticket, radio, safety and roster-update choices'},
    {family:'2012 Team B Waiting stage scheduled opening lineup',candidate_leads:12,source_ids:['AKB15-S668'],decision:'not selected; one official schedule source, scheduled-only'},
  ],
  additions:{engine:'growth-0.74.0',moments:'v64',members:'v36',save_schema:1,moment_ids:['akb-2013-uza-fukuoka-kyushu-schedule-announcement','akb-2013-uza-fukuoka-lane-list-update'],one_regional_story:true,linked_research_event_families:2,central_source_rows:0,central_claim_rows:0,central_group_events:0,central_member_events:4,existing_group_events_updated:2,existing_member_events_updated:22,central_member_years:0,central_topics:0,runtime_source_links_added:2,source_records_reopened:2,member_roster_scopes_added:42,updated_lane_unique_names:26,playable_features:141,criteria:criteria.length,criteria_code_wired:criteria.length,criteria_runtime_verified:0},
  sources:{reused_ids:['AKB15-S680','AKB15-S689'],newly_opened:2,runtime_catalog_links_added:2,central_research_source_rows_added:0,retrieved_at_updated:2},
  event:{selected_candidate_assignment_leads:19,retired_candidate_event_families:2,scheduled_rosters_only:true,initial_scheduled_names:16,updated_lane_names:26,explicit_additional_broadcast_members:6,lane_only_names_without_addition_wording:4,entry_or_attendance_modeled:false,member_year_rows_added:0},
  coverage:{known_member_year_rows:1330,owner_floor_rows_met:526,remaining_assignment_slots:1688,full_member_year_denominator:null,candidate_pool_before:{families:25,leads:108},candidate_pool_after:{families:23,leads:89}},
  verification:{history_rows:579,history_checks:578,history_partial:55,history_gap:521,runtime_verified:0,research_validator:'not run',typecheck:'not run',build:'not run',tests:'not run',browser:'not run',gameplay:'not run',save_load:'not run',old_save:'not run',replay:'not run'},
  evidence:['AKB15-S680','AKB15-S689','AKB15-C674','AKB15-C683','data/research/2026-10-25-akb-milestones/events.json#akb-2013-uza-fukuoka-event-schedule-and-roster','data/research/2026-10-25-akb-milestones/events.json#akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h724.json','src/world/akb-moments-v64.ts','src/world/akb-members-v36.ts','src/sim/akb-life.ts','src/sim/engine.ts','src/sim/save.ts'],
  acceptance:criteria,
};

writeJson(playablePath,playable);
writeJson(historyPath,history);
writeJson('data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h724.json',manifest);
console.log(`H724 metadata applied: ${criteria.length}/${criteria.length} criteria statically marked implemented; runtime verified 0.`);
