import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const read=(name)=>{
  const file=path.join(root,name),raw=fs.readFileSync(file,'utf8');
  return {file,bom:raw.charCodeAt(0)===0xfeff,crlf:raw.includes('\r\n'),value:JSON.parse(raw.replace(/^\uFEFF/,''))};
};
const write=({file,bom,crlf,value})=>{
  let raw=JSON.stringify(value,null,2)+'\n';
  if(crlf)raw=raw.replace(/\n/g,'\r\n');
  fs.writeFileSync(file,(bom?'\uFEFF':'')+raw,'utf8');
};
const momentIds=['akb-2018-draft3-fan-representative-method','akb-2018-draft3-fan-representative-results'];
const playable=read('config/qa/playable-slice-matrix.json');
const criteria=[
  ['A','Keep the official guide and same-day event report as separate primary/secondary evidence; preserve unknown original publication time for the guide.','AKB15-S2318; AKB15-S1799'],
  ['B','Describe the official process as team representative fans voting for 15 teams; Team 8 and research students were excluded from those 15 teams.','AKB15-C2312'],
  ['C','State SHOWROOM login, per-round voting and maximum ten votes per candidate; do not infer the unresolved paid-account eligibility details.','AKB15-S2318; AKB15-C2312'],
  ['D','Keep the official guide profile numbering through 72 as of Jan. 19 separate from ORICON’s event-day count of 68; leave the four-count difference unexplained.','AKB15-S2318; AKB15-S1799'],
  ['E','Attribute 68 candidates and 55 nominees to ORICON’s Jan. 21 same-day report; do not call these official full-cast or accepted-member totals.','AKB15-C1855'],
  ['F','Use only reported public scenes: 矢作萌夏 lottery to Team K, Team K’s later 小林蘭 selection, and 岡部麟’s public welcome.','AKB15-C1856; src/world/akb-moments-v60.ts'],
  ['G','Separate event date Jan. 21, source publication date, candidate profile date Jan. 19, and simulated availability Jan. 22.','src/world/akb-moments-v60.ts'],
  ['H','Offer optional method read/save and result read/follow/save actions plus a generic skip; charge abstract time only.','src/sim/akb-life.ts'],
  ['I','Use student, shift-work, employed and other-life-stage prompts without asserting historical exposure or access.','src/sim/akb-life.ts'],
  ['J','Do not model SHOWROOM account creation, paid eligibility, region access, real votes, applications, nominations by the player, or member-private replies.','src/sim/akb-life.ts; AKB15-S2318'],
  ['K','Expose the 25 source-linked AKB identities in one event-scoped member table: seven named incumbent public-scene roles plus eighteen named nominees; not a full 68/72 candidate list or complete event cast.','src/world/akb-members-v32.ts; events.json#akb-draft3-fan-vote-selections-as-run-2018-01-21'],
  ['L','Preserve candidate identity status and event date; do not infer candidate acceptance, generation, accession, departure, or continuous membership from a nomination.','src/world/akb-members-v32.ts; events.json'],
  ['M','Allow random member prompts, full-list selection, defer and skip through the existing member-roster flow; selection means player curiosity only.','src/sim/akb-life.ts; src/world/akb-members-v32.ts'],
  ['N','Connect an earlier Yahagi-focused memory to the 2019 「サステナブル」Center announcement only as player-specific delayed reading order, not causation or personal contact.','src/sim/akb-life.ts; src/world/akb-moments-v13.ts'],
  ['O','Reuse one existing group event and its 25 member-event rows; add no member-year or topic coverage and keep overall/member-year denominator unknown.','events.json; member-events.json; config/qa/history-interaction-matrix.json'],
  ['P','Freeze growth-0.69.0; activate .70 with moments v60/members v32, schema 1, and all .69–.13 legacy routes.','src/sim/engine-v69.ts; src/sim/akb-life-v69.ts; src/sim/engine.ts; src/sim/save.ts'],
  ['Q','Mark 17 criteria code-wired and unverified; no runtime, build, validator, UI, gameplay, save/load, old-save, or replay result is claimed.','H720 QA report; H720 manifest'],
];
const feature={
  id:'H720-2018-akb-group-draft3-vote-and-results',
  title:'2018第三回AKB48グループドラフト会議：投票規則、公開選隊與候補名單',
  status:'runtime_code_wired_unverified',
  scope:'Two optional after-event news encounters using the official method guide and the same-day ORICON results report. Member selection reuses the unified member table for 25 article-linked AKB identities; neither identity scope nor the article is a full event cast/candidate list. No player voting, candidate acceptance, access entitlement, formal membership date, or private interaction is generated.',
  acceptance:criteria.map(([id,criterion,source])=>({id:`H720-${id}`,criterion,source,implemented:true,runtime_verified:false})),
  verification_note:'Static source/data/code/route/matrix inspection only. Official guide numbering through 72 as of Jan. 19 and ORICON event-day count 68 remain discrepant and unexplained. No research validator, typecheck, build, tests, browser, gameplay, save/load, old-save, or replay.'
};
const featureIndex=playable.value.features.findIndex(x=>x.id===feature.id);
if(featureIndex<0)playable.value.features.push(feature);else playable.value.features[featureIndex]=feature;
playable.value.engine_version='growth-0.70.0';
playable.value.updated_at='2026-11-23';
write(playable);

const history=read('config/qa/history-interaction-matrix.json');
const historyRow={
  id:'H720',subject:'2018第三回AKB48グループドラフト会議：代表粉絲投票、候補隊伍指名與公開反應',year_range:'2018',
  claim_ids:['AKB15-C1855','AKB15-C1856','AKB15-C2312'],claim_source:'data/research/2026-10-25-akb-milestones/claims.json',
  research_status:'Reused the existing same-day ORICON event report and directly opened the official guide PDF. Added one official rule claim/source; updated the existing event and 25 existing member-event playability labels. The profile list numbered through 72 as of 2018-01-19 and ORICON event-day report of 68 remain unreconciled.',
  runtime_status:'partial_mechanism',runtime_verified:false,
  acceptance_contract:'Expose two optional after-event news moments: method guide and same-day results. Keep the team representative-voter rule, 15-team scope, SHOWROOM login and ten-vote-per-candidate cap bounded to the official guide. Keep 72 profile numbers as of Jan. 19 distinct from ORICON’s 68 event-day candidates and 55 nominations; difference unexplained. Use only reported public scenes. Offer read/save/follow/skip and existing member suggestions/full-list/defer flow using 25 article-linked identities in the unified table. No real account, access, paid eligibility, player vote, candidate acceptance, formal membership date, purchase, attendance or member-private relationship. Use abstract time; 2019 callback only records player memory order.',
  evidence:['AKB15-S1799','AKB15-S2318','AKB15-C1855','AKB15-C1856','AKB15-C2312','data/research/2026-10-25-akb-milestones/events.json#akb-draft3-fan-vote-selections-as-run-2018-01-21','data/research/2026-10-25-akb-milestones/member-events.json#akb_2018_draft3_fan_voting_and_member_reactions','src/world/akb-moments-v60.ts','src/world/akb-members-v32.ts','src/sim/akb-life.ts'],
  partial_mechanism_verified:false,tested_engine:'growth-0.70.0 code-wired; static inspection only',
  note:'Two optional cards represent one event family, not two distinct historical events. Twenty-five member-event links are reused; no member-year or topic coverage is added. UI/runtime/save/replay remain unverified.'
};
const historyIndex=history.value.rows.findIndex(x=>x.id==='H720');
if(historyIndex<0){
  history.value.rows.push(historyRow);
  history.value.counts.rows+=1;
  history.value.counts.checks+=1;
  history.value.counts.partial_mechanism+=1;
}else history.value.rows[historyIndex]=historyRow;
history.value.date='2026-11-23';
history.value.runtime='growth-0.70.0';
history.value.current_engine='growth-0.70.0';
history.value.overall_completion_percentage=null;
history.value.member_year_denominator='unknown';
write(history);

const manifest={
  id:'H720',date:'2026-11-23',status:'runtime_code_wired_unverified',
  baseline:{engine:'growth-0.69.0',moments:'v59',members:'v31',save_schema:1,playable_features:136,history:{rows:574,checks:573,partial_mechanism:49,gap:522,reference_study_only:2,runtime_verified:0}},
  additions:{engine:'growth-0.70.0',moments:'v60',members:'v32',save_schema:1,moment_ids:momentIds,member_event_scopes:25,reported_incumbent_identities:7,reported_nominee_identities:18,central_source_rows:1,central_claim_rows:1,central_group_events:0,central_member_events:0,central_member_years:0,central_topics:0,playable_features:137,criteria:17,criteria_code_wired:17,criteria_runtime_verified:0},
  sources:{directly_opened:2,reopened:1,page_attempts:3,failed_open_attempts:1,failed_endpoint:'Official Draft event announcement page returned HTTP 404; excluded from evidence and no source row added.',source_ids:['AKB15-S1799','AKB15-S2318'],claims_added:['AKB15-C2312'],official_guide_publication_timestamp:'unknown',official_profile_numbers_through:72,profile_status_date:'2018-01-19',oricon_event_day_candidates:68,oricon_nominated:55,unresolved_count_difference:4},
  event:{id:'akb-draft3-fan-vote-selections-as-run-2018-01-21',previously_indexed:true,member_event_links_reused:25,member_year_rows_added:0,topic_rows_added:0,full_event_cast:false,full_candidate_roster:false},
  candidate_pool_reconciliation:{baseline_distinct_event_families:29,baseline_candidate_member_year_assignments:157,prior_completed_slice:{runtime_slice:'H719',event_family:'akb-2016-team8-okinawa-anniversary-scheduled',families_retired:1,scheduled_roster_leads_retired:22,member_year_credit_added:0,reserve_after_slice:{families:28,leads:135}},selected_runtime_event_family:'akb-draft3-fan-vote-selections-as-run-2018-01-21',candidate_member_year_leads_retired_from_pool:10,reason:'H719 previously retired the Team 8 Okinawa family and 22 scheduled-roster leads. The ten H720 H675 assignment rows are candidate nominations marked member_year_counted=false. Seven incumbent-scene rows are already counted in the shared 2018 topic. H720 adds no member-year coverage.',remaining_distinct_event_families:27,remaining_candidate_member_year_assignments:125,member_year_known_rows_unchanged:1330,member_year_rows_meeting_floor_unchanged:526,remaining_topic_assignment_slots_unchanged:1688,full_member_year_denominator:null},
  verification:{performed:'Static source, JSON/matrix, code wiring, version route, schema allowlist, backup inventory, and source-linked identity inspection only.',not_run:['research validator','typecheck','build','tests','browser','gameplay','save/load','old-save import','replay'],runtime_verified:false,overall_completion_percentage:null,full_member_year_denominator:null,backup_manifest:'output/h720/prewrite-2026-11-23/manifest.json'}
};
fs.writeFileSync(path.join(root,'data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h720.json'),JSON.stringify(manifest,null,2)+'\n','utf8');
const reconciliation={schema:1,id:'H720-member-year-candidate-event-reconciliation',created_at:'2026-11-23',status:'static_source_scope_reconciliation_runtime_unverified',runtime_verified:false,baseline_artifacts:['data/research/2026-10-25-akb-milestones/akb-launch-priority-event-budget-h718.json','data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h675.json','data/research/2026-10-25-member-chronology/member-year-coverage.json','data/research/2026-10-25-akb-milestones/runtime-vertical-slice-h719.json'],baseline:{distinct_candidate_event_families:29,candidate_member_year_assignment_leads:157,candidate_assignments_accepted:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},prior_completed_slice:{runtime_slice:'H719',event_family_id:'akb-2016-team8-okinawa-anniversary-scheduled',family_retired_from_h718_h675_reserve:true,candidate_assignment_leads_retired:22,candidate_assignments_accepted:0,member_year_or_topic_rows_added:0,reason:'H719 integrated the indexed family; planned-roster leads are not completed attendance/member-year evidence and remain member_year_counted=false.'},reserve_after_h719_before_h720:{distinct_event_families:28,candidate_member_year_assignment_leads:135,accepted_assignments:0},reconciliation:{event_family_id:'akb-draft3-fan-vote-selections-as-run-2018-01-21',runtime_slice:'H720',family_selected_for_runtime:true,candidate_assignment_rows_in_h675:10,candidate_assignment_member_names:['岡田梨奈','本田そら','原澤音妃','大盛真歩','吉橋柚花','蔵本美結','大竹ひとみ','佐藤詩識','勝又彩央里','小林蘭'],candidate_rows_member_year_counted:0,incumbent_rows_already_counted:7,nominee_rows_not_counted_as_member_year:18,member_year_or_topic_rows_added:0,candidate_assignment_credit_added:0,candidate_leads_retired_from_pool:10,reason:'All ten H720 leads are candidate nominations marked member_year_counted=false; the seven incumbent public-scene records already appear in the shared 2018 topic. No new counted member-year topic was added.',source_ids:['AKB15-S1799','AKB15-S2318'],related_group_event_id:'akb-draft3-fan-vote-selections-as-run-2018-01-21',related_member_event_topic_group:'akb_2018_draft3_fan_voting_and_member_reactions'},remaining_candidate_pool_after_h720:{distinct_event_families:27,candidate_member_year_assignment_leads:125,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null,warning:'H719 retired one family and 22 scheduled-roster leads; H720 retired one family and ten nomination-only leads. Reserve changes do not change counted member-year coverage, fill assignment slots, or establish a complete denominator.'},verification:{method:'Static exact-ID comparison against H675 candidate leads, completed H719/H720 family retirements, group event member_ids, member-events member_year_counted flags, and member-year-coverage topic IDs.',member_name_id_scope_matches:true,event_ids_match_h675_leads:true,runtime_verified:false,research_validator_run:false}};
fs.writeFileSync(path.join(root,'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h720.json'),JSON.stringify(reconciliation,null,2)+'\n','utf8');
console.log('H720 matrix and manifest updated');
