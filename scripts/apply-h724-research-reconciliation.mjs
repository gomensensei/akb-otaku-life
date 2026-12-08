import fs from 'node:fs';

const dir='data/research/2026-10-25-akb-milestones/';
const chronology='data/research/2026-10-25-member-chronology/';
const readJson=path=>JSON.parse(fs.readFileSync(path,'utf8'));
const writeJson=(path,value)=>fs.writeFileSync(path,JSON.stringify(value,null,2)+'\n','utf8');

const initialId='akb-2013-uza-fukuoka-event-schedule-and-roster';
const updateId='akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes';
const initialNames=[
  ['入山杏奈','akb-person:f8804114dac9'],['川栄李奈','akb-person:46cd10bce615'],['菊地あやか','akb-person:67e340476ea3'],
  ['篠田麻里子','akb-person:fa184c895afe'],['高橋朱里','akb-person:5545b8b6c087'],['田野優花','akb-person:0c0fa9e4aee8'],
  ['松井咲子','akb-person:f86d201d8df6'],['渡辺麻友','akb-candidate:g3-watanabe-mayu'],['横山由依','akb-person:dcd620ed3005'],
  ['板野友美','akb-person:58aae5951bd8'],['大島優子','akb-person:1cf17106cc30'],['永尾まりや','akb-person:9c82b4b78cbd'],
  ['柏木由紀','akb-person:d05fc2cc24fd'],['加藤玲奈','akb-person:5ac014f3a16b'],['島崎遥香','akb-person:952eeb36702b'],
  ['藤江れいな','akb-person:e61474d7bdcf'],
];
const laneOnly=[
  ['小林茉里奈','akb-person:614627867980'],['藤田奈那','akb-person:d5fd5a394a81'],
  ['大島涼花','akb-person:74fd2e1a9062'],['武藤十夢','akb-person:be366f9cb57a'],
];
const addedSix=[
  ['阿部マリア','akb-person:9eaa4a1b979b'],['大場美奈','akb-person:929437455f6b'],
  ['竹内美宥','akb-person:d02d64016495'],['中村麻里子','akb-person:9381db0a943b'],
  ['名取稚菜','akb-person:49281d430e8c'],['山内鈴蘭','akb-person:cf99e21c2a6c'],
];
const fullLaneOrder=[
  ['大島優子','akb-person:1cf17106cc30'],['小林茉里奈','akb-person:614627867980'],['渡辺麻友','akb-candidate:g3-watanabe-mayu'],
  ['柏木由紀','akb-person:d05fc2cc24fd'],['菊地あやか','akb-person:67e340476ea3'],['篠田麻里子','akb-person:fa184c895afe'],
  ['松井咲子','akb-person:f86d201d8df6'],['板野友美','akb-person:58aae5951bd8'],['藤江れいな','akb-person:e61474d7bdcf'],
  ['藤田奈那','akb-person:d5fd5a394a81'],['横山由依','akb-person:dcd620ed3005'],['島崎遥香','akb-person:952eeb36702b'],
  ['永尾まりや','akb-person:9c82b4b78cbd'],['川栄李奈','akb-person:46cd10bce615'],['高橋朱里','akb-person:5545b8b6c087'],
  ['入山杏奈','akb-person:f8804114dac9'],['加藤玲奈','akb-person:5ac014f3a16b'],['大島涼花','akb-person:74fd2e1a9062'],
  ['田野優花','akb-person:0c0fa9e4aee8'],['武藤十夢','akb-person:be366f9cb57a'],['阿部マリア','akb-person:9eaa4a1b979b'],
  ['大場美奈','akb-person:929437455f6b'],['竹内美宥','akb-person:d02d64016495'],['中村麻里子','akb-person:9381db0a943b'],
  ['名取稚菜','akb-person:49281d430e8c'],['山内鈴蘭','akb-person:cf99e21c2a6c'],
];
if(new Set(fullLaneOrder.map(([name])=>name)).size!==26||new Set(fullLaneOrder.map(([,id])=>id)).size!==26)throw new Error('Expected 26 unique lane names and identities');
if(initialNames.length!==16||addedSix.length!==6||laneOnly.length!==4)throw new Error('Unexpected UZA roster counts');

const sources=readJson(dir+'sources.json');
for(const [id,summary] of [
  ['AKB15-S680','Directly reopened official Feb 7 schedule on 2026-11-23; it lists the original 16 planned names, ticket types, times, mini-FM reception caveats and no-night-queue rule. Completion and individual attendance remain unverified.'],
  ['AKB15-S689','Directly reopened official Feb 8 update on 2026-11-23; its Kyushu lane table names 26 distinct participants. Six are separately identified as additional participants and broadcast-club members; four more lane names are not explicitly described as additions to the earlier 16. Completion and individual attendance remain unverified.'],
]){
  const row=sources.find(source=>source.id===id);
  if(!row)throw new Error(`Missing source ${id}`);
  row.retrieved_at='2026-11-23';
  row.observed_via=summary;
}

const claims=readJson(dir+'claims.json');
const claim=claims.find(row=>row.id==='AKB15-C683');
if(!claim)throw new Error('Missing claim C683');
claim.claim='AKB官方2013-02-08更新UZA九州場的握手lane及放送部名單；2月8日lane表列出26個不同姓名。更新文字另將六名成員稱作追加參加成員，並列為AKB放送部成員；另四個未出現在2月7日原16名公告中的lane姓名，本文不推斷其加入名單的時間。部分lane在放送部結束後才開始。以上均屬2月11日活動前排程，不證明活動完成或任何成員實際出演。';
claim.scope='把2月7日原16名預告、2月8日26人lane表及另行明確標出的六名追加／放送部成員分層呈現；不要把lane表誤寫成完場名單，亦不要替其餘四名推定加入時間。';
claim.verification_status='Official Feb 8 pre-event update directly reopened; 26 unique names appear in the Kyushu lane table, with six separately called additional participants and broadcast-club members. Event completion and individual attendance remain unverified.';

const events=readJson(dir+'events.json');
for(const id of [initialId,updateId]){
  const row=events.find(event=>event.id===id);
  if(!row)throw new Error(`Missing event ${id}`);
  row.playability='runtime_code_wired_unverified; only dated notice reading and roster consideration are modeled; no purchase, application, travel, attendance or completed performance is inferred';
  row.actual_attendance='Scheduled/planned evidence only; the available source set does not establish event completion, final roster or individual attendance.';
}
const update=events.find(event=>event.id===updateId);
update.member_ids=fullLaneOrder.map(([,id])=>id);
update.member_names_ja=fullLaneOrder.map(([name])=>name);
update.scope_note='The Feb 8 official lane table has 26 distinct names. It separately identifies six as added participants and broadcast-club members; four names absent from the Feb 7 original 16 are present in the lane table but are not explicitly described as additions. Keep those wording distinctions and scheduled-only status.';

const memberEvents=readJson(dir+'member-events.json');
for(const row of memberEvents.filter(row=>row.related_event_id===initialId||row.related_event_id===updateId)){
  row.playability='runtime_code_wired_unverified; optional dated notice/roster reading only; attendance and completed individual work remain unverified';
  row.member_year_counted=false;
}
for(const [name,id] of laneOnly){
  if(memberEvents.some(row=>row.related_event_id===updateId&&row.member_id===id))continue;
  const known=memberEvents.find(row=>row.member_id===id);
  if(!known)throw new Error(`No canonical member identity for lane name ${name}`);
  const suffix=id.replace('akb-person:','');
  memberEvents.push({
    id:`akb15-member-h121-akb_2013_uza_fukuoka_lane_list_scheduled_only-${suffix}`,
    generation:known.generation??null,cohort:known.cohort??'unknown',member_id:id,member_name_ja:name,
    event_date:'2013-02-11',announcement_date:'2013-02-08',known_since:'2013-02-08',
    kind:'UZA_Fukuoka_lane_member_listed_scheduled_only',topic_group:'akb_2013_uza_fukuoka_added_roster_and_lanes',
    related_event_id:updateId,related_event_ids:[updateId],source_ids:['AKB15-S689'],claim_ids:['AKB15-C683'],
    verification_status:'The official Feb 8 lane table lists this member; the source does not label these four names as the six additions or establish event-day attendance.',
    content_sensitivity:'public_member_work_or_public_response; no private motive or player relationship inferred',member_year_counted:false,
    research_target_tier:known.research_target_tier??'other_generations_2_topics',
    participation_role:'Named in an official handshake lane in the Feb 8 schedule; addition timing and actual attendance are not established by this record.',
    playability:'runtime_code_wired_unverified; optional event-notice reading only',
    date_precision:'Official pre-event lane table dated 2013-02-08; scheduled event dated 2013-02-11.',
    scope_note:'The four lane-table names absent from the Feb 7 initial 16 are not all explicitly called additions in the Feb 8 text. Preserve that distinction; no attendance or completed performance is inferred.',
  });
}

const h675=readJson(chronology+'member-year-candidate-budget-rebase-h675.json');
const selectedFamilies=[initialId,'akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes'];
const selectedLeadCounts=selectedFamilies.map(id=>h675.filtered_h674_candidate_assignments.filter(row=>row.event_family_id===id).length);
if(selectedLeadCounts[0]!==13||selectedLeadCounts[1]!==6)throw new Error(`Unexpected candidate assignment counts: ${selectedLeadCounts}`);
const prev=readJson(chronology+'member-year-candidate-event-reconciliation-h722.json');
if(prev.remaining_candidate_pool_after_h722.distinct_event_families!==25||prev.remaining_candidate_pool_after_h722.candidate_member_year_assignment_leads!==108)throw new Error('Unexpected H722 post-pool baseline');
const reconciliation={
  schema:1,id:'H724-member-year-candidate-event-reconciliation',created_at:'2026-11-23',status:'static_source_scope_reconciliation_runtime_unverified',runtime_verified:false,
  baseline:prev.remaining_candidate_pool_after_h722,
  candidate_comparison:[
    {family:'akb-2013-akb-theater-planned-cast-and-shirt-route-2013-03-11',candidate_leads:15,sources:['AKB15-S988'],decision:'Not selected; one planned cast/optional charity merchandise notice around the 3.11 anniversary. Keep a separate sensitivity-aware route for a later slice.'},
    {family:'2013 UZA Fukuoka Kyushu route plus the Feb 8 lane update',candidate_leads:19,sources:['AKB15-S680','AKB15-S689'],decision:'Selected; two directly reopened official notices give regional location, valid ticket types, fixed time window, radio caveat, queue-safety rule and a dated roster update.'},
    {family:'akb-2012-team-b-waiting-opening-scheduled',candidate_leads:12,sources:['AKB15-S668'],decision:'Not selected; scheduled-only opening roster with one existing official schedule source.'},
  ],
  completed_slices:[...prev.completed_slices,{runtime_slice:'H724',event_family_ids:selectedFamilies,families_retired:2,scheduled_roster_leads_retired:19,lane_table_only_names_added:4,member_event_rows_added:4,member_year_credit_added:0}],
  selected_h724:{candidate_assignment_rows_in_h675:19,candidate_family_ids:selectedFamilies,initial_scheduled_names:16,explicitly_added_names:6,additional_lane_table_names_without_explicit_addition_wording:4,updated_lane_table_unique_names:26,source_ids:['AKB15-S680','AKB15-S689'],all_candidate_rows_member_year_counted:false,member_year_or_topic_credit_added:0,member_event_rows_added:4,reason:'The official Feb 7 and Feb 8 schedule pages were directly reopened. H724 makes the schedule, ticket/time constraints, mini-FM uncertainty, no-overnight-queue rule and planned roster revision playable without implying final attendance. The Feb 8 lane table has 26 unique names; only six are explicitly called additional/broadcast-club members, so four lane-only names are recorded separately without inventing their addition history.'},
  remaining_candidate_pool_after_h724:{distinct_event_families:23,candidate_member_year_assignment_leads:89,accepted_assignments:0,known_member_year_rows:1330,rows_meeting_owner_floor_known_lower_bound:526,remaining_topic_assignment_slots:1688,full_member_year_denominator:null},
  verification:{method:'Static exact event-family, candidate-lead, unique-name, source-ID and member-event joins against H675/H722 and existing research rows.',h675_initial_leads_match:selectedLeadCounts[0]===13,h675_update_leads_match:selectedLeadCounts[1]===6,retired_families:2,retired_candidate_leads:selectedLeadCounts.reduce((a,b)=>a+b,0),lane_table_unique_names:fullLaneOrder.length,member_event_rows_added:4,member_year_credit_added:0,runtime_verified:false,research_validator_run:false},
};

writeJson(dir+'sources.json',sources);
writeJson(dir+'claims.json',claims);
writeJson(dir+'events.json',events);
writeJson(dir+'member-events.json',memberEvents);
writeJson(chronology+'member-year-candidate-event-reconciliation-h724.json',reconciliation);
console.log('H724 research reconciliation applied: 2 linked schedule families, 19 existing leads retired, 4 lane-table-only member-event rows, 0 member-year credits; runtime still unverified.');
