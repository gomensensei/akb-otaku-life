import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H536-2026-11-19-preapply');
const paths = {
  sources:'data/research/2026-10-25-akb-milestones/sources.json', claims:'data/research/2026-10-25-akb-milestones/claims.json',
  events:'data/research/2026-10-25-akb-milestones/events.json', memberEvents:'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage:'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged:'data/research/2026-10-25-member-chronology/staged-members.json',
  roster:'data/research/2026-10-25-member-chronology/member-roster-register.json', matrix:'config/qa/history-interaction-matrix.json',
  summary:'output/r15-summary.json', validator:'scripts/validate-r15-research.mjs'
};
const rootDocs=['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','docs/research/akb-member-generation-coverage.md'];
const reportPath='docs/research/akb-2007-osaka-tour-finale-chocolove-reveal-h536.md';
const read=(p)=>readFileSync(resolve(root,p),'utf8');
const write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8');
const json=(p)=>JSON.parse(read(p));
const put=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n');
const assert=(v,m)=>{if(!v)throw new Error(m);};
const unique=(xs)=>[...new Set(xs)];

const sid1='AKB15-S2125',sid2='AKB15-S2126',cid='AKB15-C2239';
const eid='akb-2007-spring-tour-osaka-finale-chocolove-reveal';
const topic='2007_spring_tour_osaka_finale_chocolove_reveal';
const officialUrl='https://ameblo.jp/akihabara48/entry-10028831491.html';
const reportUrl='https://akb48.blog.fc2.com/blog-entry-480.html';
const src=json(paths.sources), claims=json(paths.claims), events=json(paths.events), memberEvents=json(paths.memberEvents);
const coverage=json(paths.coverage), staged=json(paths.staged), roster=json(paths.roster), matrix=json(paths.matrix), summary=json(paths.summary);
let validator=read(paths.validator);
assert(summary.latest_research_batch==='H535'&&summary.h535_validated===true&&summary.h535_validation_passed===542&&summary.h535_validation_failed===0,'H536 requires H535 542/542 validated baseline.');
assert(src.length===2120&&claims.length===2230&&events.length===1586&&memberEvents.length===5488&&coverage.members.length===421&&coverage.member_years.length===1304&&coverage.counts.verified_member_year_denominator===null&&roster.date_evidence.length===3652&&matrix.counts.rows===520&&matrix.counts.checks===519&&matrix.counts.gap===502,'H536 baseline changed; reconcile before applying.');
assert(!existsSync(backup),'H536 backup already exists; inspect it and never overwrite.');
assert(!existsSync(resolve(root,reportPath))&&!src.some(x=>[sid1,sid2].includes(x.id)||[officialUrl,reportUrl].includes(x.url))&&!claims.some(x=>x.id===cid)&&!events.some(x=>x.id===eid)&&!memberEvents.some(x=>x.topic_group===topic)&&!matrix.rows.some(x=>x.id==='H536'),'H536 records already exist.');
assert(events.some(x=>x.id==='akb-first-nationwide-tour-2007')&&events.some(x=>x.id==='akb-chocolove-debut-song-online-stream-2007-06-06'),'Expected existing 2007 tour and June Chocolove follow-up are missing.');

mkdirSync(backup,{recursive:true});
for(const p of [...Object.values(paths),...rootDocs]){const dest=resolve(backup,p.replaceAll('/','__'));mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,p),dest);}

const people=[
 {name:'中西里菜',id:'akb-person:34c54e5ca901',cohort:'1期',generation:1},
 {name:'秋元才加',id:'akb-person:b264a34e48ed',cohort:'2期',generation:2},
 {name:'宮澤佐江',id:'akb-person:6e30a19da54e',cohort:'2期',generation:2}
].map((x)=>{
  x.member=coverage.members.find(y=>y.id===x.id&&y.name_ja===x.name);
  x.year=coverage.member_years.find(y=>y.member_id===x.id&&y.year===2007);
  x.staged=staged.find(y=>y.id===x.id&&y.name_ja===x.name);
  x.cohortPath=x.member?.cohort_memberships?.find(y=>y.cohort_label===x.cohort);
  assert(x.member&&x.year&&x.staged&&x.cohortPath,'Cannot resolve canonical 2007 member path for '+x.name);
  assert(!x.member.member_event_candidates.some(y=>y.topic_group===topic)&&!x.member.membership_intervals_verified.some(y=>y.activity_presence_at==='2007-04-01'),'Duplicate H536 activity for '+x.name);
  x.rowId='akb15-member-h536-osaka-chocolove-'+x.id.split(':')[1];
  return x;
});
assert(people.map(x=>x.year.counted_topic_count).join(',')==='3,4,6','H536 member-year baseline changed.');

src.push({
 id:sid1,title:'AKB48 Official Blog：新ユニット「Chocolove from AKB48」始動！',url:officialUrl,published_at:'2007-03-24',
 publication_date_status:'Contemporaneous official announcement dated 2007-03-24; no time precision needed for this claim.',retrieved_at:'2026-11-19',source_level:'A_contemporaneous_official_announcement',
 observed_via:'Directly opened 2026-11-19. The AKB48 Official Blog names 中西里菜、秋元才加、宮澤佐江 for Chocolove from AKB48, identifies 明日は明日の君が生まれる as a スカルマン ending theme, gives a planned 2007-06-06 debut single release, and says the unit would be revealed at NHK Osaka Hall concerts on March 31 and April 1. These are announced plans, not proof of as-run activity on both dates.',
 retrieval_status:'Official contemporaneous announcement directly opened. It names the three unit members and planned work/reveal dates; it does not establish individual ticket access, the as-run result, a complete tour cast or player awareness.',
 content_sensitivity:'Public professional activities; no private or sensitive facts.',rights_status:'Metadata and concise factual paraphrase only; no full blog text, image, video or lyrics copied.',claims:[cid]
});
src.push({
 id:sid2,title:'AKB48＠メモリスト：春の全国ツアー ファイナル（4/1、NHK大阪ホール）',url:reportUrl,published_at:'2007-04-01T23:58:00+09:00',
 publication_date_status:'Same-day attendee report timestamped 2007-04-01 23:58 JST; one author account, not general audience knowledge.',retrieved_at:'2026-11-19',source_level:'B_contemporaneous_single_attendee_report_directly_opened',
 observed_via:'Directly opened 2026-11-19. The one attendee report says the April 1 main concert was the Spring tour finale, then describes an onstage introduction of Chocolove from AKB48 and a performance of 明日は明日の君が生まれる by 中西里菜、秋元才加、宮澤佐江, ending at about 18:44 in the author’s account. It also describes a post-show team-choice high-touch. The report estimates attendance and venue capacity itself; neither figure is independently verified here. Its other listed tour cast is incomplete and not imported as a full roster.',
 retrieval_status:'Same-day one-attendee account directly opened. It attributes the April 1 as-run unit introduction, song performance, timing and post-show route to one observer. It does not prove what happened March 31, full concert cast, official attendance, general access rules or player exposure.',
 content_sensitivity:'Public event observation. Do not infer individual emotions, private thoughts or universal fan response.',rights_status:'Metadata and concise factual paraphrase only; no full report, comments, images, video or lyrics copied.',claims:[cid]
});
const chronicle=src.find(x=>x.id==='AKB15-S01');
chronicle.claims=unique([...(chronicle.claims||[]),cid]);
chronicle.observed_via+=' H536 cross-links the official March 24 unit announcement and April 1 same-day attendee account to the existing 2007 first-tour chronology; neither source is promoted to a complete tour roster.';

claims.push({
 id:cid,
 claim:'AKB48 Official Blog announced on 2007-03-24 that 中西里菜、秋元才加 and 宮澤佐江 would begin unit activity as Chocolove from AKB48, with 明日は明日の君が生まれる as the スカルマン ending theme, a planned June 6 single release, and a planned reveal at NHK Osaka Hall concerts on March 31 and April 1. A same-day April 1 attendee report describes the Osaka tour finale, followed by a Chocolove introduction and the three named members performing 明日は明日の君が生まれる; the author places the end of the main concert at about 18:35 and the unit performance end at about 18:44, then describes a team-choice high-touch. As-run details, the reported 33-person main show, attendance estimate, timing and post-show interaction remain one attendee account; the official notice establishes only the prior plan and named unit. The report does not establish what happened on March 31, full tour cast, ticket price, eligibility, draw result, general access, or player attendance or awareness.',
 source_ids:[sid1,sid2],event_date:'2007-04-01',known_since:'2007-04-01T23:58:00+09:00',valid_from:null,valid_to:null,
 date_precision:'The official announcement is dated 2007-03-24 and gives planned March 31/April 1 reveal dates. A same-day report dated April 1 supports one observer’s as-run account for the April 1 concert only.',
 verification_status:'Official contemporaneous announcement confirms the trio, song, tie-in and planned Osaka reveal dates; one same-day attendee report describes the April 1 as-run introduction, performance and post-show high-touch. No independent official as-run confirmation or complete concert roster was located.',
 claim_type:'AKB48_2007_OSAKA_TOUR_FINALE_CHOC0LOVE_REVEAL',module:'PUBLIC_PERFORMANCE_AND_MEMBER_YEAR_TOPICS',sensitivity:'normal',
 content_sensitivity:'Public professional activities; the attendee report’s descriptions of audience feeling remain that author’s account and are not generalized.',
 rights_status:'Factual metadata and concise paraphrase only; no full text, images, video or song lyrics copied.',
 content_review_status:'Add one shared public-work topic for the three members officially named for the unit and individually named in the same-day as-run account. Distinguish the official March 31/April 1 plan from the one-observer April 1 report; do not assert that the March 31 reveal happened. Keep the 33-person count, audience estimate, show timing and high-touch details attributed to that attendee. Do not infer ticket access, odds, universal reception, player awareness or member-player familiarity. Fictional choices remain research-only.'
});

events.push({
 id:eid,generation:null,member_ids:people.map(x=>x.id),member_names_ja:people.map(x=>x.name),event_date:'2007-04-01',known_since:'2007-04-01T23:58:00+09:00',
 kind:'tour_finale_with_attendee_reported_subunit_reveal_and_performance',title:'春のちょっとだけ全国ツアー 大阪ファイナル：Chocolove from AKB48のお披露目',venue:'NHK大阪ホール',source_ids:[sid1,sid2],claim_ids:[cid],
 related_event_ids:['akb-first-nationwide-tour-2007','akb-chocolove-debut-song-online-stream-2007-06-06'],
 verification_status:'The official March 24 announcement names the trio and plans a Chocolove reveal at Osaka concerts on March 31 and April 1. A same-day attendee report says the April 1 tour finale was followed by the trio’s introduction and a performance of 明日は明日の君が生まれる. As-run details have one observer; no March 31 outcome or full tour cast inferred.',
 actual_attendance:'One attendee describes the April 1 main show as 33 performers and estimates 1,200–1,300 attendees; these figures are attributed and not independently confirmed.',
 event_access:'The official announcement confirms the venue and planned dates, but ticket price, eligibility, application and draw rules, results, individual entry and any fictional player access remain unknown.',
 scope_note:'One April 1 Osaka finale subevent linked to the existing first national tour and later June 6 song-release/free-stream record. The official announcement is a plan; only the April 1 attendee report says the unit introduction and song performance happened. No full main-show cast is imported.',
 playability:'research_only; an original player story could vary by distance, school or work calendar, travel budget, prior awareness of the March 24 unit announcement, and later access to the June release/online stream. Attending, attempting a ticket route, declining, missing, discovering the unit later or never learning about it remain optional; historical access odds and personal attendance are not established or implemented.'
});

for(const p of people){
 const role='Officially named as a Chocolove from AKB48 member and named by one same-day attendee as performing 明日は明日の君が生まれる after the 2007-04-01 tour finale.';
 const row={id:p.rowId,generation:p.generation,cohort:p.cohort,member_id:p.id,member_name_ja:p.name,event_date:'2007-04-01',announcement_date:'2007-03-24',known_since:'2007-04-01T23:58:00+09:00',kind:'named_member_as_run_subunit_performance_2007_osaka_tour_finale',participation_role:role,topic_group:topic,related_event_id:eid,related_event_ids:[eid,'akb-first-nationwide-tour-2007','akb-chocolove-debut-song-online-stream-2007-06-06'],source_ids:[sid1,sid2],claim_ids:[cid],verification_status:'The official announcement names this member for the planned unit and scheduled Osaka reveal; one same-day attendee names the member in the April 1 as-run performance. No March 31 as-run result or private response inferred.',content_sensitivity:'Public event and work only; no personal emotion or member-player interaction inferred.',member_year_counted:true,research_target_tier:'generation_1_to_7_5_topics',playability:'research_only; an optional fictional player may hear the unit announcement before the Osaka shows, follow the performance through a separately supported route, miss it for school/work/travel reasons, or discover the June release later. No ticket eligibility or successful attendance is presumed.',date_precision:'The official announcement is dated March 24 and schedules the reveal for March 31 and April 1; the same-day report specifically describes April 1 performance presence.',scope_note:'One shared member-year topic for a named subunit appearance, not a solo highlight or complete tour cast.'};
 memberEvents.push(row);
 const presence={valid_from:null,valid_to:null,activity_presence_at:'2007-04-01',interval_type:'date-specific public subunit performance in the Osaka tour-finale report; no formal accession or continuous membership inferred',source_ids:[sid1,sid2],verification_status:'Official unit announcement names the member and schedules Osaka reveal; one same-day attendee report names the member in the completed April 1 performance.',scope:'Point-in-time activity only; no full roster, March 31 outcome, continuous membership or player access inferred.'};
 p.member.source_ids=unique([...(p.member.source_ids||[]),sid1,sid2]);
 p.member.membership_intervals_verified.push(presence);p.member.membership_years_verified=unique([...(p.member.membership_years_verified||[]),2007]).sort((a,b)=>a-b);
 p.member.roster_source_status+='; H536 adds a source-limited 2007-04-01 Chocolove Osaka performance point; no continuous interval inferred';
 p.member.event_count_by_verified_year['2007']=(p.member.event_count_by_verified_year['2007']||0)+1;
 p.member.member_event_candidates.push({id:p.rowId,event_date:'2007-04-01',event_year:2007,kind:row.kind,topic_group:topic,source_ids:row.source_ids,verification_status:row.verification_status,counted_toward_member_year_target:true});
 p.year.interval_source_ids=unique([...(p.year.interval_source_ids||[]),sid1,sid2]);p.year.counted_topic_count++;p.year.counted_topic_ids.push(topic);
 const target=p.year.required_topic_count??p.year.reference_topic_count??2;p.year.assigned_target_status=p.year.counted_topic_count>=target?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';p.year.coverage_status=p.year.counted_topic_count>=target?'meets_minimum_topic_target':'below_minimum_topic_target';
 p.staged.source_ids=unique([...(p.staged.source_ids||[]),sid1,sid2]);p.staged.membership_intervals_verified??=[];p.staged.membership_intervals_verified.push(presence);p.staged.membership_years_verified=unique([...(p.staged.membership_years_verified||[]),2007]).sort((a,b)=>a-b);p.staged.verification_status+='; H536 adds a dated April 1, 2007 Chocolove performance point; no continuous interval inferred';
 p.cohortPath.source_ids=unique([...(p.cohortPath.source_ids||[]),sid1,sid2]);p.cohortPath.membership_intervals_verified??=[];p.cohortPath.membership_intervals_verified.push(presence);p.cohortPath.membership_years_verified=unique([...(p.cohortPath.membership_years_verified||[]),2007]).sort((a,b)=>a-b);
 const cohortNote='H536: one source-linked April 1, 2007 Chocolove Osaka performance point; no continuous interval inferred.';p.cohortPath.verification_status??=[];if(Array.isArray(p.cohortPath.verification_status))p.cohortPath.verification_status.push(cohortNote);else p.cohortPath.verification_status+='; '+cohortNote;
 const cohortRow=coverage.cohorts.find(x=>x.cohort_label===p.cohort);assert(cohortRow,'Missing cohort count row '+p.cohort);cohortRow.member_event_candidate_record_count++;cohortRow.member_event_candidate_ids.push(p.rowId);
 const rosterCohort=roster.cohorts.find(x=>x.cohort_label===p.cohort);assert(rosterCohort,'Missing roster cohort '+p.cohort);rosterCohort.roster_source_ids=unique([...(rosterCohort.roster_source_ids||[]),sid1,sid2]);rosterCohort.date_specific_presence_fact_count++;
 roster.date_evidence.push({member_id:p.id,cohort_label:p.cohort,cohort_path_labels:[p.cohort],fact_type:'date_specific_public_activity_presence',date_value:'2007-04-01',date_precision:'day',source_ids:[sid1,sid2],event_kind:row.kind,topic_group:topic,status:'Official announcement gives planned reveal dates; same-day attendee reports April 1 as-run performance presence.',interpretation:'One event presence and shared topic only; no complete cast, formal accession, continuous interval or player encounter inferred.'});
}
assert(people.map(x=>x.year.counted_topic_count).join(',')==='4,5,7','Post-addition member-year topic counts do not match.');
coverage.member_years.sort((a,b)=>a.year-b.year||a.member_id.localeCompare(b.member_id));
for(const c of coverage.cohorts)c.known_verified_member_year_count=coverage.member_years.filter(x=>x.cohort_label===c.cohort_label||x.cohort_labels?.includes(c.cohort_label)).length;
coverage.counts.source_member_event_candidate_rows=memberEvents.length;coverage.counts.known_verified_member_year_records=coverage.member_years.length;coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.length-coverage.counts.member_years_meeting_assigned_topic_target;coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;coverage.counts.verified_member_year_denominator=null;coverage.updated_at='2026-11-19';
roster.counts.member_date_evidence_facts=roster.date_evidence.length;roster.counts.known_date_presence_member_year_records=coverage.member_years.length;roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;roster.updated_at='2026-11-19';for(const c of roster.cohorts)c.date_presence_member_year_records=coverage.member_years.filter(x=>x.cohort_label===c.cohort_label||x.cohort_labels?.includes(c.cohort_label)).length;

matrix.rows.push({id:'H536',subject:'2007春季巡演大阪Finale與Chocolove from AKB48公開演出',year_range:'2007-04-01',claim_ids:[cid],claim_source:paths.claims,research_status:'同期官方公告（預告）＋同日單一觀演記錄（實況）／1主張／1大阪巡演Finale子事件／3位1–7期成員共享題材／0新身份或人年／3日期presence；3月31日實況未核。',runtime_status:'gap',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,acceptance_contract:'官方2007-03-24公告確認中西里菜、秋元才加、宮澤佐江的Chocolove組合，並預告3月31日及4月1日NHK大阪ホール揭曉；同日觀演記錄稱4月1日巡演Finale後三人演出「明日は明日の君が生まれる」。如演時間、33人本篇、觀眾估算與握手安排均只屬單一作者報告；不得推定3月31日實況、完整cast或個人入場。3人各增共享題材及日期presence，0新人年／身份；research-only且runtime／存檔／replay／v0.11不變。',evidence:[paths.sources+'#'+sid1,paths.sources+'#'+sid2,paths.claims+'#'+cid,paths.events+'#'+eid,paths.memberEvents+'#3-shared-active-member-topics',paths.coverage+'#akb-person:34c54e5ca901@2007',paths.roster+'#2007-04-01-date-presence',reportPath],note:'官方來源為預告、觀演資料為一位作者的實況記錄；3月31日結果、完整cast及入場資訊unknown.'});
matrix.date='2026-11-19';matrix.counts.rows=matrix.rows.length;matrix.counts.checks=matrix.rows.filter(x=>x.id!=='H19').length;matrix.counts.gap=matrix.rows.filter(x=>x.runtime_status==='gap').length;matrix.counts.partial_mechanism=matrix.rows.filter(x=>x.runtime_status==='partial_mechanism').length;matrix.counts.reference_study_only=matrix.rows.filter(x=>['reference_study_only','not_applicable_reference_study'].includes(x.runtime_status)).length;matrix.counts.fully_verified_contracts=matrix.rows.filter(x=>x.runtime_status==='full'&&x.runtime_verified===true).length;

const report=[
'# H536｜2007春季巡演大阪Finale與Chocolove from AKB48公開演出','',
'**研究日期：2026-11-19｜狀態：research-only，沒有接入遊戲runtime、存檔或replay。**','',
'## 預告與實況分層','',
'AKB48 Official Blog在2007-03-24宣布，中西里菜、秋元才加、宮澤佐江組成Chocolove from AKB48，以「明日は明日の君が生まれる」作為動畫《スカルマン》片尾曲，預定6月6日發行出道單曲，並預告3月31日及4月1日NHK大阪ホール演出時公開新單位。這是同期官方預告，不足以證明兩天都按計畫進行。','',
'AKB48＠メモリスト的同日觀演記錄（2007-04-01 23:58）稱，4月1日巡演Finale的AKB48本篇約18:35結束，其後介紹Chocolove，並記三人演出「明日は明日の君が生まれる」，約18:44結束；作者另記Team A／Team K二選一ハイタッチ。這些實況、時間與散場安排均只由一位觀演者提供。本篇「33人」、作者估計1,200–1,300觀眾及自述場館容量未另行核數；沒有把不完整具名名單當成完整cast。來源沒有證明3月31日那場的揭曉結果。','',
'## 成員年度索引','',
'只替官方公告與同日觀演記錄共同具名的中西里菜（1期）、秋元才加（2期）、宮澤佐江（2期）增加一筆Chocolove公開工作共享題材及2007-04-01日期presence。三人原有2007來源限定人年，本批新增0身份、人年。與既有2007-06-06出道曲／免費網上播放紀錄以相關事件連結，並未合併日期或宣稱玩家當年接觸。','',
'## 可發展成的玩家遭遇（原創草稿，未實作）','',
'- 3月24日已知道官方預告、住在關西附近且當天能安排時間的玩家，可考慮參加其一場；工作班表、學校、旅費與可否取得門票仍各自決定，入場資格及抽選規則未核。',
'- 住在遠方或要上學／輪班的玩家，可選擇不追大阪行程，把交通預算留給日後劇場或單曲；之後從來源支持的6月發售／網上播放記錄接觸也可，並不代表每個地區都能觀看。',
'- Team K粉絲可能把巡演Finale與團隊周年放在同一段回憶裡；觀演者提到現場週年應援，但這是個別報告，不宣稱所有觀眾有同樣感受。',
'- 玩家亦可當時尚未入坑、錯過公告、只對歌有興趣、延後了解，或從未得知；演出資料不自動轉成玩家粉絲度。','',
'以上路線為虛構玩家處境，尚未接入遊戲，不假設成功買票、實際到場、成員認得玩家、私人回應或任何消費回報。','',
'## 登錄、驗收與缺口','',
'新增2來源／1主張／1大阪Finale子事件／3名共享成員題材／3日期presence；0新身份、人年。H536仍是runtime gap。3月31日實際流程、完整出演名單、官方售票與入場規則、票價、抽選結果、觀眾數、地區電視可及性及玩家接觸均unknown。','',
'## 來源','',
'- [AKB48 Official Blog：新ユニット「Chocolove from AKB48」始動！](https://ameblo.jp/akihabara48/entry-10028831491.html)（2007-03-24同期預告；列成員、歌曲、預定揭曉日與單曲計畫）',
'- [AKB48＠メモリスト：春の全国ツアー ファイナル（4/1、NHK大阪ホール）](https://akb48.blog.fc2.com/blog-entry-480.html)（2007-04-01同日觀演記錄；4月1日實況按一位作者歸因）'
].join('\n');

summary.latest_research_batch='H536';summary.latest_batch_runtime_changed=false;summary.latest_batch_save_changed=false;summary.latest_batch_replay_changed=false;summary.latest_batch_runtime_verified=false;
Object.assign(summary,{sources:src.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:memberEvents.length,known_verified_member_year_records:coverage.member_years.length,verified_member_year_denominator:null,history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,history_matrix_gap:matrix.counts.gap,history_matrix_partial:matrix.counts.partial_mechanism,history_matrix_partial_mechanism:matrix.counts.partial_mechanism,history_matrix_reference_only:matrix.counts.reference_study_only,history_matrix_reference_study_only:matrix.counts.reference_study_only,history_matrix_full:matrix.counts.fully_verified_contracts,current_history_matrix:{...matrix.counts},h536_sources_added:2,h536_claims_added:1,h536_group_events_added:1,h536_member_event_candidates_added:3,h536_new_member_years_added:0,h536_date_evidence_facts_added:3,h536_identity_records_added:0,h536_matrix_rows_added:1,h536_runtime_changed:false,h536_validated:false});
summary.implementation.source_count=src.length;summary.implementation.claim_count=claims.length;summary.implementation.early_group_event_research_rows=events.length;summary.implementation.member_years_verified=coverage.counts.known_verified_member_year_records;summary.implementation.member_years_meeting_assigned_topic_target=coverage.counts.member_years_meeting_assigned_topic_target;summary.implementation.member_years_below_assigned_topic_target=coverage.counts.member_years_below_assigned_topic_target;summary.implementation.member_years_with_at_least_two_topics_legacy_baseline=coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;

const oldLatest="latestResearchBatch==='H535'";assert(validator.includes(oldLatest),'Cannot find previous latest-batch guards.');validator=validator.replaceAll(oldLatest,"(latestResearchBatch==='H535'||latestResearchBatch==='H536')");
const oldTopGuard="latestResearchBatch === 'H534' || latestResearchBatch === 'H535'))";assert(validator.includes(oldTopGuard),'Cannot find the cumulative assertion reset guard.');validator=validator.replace(oldTopGuard,"latestResearchBatch === 'H534' || latestResearchBatch === 'H535' || latestResearchBatch === 'H536'))");
const oldExact="sources.length===2120&&claims.length===2230&&groupEvents.length===1586&&memberEvents.length===5488&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length===3652&&historyMatrix.counts.rows===520&&historyMatrix.counts.checks===519&&historyMatrix.counts.gap===502";
assert(validator.includes(oldExact),'Cannot locate the H535 exact corpus check.');validator=validator.replace(oldExact,'sources.length>=2120&&claims.length>=2230&&groupEvents.length>=1586&&memberEvents.length>=5488&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length>=3652&&historyMatrix.counts.rows>=520&&historyMatrix.counts.checks>=519&&historyMatrix.counts.gap>=502');
const oldMiyazawaCount="topicCounts['宮澤佐江']===6";assert(validator.includes(oldMiyazawaCount),'Cannot locate H524 cumulative topic counter.');validator=validator.replace(oldMiyazawaCount,"topicCounts['宮澤佐江']>=6");
assert(!validator.includes('H536 verifies the Osaka Chocolove reveal'),'H536 validator check already exists.');
const checkLines=[
"check('H536 verifies the Osaka tour finale and Chocolove reveal with source boundaries',()=>{",
`const s1=sources.find(x=>x.id==='${sid1}'),s2=sources.find(x=>x.id==='${sid2}'),c=claims.find(x=>x.id==='${cid}');`,
`const e=groupEvents.find(x=>x.id==='${eid}'),r=historyMatrix.rows.find(x=>x.id==='H536'),rows=memberEvents.filter(x=>x.topic_group==='${topic}');`,
`const report=readFileSync(resolve(root,'${reportPath}'),'utf8');`,
`requireValue(s1?.published_at==='2007-03-24'&&s1?.source_level==='A_contemporaneous_official_announcement'&&s1?.observed_via.includes('planned 2007-06-06')&&s1?.observed_via.includes('March 31 and April 1'),'H536 official source must remain a planned dated announcement.');`,
`requireValue(s2?.published_at==='2007-04-01T23:58:00+09:00'&&s2?.source_level==='B_contemporaneous_single_attendee_report_directly_opened'&&s2?.retrieval_status.includes('one observer')&&s2?.retrieval_status.includes('does not prove what happened March 31'),'H536 attendee evidence must remain one observer and one date.');`,
`requireValue(c?.event_date==='2007-04-01'&&c?.known_since==='2007-04-01T23:58:00+09:00'&&c?.source_ids.join('|')==='${sid1}|${sid2}'&&c?.claim.includes('明日は明日の君が生まれる')&&c?.claim.includes('does not establish what happened on March 31'),'H536 claim must preserve the planned/as-run distinction.');`,
`requireValue(e?.event_date==='2007-04-01'&&e?.member_names_ja.join('|')==='中西里菜|秋元才加|宮澤佐江'&&e?.related_event_ids.includes('akb-first-nationwide-tour-2007')&&e?.related_event_ids.includes('akb-chocolove-debut-song-online-stream-2007-06-06')&&e?.playability.startsWith('research_only;')&&e?.actual_attendance.includes('One attendee'),'H536 event must be a linked research-only subevent with attributed attendance.');`,
`requireValue(rows.length===3&&rows.every(x=>x.member_year_counted===true&&x.event_date==='2007-04-01'&&x.source_ids.join('|')==='${sid1}|${sid2}'&&x.related_event_ids.includes('akb-first-nationwide-tour-2007'))&&rows.map(x=>x.member_name_ja).sort().join('|')==='中西里菜|宮澤佐江|秋元才加','H536 must add three shared source-linked topics only for the named unit.');`,
`for(const [id,count,name] of [['akb-person:34c54e5ca901',4,'中西里菜'],['akb-person:b264a34e48ed',5,'秋元才加'],['akb-person:6e30a19da54e',7,'宮澤佐江']]){const m=coverageRaw.members.find(x=>x.id===id),y=coverageRaw.member_years.find(x=>x.member_id===id&&x.year===2007);requireValue(m?.membership_intervals_verified.some(i=>i.activity_presence_at==='2007-04-01'&&i.source_ids.includes('${sid2}'))&&y?.counted_topic_count===count&&y?.counted_topic_ids.includes('${topic}'),'H536 member-year topic/presence missing for '+name);}`,
`const facts=memberRosterRegister.date_evidence.filter(x=>x.topic_group==='${topic}');requireValue(facts.length===3&&facts.every(x=>x.date_value==='2007-04-01')&&coverageRaw.member_years.length===1304&&coverageRaw.counts.verified_member_year_denominator===null,'H536 adds three dates but no identity or member-year denominator.');`,
`requireValue(r?.claim_ids.join('|')==='${cid}'&&r?.runtime_status==='gap'&&r?.runtime_verified===false&&r?.partial_mechanism_verified===false&&r?.tested_engine===null&&report.includes('research-only'),'H536 matrix/report must remain an unimplemented research gap.');`,
`requireValue(sources.length===2122&&claims.length===2231&&groupEvents.length===1587&&memberEvents.length===5491&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length===3655&&historyMatrix.counts.rows===521&&historyMatrix.counts.checks===520&&historyMatrix.counts.gap===503&&latestResearchBatch==='H536'&&researchSummary.h536_sources_added===2&&researchSummary.h536_claims_added===1&&researchSummary.h536_group_events_added===1&&researchSummary.h536_member_event_candidates_added===3&&researchSummary.h536_new_member_years_added===0&&researchSummary.h536_date_evidence_facts_added===3&&researchSummary.h536_identity_records_added===0&&researchSummary.h536_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H536 exact totals and frozen runtime/save/replay boundary must match.');`,
'});'
];
validator=validator.replace("const result = {",checkLines.join('\n')+'\n\nconst result = {');
validator=validator.replace("summary.h535_validation_scope = result.scope;",`summary.h535_validation_scope = result.scope;\nsummary.h536_validated = result.failed === 0;\nsummary.h536_validation_passed = result.passed;\nsummary.h536_validation_failed = result.failed;\nsummary.h536_validation_scope = result.scope;`);

const totals='2122來源／2231主張／1587群體事件／5491成員候選；421身份／1304已知人年（完整分母unknown）／3655日期事實；矩陣521列／520 checks／503 gap／16 partial／2 reference-only／0 full／0 runtime-verified。';
const link='[H536](docs/research/akb-2007-osaka-tour-finale-chocolove-reveal-h536.md)';
const pending='## Latest research checkpoint — H536 (validator pending)\n\nH536 adds the 2007-04-01 Osaka tour finale and an attendee-reported Chocolove from AKB48 reveal/performance. The official March 24 notice names 中西里菜、秋元才加、宮澤佐江 and only schedules reveals for March 31 and April 1; one same-day attendee reports what happened on April 1. Three existing 2007 member-years gain a shared topic and date point; no new identity or member-year. ' + totals + '\n\nReport: '+link+'. Pre-apply backup: output/r15/backups/H536-2026-11-19-preapply/. `node scripts/validate-r15-research.mjs` is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue deduplicated 2007 public-work research.';
const prepend=(file,text)=>{const current=read(file),value=text.trim();if(!current.startsWith(value+'\n\n'))write(file,value+'\n\n'+current);};
const openTasks='## H536｜2007春季巡演大阪Finale與Chocolove from AKB48公開演出\n\n- [x] 直讀3月24日同期AKB48官方預告及4月1日同日觀演記錄，分清原定日程與一場實際觀演者敘述。\n- [x] 為中西里菜、秋元才加、宮澤佐江新增共享題材及4月1日日期presence；3人2007人年原已存在，0新身份／人年。\n- [x] 建立既有全國巡演及6月Chocolove紀錄的連結；不推定3月31日實況、完整cast、票務或個人入場。\n- [ ] 執行 node scripts/validate-r15-research.mjs 並記錄結果。';
const progressText='# H536｜2007春季巡演大阪Finale與Chocolove from AKB48公開演出（研究資料；待驗收）\n\n- '+totals+'\n- 新增2來源／1主張／1大阪巡演子事件／3名1–7期成員共享題材／3日期presence；0新身份、人年。3月31日實況、門票及個人入場仍unknown。\n- 研究稿：'+link+'；備份：output/r15/backups/H536-2026-11-19-preapply/。Research-only，runtime／存檔／replay／凍結v0.11不變。驗收待執行。\n\n### 未完成／下一步\n\n- 指定研究驗收器待執行；其後續查不同來源支持的2007公開工作與地域入口，不硬湊獨立成員名場面。';
prepend('PROGRESS.md',progressText);prepend('TASKS.md',openTasks);
prepend('SOURCE_INVENTORY.md','## H536新增來源｜2007大阪Finale與Chocolove from AKB48公開演出\n\n- **AKB15-S2125**：[AKB48 Official Blog：新ユニット「Chocolove from AKB48」始動！](https://ameblo.jp/akihabara48/entry-10028831491.html)；同期官方預告，2007-03-24，列三名成員、歌曲、動畫聯乘、預定3月31／4月1日大阪揭曉及6月6日單曲計畫。只證明預告。\n- **AKB15-S2126**：[AKB48＠メモリスト：春の全国ツアー ファイナル](https://akb48.blog.fc2.com/blog-entry-480.html)；同日單一觀演記錄，2007-04-01 23:58 JST，報道4月1日大阪實況、三人演唱與散場ハイタッチ；不證明3月31日、完整cast或普遍入場。\n- H536新增2來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年，research-only。研究稿：'+link);
for(const file of ['RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md'])prepend(file,pending);
const cover=read('docs/research/akb-member-generation-coverage.md');write('docs/research/akb-member-generation-coverage.md','H536（2026-11-19）補入三位既有人年共享題材：中西里菜、秋元才加、宮澤佐江@2007，新增3個日期事實，不增身份／人年；完整分母仍unknown。\n\n'+cover);

write(reportPath,report+'\n');put(paths.sources,src);put(paths.claims,claims);put(paths.events,events);put(paths.memberEvents,memberEvents);put(paths.coverage,coverage);put(paths.staged,staged);put(paths.roster,roster);put(paths.matrix,matrix);put(paths.summary,summary);write(paths.validator,validator);
console.log(JSON.stringify({batch:'H536',backup,sourceIds:[sid1,sid2],claimId:cid,eventId:eid,memberTopics:3,newMemberYears:0,dateFacts:3,totals:{sources:src.length,claims:claims.length,events:events.length,memberEvents:memberEvents.length,memberYears:coverage.member_years.length,dateFacts:roster.date_evidence.length,matrix:matrix.counts}},null,2));
