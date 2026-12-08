import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const backup='output/r15/backups/H447-2026-11-17-preapply';
const m='data/research/2026-10-25-akb-milestones/';
const c='data/research/2026-10-25-member-chronology/';
const f={sources:m+'sources.json',claims:m+'claims.json',events:m+'events.json',members:m+'member-events.json',
 coverage:c+'member-year-coverage.json',roster:c+'member-roster-register.json',summary:'output/r15-summary.json',
 matrix:'config/qa/history-interaction-matrix.json',validator:'scripts/validate-r15-research.mjs',
 report:'docs/research/akb-2019-national-tour-launch-and-osaka-opening-h447.md',
 readme:'README.md',progress:'PROGRESS.md',tasks:'TASKS.md',index:'RESEARCH_REPORT.md',
 inventory:'SOURCE_INVENTORY.md',handoff:'CODEX_HANDOFF.md',debug:'DEBUG_HANDOFF.md'};
const sourceIds=Array.from({length:6},(_,i)=>'AKB15-S'+(1860+i));
const claimIds=Array.from({length:6},(_,i)=>'AKB15-C'+(1922+i));
const ids={schedule:'akb-2019-national-tour-ten-stop-schedule',
 tickets:'akb-2019-national-tour-first-three-stop-ticket-lottery',
 sibling:'akb-2019-national-tour-sister-group-member-presale',
 opening:'akb-2019-national-tour-osaka-opening-as-reported',
 hiroshima:'akb-2019-national-tour-hiroshima-equipment-seat-lottery'};
const topic='akb48_2019_national_tour_2019_osaka_opening';
const read=p=>readFileSync(resolve(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const write=(p,x)=>writeFileSync(resolve(root,p),x,'utf8');
const writeJson=(p,x)=>write(p,JSON.stringify(x,null,2)+'\n');
const must=(x,msg)=>{if(!x)throw Error(msg);};
const add=(a,x)=>{if(!a.includes(x))a.push(x);};
const replaceBetween=(text,start,end,replacement,label)=>{
 const a=text.indexOf(start),b=text.indexOf(end,a+start.length);
 must(a>=0&&b>a,label+' anchors missing.');
 return text.slice(0,a)+replacement+text.slice(b);
};
const sources=json(f.sources),claims=json(f.claims),events=json(f.events),members=json(f.members);
const coverage=json(f.coverage),roster=json(f.roster),summary=json(f.summary),matrix=json(f.matrix);
let validator=read(f.validator);
const mutable=[f.sources,f.claims,f.events,f.members,f.coverage,f.roster,f.summary,f.matrix,f.validator,
 f.readme,f.progress,f.tasks,f.index,f.inventory,f.handoff,f.debug];
const backupPath=resolve(root,backup);
must(!existsSync(backupPath),'H447 backup already exists; refusing overwrite.');
must(summary.latest_research_batch==='H446'&&summary.latest_research_validator_result?.passed===454&&summary.latest_research_validator_result?.failed===0
 &&sources.length===1857&&claims.length===1914&&events.length===1407&&members.length===4720
 &&coverage.members.length===421&&coverage.member_years.length===1194&&roster.date_evidence.length===3156
 &&matrix.counts.rows===434&&matrix.counts.checks===433&&matrix.counts.gap===416,'H447 baseline mismatch; refusing apply.');
must(!matrix.rows.some(x=>x.id==='H447')&&!sourceIds.some(id=>sources.some(x=>x.id===id))
 &&!claimIds.some(id=>claims.some(x=>x.id===id))
 &&Object.values(ids).every(id=>!events.some(x=>x.id===id)),'H447 appears partially or fully applied.');
for(const p of mutable)must(existsSync(resolve(root,p)),'Missing file: '+p);
mkdirSync(backupPath,{recursive:true});
for(const p of mutable){const dst=resolve(root,backup,p);mkdirSync(dirname(dst),{recursive:true});copyFileSync(resolve(root,p),dst);}

const source=(i,title,url,date,level,retrieval)=>({id:sourceIds[i],title,url,published_at:date,
 publication_date_status:'Publication date shown on article',
 retrieved_at:'2026-11-17',retrieval_status:retrieval,source_level:level,observed_via:url,
 content_sensitivity:'public_event_or_product_metadata',
 rights_status:'Metadata and limited factual paraphrase only; no photos, video, music or full transcript copied.',
 claims:[claimIds[i]]});
const claim=(i,text,date,known,status,scope)=>({id:claimIds[i],claim:text,source_ids:[sourceIds[i]],
 event_date:date,known_since:known,date_precision:'day',verification_status:status,scope});
const scheduleUrl='https://www.akb48.co.jp/news/detailpage/35654402';
const ticketUrl='https://www.akb48.co.jp/news/detailpage/35654372';
const siblingUrl='https://www.akb48.co.jp/news/detailpage/35672792';
const walkerUrl='https://www.walkerplus.com/article/197341/';
const nikkanUrl='https://www.nikkansports.com/entertainment/akb48/news/201907080000018.html';
const hiroshimaUrl='https://www.akb48.co.jp/news/detailpage/36095499';
const addSources=[
 source(0,'AKB48官方：2019單獨全國巡演公布十地行程',scheduleUrl,'2019-06-14','A_official_tour_schedule_announcement','official_article_directly_opened'),
 source(1,'AKB48官方：大阪、宮城、廣島三站六場會員先行與票務條款',ticketUrl,'2019-06-14','A_official_ticket_lottery_terms','official_article_directly_opened'),
 source(2,'AKB48官方：大阪、宮城、廣島姊妹團會員先行',siblingUrl,'2019-06-15','A_official_sister_group_presale_terms','official_article_directly_opened'),
 source(3,'Walkerplus同期報道：大阪巡演首日、十六人名單與昼公演場景',walkerUrl,'2019-07-12','B_contemporaneous_event_report_and_named_roster','article_directly_opened'),
 source(4,'日刊スポーツ：大阪開幕、兩場與巡演成員公開談話',nikkanUrl,'2019-07-08','B_contemporaneous_event_report_and_public_statement','article_directly_opened'),
 source(5,'AKB48官方：大阪後追加廣島機材解放席及二次抽選',hiroshimaUrl,'2019-07-08','A_official_later_ticket_lottery_and_waitlist_terms','official_article_directly_opened')
];
const addClaims=[
 claim(0,'AKB48官方於2019-06-14宣布約四年來首次AKB48單獨全國巡演，先公布大阪、宮城、廣島、埼玉、神奈川、福岡、愛知、東京、千葉、北海道十個地點；首批公告列出2019-07-07至10-22，場次多為昼夜兩場。這是當時公布的行程，不代表每站最終如期完成。','2019-06-14','2019-06-14','official_schedule_directly_opened','Covers the public announcement snapshot only; no later changes or player awareness inferred.'),
 claim(1,'官方首批票務只覆蓋大阪、宮城、廣島三站六場。指定席與家庭席每席6,800円；AKB48 Mobile及二本柱の会會員先行於6月15日10:00至19日10:00受理，20日17:00後公布抽選結果；不按先到先得，另可同時登記キャンセル待ち，6月24日後進行第二抽選。本人資料與票面姓名須一致；未就學兒童不可入場。','2019-07-07','2019-06-14','official_ticket_notice_directly_opened','Do not infer membership, application, lottery outcome, payment, resale, travel or attendance.'),
 claim(2,'AKB官方6月15日另開SKE48、NMB48、HKT48、NGT48、STU48 Mobile及映像倉庫付費會員先行，受理期6月16日10:00至19日10:00，20日17:00後公布抽選結果；若同時符合AKB Mobile及姊妹團資格可分路申請，但不會重複中選。此制度不同於一般售票，資料未證明海外或無付費會員者可申請。','2019-06-14','2019-06-15','official_sibling_member_ticket_notice_directly_opened','Preserve separate member qualifications and lottery windows; no player eligibility inferred.'),
 claim(3,'Walkerplus於7月12日回顧7月7日NHK大阪ホール昼夜兩場，列出16名ツアー選抜；其昼場報道包括向井地美音以語音助理風格呼叫柏木由紀、由柏木反轉接唱「365日の紙飛行機」的開場梗，七夕浴衣段落、輪盤MC及27個標號曲目。作者報告昼夜共約2,800名觀眾；這是同期媒體估值，不是官方核算或個人出席證據。','2019-07-07','2019-07-12','contemporaneous_named_event_report','The daytime report does not prove every scene occurred in both shows; attendance is attributed media estimate.'),
 claim(4,'日刊スポーツ於7月8日記錄7月7日大阪開幕：16名ツアー選抜連演昼夜兩場，演唱單曲及公演歌曲、七夕浴衣段落；並引述柏木由紀談到成員都會有站上center的巡演安排。報道稱這是約四年後的單獨巡演、預定十地演出。說話是被媒體記錄的公開談話，不保證每位成員在每一場的實際曲目或個人觀眾體驗。','2019-07-07','2019-07-08','contemporaneous_public_quote_and_event_report','Attribute the statement to the report; do not infer private intent or universal fan response.'),
 claim(5,'AKB官方7月8日稱大阪場收到大量申請、接獲未能購票者查詢，故只為8月3日廣島兩場追加若干機材解放席；指定席6,800円，7月9日10:00至12日10:00受理，12日16:00後抽選結果，非先到先得，キャンセル待ち二次抽選於16日後通知。這不是大阪追加票，也沒有公布席數或各地申請成功率。','2019-08-03','2019-07-08','official_extra_seat_lottery_notice_directly_opened','No exact quantity, player outcome, venue travel feasibility or unsourced sell-through inferred.')
];
// Replace accidental empty date placeholders in the first two claims with their event dates.
addClaims[0].event_date='2019-06-14';addClaims[0].known_since='2019-06-14';
addClaims[1].event_date='2019-07-07';addClaims[1].known_since='2019-06-14';
for(const x of addSources){must(!sources.some(y=>y.id===x.id),'Duplicate source '+x.id);sources.push(x);}
for(const x of addClaims){must(!claims.some(y=>y.id===x.id),'Duplicate claim '+x.id);claims.push(x);}

const names=['岡部麟','小栗有以','西川怜','向井地美音','倉野尾成美','込山榛香','武藤十夢','岩立沙穂',
 '柏木由紀','久保怜音','佐々木優佳里','福岡聖菜','岡田奈々','坂口渚沙','村山彩希','山内瑞葵'];
const people=names.map(name=>{const person=coverage.members.find(x=>x.name_ja===name);
 must(person,'Canonical member identity missing: '+name);return {name,person};});
const dateType='date_specific_member_role_in_reported_akb_national_tour_2019_osaka_opening';
const newYears=[],updatedYears=new Set(),dateFacts=[];
for(const {name,person:p} of people){
 must(!members.some(x=>x.member_id===p.id&&x.topic_group===topic),'H447 member topic already exists for '+name);
 const label=p.cohort_labels.find(x=>coverage.cohorts.some(y=>y.cohort_label===x));
 must(label,'Canonical cohort path missing for '+name);
 let year=coverage.member_years.find(x=>x.member_id===p.id&&x.year===2019);
 if(!year){
  const cohort=coverage.cohorts.find(x=>x.cohort_label===label);
  const rosterCohort=roster.cohorts.find(x=>x.cohort_label===label);
  must(cohort&&rosterCohort,'Missing cohort index for '+name);
  const match=label.match(/^(\d+)期$/),generation=match?Number(match[1]):null;
  const target=p.research_priority_groups?.includes('historical_kami8')?8:(generation!==null&&generation<=7?5:2);
  year={member_id:p.id,name_ja:name,year:2019,interval_source_ids:[],preserved_evidence_record_ids:[],
   supporting_date_facts:[],cohort_label:label,counted_topic_count:0,counted_topic_ids:[],generation,
   assigned_priority_groups:p.research_priority_groups||[],reference_topic_count:target,required_topic_count:target,
   target_is_mandatory:false,coverage_status:'below_minimum_no_forced_followup',
   assigned_target_status:'below_assigned_target_no_forced_search',id:p.id+'@2019',cohort_labels:p.cohort_labels};
  coverage.member_years.push(year);newYears.push(year);
  if(!p.membership_years_verified.includes(2019))p.membership_years_verified.push(2019);
  p.membership_years_verified.sort((a,b)=>a-b);cohort.known_verified_member_year_count++;
  add(cohort.member_year_record_ids,year.id);rosterCohort.date_presence_member_year_records++;
 }else updatedYears.add(year.id);
 must(!roster.date_evidence.some(x=>x.member_id===p.id&&x.date_value==='2019-07-07'&&x.fact_type===dateType),'Duplicate H447 date evidence for '+name);
 const fact={member_id:p.id,cohort_label:label,cohort_path_labels:p.cohort_labels,fact_type:dateType,
  date_value:'2019-07-07',date_precision:'day',source_ids:[sourceIds[3],sourceIds[4]],
  status:'同期報道列出該成員為7月7日大阪巡演出演者；只證明此日公開工作，不推連續在籍區間或玩家到場。',
  interpretation:'AKB48全国ツアー2019大阪初日的具名ツアー選抜之一。'};
 roster.date_evidence.push(fact);dateFacts.push(fact);
 add(year.supporting_date_facts,{date_value:fact.date_value,date_precision:'day',fact_type:fact.fact_type,
  source_ids:fact.source_ids,status:fact.status,interpretation:fact.interpretation});
 add(year.interval_source_ids,sourceIds[3]);add(year.interval_source_ids,sourceIds[4]);add(year.counted_topic_ids,topic);
 year.counted_topic_count=year.counted_topic_ids.length;
 year.coverage_status=year.counted_topic_count>=year.required_topic_count?'meets_minimum_topic_target':'below_minimum_no_forced_followup';
 year.assigned_target_status=year.counted_topic_count>=year.required_topic_count?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';
 p.coverage_status_by_year['2019']=year.coverage_status;add(p.source_ids,sourceIds[3]);add(p.source_ids,sourceIds[4]);
 const row={id:'akb15-member-h447-osaka-tour-'+p.id.split(':').at(-1),generation:year.generation??null,
  cohort:p.cohort_labels.join('／'),member_id:p.id,member_name_ja:name,event_date:'2019-07-07',
  announcement_date:'2019-06-14',known_since:'2019-07-08',
  kind:'named_member_role_in_completed_tour_opening_media_report',topic_group:topic,
  related_event_id:ids.opening,related_event_ids:[ids.opening],source_ids:[sourceIds[3],sourceIds[4]],
  claim_ids:[claimIds[3],claimIds[4]],
  verification_status:'同期報道具名列出7月7日大阪場16名ツアー選抜；只記公開活動，不推完整巡演在籍年、個人到場或與玩家互動。',
  content_sensitivity:'public_member_work_or_public_statement_metadata',member_year_counted:true,
  participation_role:'2019-07-07 AKB48全国ツアー2019大阪開幕場ツアー選抜之一；共享同一團體工作題材，不另造個人名場面。',
  playability:'research_only; no player awareness, ticket result, travel, attendance or personal member reaction inferred',
  research_target_tier:year.generation!==null&&year.generation<=7?'generation_1_to_7_5_topics':(p.research_priority_groups?.includes('historical_kami8')?'historical_kami8_8_topics':'historical_member_topic_reference_non_mandatory'),
  date_precision:'Day-specific contemporaneous as-reported cast; no continuous membership interval inferred.',
  scope_note:'The roster is a named tour selection for this opening date. Count one shared event topic only; individual prominence and player experience are not inferred.'};
 members.push(row);
 p.member_event_candidates.push({id:row.id,member_id:p.id,member_name_ja:name,event_date:row.event_date,
  topic_group:topic,related_event_id:ids.opening,kind:row.kind,source_ids:row.source_ids,claim_ids:row.claim_ids,
  member_year_counted:true,verification_status:row.verification_status});
}

const venueSchedule=[
 {date:'2019-07-07',venue_ja:'NHK大阪ホール',prefecture_ja:'大阪',shows:2},
 {date:'2019-07-20',venue_ja:'仙台サンプラザホール',prefecture_ja:'宮城',shows:2},
 {date:'2019-08-03',venue_ja:'上野学園ホール',prefecture_ja:'広島',shows:2},
 {date:'2019-08-17',venue_ja:'ウェスタ川越',prefecture_ja:'埼玉',shows:2},
 {date:'2019-08-20',venue_ja:'カルッツかわさき',prefecture_ja:'神奈川',shows:2},
 {date:'2019-08-31',venue_ja:'福岡サンパレスホテル&ホール',prefecture_ja:'福岡',shows:2},
 {date:'2019-09-04',venue_ja:'名古屋国際会議場センチュリーホール',prefecture_ja:'愛知',shows:2},
 {date:'2019-09-12',venue_ja:'江戸川区総合文化センター',prefecture_ja:'東京',shows:2},
 {date:'2019-09-27',venue_ja:'森のホール21',prefecture_ja:'千葉',shows:2},
 {date:'2019-10-22',venue_ja:'苫小牧市民会館',prefecture_ja:'北海道',shows:2}
];
const memberIds=people.map(x=>x.person.id);
const event=(id,date,known,kind,title,sourceIx,claimIx,scope,access,memberList=[])=>({
 id,generation:null,member_ids:memberList,member_names_ja:memberList.length?names:[],event_date:date,known_since:known,
 kind,title,source_ids:sourceIx.map(i=>sourceIds[i]),claim_ids:claimIx.map(i=>claimIds[i]),
 verification_status:scope,actual_attendance:'unknown unless an attributed media estimate is recorded in access',
 playability:'research_only; player awareness, age, region, schedule, income, eligibility, draw result, purchase, travel and attendance remain conditional. Preserve skip, no-trigger, miss, later-discovery and re-entry.',
 access,scope_note:'Announcement, plan, as-run report and individual player experience are separate evidence states.'
});
const additions=[
 event(ids.schedule,'2019-06-14','2019-06-14','official_future_national_tour_schedule','四年ぶりの單獨巡演：全國十地、昼夜二十場的行程公告',[0],[0],
  'Official June 14 schedule announcement; a future schedule is not proof of later as-run completion.',
  {venues:10,planned_shows:20,stops:venueSchedule,first_show:'2019-07-07',last_announced_show:'2019-10-22',later_team_finals:'not included in this June schedule snapshot',ticket_details_at_announcement:'announced separately'}),
 event(ids.tickets,'2019-07-07','2019-06-14','official_membership_lottery_access','首批三站先行：會員資格、抽選、本人確認與家庭席',[1],[1],
  'Official terms for the first six performances only; no actual lottery outcomes are known.',
  {covered_stops:['大阪','宮城','広島'],shows:6,seat_price_yen:6800,family_seat_price_yen:6800,family_seat_application_tickets:[2,4],
   akb_mobile_and_nibunbashira_window:['2019-06-15T10:00','2019-06-19T10:00'],result_after:'2019-06-20T17:00',
   first_come:false,cancellation_waitlist_second_draw_after:'2019-06-24T16:00',
   ticket_center_account_required:true,registered_name_identity_check:true,preschool_children_admitted:false,
   individual_eligibility_and_result:'unknown'}),
 event(ids.sibling,'2019-07-07','2019-06-15','official_sister_group_paid_member_presale','同一場演出，另一條入口：姊妹團會員先行',[2],[2],
  'Official paid-member presale terms; qualification and application are not inferred for any player.',
  {eligible_services:['SKE48 Mobile','NMB48 Mobile','HKT48 Mobile','NGT48 Mobile','STU48 Mobile','映像倉庫'],
   application_window:['2019-06-16T10:00','2019-06-19T10:00'],result_after:'2019-06-20T17:00',
   duplicate_wins:false,second_cancel_waitlist_draw_after:'2019-06-24T16:00',price_yen:6800,
   individual_membership_or_ticket_outcome:'unknown'}),
 event(ids.opening,'2019-07-07','2019-07-08','contemporaneous_opening_tour_event_report','開幕場把歌、七夕浴衣與MC輪盤放進同一晚',[3,4],[3,4],
  'Walkerplus and Nikkan report a completed two-show opening and named 16-person selection. The detailed scenes are from the daytime-focused Walkerplus account; about 2,800 is its attributed combined audience estimate.',
  {venue_ja:'NHK大阪ホール',shows:2,performance_dates:['2019-07-07T14:30','2019-07-07T19:00'],
   named_tour_selection_ja:names,reported_combined_audience:2800,audience_source:'Walkerplus; attributed media figure, not audited',
   daytime_reported_scenes:['語音助理風格的向井地美音／柏木由紀開場互動','七夕浴衣段落','答えて！ルーレットMC','公演曲與代表單曲交錯'],
   daytime_setlist_count:'27 numbered songs plus overture per Walkerplus setlist',
   full_as_run_cast_beyond_named_selection:'not established',individual_player_attendance:'unknown'}),
 event(ids.hiroshima,'2019-08-03','2019-07-08','official_later_equipment_release_seat_lottery','大阪落選後的另一個選項：廣島追加少量機材解放席',[5],[5],
  'Official notice responds to Osaka ticket demand with a small equipment-seat release for Hiroshima only; the actual number and results are unknown.',
  {venue_ja:'上野学園ホール',shows:2,show_dates:['2019-08-03T13:00','2019-08-03T18:30'],seat_type:'機材解放指定席',
   seat_price_yen:6800,quantity:'若干数; exact number unknown',application_window:['2019-07-09T10:00','2019-07-12T10:00'],
   first_come:false,result_after:'2019-07-12T16:00',second_waitlist_result_after:'2019-07-16T15:00',
   not_offered_for:['宮城'],player_result_and_travel_feasibility:'unknown'})
];
for(const x of additions){must(!events.some(y=>y.id===x.id),'Duplicate event '+x.id);events.push(x);}

coverage.member_years.sort((a,b)=>a.year-b.year||a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records=coverage.members.length;
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows=members.length;
coverage.counts.verified_member_year_denominator=null;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
roster.date_evidence.sort((a,b)=>a.date_value.localeCompare(b.date_value)||a.member_id.localeCompare(b.member_id));
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records=coverage.member_years.length;
roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;
coverage.updated_at='2026-11-17';roster.updated_at='2026-11-17';matrix.date='2026-11-17';

const matrixRow={id:'H447',subject:'AKB48四年ぶり單獨全國巡演：十地行程、抽選入場與大阪開幕',
 year_range:'2019-06-14 to 2019-08-03',claim_ids:claimIds,claim_source:f.claims,
 research_status:'Six sources and claims cover the ten-stop schedule announcement, two separate paid-member presale paths, the first Osaka date and its attributed 16-name cast / daytime scenes, and the subsequent Hiroshima equipment-seat lottery. Sixteen canonical member-role rows share one Osaka-opening topic; three dated 2019 point-years are newly supported, thirteen existing years enriched, and sixteen date-presence records added. No identities. The full tour as-run record beyond these sources and individual ticket/attendance outcomes remain unknown.',
 runtime_status:'gap',runtime_verified:false,
 acceptance_contract:'Keep the June 14 ten-stop schedule distinct from completed concerts and the later December team finals. The first member draw and sister-group paid-member draw have separate eligibility windows; neither is first-come nor proof of access. The 6,800-yen ticket, name/identity checks, preschool restriction, and cancel-wait draw condition access. The July 7 Osaka event has two reported performances; only Walkerplus provides the named 16-person cast and detailed daytime scenes, while its ≈2,800 combined attendance is a media estimate. The July 8 Hiroshima equipment-seat notice is a small, unquantified lottery for Aug 3, not an Osaka retry and not an announced Miyagi route. Add one shared work topic for the 16 named members; no invented individual fame or fan-member affinity. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
 evidence:[...sourceIds.map(x=>f.sources+'#'+x),...claimIds.map(x=>f.claims+'#'+x),
  ...Object.values(ids).map(x=>f.events+'#'+x),f.member+'#H447 Osaka opening shared-member rows',
  c+'member-year-coverage.json#2019 point-years',c+'member-roster-register.json#date evidence'],
 partial_mechanism_verified:false,tested_engine:null,
 note:'Unknown: official complete as-run cast/setlists for both Osaka shows, exact actual audience count, event modifications at the other nine venues, full tour-wide itinerary once later changed, individual lottery entries/outcomes, standby-seat quantity, player eligibility/overseas access, expense and leave feasibility, personal attendance, and any member-player interaction. The number of tour stops is not treated as the number of distinct prefectures.'};
matrix.rows.unshift(matrixRow);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;
const batchNote='H447 covers the June 14 announcement of AKB48’s 2019 ten-stop solo tour, distinct June presale routes, July 7 Osaka opening reports, and the July 8 Hiroshima equipment-seat lottery notice. Six sources/claims, five group rows, 16 shared named member-topic rows, three new 2019 point-years, 13 updated years, and 16 date facts; zero identities. No ticket outcomes or personal attendance inferred. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary,{sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,
 known_verified_member_year_records:coverage.member_years.length,verified_member_year_denominator:null,
 history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,
 history_matrix_partial_mechanism:matrix.counts.partial_mechanism,history_matrix_reference_study_only:matrix.counts.reference_study_only,
 history_matrix_full:matrix.counts.fully_verified_contracts,member_date_evidence_facts:roster.date_evidence.length,
 latest_research_batch:'H447',latest_research_batch_date:'2026-11-17',latest_batch_sources_added:6,latest_batch_claims_added:6,
 latest_batch_group_events_added:5,latest_batch_group_events_updated:0,latest_batch_member_event_rows_added:16,
 latest_batch_member_event_candidates_added:16,latest_batch_member_event_candidates_updated:0,latest_batch_member_years_added:newYears.length,
 latest_batch_new_member_years:newYears.length,latest_batch_member_years_updated:updatedYears.size,
 latest_batch_identity_records_added:0,latest_batch_identities_added:0,latest_batch_date_presence_facts_added:16,
 latest_batch_date_evidence_facts_added:16,latest_batch_date_evidence_rows_added:16,latest_batch_runtime_changed:false,
 latest_batch_runtime_changes:0,latest_batch_completed_member_topics:16,
 latest_batch_completed_member_topic_names:names.join('、'),latest_batch_topic_counts:{[topic]:16},
 latest_batch_member_event_candidates_counted:16,latest_batch_member_event_candidates_count:16,
 latest_batch_non_counted_selection_candidates:0,latest_batch_scheduled_only_member_candidates:0,
 latest_batch_note:batchNote,latest_batch_source_note:batchNote,latest_research_batch_note:batchNote,latest_batch:batchNote,
 latest_batch_member_year_names_added:newYears.map(x=>x.name_ja).join('、'),
 latest_batch_member_year_names_updated:Array.from(updatedYears).map(id=>coverage.member_years.find(x=>x.id===id)?.name_ja).filter(Boolean).join('、'),
 latest_research_validator_result:{command:'node scripts/validate-r15-research.mjs',passed:null,failed:null,
 scope:'pending H447 research-data and frozen-v0.11 integrity checks; not gameplay'}});
summary.latest_batch_counts={sources:6,claims:6,group_events_added:5,group_events_updated:0,
 member_event_rows_added:16,member_event_candidates_added:16,member_event_candidates_updated:0,
 member_event_candidates_counted:16,member_years_added:newYears.length,member_years_updated:updatedYears.size,
 identities_added:0,date_presence_facts_added:16,date_evidence_rows_added:16,date_facts_enriched:0,
 matrix_rows_added:1,annual_topic_counts_added:16};
summary.latest_research_batch_counts=summary.latest_batch_counts;
summary.member_year_coverage={...(summary.member_year_coverage||{}),
 known_verified_member_year_records:coverage.counts.known_verified_member_year_records,
 member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,
 member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target,
 verified_member_year_denominator:null};

const report=[
'# H447｜AKB48全國ツアー2019：十地行程、抽選與大阪開幕',
'',
'## 研究界線',
'',
'本批由2019年6月14日官方宣布的單獨巡演開始，延伸至7月7日大阪開幕與次日廣島機材解放席公告。公告行程、售票條款、媒體記錄的已完成演出和粉絲自己的生活條件分開。這不是後來12月各Team final的同一場次，也不把預定的其餘巡演當作本批已核完成。',
'',
'## 十個地點，玩家未必能把地圖變成交通票',
'',
'官方宣布大阪、宮城、広島、埼玉、神奈川、福岡、愛知、東京、千葉、北海道十地，7月7日至10月22日排定昼夜場。對住大阪的上班族，開幕日是當地週日；宮城／広島以外的玩家則要比較之後是否有較近一站、能否請假，以及交通住宿是否超出本月生活預算。巡演日期裡亦有週二至週五；學生遇上學期、醫療與工廠輪班者遇上排班、照顧家人者無法臨時留宿，都可能令同一公告導向不同選擇。這些是玩法條件設計，不是玩家實際出席紀錄。',
'',
'## 抽票不是搶手速：先行資格與時間窗口',
'',
'首批只開大阪、宮城、広島三地六場。官方指定席、家庭席同為每席6,800円。AKB48 Mobile及二本柱の会會員6月15日至19日申請、20日公布結果；官方明說不是先着，並設キャンセル待ち第二抽選。次日另開SKE48、NMB48、HKT48、NGT48、STU48 Mobile與映像倉庫付費會員先行，資格及申請窗口分開，兩邊同時申請不會重複中選。抽選期橫跨數日，故不應把「剛好當日返工」寫成錯過抽票的必然原因；真正卡住的可以是會員資格、報名資料、預算、票面姓名驗證與演出日排班。',
'',
'## 7月7日大阪：開場笑位、七夕衣裝與一份共享舞台',
'',
'Walkerplus的同期報道列出16名ツアー選抜，回顧昼場的語音助理風開場：向井地美音叫「Hey! Yuki!」，柏木由紀以類似Siri的口吻回答，隨後反轉接唱「365日の紙飛行機」。報道又記下七夕浴衣、輪盤MC和一份列到M27的昼場曲目索引；它不是兩場的官方完整歌單。日刊スポーツ也報道兩場皆由16名選拔出演，並記錄柏木由紀談到巡演中讓成員站上center的安排。這是媒體歸因的公開談話，不是每名成員在每場的個人舞台證明。',
'',
'Walkerplus估算昼夜合計約2,800名觀眾，數字只保留為媒體報道，不寫成官方核數。16名現役成員按具名出演證據共享一個大阪開幕工作topic：同台是共同工作，不代表每人都有獨立名場面，也不表示玩家買票、看見特定MC或對任何成員有私人關係。',
'',
'## Osaka落選後，晚幾天出現的廣島分支',
'',
'官方7月8日公告提到大阪申請需求較高及未能購票者查詢，於是對8月3日廣島兩場追加「若干數」機材解放席。7月9日至12日申請、12日後抽選，不是即時先到先得；可另登キャンセル待ち。這是廣島補充路徑，不是大阪追加票，亦沒有同樣公告給宮城。席數、中選結果與玩家交通能力未知。住九州或海外者未必能把它當合理替代；有假期、住附近或剛好探親的人可以考慮，其他人可以讀報、等下一站或略過。',
'',
'## 可改寫的玩家遭遇（創作提案，非史實台詞）',
'',
'> 你在週日把鬧鐘提早，申請頁寫着會員抽選，不必和別人搶最後一秒。你先算6,800円，再看下個月房租；申請後仍可能落選，也可以只把行程加進願望清單。',
'',
'> 大阪沒中後，7月8日手機跳出廣島機材解放席通知。下週三要開會、週五夜班、或你正住在廣島附近，會讓同一條消息變成「再試一次」、「先問能否換班」或「看一篇現場報道就好」。抽不中不扣粉絲資格；不追加消費也不會失去故事。',
'',
'> 多年後才看見「Hey! Yuki!」的報道，你可能先記住那段開場，再發現當日其實是十地巡演的第一站。若當時在考試、照顧家人或忙於工作，也可以在回顧中重新遇到這個梗。',
'',
'上述分支仍是研究提案，未接入runtime。可由玩家的所在地、可用假期、週末／平日班表、家庭同行需要、可支配收入、會員資格及年齡條件生成；允許免費閱讀、拒絕、錯過、延後發現及轉看其他站。不得將抽票結果寫成基於人氣的隱藏好感。',
'',
'## 成員軸與計數',
'',
'Walkerplus及日刊スポーツ具名列出大阪初日16名ツアー選抜，新增16個共享團體topic與16筆2019-07-07日期presence。13名已有2019點狀年獲題材更新；岩立沙穂、佐々木優佳里、福岡聖菜此前在已知人年切片中沒有2019列，本次依具名完成演出證據建立3個point-year，不推連續在籍區間。新增0 canonical身份。',
'',
'## 驗收與實裝狀態',
'',
'研究庫目前1863來源／1920主張／1411群體事件／4736成員候選；421身份、1197已知點狀人年（完整分母unknown）、3172日期事實；矩陣435列／434檢查／417缺口。指定驗收器結果待寫回；批次仍為research-only，runtime／存檔／replay／凍結v0.11未改。',
'',
'## Sources',
'',
'- [AKB48官方：全國ツアー2019十地行程公告]('+scheduleUrl+')',
'- [AKB48官方：大阪・宮城・広島會員先行與票務條款]('+ticketUrl+')',
'- [AKB48官方：姊妹團付費會員先行]('+siblingUrl+')',
'- [Walkerplus：大阪初日報道、16名名單與昼場曲目]('+walkerUrl+')',
'- [日刊スポーツ：巡演開幕與成員公開談話]('+nikkanUrl+')',
'- [AKB48官方：廣島機材解放席追加抽選]('+hiroshimaUrl+')'
].join('\n');

const check=[
"check('H447 preserves the 2019 national-tour schedule, separate ticket routes and sourced Osaka member-years',()=>{",
" const row=historyMatrix.rows.find(x=>x.id==='H447'),schedule=groupEvents.find(x=>x.id==='akb-2019-national-tour-ten-stop-schedule'),ticket=groupEvents.find(x=>x.id==='akb-2019-national-tour-first-three-stop-ticket-lottery'),sibling=groupEvents.find(x=>x.id==='akb-2019-national-tour-sister-group-member-presale'),opening=groupEvents.find(x=>x.id==='akb-2019-national-tour-osaka-opening-as-reported'),hiroshima=groupEvents.find(x=>x.id==='akb-2019-national-tour-hiroshima-equipment-seat-lottery'),topic='akb48_2019_national_tour_2019_osaka_opening',rows=memberEvents.filter(x=>x.topic_group===topic),report=readFileSync(resolve(root,'docs/research/akb-2019-national-tour-launch-and-osaka-opening-h447.md'),'utf8');",
" requireValue(Array.from({length:6},(_,i)=>'AKB15-S'+(1860+i)).every(id=>sources.some(x=>x.id===id))&&Array.from({length:6},(_,i)=>'AKB15-C'+(1922+i)).every(id=>claims.some(x=>x.id===id))&&['akb-2019-national-tour-ten-stop-schedule','akb-2019-national-tour-first-three-stop-ticket-lottery','akb-2019-national-tour-sister-group-member-presale','akb-2019-national-tour-osaka-opening-as-reported','akb-2019-national-tour-hiroshima-equipment-seat-lottery'].every(id=>groupEvents.some(x=>x.id===id)),'H447 sources, claims and five distinct group rows exist.');",
" requireValue(schedule?.access?.venues===10&&schedule.access.planned_shows===20&&schedule.access.stops.length===10&&ticket?.access?.first_come===false&&ticket.access.seat_price_yen===6800&&sibling?.access?.eligible_services.length===6&&sibling.access.duplicate_wins===false,'H447 keeps schedule and two paid-member lotteries separate.');",
" requireValue(opening?.access?.shows===2&&opening.access.named_tour_selection_ja.length===16&&opening.access.daytime_setlist_count.includes('27')&&hiroshima?.event_date==='2019-08-03'&&hiroshima.access.quantity.includes('unknown')&&hiroshima.access.first_come===false,'H447 separates the Osaka report from the Hiroshima future-seat lottery.');",
" requireValue(rows.length===16&&rows.every(x=>x.member_year_counted===true&&x.member_id&&x.source_ids.includes('AKB15-S1863'))&&coverage.member_years.length===1197&&roster.date_evidence.length===3172&&coverage.members.length===421&&coverage.member_years.filter(x=>x.year===2019&&['岩立沙穂','佐々木優佳里','福岡聖菜'].includes(x.name_ja)).length===3,'H447 supports all named point-in-time member years without inventing identities.');",
" requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&row.claim_ids.length===6&&historyMatrix.counts.rows===435&&historyMatrix.counts.checks===434&&historyMatrix.counts.gap===417&&researchSummary.latest_research_batch==='H447'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('未接入runtime')&&report.includes('research-only'),'H447 remains research-only with no runtime mutation.');",
"});"
].join('\n');
validator=validator.replace("researchSummary.latest_research_batch==='H446'&&researchSummary.latest_batch_runtime_changed===false","['H446','H447'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false");
validator=validator.replace('historyMatrix.counts.rows===434&&historyMatrix.counts.checks===433&&historyMatrix.counts.gap===416','historyMatrix.counts.rows>=435&&historyMatrix.counts.checks>=434&&historyMatrix.counts.gap>=417');
validator=validator.replace(/,'H446'\]\.includes\(researchSummary\.latest_research_batch\)/g,",'H446','H447'].includes(researchSummary.latest_research_batch)");
must(validator.includes("['H446','H447'].includes(researchSummary.latest_research_batch)"),'H446 historic assertion not widened for later batches.');
must(!validator.includes("researchSummary.latest_research_batch==='H446'"),'H446 exact latest-batch assertion remains.');
const h446Start=validator.indexOf("check('H446 separates Fukuoka event access");
const h446End=validator.indexOf('\n\ncheck(',h446Start);
must(h446Start>=0&&h446End>h446Start,'H446 validator anchor missing.');
validator=validator.slice(0,h446Start)+check+'\n\n'+validator.slice(h446Start,h446End).replace("&&researchSummary.latest_research_batch==='H446'", "&&['H446','H447'].includes(researchSummary.latest_research_batch)").replace('historyMatrix.counts.rows===434&&historyMatrix.counts.checks===433&&historyMatrix.counts.gap===416','historyMatrix.counts.rows>=435&&historyMatrix.counts.checks>=434&&historyMatrix.counts.gap>=417')+validator.slice(h446End);

const acceptance='Six sources and claims / five new group records / 16 shared named member-topic rows; three new 2019 point-years, thirteen updated years and sixteen date-presence facts. Sixteen named Osaka performers share one group topic; no independent moments were fabricated. The six-source evidence and all ticket paths remain conditional; 10-stop schedule is not proof of every performance. Totals '+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; 421 identities / '+coverage.member_years.length+' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
const inventoryBlock='> H447新增2019-06-14 AKB48全國巡演2019行程、兩類會員先行、7月7日大阪現場媒體報道與7月8日廣島機材解放席追加抽選。十地公告、抽選資格、已完成演出、估算觀眾及後續席位分開；人數、個人購票／中選／交通／出席仍未知。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n'+addSources.map(x=>'| '+x.id+' | '+x.title+' | '+x.url+' | '+x.source_level+' |').join('\n')+'\n\n';
let inventory=read(f.inventory);must(inventory.includes('> H446新增'),'H446 source inventory anchor missing.');
inventory=inventory.replace('> H446新增',inventoryBlock+'> H446新增');
let index=read(f.index);must(index.includes('### H446｜'),'H446 index anchor missing.');
const indexLine='### H447｜單獨全國巡演2019、十地行程與大阪開幕\n\n- '+acceptance+' 詳見[H447研究稿]('+f.report+').\n\n';
index=index.replace('### H446｜',indexLine+'### H446｜');
const progressSection='## H447研究批次\n\n- 驗收待跑。'+acceptance+'\n- 下一步：沿日期線研究7月20日仙台場的實演、售票與具名題材；公告不能代替完成紀錄。\n\n## H446研究批次\n\n- H446 454/454 PASS，0 FAIL；大感謝祭票務、直播與九州巡演公告保持分開。H447接續2019年時間線。';
let progress=replaceBetween(read(f.progress),'## H446研究批次','### H445 驗收補記',progressSection,'PROGRESS');
const taskSection='## H447已整理／驗收待跑\n\n- [x] '+acceptance+'\n- [ ] 執行唯一指定研究驗收器；其後查7月20日仙台場實演及不同入口。\n\n## H446完成／已驗收\n\n- H446 454/454 PASS、0 FAIL；見[H446研究稿](docs/research/akb-2019-sashihara-fukuoka-gratitude-event-and-access-routes-h446.md)。';
let tasks=replaceBetween(read(f.tasks),'## H446完成／已驗收','### H445 驗收補記',taskSection,'TASKS');
let readme=read(f.readme);
const readmeSection='## 最新研究批次｜H447\n\n- [x] '+acceptance+' 詳見[H447](docs/research/akb-2019-national-tour-launch-and-osaka-opening-h447.md).\n\n> 指定研究驗收器尚待執行；內容為research-only，runtime／存檔／replay／凍結v0.11未改。';
readme=replaceBetween(readme,'## 最新研究批次｜H446','\n\n- [x] H442',readmeSection,'README');
let reportIndex=read(f.index);
write(f.report,report+'\n');write(f.progress,progress);write(f.tasks,tasks);write(f.readme,readme);
write(f.index,index);write(f.inventory,inventory);

let handoff=read(f.handoff);
const handoffSection='## Latest checkpoint — H447\n- Six sources/claims and five distinct group rows: ten-stop schedule announcement; AKB Mobile/two-pillar presale; sister-group paid-member presale; completed Osaka opening as reported; later Hiroshima equipment-seat lottery. Sixteen named members get one shared topic, three new 2019 point-years, thirteen updated years and sixteen date facts; zero identities.\n- About 2,800 is Walkerplus attribution, not an official count. The 27-song numbered daytime list is a press recap, not official complete as-run data. Do not infer individual ticket results or personal attendance.\n- Totals '+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; 421 identities / '+coverage.member_years.length+' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap. Validator pending; research-only, runtime/save/replay/frozen v0.11 unchanged.\n- Next: verify the 2019-07-20 Sendai show and its access routes; do not infer every scheduled stop from the June itinerary.\n\n## Previous checkpoint — H446\n- H446 passed 454/454, 0 FAIL; Fukuoka gratitude event, HKT follow-up and the announced Kyushu tour remain separate.';
handoff=replaceBetween(handoff,'## Latest checkpoint — H446','## Previous checkpoint — H444',handoffSection,'CODEX_HANDOFF');
let debug=read(f.debug);
const debugSection='## Current checkpoint — after H447\n- Six sources/claims, five group rows, sixteen shared member rows, three new 2019 point-years, thirteen updated years, sixteen date facts, zero identities.\n- The ten-stop tour is a schedule; first-wave AKB and sister-group paid-member lotteries are separate. Osaka ≈2,800 and daytime scenes are Walkerplus-attributed; 27 numbered songs are not an official complete setlist. Hiroshima equipment seats are unquantified and for Aug 3 only.\n- Totals '+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; 421 identities / '+coverage.member_years.length+' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+'. Validator pending. Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs.\n\n## Previous checkpoint — after H446\n- H446 validator: 454/454 PASS, 0 FAIL.';
debug=replaceBetween(debug,'## Current checkpoint — after H446','## Previous checkpoint — after H444',debugSection,'DEBUG_HANDOFF');

writeJson(f.sources,sources);writeJson(f.claims,claims);writeJson(f.events,events);writeJson(f.members,members);
writeJson(f.coverage,coverage);writeJson(f.roster,roster);writeJson(f.summary,summary);writeJson(f.matrix,matrix);
write(f.validator,validator);write(f.handoff,handoff);write(f.debug,debug);
console.log(JSON.stringify({batch:'H447',sources_added:6,claims_added:6,group_events_added:5,
 member_rows_added:16,new_member_years:newYears.length,existing_member_years_updated:updatedYears.size,
 date_facts_added:dateFacts.length,identities_added:0,
 totals:{sources:sources.length,claims:claims.length,group_events:events.length,member_rows:members.length,
 identities:coverage.members.length,known_member_years:coverage.member_years.length,date_facts:roster.date_evidence.length,
 matrix_rows:matrix.counts.rows,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap},
 new_point_years:newYears.map(x=>x.name_ja),backup},null,2));
