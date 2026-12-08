import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
const root = resolve(import.meta.dirname, '..'), backup = 'output/r15/backups/H442-2026-11-17-preapply';
const m = 'data/research/2026-10-25-akb-milestones/', c = 'data/research/2026-10-25-member-chronology/';
const reportPath = 'docs/research/akb-2019-tdc-research-student-concert-as-run-and-later-access-h442.md';
const f = { sources:m+'sources.json', claims:m+'claims.json', events:m+'events.json', member:m+'member-events.json',
 coverage:c+'member-year-coverage.json', roster:c+'member-roster-register.json', summary:'output/r15-summary.json',
 matrix:'config/qa/history-interaction-matrix.json', validator:'scripts/validate-r15-research.mjs', readme:'README.md',
 progress:'PROGRESS.md', tasks:'TASKS.md', index:'RESEARCH_REPORT.md', inventory:'SOURCE_INVENTORY.md', handoff:'CODEX_HANDOFF.md', debug:'DEBUG_HANDOFF.md' };
const sids=Array.from({length:6},(_,i)=>'AKB15-S'+(1817+i)), cids=Array.from({length:6},(_,i)=>'AKB15-C'+(1880+i));
const topic='akb_2019_research_student_tdc_stretch_potential_concert_shared_topic';
const eids={notice:'akb-2019-tdc-concert-and-request-hour-schedule-announced-2018-12-08', run:'akb-2019-research-student-tdc-concert-as-run-2019-01-13', goods:'akb-2019-tdc-research-student-concert-goods-schedule-2019-01-13', video:'akb-2019-tdc-research-student-concert-dvd-bluray-release-2019-08-21'};
const schedule=['山根涼羽','長友彩海','矢作萌夏','大盛真歩','多田京加','佐藤美波','道枝咲','佐藤詩識','古川夏凪','本田そら','岡田梨奈','勝又彩央里','小林蘭','末永祐月','永野恵','播磨七海','大竹ひとみ','齋藤陽菜','本間麻衣','石綿星南','蔵本美結','吉橋柚花'];
const stage=[['佐藤美波','stage_report_photo_caption'],['山根涼羽','stage_report_photo_caption'],['吉橋柚花','stage_report_photo_caption'],['道枝咲','reported_center_for_song_segment'],['矢作萌夏','reported_acapella_segment'],['大盛真歩','reported_acapella_segment'],['多田京加','reported_cream_roulette_segment']];
const vtr=[['岡田奈々','prerecorded_vtr_instructor'],['柏木由紀','prerecorded_vtr_instructor'],['向井地美音','prerecorded_vtr_instructor']], named=[...stage,...vtr];
const read=p=>readFileSync(resolve(root,p),'utf8'), json=p=>JSON.parse(read(p)), wr=(p,x)=>writeFileSync(resolve(root,p),x,'utf8'), wj=(p,x)=>wr(p,JSON.stringify(x,null,2)+'\n');
const must=(x,msg)=>{if(!x)throw Error(msg)}, add=(a,x)=>{if(!a.includes(x))a.push(x)}, adds=(a,xs)=>xs.forEach(x=>add(a,x));
const replace=(s,a,b,msg)=>{must(s.includes(a),msg);return s.replace(a,b)};
const source=(id,title,url,date,status,retrieval,level,claims)=>({id,title,url,published_at:date,publication_date_status:status,retrieved_at:'2026-11-17',retrieval_status:retrieval,source_level:level,observed_via:url,content_sensitivity:'public_event_or_product_metadata',rights_status:'Metadata and limited factual paraphrase only; no images, video, music or full transcript copied.',claims});
const claim=(id,text,sources,date,known,status,scope)=>({id,claim:text,source_ids:sources,event_date:date,known_since:known,date_precision:'day',verification_status:status,scope});
const event=(id,date,known,kind,title,sources,claims,verification,actual,access,scope,ids=[],names=[])=>({id,generation:null,member_ids:ids,member_names_ja:names,event_date:date,known_since:known,kind,title,source_ids:sources,claim_ids:claims,verification_status:verification,actual_attendance:actual,playability:'research_only; separate notice exposure, ticket eligibility, application, lottery result, identity checks, travel, work/school leave, merchandise time and money, later reporting, and home-video access. Allow apply, lose, skip, miss, read later or rediscover; never infer lottery odds or member-player contact.',access,scope_note:scope});
const sources=json(f.sources), claims=json(f.claims), events=json(f.events), members=json(f.member), coverage=json(f.coverage), roster=json(f.roster), summary=json(f.summary), matrix=json(f.matrix);
let validator=read(f.validator);
const mutable=[...Object.values(f)], backupPath=resolve(root,backup), backupExists=existsSync(backupPath);
must(!backupExists||mutable.every(p=>existsSync(resolve(root,backup,p))&&read(p)===readFileSync(resolve(root,backup,p),'utf8')),'H442 backup exists but live files differ from pre-apply snapshot.');
must(summary.latest_research_batch==='H441'&&summary.latest_research_validator_result?.passed===449&&summary.latest_research_validator_result?.failed===0&&summary.sources===1814&&summary.claims===1872&&summary.group_event_research_rows===1378&&summary.member_event_candidates===4649&&summary.known_verified_member_year_records===1163&&summary.verified_member_year_denominator===null&&roster.date_evidence.length===3091&&matrix.counts.rows===429&&matrix.counts.checks===428&&matrix.counts.gap===411,'H442 preflight differs from validated H441.');
must(!existsSync(resolve(root,reportPath))&&!matrix.rows.some(x=>x.id==='H442')&&!sids.some(id=>sources.some(x=>x.id===id))&&!cids.some(id=>claims.some(x=>x.id===id))&&![eids.run,eids.goods,eids.video].some(id=>events.some(x=>x.id===id))&&!members.some(x=>x.topic_group===topic),'H442 data already exists; refusing overwrite.');
for(const p of Object.values(f))must(existsSync(resolve(root,p)),'Missing expected file: '+p);
if(!backupExists){mkdirSync(backupPath,{recursive:true});for(const p of mutable){const d=resolve(root,backup,p);mkdirSync(dirname(d),{recursive:true});copyFileSync(resolve(root,p),d);}}

const addSources=[
source(sids[0],'AKB48官方：2019年TDC研究生公演預定時間、22人排定名單與票務規則','https://www.akb48.co.jp/news/detailpage/32510963','2018-12-25','Official notice publication date; January show is scheduled, not yet performed.','official_schedule_and_ticket_notice_directly_opened','A_official_schedule_and_ticket_notice',[cids[0]]),
source(sids[1],'日刊スポーツ：1月13日研究生TDC公演同期完演報道','https://www.nikkansports.com/entertainment/akb48/news/201901130000302.html','2019-01-13','Same-day article timestamp 13:38.','contemporaneous_report_directly_opened_partial_named_roles_not_full_as_run_list','B_contemporaneous_media_report',[cids[1]]),
source(sids[2],'AKB48官方：TDC Team B／Team 4／研究生公演場販時間與商品','https://www.akb48.co.jp/news/detailpage/32837841','2019-01-12','Official notice published day before planned sales.','official_merchandise_schedule_directly_opened','A_official_goods_notice',[cids[2],cids[3]]),
source(sids[3],'AKB48官方：東京ドームシティホール演唱會DVD商品頁','https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393','2019-08-21','Product release date on the official page; not original page publication date.','official_product_page_directly_opened','A_official_product_detail',[cids[4],cids[5]]),
source(sids[4],'AKB48官方：東京ドームシティホール演唱會Blu-ray商品頁','https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393&po=2','2019-08-21','Product release date on the official page; not original page publication date.','official_product_page_directly_opened','A_official_product_detail',[cids[4],cids[5]]),
source(sids[5],'AKB48官方NEWS索引：8月21日TDC演唱會DVD／Blu-ray發售公告','https://www.akb48.co.jp/news/?date=2019-08-21','2019-08-21','Dated official news-index row directly opened.','official_archive_index_title_only','A_official_news_archive_index',[cids[4]])];
const addClaims=[
claim(cids[0],'AKB48官方於2018-12-25公告研究生TDC公演預定2019-01-13 10:00開場、11:00開演，列22名排定出演者並另註黒須遥香不參加；指定席／家庭席各5,800円，AKB48 Mobile與二本柱の会會員先行，申請過多時抽選。該頁未提供本場申請期間或中選率。',[sids[0]],'2018-12-25','2018-12-25','A_official_scheduled_cast_and_ticket_terms; application window and odds unavailable','A schedule is not player notice, eligibility, application, lottery success or attendance.'),
claim(cids[1],'日刊スポーツ於2019-01-13 13:38報道公演已舉行，稱「舉行公告時」23名研究生中22人出演；報道具名七位舞台情境及岡田奈々、柏木由紀、向井地美音三位預錄VTR指導角色。該23人快照與12月25日官方22名排定名單的時間及口徑不同，報道未列完整as-run名單，不猜測差額。',[sids[1]],'2019-01-13','2019-01-13','B_same_day_as_run_report_partial_roles_and_distinct_23_to_22_snapshot','The seven names are not a complete cast; VTR contributions are not physical attendance.'),
claim(cids[2],'AKB48官方於2019-01-12公布翌日場販時段：7:30–8:30生寫真-only、8:30–9:30第二時段、10:00至研究生公演終演後約30分鐘；開場時段購物須持該場門票。這是預定窗口，不證實實際排隊、售賣或售罄。',[sids[2]],'2019-01-13','2019-01-12','A_official_planned_goods_windows_and_ticket_gate','Model work/commute and ticket conditions; do not guarantee goods access or stock.'),
claim(cids[3],'同一公告列研究生T-shirt 3,100円、毛巾2,100円、111種うちわ每支650円；隨機生寫真5枚セット每套1,050円，每次結帳最多5套且商品數量有限。成員照片種類、缺貨或交換結果不保證。',[sids[2]],'2019-01-13','2019-01-12','A_official_prices_and_random_pack_limit','Prices are as stated in notice; buying or collecting is optional and has no member-affection outcome.'),
claim(cids[4],'官方DVD／Blu-ray商品頁與8月21日NEWS索引確認TDC商品於2019-08-21發售並收錄研究生公演；DVD 15,000円加稅、Blu-ray 17,000円加稅。這是延後回看入口，不代表玩家購買或觀看。',[sids[3],sids[4],sids[5]],'2019-08-21','2019-08-21','A_official_product_pages_and_release_index','Product availability at publication does not prove later stock, purchase or viewing.'),
claim(cids[5],'官方DVD頁標示不適用デジタルアーカイブ；Blu-ray頁列為適用商品，稱服務由發售日0時起依序開放。個人地區資格、帳戶條件、現行存取期和實際觀看均未知。',[sids[3],sids[4]],'2019-08-21','2019-08-21','A_official_product_specific_archive_eligibility; individual access unknown','Keep product eligibility and an individual viewing outcome as separate states.')];
sources.push(...addSources);claims.push(...addClaims);
const notice=events.find(x=>x.id===eids.notice);
must(notice?.access?.announced_only===true&&notice.access.announced_program?.length===7,'H442 must enrich H441 schedule, not replace it.');
adds(notice.source_ids,[sids[0]]);adds(notice.claim_ids,[cids[0]]);
notice.access.research_concert_detailed_notice_2018_12_25={official_schedule_notice_date:'2018-12-25',planned_date:'2019-01-13',doors:'10:00',start:'11:00',scheduled_cast_count:22,scheduled_cast_names_ja:schedule,separately_noted_nonparticipant_ja:'黒須遥香',scheduled_not_as_run:true,schedule_sources_do_not_name_complete_as_run_cast:true,price_yen_tax_included:{designated_seat:5800,family_seat:5800},presale_member_routes:['ＡＫＢ４８ Mobile','二本柱の会'],oversubscribed_applications_decided_by_lottery:true,cancellation_waitlist_secondary_lottery:true,concert_application_period_in_this_notice:null,lottery_odds:null,overseas_or_resident_eligibility:'unknown'};
notice.verification_status+=' H442 adds the directly read Dec 25 detailed notice; official 22 scheduled names remain distinct from Nikkansports 23-at-announcement/22-performed wording.';
for(const name of [...schedule,'黒須遥香',...named.map(x=>x[0])])must(coverage.members.some(x=>x.name_ja===name),'Source-named person unresolved: '+name);
const roleIds=new Map(named.map(([n])=>[n,coverage.members.find(x=>x.name_ja===n).id])), allIds=named.map(([n])=>roleIds.get(n));
must(new Set(allIds).size===10,'H442 member roles must resolve to 10 unique identities.');
const run=event(eids.run,'2019-01-13','2019-01-13','research_student_tdc_concert_as_run_report','研究生単独コンサート「ゆくぞ！伸びしろ☆パラダイス」：同期報道が確認する舞台與VTR角色',[sids[1],sids[0]],[cids[1],cids[0]],
'The same-day newspaper reports the completed event and 22 appearances among 23 research students at announcement time. The official Dec 25 page is a separate scheduled-cast snapshot. The report names seven stage contexts and three prerecorded VTR roles, but not the full cast.',
'The event is reported as performed; do not treat the article header figure as a sell-out, capacity or unique attendance count.',
{official_schedule_count:22,official_schedule_names_ja:schedule,reported_nonparticipant_ja:'黒須遥香',newspaper_snapshot_at_announcement:{trainee_count:23,appeared_count:22,scope:'Nikkansports wording; not silently reconciled with the Dec 25 list'},full_as_run_cast_known:false,named_stage_roles_ja:Object.fromEntries(stage),named_prerecorded_vtr_roles_ja:Object.fromEntries(vtr),vtr_members_proven_physically_present:false,reported_program:['school-classroom framing','prerecorded senior advice','AKB song intro quiz','group jump-rope task','cream roulette','reported closing segment'],member_quotes_reproduced:false,reporter_characterizations_attributed:true},
'Shared sourced group topic only; VTR members are not modeled as physically present, and the partial names are not a complete cast.',allIds,named.map(x=>x[0]));
const goodsEvent=event(eids.goods,'2019-01-13','2019-01-12','official_concert_merchandise_schedule','TDC場販時間表：早場生寫真、門票窗口與隨機商品',[sids[2]],[cids[2],cids[3]],
'The official notice lists planned Jan 13 sales windows and prices; during concert-opening windows, a ticket for that performance is required. No as-run queue or stock result is verified.',
'Only the planned sale was announced; purchases, stock and random pack contents remain unknown.',
{announced_on:'2019-01-12',scheduled_windows:[{start:'07:30',end:'08:30',scope:'生写真のみ'},{start:'08:30',end:'09:30',scope:'second window'},{start:'10:00',end:'research-student show end plus about 30 minutes',scope:'planned concert window'}],ticket_required_during_concert_opening_window:true,research_student_tshirt_yen:3100,face_towel_yen:2100,push_uchiwa_kinds:111,push_uchiwa_each_yen:650,random_photo_pack_count:5,random_photo_pack_yen:1050,random_photo_checkout_limit:5,stock_limited:true,actual_goods_as_run_or_sold_out:'not evidenced in this notice'},
'Buying nothing, buying one item or leaving early are all valid player choices; random goods have no investment or member-affection guarantee.');
const videoEvent=event(eids.video,'2019-08-21','2019-08-21','concert_video_product_release_and_delayed_access','八月的延後重看：研究生公演收錄於TDC DVD／Blu-ray',[sids[3],sids[4],sids[5]],[cids[4],cids[5]],
'Official product pages and the dated news index show the Aug 21 release and inclusion of the January concert. The DVD excludes digital archive service; Blu-ray lists eligibility from release day. Individual or overseas access is not verified.',
'Release and product-page terms are documented; present availability, purchase, region and viewing remain unknown.',
{release_date:'2019-08-21',product_title_ja:'AKB48チームコンサート in 東京ドームシティホール',included_show_ja:'AKB48研究生単独コンサート～ゆくぞ!伸びしろ☆パラダイス～',dvd_price_yen_pre_tax:15000,bluray_price_yen_pre_tax:17000,dvd_digital_archive_eligible:false,bluray_digital_archive_eligible:true,bluray_archive_service_start:'from 2019-08-21 00:00 sequentially per official page',territory_and_individual_access:'unknown',player_purchased_or_viewed:'unknown'},
'Offer an optional months-later rediscovery path. Product eligibility is not a player outcome.',allIds,named.map(x=>x[0]));
events.push(run,goodsEvent,videoEvent);

const memberEventRows=[], newYears=[], updated=[], facts=[], stageNames=stage.map(x=>x[0]), vtrNames=vtr.map(x=>x[0]);
const seen=new Set(roster.date_evidence.map(x=>x.member_id+'|'+x.date_value+'|'+x.fact_type));
for(const [name,role] of named){
 const person=coverage.members.find(x=>x.name_ja===name), label=person.cohort_labels.find(x=>coverage.cohorts.some(y=>y.cohort_label===x));
 const cohort=coverage.cohorts.find(x=>x.cohort_label===label), rosterCohort=roster.cohorts.find(x=>x.cohort_label===label), isVtr=vtrNames.includes(name);
 must(cohort&&rosterCohort,'Missing cohort path for '+name);
 let year=coverage.member_years.find(x=>x.member_id===person.id&&x.year===2019);
 if(!year&&!isVtr){
   const gm=label.match(/^(\d+)期$/), gen=gm?Number(gm[1]):null, target=person.research_priority_groups?.includes('historical_kami8')?8:(gen!==null&&gen<=7?5:2);
   year={member_id:person.id,name_ja:person.name_ja,year:2019,interval_source_ids:[],preserved_evidence_record_ids:[],supporting_date_facts:[],cohort_label:label,counted_topic_count:0,counted_topic_ids:[],generation:gen,assigned_priority_groups:person.research_priority_groups||[],reference_topic_count:target,required_topic_count:target,target_is_mandatory:false,coverage_status:'below_minimum_no_forced_followup',assigned_target_status:'below_assigned_target_no_forced_search',id:person.id+'@2019',cohort_labels:person.cohort_labels};
   coverage.member_years.push(year);newYears.push(year);if(!person.membership_years_verified.includes(2019))person.membership_years_verified.push(2019);person.membership_years_verified.sort((a,b)=>a-b);
   cohort.known_verified_member_year_count++;add(cohort.member_year_record_ids,year.id);rosterCohort.date_presence_member_year_records++;
 }else if(year&&!updated.some(x=>x.member_id===person.id))updated.push({member_id:person.id,name});
 must(year,'Public contribution requires existing 2019 point-year: '+name);
 year.counted_topic_count++;add(year.counted_topic_ids,topic);add(year.interval_source_ids,sids[1]);
 person.event_count_by_verified_year={...(person.event_count_by_verified_year||{}),2019:year.counted_topic_count};
 const factType=isVtr?'date_specific_prerecorded_public_contribution_in_broadcast':'date_specific_public_activity_presence', key=person.id+'|2019-01-13|'+factType;
 must(!seen.has(key),'Duplicate 2019 role fact: '+name);seen.add(key);
 const interpretation=isVtr?'Same-day report identifies a prerecorded VTR role in the completed concert. Broadcast date is known; recording date and physical presence at TDC are not inferred.':'Same-day report names this member in a stage context or photo caption. No formal membership boundary or player attendance is inferred.';
 const status='Source-attributed public role in the 2019-01-13 TDC research-student concert report; no member-player contact implied.';
 const fact={member_id:person.id,cohort_label:label,cohort_path_labels:person.cohort_labels,fact_type:factType,date_value:'2019-01-13',date_precision:'day',source_ids:[sids[1]],status,interpretation};
 roster.date_evidence.push(fact);facts.push(fact);year.supporting_date_facts.push({fact_type:factType,date_value:'2019-01-13',source_ids:[sids[1]],status,interpretation});
 if(!isVtr)person.membership_intervals_verified.push({valid_from:null,valid_to:null,activity_presence_at:'2019-01-13',interval_type:'date-specific reported stage role; no continuous membership boundary inferred',source_ids:[sids[1]],verification_status:status,scope:interpretation});
 add(person.source_ids,sids[1]);
 const id='akb15-member-h442-tdc-'+person.id.split(':')[1];
 const row={id,generation:year.generation,cohort:label,member_id:person.id,member_name_ja:name,event_date:'2019-01-13',event_year:2019,known_since:'2019-01-13',kind:role,topic_group:topic,related_event_id:eids.run,source_ids:[sids[1]],claim_ids:[cids[1]],verification_status:status,content_sensitivity:isVtr?'public_prerecorded_role_no_physical_attendance_inferred':'public_stage_work_single_contemporaneous_report',member_year_counted:true,playability:'research_only; notice, contemporaneous report or later product may reach the player independently; no venue access or member-player contact is implied.',date_precision:isVtr?'broadcast contribution date; recording date and physical attendance unknown':'day-specific reported stage role; no continuous activity interval',scope_note:interpretation};
 members.push(row);memberEventRows.push(row);person.member_event_candidates.push({id,event_date:row.event_date,event_year:2019,kind:role,topic_group:topic,source_ids:row.source_ids,verification_status:status,counted_toward_member_year_target:true});
 cohort.member_event_candidate_record_count++;cohort.source_event_record_count++;add(cohort.source_event_record_ids,eids.run);cohort.member_event_candidate_ids.push(id);
}
for(const year of [...newYears,...updated.map(x=>coverage.member_years.find(y=>y.member_id===x.member_id&&y.year===2019))]){
 year.coverage_status=year.counted_topic_count>=year.required_topic_count?'meets_minimum_topic_target':'below_minimum_no_forced_followup';
 year.assigned_target_status=year.counted_topic_count>=year.required_topic_count?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';
 coverage.members.find(x=>x.id===year.member_id).coverage_status_by_year['2019']=year.coverage_status;
}
coverage.counts.source_member_event_candidate_rows=members.length;coverage.counts.known_verified_member_year_records+=newYears.length;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
roster.counts.known_date_presence_member_year_records+=newYears.length;roster.counts.member_date_evidence_facts+=facts.length;roster.counts.date_specific_presence_fact_count+=stage.length;
coverage.updated_at='2026-11-17';roster.updated_at='2026-11-17';

const matrixRow={id:'H442',subject:'2019研究生TDC公演：排定／實演快照、場販與延後影像入口',year_range:'2018-12-25 to 2019-08-21',claim_ids:cids,claim_source:f.claims,
 research_status:'Six sources and six claims separate the Dec 25 official 22-name schedule and ticket terms, Jan 13 same-day report, planned merch windows, and August DVD/Blu-ray release/archive details. Ten member rows share one topic: seven named stage contexts and three prerecorded VTR roles; seven 2019 point-years are added and three updated. The press 23-at-announcement/22-performed wording stays separate from the scheduled 22-name list; no complete as-run cast is claimed.',
 runtime_status:'gap',runtime_verified:false,
 acceptance_contract:'Keep the official scheduled cast apart from the partial as-run report; do not reconcile 23 at announcement with 22 scheduled names by guessing. Seven named stage contexts are not a complete cast. Three VTR roles are broadcast contributions, not physical presence. Goods windows are planned only; stock and purchase outcomes unknown. Video access is optional; eligibility does not prove individual or overseas viewing. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
 evidence:[...sids.map(x=>f.sources+'#'+x),...cids.map(x=>f.claims+'#'+x),...Object.values(eids).map(x=>f.events+'#'+x),...memberEventRows.map(x=>f.member+'#'+x.id),c+'member-year-coverage.json#h442-2019-member-years',c+'member-roster-register.json#h442-2019-role-facts'],
 partial_mechanism_verified:false,tested_engine:null,note:'Unknown: complete announcement cohort, full as-run list, application dates and odds, actual attendance/sales, individual access, territory and current archive availability.'};
matrix.rows.push(matrixRow);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;

const note='H442 follows the Jan 13 2019 research-student TDC concert from the official Dec 25 schedule into a same-day report, planned merchandise windows and August DVD/Blu-ray delayed access. Adds 6 sources / 6 claims / 3 group events (updates H441 notice) / 10 member rows; 7 stage date-presence facts and 3 broadcast-contribution facts; 7 new point-years and 3 updated years; no identities. Official 22-name schedule and press 23-at-announcement/22-performed snapshot stay separate; full as-run cast and player access remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary,{sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,known_verified_member_year_records:coverage.counts.known_verified_member_year_records,verified_member_year_denominator:null,history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,history_matrix_partial_mechanism:matrix.counts.partial_mechanism,history_matrix_reference_study_only:matrix.counts.reference_study_only,history_matrix_full:matrix.counts.fully_verified_contracts,member_date_evidence_facts:roster.date_evidence.length,latest_research_batch:'H442',latest_research_batch_date:'2026-11-17',
 latest_batch_sources_added:6,latest_batch_claims_added:6,latest_batch_group_events_added:3,latest_batch_group_events_updated:1,latest_batch_member_event_rows_added:10,latest_batch_member_event_candidates_added:10,latest_batch_member_event_candidates_updated:0,latest_batch_member_years_added:newYears.length,latest_batch_new_member_years:newYears.length,latest_batch_member_years_updated:updated.length,latest_batch_identity_records_added:0,latest_batch_identities_added:0,latest_batch_date_presence_facts_added:stage.length,latest_batch_date_evidence_facts_added:facts.length,latest_batch_date_evidence_rows_added:facts.length,latest_batch_runtime_changed:false,latest_batch_runtime_changes:0,latest_batch_completed_member_topics:10,latest_batch_completed_member_topic_names:named.map(x=>x[0]).join('、'),latest_batch_topic_counts:{[topic]:10},latest_batch_topic_counts_by_member:Object.fromEntries(named.map(([n])=>[n,{[topic]:1}])),latest_batch_member_event_candidates_counted:10,latest_batch_member_event_candidates_count:10,latest_batch_scheduled_only_member_candidates:0,latest_batch_non_counted_selection_candidates:0,latest_batch_scoped_count_records_added:0,latest_batch_note:note,latest_batch_source_note:note,latest_research_batch_note:note,latest_batch:note,latest_batch_member_year_names_added:newYears.map(x=>x.name_ja).join('、'),latest_batch_member_year_names_updated:updated.map(x=>x.name).join('、'),latest_research_validator_result:{command:'node scripts/validate-r15-research.mjs',passed:null,failed:null,scope:'pending H442 research-data integrity and frozen-v0.11 checks; not gameplay'}});
summary.latest_batch_counts={sources:6,claims:6,group_events_added:3,group_events_updated:1,member_event_rows_added:10,member_event_candidates_added:10,member_event_candidates_counted:10,member_years_added:newYears.length,member_years_updated:updated.length,identities_added:0,date_presence_facts_added:stage.length,date_evidence_rows_added:facts.length,matrix_rows_added:1,annual_topic_counts_added:10};
summary.latest_research_batch_counts=summary.latest_batch_counts;
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:coverage.counts.known_verified_member_year_records,member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target,verified_member_year_denominator:null};

const reportDraft=[
'# H442｜研究生TDC公演：從預定出演到公演後重看','',
'## 研究界線','',
'本批把2019年1月13日研究生TDC公演整理成一條可發展的粉絲人生素材鏈：預告、會員抽選、工作／上學／交通、場販取捨、當日報道和八月延後回看。史料有來源；玩家何時得知、是否合資格、申請、抽中、到場、購物或觀看，都是未接runtime的設計分支。','',
'## 分開保存的史實快照','',
'| 時點 | 可確認內容 | 不可推論 |','|---|---|---|',
'| 2018-12-25官方公告 | 2019-01-13 10:00開場、11:00開演；官方列22名排定出演者，另註黒須遥香不參加。指定席與家庭席各5,800円；AKB48 Mobile及二本柱の会會員先行，超額申請抽選。 | 本公告沒有本場申請期和中選率；不能推玩家看過或取得門票。 |',
'| 2019-01-13同日報道 | 日刊スポーツ報道公演完成，使用「公告舉行時23名研究生中22人出演」口徑；具名七位舞台角色與岡田奈々、柏木由紀、向井地美音三位預錄VTR角色。 | 23與官方12/25的22人名單屬不同快照；不猜差額原因。具名七人不是完整cast；VTR不等於親身到場。 |',
'| 2019-01-12場販公告 | 預定7:30–8:30生寫真-only、8:30–9:30第二時段、10:00至研究生公演終演後約30分鐘；開場窗口購物須持該場門票。T-shirt 3,100円、毛巾2,100円、111種うちわ各650円；隨機五張生寫真1,050円，每次結帳最多五套。 | 預定窗口不代表實際排隊、售罄、購得或隨機照片結果。 |',
'| 2019-08-21影像商品 | 官方DVD／Blu-ray頁與同日NEWS索引列明收錄研究生公演。DVD 15,000円加稅且不適用數位典藏；Blu-ray 17,000円加稅、列為適用商品，發售日零時起依序開放。 | 地區資格、帳戶條件、當前服務期和玩家實際觀看未知。 |','',
'## 成員軸與年度紀錄','',
'新增10筆共享公共題材：七筆是報道具名的舞台角色，三筆是公演播出的預錄VTR公共工作。新建七名舞台成員的2019點狀人年；更新岡田奈々、柏木由紀、向井地美音既有年度。VTR不新增親身到場或錄影日期。官方22名排定名單保留在H441公告事件的補充欄，不把它複製成演出者列。日期證據共10筆：7筆舞台日期presence、3筆預錄內容播出日期；新增0身份。','',
'## 可轉為玩法的原創情境（研究稿，未接runtime）','',
'**預告之後的十九天。** 玩家可以是中學生、輪班者、東京圈以外居民或海外新飯。將「消息到達」與「能否行動」分開：官方資訊是否抵達、會員資格、5,800円與交通費、上學／工作／照顧行程、抽選結果各自判定。申請日期及中選率無證據時保持unknown。','',
'- 能申請但要安排生活：衡量上學／工作、照顧責任和遠征成本，再選申請或放棄。未中選仍可留下期待記憶，事後閱讀報道；消費不換成成員好感。',
'- 公演日有班／不在東京：略過場販與現場，改看同日新聞、和朋友談演出，或先回到其他生活。沒有足夠證據提供保證直播路線。',
'- 清晨場販：早到與交通、睡眠、早班衝突；開場時段須持該場門票。可買一件、一套隨機生寫真、稍後再收或完全不買；不預設抽中成員。',
'- 半年後重新接觸：選DVD、Blu-ray數位典藏、閱讀媒體回顧或不再追。商品適用不保證玩家所在地或帳戶可看。','',
'道枝咲的舞台位置、矢作萌夏與大盛真歩的歌唱片段、多田京加參與的遊戲，能成為不同玩家各自記住的公共場面；三位前輩只寫成報道提及的預錄角色。不得把媒體評語轉成成員對玩家的私人回應、性格定論或真實對白。','',
'可形成「第一次抽研究生公演」、「有票但趕不上場販」、「靠同日報道補完錯過的舞台」、「八月才打開一月回憶」等經歷標籤；只有玩家實際走過才授予。沒中選、不花錢、只追一位或淡出都可合流。H442只加研究材料和設計提案，沒有改runtime、存檔、replay或宣稱已可玩。完整as-run名單、初次公告時23人清單、抽選結果、實際銷售、觀眾地理、商品現行可及性與地域觀看權仍缺資料。','',
'## Sources','',
'- [AKB48官方TDC日程與票務公告](https://www.akb48.co.jp/news/detailpage/32510963)',
'- [日刊スポーツ同日公演報道](https://www.nikkansports.com/entertainment/akb48/news/201901130000302.html)',
'- [AKB48官方場販公告](https://www.akb48.co.jp/news/detailpage/32837841)',
'- [AKB48官方DVD商品頁](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393)',
'- [AKB48官方Blu-ray商品頁](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393&po=2)',
'- [AKB48官方NEWS索引](https://www.akb48.co.jp/news/?date=2019-08-21)'
].join('\n');

const line='- [x] H442｜2019研究生TDC公演、場販與延後回看：新增6來源／6主張／3群體事件並補強H441公告。官方12/25列22名排定出演者、1/13 10:00開場／11:00開演、5,800円及會員先行／超額抽選，申請期與中選率未核實。日刊スポーツ同日寫「公告舉行時23名研究生中22人出演」，具名七位舞台角色、三位VTR前輩；與官方排定22人快照分開，完整as-run名冊unknown。場販列7:30起窗口及隨機生寫真單價；8/21 DVD 15,000円加稅、Blu-ray 17,000円加稅，數位典藏資格不同。新增10成員題材、7個2019點狀人年、更新3年、10日期證據、0身份。總庫1820來源／1878主張／1381群體事件／4659成員候選；421身份／1170人年（分母unknown）／3101日期；矩陣430/429/412 gap／16 partial／2 reference-only／0 full。research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H442]('+reportPath+').';
const progress=replace(read(f.progress),'- [x] H441｜',line+'\n- [x] H441｜','Progress H441 marker missing.');
const tasks=replace(read(f.tasks),'- [x] H441｜',line+'\n- [x] H441｜','Tasks H441 marker missing.');
validator=validator.replace(/'H441'\]\.includes\(researchSummary\.latest_research_batch\)/g,"'H441','H442'].includes(researchSummary.latest_research_batch)");
must(validator.includes("'H441','H442'].includes(researchSummary.latest_research_batch)"),'Failed to extend validator batch allow-lists.');
const checks=[
"check('H442 preserves the TDC scheduled roster, partial as-run roles, goods and delayed access',()=>{",
"const h442Notice=groupEvents.find(x=>x.id==='akb-2019-tdc-concert-and-request-hour-schedule-announced-2018-12-08');",
"const h442Run=groupEvents.find(x=>x.id==='akb-2019-research-student-tdc-concert-as-run-2019-01-13');",
"const h442Goods=groupEvents.find(x=>x.id==='akb-2019-tdc-research-student-concert-goods-schedule-2019-01-13');",
"const h442Video=groupEvents.find(x=>x.id==='akb-2019-tdc-research-student-concert-dvd-bluray-release-2019-08-21');",
"const h442Rows=memberEvents.filter(x=>x.topic_group==='akb_2019_research_student_tdc_stretch_potential_concert_shared_topic');",
"const h442Matrix=historyMatrix.rows.find(x=>x.id==='H442');",
"requireValue(h442Notice?.access?.announced_only===true&&h442Notice.access.announced_program.length===7&&h442Notice.source_ids.includes('AKB15-S1817')&&h442Notice.claim_ids.includes('AKB15-C1880')&&h442Notice.access.research_concert_detailed_notice_2018_12_25?.scheduled_cast_count===22&&h442Notice.access.research_concert_detailed_notice_2018_12_25.scheduled_cast_names_ja.length===22&&h442Notice.access.research_concert_detailed_notice_2018_12_25.separately_noted_nonparticipant_ja==='黒須遥香'&&h442Notice.access.research_concert_detailed_notice_2018_12_25.price_yen_tax_included.designated_seat===5800&&h442Notice.access.research_concert_detailed_notice_2018_12_25.lottery_odds===null,'H442 official scheduled roster and ticket facts must enrich H441 without replacing its schedule.');",
"requireValue(h442Run?.access?.newspaper_snapshot_at_announcement?.trainee_count===23&&h442Run.access.newspaper_snapshot_at_announcement.appeared_count===22&&h442Run.access.full_as_run_cast_known===false&&Object.keys(h442Run.access.named_stage_roles_ja||{}).length===7&&Object.keys(h442Run.access.named_prerecorded_vtr_roles_ja||{}).length===3&&h442Run.access.vtr_members_proven_physically_present===false&&h442Run.member_ids.length===10,'H442 must keep the press snapshot and partial stage/VTR roles distinct from a complete cast.');",
"requireValue(h442Rows.length===10&&h442Rows.filter(x=>x.member_year_counted===true).length===10&&h442Rows.filter(x=>x.kind==='prerecorded_vtr_instructor').length===3&&h442Rows.filter(x=>x.kind!=='prerecorded_vtr_instructor').length===7&&h442Rows.every(x=>x.event_date==='2019-01-13'&&x.related_event_id==='akb-2019-research-student-tdc-concert-as-run-2019-01-13'&&x.source_ids.includes('AKB15-S1818')),'H442 ten roles must have source links without physical VTR attendance claims.');",
"requireValue(h442Goods?.access?.scheduled_windows?.[0]?.start==='07:30'&&h442Goods.access.ticket_required_during_concert_opening_window===true&&h442Goods.access.random_photo_pack_yen===1050&&h442Goods.access.random_photo_checkout_limit===5&&h442Goods.access.actual_goods_as_run_or_sold_out==='not evidenced in this notice'&&h442Goods.access.research_student_tshirt_yen===3100&&h442Goods.access.push_uchiwa_kinds===111,'H442 goods remain planned and optional with no fabricated stock outcome.');",
"requireValue(h442Video?.access?.release_date==='2019-08-21'&&h442Video.access.dvd_price_yen_pre_tax===15000&&h442Video.access.bluray_price_yen_pre_tax===17000&&h442Video.access.dvd_digital_archive_eligible===false&&h442Video.access.bluray_digital_archive_eligible===true&&h442Video.access.territory_and_individual_access==='unknown','H442 separates DVD and Blu-ray archive terms from individual access.');",
"requireValue(coverage.counts.known_verified_member_year_records===1170&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_public_activity_presence'&&x.date_value==='2019-01-13').length>=7&&memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_prerecorded_public_contribution_in_broadcast'&&x.date_value==='2019-01-13').length===3&&memberRosterRegister.counts.member_date_evidence_facts===3101,'H442 adds seven point-years and separates three broadcast contribution facts.');",
"requireValue(h442Matrix?.runtime_status==='gap'&&h442Matrix.runtime_verified===false&&h442Matrix.partial_mechanism_verified===false&&h442Matrix.tested_engine===null&&historyMatrix.counts.rows===430&&historyMatrix.counts.checks===429&&historyMatrix.counts.gap===412&&researchSummary.latest_research_batch==='H442'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.latest_batch_sources_added===6&&researchSummary.latest_batch_claims_added===6&&researchSummary.latest_batch_group_events_added===3&&researchSummary.latest_batch_group_events_updated===1&&researchSummary.latest_batch_member_event_rows_added===10&&researchSummary.latest_batch_member_years_added===7&&researchSummary.latest_batch_member_years_updated===3&&researchSummary.latest_batch_identities_added===0,'H442 totals and matrix remain research-only with no runtime change.');",
"});",""].join('\n');
const anchor="requireValue(tdc.access.announced_only===true&&tdc.access.announced_program.length===7", pos=validator.indexOf(anchor);
must(pos>=0,'H441 validator insertion anchor missing.');
const end=validator.indexOf('\n\n',pos);must(end>pos,'H441 validator block boundary missing.');
validator=validator.slice(0,end)+'\n'+checks+validator.slice(end);

const idxTop='### H442｜研究生TDC公演、場販與延後回看\n\n- 六來源／六主張／三群體事件，補強H441公告；官方22人排定表與日刊スポーツ「公告時23人中22人演出」保留不同快照。七位具名舞台角色、三位預錄VTR成員形成10筆共享題材；完整as-run名單unknown。新增7個2019人年、更新3年。總庫1820／1878／1381／4659，421身份／1170人年母數unknown／3101日期；矩陣430/429/412 gap。Research-only，驗收器待跑。詳見[H442研究稿]('+reportPath+').\n\n';
let index=replace(read(f.index),'### H441｜',idxTop+'### H441｜','Research report H441 anchor missing.');
const inventoryTop=['# R15 Source Inventory','', '> H442新增2019年研究生TDC公演的官方排程／票務、同期報道、場販及DVD／Blu-ray商品與NEWS索引。官方22人排定名單及新聞「23人中22人出演」分開；新聞具名七位舞台角色及三位預錄VTR角色。','| ID | Source | URL | Evidence scope |','|---|---|---|---|',...addSources.map(x=>'| '+x.id+' | '+x.title+' | '+x.url+' | '+x.source_level+' |'),'',''].join('\n');
const inventoryNew=replace(read(f.inventory),'# R15 Source Inventory\n\n',inventoryTop,'Inventory heading missing.');
let handoffData=replace(read(f.handoff),'## Latest checkpoint — H441',[
'## Latest checkpoint — H442','- Official Dec 25 list: 22 scheduled names; Jan 13 Nikkansports report: 23 trainees at announcement, 22 appeared. Seven stage contexts and three prerecorded VTR roles are named; no full as-run roster. Do not reconcile the snapshots by guessing.',
'- Adds six sources / claims, three group events and enriches the H441 notice; ten member rows, seven new 2019 point-years, three updates, ten date facts, zero identities. Totals 1820 / 1878 / 1381 / 4659; 421 identities / 1170 known years (denominator unknown) / 3101 date facts; matrix 430 / 429 / 412 gap / 16 partial / 2 reference-only / 0 full.',
'- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; pending.',
'- Next: continue 2019 performance research with official and same-day evidence; count only supported public roles.','','## Previous checkpoint — H441',read(f.handoff).split('## Latest checkpoint — H441')[1]].join('\n'),'Handoff H441 marker missing.');
let debug=replace(read(f.debug),'## Current checkpoint — after H441',[
'## Current checkpoint — after H442','- Six sources / claims / three new group rows and one H441 enrichment; ten member rows. Seven stage roles add seven point-years; three prerecorded VTR roles update existing years without physical-presence claims.',
'- Official 22-name schedule differs in scope from the press 23-at-announcement / 22-performed snapshot. Full cast, application dates/odds, sales, personal access and territory remain unknown.',
'- Expected totals 1820 / 1878 / 1381 / 4659; 421 identities / 1170 years (denominator unknown) / 3101 date facts; matrix 430 / 429 / 412 gap / 16 partial / 2 reference-only / 0 full. Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only designated validator.','','## Previous checkpoint — after H441',read(f.debug).split('## Current checkpoint — after H441')[1]].join('\n'),'Debug H441 marker missing.');
let readme=replace(read(f.readme),'- [x] H441｜',line+'\n- [x] H441｜','README H441 marker missing.');
const old='H441為最新研究批次：1,814來源／1,872主張／1,378群體事件／4,649成員候選，421身份／1,163已知點狀人年（完整分母未知）／3,091日期證據；矩陣429列／428檢查／411缺口／16部分／2僅參考／0完整。指定研究驗收器449/449 PASS、0 FAIL（只驗研究資料與凍結v0.11，不代表實玩）；新增內容仍為research-only，尚未接入玩法。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[H441](docs/research/akb-2018-theater-13th-anniversary-succession-h441.md)。';
const fresh='H442為最新研究批次：1,820來源／1,878主張／1,381群體事件／4,659成員候選，421身份／1,170已知點狀人年（完整分母未知）／3,101日期證據；矩陣430列／429檢查／412缺口／16部分／2僅參考／0完整。指定驗收器待跑；新增內容仍為research-only，尚未接入玩法。詳見[進度](PROGRESS.md)、[交接](CODEX_HANDOFF.md)及[H442](docs/research/akb-2019-tdc-research-student-concert-as-run-and-later-access-h442.md)。';
readme=replace(readme,old,fresh,'README health summary missing.');

const report= [
'# H442｜研究生TDC公演：由預定出演到公演後重看','',
'## 史實界線','',
'研究素材將2019年1月13日TDC研究生公演串成預告、會員抽選、生活日程與遠征、場販及八月延後回看。玩家何時得知、是否合資格、是否申請／抽中／到場／購物／觀看，仍是未接runtime的分支，不是史實。','',
'## 核實快照','',
'| 時點 | 可確認內容 | 保留未知 |','|---|---|---|',
'| 2018-12-25官方公告 | 1/13 10:00開場、11:00開演；官方列22名排定出演者，另註黒須遥香不參加。指定席與家庭席5,800円；AKB48 Mobile、二本柱の会會員先行，超額申請抽選。 | 申請期間、中選率、玩家是否得知或有資格。 |',
'| 2019-01-13同日報道 | 日刊スポーツ稱公告舉行時23名研究生中22人出演；具名七位舞台角色及岡田奈々、柏木由紀、向井地美音三位預錄VTR角色。 | 23與官方排定22人是不同時間／口徑；不猜差額。七人不是完整cast；VTR不是到場證據。 |',
'| 2019-01-12場販公告 | 7:30–8:30生寫真-only、8:30–9:30第二窗口、10:00至研究生公演終演約30分鐘；開場窗口需該場門票。T-shirt 3,100円、毛巾2,100円、111種うちわ650円；隨機五張生寫真1,050円、每次最多5套。 | 實際排隊、售罄、購入與隨機內容。 |',
'| 2019-08-21影像商品 | DVD 15,000円加稅、不適用數位典藏；Blu-ray 17,000円加稅、列為適用商品並由發售日零時起依序開放。 | 個人帳戶、地域資格、現時服務及玩家觀看。 |','',
'## 成員年度索引','',
'新增10筆共享公共題材：七筆為具名舞台角色，三筆為公演播出的預錄VTR工作。新建七名舞台成員的2019點狀人年，更新岡田奈々、柏木由紀、向井地美音既有年度。官方22人排定表留於H441公告補充欄，不重複複製成as-run列。10筆日期證據中7筆是舞台presence，3筆是VTR播出貢獻；0新身份。','',
'## 可轉成玩法的原創情境（研究稿，未接runtime）','',
'**預告之後的十九天：** 玩家可能是中學生、輪班者、住在東京圈外或海外剛入坑的人。把消息是否抵達、會員資格、5,800円及交通費、上學／工作／照顧責任、申請與抽選分開結算；缺證據的申請日期和中選率保留unknown。','',
'- 申請或放棄：衡量生活成本；沒中選仍可留期待記憶並讀到後續報道，消費不換成成員好感。',
'- 當日有班／不在東京：略過場販和現場，讀報道、聽朋友描述或回到其他生活；不提供未證實直播的保證路線。',
'- 早場場販：交通、睡眠、早班與票務窗口衝突；持票者才可於開場窗口購物。買一件、買隨機生寫真、延後或不買皆可，不能預設抽中成員。',
'- 半年後：選DVD、Blu-ray數位典藏、閱讀回顧或不再追。商品適用不等於玩家所在地可看。','',
'道枝咲的舞台位置、矢作萌夏與大盛真歩的歌唱情境、多田京加參與的遊戲片段，可被不同玩家記住；三位前輩只寫成報道中的預錄角色。不可把媒體評語當成成員對玩家的私人回應或真實對白。經歷標籤由玩家實際分支產生；沒中選、不花錢、只推一位、淡出或事後回坑皆可合流。','',
'## 缺口及來源','',
'完整as-run cast、首次公告時23人名單、抽選結果、觀眾地理、當日銷售、商品現行可用性與區域觀看權仍未知。此批只有研究資料與玩法提案，沒有實作runtime。','',
'- [AKB48官方TDC日程與票務公告](https://www.akb48.co.jp/news/detailpage/32510963)',
'- [日刊スポーツ同日報道](https://www.nikkansports.com/entertainment/akb48/news/201901130000302.html)',
'- [AKB48官方場販公告](https://www.akb48.co.jp/news/detailpage/32837841)',
'- [AKB48官方DVD頁](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393)',
'- [AKB48官方Blu-ray頁](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=393&po=2)',
'- [AKB48官方NEWS索引](https://www.akb48.co.jp/news/?date=2019-08-21)'
].join('\n');

must(!existsSync(resolve(root,reportPath)),'H442 report target already exists.');
for(const [p,x] of [[f.sources,sources],[f.claims,claims],[f.events,events],[f.member,members],[f.coverage,coverage],[f.roster,roster],[f.summary,summary],[f.matrix,matrix]])wj(p,x);
wr(f.validator,validator);wr(f.inventory,inventoryNew);wr(f.progress,progress);wr(f.tasks,tasks);wr(f.index,index);wr(f.handoff,handoffData);wr(f.debug,debug);wr(f.readme,readme);wr(reportPath,report);
console.log(JSON.stringify({batch:'H442',sources:addSources.length,claims:addClaims.length,groupEventsAdded:3,groupEventsUpdated:1,memberRows:memberEventRows.length,pointYearsAdded:newYears.length,pointYearsUpdated:updated.length,dateFacts:facts.length,stagePresenceFacts:stage.length,vtrBroadcastFacts:vtr.length,identitiesAdded:0,cumulative:{sources:sources.length,claims:claims.length,events:events.length,members:members.length,pointYears:coverage.counts.known_verified_member_year_records,dateFacts:roster.date_evidence.length,matrixRows:matrix.counts.rows,matrixChecks:matrix.counts.checks,matrixGaps:matrix.counts.gap},backup},null,2));

