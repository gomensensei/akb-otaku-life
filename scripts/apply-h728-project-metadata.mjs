import fs from 'node:fs';

const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,v)=>fs.writeFileSync(p,JSON.stringify(v,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const momentIds=['akb-2008-akbingo-ohori-arc-start-2008-10-01','akb-2008-akbingo-regional-listing-note-2008-10-07','akb-2008-akbingo-ohori-followup-2008-10-08','akb-2008-akbingo-ohori-followup-2008-10-15','akb-2019-akbingo-eleven-year-retrospective-2019-10-01'];
const eventIds=['akb-2008-akbingo-ohori-programme-arc','akb-2008-akbingo-regional-broadcast-access-note','akbingo-title-era','akb-2019-akbingo-final-broadcast-and-31-member-studio-live'];

const sources=read(base+'sources.json');
const update=(id,fields)=>{const row=sources.find(item=>item.id===id);if(!row)throw new Error('Missing source '+id);Object.assign(row,fields);};
update('AKB15-S367',{retrieved_at:'2026-11-23',last_retrieval_attempt_at:'2026-11-23',current_retrieval_status:'directly_reopened_2026-11-23',observed_via:'Directly reopened the Nippon TV official episode archive on 2026-11-23. The page lists a 2008-10-01 AKBINGO! broadcast and two programme segments, including the named 大堀めしべ solo-debut project. No original page publication timestamp, full programme, outcome, local affiliate map or household-viewing evidence is shown.'});
update('AKB15-S368',{retrieved_at:'2026-11-23',last_retrieval_attempt_at:'2026-11-23',current_retrieval_status:'directly_reopened_2026-11-23',observed_via:'Directly reopened the NTV official archive index on 2026-11-23. It lists AKBINGO! broadcasts on 2008-10-08 and 2008-10-15 and repeats the 大堀めしべ solo-project title. These are entries in one continuing programme topic, not three separate member-year topics; no original page publication time or viewer reception is established.'});
update('AKB15-S369',{retrieved_at:'2026-11-23',last_retrieval_attempt_at:'2026-11-23',current_retrieval_status:'directly_reopened_2026-11-23',observed_via:'Directly reopened the 2019 J-CAST retrospective on 2026-11-23. It places AKBINGO! from October 2008 after AKB1じ59ふん！ and AKB0じ59ふん！, characterizes initial coverage broadly as Kanto-local before expansion, and reports online farewell reactions after the final broadcast. This retrospective does not provide affiliate-by-affiliate dates or a representative audience survey.'});
update('AKB15-S1528',{last_retrieval_attempt_at:'2026-11-23',current_retrieval_status:'direct_open_cache_miss_2026-11-23_search_index_excerpt_only',retrieval_status:'The original fan-blog page again returned a cache miss on 2026-11-23; preserve only the already indexed excerpt dated 2008-10-07. The linked CTV schedule remains unretrieved. Do not infer regional carriage or absence from one author’s listing search.',observed_via:'Web direct-open attempt on 2026-11-23 returned cache miss. Existing search-index excerpt reports one author’s 2008-10-07 Kansai listing check and a linked CTV listing that appeared to start in Chukyo on 2008-10-07; neither the original body nor linked station table was retrieved. This is one attributed fan observation, not a broadcast survey.'});
write(base+'sources.json',sources);

const events=read(base+'events.json');
const rows=eventIds.map(id=>events.find(row=>row.id===id));
if(rows.some(row=>!row))throw new Error('H728 expected existing group event row missing');
const byEvent=new Map(rows.map(row=>[row.id,row]));
const ohori=byEvent.get(eventIds[0]);
ohori.playability='runtime_code_wired_unverified; H728 turns the three official October episode-listing dates into one optional member/work arc. A player may read, follow one named public programme thread, attempt a fictional view only if their own local schedule/device conditions apply, defer, save or skip. No outcome, full cast, regional reception or personal member response is generated.';
ohori.scope_note+=' H728 uses the 2008-10-01, 10-08 and 10-15 entries as one continuous 大堀めしべ programme topic. Member-year status stays at its pre-existing counted value; the three air dates are not three separate member topics. J-CAST regional history is available only through a 2019 retrospective card.';
const regional=byEvent.get(eventIds[1]);
regional.playability='runtime_code_wired_unverified; H728 offers only an optional review of one contemporaneous fan-blog search-index excerpt. The original page and linked CTV schedule were not directly retrieved; no prefecture-level reception, actual broadcast or household access is simulated.';
regional.scope_note+=' H728 retains this as a single attributed, non-official observation. The indexed Kansai/Chukyo remarks are not used as a complete local broadcast map and do not prove any player did or did not receive AKBINGO!.';
const title=byEvent.get(eventIds[2]);
title.playability='runtime_code_wired_unverified; H728 connects the existing 2008 title-era event to NTV episode listings, one named public programme arc and a later attributed regional-history retrospective. No household viewing or prefecture-wide access is inferred.';
title.scope_note+=' H728 provides the optional archive and personal-reading path; J-CAST’s broad Kanto-local description remains retrospective and is not converted into exact affiliate or home-reception facts.';
const finale=byEvent.get(eventIds[3]);
finale.playability='existing event retained; H728 adds a separate 2019 media-retrospective reading moment without duplicating the final-broadcast encounter or changing existing finale member/event counts.';
finale.scope_note+=' H728’s J-CAST card is a later retrospective of the programme’s origins and broad regional expansion; it is not an additional finale performance or a universal fan-reaction record.';
write(base+'events.json',events);

const memberEvents=read(base+'member-events.json');
const ohoriRows=memberEvents.filter(row=>row.related_event_id===eventIds[0]&&row.member_id==='akb-person:96578de08477');
if(ohoriRows.length!==1||ohoriRows[0].member_year_counted!==true)throw new Error('Expected one existing counted 大堀恵 topic row');
const countedBefore=ohoriRows.map(row=>row.member_year_counted);
ohoriRows[0].playability='code_wired_unverified; one optional reading focus tied to the 2008 official programme listings. Preserve this single counted topic; do not split its three episode dates into separate member-year credits or infer actual viewing.';
ohoriRows[0].scope_note+=' H728 adds a time-bounded public-archive focus only; the pre-existing member_year_counted value is unchanged.';
if(ohoriRows[0].member_year_counted!==countedBefore[0])throw new Error('H728 changed the existing 大堀恵 counted flag');
write(base+'member-events.json',memberEvents);

const prior=read('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json');
if(prior.remaining_candidate_pool_after_h727?.distinct_event_families!==20||prior.remaining_candidate_pool_after_h727?.candidate_member_year_assignment_leads!==64)throw new Error('H728 expected reserve 20/64');
const reconciliation=structuredClone(prior);
reconciliation.id='H728';
reconciliation.created_at='2026-11-23';
reconciliation.baseline={distinct_event_families:20,candidate_member_year_assignment_leads:64,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.candidate_comparison=[
  {event_family_ids:eventIds.slice(0,3),candidate_member_year_assignment_leads:0,source_ids:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528'],fit:'Existing official October programme archive already supplies a three-date member-work arc; adding choices and one uncertain regional note reuses the counted topic rather than spending a new assignment lead.'},
  {event_family_id:'akb-2007-bingo-single-ishimaru-handshake-event-2007-07-22',candidate_member_year_assignment_leads:0,source_ids:['AKB15-S43'],fit:'Already researched early release-handshake family; overlaps the current H727 BINGO shop-campaign period and is less useful for adding new programme-media variety.'},
  {event_family_id:'akb-2012-team-b-waiting-opening-scheduled',candidate_member_year_assignment_leads:12,source_ids:['AKB15-S668'],fit:'A larger theater-opening group; retained for a later slice because this batch can convert an existing one-topic member/public-work record without expanding the historical data table.'},
];
reconciliation.completed_slices=[...(reconciliation.completed_slices??[]),{runtime_slice:'H728',event_family_ids:eventIds.slice(0,3),source_ids:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528'],existing_member_event_rows_reused:1,existing_member_year_topic_preserved:1,new_member_year_credit:0,candidate_families_retired:0,candidate_leads_retired:0}];
reconciliation.selected_h728={event_family_ids:eventIds,event_date_range:'2008-10-01 to 2019-10-01',available_dates:['2008-10-01','2008-10-07','2008-10-08','2008-10-15','2019-10-01'],source_ids:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528'],claim_ids:['AKB15-C358','AKB15-C359','AKB15-C360','AKB15-C361','AKB15-C1558'],official_episode_archive_rows_reused:2,retrospective_or_access_event_rows_reused:2,existing_member_event_rows_reused:1,preexisting_member_year_topic_preserved:1,member_year_credit_added:0,new_source_claim_group_or_member_event_rows:0,candidate_family_retired:0,candidate_leads_retired:0,regional_blog_direct_open:'cache miss 2026-11-23; index excerpt only',linked_ctv_schedule_retrieved:false,reason:'Use directly reopened official NTV programme listings to create a three-date public-work arc; add an explicitly uncertain regional media note and a later attributed retrospective for personal memory. Existing count and event records remain unchanged.'};
reconciliation.remaining_candidate_pool_after_h728={distinct_event_families:20,candidate_member_year_assignment_leads:64,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.verification={method:'Direct reopen of NTV official episode archives and J-CAST retrospective; direct-open failure recorded for the 2008 fan blog; static review of existing event/member rows and runtime/matrix wiring.',h727_baseline_matches:true,compared_content_paths:3,retired_families:0,retired_candidate_leads:0,existing_member_event_rows_reused:1,existing_member_year_topic_preserved:1,new_member_year_credit:0,new_source_claim_group_or_member_event_rows:0,runtime_verified:false,research_validator_run:false};
const reconciliationPath='data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h728.json';
write(reconciliationPath,reconciliation);

const criteria=[
  ['A','Load the active v68 moment catalogue and retain the previous v67 history.','akb-moments-v68.ts; akb-life.ts'],
  ['B','Use the directly reopened 2008-10-01 NTV archive for the listed episode topics and named public project.','AKB15-S367; akb-moments-v68.ts'],
  ['C','Keep 2008-10-08 and 2008-10-15 as two official entries in one continuing programme/member topic.','AKB15-S368; events.json; member-events.json'],
  ['D','Do not invent the solo-project rules, result, full cast or member dialogue.','AKB15-S367; AKB15-S368; akb-moments-v68.ts'],
  ['E','Use the 2008-10-07 regional blog only as a search-index excerpt; direct-open cache miss and missing CTV table remain explicit.','AKB15-S1528; sources.json'],
  ['F','Do not infer all-Kansai unavailability, CTV transmission, prefecture coverage or household reception from one author note.','AKB15-S1528; akb-moments-v68.ts; akb-life.ts'],
  ['G','Keep J-CAST’s Kanto-local statement attributed to a 2019 retrospective and broad regional scope only.','AKB15-S369; AKB15-C360; AKB15-C361'],
  ['H','Expose the member focus only for the existing 2008-10-01 to 2008-10-15 public archive window.','akb-members-v40.ts; AKB15-S367; AKB15-S368'],
  ['I','Preserve 大堀恵’s existing single counted topic; do not count each listed episode separately.','member-events.json; reconciliation H728'],
  ['J','Provide optional read, save, local-guide comparison and a conditional fictional watch route without manufacturing reception.','akb-life.ts'],
  ['K','Let age, school/work/shift, location and household resources affect player-facing choices; do not require equipment, a subscription or sleep loss.','akb-life.ts'],
  ['L','Allow a new fan or a player without 2008 memories to enter through the 2019 retrospective; callbacks remain personal.','akb-moments-v68.ts; akb-life.ts'],
  ['M','Reuse existing group and member records; add no source, claim, event, member-event or member-year rows.','sources.json; claims.json; events.json; member-events.json'],
  ['N','Keep the candidate reserve 20/64 and known member-year baseline 1,330/526/1,688 with full denominator null.','reconciliation H728'],
  ['O','Freeze .77 and activate .78; preserve .77 in all four dispatcher routes and schema 1 allowlist.','engine-v77.ts; engine.ts; save.ts'],
  ['P','Resolve the newest member selectors against the v40 roster/scopes rather than a frozen parent snapshot.','akb-members-v40.ts; akb-life.ts'],
  ['Q','Keep source validation, static wiring and runtime gameplay acceptance as distinct evidence.','playable-slice-matrix.json; history-interaction-matrix.json'],
];

const playable=read('config/qa/playable-slice-matrix.json');
if(playable.features.some(row=>row.id==='H728-2008-akbingo-regional-programme-arc'))throw new Error('H728 playable row already exists');
playable.engine_version='growth-0.78.0';playable.updated_at='2026-11-23';
playable.features.push({id:'H728-2008-akbingo-regional-programme-arc',title:'2008《AKBINGO!》節目表、大堀めしべ企劃與地域收視線索',status:'runtime_code_wired_unverified',scope:'Five optional dated text encounters connect the October 2008 NTV archive entries, one single-author search-index note about regional listings, and a 2019 media retrospective. The 1/8/15 October member work is one pre-existing topic. Player choices include reading, saving, comparing a locally available schedule and a conditional fictional attempt to watch; no local signal, exact airtime, complete carriage map, full programme result or universal fan reaction is created.',acceptance:criteria.map(([letter,criterion,source])=>({id:`H728-${letter}`,criterion,source,implemented:true,runtime_verified:false})),runtime_verified:false,evidence:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528','AKB15-C358','AKB15-C359','AKB15-C360','AKB15-C361','AKB15-C1558',...eventIds,'src/world/akb-moments-v68.ts','src/world/akb-members-v40.ts','src/sim/akb-life.ts','src/sim/engine-v77.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static code/data/source review only; no TypeScript compile, build, tests, browser, gameplay, save/load, old-save or replay was run.'});
write('config/qa/playable-slice-matrix.json',playable);

const history=read('config/qa/history-interaction-matrix.json');
if(history.rows.some(row=>row.id==='H728'))throw new Error('H728 history row already exists');
history.rows.push({id:'H728',subject:'2008《AKBINGO!》早期節目檔案、大堀恵公開企劃與不完整地域收視線索',year_range:'2008-2019',claim_ids:['AKB15-C358','AKB15-C359','AKB15-C360','AKB15-C361','AKB15-C1558'],claim_source:base+'claims.json',research_status:'NTV official archives directly reopened for October 1, 8 and 15, 2008; J-CAST retrospective directly reopened for program chronology and broad initial Kanto-local scope. The October 7 contemporary fan-blog source remains search-index-only after a direct-open cache miss; linked CTV table was not retrieved.',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.78.0 code-wired; static inspection only',acceptance_contract:'Five optional dated encounters present the official episode-listing arc, an explicitly uncertain single-author regional listing note, and a later retrospective. Count the three October programme dates as one pre-existing 大堀恵 topic. Offer read/save/local-guide comparison and an explicitly conditional fictional viewing choice. No exact airtime, full cast, result, affiliate map, household reception, representative fan sentiment or private member response is inferred. Age, school/work/shift, location and resources affect player options. Keep old and new fan entry paths; no new member-year credit.',evidence:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528','AKB15-C358','AKB15-C359','AKB15-C360','AKB15-C361','AKB15-C1558',reconciliationPath,'src/world/akb-moments-v68.ts','src/world/akb-members-v40.ts','src/sim/akb-life.ts','src/sim/engine-v77.ts','src/sim/engine.ts','src/sim/save.ts'],note:'Static wiring only. Search-index excerpt is not direct page verification. Trigger, member roster UI, actual broadcast access, engine execution, save/load, replay and browser behavior remain unverified.'});
history.counts.rows=history.rows.length;
history.counts.checks=history.rows.filter(row=>row.acceptance_contract).length;
history.counts.partial_mechanism=history.rows.filter(row=>row.runtime_status==='partial_mechanism').length;
history.counts.runtime_verified_contracts=history.rows.filter(row=>row.runtime_verified===true).length;
history.current_engine='growth-0.78.0';history.runtime='growth-0.78.0';history.date='2026-11-23';
write('config/qa/history-interaction-matrix.json',history);

const manifest={schema:1,id:'H728',created_at:'2026-11-23',status:'runtime_code_wired_unverified',runtime_verified:false,engine_version:'growth-0.78.0',previous_engine_version:'growth-0.77.0',save_schema:1,moment_version:68,member_version:40,event_family_ids:eventIds,moments:momentIds,sources:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528'],claims:['AKB15-C358','AKB15-C359','AKB15-C360','AKB15-C361','AKB15-C1558'],existing_group_event_rows_reused:4,existing_member_event_rows_reused:1,preexisting_member_year_topic_preserved:1,new_source_rows:0,new_claim_rows:0,new_group_event_rows:0,new_member_event_rows:0,member_year_credit_added:0,candidate_families_retired:0,candidate_leads_retired:0,candidate_reserve_before:{event_families:20,member_year_leads:64},candidate_reserve_after:{event_families:20,member_year_leads:64},known_member_year_baseline:{rows:1330,owner_floor_rows:526,remaining_assignment_slots:1688,full_denominator:null},criteria:criteria.map(([id,criterion,source])=>({id:`H728-${id}`,criterion,source,implemented:true,runtime_verified:false})),evidence:['AKB15-S367','AKB15-S368','AKB15-S369','AKB15-S1528',reconciliationPath,'src/world/akb-moments-v68.ts','src/world/akb-members-v40.ts','src/sim/akb-life.ts','src/sim/engine-v77.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static source/code/data/matrix review only; no build, tests, browser, gameplay, save/load, old-save or replay verification.'};
write(base+'runtime-vertical-slice-h728.json',manifest);
console.log(`H728 metadata applied: 5 moments; 4 group event rows and one member row reused; candidate reserve remains 20/64; Playable ${playable.features.length}; History ${history.counts.rows}/${history.counts.checks}.`);
