import fs from 'node:fs';

const read=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const write=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const family='akb-2010-yakushiji-dedication-concert';
const sourceIds=['AKB15-S1410','AKB15-S1411','AKB15-S1412','AKB15-S1413'];
const claimIds=['AKB15-C1417','AKB15-C1418','AKB15-C1419','AKB15-C1420'];
const momentIds=['akb-2010-yakushiji-presale-announcement-2010-07-24','akb-2010-yakushiji-planned-performers-2010-09-20','akb-2010-yakushiji-site-and-goods-plan-2010-09-25','akb-2010-yakushiji-performance-scheduled-day-2010-09-26','akb-2010-yakushiji-dvd-retrospective-2011-01-29'];
const sources=read(base+'sources.json');
for(const id of sourceIds){const row=sources.find(item=>item.id===id);if(!row)throw new Error('Missing H730 source '+id);row.retrieved_at='2026-11-23';row.observed_via=row.observed_via.replace(/^Directly opened AKB48 official/,'Directly reopened AKB48 official');}
write(base+'sources.json',sources);
const claims=read(base+'claims.json');
for(const id of claimIds)if(!claims.some(item=>item.id===id))throw new Error('Missing H730 claim '+id);
const events=read(base+'events.json');
const event=events.find(item=>item.id===family);if(!event)throw new Error('Missing H730 event family');
if(!event.playability.startsWith('research_only'))throw new Error('Keep the central historical event research_only; record H730 runtime wiring in the playable/history matrices only');
event.scope_note+=' Runtime roster scopes are scheduled-only links; the 2011 DVD catalogue confirms group-level completion but not final performer identities or individual attendance.';
write(base+'events.json',events);

const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json';
const reconciliation=read(reconciliationPath),before=reconciliation.remaining_candidate_pool_after_h729;
if(before.distinct_event_families!==19||before.candidate_member_year_assignment_leads!==52)throw new Error('Unexpected candidate reserve before H730');
const after={...before,distinct_event_families:18,candidate_member_year_assignment_leads:50};
reconciliation.selected_h730={event_family_id:family,event_date_range:'2010-07-24 to 2011-01-29',available_dates:momentIds.map(id=>id.slice(-10)),source_ids:sourceIds,claim_ids:claimIds,existing_group_event_rows_reused:1,existing_member_event_rows_reused:0,event_roster_scopes_added:22,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,new_member_year_rows:0,member_year_credit_added:0,candidate_family_retired:1,candidate_leads_retired:2,reason:'Reuse four directly reopened official sources to add a dated schedule-to-retrospective player path and a changeable planned performer roster. Keep final cast, ticket odds, individual attendance and player access unknown.'};
reconciliation.remaining_candidate_pool_after_h730=after;
reconciliation.status='static_source_scope_reconciliation_runtime_unverified';reconciliation.runtime_verified=false;write(reconciliationPath,reconciliation);

const criteria=[
 ['A','Load the v70 catalogue while retaining every v69 encounter and source link.','src/world/akb-moments-v70.ts'],
 ['B','Expose five dated moments in chronological order from 2010-07-24 through 2011-01-29.','src/world/akb-moments-v70.ts'],
 ['C','Link all four moments to their corresponding existing official source IDs.','AKB15-S1410–S1413'],
 ['D','Keep the July 15 paid-membership cutoff and do not offer retroactive eligibility after the July 24 notice.','AKB15-S1410; src/sim/akb-life.ts'],
 ['E','Represent July 24 scheduled date, doors, start, ticket price and included temple admission with source attribution.','AKB15-C1417'],
 ['F','Expose the official 22-name list as planned-only and retain the notice that changes may occur.','AKB15-C1418; src/world/akb-moments-v70.ts'],
 ['G','Attach exactly 22 event-scoped roster identities to the same canonical member registry.','src/world/akb-members-v42.ts'],
 ['H','Preserve 渡辺麻友 as a candidate identity and do not promote identity confidence from the event notice.','src/world/akb-members-v42.ts'],
 ['I','Offer roster self-selection, optional random suggestion, deferral and skip through the shared roster flow.','src/sim/akb-life.ts'],
 ['J','Expire the event roster after the 2011-01-29 retrospective date.','src/world/akb-members-v42.ts'],
 ['K','Separate 2010-09-25 merchandise prices and queue windows from actual purchase or sellout.','AKB15-C1419; src/sim/akb-life.ts'],
 ['L','Represent the 17:00 site clearance before the 17:15 concert entry plan.','AKB15-S1412'],
 ['M','Keep 2010-09-26 as scheduled-only until the later official DVD catalogue.','AKB15-C1420; src/sim/akb-life.ts'],
 ['N','Let the 2011 official catalogue confirm group-level performance without final cast or player viewing.','AKB15-S1413'],
 ['O','Vary player cues for school/age, work, rotating shifts, resources, care load and residence.','src/sim/akb-life.ts'],
 ['P','Keep all H730 read/save/calendar options free of required spending, ticket purchase, travel or attendance.','src/sim/akb-life.ts'],
 ['Q','Allow newcomers to enter through any available dated report, including the later retrospective.','src/world/akb-moments-v70.ts; src/sim/akb-life.ts'],
 ['R','Connect an earlier player memory only as personal reading order and delayed reflection, not historical causation.','src/sim/akb-life.ts'],
 ['S','Keep all 15 H730 response IDs typed, recorded, included in interest accounting and handled by a source-bounded response path.','src/sim/akb-life.ts'],
 ['T','Repair the concrete H729 response set in the .79 snapshot and pin engine-v79 to akb-life-v79.','src/sim/engine-v79.ts; src/sim/akb-life-v79.ts'],
 ['U','Activate growth-0.80.0 while retaining .79 and .78 dispatcher paths and schema 1 accepted versions.','src/sim/engine.ts; src/sim/save.ts'],
 ['V','Retain all existing claims and group event rows; add no central history row or member-year credit.','sources.json; claims.json; events.json; member-events.json'],
 ['W','Retire one selected event family and exactly two roster leads; preserve 18/50 candidate reserve and unknown denominator.',''+reconciliationPath],
 ['X','Update playable and history matrices with runtime acceptance explicitly false.','config/qa/playable-slice-matrix.json; config/qa/history-interaction-matrix.json'],
];
const acceptance=criteria.map(([id,criterion,source])=>({id:'H730-'+id,criterion,source,implemented:true,runtime_verified:false}));
const playablePath='config/qa/playable-slice-matrix.json',playable=read(playablePath);
if(playable.features.length!==146&& !playable.features.some(item=>item.id==='H730-2010-yakushiji-encounter-arc'))throw new Error('Unexpected playable matrix baseline');
playable.engine_version='growth-0.80.0';playable.updated_at='2026-11-23';
const feature={id:'H730-2010-yakushiji-encounter-arc',title:'2010薬師寺奉納公演：會員先行、預定出演名單、場地時限與官方事後回顧',status:'runtime_code_wired_unverified',scope:'Five optional dated encounters reuse one official performance family. Players may compare school/work/shift/family/location and resource constraints, read or preserve announcements, open the 22-name scheduled-only roster and focus/defer/skip, or meet the event first through the 2011 official DVD catalogue. The 2010 performance day remains scheduled-only until the later catalogue confirms group-level completion; no final cast, player access, ticket, travel, leave, goods purchase, or private response is invented.',acceptance,runtime_verified:false,evidence:[...sourceIds,...claimIds,family,...momentIds,'src/world/akb-moments-v70.ts','src/world/akb-members-v42.ts','src/sim/akb-life.ts','src/sim/engine-v79.ts','src/sim/akb-life-v79.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static source/data/code/matrix review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'};
const featureIndex=playable.features.findIndex(item=>item.id===feature.id);if(featureIndex<0)playable.features.push(feature);else playable.features[featureIndex]=feature;write(playablePath,playable);

const historyPath='config/qa/history-interaction-matrix.json',history=read(historyPath);
const historyRow={id:'H730',subject:'2010薬師寺奉納公演公告、預定出演名單、現場安排及官方DVD回顧',year_range:'2010-2011',claim_ids:claimIds,claim_source:base+'claims.json',research_status:'Four AKB48 official pages were directly reopened on 2026-11-23. The July notice gives a scheduled performance and limited membership advance lottery; the September roster is explicitly changeable; advance logistics describe a planned queue and site transition; the January 2011 official DVD catalogue confirms group-level completion but not final member identities.',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.80.0 code-wired; static inspection only',acceptance_contract:'Create five optional encounters on 2010-07-24, 2010-09-20, 2010-09-25, 2010-09-26 and 2011-01-29. Reflect age/school, work/shift, resources, family care and residence in player-facing schedule choices. Keep the 22-person roster scheduled-only and event-scoped; permit self-selection after the shared threshold, deferral and skip. Preserve the expired July 15 paid-membership cutoff. Keep event day scheduled-only until the later DVD catalogue confirms group-level performance; never infer final named cast, lottery, ticket, purchase, travel, leave, entry, attendance or DVD access.',evidence:[...sourceIds,...claimIds,family,...momentIds,reconciliationPath,'src/world/akb-moments-v70.ts','src/world/akb-members-v42.ts','src/sim/akb-life.ts','src/sim/engine-v79.ts','src/sim/akb-life-v79.ts','src/sim/engine.ts','src/sim/save.ts'],note:'Static wiring only. Exposure, interest gating, roster UI, callbacks, old-save behavior and replay have not been runtime-tested.'};
const historyIndex=history.rows.findIndex(item=>item.id==='H730');if(historyIndex<0)history.rows.push(historyRow);else history.rows[historyIndex]=historyRow;
history.counts.rows=history.rows.length;history.counts.checks=history.rows.filter(item=>item.acceptance_contract).length;
history.counts.partial_mechanism=history.rows.filter(item=>item.runtime_status==='partial_mechanism').length;
history.counts.runtime_verified_contracts=history.rows.filter(item=>item.runtime_verified===true).length;
history.current_engine='growth-0.80.0';history.runtime='growth-0.80.0';history.date='2026-11-23';write(historyPath,history);

const manifest={schema:1,id:'H730',created_at:'2026-11-23',status:'runtime_code_wired_unverified',runtime_verified:false,engine_version:'growth-0.80.0',previous_engine_version:'growth-0.79.0',save_schema:1,moment_version:70,member_version:42,event_family_ids:[family],moments:momentIds,sources:sourceIds,claims:claimIds,existing_group_event_rows_reused:1,existing_member_event_rows_reused:0,event_roster_scopes_added:22,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,new_member_year_rows:0,member_year_credit_added:0,candidate_families_retired:1,candidate_leads_retired:2,candidate_reserve_before:{event_families:19,member_year_leads:52},candidate_reserve_after:{event_families:18,member_year_leads:50},known_member_year_baseline:{rows:1330,owner_floor_rows:526,remaining_assignment_slots:1688,full_denominator:null},criteria:acceptance,evidence:[...sourceIds,...claimIds,family,...momentIds,reconciliationPath,'src/world/akb-moments-v70.ts','src/world/akb-members-v42.ts','src/sim/akb-life.ts','src/sim/engine-v79.ts','src/sim/akb-life-v79.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static source/data/code/matrix review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'};
write(base+'runtime-vertical-slice-h730.json',manifest);
fs.mkdirSync('output/h730',{recursive:true});
console.log('H730 metadata: 5 moments, 15 responses, 22 roster scopes; playable '+playable.features.length+'; history '+history.counts.rows+'/'+history.counts.checks+'/'+history.counts.partial_mechanism+'/'+history.counts.gap+'/'+history.counts.reference_study_only+'/'+history.counts.runtime_verified_contracts+'; candidate reserve 18/50.');
