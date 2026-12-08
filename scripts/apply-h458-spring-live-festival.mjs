import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  s:'data/research/2026-10-25-akb-milestones/sources.json',
  c:'data/research/2026-10-25-akb-milestones/claims.json',
  e:'data/research/2026-10-25-akb-milestones/events.json',
  m:'data/research/2026-10-25-akb-milestones/member-events.json',
  y:'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  r:'data/research/2026-10-25-member-chronology/member-roster-register.json',
  sum:'output/r15-summary.json', mat:'config/qa/history-interaction-matrix.json',
  val:'scripts/validate-r15-research.mjs',
  report:'docs/research/akb-2019-yokohama-spring-live-festival-stage-routes-and-gyao-echo-h458.md',
  readme:'README.md', progress:'PROGRESS.md', tasks:'TASKS.md', index:'RESEARCH_REPORT.md',
  inv:'SOURCE_INVENTORY.md', handoff:'CODEX_HANDOFF.md', debug:'DEBUG_HANDOFF.md',
};
const B='output/r15/backups/H458-2026-11-17-preapply';
const S=(n)=>'AKB15-S'+(1927+n), C=(n)=>'AKB15-C'+(2013+n);
const E=[
 'akb-2019-spring-live-festival-announced',
 'akb-2019-spring-live-festival-ticket-routes',
 'akb-2019-spring-live-festival-stage-a-rule-and-booths',
 'akb-2019-spring-live-festival-gyao-stream-and-poll',
 'akb-2019-spring-live-festival-five-stage-as-run',
 'akb-2019-spring-live-festival-team8-and-akb-main-stage',
 'akb-2019-spring-live-festival-units-and-mako-graduation',
 'akb-2019-spring-live-festival-hkt-stage-before-sashihara-graduation',
 'akb-2019-gyao-selection-hkt-win-and-follow-up-program',
];
const T='akb48_2019_yokohama_spring_live_festival';
const read=(p)=>readFileSync(resolve(root,p),'utf8');
const j=(p)=>JSON.parse(read(p));
const put=(p,x)=>writeFileSync(resolve(root,p),JSON.stringify(x,null,2)+'\n','utf8');
const txt=(p,x)=>writeFileSync(resolve(root,p),x,'utf8');
const must=(x,msg)=>{if(!x)throw new Error(msg)};
const add=(a,x)=>{if(!a.includes(x))a.push(x)};
const replace=(s,a,b,label)=>{must(s.includes(a),label+' anchor missing');return s.replace(a,b)};

const sources=j(P.s),claims=j(P.c),events=j(P.e),members=j(P.m),coverage=j(P.y),roster=j(P.r),summary=j(P.sum),matrix=j(P.mat);
must(summary.latest_research_batch==='H457'&&summary.sources===1924&&summary.claims===2005&&summary.group_event_research_rows===1478&&summary.member_event_candidates===5168&&summary.research_validation_passed===465&&summary.research_validation_failed===0,'H458 requires validated H457 baseline.');
must(coverage.members.length===421&&coverage.member_years.length===1247&&roster.date_evidence.length===3425&&matrix.counts.rows===445&&matrix.counts.checks===444&&matrix.counts.gap===427,'H458 baseline totals mismatch.');
must(!matrix.rows.some(x=>x.id==='H458')&&!existsSync(resolve(root,P.report))&&!Array.from({length:11},(_,i)=>sources.some(x=>x.id===S(i))).some(Boolean)&&!Array.from({length:15},(_,i)=>claims.some(x=>x.id===C(i))).some(Boolean)&&!E.some(id=>events.some(x=>x.id===id)),'H458 appears partially applied.');
if(!existsSync(resolve(root,B))){
 mkdirSync(resolve(root,B),{recursive:true});
 for(const p of Object.values(P).filter(x=>x!==P.report)){
  const dst=resolve(root,B,p);mkdirSync(dirname(dst),{recursive:true});copyFileSync(resolve(root,p),dst);
 }
}else for(const p of Object.values(P).filter(x=>x!==P.report))must(existsSync(resolve(root,B,p)),'Incomplete H458 backup: '+p);

const urls=[
 'https://www.akb48.co.jp/news/detailpage/33924606',
 'https://www.hkt48.jp/news/2019/03/6137',
 'https://www.akb48.co.jp/news/detailpage/34421577',
 'https://org.akb48.co.jp/news/detailpage/34735481',
 'https://www.akb48.co.jp/news/detailpage/34753716',
 'https://toretame.jp/20190422/',
 'https://trenve.com/music/16484',
 'https://sp.hkt48.jp/qreport_detail?p=411',
 'https://www.saitama-np.co.jp/index.php/articles/1099/postDetail',
 'https://thetv.jp/news/detail/190761/',
 'https://www.hkt48.jp/news/2019/04/6211',
];
const sourceRows=[
 ['AKB48官方：春のLIVEフェス開催公告與多舞台路線','2019-03-12','A_official_event_announcement_search_indexed','Search index returned announcement text; direct request returned 503. Several stages and player-built routes were announced.','AKB48 official page; indexed text.'],
 ['HKT48官方：春フェス與指原莉乃畢業演唱會分日售票','2019-03-28','A_official_ticket_notice_directly_opened','Directly opened: stages A–E, planned 13:00–19:00, ¥9,800 arena / ¥7,800 stand, seat constraints, weather rule and separate next-day concert.','HKT48 official news.'],
 ['AKB48官方：Stage A手機攝影、標籤及遊戲攤位更新','2019-04-08','A_official_late_event_rule_update_search_indexed','Full text in search index; direct request returned 503. Stage A mobile photos allowed, hashtag goal, gate and booth schedule. Actual trend outcome unknown.','AKB48 official page; indexed text.'],
 ['AKB48官方：春フェス最終售票公告','2019-04-12','A_official_final_ticket_notice_search_indexed','Search index reports arena sold out, stand seats ¥7,800 still on sale at this snapshot.','AKB48 official page; indexed text.'],
 ['AKB48官方：GYAO!配信與六團問卷公告','2019-04-26','A_official_stream_and_poll_announcement_search_indexed','Full text in search index; direct request returned 503. Promotes all-stage stream, app survey and a later group programme.','AKB48 official page; indexed text.'],
 ['GYAO!配信公司稿再刊：App頻道、18人與問卷細節','2019-04-22','B_distributor_release_republished_directly_opened','Directly opened: app only, full Stage A and partial B–E, channels A/B/C or A/D/E, 18 members and approximate poll time.','Toretame republication of GYAO/Yahoo release.'],
 ['TRENVE：春フェス當日多舞台及具名演出報導','2019-04-29','B_contemporaneous_as_run_report','Directly opened: five stages, reported rain/cold, named Team 8 and AKB main rosters, units, Mako ceremony and reported 19:30 end.','TRENVE contemporaneous event report.'],
 ['HKT48 Mobile：春フェス部分HKT舞台紀錄預覽',null,'A_official_hkt_mobile_partial_report','Directly opened preview confirms event and some HKT roles; complete article detail restricted.','HKT48 Mobile official report preview.'],
 ['埼玉新聞：春フェス天候與地方參與報道','2019-04-28','B_regional_contemporaneous_report_search_indexed','Search-index excerpt reports cold drizzle, easing after 17:30 and regional members; no complete roster inferred.','埼玉新聞; indexed excerpt.'],
 ['ザテレビジョン：HKT勝出GYAO!對決及後續節目','2019-05-27','B_contemporaneous_followup_and_program_schedule','Directly opened: HKT win reported; special programme listed for May 27–July 31.','WEBザテレビジョン.'],
 ['HKT48官方：GYAO!直播及選拔問卷鏡像公告','2019-04-26','A_official_mirror_announcement_search_indexed','Search-indexed official mirror confirms the GYAO! stream and contest notice.','HKT48 official page; indexed excerpt.'],
];
const ns=sourceRows.map((x,i)=>({id:S(i),title:x[0],url:urls[i],published_at:x[1],publication_date_status:x[1]?'Page date / official notice date.':'Publication date not shown in accessible preview.',retrieved_at:'2026-11-17',retrieval_status:x[2]+'; '+x[3],source_level:x[2],observed_via:x[4],content_sensitivity:'public_group_event_and_member_work_metadata',rights_status:'Metadata and limited factual paraphrase only; no full articles, photos, video, music, scripts or lyrics copied.',claims:[]}));
const claimDefs=[
 ['3月12日官方宣布4月27日在横浜スタジアム舉辦春季Live Festival，以多舞台和依興趣規劃路線作為活動設計；可以移動、看螢幕或到攤位，但不表示任何觀眾完成所有舞台。',[0],'2019-04-27','2019-03-12','day','official_event_announcement_indexed','公告描述計劃，不證明個別觀看或到場。'],
 ['4月27日春フェス與4月28日指原莉乃畢業演唱會是分日、分開申請的活動。春フェスアリーナ指定席¥9,800、スタンド自由席¥7,800；アリーナ可移到スタンド，反之不可。票務頁寫雨天決行、荒天中止，當時一般規則禁拍照、錄音、錄影。',[1],'2019-04-27/2019-04-28','2019-03-28','two_day_ticket_notice','official_ticket_terms_directly_opened','價錢及席位是公告條款；無推定購票、得票或到場。'],
 ['4月8日官方改為Stage A全時段可用手機／智慧手機攝影，並鼓勵使用#春フェスＡＫＢ，目標挑戰趨勢第1位。這是後續規則更新和目標，不是已達成排名；許可不外推其他舞台或相機。',[2],'2019-04-27','2019-04-08','day','official_late_rule_update_indexed','實際標籤排名unknown。'],
 ['同一官方更新公告有輪投、射的等分段遊戲和通過後雙人合照獎勵，並預告Team 8、Sucheese、栄6期生入口迎賓。費用、名額、成功率及玩家實際遇見對象unknown。',[2],'2019-04-27','2019-04-08','day','official_game_booth_and_greeting_schedule_indexed','獎勵是條件式公告，並非保證互動。'],
 ['4月12日官方最終售票索引報道アリーナ售罄、スタンド自由席¥7,800仍售；這是單一時間點快照，不代表當天庫存或個人購得。',[3],'2019-04-27','2019-04-12','day','official_final_sale_snapshot_indexed','後續售票狀況及個人接觸unknown。'],
 ['GYAO!官方用「全ステージ生配信」宣傳直播與app問卷；詳細發行稿說Stage A全場、Stage B–E部分中繼。保留宣傳總述與執行細節的來源層級，不寫成五舞台全時段直播。',[4,10,5],'2019-04-27','2019-04-26','day','official_promotion_with_distributor_details','跨境可用及個人收看unknown。'],
 ['GYAO!詳細發行稿列App限定的兩組頻道：1為A/B/C，2為A/D/E；18名選拔由六個國內團體各三人組成，演唱「ファースト・ラビット」，預計約19:10由現場與App觀眾問卷選出勝出團，獲後續節目。',[5,4],'2019-04-27','2019-04-22','day','distributor_release_cross_checked_officially','選出的是團體，不是個人名次或私人回應。'],
 ['TRENVE 4月29日記錄4月27日活動五舞台並行、觀眾移動、雨和偏冷及攤位；官方原定13:00–19:00，TRENVE列實演至19:30，時間差分開保留。沒有完整驗票數或觀眾統計。',[1,6,8],'2019-04-27','2019-04-28','day','planned_and_as_run_reports_separated','天候為媒體描述，不代表所有觀眾體感。'],
 ['TRENVE列Team 8於Stage A 13:00–13:30開場，具名坂口渚沙、横山結衣、谷川聖、佐藤七海、佐藤朱、岡部麟、小栗有以、小田えりな、歌田初夏、永野芹佳、太田奈緒、大西桃香、清水麻璃亜、下尾みう、行天優莉奈、倉野尾成美16人。',[6],'2019-04-27','2019-04-29','day','contemporaneous_reported_team8_roster','按報道舞台角色計共享題材；不推每首歌個別參與。'],
 ['TRENVE列AKB48「27日選抜」16人夜段及小嶋真子畢業典禮：小嶋真子、岩立沙穂、岡田奈々、岡部麟、小栗有以、柏木由紀、加藤玲奈、倉野尾成美、込山榛香、福岡聖菜、峯岸みなみ、宮崎美穂、向井地美音、村山彩希、山内瑞葵、横山由依。',[6],'2019-04-27','2019-04-29','day','contemporaneous_reported_main_stage_roster','不延伸至未列出成員或每首歌的完整名單。'],
 ['同期報道描述ゆうなぁ、Sucheese、栄6期生、火の国熊本三銃士、てんとうむChu！；後者據報自2016年11月後重演。小嶋真子畢業典禮含「桜の木になろう」個人演出，畢業生西野未姫以OG客串。媒體形容不等於私人關係，西野不計現役年。',[6,7],'2019-04-27','2019-04-29','day','contemporaneous_unit_and_graduation_report','西野未姫僅留前成員公開記憶，不延長在籍。'],
 ['TRENVE列指原莉乃在4月27日HKT48 Stage A 16:45–17:15名單；官方售票另列4月28日畢業演唱會。兩日是不同節點與票務。',[1,6],'2019-04-27/2019-04-28','2019-04-29','two_day_context','official_schedule_and_contemporaneous_stage_roster','4月28日既有研究不重複新建。'],
 ['後續報道確認HKT48所屬GYAO!選抜勝出4月27日對決，特別節目「HKT48の『こんな番組いかがですか？』」於5月27日至7月31日在GYAO!配信。這是延後回響，不代表每位觀眾投票或觀看。',[9],'2019-05-27/2019-07-31','2019-05-27','distribution_window','contemporaneous_followup_and_program_window','個人收視與現在可用性分開。'],
 ['HKT48 Mobile官方活動預覽確認當日部分HKT舞台，包括Sucheese與田中美久出現；全文受限，只作有限交叉核對，並非完整HKT名冊。',[7],'2019-04-27','2019-04-27','day','official_partial_event_report','未提供的姓名與流程不推定。'],
 ['埼玉新聞同期索引報道冷雨、17:30後天氣改善，並以埼玉出身成員作地域切入；不能推為每位觀眾相同體感或玩家出生地。',[8],'2019-04-27','2019-04-28','day','regional_report_search_index_excerpt','單一地方報道，不代表全體。'],
];
for(let i=0;i<claimDefs.length;i++){
 const d=claimDefs[i],row={id:C(i),claim:d[0],source_ids:d[1].map(S),event_date:d[2],known_since:d[3],date_precision:d[4],verification_status:d[5],scope:d[6]};
 must(!claims.some(x=>x.id===row.id),'Duplicate '+row.id);claims.push(row);
 for(const si of row.source_ids)add(ns.find(x=>x.id===si).claims,row.id);
}

const team8=['坂口渚沙','横山結衣','谷川聖','佐藤七海','佐藤朱','岡部麟','小栗有以','小田えりな','歌田初夏','永野芹佳','太田奈緒','大西桃香','清水麻璃亜','下尾みう','行天優莉奈','倉野尾成美'];
const main16=['小嶋真子','岩立沙穂','岡田奈々','岡部麟','小栗有以','柏木由紀','加藤玲奈','倉野尾成美','込山榛香','福岡聖菜','峯岸みなみ','宮崎美穂','向井地美音','村山彩希','山内瑞葵','横山由依'];
const gyao=['千葉恵里','西川怜','横山結衣'],sucheese=['久保怜音','矢作萌夏'];
const active=[...new Set([...team8,...main16,...gyao,...sucheese,'指原莉乃'])];
must(team8.length===16&&main16.length===16&&active.length===34,'H458 AKB roster count mismatch.');
const byName=new Map(coverage.members.map(x=>[x.name_ja,x])),roleMap=new Map();
const setRole=(name,text,claimNumbers)=>{
 const x=roleMap.get(name)||{roles:[],claims:new Set()};x.roles.push(text);claimNumbers.forEach(n=>x.claims.add(n));roleMap.set(name,x);
};
team8.forEach(n=>setRole(n,'Team 8 Stage A開場演出；報道列入16人陣容。',[7,8]));
main16.forEach(n=>setRole(n,'AKB48主舞台報道列出的「27日選抜」。',[7,9]));
gyao.forEach(n=>setRole(n,'GYAO!選抜AKB48代表之一；横山結衣亦列Team 8開場名單。',[6]));
sucheese.forEach(n=>setRole(n,'Sucheese公開單位演出，角色見同期報道。',[10,14]));
setRole('指原莉乃','HKT48 Stage A名單；翌日另有獨立畢業演唱會。',[11]);
const latestYear=(id)=>coverage.member_years.filter(x=>x.member_id===id).sort((a,b)=>b.year-a.year)[0];
const newYears=new Set(),updated=new Set(),newFacts=[],newMemberRows=[];
const target=(p)=>{const m=p.cohort_labels?.map(x=>/^(\d+)期$/.exec(x)).find(Boolean);return m&&Number(m[1])<=7?5:p.research_priority_groups?.includes('historical_kami8')?8:2};
const ensureYear=(p,year)=>{
 let y=coverage.member_years.find(x=>x.member_id===p.id&&x.year===year);
 if(y){updated.add(p.id+'@'+year);return y}
 const prev=latestYear(p.id),template=prev||coverage.member_years.find(x=>x.year===2019);must(template,'No template for '+p.name_ja);
 const required=prev?.required_topic_count||target(p);y=JSON.parse(JSON.stringify(template));
 Object.assign(y,{member_id:p.id,name_ja:p.name_ja,year,interval_source_ids:[],preserved_evidence_record_ids:[],supporting_date_facts:[],id:p.id+'@'+year,counted_topic_count:0,counted_topic_ids:[],reference_topic_count:required,required_topic_count:required,target_is_mandatory:false,generation:prev?.generation??p.canonical_generation??null,cohort_label:p.cohort_labels.join('／'),cohort_labels:p.cohort_labels,coverage_status:'below_minimum_no_forced_followup',assigned_target_status:'below_assigned_target_no_forced_search',assigned_priority_groups:prev?.assigned_priority_groups||[]});
 coverage.member_years.push(y);for(const l of p.cohort_labels){const c=coverage.cohorts.find(x=>x.cohort_label===l);if(c)add(c.member_year_record_ids,y.id)}
 p.coverage_status_by_year||={};p.coverage_status_by_year[String(year)]=y.coverage_status;newYears.add(y.id);return y;
};
const tier=(p)=>{const m=p.cohort_labels?.map(x=>/^(\d+)期$/.exec(x)).find(Boolean);return m&&Number(m[1])<=7?'generation_1_to_7_5_topics':p.research_priority_groups?.includes('historical_kami8')?'historical_kami8_8_topics':'historical_member_topic_reference_non_mandatory'};
const addMember=(name,roles,claimIndexes,counted)=>{
 const p=byName.get(name);must(p,'Missing canonical AKB identity '+name);const y=counted?ensureYear(p,2019):coverage.member_years.find(x=>x.member_id===p.id&&x.year===2019)||null;
 const id='akb15-member-h458-spring-'+p.id.split(':').at(-1);must(!members.some(x=>x.id===id),'Duplicate '+id);
 const cids=[...new Set(claimIndexes.map(C))],sids=[...new Set(cids.flatMap(id=>claimDefs[Number(id.slice('AKB15-C'.length))-2013][1].map(S)))];
 const row={id,generation:y?.generation??p.canonical_generation??null,cohort:p.cohort_labels.join('／'),member_id:p.id,member_name_ja:name,event_date:'2019-04-27',announcement_date:null,known_since:'2019-04-29',kind:counted?'reported_spring_live_festival_public_performance_role':'reported_alumni_guest_appearance_at_graduation_ceremony',topic_group:T,related_event_id:counted?E[5]:E[6],related_event_ids:[counted?E[5]:E[6]],source_ids:sids,claim_ids:cids,verification_status:counted?'Contemporaneous public report names a dated stage role; individual player attendance and viewing remain unknown.':'Former member public guest appearance retained as group history and excluded from active-year counts.',content_sensitivity:'public_member_work_metadata',member_year_counted:counted,participation_role:roles,playability:'research_only; a player may choose one stage, move if practical, use a supported remote route, discover a later report, skip, miss or defer. No fictional private response or guaranteed interaction.',research_target_tier:tier(p),date_precision:'day',scope_note:counted?'One shared public-work topic in the 2019 point-year; not full-year coverage.':'OG appearance does not create active membership or extend an interval.'};
 members.push(row);newMemberRows.push(row);
 if(counted){add(y.counted_topic_ids,T);y.counted_topic_count=y.counted_topic_ids.length;y.coverage_status=y.counted_topic_count>=y.required_topic_count?'meets_minimum_topic_target':'below_minimum_no_forced_followup';y.assigned_target_status=y.counted_topic_count>=y.required_topic_count?'meets_assigned_topic_target':'below_assigned_target_no_forced_search';p.coverage_status_by_year||={};p.coverage_status_by_year['2019']=y.coverage_status;
  const ft='date_specific_member_role_in_akb48_group_spring_live_festival';if(!roster.date_evidence.some(f=>f.member_id===p.id&&f.date_value==='2019-04-27'&&f.fact_type===ft)){const f={member_id:p.id,cohort_label:p.cohort_labels[0],cohort_path_labels:p.cohort_labels,fact_type:ft,date_value:'2019-04-27',date_precision:'day',source_ids:sids,status:'Contemporaneous reported public stage role; not a complete membership-interval boundary.',interpretation:'Supports the dated public-work role only; does not establish full-year activity or player access.'};roster.date_evidence.push(f);newFacts.push(f)}
 }
};
for(const name of active){const r=roleMap.get(name);addMember(name,r.roles.join('；'),[...r.claims],true)}
addMember('西野未姫','同期報道列為OG客串てんとうむChu！公開舞台；不計入2019現役人年。',[10],false);
must(newMemberRows.length===35&&newMemberRows.filter(x=>x.member_year_counted).length===34&&newMemberRows.filter(x=>!x.member_year_counted).length===1&&newYears.size===1&&updated.size===33&&newFacts.length===34,'H458 point-year/date counts mismatch.');

const idsFor=(names)=>names.map(n=>byName.get(n)?.id).filter(Boolean);
const event=(i,date,known,kind,title,sourceNumbers,claimNumbers,names,access,actual,note)=>({
 id:E[i],generation:null,member_ids:idsFor(names),member_names_ja:names,event_date:date,known_since:known,kind,title,
 source_ids:[...new Set(sourceNumbers.map(S))],claim_ids:[...new Set(claimNumbers.map(C))],
 verification_status:'Research-only; official announcement, ticket terms, later update, as-run report and delayed result are distinct.',
 actual_attendance:actual,
 playability:'research_only; routes depend on money, ticket, travel, work/study leave, weather, concurrent stages, device/app access, interest and prior knowledge. Allow one-stage choices, channel tradeoffs, skip, miss, defer, later reports and reconnection; do not guarantee attendance, booth success, overseas access or member response.',
 access,scope_note:note
});
const ne=[
 event(0,'2019-04-27','2019-03-12','official_multi_stage_event_announcement','橫濱春フェス公布：先排路線，還是等更多出演資料？',[0],[0],[],{venue_ja:'横浜スタジアム',format:'multiple stages, group/solo/unit acts and booths',route_options:['move between stages','watch monitors from one place','visit booth areas'],ticket_intake:'2019-03-20'},'Announcement only; no fan attendance established.','Route variety is an organizer plan, not proof a player completes every stage.'),
 event(1,'2019-04-27/2019-04-28','2019-03-28','ticket_and_separate_next_day_concert','兩日兩場活動：票價、席區和假期要分開計',[1],[1,4,11],[],{venue_ja:'横浜スタジアム',ticket_yen:{arena_reserved:9800,stand_free:7800},movement:{arena_to_stand:true,stand_to_arena:false},planned_hours:'2019-04-27 13:00–19:00',weather_policy:'rain_ok; severe_weather_cancel',next_day:{date:'2019-04-28',title:'指原莉乃 卒業コンサート',separate_ticket:true},actual_purchase:'unknown'},'Ticket terms only; no individual purchase or attendance established.','Separate day, ticket, travel and leave gates; no presumed two-day package.'),
 event(2,'2019-04-27','2019-04-08','stage_a_phone_photo_update_and_booth_games','Stage A手機攝影更新與遊戲攤位條件',[2],[2,3,13],[],{photo:{stage:'A',device:'mobile phone/smartphone',hashtag:'#春フェスＡＫＢ',goal:'aim for trend #1; actual result unknown'},game_steps:['ring toss','shooting','one of announced third-stage games'],announced_reward:'two-shot photo if conditions cleared; fee/capacity/success unknown',gate_greetings:['Team 8','Sucheese','栄6期生']},'Announcement plus as-run booth context; no player result known.','Photography update supersedes the earlier general ban only for Stage A mobile devices; no guaranteed member meeting.'),
 event(3,'2019-04-27','2019-04-22','gyao_app_stream_channel_choice_and_poll','直播兩組頻道二選一：A/B/C或A/D/E',[4,5,10],[5,6],['千葉恵里','西川怜','横山結衣'],{app_only:true,promotion:'full stage stream',detail:{A:'all performances',B_to_E:'selected portions',channel1:['A','B','C'],channel2:['A','D','E'],may_change:true},unit:{members:18,three_per_group:true,groups:['AKB48','SKE48','NMB48','HKT48','NGT48','STU48'],song:'ファースト・ラビット',poll:'venue and app viewers',approx_time:'19:10'},overseas:'unknown'},'Stream and poll were announced; individual access/vote unknown.','General promotion and technical schedule stay distinct; each remote bundle has blind spots.'),
 event(4,'2019-04-27','2019-04-29','five_stage_event_as_run','五舞台並行：移動之間亦會錯過另一個時段',[1,6,8],[7,14],active,{stages:['A','B','C','D','E'],planned:'13:00–19:00',reported_end:'19:30',concurrent:true,movement_reported:true,weather:['rain','cool'],reported_local_detail:'cold drizzle reportedly eased after 17:30',attendance:'unknown'},'Event completion reported; individual attendee count and experience unknown.','Weather and stages influence a route but do not force a universal reaction.'),
 event(5,'2019-04-27','2019-04-29','team8_opener_and_akb_main_stage','Team 8開場、AKB主舞台與小嶋真子畢業典禮',[6],[8,9],[...team8,...main16],{team8:{time:'13:00–13:30',names:team8},akb:{time:'18:15–19:30',names:main16},mako:'graduation ceremony reported',song_by_song:'not inferred'},'Named stage roles from contemporary report.','A fan may see an opener and miss the night set, or learn the lineup after the event.'),
 event(6,'2019-04-27','2019-04-29','units_gyao_and_mako_graduation','Unit重聚、GYAO!選抜與畢業舞台',[5,6,7],[6,10,13],['岡田奈々','村山彩希','久保怜音','矢作萌夏','千葉恵里','西川怜','横山結衣','小嶋真子','西野未姫'],{units:['ゆうなぁ','Sucheese','栄6期生','火の国熊本三銃士','てんとうむChu！','GYAO!選抜'],gyaoAkb:gyao,sucheeseAkb:sucheese,mako:'reported graduation ceremony and「桜の木になろう」solo',tentoumchu:'reported revival since 2016-11',nishino:'alumnus guest; not active'},'Public roles attributed to TRENVE; alumni role excluded from active count.','Unit memories can connect differently for old fans, newcomers or people who learn through a later report.'),
 event(7,'2019-04-27/2019-04-28','2019-04-29','hkt_stage_and_sashihara_next_day_concert','指原莉乃於畢業演唱會前一日參與HKT48 Stage A',[1,6],[11],['指原莉乃'],{stage_a:'16:45–17:15',member:'指原莉乃',next_day:'separate 2019-04-28 concert',ticket_and_leave:'separate decision'},'April 27 role reported; April 28 is distinct.','Attend either, both if possible, or neither; no mandatory farewell itinerary.'),
 event(8,'2019-05-27/2019-07-31','2019-05-27','gyao_hkt_win_and_later_program','HKT48勝出後的限定配信窗口',[9],[12],['神志那結衣','坂口理子','運上弘菜','荒巻美咲','小田彩加','坂本愛玲菜','月足天音','松本日向'],{winner:'HKT48 reported winner',program:'HKT48の『こんな番組いかがですか？』',window:{start:'2019-05-27T14:00',end:'2019-07-31T23:59',platform:'GYAO!'}},'Later article reports the outcome and distribution period.','A later entrant can discover the result; program window does not promise permanent replay.'),
];
for(const x of ne){must(!events.some(y=>y.id===x.id),'Duplicate event '+x.id);events.push(x)}

for(const s of ns)sources.push(s);
coverage.member_years.sort((a,b)=>a.year-b.year||a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records=coverage.members.length;
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows=members.length;
coverage.counts.verified_member_year_denominator=null;
coverage.counts.member_years_meeting_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target=coverage.member_years.filter(x=>x.assigned_target_status==='below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline=coverage.member_years.filter(x=>x.counted_topic_count>=2).length;
coverage.updated_at='2026-11-17';
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records=coverage.member_years.length;
roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;roster.updated_at='2026-11-17';
const mr={id:'H458',subject:'2019 AKB48 Group Spring LIVE Festival：橫濱多舞台、票務／直播選擇與GYAO!延後回響',year_range:'2019-03-12 to 2019-07-31',claim_ids:claimDefs.map((_,i)=>C(i)),claim_source:P.c,research_status:'Eleven sources / fifteen claims / nine event rows. Planned 13:00–19:00 and TRENVE reported end at 19:30 remain distinct. Later Stage A mobile-photo rule is separate from the initial general photo ban. GYAO! promotional all-stage language is refined by distributor details: all Stage A plus selected B–E portions via two app channel bundles. Thirty-five member rows: 34 counted shared AKB public-work roles; former member 西野未姫 is a non-counted alum. One new 2019 point-year / 33 updated / 34 date facts / zero identities. Research-only.',runtime_status:'gap',runtime_verified:false,partial_mechanism_verified:false,tested_engine:null,acceptance_contract:'Preserve announcement, ticket, later photo rule, app streams, as-run and delayed result separately. Keep seat restrictions, parallel stages, uncertain booth success, HKT delayed show and alumni boundary. Design future optional paths for one stage, stream channel, route/weather/work conflict, no-spend, missed, deferred and later-discovered memory, but no claim of runtime implementation. No save/replay/frozen v0.11 change.',evidence:[...Array.from({length:11},(_,i)=>P.s+'#'+S(i)),...Array.from({length:15},(_,i)=>P.c+'#'+C(i)),...E.map(x=>P.e+'#'+x),P.m+'#35 H458 rows',P.y+'#1 added / 33 updated point-years',P.r+'#34 date-presence facts'],note:'Unknown: tickets/attendance, later inventory, booth charges/capacity/pass rate, actual hashtag rank, exact gate assignments as-run, individual sightlines/app use/votes/member encounter, overseas access, full minute-by-minute flow and complete member-year denominators.'};
matrix.rows.unshift(mr);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;matrix.counts.runtime_verified_contracts=0;matrix.counts.fully_verified_contracts=0;

const report=[
'# H458｜橫濱春季Live Festival：五舞台之間的一天（research-only）','',
'## 史實整理','',
'- 官方在2019-03-12公布4月27日横浜スタジアム春季Live Festival，介紹多個舞台和自訂路線；售票公告列13:00–19:00、Stage A–E、アリーナ¥9,800、スタンド¥7,800。持アリーナ票可移到スタンド，反向不行；公告寫雨天照常、荒天中止。翌日指原莉乃畢業演唱會是另一活動與票務。',
'- 4月8日更新允許Stage A使用手機／智慧手機拍攝，與先前一般禁拍條款分開。#春フェスＡＫＢ挑戰趨勢第一位是活動目標，不是已驗證結果。官方亦公告遊戲關卡與通過後雙人合照；費用、名額和成功率unknown。',
'- GYAO!官方宣傳「全舞台」直播；詳細發行稿則說Stage A全演出、B–E部分中繼、App限定，並在A/B/C與A/D/E兩組頻道選擇。保留宣傳與技術細節差異，不稱五舞台全時段都能看。',
'- TRENVE同期報導五舞台並行、移動、雨和偏冷、攤位與成員公開工作；官方預定19:00結束，報導列19:30結束，兩個時間並存。報導列Team 8 16人開場、AKB48 16人夜段、小嶋真子畢業典禮，以及ゆうなぁ、Sucheese、てんとうむChu！等Unit。OG西野未姫列為客串，不計現役人年。',
'- TRENVE列指原莉乃於4月27日HKT48舞台，4月28日則是另行售票的畢業演唱會。GYAO!選抜18人由六團各三人組成，唱「ファースト・ラビット」並以App問卷選團；事後報道確認HKT48勝出，5月27日至7月31日配信特別節目。',
'',
'## 玩家遭遇草案（未接入runtime）','',
'### 只挑一段也算完整的一天',
'13:00 Team 8在Stage A開場，其餘舞台各有自己的表演。你可以先守A、看時間移動、在一個位置看螢幕，或者跟同行者約定會合；舞台同時進行，移動就代表放棄另一邊一段。沒有「一輪走遍全部」的預設。',
'',
'### 工作、票價、路程與翌日安排',
'有預算可以考慮兩種席位；能否請假、從哪個縣出發、是否要照顧家人、雨天能否久留，都影響路線。4月28日需再作獨立選擇和安排，不能因為去了27日就視為自動參加翌日畢業演唱會。也可以只讀報道或完全不去，人生不會因而扣分。',
'',
'### 遠端也要取捨',
'若當時裝置和地區服務可用，你在GYAO! App選A/B/C或A/D/E；兩個方案都有A，但側舞台內容不同。也可不直播、只追一個Unit、事後看結果或略過。海外可用性沒有資料，不把跨境接收當保證。',
'',
'### 遊戲攤位的合照不是必中',
'你先看排隊、體力、同行者和剩餘時間，再決定玩輪投／射的等關卡還是走開。官方公告提到成功條件後有雙人合照機會，並沒有證明每人都能玩成或遇上指定成員；不消費、旁觀、錯過都保留為有效分支。',
'',
'### 畢業儀式、Unit與晚來的記憶',
'新飯可以只記得小嶋真子的畢業典禮或一首歌；老飯可把てんとうむChu！重聚連到以前的回憶；輪班而缺席的人可能在後來讀到報道。這些是玩家視角，不把媒體形容延伸成真實私交。西野未姫以OG出現，代表團體記憶而非當年現役選項。',
'',
'### HKT勝出後再接上',
'沒看直播的人仍可能數週後知道HKT48勝出，再選擇在GYAO!節目期間收看；也可能只看一句新聞、窗口過期才發現或不跟進。團體問卷不代表個人粉絲投票，也不保證任何私人回應。',
'',
'## 條件與驗收','',
'- 新增11來源、15主張、9群體事件、35成員列（34計入、1名OG不計）；新增1個2019點狀人年、更新33年、34日期presence、0身份。',
'- 成員列共用已有canonical identity及一個festival topic；逐人來源角色限於具名舞台名單。完整年度覆蓋母數仍unknown。',
'- research-only。沒有改runtime、存檔、replay或凍結v0.11；只以指定研究驗收器檢查研究資料完整性，不能當作實玩。',
'- 尚unknown：實際驗票與玩家出席、4月12日後票況、攤位收費／名額／成功率、標籤排名、當地和海外App資格、每人實際舞台視線、完整逐分鐘實演與全部成員人年分母。'
].join('\n');
txt(P.report,report+'\n');

let val=read(P.val);
val=val.replaceAll("'H457']","'H457','H458']");
val=replace(val,"researchSummary.latest_research_batch==='H457'","['H457','H458'].includes(researchSummary.latest_research_batch)",'H457 current batch');
val=replace(val,'minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 5','minegishiYears.find((row) => row.year === 2019)?.counted_topic_count === 6','Minegishi 2019 count');
val=val.replace('H445 graduation-concert and H457 singing-final roles are separate 2019 topics','H445 graduation-concert, H457 singing-final and H458 spring-festival roles are separate 2019 topics');
const h458=[
"check('H458 preserves spring-festival routes, source layers, member roster and GYAO echo',()=>{",
" const row=historyMatrix.rows.find(x=>x.id==='H458'), ids="+JSON.stringify(E)+", ms=memberEvents.filter(x=>x.id.startsWith('akb15-member-h458-spring-')), counted=ms.filter(x=>x.member_year_counted), alum=ms.find(x=>x.member_name_ja==='西野未姫'), ticket=groupEvents.find(x=>x.id==='"+E[1]+"'), stream=groupEvents.find(x=>x.id==='"+E[3]+"'), actual=groupEvents.find(x=>x.id==='"+E[4]+"'), report=readFileSync(resolve(root,'"+P.report+"'),'utf8');",
" requireValue(Array.from({length:11},(_,i)=>sourceIds.has('AKB15-S'+(1927+i))).every(Boolean)&&Array.from({length:15},(_,i)=>claimIds.has('AKB15-C'+(2013+i))).every(Boolean)&&ids.every(id=>groupEvents.some(x=>x.id===id)),'H458 sources, claims and event rows exist.');",
" requireValue(ms.length===35&&counted.length===34&&!alum.member_year_counted&&new Set(counted.map(x=>x.member_id)).size===34&&counted.every(x=>x.topic_group==='akb48_2019_yokohama_spring_live_festival')&&coverageRaw.member_years.some(x=>x.id==='akb-person:bb28a665f56a@2019')&&memberRosterRegister.date_evidence.filter(x=>x.fact_type==='date_specific_member_role_in_akb48_group_spring_live_festival').length>=34,'H458 counts named active roles once and excludes alum from active-year totals.');",
" requireValue(ticket.access.ticket_yen.arena_reserved===9800&&ticket.access.ticket_yen.stand_free===7800&&ticket.access.movement.arena_to_stand===true&&ticket.access.movement.stand_to_arena===false&&ticket.access.next_day.separate_ticket===true,'H458 preserves ticket, seating and next-day separation.');",
" requireValue(stream.access.detail.channel1.join('/')==='A/B/C'&&stream.access.detail.channel2.join('/')==='A/D/E'&&stream.access.detail.A==='all performances'&&stream.access.detail.B_to_E==='selected portions'&&stream.access.unit.members===18&&stream.access.unit.song==='ファースト・ラビット','H458 retains channel tradeoff and eighteen-member vote.');",
" requireValue(actual.access.stages.join('|')==='A|B|C|D|E'&&actual.access.planned==='13:00–19:00'&&actual.access.reported_end==='19:30'&&actual.access.concurrent===true&&actual.access.attendance==='unknown','H458 keeps schedule/report time and attendance evidence distinct.');",
" requireValue(ms.find(x=>x.member_name_ja==='横山結衣').participation_role.includes('GYAO!選抜')&&groupEvents.find(x=>x.id==='"+E[8]+"').access.winner==='HKT48 reported winner'&&groupEvents.find(x=>x.id==='"+E[8]+"').access.window.end==='2019-07-31T23:59'&&row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&researchSummary.latest_research_batch==='H458'&&researchSummary.latest_batch_runtime_changed===false&&coverageRaw.member_years.length>=1248&&memberRosterRegister.date_evidence.length>=3459&&report.includes('未接入runtime'),'H458 member roles, delayed outcome and research-only boundary reconcile.');",
'});'
].join('\n');
must(val.includes("check('H457 preserves contest counts")&&!val.includes("check('H458 preserves spring-festival"),'H458 validator insertion point missing or duplicated.');
val=val.replace("check('H457 preserves contest counts",h458+"\ncheck('H457 preserves contest counts");
txt(P.val,val);

coverage.counts.source_member_event_candidate_rows=members.length;
Object.assign(summary,{latest_research_batch:'H458',latest_batch:'H458',latest_batch_runtime_changed:false,sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,known_verified_member_year_records:coverage.member_years.length,member_date_evidence_facts:roster.date_evidence.length,history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,latest_research_validator_result:{command:'node scripts/validate-r15-research.mjs',passed:null,failed:null,scope:'pending H458 research-data and frozen-v0.11 integrity; not gameplay'},research_validation_passed:null,research_validation_failed:null,research_validation_note:'Pending H458; research-data and frozen-v0.11 integrity only, not gameplay.',latest_batch_counts:{sources:11,claims:15,group_events_added:9,group_events_updated:0,member_event_rows_added:35,member_event_candidates_added:35,member_event_candidates_counted:34,scheduled_only_member_candidates:1,member_years_added:1,member_years_updated:33,identities_added:0,date_presence_facts_added:34,date_evidence_rows_added:34,matrix_rows_added:1,annual_topic_counts_added:34},latest_batch_note:'H458 researches the 2019 Yokohama Spring LIVE Festival through ticket/seat choices, later Stage A phone-photo rule, concurrent stages, app-channel tradeoffs, named group roles, alumni context and HKT delayed GYAO result. Research-only; runtime unchanged.'});
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:coverage.member_years.length,source_member_event_candidate_rows:members.length,verified_member_year_denominator:null};

let progress=read(P.progress);
const psec=[
'## H458｜橫濱春季Live Festival與GYAO!延後回響（待驗收）','',
'- 11來源／15主張／9群體事件／35成員列（34計入、1名OG不計）；新增1點狀人年／更新33／34日期事實／0身份。總數1935來源／2020主張／1487事件／5203成員候選；421身份／1248已知人年（分母unknown）／3459日期；矩陣446／445／428。',
'- 官方預告「全舞台直播」與配信細節A全場、B–E部分、App兩組頻道分開；官方原定19:00與同期報導19:30、後更新Stage A手機攝影與較早禁拍條款分開。',
'- Team 8、AKB主舞台、GYAO!選抜、Sucheese、指原莉乃HKT舞台連到既有身份；西野未姫以OG客串留記憶但不計現役人年。',
'- research-only；runtime／存檔／replay／凍結v0.11未改。指定驗收待跑，未接入實玩。詳見[H458稿](docs/research/akb-2019-yokohama-spring-live-festival-stage-routes-and-gyao-echo-h458.md)。',
''
].join('\n');
progress=replace(progress,'## H457｜第2回AKB48グループ歌唱力No.1決定戦（已驗收）',psec+'## H457｜第2回AKB48グループ歌唱力No.1決定戦（已驗收）','PROGRESS current');
txt(P.progress,progress);
let tasks=read(P.tasks);
tasks=replace(tasks,'## H457完成／已驗收（2026-11-17)'.replace(')','）'),[
'## H458執行中／待研究驗收（2026-11-17）','',
'- [x] 11來源／15主張／9事件／35成員列（34計入、1名OG不計）；1新增人年／33更新／34日期presence／0身份；總量1935／2020／1487／5203；421身份／1248已知人年（分母unknown）／3459日期；矩陣446／445／428。',
'- [ ] 執行指定研究驗收器並記錄來源、票務、頻道、成員、OG邊界檢查結果。',
'- [x] research-only；runtime／存檔／replay／凍結v0.11未改。',
'',
'## H457完成／已驗收（2026-11-17）'
].join('\n'),'TASKS current');
txt(P.tasks,tasks);
let readme=read(P.readme);
readme=replace(readme,'## H457 research checkpoint',[
'## H458 research checkpoint','',
'11 sources / 15 claims / 9 group events / 35 member rows (34 counted AKB public roles; former member 西野未姫 is excluded from active-year counts); 1 new point-year / 33 updated / 34 date facts / 0 identities. Totals: 1,935 sources / 2,020 claims / 1,487 group events / 5,203 member candidates; 421 identities / 1,248 known point-years (denominator unknown) / 3,459 date facts; matrix 446 / 445 / 428 gap.',
'',
'Research-only; awaiting the designated validator. Runtime/save/replay/frozen v0.11 unchanged. See [H458 report](docs/research/akb-2019-yokohama-spring-live-festival-stage-routes-and-gyao-echo-h458.md).','',
'## H457 research checkpoint'
].join('\n'),'README current');
txt(P.readme,readme);
let index=read(P.index);
index=replace(index,'## H457｜第2回AKB48グループ歌唱力No.1決定戦（已驗收）',[
'## H458｜橫濱春季Live Festival與GYAO!延後回響（待驗收）','',
'- 11來源／15主張／9群體事件／35成員列（34計入、1名OG不計）；新增1點狀人年／更新33／34日期／0身份。總量1935／2020／1487／5203；421身份／1248已知人年（分母unknown）／3459日期；矩陣446／445／428。',
'- 官方「全舞台」宣傳、App頻道詳表、19:00計劃與19:30報導、Stage A手機攝影後更新分開保存；HKT後續節目作延後回響。',
'- research-only；runtime／存檔／replay／凍結v0.11未改；驗收待跑。詳見[H458稿](docs/research/akb-2019-yokohama-spring-live-festival-stage-routes-and-gyao-echo-h458.md)。',
'',
'> 未接入runtime；非實玩驗收。','',
'## H457｜第2回AKB48グループ歌唱力No.1決定戦（已驗收）'
].join('\n'),'research index');
txt(P.index,index);
let inv=read(P.inv);
const invTop=[
'## H458來源（AKB15-S1927–S1937）','',
'- S1927：AKB48 3月12日公告，搜尋索引；原頁直讀503。',
'- S1928：HKT48官方售票公告，直讀票價、席位、天候與翌日活動。',
'- S1929–S1931、S1937：官方攝影規則、最終售票及GYAO公告，搜尋索引only。',
'- S1932：GYAO配信公司稿再刊，直讀App頻道和18名問卷細節。',
'- S1933：TRENVE同期報道具名舞台、成員、雨況及19:30報道結束。',
'- S1934：HKT48 Mobile有限預覽；S1935埼玉新聞索引摘錄；S1936ザテレビジョン後續報道。',
'',
'| ID | Source | URL | Evidence scope |','|---|---|---|---|',
...ns.map(x=>'| '+x.id+' | '+x.title+' | '+x.url+' | '+x.source_level+' |'),'',
'## H457來源（AKB15-S1916–S1926）',''
].join('\n');
inv=replace(inv,'## H457來源（AKB15-S1916–S1926）',invTop,'source inventory');
txt(P.inv,inv);
let h=read(P.handoff),hb=h.indexOf('\n## Previous checkpoint — H456');
must(hb>0,'H457 handoff boundary missing.');
h=['## Latest checkpoint — H458 (awaiting designated validator)',
'- 11 sources / 15 claims / 9 group events / 35 member rows (34 counted AKB roles; one former-member 西野未姫 row not counted); one new 2019 point-year / 33 updated / 34 date facts / zero identities. Totals: 1,935 / 2,020 / 1,487 / 5,203; 421 identities / 1,248 known point-years (denominator unknown) / 3,459 dates; matrix 446 / 445 / 428 gap.',
'- Keep announced 13:00–19:00 vs TRENVE 19:30, initial photo prohibition vs later Stage A phone permission, and GYAO! all-stage promotion vs A-full/B–E-partial channel detail separate.',
'- Shared member topic uses existing canonical IDs. HKT 4/27 role and 4/28 Sashihara concert are distinct access paths; alumni excluded from active-year total.',
'- Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs; no build/game/browser tests.',
'',
'## Previous checkpoint — H457',
'- 465/465 PASS, 0 FAIL for R15 research-data and frozen-v0.11 integrity only.',
h.slice(hb)].join('\n');
txt(P.handoff,h);
let dbg=read(P.debug),db=dbg.indexOf('\n## Current checkpoint');if(db>=0)dbg=dbg.slice(0,db);
dbg=['## Current checkpoint — H458 (pending)',
'- Backup: '+B+'. Non-report source/data/validator/handoff files copied before apply.',
'- New report, S1927–S1937, C2013–C2027, nine group rows, 35 member rows (34 counted; one OG excluded), one new point-year, 33 updated, 34 date facts and one matrix row.',
'- Run only node scripts/validate-r15-research.mjs. Do not claim gameplay; runtime/save/replay/frozen v0.11 untouched.',
'- Unknown: ticket result/attendance, booth cost/success, hashtag result, overseas/app access, complete as-run chronology and full member-year denominator.'
].join('\n')+dbg;
txt(P.debug,dbg);
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:coverage.member_years.length,source_member_event_candidate_rows:members.length,verified_member_year_denominator:null};
put(P.s,sources);put(P.c,claims);put(P.e,events);put(P.m,members);put(P.y,coverage);put(P.r,roster);put(P.sum,summary);put(P.mat,matrix);
console.log(JSON.stringify({batch:'H458',sources:11,claims:15,events:9,member_rows:35,counted:34,alumni_not_counted:1,new_point_years:[...newYears],updated_point_years:updated.size,date_facts:newFacts.length,matrix:matrix.counts,totals:{sources:sources.length,claims:claims.length,events:events.length,members:members.length,point_years:coverage.member_years.length,date_facts:roster.date_evidence.length}},null,2));
