import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..'),m='data/research/2026-10-25-akb-milestones/',c='data/research/2026-10-25-member-chronology/';
const f={sources:m+'sources.json',claims:m+'claims.json',events:m+'events.json',members:m+'member-events.json',
 coverage:c+'member-year-coverage.json',roster:c+'member-roster-register.json',summary:'output/r15-summary.json',
 matrix:'config/qa/history-interaction-matrix.json',validator:'scripts/validate-r15-research.mjs',
 report:'docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md',readme:'README.md',progress:'PROGRESS.md',
 tasks:'TASKS.md',index:'RESEARCH_REPORT.md',inventory:'SOURCE_INVENTORY.md',handoff:'CODEX_HANDOFF.md',debug:'DEBUG_HANDOFF.md'};
const backup='output/r15/backups/H450-2026-11-17-preapply';
const sourceIds=['AKB15-S1873','AKB15-S1874','AKB15-S1875','AKB15-S1876','AKB15-S1877'];
const claimIds=Array.from({length:7},(_,i)=>'AKB15-C'+(1939+i));
const eventIds={schedule:'akb-2019-national-tour-saitama-scheduled-team-choice-and-ticket-terms',
 teamA:'akb-2019-national-tour-saitama-team-a-performance-as-reported',
 teamK:'akb-2019-national-tour-saitama-team-k-performance-as-reported',
 promotion:'akb-2019-team-k-okada-kobayashi-promotion-and-tour-assignment',
 goods:'akb-2019-national-tour-saitama-goods-and-photo-sales-access'};
const topics={teamA:'akb48_2019_saitama_team_a_tour_performance',
 teamAOpening:'akb48_2019_saitama_team_a_opening_act',teamALocal:'akb48_2019_saitama_team_a_local_segment',
 teamK:'akb48_2019_saitama_team_k_tour_performance',teamKOpening:'akb48_2019_saitama_team_k_opening_act',
 teamKLocal:'akb48_2019_saitama_team_k_saitama_selection',promotion:'akb48_2019_team_k_new_regular_members_tour_entry',
 okadaStatement:'akb48_2019_okada_rina_public_promotion_statement',
 yahagiLocal:'akb48_2019_yahagi_moeka_saitama_center_and_local_comment'};
const urls={tickets:'https://www.akb48.co.jp/news/detailpage/36242305',trenve:'https://trenve.com/music/18499',
 encount:'https://encount.press/archives/4321/',sponichi:'https://www.sponichi.co.jp/entertainment/news/2019/07/27/kiji/20190727s00041000322000c.html',
 goods:'https://www.akb48.co.jp/news/detailpage/36794749'};
const read=p=>readFileSync(resolve(root,p),'utf8'),json=p=>JSON.parse(read(p)),write=(p,v)=>writeFileSync(resolve(root,p),v,'utf8');
const put=(p,v)=>write(p,JSON.stringify(v,null,2)+'\n'),must=(c,m)=>{if(!c)throw Error(m);};
const add=(a,v)=>{if(!a.includes(v))a.push(v);};
const replaceBetween=(s,a,b,r,label)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);must(i>=0&&j>i,label+' anchors missing.');return s.slice(0,i)+r+s.slice(j);};
const sources=json(f.sources),claims=json(f.claims),events=json(f.events),members=json(f.members),coverage=json(f.coverage),roster=json(f.roster),summary=json(f.summary),matrix=json(f.matrix);
let validator=read(f.validator);
const mutable=[f.sources,f.claims,f.events,f.members,f.coverage,f.roster,f.summary,f.matrix,f.validator,f.readme,f.progress,f.tasks,f.index,f.inventory,f.handoff,f.debug];
const backupPath=resolve(root,backup),backupReady=existsSync(backupPath);
must(summary.latest_research_batch==='H449'&&summary.research_validation_passed===457&&summary.research_validation_failed===0&&
 sources.length===1870&&claims.length===1931&&events.length===1420&&members.length===4778&&coverage.members.length===421&&
 coverage.member_years.length===1197&&roster.date_evidence.length===3204&&matrix.counts.rows===437&&matrix.counts.checks===436&&matrix.counts.gap===419,
 'H450 baseline mismatch; refusing apply.');
must(!matrix.rows.some(x=>x.id==='H450')&&!sourceIds.some(id=>sources.some(x=>x.id===id))&&
 !claimIds.some(id=>claims.some(x=>x.id===id))&&Object.values(eventIds).every(id=>!events.some(x=>x.id===id)),
 'H450 appears partially or fully applied.');
for(const p of mutable)must(existsSync(resolve(root,p)),'Missing file: '+p);
if(!backupReady){mkdirSync(backupPath,{recursive:true});for(const p of mutable){const d=resolve(root,backup,p);mkdirSync(dirname(d),{recursive:true});copyFileSync(resolve(root,p),d);}}
else for(const p of mutable)must(existsSync(resolve(root,backup,p)),'Existing H450 backup incomplete: '+p);
const source=(id,title,url,published,dateStatus,level,retrieval)=>({id,title,url,published_at:published,publication_date_status:dateStatus,
 retrieved_at:'2026-11-17',retrieval_status:retrieval,source_level:level,observed_via:url,content_sensitivity:'public_event_or_product_metadata',
 rights_status:'Metadata and limited factual paraphrase only; no photos, video, music or full transcript copied.',claims:[]});
const claim=(i,text,date,known,status,scope,sourceIndexes)=>({id:claimIds[i],claim:text,source_ids:sourceIndexes,event_date:date,
 known_since:known,date_precision:'day',verification_status:status,scope});
const addedSources=[
 source(sourceIds[0],'AKB48官方：2019埼玉／神奈川公演日期、預定名單與先行票務',urls.tickets,'2019-07-16','Article date shown','A_official_schedule_ticket_price_membership_presale_and_lottery','official_article_directly_opened'),
 source(sourceIds[1],'TRENVE同期報導：Team A／K埼玉公演、開場表演與在地段落',urls.trenve,'2019-08-21','Upload date shown','B_contemporaneous_as_run_report_named_cast_stage_roles_and_statements','article_directly_opened'),
 source(sourceIds[2],'ENCOUNT同期報導：Team K昇格成員加入時點與埼玉單位',urls.encount,'2019-08-25','Article date shown','B_contemporaneous_as_run_report_and_editorial_characterization','article_directly_opened'),
 source(sourceIds[3],'スポニチ：岡田梨奈、小林蘭昇格及公開發言',urls.sponichi,'2019-07-27','Publication time shown','B_contemporaneous_promotion_announcement_and_attributed_public_statement','article_directly_opened'),
 source(sourceIds[4],'AKB48官方：埼玉巡演物販、個別推し商品與隨機生写真',urls.goods,'2019-08-15','Article date shown','A_official_merchandise_access_terms_and_product_metadata','official_article_directly_opened')
];
const addedClaims=[
 claim(0,'AKB48官方2019-07-16公布8月17日ウェスタ川越大ホール兩場：13:00 Team A、18:00 Team K。官方以不同宣傳語介紹各隊特色，並鼓勵觀眾選一隊或多隊；這是當時的宣傳框架，不是成員固定性格或所有觀眾的共識。','2019-08-17','2019-07-16','official_pre_event_schedule_and_promotional_team_framing','Official schedule and promotional copy; not proof of as-run roster, attendance or universal preference.',[sourceIds[0]]),
 claim(1,'官方先行售票列指定席／着席指定席／ファミリー席均為6,800円；指定席每次申請最多2張，家庭席2至4張，着席指定席須全程就座，未就學兒童不可入場。AKB48 Mobile及二本柱の会會員先行於7月17日10:00至21日10:00申請、7月23日17:00後公布結果；非先着，超額時抽選。中選率、其他售票批次及玩家結果未核實。','2019-08-17','2019-07-16','official_presale_terms_and_lottery_access','Published member-presale terms only; odds, later sale routes and individual outcome remain unknown.',[sourceIds[0]]),
 claim(2,'TRENVE於8月21日報導8月17日白天Team A、夜間Team K在ウェスタ川越演出，列出白天13:00–15:15、夜間18:00–20:15，以及具名演出陣容和各自開場者。這是媒體所列as-run快照，不等於官方逐人完整出席名冊。','2019-08-17','2019-08-21','contemporaneous_media_report_of_completed_performance_and_named_cast','Media report supports performance and named roles; not an official complete attendance record.',[sourceIds[1],sourceIds[2]]),
 claim(3,'同期報導寫到埼玉出身的篠崎彩奈談及在家鄉與岡部Team A巡演、父母到場；向井地美音在埼玉使用從小嶋陽菜承接的自我介紹。兩人乘トロッコ演唱「スキャンダラスに行こう！」時，把埼玉縣吉祥物コバトンぬいぐるみ送入觀眾席。這是報導具名的舞台片段和成員公開發言，不推斷玩家收到玩偶或全場反應一致。','2019-08-17','2019-08-21','contemporaneous_media_report_of_local_statements_and_stage_segment','Attributed public statements and stage activity; no player-specific gift or universal reaction inferred.',[sourceIds[1],sourceIds[2]]),
 claim(4,'スポニチ報導，2019-07-27岡田梨奈與小林蘭在Team K公演安可時獲宣布當日起由研究生昇格正規成員、所屬Team K，並安排出演8月17日埼玉巡演。岡田當天20歲生日並公開表示希望成為團隊不可或缺的成員。這是同期媒體轉述的公開宣布與發言，不延伸成真實私下性格。','2019-07-27','2019-07-27','contemporaneous_report_of_promotion_and_attributed_public_statement','Promotion effective date and attributed statement only; no continuous membership interval or private personality inferred.',[sourceIds[3]]),
 claim(5,'ENCOUNT寫到Team K演出至第5曲「RESET」時，7月剛昇格的岡田梨奈、小林蘭加入；同一夜的「埼玉選抜」由岡田梨奈、安田叶、矢作萌夏、湯本亜美演出「波乗りかき氷」。TRENVE另記矢作作為即將發行「サステナブル」Center，在安可談到家鄉演出與綠色應援燈。這些是報導對公開舞台內容與發言的轉述，不代表所有觀眾感受一致。','2019-08-17','2019-08-25','contemporaneous_media_report_of_new_members_joining_and_local_unit','Two media reports support public stage moments; no fan response or explanation for all roster differences inferred.',[sourceIds[1],sourceIds[2]]),
 claim(6,'AKB48官方物販公告列個人推し壓克力徽章、氣球鎖匙扣及BIG扇等98款個別商品；隨機生写真5張1,050円，每交易每項最多10組。場內開場期間購買須持該場門票，終演後只售部分商品；公告也說沒有演唱會票者可在合資格時段購物。可讀頁面未提供完整精確售賣時間表，存貨、售出及個人購買結果未知。','2019-08-17','2019-08-15','official_pre_event_merchandise_and_ticket_gated_sales_rules','Published terms only; availability, stock, purchase and any purchase-linked outcome remain unknown.',[sourceIds[4]])
];
for(const x of addedSources){must(!sources.some(y=>y.id===x.id),'Duplicate source '+x.id);sources.push(x);}
for(const x of addedClaims){must(!claims.some(y=>y.id===x.id),'Duplicate claim '+x.id);claims.push(x);for(const id of x.source_ids){const s=sources.find(y=>y.id===id);must(s,'Missing claim source '+id);add(s.claims,x.id);}}
const teamA=['岡部麟','小栗有以','加藤玲奈','下尾みう','篠崎彩奈','鈴木くるみ','田口愛佳','千葉恵里','西川怜','前田彩佳','宮崎美穂','向井地美音','山根涼羽','横山由依','吉田華恋','佐藤美波'];
const aOpening=['道枝咲','佐藤詩識','本田そら','古川夏凪'];
const teamK=['市川愛美','岡田梨奈','小田えりな','倉野尾成美','小林蘭','込山榛香','下口ひなな','長友彩海','橋本陽菜','春本ゆき','左伴彩佳','峯岸みなみ','武藤小麟','武藤十夢','茂木忍','安田叶','矢作萌夏','山田杏華','湯本亜美'];
const kOpening=['末永祐月','永野恵'];
const plannedK=['市川愛美','小田えりな','倉野尾成美','込山榛香','下口ひなな','寺田美咲','長友彩海','橋本陽菜','春本ゆき','左伴彩佳','峯岸みなみ','武藤小麟','武藤十夢','茂木忍','安田叶','矢作萌夏','山田杏華','湯本亜美'];
const names=[...new Set([...teamA,...aOpening,...teamK,...kOpening])],byName=new Map();
for(const n of names){const p=coverage.members.find(x=>x.name_ja===n);must(p,'Canonical identity missing for '+n);byName.set(n,p);}
const memberRows=[],dateFacts=[],newYears=[],newYearSet=new Set(),updatedYears=new Set();
const reportScope='TRENVE or ENCOUNT names this member in a dated report of the Saitama show; media-attributed public work, not an official complete as-run roster, private interaction or continuous membership interval.';
function yearFor(name){
 const p=byName.get(name);let y=coverage.member_years.find(x=>x.member_id===p.id&&x.year===2019);
 if(y){if(!newYearSet.has(name))updatedYears.add(name);return y;}
 const prior=coverage.member_years.filter(x=>x.member_id===p.id).sort((a,b)=>b.year-a.year)[0];
 const gen=p.cohort_labels.map(x=>/^(\d+)期$/.exec(x)).find(Boolean),target=gen&&Number(gen[1])<=7?5:p.research_priority_groups?.includes('historical_kami8')?8:2;
 const base=prior||coverage.member_years.find(x=>x.year===2019&&x.required_topic_count===target)||coverage.member_years.find(x=>x.year===2019);
 must(base,'No point-year template for '+name);y=JSON.parse(JSON.stringify(base));
 Object.assign(y,{member_id:p.id,name_ja:name,year:2019,interval_source_ids:[],preserved_evidence_record_ids:[],supporting_date_facts:[],
  id:p.id+'@2019',counted_topic_count:0,counted_topic_ids:[],reference_topic_count:prior?.required_topic_count??target,
  required_topic_count:prior?.required_topic_count??target,
  target_is_mandatory:prior?.target_is_mandatory??false,generation:prior?.generation??(gen?Number(gen[1]):null),
  cohort_label:p.cohort_labels.join('／'),cohort_labels:p.cohort_labels,coverage_status:'below_minimum_no_forced_followup',
  assigned_target_status:'below_assigned_target_no_forced_search',assigned_priority_groups:prior?.assigned_priority_groups??[]});
 coverage.member_years.push(y);
 for(const label of p.cohort_labels){const cohort=coverage.cohorts.find(x=>x.cohort_label===label);if(cohort)add(cohort.member_year_record_ids,y.id);}
 p.coverage_status_by_year??={};p.coverage_status_by_year['2019']=y.coverage_status;
 newYears.push(name);newYearSet.add(name);return y;
}
function addFact(name,date,sourceId,type,scope,interpretation){
 const p=byName.get(name),y=yearFor(name);must(!roster.date_evidence.some(x=>x.member_id===p.id&&x.date_value===date&&x.fact_type===type),'Duplicate date fact '+name);
 const fact={member_id:p.id,cohort_label:p.cohort_labels[0],cohort_path_labels:p.cohort_labels,fact_type:type,date_value:date,date_precision:'day',
  source_ids:[sourceId],status:scope,interpretation};roster.date_evidence.push(fact);dateFacts.push(fact);
 add(y.supporting_date_facts,{date_value:date,date_precision:'day',fact_type:type,source_ids:[sourceId],status:scope,interpretation});add(y.interval_source_ids,sourceId);
}
function addRole(name,topic,eventId,kind,role,sourceId,claimId,date='2019-08-17',known='2019-08-21',factType='date_specific_member_role_in_contemporaneous_saitama_tour_report'){
 const p=byName.get(name),y=yearFor(name),slug=topic.replace(/^akb48_2019_/,'').replaceAll('_','-'),id='akb15-member-h450-saitama-'+p.id.split(':').at(-1)+'-'+slug;
 must(!members.some(x=>x.id===id),'Duplicate H450 member row '+id);
 const scope=date==='2019-07-27'?'Sponichi reports the dated public promotion announcement and attributed statement; not a full interval or private personality fact.':reportScope;
 const row={id,generation:y.generation??null,cohort:p.cohort_labels.join('／'),member_id:p.id,member_name_ja:name,event_date:date,
  announcement_date:date==='2019-07-27'?date:null,known_since:known,kind,topic_group:topic,related_event_id:eventId,related_event_ids:[eventId],
  source_ids:[sourceId],claim_ids:[claimId],verification_status:scope,content_sensitivity:'public_member_work_or_public_statement_metadata',
  member_year_counted:true,participation_role:role,
  playability:'research_only; choose one show, both only if schedule/leave/tickets allow, eligible goods access, later reports, or skip. No lottery result or member response guaranteed.',
  research_target_tier:(y.generation!==null&&y.generation<=7)||p.cohort_labels.some(x=>/^[1-7]期$/.test(x))?'generation_1_to_7_5_topics':
   p.research_priority_groups?.includes('historical_kami8')?'historical_kami8_8_topics':'historical_member_topic_reference_non_mandatory',
  date_precision:'Source-bounded event date; no continuous membership span inferred.',scope_note:scope};
 members.push(row);memberRows.push(row);
 p.member_event_candidates.push({id,member_id:p.id,member_name_ja:name,event_date:date,topic_group:topic,related_event_id:eventId,kind,
  source_ids:row.source_ids,claim_ids:row.claim_ids,member_year_counted:true,verification_status:scope});add(p.source_ids,sourceId);
 add(y.counted_topic_ids,topic);y.counted_topic_count=y.counted_topic_ids.length;
 y.coverage_status=y.counted_topic_count>=y.required_topic_count?'meets_minimum_topic_target':'below_minimum_no_forced_followup';
 y.assigned_target_status=y.counted_topic_count>=y.required_topic_count?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';
 p.coverage_status_by_year['2019']=y.coverage_status;
 if(!roster.date_evidence.some(x=>x.member_id===p.id&&x.date_value===date&&x.fact_type===factType))
  addFact(name,date,sourceId,factType,scope,date==='2019-07-27'?'2019-07-27同期報道記載の昇格宣布日；連続在籍は推定しない。':'2019-08-17埼玉巡演の同期報道が出演／公開舞台役割を記録；連続在籍は推定しない。');
}
const groups=[
 {id:eventIds.schedule,date:'2019-08-17',known:'2019-07-16',kind:'official_pre_event_two_team_schedule_and_ticket_terms',title:'同一県兩場：Team A 午場／Team K 夜場',
  sourceIds:[sourceIds[0]],claimIx:[0,1],status:'Official pre-event schedule and member-presale terms; no proof of as-run cast, ticket results or individual attendance.',names:[],
  access:{venue_ja:'ウェスタ川越 大ホール',prefecture_ja:'埼玉県',city_ja:'川越市',shows:[
   {team:'Team A',doors:'12:00',start:'13:00',planned_names_ja:teamA},
   {team:'Team K',doors:'17:00',start:'18:00',planned_names_ja:plannedK}],
   ticket_price_yen:6800,member_presale:{memberships:['AKB48 Mobile','二本柱の会'],opens:'2019-07-17T10:00',closes:'2019-07-21T10:00',
    result_from:'2019-07-23T17:00',first_come:false,oversubscribed_method:'lottery',odds:'unknown'},
   ticket_limits:{reserved_or_seated_max_per_application:2,family_min_per_application:2,family_max_per_application:4,
    seated_ticket_must_remain_seated:true,preschool_children_allowed:false},later_sale_routes:'unknown',individual_outcome:'unknown'}},
 {id:eventIds.teamA,date:'2019-08-17',known:'2019-08-21',kind:'completed_team_performance_as_reported_by_contemporaneous_media',
  title:'Team A 埼玉在地段落與コバトンぬいぐるみ',sourceIds:[sourceIds[1],sourceIds[2]],claimIx:[2,3],
  status:'TRENVE reports the completed daytime stage and opening act. Named cast/segments are media-attributed, not official attendance records.',names:[...teamA,...aOpening],
  access:{venue_ja:'ウェスタ川越 大ホール',show:'daytime',start:'13:00',reported_end:'15:15',reported_cast_ja:teamA,reported_opening_act_ja:aOpening,
   reported_hometown_unit_ja:['向井地美音','篠崎彩奈'],reported_unit_song_ja:'スキャンダラスに行こう！',mascot_ja:'コバトン',
   gift_distribution_to_audience_as_reported:true,official_complete_as_run_cast:'not located'}},
 {id:eventIds.teamK,date:'2019-08-17',known:'2019-08-21',kind:'completed_team_performance_as_reported_by_contemporaneous_media',
  title:'Team K 夜場：新昇格成員中段加入與埼玉選抜',sourceIds:[sourceIds[1],sourceIds[2]],claimIx:[2,5],
  status:'TRENVE reports named night cast/openers; ENCOUNT reports newly promoted members join from「RESET」. No source explains every difference with the earlier planned list.',names:[...teamK,...kOpening],
  access:{venue_ja:'ウェスタ川越 大ホール',show:'night',start:'18:00',reported_end:'20:15',reported_cast_ja:teamK,
   reported_opening_act_and_mc_ja:kOpening,official_planned_team_k_names_ja:plannedK,planned_vs_reported_difference:['岡田梨奈','小林蘭','寺田美咲'],
   difference_note:'7/16 plan names 寺田美咲 and not 岡田梨奈／小林蘭; a 7/27 notice says the latter will appear and a later report names them on stage. Reason for every difference unknown.',
   reportedly_joined_from_song_ja:'RESET',reported_joining_song_position:5,saitama_unit_members_ja:['岡田梨奈','安田叶','矢作萌夏','湯本亜美'],
   saitama_unit_song_ja:'波乗りかき氷',yahagi_reported_upcoming_center:'サステナブル',
   yahagi_public_local_comment:'TRENVE paraphrases public remarks about performing in Saitama and green penlights.',official_complete_as_run_cast:'not located'}},
 {id:eventIds.promotion,date:'2019-07-27',known:'2019-07-27',kind:'reported_regular_member_promotion_and_team_assignment',
  title:'岡田梨奈與小林蘭昇格為Team K正規成員',sourceIds:[sourceIds[3]],claimIx:[4],
  status:'Sponichi reports a Team K theater announcement and the effective date. It also reports planned participation in the August 17 tour.',names:['岡田梨奈','小林蘭'],
  access:{announcement_venue_ja:'AKB48劇場',effective_date:'2019-07-27',assigned_team:'Team K',announced_tour_appearance_date:'2019-08-17',
   promoted_from:'研究生',okada_reported_birthday_date:'2019-07-27',continuous_member_interval:'not established by this event'}},
 {id:eventIds.goods,date:'2019-08-17',known:'2019-08-15',kind:'official_merchandise_notice_and_time_gated_sales_access',
  title:'個別推し商品與隨機生写真：可選擇消費支線',sourceIds:[sourceIds[4]],claimIx:[6],
  status:'Official pre-event merchandise terms only; no proof of stock, purchase, or promotion result.',names:[],
  access:{notice_date:'2019-08-15',venue_ja:'ウェスタ川越 大ホール 2階特設物販エリア',
   ticket_required_during_in_venue_opening_windows:'ticket for corresponding show',
   ticketless_purchase:'notice says ticketless visitors may purchase during eligible sales windows',after_show_availability:'some goods only',
   individual_push_goods:{design_count_each:98,items:['推しアクリルバッジ','推しバルーンキーホルダー','推しBIGうちわ']},
   random_photo_set:{photos_per_set:5,price_yen:1050,sets_per_item_per_transaction_max:10,random_selection:true},
   exact_sale_windows:'not available in retrieved article text',stock_sales_purchases_and_promotion_outcomes:'unknown'}}
];
for(const g of groups){must(!events.some(x=>x.id===g.id),'Duplicate H450 group event '+g.id);
 events.push({id:g.id,generation:null,member_ids:g.names.map(n=>byName.get(n)?.id).filter(Boolean),member_names_ja:g.names,event_date:g.date,
  known_since:g.known,kind:g.kind,title:g.title,source_ids:g.sourceIds,claim_ids:g.claimIx.map(i=>claimIds[i]),verification_status:g.status,
  actual_attendance:'unknown',playability:'research_only; region, age, travel, shift, leave, membership, budget, ticket draw and player attendance remain conditional. Preserve one-show, both-if-feasible, miss, skip and later-discovery routes.',
  access:g.access,scope_note:'Official schedule, ticket terms, reported completed stages, dated promotion notice and goods terms are separate evidence states.'});}
for(const n of teamA)addRole(n,topics.teamA,eventIds.teamA,'named_member_role_in_reported_team_a_daytime_show','TRENVE names this member in its daytime Team A cast.',sourceIds[1],claimIds[2]);
for(const n of aOpening)addRole(n,topics.teamAOpening,eventIds.teamA,'named_member_opening_act_role_in_reported_team_a_show','TRENVE names this member in the reported Team A opening act.',sourceIds[1],claimIds[2]);
for(const n of ['篠崎彩奈','向井地美音'])addRole(n,topics.teamALocal,eventIds.teamA,'named_member_role_in_reported_hometown_segment','TRENVE attributes the local remarks and unit/コバトン segment to this pair.',sourceIds[1],claimIds[3]);
for(const n of teamK)addRole(n,topics.teamK,eventIds.teamK,'named_member_role_in_reported_team_k_night_show','TRENVE names this member in its reported Team K cast.',sourceIds[1],claimIds[2]);
for(const n of kOpening)addRole(n,topics.teamKOpening,eventIds.teamK,'named_member_opening_act_and_mc_role_in_reported_team_k_show','TRENVE names this member in the Team K opening act/MC.',sourceIds[1],claimIds[2]);
for(const n of ['岡田梨奈','安田叶','矢作萌夏','湯本亜美'])addRole(n,topics.teamKLocal,eventIds.teamK,'named_member_role_in_reported_saitama_selection_unit','TRENVE names this member in the Saitama unit performing「波乗りかき氷」.',sourceIds[1],claimIds[5]);
for(const n of ['岡田梨奈','小林蘭'])addRole(n,topics.promotion,eventIds.promotion,'named_member_regular_promotion_and_team_k_assignment',
 'Sponichi reports this member was announced as a regular Team K member effective July 27 and planned for the August 17 tour.',sourceIds[3],claimIds[4],
 '2019-07-27','2019-07-27','date_specific_member_promotion_announcement_and_team_assignment');
addRole('岡田梨奈',topics.okadaStatement,eventIds.promotion,'member_named_in_attributed_public_promotion_statement',
 'Sponichi attributes a public statement to Okada at the promotion announcement.',sourceIds[3],claimIds[4],
 '2019-07-27','2019-07-27','date_specific_member_public_statement_at_promotion_announcement');
addRole('矢作萌夏',topics.yahagiLocal,eventIds.teamK,'member_named_in_reported_local_tour_and_upcoming_center_statement',
 'TRENVE names Yahagi as the upcoming「サステナブル」Center and paraphrases her public Saitama-stage remarks.',sourceIds[1],claimIds[5]);

coverage.member_years.sort((a,b)=>a.year-b.year||a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records=coverage.members.length;coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows=members.length;coverage.counts.verified_member_year_denominator=null;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
roster.date_evidence.sort((a,b)=>a.date_value.localeCompare(b.date_value)||a.member_id.localeCompare(b.member_id));
roster.counts.member_date_evidence_facts=roster.date_evidence.length;roster.counts.known_date_presence_member_year_records=coverage.member_years.length;
roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;coverage.updated_at='2026-11-17';roster.updated_at='2026-11-17';matrix.date='2026-11-17';
const sourceCheck='requireValue('+JSON.stringify(sourceIds)+".every(id=>sources.some(x=>x.id===id))&&Array.from({length:7},(_,i)=>'AKB15-C'+(1939+i)).every(id=>claims.some(x=>x.id===id)),'H450 sources and claims exist.');";
const h450Check=[
 "check('H450 keeps Saitama team plan, reported performances, promotion and access distinct',()=>{",
 " const row=historyMatrix.rows.find(x=>x.id==='H450'),schedule=groupEvents.find(x=>x.id==='akb-2019-national-tour-saitama-scheduled-team-choice-and-ticket-terms'),teamAEvent=groupEvents.find(x=>x.id==='akb-2019-national-tour-saitama-team-a-performance-as-reported'),teamKEvent=groupEvents.find(x=>x.id==='akb-2019-national-tour-saitama-team-k-performance-as-reported'),promotion=groupEvents.find(x=>x.id==='akb-2019-team-k-okada-kobayashi-promotion-and-tour-assignment'),goods=groupEvents.find(x=>x.id==='akb-2019-national-tour-saitama-goods-and-photo-sales-access'),topicRows=memberEvents.filter(x=>x.id.includes('h450-saitama-')),report=readFileSync(resolve(root,'docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md'),'utf8');",
 " "+sourceCheck,
 " requireValue(schedule?.event_date==='2019-08-17'&&schedule.access.shows[0].team==='Team A'&&schedule.access.shows[0].start==='13:00'&&schedule.access.shows[1].team==='Team K'&&schedule.access.shows[1].start==='18:00'&&schedule.access.ticket_price_yen===6800&&schedule.access.member_presale.oversubscribed_method==='lottery'&&schedule.access.member_presale.odds==='unknown','H450 preserves team choice, ticket terms and unknown odds.');",
 " requireValue(schedule.access.shows[1].planned_names_ja.includes('寺田美咲')&&!schedule.access.shows[1].planned_names_ja.includes('岡田梨奈')&&!schedule.access.shows[1].planned_names_ja.includes('小林蘭')&&teamKEvent?.member_names_ja.includes('岡田梨奈')&&teamKEvent.member_names_ja.includes('小林蘭')&&teamKEvent.access.reportedly_joined_from_song_ja==='RESET'&&teamKEvent.access.reported_joining_song_position===5,'H450 keeps plan separate from later reported roster and entry point.');",
 " requireValue(teamAEvent?.member_names_ja.length===20&&teamAEvent.access.reported_hometown_unit_ja.join('、')==='向井地美音、篠崎彩奈'&&teamAEvent.access.mascot_ja==='コバトン'&&teamKEvent.access.saitama_unit_members_ja.length===4&&promotion?.event_date==='2019-07-27'&&promotion.access.effective_date==='2019-07-27'&&promotion.access.continuous_member_interval==='not established by this event','H450 preserves local scenes and promotion date boundary.');",
 " requireValue(goods?.access.random_photo_set.photos_per_set===5&&goods.access.random_photo_set.price_yen===1050&&goods.access.ticketless_purchase.includes('may purchase')&&goods.access.stock_sales_purchases_and_promotion_outcomes==='unknown'&&goods.access.ticket_required_during_in_venue_opening_windows.includes('corresponding show'),'H450 keeps goods access optional and results unknown.');",
 " requireValue(topicRows.length===51&&topicRows.filter(x=>x.event_date==='2019-08-17').length===48&&topicRows.filter(x=>x.event_date==='2019-07-27').length===3&&memberRosterRegister.date_evidence.length>=3204+44&&coverageRaw.member_years.length>=1197&&coverageRaw.members.length===421,'H450 adds 51 member topics, 44 dated facts and no identities.');",
 " requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&row.claim_ids.length===7&&historyMatrix.counts.rows===438&&historyMatrix.counts.checks===437&&historyMatrix.counts.gap===420&&researchSummary.latest_research_batch==='H450'&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&report.includes('名單每一處變動')&&report.includes('未接入runtime'),'H450 remains research-only and preserves evidence/frozen runtime boundary.');",
 "});"
].join('\n');
must(validator.includes("check('H449 separates Hiroshima as-run testimony"),'H449 validator anchor missing.');
validator=validator.replace("check('H449 separates Hiroshima as-run testimony",h450Check+"\n\ncheck('H449 separates Hiroshima as-run testimony");
validator=validator.replaceAll('memberRosterRegister.date_evidence.length===3204','memberRosterRegister.date_evidence.length>=3204');
validator=validator.replaceAll('coverageRaw.member_years.length===1197','coverageRaw.member_years.length>=1197');
validator=validator.replaceAll('coverage.member_years.length===1197','coverage.member_years.length>=1197');
validator=validator.replace(
  "minegishi2019?.counted_topic_count === 2 && minegishi2019?.counted_topic_ids.includes('akb48_2019_sashihara_graduation_concert_public_roles')",
  "minegishi2019?.counted_topic_count >= 3 && minegishi2019?.counted_topic_ids.includes('akb48_2019_sashihara_graduation_concert_public_roles') && minegishi2019?.counted_topic_ids.includes('akb48_2019_saitama_team_k_tour_performance')");
validator=validator.replace(
  "minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 2",
  "minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 3 && minegishiYears.find((row) => row.year === 2019)?.counted_topic_ids.includes('akb48_2019_saitama_team_k_tour_performance')");
validator=validator.replace('historyMatrix.counts.rows===437&&historyMatrix.counts.checks===436&&historyMatrix.counts.gap===419','historyMatrix.counts.rows>=437&&historyMatrix.counts.checks>=436&&historyMatrix.counts.gap>=419');
validator=validator.replaceAll("researchSummary.latest_research_batch==='H449'","['H449','H450'].includes(researchSummary.latest_research_batch)");
validator=validator.replace(/'H449'(?=\]\.includes\(researchSummary\.latest_research_batch\))/g,"'H449','H450'");
must(validator.includes("check('H450 keeps Saitama team plan")&&validator.includes("'H449','H450'"),'H450 validator assertion or whitelist missing.');

const addedEventCount=groups.length,updated=[...updatedYears].sort((a,b)=>a.localeCompare(b,'ja'));
const batchNote='H450 researches the 2019-08-17 Saitama double show: official Team A daytime / Team K evening plan and member-presale lottery; later media reports of performances, opening acts and local segments; July 27 promotion of 岡田梨奈 and 小林蘭; and optional goods access. Five sources, seven claims, five group rows, '+memberRows.length+' member-topic rows, '+newYears.length+' new dated 2019 point-years, '+updated.length+' updated years, '+dateFacts.length+' date facts, zero identities. Planned and later reported Team K rosters differ; reasons, odds, individual access, stock and purchases remain unknown. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
const namesForReport=teamA.concat(aOpening,teamK,kOpening).join('、');
const matrixRow={id:'H450',subject:'2019-08-17埼玉巡演：Team A 午場、Team K 夜場與在地記憶',year_range:'2019-07-16 to 2019-08-25',
 claim_ids:claimIds,claim_source:f.claims,
 research_status:'Five sources / seven claims / five group rows. Official 7/16 notice gives schedule, prices, member-presale terms and planned lineups; TRENVE/ENCOUNT report completed team stages and local segments; Sponichi records 7/27 promotions; official 8/15 notice records optional goods access. The planned Team K list and later report differ. Adds 51 member rows: 41 cast/opening roles, six local roles, two promotions, one attributed statement and one Yahagi public segment; '+newYears.length+' new 2019 point-years, '+updated.length+' updated years, 44 date facts, no identities.',
 runtime_status:'gap',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,
 acceptance_contract:'Keep the 7/16 planned schedule and team-marketing copy separate from later media-reported stage, the 7/27 promotion effective date and 8/17 participation, and 8/15 goods terms. Team K planned names include 寺田美咲; later reports name 岡田梨奈 and 小林蘭, and do not explain all list differences. Do not infer ticket odds, later sale routes, official complete as-run cast, ticketless access during ticket-gated windows, stock, purchase, promotion outcome, personal attendance or universal audience reactions. Player routes may select one show, both if feasible, miss the presale, skip goods, follow reports later, or not attend. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
 evidence:[...sourceIds.map(x=>f.sources+'#'+x),...claimIds.map(x=>f.claims+'#'+x),...Object.values(eventIds).map(x=>f.events+'#'+x),
 f.members+'#H450 '+memberRows.length+' member-topic rows',c+'member-year-coverage.json#source-supported 2019 point-years',c+'member-roster-register.json#44 date facts'],
 note:'Unknown: complete official as-run cast, reasons for every roster difference, ticket demand/odds, public later-sale route, player attendance, exact full goods sale windows, stock/sales and purchase-linked promotion outcomes, and complete 2019 member-year denominator.'};
matrix.rows.unshift(matrixRow);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;
Object.assign(summary,{sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,
 known_verified_member_year_records:coverage.member_years.length,verified_member_year_denominator:null,history_matrix_rows:matrix.counts.rows,
 history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,history_matrix_partial_mechanism:matrix.counts.partial_mechanism,
 history_matrix_reference_study_only:matrix.counts.reference_study_only,history_matrix_full:matrix.counts.fully_verified_contracts,
 member_date_evidence_facts:roster.date_evidence.length,latest_research_batch:'H450',latest_research_batch_date:'2026-11-17',
 latest_batch_sources_added:5,latest_batch_claims_added:7,latest_batch_group_events_added:addedEventCount,latest_batch_group_events_updated:0,
 latest_batch_member_event_rows_added:memberRows.length,latest_batch_member_event_candidates_added:memberRows.length,
 latest_batch_member_event_candidates_updated:0,latest_batch_member_years_added:newYears.length,latest_batch_new_member_years:newYears.length,
 latest_batch_member_years_updated:updated.length,latest_batch_identity_records_added:0,latest_batch_identities_added:0,
 latest_batch_date_presence_facts_added:dateFacts.length,latest_batch_date_evidence_facts_added:dateFacts.length,
 latest_batch_date_evidence_rows_added:dateFacts.length,latest_batch_runtime_changed:false,latest_batch_runtime_changes:0,
 latest_batch_completed_member_topics:memberRows.length,latest_batch_completed_member_topic_names:namesForReport+
 '；篠崎彩奈、向井地美音；岡田梨奈、安田叶、矢作萌夏、湯本亜美；岡田梨奈、小林蘭；岡田梨奈；矢作萌夏',
 latest_batch_topic_counts:{[topics.teamA]:teamA.length,[topics.teamAOpening]:aOpening.length,[topics.teamALocal]:2,
 [topics.teamK]:teamK.length,[topics.teamKOpening]:kOpening.length,[topics.teamKLocal]:4,[topics.promotion]:2,
 [topics.okadaStatement]:1,[topics.yahagiLocal]:1},latest_batch_member_event_candidates_counted:memberRows.length,
 latest_batch_member_event_candidates_count:memberRows.length,latest_batch_non_counted_selection_candidates:0,
 latest_batch_scheduled_only_member_candidates:0,latest_batch_note:batchNote,latest_batch_source_note:batchNote,
 latest_research_batch_note:batchNote,latest_batch:batchNote,latest_batch_member_year_names_added:newYears.join('、'),
 latest_batch_member_year_names_updated:updated.join('、'),
 latest_research_validator_result:{command:'node scripts/validate-r15-research.mjs',passed:null,failed:null,
  scope:'pending H450 research-data and frozen-v0.11 integrity checks; not gameplay'}});
summary.latest_batch_counts={sources:5,claims:7,group_events_added:5,group_events_updated:0,member_event_rows_added:memberRows.length,
 member_event_candidates_added:memberRows.length,member_event_candidates_updated:0,member_event_candidates_counted:memberRows.length,
 member_years_added:newYears.length,member_years_updated:updated.length,identities_added:0,date_presence_facts_added:dateFacts.length,
 date_evidence_rows_added:dateFacts.length,date_facts_enriched:0,matrix_rows_added:1,annual_topic_counts_added:memberRows.length};
summary.latest_research_batch_counts=summary.latest_batch_counts;
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:coverage.counts.known_verified_member_year_records,
 member_years_meeting_assigned_topic_target:coverage.counts.member_years_meeting_assigned_topic_target,
 member_years_below_assigned_topic_target:coverage.counts.member_years_below_assigned_topic_target,verified_member_year_denominator:null};
const corpus=sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; '+coverage.members.length+' identities / '+coverage.member_years.length+
 ' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap';
const acceptance='5來源／7主張／5個群體事件／'+memberRows.length+'筆成員題材（41筆出演／開場角色、6筆在地段落、2筆昇格、2筆具名發言）；新增'+newYears.length+
 '個人年、更新'+updated.length+'年、'+dateFacts.length+'筆日期presence、0身份。總庫'+corpus+'。research-only；runtime／存檔／replay／凍結v0.11未改。';
const report=[
 '# H450｜2019年埼玉巡演：午場 Team A、夜場 Team K 與在地記憶','',
 '## 證據界線','',
 'AKB48官方7月16日公告的是預定場次、先行票務和預定名單；TRENVE及ENCOUNT在演出後報導兩場舞台內容。媒體報導支持當晚有演出及所述片段，但不是官方逐人完整出席名冊。Team K預告名單列寺田美咲，後來報導名單則列出岡田梨奈、小林蘭而未列寺田；7月27日媒體報導後兩人昇格並安排參加巡演，ENCOUNT又說她們從「RESET」加入。現有來源沒有解釋名單每一處變動，保留兩個時間截面。','',
 '## 一天、兩隊；生活安排決定能到哪一場','',
 '官方把8月17日埼玉場排成白天Team A、晚上Team K，並用不同宣傳語介紹各隊特色。票價6,800円，會員先行採抽選；座席、家庭票、未就學兒童與申請張數各有條款。這些是售票文案，並非對每位成員性格或觀眾偏好的判定。','',
 '2019年才注意巡演的埼玉高校生，可能與同學商量家庭席；週末輪班者可能只申請夜場；從遠方來的舊飯則要同時衡量交通、住宿、休假和兩張票的抽選結果。可以只中一場、兩場、都未中、沒加入會員、錯過先行或決定不申請。官方公告沒有抽選率，也未在這篇公告提供所有後續售票批次，因此不預設任何人能入場。','',
 '## Team A：埼玉地名變成台上記憶','',
 'TRENVE記錄篠崎彩奈談及在家鄉與岡部Team A巡演、父母到場；向井地美音在埼玉使用從小嶋陽菜承接的自我介紹。兩人乘トロッコ演唱「スキャンダラスに行こう！」時，把埼玉縣吉祥物コバトンぬいぐるみ送入觀眾席。這些是同期報導轉述的公開發言和舞台內容，不代表玩家一定收到玩偶或所有人反應一致。','',
 '玩家可能只記得報導裡「コバトン到觀眾席」，也可能因為是本地粉絲而和朋友談起埼玉段落，或多年後才讀到回顧；是否在現場取決於真實入場，而不是角色家鄉標籤。','',
 '## Team K：剛昇格的兩人與「埼玉選抜」','',
 'スポニチ記錄7月27日Team K劇場公演安可宣布岡田梨奈與小林蘭當日起由研究生昇格、所屬Team K，並安排參加8月17日巡演。到演出後，ENCOUNT報導她們於第5曲「RESET」加入。這使昇格公告與實際舞台參與形成一段可回望的時間線；玩家若只看開場，可能未留意交接時點。遲到入場政策在本批未核實。','',
 'TRENVE另記「埼玉選抜」由岡田梨奈、安田叶、矢作萌夏、湯本亜美演出「波乗りかき氷」。同一報導提到矢作為即將發行「サステナブル」的Center，並轉述她談到家鄉演出與綠色應援燈。玩家可留意地方組合、新Center，或只享受當下演出；沒有一種應援方式是正解。','',
 '## 買物是一條可拒絕的支線','',
 '官方物販公告列個人推し壓克力徽章、氣球鎖匙扣及BIG扇等98款個別商品，以及5張1,050円的隨機生写真。場內開場時段須持相應場次門票，終演後只售部分商品；公告亦說無演唱會票者可在合資格時段購物。可讀頁面未提供完整售賣時間表，所以不能推導某玩家能否趕上。玩家可以只買一件、抽一組、先留錢作交通，或完全不消費。商品存貨、售罄和個人結果未知。','',
 '## 成員年度資料','',
 '41名媒體具名的主台出演者／開場者各記錄來源支持的公開工作；另有六筆在地段落角色、兩筆昇格角色、一筆岡田梨奈公開發言及一筆矢作萌夏在地／Center段落。新增的2019點狀人年只代表這些日期證據，不代表完整在籍年份或完整成員分母。','',
 '## 創作路線提案（非史實玩家）','',
 '> 你在川越附近讀書，八月才開始追團。朋友問你想看午場Team A還是夜場Team K。你先查先行會員與家庭席限制，再和家人商量；最後可能只申請一場、抽選未中、當天要打工，或留在家看之後找得到的報導。','',
 '> 你是埼玉出身的回坑粉，讀到「埼玉県から来ました」和コバトン段落才發現家鄉被帶上巡演舞台。你可以把它記在回憶冊、和朋友分享，或者只覺得當晚選曲合口味；系統不要求你感動。','',
 '> 夜班結束後你看到岡田梨奈、小林蘭從「RESET」加入的報導。你原本只熟悉舊歌，卻開始留意最近昇格的成員；也可以不改變原來的推し。','',
 '以上玩家遭遇為依公開證據創作的分支提案，research-only，尚未接入runtime。','',
 '## 驗收','', '驗收待跑。'+acceptance,'',
 '## Sources','',
 '- [AKB48官方：埼玉・神奈川公演先行售票與預定名單（2019-07-16）]('+urls.tickets+')',
 '- [TRENVE：埼玉公演報導與具名舞台內容（2019-08-21）]('+urls.trenve+')',
 '- [ENCOUNT：埼玉兩場演出與Team K昇格成員段落（2019-08-25）]('+urls.encount+')',
 '- [スポニチ：岡田梨奈、小林蘭昇格及公開發言（2019-07-27）]('+urls.sponichi+')',
 '- [AKB48官方：埼玉場商品、生写真與物販規則（2019-08-15）]('+urls.goods+')'
].join('\n');
let progress=read(f.progress);
progress=replaceBetween(progress,'## H449研究批次','## H448研究批次','## H450研究批次\n\n- 驗收待跑。'+acceptance+
 '\n- 分開先行名單、演出後媒體名單與昇格後參演時點；玩家可選一隊、可行時兩場、錯過先行、晚看報導或不消費。\n- 下一步：執行指定研究驗收器並記錄結果，再沿2019時間線查8月20日神奈川場。\n\n## H449研究批次\n\n- H449：4來源／5主張／3個群體事件／21筆成員題材；457/457 PASS；H450接續埼玉巡演。','PROGRESS');
let tasks=read(f.tasks);
tasks=replaceBetween(tasks,'## H449完成／已驗收','## H448完成／已驗收','## H450研究整理／驗收待跑\n\n- [x] '+acceptance+
 '\n- [ ] 執行指定研究驗收器並記錄結果；其後研究2019-08-20神奈川巡演，保留預定／演出後名單差異。\n\n## H449完成／已驗收\n\n- [x] H449：4來源／5主張／3個群體事件／21筆成員題材；457/457 PASS。','TASKS');
let readme=read(f.readme);
readme=replaceBetween(readme,'## 最新研究批次｜H449','\n\n- [x] H442','## 最新研究批次｜H450\n\n- [x] '+acceptance+
 ' 詳見[H450](docs/research/akb-2019-saitama-tour-day-night-team-contrast-h450.md)。\n\n> 驗收待跑。research-only；runtime／存檔／replay／凍結v0.11未改。','README');
let index=read(f.index);must(index.includes('### H449｜'),'RESEARCH_REPORT H449 anchor missing.');
index=index.replace('### H449｜','### H450｜埼玉雙場、Team A／K在地段落與昇格交接\n\n- '+acceptance+'\n\n### H449｜');
let inventory=read(f.inventory);must(inventory.startsWith('# R15 Source Inventory'),'Source inventory header missing.');
const inventoryBlock=['','> H450加入埼玉巡演：官方先行公告給出Team A午場、Team K夜場及抽選票務；TRENVE／ENCOUNT報導演出、開場角色與埼玉段落。スポニチ記錄7月27日岡田梨奈、小林蘭昇格及公開發言。官方物販列個別推し商品、隨機生写真及場內門票限制；完整銷售時間與個人購買未知。預告名單與媒體報導名單差異保留，未推定原因。',
 '| ID | Source | URL | Evidence scope |','|---|---|---|---|',
 '| '+sourceIds[0]+' | AKB48官方：埼玉／神奈川預告名單與先行票務 | '+urls.tickets+' | A_official_schedule_ticket_price_membership_presale_and_lottery |',
 '| '+sourceIds[1]+' | TRENVE：埼玉演出、隊伍舞台及開場者報導 | '+urls.trenve+' | B_contemporaneous_as_run_report_named_cast_stage_roles_and_statements |',
 '| '+sourceIds[2]+' | ENCOUNT：Team K昇格成員入場時點及在地單位報導 | '+urls.encount+' | B_contemporaneous_as_run_report_and_editorial_characterization |',
 '| '+sourceIds[3]+' | スポニチ：岡田梨奈、小林蘭昇格與公開發言 | '+urls.sponichi+' | B_contemporaneous_promotion_announcement_and_attributed_public_statement |',
 '| '+sourceIds[4]+' | AKB48官方：埼玉商品與物販規則 | '+urls.goods+' | A_official_merchandise_access_terms_and_product_metadata |',''].join('\n');
inventory=inventory.replace('# R15 Source Inventory\n','# R15 Source Inventory\n'+inventoryBlock+'\n');
let handoff=read(f.handoff);
handoff=replaceBetween(handoff,'## Latest checkpoint — H449','## Previous checkpoint — H446','## Latest checkpoint — H450\n- '+acceptance+
 '\n- Official plan: Team A 13:00 and Team K 18:00 at ウェスタ川越; 6,800円 member presale, non-first-come lottery, odds unknown. Media after-run reports describe team stages and hometown scenes. The Team K planned and reported lists differ; no cause inferred.\n- 岡田梨奈／小林蘭 promotion announced effective 2019-07-27; later report says they joined Team K from「RESET」. Goods optional; stock and individual purchases unknown.\n- Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: validate H450, then continue to 2019-08-20 Kanagawa.', 'CODEX_HANDOFF');
let debug=read(f.debug);
debug=replaceBetween(debug,'## Current checkpoint — after H449','## Previous checkpoint — after H446','## Current checkpoint — after H450\n- '+acceptance+
 '\n- Added validator assertions for scheduled/reported lineups, promotion date, entry point, ticket terms, local units, goods access and runtime boundary. Validator pending.\n- No runtime implementation or gameplay/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: run designated research validator, record result, then research 2019-08-20 Kanagawa.', 'DEBUG_HANDOFF');
write(f.report,report+'\n');write(f.progress,progress);write(f.tasks,tasks);write(f.readme,readme);write(f.index,index);write(f.inventory,inventory);
write(f.handoff,handoff);write(f.debug,debug);put(f.sources,sources);put(f.claims,claims);put(f.events,events);put(f.members,members);
put(f.coverage,coverage);put(f.roster,roster);put(f.summary,summary);put(f.matrix,matrix);write(f.validator,validator);
console.log(JSON.stringify({batch:'H450',sources_added:5,claims_added:7,group_events_added:groups.length,member_topic_rows_added:memberRows.length,
 new_member_years:newYears.length,existing_member_years_updated:updated.length,date_facts_added:dateFacts.length,identities_added:0,
 matrix:matrix.counts,totals:{sources:sources.length,claims:claims.length,events:events.length,member_rows:members.length,
 identities:coverage.members.length,point_years:coverage.member_years.length,date_facts:roster.date_evidence.length},backup:backupPath,validator:'pending'},null,2));
