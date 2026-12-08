import fs from 'node:fs';

const readJson=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const writeJson=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');
const base='data/research/2026-10-25-akb-milestones/';
const sources=readJson(base+'sources.json');
for(const [id,observed] of [
  ['AKB15-S987','Directly reopened the official project report on 2026-11-23. It confirms the March 11 four-theater event, 18:30 starts, free theater admission, distinct theater setlists, and the announced free LIVE!! ON DEMAND period ending 2013-04-10 22:59. The archive does not display its original publication timestamp; locality, device eligibility, access and actual viewing remain unknown.'],
  ['AKB15-S988','Directly reopened the AKB48 Official Blog on 2026-11-23. It lists 28 planned AKB48 Theater performers for March 11, says ticket-exchange holders could buy the ¥1,000 charity T-shirt in the lobby, gives March 12 noon at AKB48 SHOP as the planned general-sale start, and states proceeds go through the Japanese Red Cross. The page does not display its original publication timestamp and is not a final cast or purchase record.'],
]){
  const source=sources.find(item=>item.id===id);
  if(!source)throw new Error('Missing source '+id);
  source.retrieved_at='2026-11-23';
  source.last_retrieval_attempt_at='2026-11-23';
  source.current_retrieval_status='directly_reopened_2026-11-23';
  source.observed_via=observed;
}
writeJson(base+'sources.json',sources);

const events=readJson(base+'events.json');
const planned=events.find(item=>item.id==='akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11');
const fourTheaters=events.find(item=>item.id==='akb-2013-dareka-four-theater-special-performances-2013-03-11');
if(!planned||!fourTheaters)throw new Error('Missing H726 group event rows');
planned.playability='runtime_code_wired_unverified; the player may read the scheduled-cast and optional T-shirt notice, review their own budget, open the linked planned-name register, defer or skip. No purchase, donation, final lineup or attendance is simulated.';
planned.scope_note+=' H726 uses the same-day date only as a day-level encounter proxy because the original blog timestamp is not shown. The official post has 28 names; the linked member register currently resolves 27 identities, with 高島祐利奈 still held for name/identity reconciliation. No member-year credit is added.';
fourTheaters.playability='runtime_code_wired_unverified; the player may read the four-theater retrospective, compare the distinct venues, check the announced free archive window, save a note or skip. No seat, stream access, actual viewing, attendance or disaster-survivor role is simulated.';
fourTheaters.scope_note+=' H726 uses 2013-03-11 as a day-level event proxy, not a recovered publication timestamp. The announcement of a free stream does not establish regional, device or network availability.';
writeJson(base+'events.json',events);

const memberEvents=readJson(base+'member-events.json');
const castRows=memberEvents.filter(item=>item.related_event_id===planned.id);
if(castRows.length!==27)throw new Error(`Expected 27 existing event-name/identity links, found ${castRows.length}`);
for(const row of castRows){
  row.playability='code_wired_unverified; selectable only as an announced planned-cast reading focus; not confirmation of performance, continuous membership or an individual event-year credit.';
  row.scope_note=(row.scope_note??'')+' H726 preserves this as an optional scheduled-name focus; no as-performed roster or member-year credit is inferred.';
}
writeJson(base+'member-events.json',memberEvents);

const prior=readJson('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h725.json');
const reconciliation=structuredClone(prior);
reconciliation.id='H726';
reconciliation.created_at='2026-11-23';
reconciliation.baseline={distinct_event_families:22,candidate_member_year_assignment_leads:80,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.candidate_comparison=[
  {event_family_id:'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11',candidate_member_year_assignment_leads:15,source_ids:['AKB15-S987','AKB15-S988'],fit:'Official same-day planned cast, priced optional donation item, four-theater free performance and stream window; distinct from a fan handshake or outdoor local stage.'},
  {event_family_id:'akb-2012-team-b-waiting-opening-scheduled',candidate_member_year_assignment_leads:12,source_ids:['AKB15-S668'],fit:'One scheduled Team B theater-opening thread; official final performance report not established in the indexed candidate.'},
  {event_family_id:'akb-2019-tokyo-tour-scheduled-dual-team-shows-and-ticket-draw',candidate_member_year_assignment_leads:8,source_ids:['AKB15-S1888'],fit:'Two-team Tokyo tour schedule and lottery; less distinct from recent tour and local-event slices.'},
];
reconciliation.completed_slices=[...(reconciliation.completed_slices??[]),'H726'];
reconciliation.selected_h726={
  candidate_assignment_rows_in_h675:15,
  event_family_id:planned.id,
  event_date:'2013-03-11',
  original_announcement_publication_time:'unknown',
  event_day_encounter_proxy:'2013-03-11; simulation day granularity only',
  source_ids:['AKB15-S987','AKB15-S988'],
  claim_ids:['AKB15-C991','AKB15-C996'],
  official_scheduled_roster_names:28,
  canonical_scheduled_roster_entries:27,
  unresolved_roster_name:'高島祐利奈',
  final_as_performed_cast_known:false,
  existing_group_event_rows_reused:2,
  existing_member_event_rows_reused:27,
  new_member_event_rows:0,
  member_year_or_topic_credit_added:0,
  reason:'Two directly reopened official pages support an optional scheduled-cast/T-shirt-budget encounter and a distinct four-theater/free-archive retrospective. The scheduled list remains planned-only; one identity link is left unresolved rather than guessed.'
};
reconciliation.remaining_candidate_pool_after_h726={distinct_event_families:21,candidate_member_year_assignment_leads:65,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null};
reconciliation.verification={method:'Exact candidate-family assignment count, direct official-page re-open, source/claim/event/member-event links, runtime ID roster and matrix static inspection.',h675_baseline_matches:true,compared_event_families:3,retired_families:1,retired_candidate_leads:15,official_scheduled_roster_names:28,canonical_roster_entries:27,unresolved_roster_identities:1,existing_group_event_rows_reused:2,existing_member_event_rows_reused:27,new_member_event_rows:0,member_year_credit_added:0,runtime_verified:false,research_validator_run:false};
writeJson('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json',reconciliation);

const playable=readJson('config/qa/playable-slice-matrix.json');
if(playable.features.some(item=>item.id==='H726-2013-dareka-theater-charity-and-free-stream'))throw new Error('H726 playable row already exists');
const criteria=[
 ['A','Keep the March 11 same-day AKB48 Official Blog notice separate from the event itself; do not invent its original post time.','AKB15-S988; src/world/akb-moments-v66.ts'],
 ['B','Keep all 28 official names as announced planned cast only, never as a verified as-performed roster.','AKB15-S988; AKB15-C996; events.json'],
 ['C','The selectable name panel contains only 27 currently linked identities and explicitly leaves 高島祐利奈 unresolved; no spelling-to-ID guess or membership interval is added.','src/world/akb-members-v38.ts; member-events.json'],
 ['D','Preserve the ticket-exchange-holder restriction for lobby T-shirts, the ¥1,000 price, March 12 noon planned general sale, and Japanese Red Cross donation route.','AKB15-S988; AKB15-C996'],
 ['E','Make the T-shirt route optional and budget-review-only; do not debit money, infer a purchase or award donation/affection.','src/sim/akb-life.ts'],
 ['F','Keep the four 18:30 theaters distinct: 秋葉原, 栄, 難波, 博多; each reported setlist differs.','AKB15-S987; AKB15-C991'],
 ['G','Free theater tickets do not guarantee a seat, application eligibility or player attendance.','AKB15-S987; AKB15-C991'],
 ['H','Keep the announced free DMM period through April 10, 2013 at 22:59 separate from actual streaming or viewing.','AKB15-S987; AKB15-C991'],
 ['I','Leave service-region, device, network and overseas access unknown.','AKB15-S987; AKB15-C991'],
 ['J','Use 2013-03-11 only as a day-level encounter proxy where the archive timestamp is missing.','AKB15-S987; AKB15-S988; akb-moments-v66.ts'],
 ['K','Let school age, weekday schedule, rotating shifts, work and family care alter optional life-context wording.','src/sim/akb-life.ts'],
 ['L','Allow read, planned-name focus, budget review, setlist comparison, free-stream condition check, save, defer and skip without asserting real access.','src/sim/akb-life.ts; akb-members-v38.ts'],
 ['M','Keep the player-memory callback personal; it does not imply prior ticket purchase, donation, attendance or stream viewing.','src/sim/akb-life.ts'],
 ['N','Do not require a disaster-survivor role or dramatize bereavement; allow a player to read only the theater event or skip.','src/world/akb-moments-v66.ts; src/sim/akb-life.ts'],
 ['O','Do not create real-member private dialogue, private affection or universal fan sentiment.','src/world/akb-moments-v66.ts'],
 ['P','Reuse two sources, two claims, two group events and twenty-seven existing scheduled-cast member-event rows; add no history rows or member-year credit.','sources.json; claims.json; events.json; member-events.json'],
 ['Q','Retire the selected 15 candidate assignments while preserving the 1,330/526/1,688 member-year baseline and null denominator.','member-year-candidate-event-reconciliation-h726.json'],
 ['R','Freeze .75, activate .76 with .75 through .13 save allowlist/dispatcher routes; keep schema 1 and all earlier routes.','src/sim/engine-v75.ts; src/sim/akb-life-v75.ts; src/sim/engine.ts; src/sim/save.ts'],
];
playable.engine_version='growth-0.76.0';
playable.updated_at='2026-11-23';
playable.features.push({id:'H726-2013-dareka-theater-charity-and-free-stream',title:'2013「誰かのために」：預定出演名單、可選捐款T恤與四劇場免費回看',status:'runtime_code_wired_unverified',scope:'Two optional event-day text encounters: the AKB48 Theater planned cast and optional ¥1,000 T-shirt sale terms, followed by the four-group-theater report and announced free DMM archive period. The player can inspect the planned name list (27 of 28 identities currently linked), evaluate a budget without spending, compare venues/setlists, check access conditions, save, defer or skip. No purchase, donation, ticket, attendance or actual viewing is generated.',acceptance:criteria.map(([letter,criterion,source])=>({id:`H726-${letter}`,criterion,source,implemented:true,runtime_verified:false})),runtime_verified:false,evidence:['AKB15-S987','AKB15-S988','AKB15-C991','AKB15-C996','data/research/2026-10-25-akb-milestones/events.json#'+planned.id,'src/world/akb-moments-v66.ts','src/world/akb-members-v38.ts','src/sim/akb-life.ts'],verification_note:'Static code/data/roster/version/matrix inspection only; no build, tests, browser, gameplay, save/load, old-save or replay was run.'});
writeJson('config/qa/playable-slice-matrix.json',playable);

const history=readJson('config/qa/history-interaction-matrix.json');
if(history.rows.some(item=>item.id==='H726'))throw new Error('H726 history row already exists');
history.rows.push({id:'H726',subject:'2013「誰かのために」劇場預定名單、千円T恤與四劇場免費配信',year_range:'2013',claim_ids:['AKB15-C991','AKB15-C996'],claim_source:'data/research/2026-10-25-akb-milestones/claims.json',research_status:'Two official pages directly reopened on 2026-11-23. The same-day blog lists 28 planned AKB48 Theater performers and optional T-shirt sale terms; the official report records four 18:30 theater shows, free entry and the announced free DMM archive window. Original publication timestamps for both pages remain unknown.',runtime_status:'partial_mechanism',runtime_verified:false,partial_mechanism_verified:false,tested_engine:'growth-0.76.0 code-wired; static inspection only',acceptance_contract:'Two optional dated moments in one support-performance family. Use 2013-03-11 only as day-level encounter proxy; keep the 28 names planned-only and the event register at 27 linked identities with 高島祐利奈 unresolved. Preserve the ¥1,000 optional shirt, exchange-holder route, next-day general-sale announcement and donation through Japanese Red Cross without recording purchase or donation. Distinguish four theaters, free entry, distinct setlists and announced free DMM window from guaranteed seats, region/device access, viewing or attendance. Let weekday school/work, shifts, household resources, residence and sensitivities affect optional text only; keep read, budget-check, roster, compare, save, defer and skip. No trauma role, private member response or member-year credit.',evidence:['AKB15-S987','AKB15-S988','AKB15-C991','AKB15-C996','data/research/2026-10-25-akb-milestones/events.json#'+planned.id,'data/research/2026-10-25-akb-milestones/events.json#akb-2013-dareka-four-theater-special-performances-2013-03-11','data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h726.json','docs/research/akb-2013-dareka-theater-runtime-h726.md'],note:'Static wiring only; trigger probability, roster UI, engine execution, old save, save/load, replay and browser behavior remain unverified.'});
history.counts.rows=history.rows.length;
history.counts.checks=history.rows.filter(item=>item.acceptance_contract).length;
history.counts.partial_mechanism=history.rows.filter(item=>item.runtime_status==='partial_mechanism').length;
history.counts.runtime_verified_contracts=history.rows.filter(item=>item.runtime_verified===true).length;
history.current_engine='growth-0.76.0';
history.date='2026-11-23';
writeJson('config/qa/history-interaction-matrix.json',history);

const manifest={schema:1,id:'H726',created_at:'2026-11-23',status:'runtime_code_wired_unverified',runtime_verified:false,engine_version:'growth-0.76.0',previous_engine_version:'growth-0.75.0',save_schema:1,moment_version:66,member_version:38,event_family_id:planned.id,moments:['akb-2013-dareka-akb-theater-planned-cast-and-shirt-route-2013-03-11','akb-2013-dareka-four-theater-special-performances-2013-03-11'],sources:['AKB15-S987','AKB15-S988'],claims:['AKB15-C991','AKB15-C996'],group_events_reused:2,member_event_rows_reused:27,official_scheduled_names:28,linked_member_identities:27,unresolved_member_identity:'高島祐利奈',new_central_history_rows:0,new_member_event_rows:0,member_year_credit_added:0,candidate_reserve_before:{event_families:22,member_year_leads:80},candidate_reserve_after:{event_families:21,member_year_leads:65},known_member_year_baseline:{rows:1330,owner_floor_rows:526,remaining_assignment_slots:1688,full_denominator:null},criteria:criteria.map(([id,criterion,source])=>({id:`H726-${id}`,criterion,source,implemented:true,runtime_verified:false})),evidence:['AKB15-S987','AKB15-S988','AKB15-C991','AKB15-C996','data/research/2026-10-25-akb-milestones/member-year-candidate-event-reconciliation-h726.json','src/world/akb-moments-v66.ts','src/world/akb-members-v38.ts','src/sim/akb-life.ts','src/sim/engine-v75.ts','src/sim/engine.ts','src/sim/save.ts'],verification_note:'Static-only inspection. No typecheck, build, tests, browser, gameplay, save/load, old-save or replay was run.'};
writeJson(base+'runtime-vertical-slice-h726.json',manifest);
console.log(`H726 metadata applied: sources 2; group events 2; existing planned-name member rows ${castRows.length}; playable criteria ${criteria.length}; history rows ${history.counts.rows}, checks ${history.counts.checks}; reserve 21/65.`);
