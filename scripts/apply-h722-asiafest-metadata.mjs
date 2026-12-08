import fs from 'node:fs';

const read=(path)=>JSON.parse(fs.readFileSync(path,'utf8'));
const write=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const root='data/research/2026-10-25-akb-milestones/';
const chronology='data/research/2026-10-25-member-chronology/';
const sliceId='H722-2021-online-asia-festival-choice-chain';
const momentIds=[
  'akb-2021-asia-festival-online-notice-2021-03-21',
  'akb-2021-asia-festival-teamtp-cancellation-update-2021-06-08',
  'akb-2021-asia-festival-afterparty-notice-2021-06-18',
  'akb-2021-asia-festival-lineup-update-2021-06-20',
  'akb-2021-asia-festival-media-recap-2021-06-27',
];
const eventIds=[
  'akb-2021-asia-festival-online-announced-2021-03-21',
  'akb-2021-asia-festival-teamtp-offline-eve-cancelled-2021-06-08',
  'akb-2021-asia-festival-online-afterparty-2021-06-28',
  'akb-2021-asia-festival-lineup-change-2021-06-20',
  'akb-2021-asia-festival-online-main-stage-2021-06-27',
];
const statementIds=[
  'akb15-member-h208-public-statement-58acc539cf8e-remarks-20210627',
  'akb15-member-h208-public-statement-0e3a383ff464-remarks-20210627',
  'akb15-member-h208-public-statement-daf78d3cf03a-remarks-20210627',
  'akb15-member-h208-public-statement-3f9643b6390a-closing-20210627',
];

const events=read(root+'events.json');
for(const id of eventIds){
  const event=events.find(row=>row.id===id);
  if(!event)throw new Error(`Missing H208 event: ${id}`);
  event.playability='runtime_code_wired_unverified; represented as an optional media encounter only; no purchase, application, lottery, streaming, refund, venue attendance or member-private interaction is inferred.';
}
write(root+'events.json',events);

const memberEvents=read(root+'member-events.json');
for(const id of statementIds){
  const row=memberEvents.find(item=>item.id===id);
  if(!row||row.member_year_counted!==true)throw new Error(`Missing pre-counted H208 public statement row: ${id}`);
  row.playability='runtime_code_wired_unverified; this existing public statement may be followed as a reading focus only; no new member-year credit or viewer/attendance fact is added.';
}
write(root+'member-events.json',memberEvents);

const playable=read('config/qa/playable-slice-matrix.json');
if(playable.engine_version!=='growth-0.71.0'||playable.features.length!==138)throw new Error('Unexpected H721 playable-matrix baseline');
if(playable.features.some(feature=>feature.id===sliceId))throw new Error('H722 playable feature already exists');
const acceptance=[
  ['A','Keep the March 21 official announcement separate from later cancellation, lineup, afterparty and media reports.','AKB15-S1164; AKB15-S1165'],
  ['B','Present eight participating groups and the announced June 27 16:30 Japan-time start as the official plan.','AKB15-S1165'],
  ['C','Let player location, local time, school/work and household schedule change only the personal planning prompt.','src/sim/akb-life.ts'],
  ['D','Do not imply that ONLINE status proves a platform, payment route, ticket, archive or stream is available in the player’s region.','AKB15-S1164; AKB15-S1165'],
  ['E','Keep the Team TP cancellation scoped to its Taiwan in-person eve event; the official notice says the online main event was unaffected.','AKB15-S1168'],
  ['F','Do not create a ticket purchase, refund application, bank credit or Taiwan residency for the player.','AKB15-S1168; src/sim/akb-life.ts'],
  ['G','Keep the June 28 afterparty separate: four rooms, up to ten people per room, lottery and no archive; do not simulate application or selection.','AKB15-S1169'],
  ['H','Keep the June 20 cast change as an official schedule update; do not restate health reasons or infer individual stage attendance.','AKB15-S1166'],
  ['I','Attribute the 140 and approximately 150 attendance figures to the separate contemporaneous reports and preserve the discrepancy.','AKB15-S1170; AKB15-S1171'],
  ['J','Offer only the four members with named public remarks as a source-scoped reading focus; do not call them the complete final cast.','src/world/akb-members-v34.ts; AKB15-S1170; AKB15-S1171'],
  ['K','Keep member focus as the player’s interest in public material; invent no member-to-player dialogue, affection or private reaction.','src/world/akb-members-v34.ts; src/sim/akb-life.ts'],
  ['L','Offer read, save, schedule comparison, delay/skip and optional member focus without requiring spending or attendance.','src/sim/akb-life.ts'],
  ['M','Link later Asia Festival cards to the March notice only as the player’s own reading chronology.','src/sim/akb-life.ts'],
  ['N','Reuse four already counted public statement rows; resolve four identities in one register, adding one source-backed identity record without generation or accession/departure dates. Add no member-year credit.','member-events.json; src/world/akb-members-v34.ts'],
  ['O','Retire the eight H675 scheduled-roster leads without converting them to individual completed activities.','member-year-candidate-event-reconciliation-h722.json'],
  ['P','Freeze growth-0.71.0 and activate .72 with moments v62, members v34 and save schema 1.','src/sim/engine-v71.ts; src/sim/akb-life-v71.ts; src/sim/engine.ts'],
  ['Q','Retain 59 legacy engine routes from growth-0.71.0 through growth-0.13.0; old-save and replay behavior remains unverified.','src/sim/engine.ts'],
  ['R','Update source, runtime, QA, history matrix, progress, README and handoffs; leave runtime_verified=false.','H722 files; config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
].map(([letter,criterion,source])=>({id:`H722-${letter}`,criterion,source,implemented:true,runtime_verified:false}));
playable.engine_version='growth-0.72.0';
playable.updated_at='2026-11-23';
playable.features.push({
  id:sliceId,
  title:'2021 ONLINE Asia Festival：跨地域消息、台灣取消與多種追看日程',
  status:'runtime_code_wired_unverified',
  scope:'Five optional dated cards in one festival family: official announcement, a Taiwan-only in-person cancellation update, the afterparty notice, a final scheduled-lineup update, and two-source post-event coverage. Player can read, save, compare personal time, skip, or focus on one of four publicly named members. No platform access, ticket, stream, refund, lottery or attendance is simulated.',
  acceptance,
  runtime_verified:false,
  evidence:[...new Set(['AKB15-S1164','AKB15-S1165','AKB15-S1166','AKB15-S1168','AKB15-S1169','AKB15-S1170','AKB15-S1171','AKB15-C1156','AKB15-C1157','AKB15-C1158','AKB15-C1161','AKB15-C1162','AKB15-C1163','AKB15-C1164','AKB15-C1165',...eventIds.map(id=>`${root}events.json#${id}`),...statementIds.map(id=>`${root}member-events.json#${id}`),'src/world/akb-moments-v62.ts','src/world/akb-members-v34.ts','src/sim/akb-life.ts'])],
  note:'Five cards are one event family. Four named statement records already had member_year_counted=true; this slice adds zero member-year credit. Static wiring only; runtime and compatibility are unverified.',
});
write('config/qa/playable-slice-matrix.json',playable);

const history=read('config/qa/history-interaction-matrix.json');
if(history.current_engine!=='growth-0.71.0'||history.rows.some(row=>row.id==='H722'))throw new Error('Unexpected H721 history-matrix baseline');
history.runtime='growth-0.72.0';
history.date='2026-11-23';
history.counts.rows+=1;
history.counts.checks+=1;
history.counts.partial_mechanism+=1;
history.rows.push({
  id:'H722',
  subject:'2021 ONLINE Asia Festival：跨地域平台、台灣線下取消與後夜祭日程',
  year_range:'2021',
  claim_ids:['AKB15-C1156','AKB15-C1157','AKB15-C1158','AKB15-C1161','AKB15-C1162','AKB15-C1163','AKB15-C1164','AKB15-C1165'],
  claim_source:root+'claims.json',
  research_status:'Reuse the existing H208 source set: official festival/ticket pages and local cancellation notice, final lineup/afterparty announcements, and two contemporaneous reports. The four named public statements are source-bounded; region-specific platform access and player use remain unknown.',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  partial_mechanism_verified:false,
  tested_engine:'growth-0.72.0 code-wired; static inspection only',
  acceptance_contract:'Present five optional cards as one 2021 Asia Festival family. Keep the eight-group 16:30 JST plan, Taiwan-only Team TP local cancellation/refund scope, unaffected online main event, four-room/ten-seat lottery afterparty with no archive, June 20 roster update, and media-attributed 140 versus approximately 150 counts in their separate source/time layers. Region, platform, time zone, student/work/household schedule may shape a private planning prompt but do not establish access, ticketing, streaming, refund or attendance. Make only the four members with contemporaneous named remarks available as a reading-focus roster. Reuse existing verified member-event rows; add no chronology dates or member-year credit. No member-private response, application, purchase, draw, stream, refund, travel or venue attendance is modeled.',
  evidence:['AKB15-S1164','AKB15-S1165','AKB15-S1166','AKB15-S1168','AKB15-S1169','AKB15-S1170','AKB15-S1171','AKB15-C1156','AKB15-C1157','AKB15-C1158','AKB15-C1161','AKB15-C1162','AKB15-C1163','AKB15-C1164','AKB15-C1165',...eventIds.map(id=>`${root}events.json#${id}`),...statementIds.map(id=>`${root}member-events.json#${id}`),'src/world/akb-moments-v62.ts','src/world/akb-members-v34.ts','src/sim/akb-life.ts'],
  note:'One event family, five cards, four pre-existing counted public statements reused, zero new member-year rows. Runtime, save/load, old-save and replay are not verified.',
});
history.current_engine='growth-0.72.0';
history.research_budget_checkpoints.push({
  id:'H722',
  scope:'Compare at most three existing H675 candidate families and wire the best source-rich, region-sensitive event family; add no broad search.',
  candidate_comparison:[
    {family:'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11',h675_leads:15,indexed_sources:['AKB15-S988'],decision:'not selected; single source and planned-cast evidence only'},
    {family:'akb-2013-uza-fukuoka-event-schedule-and-roster',h675_leads:13,indexed_sources:['AKB15-S680'],decision:'not selected; single official schedule source and narrower player-choice range'},
    {family:'akb-2021-asia-festival-online-main-stage-2021-06-27',h675_leads:8,indexed_sources:['AKB15-S1166'],related_existing_h208_sources:10,related_claims:12,related_group_events:8,decision:'selected; existing source set supports regional platform caveats, local cancellation, schedule, afterparty and post-event report branches'},
  ],
  candidate_baseline_after_h721:{families:26,leads:116},
  selected_family:'akb-2021-asia-festival-online-main-stage-2021-06-27',
  selected_h675_scheduled_roster_leads:8,
  retired_families:1,
  retired_candidate_leads:8,
  new_sources:0,
  new_claims:0,
  new_group_events:0,
  updated_group_events:5,
  new_member_events:0,
  updated_public_statement_member_events:4,
  new_member_years:0,
  new_topics:0,
  runtime_moments_added:5,
  playable_features:139,
  candidate_pool_after:{families:25,leads:108},
  member_year_rows_known:1330,
  member_year_rows_meeting_floor_known_lower_bound:526,
  assignment_slots_to_floor:1688,
  full_member_year_denominator:null,
  runtime_verified:false,
  validation:'Static source-index, event/member-event linkage, code-wiring, version, matrix and SHA-256 backup inspection only; no research validator, typecheck, build, tests, browser, gameplay, save/load, old-save import or replay.',
});
write('config/qa/history-interaction-matrix.json',history);

const h675=read(chronology+'member-year-candidate-budget-rebase-h675.json');
const selected=h675.filtered_h674_candidate_assignments.filter(row=>row.event_family_id==='akb-2021-asia-festival-online-main-stage-2021-06-27');
if(selected.length!==8)throw new Error(`Expected eight H675 Asia Festival scheduled leads, got ${selected.length}`);
const reconciliation={
  schema:1,id:'H722-member-year-candidate-event-reconciliation',created_at:'2026-11-23',status:'static_source_scope_reconciliation_runtime_unverified',runtime_verified:false,
  baseline:{distinct_candidate_event_families:29,candidate_member_year_assignment_leads:157,candidate_assignments_accepted:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},
  completed_slices:[
    {runtime_slice:'H719',event_family_id:'akb-2016-team8-okinawa-anniversary-scheduled',families_retired:1,scheduled_roster_leads_retired:22,member_year_credit_added:0},
    {runtime_slice:'H720',event_family_id:'akb-draft3-fan-vote-selections-as-run-2018-01-21',families_retired:1,nomination_only_leads_retired:10,member_year_credit_added:0},
    {runtime_slice:'H721',event_family_id:'akb-2007-naeba-one-night-two-day-fan-bus-tour',families_retired:1,planned_roster_leads_retired:9,planned_member_rows_reused:19,member_year_credit_added:0},
    {runtime_slice:'H722',event_family_id:'akb-2021-asia-festival-online-main-stage-2021-06-27',families_retired:1,scheduled_roster_leads_retired:8,existing_public_statement_member_rows_reused:4,member_year_credit_added:0},
  ],
  selected_h722:{candidate_assignment_rows_in_h675:selected.length,member_names:selected.map(row=>row.member_name_ja),source_ids:[...new Set(selected.flatMap(row=>row.source_ids))],all_candidate_rows_member_year_counted:false,preexisting_verified_public_statement_rows:4,member_year_or_topic_rows_added:0,reason:'The eight H675 leads derive from a final scheduled roster and do not establish individual stage attendance. Four separate contemporaneous named public-statement rows were already counted before H722; they are reused for optional reading focus and add no new credit.'},
  remaining_candidate_pool_after_h722:{distinct_event_families:25,candidate_member_year_assignment_leads:108,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},
  verification:{method:'Static exact-family and count comparison against H675 candidate assignments, H208 event/member-event rows, and prior H719-H721 retirement records.',h675_lead_count_matches:true,retired_lead_count:8,existing_counted_statement_rows_reused:4,member_year_credit_added:0,runtime_verified:false,research_validator_run:false},
};
write(chronology+'member-year-candidate-event-reconciliation-h722.json',reconciliation);

const manifest={
  id:'H722',date:'2026-11-23',status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.71.0',moments:'v61',members:'v33',save_schema:1,playable_features:138,history:{rows:576,checks:575,partial_mechanism:51,gap:522,reference_study_only:2,runtime_verified:0}},
  candidate_comparison:history.research_budget_checkpoints.at(-1).candidate_comparison,
  additions:{engine:'growth-0.72.0',moments:'v62',members:'v34',save_schema:1,moment_ids:momentIds,one_event_family:true,central_source_rows:0,central_claim_rows:0,central_group_events_added:0,central_group_events_updated:5,central_member_events_added:0,central_member_events_updated:4,central_member_years:0,central_topics:0,playable_features:139,criteria:acceptance.length,criteria_code_wired:acceptance.length,criteria_runtime_verified:0},
  sources:{reused_ids:['AKB15-S1164','AKB15-S1165','AKB15-S1166','AKB15-S1168','AKB15-S1169','AKB15-S1170','AKB15-S1171'],newly_opened:0},
  event:{id:'akb-2021-asia-festival-online-main-stage-2021-06-27',previously_indexed:true,member_scope_count:4,preexisting_public_statement_rows_reused:4,canonical_identity_records_added:1,identity_generation_or_accession_departure_dates_added:0,scheduled_roster_count:16,scheduled_roster_is_attendance:false,actual_individual_attendance:'unknown except four source-attributed public statement/participation rows already counted in source data',member_year_rows_added:0,topic_rows_added:0},
  candidate_pool_reconciliation:{after_h721:{families:26,leads:116},retired_h722_family:'akb-2021-asia-festival-online-main-stage-2021-06-27',retired_scheduled_roster_leads:8,after_h722:{families:25,leads:108},accepted_assignments:0,known_member_year_rows:1330,rows_meeting_floor_known_lower_bound:526,assignment_slots_to_floor:1688,full_member_year_denominator:null},
  verification:{source_policy:'Reuse existing H208 source bundle; no new pages opened and original retrieval dates retained.',source_claim_event_member_links: 'Static ID checks; H722 creates no source, claim, group-event, member-event, member-year or topic rows.',criteria_runtime_verified:0,old_save_compatibility:'Not tested.',research_validator_run:false,typecheck_run:false,build_run:false,tests_run:false,browser_run:false,gameplay_run:false,save_load_run:false,replay_run:false},
};
write(root+'runtime-vertical-slice-h722.json',manifest);
console.log(`H722 metadata applied: five moments, ${acceptance.length} static criteria, 7 reused sources, reserve 26/116 -> 25/108; zero new member-year credit.`);
