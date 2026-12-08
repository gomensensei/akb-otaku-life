import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H535-2026-11-19-preapply-retry1');
const p = {
  sources:'data/research/2026-10-25-akb-milestones/sources.json',
  claims:'data/research/2026-10-25-akb-milestones/claims.json',
  events:'data/research/2026-10-25-akb-milestones/events.json',
  me:'data/research/2026-10-25-akb-milestones/member-events.json',
  staged:'data/research/2026-10-25-member-chronology/staged-members.json',
  coverage:'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster:'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix:'config/qa/history-interaction-matrix.json',
  summary:'output/r15-summary.json',
  validator:'scripts/validate-r15-research.mjs',
  report:'docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md',
};
const read = (x) => readFileSync(resolve(root,x),'utf8');
const jread = (x) => JSON.parse(read(x));
const write = (x,v) => writeFileSync(resolve(root,x),v,'utf8');
const jwrite = (x,v) => write(x,JSON.stringify(v,null,2)+'\n');
const check = (v,m) => { if(!v) throw new Error(m); };
const uniq = (x) => [...new Set(x)];
const sid='AKB15-S2124', cid='AKB15-C2238', eid='akb-2007-spring-tour-fukuoka-homecoming-and-stand-ins';
const topic='2007_spring_tour_fukuoka_limited_homecoming_and_team_b_stand_ins';
const sources=jread(p.sources), claims=jread(p.claims), events=jread(p.events), memberEvents=jread(p.me);
const staged=jread(p.staged), coverage=jread(p.coverage), roster=jread(p.roster), matrix=jread(p.matrix), summary=jread(p.summary);
let validator=read(p.validator);
if(summary.latest_research_batch==='H535'&&summary.h535_sources_added===1){console.log('H535 already applied; no files changed.');process.exit(0);}
check(summary.latest_research_batch==='H534'&&summary.h534_validated===true&&summary.h534_validation_passed===541,'H535 requires validated H534.');
check(sources.length===2119&&claims.length===2229&&events.length===1585&&memberEvents.length===5485&&coverage.members.length===421&&coverage.member_years.length===1304&&coverage.counts.verified_member_year_denominator===null&&roster.date_evidence.length===3649&&matrix.counts.rows===519&&matrix.counts.checks===518&&matrix.counts.gap===501,'H535 baseline changed; reconcile first.');
check(!sources.some(x=>x.id===sid||x.url==='https://akb48.blog.fc2.com/blog-entry-469.html')&&!claims.some(x=>x.id===cid)&&!events.some(x=>x.id===eid)&&!memberEvents.some(x=>x.topic_group===topic)&&!matrix.rows.some(x=>x.id==='H535')&&!existsSync(resolve(root,p.report)),'H535 records already exist.');
check(events.some(x=>x.id==='akb-first-nationwide-tour-2007')&&sources.some(x=>x.id==='AKB15-S01')&&sources.some(x=>x.id==='AKB15-S639'),'Required existing tour records missing.');
check(!existsSync(backup),'H535 backup already exists; inspect it, do not overwrite.');
const backupPaths=[...Object.values(p).filter(x=>x!==p.report),'PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','docs/research/akb-member-generation-coverage.md'];
mkdirSync(backup,{recursive:true});
for(const f of uniq(backupPaths)){const dest=resolve(backup,f.replaceAll('/','__'));mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,f),dest);}

const people=[
 {name:'梅田彩佳',id:'akb-person:bb56fd47f677',cohort:'2期',gen:2,sourceIds:[sid,'AKB15-S01'],role:'A same-day attendee report says she joined this Fukuoka stop for the first time on this tour and that a leg injury limited her participation; the official Chronicle independently confirms she participated.'},
 {name:'柏木由紀',id:'akb-person:d05fc2cc24fd',cohort:'3期',gen:3,sourceIds:[sid],role:'One same-day attendee report names this Team B member as a substitute; no official complete cast or separate individual role is established.'},
 {name:'井上奈瑠',id:'akb-person:9c9a05fc7050',cohort:'3期',gen:3,sourceIds:[sid],role:'One same-day attendee report names this Team B member as a substitute; no official complete cast or separate individual role is established.'},
].map(x=>{
 x.member=coverage.members.find(y=>y.id===x.id&&y.name_ja===x.name);
 x.stagedMember=staged.find(y=>y.id===x.id&&y.name_ja===x.name);
 x.cohortRow=coverage.cohorts.find(y=>y.cohort_label===x.cohort);
 x.rosterCohort=roster.cohorts.find(y=>y.cohort_label===x.cohort);
 x.cohortPath=x.member?.cohort_memberships?.find(y=>y.cohort_label===x.cohort);
 x.year=coverage.member_years.find(y=>y.member_id===x.id&&y.year===2007);
 check(x.member&&x.stagedMember&&x.cohortRow&&x.rosterCohort&&x.cohortPath&&x.year,'Cannot resolve '+x.name);
 check(!x.member.member_event_candidates.some(y=>y.topic_group===topic)&&!x.member.membership_intervals_verified.some(y=>y.activity_presence_at==='2007-03-18'),'Duplicate H535 fact for '+x.name);
 x.mid='akb15-member-h535-fukuoka-'+x.id.split(':')[1];
 return x;
});
check(people[0].year.counted_topic_count===3&&people[1].year.counted_topic_count===2&&people[2].year.counted_topic_count===2,'Member-year topic baselines changed.');

sources.push({
 id:sid,title:'AKB48＠メモリスト：春の全国ツアー福岡公演（3/18、福岡国際会議場メインホール）',
 url:'https://akb48.blog.fc2.com/blog-entry-469.html',published_at:'2007-03-18T23:53:00+09:00',
 publication_date_status:'The post shows a same-day timestamp; this is one attendee account, not evidence of general audience exposure.',
 retrieved_at:'2026-11-19',source_level:'B_contemporaneous_single_attendee_report_directly_opened',
 observed_via:'Directly opened 2026-11-19. A post timestamped 2007-03-18 23:53 gives one attendee account of the Fukuoka International Congress Center Main Hall concert. It names 梅田彩佳 as joining her hometown-area stop for the first time on this tour, says a leg injury limited her participation, and reports she joined after the first three numbers. It says 大島優子 and 秋元才加 missed the show for film filming and names Team B members 柏木由紀 and 井上奈瑠 as substitutes. It describes a 34-person performance and an author-observed 17:07 overture. These details are one attendee report, not an official full cast. The author estimates 600–700 attendees; no independent tally was found and the estimate is not treated as verified.',
 retrieval_status:'Directly opened same-day attendee account; venue/date, named Umeda, reported absences/substitutes, injury-limited participation, 34-person show and author-observed start are visible. No official full cast, independently counted attendance, ticket terms, official substitute confirmation or player exposure is established.',
 content_sensitivity:'Public performance and a single attributed non-specific leg-injury report; do not infer diagnosis, cause, severity or private feelings.',
 rights_status:'Metadata and concise factual paraphrase only; no full report, comments, copyrighted image or video copied.',claims:[cid]
});
const chronicle=sources.find(x=>x.id==='AKB15-S01');
chronicle.claims=uniq([...(chronicle.claims||[]),cid]);
chronicle.observed_via+=' H535 directly reopened the current official Chronicle on 2026-11-19: the 2007-03-18 entry lists the Fukuoka concert and says Umeda of Team K participated; it gives no injury detail or complete cast.';
const schedule=sources.find(x=>x.id==='AKB15-S639');
schedule.claims=uniq([...(schedule.claims||[]),cid]);
schedule.observed_via+=' H535 directly reopened this official advance post on 2026-11-19: it lists the March 18 Fukuoka International Congress Center Main Hall and a planned 17:00 start, not an as-run time or individual attendance.';

claims.push({
 id:cid,
 claim:'The AKB48 Official Blog advance schedule lists the Fukuoka International Congress Center Main Hall for 2007-03-18, doors 16:30 and a planned 17:00 start. The current official Chronicle retrospectively lists the Fukuoka concert and says Team K member 梅田彩佳 participated. A same-day attendee post timestamped 2007-03-18 23:53 reports that Umeda had a leg injury and took part in only part of the show, joining after the first three numbers; it says 大島優子 and 秋元才加 missed the show for film filming and names Team B members 柏木由紀 and 井上奈瑠 as substitutes. These added lineup, substitute and injury details are one attendee’s contemporaneous account, not an official complete cast. The author’s estimate of 600–700 attendees is not independently verified and is not used as a confirmed count. Ticket price, general-sale conditions, eligibility, draw odds, personal entry and player exposure remain unknown.',
 source_ids:[sid,'AKB15-S01','AKB15-S639'],event_date:'2007-03-18',known_since:'2007-03-18T23:53:00+09:00',valid_from:null,valid_to:null,
 date_precision:'The official chronology dates the Fukuoka concert and confirms Umeda participation. The same-day report is timestamped 23:53 JST and describes the lineup; the official schedule lists only a planned start.',
 verification_status:'Official retrospective confirms the dated Fukuoka concert and Umeda participation; the advance notice gives the planned venue/date/time. A directly opened same-day attendee report supplies added lineup and injury-limited details that remain single-source observations.',
 claim_type:'AKB48_2007_FUKUOKA_TOUR_STOP_LINEUP_AND_LIMITED_RETURN',module:'PUBLIC_PERFORMANCE_AND_MEMBER_YEAR_TOPICS',
 sensitivity:'normal',content_sensitivity:'Public performance; injury recorded only as one attendee describes it, with no diagnosis, cause or private member feeling inferred.',
 rights_status:'Factual metadata and concise paraphrase only; no full report, image, video or lyrics copied.',
 content_review_status:'Create a shared public-work topic only for 梅田彩佳、柏木由紀、井上奈瑠, named in participation roles. Keep two reported absences as group-lineup context, not achievements or a complete cast. Official Chronicle corroborates only Umeda participation; substitutions and injury detail remain one attendee’s account. Do not infer access, draw odds, attendance totals, universal reception, medical detail, member reactions, player exposure or private member-player response. Player branches remain fictional and research-only.'
});
events.push({
 id:eid,generation:null,member_ids:people.map(x=>x.id),member_names_ja:people.map(x=>x.name),
 event_date:'2007-03-18',known_since:'2007-03-18T23:53:00+09:00',
 kind:'regional_tour_stop_with_injury_limited_participation_and_reported_team_b_substitutes',
 title:'春のちょっとだけ全国ツアー 福岡公演：梅田彩佳の限定参加とTeam B代役',
 venue:'福岡国際会議場メインホール',source_ids:[sid,'AKB15-S01','AKB15-S639'],claim_ids:[cid],
 related_event_ids:['akb-first-nationwide-tour-2007'],
 verification_status:'Current official Chronicle confirms the March 18 concert and Umeda participation; official advance notice gives venue/date and planned 17:00 start. Same-day attendee reports injury-limited participation and substitutes. Only Umeda is independently corroborated.',
 actual_attendance:'Official Chronicle confirms a concert and Umeda participation. One observer reports a 34-person performance and 17:07 start; these details are attributed. Its audience estimate is not used as verified.',
 event_access:'Official notice gives planned venue/date/start and an FC application limit; Fukuoka price, general sale, eligibility, draw odds, outcome and any fictional player entry are not established.',
 scope_note:'A Fukuoka subevent of the existing first national tour, not a second tour. Three named participants get one shared topic. The attendee report is not an official full cast; reported absences do not create member topics here.',
 playability:'research_only; fictional stories could follow a local newcomer, Umeda, an absent performer, a Team B substitute or someone who reads the same-day report later. Attendance requires a separately verified access path. A player may miss, defer, decline or never learn about it. Injury is not a player choice or reward; no crowd estimate, odds, private affection or universal fan response is implemented.'
});
const memberTopics=people.map(x=>({
 id:x.mid,generation:x.gen,cohort:x.cohort,member_id:x.id,member_name_ja:x.name,event_date:'2007-03-18',
 announcement_date:null,known_since:'2007-03-18T23:53:00+09:00',
 kind:'named_member_participation_in_2007_fukuoka_tour_stop',participation_role:x.role,
 topic_group:topic,related_event_id:eid,related_event_ids:[eid,'akb-first-nationwide-tour-2007'],
 source_ids:x.sourceIds,claim_ids:[cid],
 verification_status:x.name==='梅田彩佳'
  ? 'Same-day attendee report supplies injury-limited timing; official Chronicle independently confirms participation. One shared public-work topic, not a solo anecdote.'
  : 'One same-day attendee report identifies this member as a Team B substitute; no independent official substitute roster. One attributed shared group-work topic only.',
 content_sensitivity:'Public performance and paraphrased single-attendee account; no medical speculation or private relationship.',
 member_year_counted:true,research_target_tier:'generation_1_to_7_5_topics',
 playability:'research_only; a fictional character may follow a hometown member, notice a substitute, read the report later, attend only through a separately sourced access route, or skip. No attendance or private member-player interaction is asserted.',
 date_precision:'Same-day attendee post timestamped 2007-03-18 23:53 names this participant at the performance. Only Umeda is also listed by the official Chronicle.',
 scope_note:'One shared Fukuoka topic in an existing source-backed 2007 member-year; no continuous interval, full cast, solo role or audience response inferred.'
}));
memberEvents.push(...memberTopics);
for(const x of people){
 const status=x.name==='梅田彩佳'
  ? 'Current official Chronicle confirms participation in the 2007-03-18 Fukuoka concert; same-day attendee report gives injury-limited timing. One date-specific activity point only.'
  : 'One same-day attendee report names this person as a Team B substitute in the 2007-03-18 concert; no official substitute roster or continuous interval inferred.';
 const presence={valid_from:null,valid_to:null,activity_presence_at:'2007-03-18',interval_type:'date-specific named participation in one Fukuoka tour performance; not formal accession or continuous membership',source_ids:x.sourceIds,verification_status:status,scope:'One activity point only; no formal membership boundary, complete cast or player exposure inferred.'};
 x.member.source_ids=uniq([...(x.member.source_ids||[]),...x.sourceIds]);
 x.member.roster_source_status+='; H535 adds a source-limited 2007-03-18 Fukuoka activity point; no continuous interval inferred';
 x.member.membership_intervals_verified.push(presence);
 x.member.membership_years_verified=uniq([...(x.member.membership_years_verified||[]),2007]).sort((a,b)=>a-b);
 x.member.event_count_by_verified_year['2007']=(x.member.event_count_by_verified_year['2007']||0)+1;
 x.member.member_event_candidates.push({id:x.mid,event_date:'2007-03-18',event_year:2007,kind:'named_member_participation_in_2007_fukuoka_tour_stop',topic_group:topic,source_ids:x.sourceIds,verification_status:memberTopics.find(y=>y.id===x.mid).verification_status,counted_toward_member_year_target:true});
 x.stagedMember.source_ids=uniq([...(x.stagedMember.source_ids||[]),...x.sourceIds]);
 x.stagedMember.verification_status+='; H535 adds one dated 2007-03-18 Fukuoka activity point; no continuous interval inferred';
 x.stagedMember.membership_intervals_verified??=[];
 x.stagedMember.membership_intervals_verified.push(presence);
 x.stagedMember.membership_years_verified=uniq([...(x.stagedMember.membership_years_verified||[]),2007]).sort((a,b)=>a-b);
 x.cohortPath.source_ids=uniq([...(x.cohortPath.source_ids||[]),...x.sourceIds]);
 x.cohortPath.verification_status??=[];
 const cs='H535: one source-linked 2007-03-18 Fukuoka activity point; no continuous interval inferred.';
 if(Array.isArray(x.cohortPath.verification_status))x.cohortPath.verification_status.push(cs);else x.cohortPath.verification_status+='; '+cs;
 x.cohortPath.membership_years_verified=uniq([...(x.cohortPath.membership_years_verified||[]),2007]).sort((a,b)=>a-b);
 x.cohortPath.membership_intervals_verified??=[];
 x.cohortPath.membership_intervals_verified.push(presence);
 x.cohortRow.member_event_candidate_record_count++;
 x.cohortRow.member_event_candidate_ids.push(x.mid);
 x.rosterCohort.roster_source_ids=uniq([...(x.rosterCohort.roster_source_ids||[]),...x.sourceIds]);
 x.rosterCohort.date_specific_presence_fact_count++;
 roster.date_evidence.push({member_id:x.id,cohort_label:x.cohort,cohort_path_labels:[x.cohort],fact_type:'date_specific_public_activity_presence',date_value:'2007-03-18',date_precision:'day',source_ids:x.sourceIds,event_kind:'named_member_participation_in_2007_fukuoka_tour_stop',topic_group:topic,status,interpretation:'One source-limited 2007 topic; no formal accession, continuous membership, complete cast or player encounter inferred.'});
 x.year.interval_source_ids=uniq([...(x.year.interval_source_ids||[]),...x.sourceIds]);
 x.year.counted_topic_count++;
 x.year.counted_topic_ids.push(topic);
}
coverage.member_years.sort((a,b)=>a.year-b.year||a.member_id.localeCompare(b.member_id));
for(const c of coverage.cohorts)c.known_verified_member_year_count=coverage.member_years.filter(x=>x.cohort_label===c.cohort_label||x.cohort_labels?.includes(c.cohort_label)).length;
coverage.counts.source_member_event_candidate_rows=memberEvents.length;
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.length-coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
coverage.counts.verified_member_year_denominator=null;coverage.updated_at='2026-11-19';
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records=coverage.member_years.length;
roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;roster.updated_at='2026-11-19';
for(const c of roster.cohorts)c.date_presence_member_year_records=coverage.member_years.filter(x=>x.cohort_label===c.cohort_label||x.cohort_labels?.includes(c.cohort_label)).length;

matrix.rows.push({
 id:'H535',subject:'2007春季巡演福岡站：地元成員有限度參演與Team B代役',year_range:'2007-03-18',claim_ids:[cid],claim_source:p.claims,
 research_status:'1篇同日單一觀演記錄＋官方Chronicle與預定行程公告／1主張／1既有巡演福岡站子事件／3名1–7期成員共用題材／0新身份或人年／3日期presence；腳傷與代役僅單一觀演者來源。',
 runtime_status:'gap',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,
 acceptance_contract:'官方Chronicle確認2007-03-18福岡公演及梅田彩佳參演；官方公告列場地與預定17:00開演。當日觀演者報告梅田因腳傷有限度參演、前三曲後加入，並稱柏木由紀、井上奈瑠代役；此細節只歸因單一觀演者，不作官方完整cast。三人各新增一共享題材，2007來源限定人年已存在，0新人年／身份。34人及17:07只屬作者記錄；600–700估算非核實數字。票務、完整cast、玩家入場與曝光unknown；research-only且runtime／存檔／replay／v0.11不變。',
 evidence:[p.sources+'#'+sid,p.sources+'#AKB15-S01',p.sources+'#AKB15-S639',p.claims+'#'+cid,p.events+'#'+eid,p.me+'#3-shared-active-member-topics',p.coverage+'#akb-person:bb56fd47f677@2007',p.roster+'#2007-03-18-date-presence',p.report],
 note:'官方資料只確認活動及梅田參演；票務、完整名單、觀眾數仍unknown.'
});
matrix.date='2026-11-19';matrix.counts.rows=matrix.rows.length;matrix.counts.checks=matrix.rows.filter(x=>x.id!=='H19').length;
matrix.counts.gap=matrix.rows.filter(x=>x.runtime_status==='gap').length;
matrix.counts.partial_mechanism=matrix.rows.filter(x=>x.runtime_status==='partial_mechanism').length;
matrix.counts.reference_study_only=matrix.rows.filter(x=>['reference_study_only','not_applicable_reference_study'].includes(x.runtime_status)).length;
matrix.counts.fully_verified_contracts=matrix.rows.filter(x=>x.runtime_status==='full'&&x.runtime_verified===true).length;

const report=[
'# H535｜2007春季全國巡演福岡站：限定參演、代役與地方入場感受','',
'**研究日期：2026-11-19｜狀態：research-only，沒有接入遊戲runtime、存檔或replay。**','',
'## 來源分層與可核實範圍','',
'AKB48 Official Blog的巡演前瞻把2007-03-18福岡国際会議場メインホール列為一站，開場16:30、開演17:00，並明示時間是預定。現行AKB48官方Chronicle回顧當日福岡公演及Team K梅田彩佳參演。官方資料不提供完整出演名單或腳傷細節。','',
'AKB48＠メモリスト一篇標示2007-03-18 23:53的同日觀演記錄稱梅田彩佳來自福岡、首次參加本次巡演，因腳傷只有限度參演；作者記錄她在前三首後加入。文章另稱大島優子、秋元才加因電影拍攝缺席，由Team B柏木由紀與井上奈瑠代役，並記為34人公演。這是一位觀演者的同時代現場記錄，不是官方完整出演表；只有梅田參演另獲官方回顧支持。作者估算600–700名觀眾，沒有獨立核數，本研究不記作確定人數。','',
'## 成員年度索引','',
'本批只替梅田彩佳（2期）、柏木由紀（3期）、井上奈瑠（3期）加入一個共用福岡站工作題材。梅田參演有官方回顧及同日記錄；柏木、井上代役只有同日作者具名，保持單一來源層級。缺席的兩人只作群體陣容脈絡，不新增個人成就列。三人已有2007人年，本批新增0身份、0人年；一場演出也不證明連續在籍。','',
'## 可發展成的玩家遭遇（原創草稿，未實作）','',
'- 地方新飯若已由其他有來源的渠道知道巡演，可考慮赴演或因學業、工作、交通錯過；本批未證明票價或個人入場路徑。',
'- 梅田彩佳推可在事後得知她受傷而只參演部分節目，珍惜她有上場、擔心資料可靠性，或不把受傷當成觀賞賣點。',
'- Team B新飯可留意代役、只看當晚表演，或看過一次便回到原本的推し；不寫成成員認出玩家或產生私人好感。',
'- 原本追大島優子或秋元才加的觀眾可失望、接受名單變動，或只關注演出；這些是虛構玩家反應，不代表粉絲共識。',
'- 未到場或當年未入坑者可在事後讀觀演記錄、日後由官方年表補看，或完全不知道這場。報告存在不代表玩家讀過，參演也不自動增加粉絲度。','',
'## 登錄、驗收與缺口','',
'新增1來源／1主張／1個福岡站子事件／3名共享成員候選／3筆日期presence；0新身份、人年。矩陣為runtime gap；傷勢時段與代役只有單一同日現場來源。正式票價、一般售票、抽選、完整cast、實際觀眾數、玩家接觸及個人入場unknown。草稿research-only；runtime、存檔、replay與凍結v0.11不變。','',
'## 來源','',
'- [AKB48 Official Blog：巡演預告與預定日期](https://ameblo.jp/akihabara48/entry-10022464074.html)（2006年末預告；時間屬預定）',
'- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（現行回顧：2007-03-18福岡公演及梅田彩佳參演）',
'- [AKB48＠メモリスト：春の全国ツアー福岡公演](https://akb48.blog.fc2.com/blog-entry-469.html)（同日23:53觀演記錄；傷勢、代役及估算按單一作者來源歸因）'
].join('\n');
write(p.report,report+'\n');

const swap=(text,old,next)=>({text:text.replaceAll(old,next),n:text.split(old).length-1});
let replacements=0;
for(const [a,b] of [
 ["latestResearchBatch === 'H534'","(latestResearchBatch === 'H534' || latestResearchBatch === 'H535')"],
 ["latestResearchBatch==='H534'","(latestResearchBatch==='H534'||latestResearchBatch==='H535')"]
]){const r=swap(validator,a,b);validator=r.text;replacements+=r.n;}
check(replacements>=10,'Could not extend prior validator batch windows safely.');
const oldTotals='sources.length===2119&&claims.length===2229&&groupEvents.length===1585&&memberEvents.length===5485&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length===3649&&historyMatrix.counts.rows===519&&historyMatrix.counts.checks===518&&historyMatrix.counts.gap===501';
check(validator.includes(oldTotals),'Cannot find H534 exact cumulative totals.');
validator=validator.replace(oldTotals,'sources.length>=2119&&claims.length>=2229&&groupEvents.length>=1585&&memberEvents.length>=5485&&coverageRaw.members.length===421&&coverageRaw.member_years.length>=1304&&coverageRaw.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.length>=3649&&historyMatrix.counts.rows>=519&&historyMatrix.counts.checks>=518&&historyMatrix.counts.gap>=501');
check(!validator.includes("check('H535 verifies the Fukuoka tour stop"),'H535 validator already exists.');
const h535=[
"check('H535 verifies the Fukuoka tour stop and single-observer details',()=>{",
"const s=sources.find(x=>x.id==='AKB15-S2124'),official=sources.find(x=>x.id==='AKB15-S01'),schedule=sources.find(x=>x.id==='AKB15-S639'),c=claims.find(x=>x.id==='AKB15-C2238');",
"const e=groupEvents.find(x=>x.id==='akb-2007-spring-tour-fukuoka-homecoming-and-stand-ins'),r=historyMatrix.rows.find(x=>x.id==='H535');",
"const rows=memberEvents.filter(x=>x.topic_group==='2007_spring_tour_fukuoka_limited_homecoming_and_team_b_stand_ins');",
"const report=readFileSync(resolve(root,'docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md'),'utf8');",
"requireValue(s?.published_at==='2007-03-18T23:53:00+09:00'&&s?.source_level==='B_contemporaneous_single_attendee_report_directly_opened'&&s?.retrieval_status.includes('No official full cast'),'H535 must preserve same-day source limits.');",
"requireValue(official?.claims.includes('AKB15-C2238')&&official?.observed_via.includes('2007-03-18 entry')&&schedule?.claims.includes('AKB15-C2238')&&schedule?.observed_via.includes('planned 17:00 start'),'H535 must separate retrospective from planned schedule.');",
"requireValue(c?.event_date==='2007-03-18'&&c?.known_since==='2007-03-18T23:53:00+09:00'&&c?.source_ids.join('|')==='AKB15-S2124|AKB15-S01|AKB15-S639'&&c?.claim.includes('600–700')&&c?.content_review_status.includes('one attendee'),'H535 claim must preserve time, estimate uncertainty and attribution.');",
"requireValue(e?.event_date==='2007-03-18'&&e?.member_names_ja.join('|')==='梅田彩佳|柏木由紀|井上奈瑠'&&e?.related_event_ids.includes('akb-first-nationwide-tour-2007')&&e?.playability.startsWith('research_only;')&&e?.scope_note.includes('not an official full cast'),'H535 must remain a linked subevent with an incomplete cast.');",
"requireValue(rows.length===3&&rows.every(x=>x.member_year_counted===true&&x.event_date==='2007-03-18'&&x.related_event_ids.includes('akb-first-nationwide-tour-2007')&&x.source_ids.includes('AKB15-S2124'))&&rows.map(x=>x.member_name_ja).sort().join('|')==='井上奈瑠|柏木由紀|梅田彩佳'&&rows.find(x=>x.member_name_ja==='梅田彩佳').source_ids.includes('AKB15-S01'),'H535 must add three shared topics and limit official corroboration to Umeda.');",
"for(const [id,n,name] of [['akb-person:bb56fd47f677',4,'梅田彩佳'],['akb-person:d05fc2cc24fd',3,'柏木由紀'],['akb-person:9c9a05fc7050',3,'井上奈瑠']]){const m=coverageRaw.members.find(x=>x.id===id),y=coverageRaw.member_years.find(x=>x.member_id===id&&x.year===2007);requireValue(m?.membership_intervals_verified.some(x=>x.activity_presence_at==='2007-03-18')&&y?.counted_topic_count===n&&y?.counted_topic_ids.includes('2007_spring_tour_fukuoka_limited_homecoming_and_team_b_stand_ins'),'H535 member-year missing for '+name);}",
"const facts=memberRosterRegister.date_evidence.filter(x=>x.topic_group==='2007_spring_tour_fukuoka_limited_homecoming_and_team_b_stand_ins');",
"requireValue(facts.length===3&&facts.every(x=>x.date_value==='2007-03-18')&&coverageRaw.member_years.length===1304&&coverageRaw.counts.verified_member_year_denominator===null,'H535 adds 3 date facts and no new year or denominator.');",
"requireValue(r?.claim_ids.join('|')==='AKB15-C2238'&&r?.runtime_status==='gap'&&r?.runtime_verified===false&&r?.partial_mechanism_verified===false&&r?.tested_engine===null&&report.includes('research-only'),'H535 matrix/report must remain unimplemented.');",
"requireValue(sources.length===2120&&claims.length===2230&&groupEvents.length===1586&&memberEvents.length===5488&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1304&&memberRosterRegister.date_evidence.length===3652&&historyMatrix.counts.rows===520&&historyMatrix.counts.checks===519&&historyMatrix.counts.gap===502&&latestResearchBatch==='H535'&&researchSummary.h535_sources_added===1&&researchSummary.h535_claims_added===1&&researchSummary.h535_group_events_added===1&&researchSummary.h535_member_event_candidates_added===3&&researchSummary.h535_new_member_years_added===0&&researchSummary.h535_date_evidence_facts_added===3&&researchSummary.h535_identity_records_added===0&&researchSummary.h535_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&historyMatrix.counts.runtime_verified_contracts===0,'H535 totals and v0.11/runtime/save/replay boundary must match.');",
"});"
].join('\n')+'\n';
validator=validator.replace('const result = {',h535+'const result = {');
validator=validator.replace('summary.h534_validation_scope = result.scope;','summary.h534_validation_scope = result.scope;\nsummary.h535_validated = result.failed === 0;\nsummary.h535_validation_passed = result.passed;\nsummary.h535_validation_failed = result.failed;\nsummary.h535_validation_scope = result.scope;');

const totals=sources.length+'來源／'+claims.length+'主張／'+events.length+'群體事件／'+memberEvents.length+'成員候選；'+coverage.members.length+'身份／'+coverage.member_years.length+'已知人年（完整分母unknown）／'+roster.date_evidence.length+'日期事實；矩陣'+matrix.counts.rows+'列／'+matrix.counts.checks+' checks／'+matrix.counts.gap+' gap／'+matrix.counts.partial_mechanism+' partial／'+matrix.counts.reference_study_only+' reference-only／0 full／0 runtime-verified。';
Object.assign(summary,{
 date:'2026-11-19',latest_research_batch:'H535',latest_research_batch_date:'2026-11-19',
 latest_batch_source_count:sources.length,latest_batch_claim_count:claims.length,latest_batch_group_event_count:events.length,
 latest_batch_member_event_candidate_count:memberEvents.length,latest_batch_member_year_count:coverage.member_years.length,
 latest_batch_runtime_changed:false,latest_batch_new_member_names:[],latest_batch_member_topic_names:people.map(x=>x.name),
 latest_batch_existing_member_topic_year_pairs:people.map(x=>x.name+'@2007'),latest_batch_member_topic_groups_added:1,
 sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:memberEvents.length,
 known_verified_member_year_records:coverage.member_years.length,verified_member_year_denominator:null,member_date_evidence_facts:roster.date_evidence.length,
 h535_sources_added:1,h535_claims_added:1,h535_group_events_added:1,h535_group_events_updated:0,
 h535_member_event_candidates_added:3,h535_new_member_years_added:0,h535_date_evidence_facts_added:3,h535_identity_records_added:0,
 h535_matrix_rows_added:1,h535_runtime_changed:false,h535_validated:false,h535_validation_passed:null,h535_validation_failed:null,
 h535_validation_scope:'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough',
 member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,
 member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target,
 member_years_with_at_least_two_topics_legacy_baseline:coverage.counts.member_years_with_at_least_two_topics_legacy_baseline
});
Object.assign(summary.member_year_coverage,{
 known_verified_member_year_records:coverage.counts.known_verified_member_year_records,verified_member_year_denominator:null,
 member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,
 member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target,
 member_years_with_at_least_two_topics_legacy_baseline:coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
 topic_target_distribution:Object.fromEntries([2,5,8].map(n=>['target_'+n,coverage.member_years.filter(x=>x.required_topic_count===n).length])),
 pre_2023_member_years:coverage.member_years.filter(x=>x.year<2023).length,
 pre_2023_member_years_with_at_least_two_topics:coverage.member_years.filter(x=>x.year<2023&&x.counted_topic_count>=2).length
});
summary.implementation.member_years_verified=coverage.counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target=coverage.counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target=coverage.counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_with_at_least_two_topics_legacy_baseline=coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.source_count=sources.length;summary.implementation.claim_count=claims.length;summary.implementation.early_group_event_research_rows=events.length;
Object.assign(summary,{
 history_matrix_rows:matrix.counts.rows,
 history_matrix_checks:matrix.counts.checks,
 history_matrix_gaps:matrix.counts.gap,
 history_matrix_gap:matrix.counts.gap,
 history_matrix_partial:matrix.counts.partial_mechanism,
 history_matrix_partial_mechanism:matrix.counts.partial_mechanism,
 history_matrix_reference_only:matrix.counts.reference_study_only,
 history_matrix_reference_study_only:matrix.counts.reference_study_only,
 history_matrix_full:matrix.counts.fully_verified_contracts,
 current_history_matrix:{...matrix.counts}
});

const link='[H535](docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md)';
const checkpointText='## Latest research checkpoint — H535 (validator pending)\n\nH535 adds a source-limited Fukuoka stop detail to the already indexed 2007 first nationwide tour. The official Chronicle confirms the March 18 concert and 梅田彩佳’s participation; the official advance notice gives a planned 17:00 start. A same-day attendee report describes her injury-limited participation, two absences and Team B substitutes 柏木由紀／井上奈瑠. Those details are attributed to one observer; its 600–700 attendance estimate is not treated as verified. Three existing 2007 member-years gain one shared topic and dated presence; zero new identities or member-years. Totals: '+totals+'\n\nReport: '+link+'. Pre-apply backup: output/r15/backups/H535-2026-11-19-preapply-retry1/. Run only node scripts/validate-r15-research.mjs; validation is pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue source-led history without forcing individual highlights.';
const prepend=(file,text)=>{const old=read(file),b=text.trim();if(!old.startsWith(b+'\n\n'))write(file,b+'\n\n'+old);};
prepend('PROGRESS.md','# H535｜2007春季巡演福岡站限定參演與Team B代役（研究資料；待驗收）\n\n- '+totals+'\n- 新增1來源／1主張／1福岡站子事件／3名1–7期成員共享題材／3日期presence；0新身份、人年。官方年表只獨立確認梅田彩佳參演；傷勢時段及柏木由紀、井上奈瑠代役由一篇同日觀演記錄支持。\n- 研究稿：'+link+'；備份：output/r15/backups/H535-2026-11-19-preapply-retry1/。Research-only，runtime／存檔／replay／凍結v0.11不變。驗收待執行。\n\n### 未完成／下一步\n\n- 指定研究驗收器待執行；票務、完整出演名單、觀眾數及玩家接觸仍unknown。');
prepend('TASKS.md','## H535｜2007春季巡演福岡站的限定參演與Team B代役\n\n- [x] 對照官方預定行程、現行官方Chronicle及2007-03-18同日觀演記錄，分開預告、回顧與單一作者細節。\n- [x] 為梅田彩佳、柏木由紀、井上奈瑠新增共享2007題材及日期presence；三人的來源限定人年已存在，0新身份／人年。\n- [x] 新增福岡站子事件及research-only驗收列；不把作者的600–700觀眾估算當成已核數字。\n- [ ] 執行 node scripts/validate-r15-research.mjs 並記錄結果。');
prepend('SOURCE_INVENTORY.md','## H535新增來源｜2007福岡站與限定參演／代役報告\n\n- **AKB15-S2124**：[AKB48＠メモリスト：春の全国ツアー福岡公演](https://akb48.blog.fc2.com/blog-entry-469.html)；B級同日單一觀演記錄，2007-03-18 23:53 JST。梅田彩佳有限度參演、柏木由紀及井上奈瑠代役等細節只由一位作者報告；600–700觀眾估算未獨立核實。\n- 沿用**AKB15-S01**官方Chronicle確認福岡公演及梅田參演；沿用**AKB15-S639**官方預告確認場地及預定17:00開演。\n- H535新增1來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年，research-only。研究稿：'+link);
for(const f of ['RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md'])prepend(f,checkpointText);
const cd=read('docs/research/akb-member-generation-coverage.md').split('\n');
const i=cd.findIndex(x=>x.startsWith('表格快照：')&&x.includes('H534'));
check(i>=0,'Previous member-coverage note missing.');
cd[i]='表格快照：2026-11-18；史實資料截止：2026-10-23。H535（2026-11-19）後，canonical JSON有1304筆來源限定人年（完整分母unknown）及3652筆日期事實；梅田彩佳、柏木由紀、井上奈瑠各新增一項共享2007福岡巡演題材。以下逐人長表尚未重建；逐人題材數以 data/research/2026-10-25-member-chronology/member-year-coverage.json 為準，驗收矩陣以 config/qa/history-interaction-matrix.json 為準。';
write('docs/research/akb-member-generation-coverage.md',cd.join('\n'));

jwrite(p.sources,sources);jwrite(p.claims,claims);jwrite(p.events,events);jwrite(p.me,memberEvents);
jwrite(p.staged,staged);jwrite(p.coverage,coverage);jwrite(p.roster,roster);jwrite(p.matrix,matrix);jwrite(p.summary,summary);write(p.validator,validator);
console.log(JSON.stringify({batch:'H535',backup,source:sid,claim:cid,event:eid,memberTopics:3,newMemberYears:0,dateFacts:3,totals:{sources:sources.length,claims:claims.length,events:events.length,memberEvents:memberEvents.length,memberYears:coverage.member_years.length,dateFacts:roster.date_evidence.length,matrix:matrix.counts}},null,2));
