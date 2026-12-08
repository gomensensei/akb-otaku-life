import fs from 'node:fs';

const root='data/research/2026-10-25-akb-milestones';
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const write=(file,value)=>fs.writeFileSync(file,`${JSON.stringify(value,null,2)}\n`,'utf8');
const ids={source:'AKB15-S364',claim:'AKB15-C2316',event:'ske48-2015-jurina-ske-only-radio-announcement',memberEvent:'akb15-member-ske48-only-announcement-d6bade0931c7',moment:'ske48-jurina-exclusive-announcement-2015',member:'akb-person:d6bade0931c7',topic:'ske48_2015_exclusive_focus_announcement'};
const sourceFile=`${root}/sources.json`,claimFile=`${root}/claims.json`,eventFile=`${root}/events.json`,memberEventFile=`${root}/member-events.json`;
const sources=read(sourceFile),claims=read(claimFile),events=read(eventFile),memberEvents=read(memberEventFile);
if(sources.find(x=>x.id===ids.source)?.url!=='https://www.oricon.co.jp/news/2061058/full/')throw new Error('Expected the directly reviewed ORICON source S364.');
if(claims.some(x=>x.id===ids.claim)||events.some(x=>x.id===ids.event)||memberEvents.some(x=>x.id===ids.memberEvent))throw new Error('H734 research IDs already exist; inspect before rerunning.');
const maxClaim=Math.max(...claims.map(x=>Number(x.id.match(/^AKB15-C(\d+)$/)?.[1]??0)));
if(maxClaim!==2315)throw new Error(`Claim ID sequence changed: expected max C2315, found C${maxClaim}.`);
const source=sources.find(x=>x.id===ids.source);
source.observed_via='Directly read ORICON News dated 2015-10-22. It reports that 松井珠理奈 appeared live on AKB48のオールナイトニッポン late on 2015-10-21 and publicly announced an intention to focus on SKE48; the report said the formal date for ending the concurrent AKB48 assignment was undecided. A brief attributed phrase is “SKE専任、SKE一本で行く”. The same article retrospectively identifies 前田敦子 and 松井珠理奈 as W Centers of 大声ダイヤモンド, released seven years earlier. Keep the radio event date, report publication date, 2008 retrospective, and unresolved administrative effective date distinct; do not infer universal fan reaction or private motive.';
claims.push({
  id:ids.claim,
  event_date:'2015-10-21',
  known_since:'2015-10-22',
  claim:'ORICON於2015-10-22報道，松井珠理奈在10月21日深夜直播出演《AKB48のオールナイトニッポン》時，公開宣布決定以SKE48專任方向活動；報道當時表示正式解除與AKB48兼任的時期未定。報道另回顧2008年《大声ダイヤモンド》由前田敦子與松井珠理奈擔任W Center。',
  scope:'此筆記錄的是同期ORICON對公開電台發言的報道，事件日與文章刊出日分開。宣布意向不等於兼任關係即日終止，也不建立之後的連續在籍區間；2008 W Center是2015文章回顧資訊，不能倒灌成所有玩家在2008已知。成員職涯選擇、媒體歸因與虛構玩家感受分開；不推定全體粉絲反應、成員對玩家的私人感情或文章未載的動機。',
  source_ids:[ids.source]
});
events.push({
  id:ids.event,
  generation:null,
  member_ids:[ids.member],
  member_names_ja:['松井珠理奈'],
  group_relation:'SKE48／AKB48兼任成員在公開電台發言中宣布其職涯方向將以SKE48為主；ORICON報道當時正式解除兼任日期未定',
  event_date:'2015-10-21',
  known_since:'2015-10-22',
  kind:'public_affiliation_direction_announcement',
  source_ids:[ids.source],
  claim_ids:[ids.claim],
  verification_status:'contemporaneous_ORICON_report_of_public_radio_statement; event and publication dates are distinct',
  actual_attendance:'not_applicable',
  playability:'research_only',
  scope_note:'ORICON報道松井珠理奈於10月21日深夜在《AKB48のオールナイトニッポン》直播中表明SKE48專任方向，並寫明正式解除兼任的時間未定。這是公開意向，不是行政生效／離隊日期，不建立連續在籍；W Center內容為同篇報道回顧2008的另一事件。單一媒體報道不代表全體粉絲反應。'
});
memberEvents.push({
  id:ids.memberEvent,
  generation:null,
  cohort:'SKE48 1期',
  member_id:ids.member,
  member_name_ja:'松井珠理奈',
  event_date:'2015-10-21',
  announcement_date:'2015-10-21',
  known_since:'2015-10-22',
  kind:'public_radio_announcement_of_ske48_exclusive_direction',
  topic_group:ids.topic,
  related_event_id:ids.event,
  related_event_ids:[ids.event,'akb-2015-dai-goe-seven-year-wcenter-retrospective'],
  source_ids:[ids.source],
  claim_ids:[ids.claim],
  verification_status:'one contemporaneous media-reported public activity date; no formal membership end date or continuous interval inferred',
  content_sensitivity:'public_member_career_metadata; no private motive or player relationship inferred',
  member_year_counted:true,
  research_target_tier:'other_generation_2_topics',
  playability:'research_only; H734 adds an optional code-wired encounter but no gameplay has been verified',
  date_precision:'The live radio appearance is described as late night on October 21; ORICON publication is October 22.',
  scope_note:'Keep 松井珠理奈 on the SKE48 1期 affiliation path; this does not reclassify her into an AKB48 numbered generation. ORICON says the effective date of ending the concurrent AKB48 assignment was undecided. Do not infer immediate departure, later administrative dates, universal fan opinion, or private motive.'
});
write(sourceFile,sources);write(claimFile,claims);write(eventFile,events);write(memberEventFile,memberEvents);

const coverageFile='data/research/2026-10-25-member-chronology/member-year-coverage.json';
const coverage=read(coverageFile);
const person=coverage.members.find(x=>x.id===ids.member);
if(!person)throw new Error('Matsui canonical identity missing from unified member-year coverage.');
person.source_ids=[...new Set([...(person.source_ids??[]),ids.source])];
person.roster_source_status+='; 2015-10-21 ORICON report documents one live-radio public appearance while identifying her as an SKE48/AKB48 concurrent member; no formal effective date or continuous interval inferred.';
person.membership_intervals_verified.push({
  valid_from:null,valid_to:null,activity_presence_at:'2015-10-21',
  interval_type:'one-date publicly reported radio appearance during SKE48/AKB48 concurrent affiliation; intention to focus on SKE48 announced',
  source_ids:[ids.source],
  verification_status:'contemporaneous_ORICON_report; one event-day activity and public statement only; administrative concurrent-appointment end date was still undecided in the article'
});
const existingYear=coverage.member_years.find(x=>x.member_id===ids.member&&x.year===2015);
if(existingYear)throw new Error('A 2015 Matsui member-year row already exists; reconcile instead of duplicating.');
const yearRow={
  member_id:ids.member,name_ja:'松井珠理奈',year:2015,
  interval_source_ids:[ids.source],
  preserved_evidence_record_ids:[],
  supporting_date_facts:[{
    fact_type:'date_specific_public_activity_presence',date_value:'2015-10-21',source_ids:[ids.source],
    status:'contemporaneous ORICON report records a live radio appearance and identifies Matsui as concurrently affiliated with SKE48 and AKB48; one date only',
    interpretation:'This verifies a source-limited 2015 public activity and announcement, not year-round service, exact appointment end, or an intervening continuous membership interval.'
  }],
  cohort_label:'SKE48 1期',counted_topic_count:1,counted_topic_ids:[ids.topic],generation:null,assigned_priority_groups:[],
  reference_topic_count:2,required_topic_count:2,target_is_mandatory:false,
  coverage_status:'below_minimum_no_forced_followup',assigned_target_status:'below_assigned_target_no_forced_search',
  id:`${ids.member}@2015`,cohort_labels:['SKE48 1期']
};
const index2013=coverage.member_years.findIndex(x=>x.member_id===ids.member&&x.year===2013);
const index2016=coverage.member_years.findIndex(x=>x.member_id===ids.member&&x.year===2016);
coverage.member_years.splice(index2013>=0?index2013+1:index2016>=0?index2016:coverage.member_years.length,0,yearRow);
coverage.counts.known_verified_member_year_records+=1;
coverage.counts.member_years_below_assigned_topic_target+=1;
coverage.updated_at='2026-11-24';
write(coverageFile,coverage);

const reconciliation={
  schema:1,id:'H734-member-year-and-candidate-reconciliation',created_at:'2026-11-24',status:'source-reused-topic-added; runtime-code-wired-unverified',runtime_verified:false,
  source_id:ids.source,claim_id:ids.claim,event_id:ids.event,member_event_id:ids.memberEvent,topic_group:ids.topic,
  selection:{candidate_families_compared:1,selected_family:ids.event,selected_from_existing_18_family_reserve:false,existing_source_reused:true,
    reasons:['The existing ORICON article directly reports a dated SKE48 career-direction announcement and also names its 2008 W-Center history.','One event creates a truthful bridge for both a 2008 long-time follower and a 2015 new fan without requiring either path.','The group/region affiliation split and unresolved effective date create a meaningful choice while preserving factual uncertainty.'],
    alternatives_considered:[]
  },
  budget:{existing_candidate_reserve_before:{families:18,assignment_leads:50},existing_candidate_reserve_after:{families:18,assignment_leads:50},candidate_leads_retired:0,
    candidate_comparison_pool:1,hard_cap:3,uncounted_optional_pool_expansion:0,remaining_topic_assignment_slots_before:1688,remaining_topic_assignment_slots_after:1689,full_member_year_denominator:null},
  member_year_delta:{verified_rows_before:1330,verified_rows_after:1331,known_lower_bound_meeting_target_before:526,known_lower_bound_meeting_target_after:526,
    Matsui_2015:{topics_before:0,topics_added:1,topics_after:1,required_topics:2,status:'below_minimum_no_forced_followup'},
    interpretation:'The new 2015 row is supported by one date-specific radio appearance reported by ORICON. It does not claim a continuous SKE48 or AKB48 interval or complete the two-topic research target.'},
  changes:{sources_added:0,sources_updated:1,claims_added:1,group_events_added:1,member_events_added:1,member_year_rows_added:1,runtime_moments_added:1},
  boundary:{group_event_playability:'research_only',runtime_status:'code_wired_unverified',runtime_verified:false,save_schema_changed:false,save_replay_verified:false,v0_11_freeze_changed:false}
};
write('data/research/2026-10-25-member-chronology/member-year-candidate-event-reconciliation-h734.json',reconciliation);
console.log(`H734 source/data rows applied: 0 sources added, 1 claim, 1 group event, 1 member event, 1 date-specific 2015 member-year row. Reserve stays 18/50; full denominator remains unknown.`);
