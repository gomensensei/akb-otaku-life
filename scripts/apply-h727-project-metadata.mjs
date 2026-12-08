import fs from 'node:fs';

const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const write=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const family='akb-bingo-single-tower-shibuya-lottery-event-2007-07-20';
const moments=['akb-bingo-single-tower-lottery-notice-2007-07-20','akb-2007-bingo-shibuya-winner-number-check-window-2007-07-19','akb-2007-bingo-shibuya-separate-entry-draw-2007-07-20'];

const sources=read(base+'sources.json');
const source=sources.find(row=>row.id==='AKB15-S42');
if(!source||source.url!=='https://ameblo.jp/akihabara48/entry-10039920992.html')throw new Error('H727 official source missing or changed');
source.retrieved_at='2026-11-23';
source.last_retrieval_attempt_at='2026-11-23';
source.current_retrieval_status='directly_reopened_2026-11-23';
source.observed_via='Directly reopened the AKB48 Official Blog notice on 2026-11-23. It schedules a Tower Records Shibuya-only「BINGO!」lottery/game/handshake event for July 20, 2007 at 19:00, lists 14 planned participants, and gives the July 17 product-arrival through July 18 23:00 in-store purchase window, one numbered ticket per CD, July 19 noon planned number announcement, July 20 17:30 ticket exchange and a separately drawn admission number. It caps handshakes at one per person, warns against early/overnight queueing, and gives no CD price, stock, winning total, odds, as-run report or individual attendance. The indexed rendering shows 2007-07-15 07:38:08 JST, but the directly opened body does not render that timestamp.';
source.retrieval_status='Direct official blog notice reopened 2026-11-23. Advance schedule and planned roster only; actual event completion, individual attendance, CD price, stock, winning total and odds remain unknown.';
write(base+'sources.json',sources);

const events=read(base+'events.json');
const event=events.find(row=>row.id===family);
if(!event||event.source_ids?.join(',')!=='AKB15-S42')throw new Error('Expected existing H541 event family and source');
event.playability='runtime_code_wired_unverified; H727 offers optional dated reading and comparison choices for the official July 15 notice, the July 19 planned winner-number publication window and the July 20 planned exchange/event schedule. The player can review the designated-store purchase window, budget, school/work schedule, residence, travel and family constraints or save/skip. No CD purchase, winning/losing result, admission ticket, event completion, attendance or handshake is generated.';
event.scope_note+=' H727 wires the existing event family into three optional fictional news encounters; the announcement timestamp is retained with its indexed-rendering provenance. The 14 names remain planned participants only (13 canonical identities and one candidate crosswalk entry in the current register). Existing member-event rows and their three prior counted flags are preserved; no new member-year credit is added.';
write(base+'events.json',events);

const memberEvents=read(base+'member-events.json');
const rosterRows=memberEvents.filter(row=>row.related_event_id===family);
if(rosterRows.length!==14)throw new Error(`Expected 14 pre-existing planned-roster rows, got ${rosterRows.length}`);
const countedBefore=rosterRows.filter(row=>row.member_year_counted===true).map(row=>row.id).sort();
if(countedBefore.length!==3)throw new Error(`Expected three pre-existing counted flags to preserve, got ${countedBefore.length}`);
for(const row of rosterRows){
  row.playability='code_wired_unverified; selectable only as an optional planned-name reading focus when the existing roster threshold permits; not evidence of event completion, individual attendance, private interaction or a newly accepted member-year topic.';
  row.scope_note=(row.scope_note??'')+' H727 only reuses the source-backed planned-name record. All pre-existing member_year_counted values are preserved; no new credit is created.';
}
if(rosterRows.filter(row=>row.member_year_counted===true).map(row=>row.id).sort().join('|')!==countedBefore.join('|'))throw new Error('H727 unexpectedly changed an existing member-year counted flag');
write(base+'member-events.json',memberEvents);

const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json';
const reconciliation=read(reconciliationPath);
const reserveBefore=reconciliation.remaining_candidate_pool_after_h726;
if(reserveBefore?.distinct_event_families!==21||reserveBefore?.candidate_member_year_assignment_leads!==65)throw new Error('H727 expected current reserve 21 families / 65 leads');
if((reconciliation.completed_slices??[]).some(row=>row.runtime_slice==='H727'))throw new Error('H727 candidate retirement already recorded');
reconciliation.id='H727';
reconciliation.created_at='2026-11-23';
reconciliation.baseline={distinct_event_families:21,candidate_member_year_assignment_leads:65,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.candidate_comparison=[
  {event_family_id:family,candidate_member_year_assignment_leads:1,source_ids:['AKB15-S42'],fit:'Early-era Tower Records Shibuya single-purchase lottery with a separate admission draw, strict shop/time window and one-handshake cap; reuse all existing 14 planned-name records without turning them into 14 new credits.'},
  {event_family_id:'akb-2012-team-b-waiting-opening-scheduled',candidate_member_year_assignment_leads:12,source_ids:['AKB15-S668'],fit:'Larger single theater-opening thread; currently represented by one official pre-event source and has a less distinct player constraint profile than the store-only double lottery.'},
  {event_family_id:'akb-2017-team8-halloween-theater-event',candidate_member_year_assignment_leads:6,source_ids:[],fit:'Team 8 theater seasonal event with a child-ticket pathway; useful later for family-access contrast, but H727 prioritizes a source-linked early-era store campaign.'},
];
reconciliation.completed_slices=[...(reconciliation.completed_slices??[]),{runtime_slice:'H727',event_family_id:family,candidate_leads_retired:1,existing_planned_member_rows_reused:14,member_year_credit_added:0,new_central_history_rows:0}];
reconciliation.selected_h727={candidate_member_year_assignment_rows:1,event_family_id:family,event_date:'2007-07-20',available_dates:['2007-07-15','2007-07-19','2007-07-20'],source_ids:['AKB15-S42'],claim_ids:['AKB15-C2244'],official_scheduled_roster_names:14,existing_member_event_rows_reused:14,preexisting_counted_member_rows_preserved:countedBefore.length,canonical_member_identities:13,candidate_crosswalk_entries:1,new_group_event_rows:0,new_member_event_rows:0,member_year_credit_added:0,announcement_timestamp_provenance:'2007-07-15 07:38:08 JST appears in indexed rendering; not visible in directly opened body',actual_event_completion_known:false,price_odds_capacity_known:false,reason:'One remaining candidate lead represents this historically constrained store campaign. The documented event supports the purchase-window and separate-draw mechanics; absent price, odds and as-run report stay unknown. Reuse the existing planned roster and member-event rows without inflating coverage counts.'};
reconciliation.remaining_candidate_pool_after_h727={distinct_event_families:20,candidate_member_year_assignment_leads:64,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.verification={method:'Direct official notice reopen plus exact existing event/member-row reuse, candidate-family count and static runtime/matrix inspection.',h675_baseline_matches:true,compared_event_families:3,retired_families:1,retired_candidate_leads:1,official_scheduled_roster_names:14,existing_member_event_rows_reused:14,preexisting_counted_rows_preserved:countedBefore.length,new_group_event_rows:0,new_member_event_rows:0,member_year_credit_added:0,runtime_verified:false,research_validator_run:false};
write(reconciliationPath,reconciliation);

const criteria=[
  ['A','Reuse the existing H541 Tower Records event family, AKB15-S42 and claim AKB15-C2244; do not create duplicate historical rows.','AKB15-S42; AKB15-C2244; events.json'],
  ['B','Keep the indexed publication timestamp and directly viewed page provenance separate.','sources.json; akb-moments-v67.ts'],
  ['C','Load the v67 moment catalogue and offer dated news windows on July 15, July 19 and July 20, 2007 without implying the player was present.','akb-moments-v67.ts; akb-life.ts'],
  ['D','Retain all 14 announced names as a planned roster, including the one candidate crosswalk, without calling it an as-run cast.','akb-members-v39.ts; member-events.json'],
  ['E','Represent the July 17 product-arrival to July 18 23:00 in-person Tower Records Shibuya purchase window and one numbered lottery ticket per CD.','AKB15-S42; akb-moments-v67.ts'],
  ['F','Keep reservations and purchases from July 19 outside the eligibility window.','AKB15-S42; akb-moments-v67.ts'],
  ['G','Do not invent CD price, stock, winning-ticket total, odds, event completion or individual attendance.','AKB15-S42; akb-moments-v67.ts; akb-life.ts'],
  ['H','Present July 19 noon only as the notice’s planned winner-number publication time; do not create a result.','AKB15-S42; akb-moments-v67.ts; akb-life.ts'],
  ['I','Keep July 20 17:30 ticket exchange separate from the additional admission-number draw and planned 19:00 event.','AKB15-S42; akb-moments-v67.ts'],
  ['J','Keep the one-handshake-per-person cap distinct from the number of tickets held.','AKB15-S42; akb-moments-v67.ts'],
  ['K','Let school age, work/shift schedule, residence, travel, household resources and family constraints shape optional reflection.','akb-life.ts'],
  ['L','Offer notice reading, budget/calendar comparison, save, follow-up reading and skip without purchase or attendance requirements.','akb-life.ts'],
  ['M','Personal follow-up echoes connect only a player’s own reading order and never imply causation or private member reaction.','akb-life.ts'],
  ['N','Reuse 14 existing named member-event rows; preserve the three pre-existing counted flags and add no member-year credit.','member-events.json; reconciliation H727'],
  ['O','Retire one family and one candidate lead while preserving known member-year rows 1,330, floor lower-bound rows 526, 1,688 open slots and null denominator.','reconciliation H727'],
  ['P','Freeze .76; activate .77, dispatch .76 through all four APIs and preserve schema 1 accepted-version routes.','engine-v76.ts; engine.ts; save.ts'],
  ['Q','Keep static wiring, research validation and runtime gameplay acceptance as separate evidence categories.','playable-slice-matrix.json; history-interaction-matrix.json; H727 manifest'],
];

const playable=read('config/qa/playable-slice-matrix.json');
if(playable.features.some(row=>row.id==='H727-2007-bingo-shibuya-store-lottery'))throw new Error('H727 playable feature already exists');
playable.engine_version='growth-0.77.0';
playable.updated_at='2026-11-23';
playable.features.push({id:'H727-2007-bingo-shibuya-store-lottery',title:'2007《BINGO!》：Tower Records渋谷店限定購買抽選與預定握手會',status:'runtime_code_wired_unverified',scope:'Three optional dated text encounters reuse the existing official notice and 14-name planned roster. Choices cover the July 17–18 shop-only CD window, budget/school/work/travel comparison, the July 19 planned winner-number notice and July 20 ticket-exchange/event schedule. No purchase, lottery result, entry ticket, event completion, attendance, handshake or private member response is generated.',acceptance:criteria.map(([letter,criterion,source])=>({id:`H727-${letter}`,criterion,source,implemented:true,runtime_verified:false})),runtime_verified:false,evidence:['AKB15-S42','AKB15-C2244',`data/research/2026-10-25-akb-milestones/events.json#${family}`,'data/research/2026-10-25-akb-milestones/member-events.json','src/world/akb-moments-v67.ts','src/world/akb-members-v39.ts','src/sim/akb-life.ts','src/sim/engine-v76.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static source/code/data/matrix inspection only. No build, tests, browser, gameplay, save/load, old-save or replay was run.'});
write('config/qa/playable-slice-matrix.json',playable);

const history=read('config/qa/history-interaction-matrix.json');
if(history.rows.some(row=>row.id==='H727'))throw new Error('H727 history row already exists');
history.rows.push({id:'H727',subject:'2007 Tower Records渋谷《BINGO!》CD購買抽選、分開換票與入場號抽選',year_range:'2007',claim_ids:['AKB15-C2244'],claim_source:base+'claims.json',research_status:'One official contemporaneous notice was directly reopened 2026-11-23. It defines a designated-store purchase window, numbered lottery ticket, planned July 19 number announcement, July 20 exchange and separate admission-number draw. Publication timestamp is sourced from indexed rendering; event completion and individual attendance are not established.',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.77.0 code-wired; static inspection only',acceptance_contract:'Three optional dated encounter windows based on one official advance notice. Preserve all 14 names as planned-only; separate purchase eligibility, winner-number publication, ticket exchange, admission-number draw and planned event. Do not infer player purchase, result, admission, event completion or attendance. Keep price/stock/odds unknown. Age, school/work, shifts, residence, household resources and family schedule shape optional reflection; keep reading, comparing, saving and skipping. Reuse 14 member-event rows and preserve three prior counted flags, with zero new member-year credit.',evidence:['AKB15-S42','AKB15-C2244',`data/research/2026-10-25-akb-milestones/events.json#${family}`,'data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json#selected_h727','src/world/akb-moments-v67.ts','src/world/akb-members-v39.ts','src/sim/akb-life.ts','src/sim/engine-v76.ts','src/sim/engine.ts','src/sim/save.ts'],note:'Static wiring only; no runtime trigger, UI roster display, engine execution, old save, save/load, replay or browser behavior was verified.'});
history.counts.rows=history.rows.length;
history.counts.checks=history.rows.filter(row=>row.acceptance_contract).length;
history.counts.partial_mechanism=history.rows.filter(row=>row.runtime_status==='partial_mechanism').length;
history.counts.runtime_verified_contracts=history.rows.filter(row=>row.runtime_verified===true).length;
history.current_engine='growth-0.77.0';
history.runtime='growth-0.77.0';
history.date='2026-11-23';
write('config/qa/history-interaction-matrix.json',history);

const manifest={schema:1,id:'H727',created_at:'2026-11-23',status:'runtime_code_wired_unverified',runtime_verified:false,engine_version:'growth-0.77.0',previous_engine_version:'growth-0.76.0',save_schema:1,moment_version:67,member_version:39,event_family_id:family,moments,sources:['AKB15-S42'],claims:['AKB15-C2244'],candidate_leads_retired:1,existing_group_event_rows_reused:1,existing_member_event_rows_reused:14,preexisting_counted_rows_preserved:countedBefore.length,official_scheduled_names:14,canonical_member_identities:13,candidate_crosswalk_entries:1,new_group_event_rows:0,new_member_event_rows:0,member_year_credit_added:0,candidate_reserve_before:{event_families:21,member_year_leads:65},candidate_reserve_after:{event_families:20,member_year_leads:64},known_member_year_baseline:{rows:1330,owner_floor_rows:526,remaining_assignment_slots:1688,full_denominator:null},criteria:criteria.map(([id,criterion,source])=>({id:`H727-${id}`,criterion,source,implemented:true,runtime_verified:false})),evidence:['AKB15-S42','AKB15-C2244',reconciliationPath,'src/world/akb-moments-v67.ts','src/world/akb-members-v39.ts','src/sim/akb-life.ts','src/sim/engine-v76.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static-only code/data/source/matrix audit. No typecheck, build, tests, browser, gameplay, save/load, old-save or replay was run.'};
write(base+'runtime-vertical-slice-h727.json',manifest);
console.log(`H727 metadata applied: 3 moments; 14 roster rows reused (${countedBefore.length} prior counted flags preserved); candidate reserve 20/64; playable features ${playable.features.length}; history ${history.counts.rows} rows/${history.counts.checks} checks.`);
