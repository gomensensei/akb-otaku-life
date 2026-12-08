import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const readJson=(relative)=>{
  const file=path.join(root,relative),raw=fs.readFileSync(file,'utf8');
  return {file,bom:raw.charCodeAt(0)===0xfeff,crlf:raw.includes('\r\n'),value:JSON.parse(raw.replace(/^\uFEFF/,''))};
};
const writeJson=({file,bom,crlf,value})=>{
  let raw=JSON.stringify(value,null,2)+'\n';
  if(crlf)raw=raw.replace(/\n/g,'\r\n');
  fs.writeFileSync(file,(bom?'\uFEFF':'')+raw,'utf8');
};

const eventId='akb-2007-naeba-one-night-two-day-fan-bus-tour';
const noticeId='akb-2007-naeba-tour-planned-roster-notice';
const retrospectiveId='akb-2015-naeba-fan-tour-retrospective';
const topicGroup='2007_akb48_naeba_one_night_two_day_fan_bus_tour_planned_roster';
const members=[
  ['akb-person:58aae5951bd8','板野友美'],['akb-person:1cf17106cc30','大島優子'],['akb-person:69638ebca3fb','大島麻衣'],
  ['akb-person:96578de08477','大堀恵'],['akb-person:b733bfa0fe2a','川崎希'],['akb-person:d97b20b602bd','小野恵令奈'],
  ['akb-person:d49b6f930135','小嶋陽菜'],['akb-person:893bd299b707','河西智美'],['akb-person:16959b5a09f3','佐藤由加理'],
  ['akb-person:5f82c6a406b1','小林香菜'],['akb-person:fa184c895afe','篠田麻里子'],['akb-person:1db386f46abf','佐藤夏希'],
  ['akb-person:b74d55ad9b06','高橋みなみ'],['akb-person:956c0ecc3696','野呂佳代'],['akb-person:820d7e3ac64d','戸島花'],
  ['akb-person:2ab712e3e3dd','早野薫'],['akb-person:f14b013cfcf1','成田梨紗'],['akb-person:b112fb4e7fb7','松原夏海'],
  ['akb-person:268d09987699','峯岸みなみ'],
];
const memberIds=members.map(([id])=>id),memberNames=members.map(([,name])=>name);

const sourceFile=readJson('data/research/2026-10-25-akb-milestones/sources.json');
const sources=sourceFile.value;
const sourceById=new Map(sources.map(source=>[source.id,source]));
const official=sourceById.get('AKB15-S2116');
const retrospective=sourceById.get('AKB15-S2118');
const unavailable=sourceById.get('AKB15-S2117');
if(!official||!retrospective||!unavailable)throw new Error('Missing indexed Naeba source IDs');
official.retrieved_at='2026-11-23';
official.observed_via='Directly reopened on 2026-11-23. The article body names 19 planned tour participants, notes three expected late arrivals on the night of Oct. 20 because of futsal, and warns that the planned roster may change. The source body does not display an original publication timestamp.';
retrospective.retrieved_at='2026-11-23';
retrospective.observed_via='Directly reopened on 2026-11-23. The 2015 article is labeled 2015-03-11 17:00 and attributes its Naeba paragraph to the Jan. 2010 issue of EX大衆; the original magazine issue was not independently opened.';
unavailable.retrieval_status='Search-index excerpt for one author’s 2007-10-06 post reports ¥39,800 and reservations filling in 30 minutes. Direct article open was attempted again on 2026-11-23 and returned cache miss. Retain as one contemporaneous author statement, not an official registration log, independent verification, capacity count, sales record or survey.';
unavailable.observed_via='Search-index excerpt only; direct open returned cache miss on both the earlier retrieval and 2026-11-23. No complete post text was available.';
writeJson({...sourceFile,value:sources});

const eventFile=readJson('data/research/2026-10-25-akb-milestones/events.json');
const event=eventFile.value.find(row=>row.id===eventId);
if(!event)throw new Error('Missing indexed Naeba event');
event.member_ids=memberIds;
event.member_names_ja=memberNames;
event.playability='runtime_code_wired_unverified; two optional dated news encounters reuse the existing official notice and later secondary retrospective. Keep the official 19-person planned roster distinct from actual attendance; do not model registration, payment, odds, transport, leave approval, attendance, member contact or private response.';
event.scope_note='The official notice lists 19 planned participants and warns that the list could change; it expects three people to join from the night of October 20. The later 2015 retrospective says the trip happened and repeats figures attributed to a 2010 magazine, but no original tour terms, final roster or attendance record was retrieved. This is one group event family; roster lines are not counted member-year evidence.';
writeJson({...eventFile,value:eventFile.value});

const memberEventFile=readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const memberEvents=memberEventFile.value.filter(row=>row.related_event_id===eventId);
if(memberEvents.length!==19||new Set(memberEvents.map(row=>row.member_id)).size!==19)throw new Error(`Expected 19 unique Naeba planned-roster rows, got ${memberEvents.length}`);
for(const row of memberEvents){
  if(row.member_year_counted!==false)throw new Error(`Unexpected member-year credit on ${row.id}`);
  row.playability='runtime_code_wired_unverified; this member is listed as planned in the official 2007 notice, not confirmed as an as-run participant. A player may inspect or defer the public roster; no actual attendance, meeting or personal response is implied.';
}
writeJson({...memberEventFile,value:memberEventFile.value});

const criteria=[
  ['A','Keep the 2007 official notice, its planned roster, and the 2015 retrospective as separate source layers; preserve unknown official-blog publication time.','AKB15-S2116; AKB15-S2118'],
  ['B','Present one-night/two-day travel and 19 names as planned only; retain the warning that the roster could change.','AKB15-S2116; events.json#akb-2007-naeba-one-night-two-day-fan-bus-tour'],
  ['C','Attribute the three expected Oct. 20 night arrivals and futsal reason to the announcement; do not infer that they arrived or that other planned members attended.','AKB15-S2116'],
  ['D','Do not expose later reported price/capacity as if known by a 2007 player; use the amount only in the 2015 retrospective context.','AKB15-S2117; AKB15-S2118; src/world/akb-moments-v61.ts'],
  ['E','Label ¥39,800, 200-person capacity and 30-minute sell-out as later secondary retellings; the cited 2010 magazine original and official tour contract were not retrieved.','AKB15-S2117; AKB15-S2118'],
  ['F','Do not turn price, capacity, booking, eligibility or attendance into player purchase, odds, affordability threshold or guaranteed access.','src/sim/akb-life.ts; AKB15-S2116; AKB15-S2118'],
  ['G','Expose all 19 official planned identities through the unified member roster, random suggestions and full-list/defer/skip flow; do not call it a complete 2007 active-member census.','src/world/akb-members-v33.ts; member-events.json'],
  ['H','Keep all 19 event-scope links and central member-event rows marked member_year_counted=false; no attendance evidence or member-year credit is added.','member-events.json#2007_akb48_naeba_one_night_two_day_fan_bus_tour_planned_roster'],
  ['I','Make school, rotating shifts, work, income, household resources and location alter only the player’s planning prompt; do not claim leave was approved or travel occurred.','src/sim/akb-life.ts'],
  ['J','Offer reading, saving, personal schedule/budget comparison, delayed reflection and generic skip; no real booking, payment or travel action is emitted.','src/sim/akb-life.ts'],
  ['K','Connect the 2015 reflection to the 2007 notice only when the fictional player previously saved/read it; label this as personal memory order, not historical causation.','src/sim/akb-life.ts; src/world/akb-moments-v61.ts'],
  ['L','Do not reproduce official-post health absence details or invent any named member reaction, dialogue, relationship or fan-wide sentiment.','AKB15-S2116; src/world/akb-moments-v61.ts'],
  ['M','Freeze growth-0.70.0 and retain its engine/life snapshots; activate .71 with moments v61, members v33 and save schema 1.','src/sim/engine-v70.ts; src/sim/akb-life-v70.ts; src/sim/engine.ts'],
  ['N','Retain 58 legacy routes from growth-0.70.0 through growth-0.13.0 and keep old-save/replay claims unverified.','src/sim/engine.ts'],
  ['O','Update research, source, runtime, QA, progress, task, README and handoff records; do not mark this slice runtime verified.','H721 files; config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
];
const playableFile=readJson('config/qa/playable-slice-matrix.json');
const feature={
  id:'H721-2007-naeba-fan-tour-and-2015-retrospective',
  title:'2007苗場一泊二日巴士旅行：預定名單、生活取捨與多年後回望',
  status:'runtime_code_wired_unverified',
  scope:'Two optional dated encounters in one event family. The 2007 card uses the official planned roster; the 2015 card uses only a later secondary retelling. The unified event roster includes 19 announced names. Player choices can read, save, compare personal work/school/household/time resources, defer or skip. No ticket purchase, application, payment, travel, leave approval, attendance, actual as-run roster, odds, or member-private response is modeled.',
  acceptance:criteria.map(([id,criterion,source])=>({id:`H721-${id}`,criterion,source,implemented:true,runtime_verified:false})),
  runtime_verified:false,
  evidence:['AKB15-S2116','AKB15-S2117','AKB15-S2118','AKB15-C2233','data/research/2026-10-25-akb-milestones/events.json#akb-2007-naeba-one-night-two-day-fan-bus-tour','data/research/2026-10-25-akb-milestones/member-events.json#2007_akb48_naeba_one_night_two_day_fan_bus_tour_planned_roster','src/world/akb-moments-v61.ts','src/world/akb-members-v33.ts','src/sim/akb-life.ts'],
  note:'Two cards represent one event family. All 19 central member-event rows remain planned-roster-only and member_year_counted=false. This matrix records static code wiring only; no build, test, browser, gameplay, save/load, old-save import or replay was run.'
};
const existingFeature=playableFile.value.features.findIndex(row=>row.id===feature.id);
if(existingFeature<0)playableFile.value.features.push(feature);else playableFile.value.features[existingFeature]=feature;
if(playableFile.value.features.length!==138)throw new Error(`Unexpected playable feature total: ${playableFile.value.features.length}`);
playableFile.value.engine_version='growth-0.71.0';
playableFile.value.updated_at='2026-11-23';
writeJson(playableFile);

const historyFile=readJson('config/qa/history-interaction-matrix.json');
const historyRow={
  id:'H721',
  subject:'2007苗場一泊二日巴士旅行：官方預定名單與2015年二手回顧',
  year_range:'2007–2015',
  claim_ids:['AKB15-C2233'],
  claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'Reopened the indexed official 2007 planned-roster notice and the 2015 retrospective. The cited 2010 magazine original, official contract, final roster and actual attendance remain unavailable/unknown. The contemporaneous 2007 blog returned cache miss and remains a single-author search excerpt.',
  runtime_status:'partial_mechanism',
  runtime_verified:false,
  acceptance_contract:'Offer a 2007 optional notice and a 2015 optional reflection. Keep the official 19-person planned roster distinct from actual attendance. Attribute ¥39,800/200/30-minute sell-out only to the 2015 article retelling a Jan. 2010 magazine; do not model affordability gates, purchase, odds, registration, travel or leave approval from those figures. Reuse all 19 existing unified-member rows as planned-only, with member_year_counted=false. Permit player schedule/budget comparison, selection/defer/skip and personal memory callback; no actual attendance or member-private interaction.',
  evidence:['AKB15-S2116','AKB15-S2117','AKB15-S2118','AKB15-C2233','src/world/akb-moments-v61.ts','src/world/akb-members-v33.ts','src/sim/akb-life.ts'],
  partial_mechanism_verified:false,
  tested_engine:'growth-0.71.0 code-wired; static inspection only',
  note:'One event family, two news cards, 19 planned member scopes reused, no new central source/claim/group-event/member-event/member-year/topic rows. Runtime and compatibility remain unverified.'
};
const existingHistory=historyFile.value.rows.findIndex(row=>row.id==='H721');
if(existingHistory<0){historyFile.value.rows.push(historyRow);historyFile.value.counts.rows+=1;historyFile.value.counts.checks+=1;historyFile.value.counts.partial_mechanism+=1;}
else historyFile.value.rows[existingHistory]=historyRow;
historyFile.value.date='2026-11-23';
historyFile.value.runtime='growth-0.71.0';
historyFile.value.current_engine='growth-0.71.0';
historyFile.value.overall_completion_percentage=null;
historyFile.value.member_year_denominator='unknown';
historyFile.value.research_budget_checkpoints??=[];
const checkpoint={id:'H721',scope:'Integrate one existing early-era fan-travel event family from the bounded H675 candidate reserve; source-bounded runtime content, no new member-year credit.',candidate_baseline_after_h719_h720:{families:27,leads:125},selected_family:eventId,selected_h675_member_year_leads:9,selected_planned_member_event_rows:19,retired_families:1,retired_candidate_leads:9,new_sources:0,new_claims:0,new_group_events:0,new_member_events:0,new_member_years:0,new_topics:0,runtime_moments_added:2,candidate_pool_after:{families:26,leads:116},member_year_rows_known:1330,member_year_rows_meeting_floor_known_lower_bound:526,assignment_slots_to_floor:1688,full_member_year_denominator:null,runtime_verified:false,validation:'Static source, event/member-event identity, code wiring, version, matrix and backup inventory inspection only; no validator, typecheck, build, tests, browser, gameplay, save/load, old-save import or replay.'};
const oldCheckpoint=historyFile.value.research_budget_checkpoints.findIndex(row=>row.id==='H721');
if(oldCheckpoint<0)historyFile.value.research_budget_checkpoints.push(checkpoint);else historyFile.value.research_budget_checkpoints[oldCheckpoint]=checkpoint;
writeJson(historyFile);

const manifest={
  id:'H721',date:'2026-11-23',status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.70.0',moments:'v60',members:'v32',save_schema:1,playable_features:137,history:{rows:575,checks:574,partial_mechanism:50,gap:522,reference_study_only:2,runtime_verified:0}},
  additions:{engine:'growth-0.71.0',moments:'v61',members:'v33',save_schema:1,moment_ids:[noticeId,retrospectiveId],member_event_scopes:19,central_source_rows:0,central_claim_rows:0,central_group_events_added:0,central_group_events_updated:1,central_member_events_added:0,central_member_events_updated:19,central_member_years:0,central_topics:0,playable_features:138,criteria:criteria.length,criteria_code_wired:criteria.length,criteria_runtime_verified:0},
  sources:{directly_opened:2,reopened:2,page_attempts:3,failed_open_attempts:1,failed_source_id:'AKB15-S2117',failed_reason:'The contemporaneous personal blog returned cache miss; retained as search-index excerpt only.',source_ids:['AKB15-S2116','AKB15-S2117','AKB15-S2118'],updated_retrieved_at:['AKB15-S2116','AKB15-S2118'],publication_date_status:{official_notice:'original article timestamp unknown; search index labels Oct. 10 and linked detail page says it would update Oct. 11 morning',retrospective:'2015-03-11 17:00 displayed; Naeba paragraph cites Jan. 2010 EX大衆, original issue not independently opened'},secondary_reported_figures:{price_yen:39800,capacity:200,sellout_minutes:30,officially_verified:false,used_for_player_cost_gate:false}},
  event:{id:eventId,previously_indexed:true,member_scope_count:19,member_event_links_reused:19,planned_roster_only:true,as_run_roster:false,actual_attendance:'unknown',member_year_rows_added:0,topic_rows_added:0},
  candidate_pool_reconciliation:{baseline:{families:29,leads:157},after_h719:{families:28,leads:135,retired_family:'akb-2016-team8-okinawa-anniversary-scheduled',retired_leads:22},after_h720:{families:27,leads:125,retired_family:'akb-draft3-fan-vote-selections-as-run-2018-01-21',retired_leads:10},selected_h721:{family:eventId,retired_leads:9,planned_member_rows:19,member_year_credit_added:0},remaining:{families:26,leads:116,accepted_assignments:0},member_year_known_rows:1330,rows_meeting_floor:526,assignment_slots_to_floor:1688,full_denominator:null},
  verification:{performed:'Static source reopen/status, event and 19 member-event scope comparison, version route, matrix and backup inventory inspection only.',not_run:['research validator','typecheck','build','tests','browser','gameplay','save/load','old-save import','replay'],runtime_verified:false,overall_completion_percentage:null,full_member_year_denominator:null,backup_manifests:['output/h721/prewrite-2026-11-23/manifest.json','output/h721/prewrite-data-2026-11-23/manifest.json']}
};
fs.writeFileSync(path.join(root,'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h721.json'),JSON.stringify(manifest,null,2)+'\n','utf8');

const reconciliation={
  schema:1,id:'H721-member-year-candidate-event-reconciliation',created_at:'2026-11-23',status:'static_source_scope_reconciliation_runtime_unverified',runtime_verified:false,
  baseline:{distinct_candidate_event_families:29,candidate_member_year_assignment_leads:157,candidate_assignments_accepted:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},
  completed_slices:[
    {runtime_slice:'H719',event_family_id:'akb-2016-team8-okinawa-anniversary-scheduled',families_retired:1,scheduled_roster_leads_retired:22,member_year_credit_added:0},
    {runtime_slice:'H720',event_family_id:'akb-draft3-fan-vote-selections-as-run-2018-01-21',families_retired:1,nomination_only_leads_retired:10,member_year_credit_added:0},
    {runtime_slice:'H721',event_family_id:eventId,families_retired:1,planned_roster_leads_retired:9,planned_member_rows_reused:19,member_year_credit_added:0},
  ],
  pool_after_h719:{distinct_event_families:28,candidate_member_year_assignment_leads:135},
  pool_after_h720:{distinct_event_families:27,candidate_member_year_assignment_leads:125},
  selected_h721:{candidate_assignment_rows_in_h675:9,member_names:['佐藤由加理','早野薫','小林香菜','戸島花','大堀恵','松原夏海','川崎希','成田梨紗','篠田麻里子'],all_candidate_rows_member_year_counted:false,central_planned_member_event_rows:19,all_planned_member_event_rows_counted:false,source_ids:['AKB15-S2116','AKB15-S2117','AKB15-S2118'],member_year_or_topic_rows_added:0,reason:'The nine H675 leads are part of a planned-only fan-tour roster and do not establish that any named member attended. All 19 central member-event rows remain member_year_counted=false. Runtime integration does not upgrade planned participation to attendance.'},
  remaining_candidate_pool_after_h721:{distinct_event_families:26,candidate_member_year_assignment_leads:116,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},
  verification:{method:'Static exact-ID comparison against H675 candidate assignments, the existing Naeba event and 19 member-event rows, plus H719/H720/H721 family retirement records.',h675_lead_count_matches:true,official_roster_member_count:19,planned_event_rows_match:true,member_year_credit_added:0,runtime_verified:false,research_validator_run:false}
};
fs.writeFileSync(path.join(root,'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h721.json'),JSON.stringify(reconciliation,null,2)+'\n','utf8');
console.log(`H721 metadata applied: 2 moments, ${members.length} planned roster identities, ${criteria.length} code-wired criteria; 0 runtime tests.`);
