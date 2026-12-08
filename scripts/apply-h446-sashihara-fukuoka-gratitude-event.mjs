import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const backup='output/r15/backups/H446-2026-11-17-preapply';
const m='data/research/2026-10-25-akb-milestones/';
const c='data/research/2026-10-25-member-chronology/';
const f={sources:m+'sources.json',claims:m+'claims.json',events:m+'events.json',members:m+'member-events.json',
 coverage:c+'member-year-coverage.json',roster:c+'member-roster-register.json',summary:'output/r15-summary.json',
 matrix:'config/qa/history-interaction-matrix.json',validator:'scripts/validate-r15-research.mjs',
 report:'docs/research/akb-2019-sashihara-fukuoka-gratitude-event-and-access-routes-h446.md',
 readme:'README.md',progress:'PROGRESS.md',tasks:'TASKS.md',index:'RESEARCH_REPORT.md',
 inventory:'SOURCE_INVENTORY.md',handoff:'CODEX_HANDOFF.md',debug:'DEBUG_HANDOFF.md'};
const sids=Array.from({length:9},(_,i)=>'AKB15-S'+(1851+i));
const cids=Array.from({length:8},(_,i)=>'AKB15-C'+(1914+i));
const ids={ticket:'akb-2019-sashihara-fukuoka-gratitude-general-ticket-access',
 sightline:'akb-2019-sashihara-fukuoka-gratitude-limited-sightline-ticket-notice',
 stream:'akb-2019-sashihara-fukuoka-gratitude-multicamera-stream-notice',
 merch:'akb-2019-sashihara-fukuoka-gratitude-event-day-merchandise',
 event:'akb-2019-sashihara-fukuoka-gratitude-event-as-reported',
 tour:'akb-2019-hkt-kyushu-tour-nine-venue-announcement',
 firstSong:'akb-2019-imatsukiha-michiru-first-song-performance-2019-05-28'};
const topic='akb48_2019_sashihara_fukuoka_gratitude_post_departure_public_role';
const read=p=>readFileSync(resolve(root,p),'utf8'), json=p=>JSON.parse(read(p));
const write=(p,x)=>writeFileSync(resolve(root,p),x,'utf8');
const writeJson=(p,x)=>write(p,JSON.stringify(x,null,2)+'\n');
const must=(x,msg)=>{if(!x)throw Error(msg);}, add=(a,x)=>{if(!a.includes(x))a.push(x);};
const sources=json(f.sources),claims=json(f.claims),events=json(f.events),members=json(f.members);
const coverage=json(f.coverage),roster=json(f.roster),summary=json(f.summary),matrix=json(f.matrix);
let validator=read(f.validator);
const mutable=[f.sources,f.claims,f.events,f.members,f.coverage,f.roster,f.summary,f.matrix,f.validator,f.readme,f.progress,f.tasks,f.index,f.inventory,f.handoff,f.debug];
const backupPath=resolve(root,backup);
must(!existsSync(backupPath),'H446 backup already exists; refusing overwrite.');
must(summary.latest_research_batch==='H445'&&summary.latest_research_validator_result?.passed===453&&summary.latest_research_validator_result?.failed===0
 &&sources.length===1848&&claims.length===1906&&events.length===1401&&members.length===4719
 &&coverage.members.length===421&&coverage.member_years.length===1194&&roster.date_evidence.length===3156
 &&matrix.counts.rows===433&&matrix.counts.checks===432&&matrix.counts.gap===415,'H446 baseline mismatch; refusing apply.');
must(!matrix.rows.some(x=>x.id==='H446')&&!sids.some(id=>sources.some(x=>x.id===id))
 &&!cids.some(id=>claims.some(x=>x.id===id))
 &&![ids.ticket,ids.sightline,ids.stream,ids.merch,ids.event,ids.tour].some(id=>events.some(x=>x.id===id)),
 'H446 already exists.');
for(const p of mutable)must(existsSync(resolve(root,p)),'Missing file: '+p);
mkdirSync(backupPath,{recursive:true});
for(const p of mutable){const dst=resolve(root,backup,p);mkdirSync(dirname(dst),{recursive:true});copyFileSync(resolve(root,p),dst);}

const source=(id,title,url,date,dateNote,retrieval,level,cid)=>({id,title,url,published_at:date,publication_date_status:dateNote,
 retrieved_at:'2026-11-17',retrieval_status:retrieval,source_level:level,observed_via:url,
 content_sensitivity:'public_event_or_product_metadata',
 rights_status:'Metadata and limited factual paraphrase only; no photos, video, music or full transcript copied.',claims:[cid]});
const claim=(id,text,source_ids,date,known,status,scope)=>({id,claim:text,source_ids,event_date:date,known_since:known,
 date_precision:'day',verification_status:status,scope});
const addSources=[
 source(sids[0],'HKT48官方：5月28日大感謝祭一般售票與座席規則','https://www.hkt48.jp/news/2019/05/6221','2019-05-04','Official archive date','official_ticket_notice_directly_opened','A_official_ticket_notice',cids[0]),
 source(sids[1],'NGT48官方站鏡像：全席完售後追加若干見切席','https://ngt48.jp/news/detail/100003292','2019-05-14','Official mirror date in indexed content','official_group_mirror_search_index_direct_fetch_cache_miss','A_official_group_site_mirror_indexed_notice',cids[1]),
 source(sids[2],'AKB48官方日期索引：5月14日見切席公告標題','https://org.akb48.co.jp/news/?date=2019-05-14','2019-05-14','Official archive index date','official_archive_index_search_result_only','A_official_dated_archive_index_title_only',cids[1]),
 source(sids[3],'Real Sound：大感謝祭六鏡頭直播及回看條款','https://realsound.jp/tech/2019/05/post-358327.html','2019-05-09','Dated publication on page','contemporaneous_report_directly_opened','B_contemporaneous_service_terms_report',cids[2]),
 source(sids[4],'日刊スポーツ：大感謝祭現場、新生HKT與「タンスのゲン」','https://www.nikkansports.com/entertainment/akb48/news/201905280000853.html','2019-05-28','Same-day article timestamp','same_day_report_directly_opened','B_same_day_completed_event_report',cids[3]),
 source(sids[5],'デイリースポーツ：29曲與「いま、月は満ちる」初披露','https://www.daily.co.jp/gossip/2019/05/28/0012374095.shtml','2019-05-28','Dated publication on page','same_day_report_directly_opened','B_same_day_completed_event_report',cids[4]),
 source(sids[6],'AKB48＠メモリスト：大感謝祭部分歌單索引','https://akb48.blog.fc2.com/blog-entry-30165.html','2019-05-28','Fan-maintained dated event log; not official timestamp','fan_log_partial_setlist_directly_opened','C_fan_maintained_event_log_partial_scope',cids[7]),
 source(sids[7],'HKT48官方：感謝祭公布九州巡演九場行程','https://www.hkt48.jp/news/2019/05/6265','2019-05-28','Official date in article body','official_schedule_directly_opened','A_official_future_tour_schedule',cids[5]),
 source(sids[8],'HKT48官方：活動日場外物販時間與商品價格','https://www.hkt48.jp/news/2019/05/6262',null,'Publication timestamp not visible','official_goods_notice_opened_date_unknown','A_official_goods_terms',cids[6])
];
const addClaims=[
 claim(cids[0],'HKT48官方一般售票公告列2019-05-28マリンメッセ福岡、17:00開場／18:30開演；指定席與家庭席8,800円、さしこプレミアム席13,450円。5月5日至8日申請、5月9日18:00後公布結果，非先着順。這是售票辦法，不表示玩家有資格、中選或到場。',[sids[0]],'2019-05-28','2019-05-04','verified_official_general_ticket_terms','Player account, eligibility, result, payment and travel remain unknown.'),
 claim(cids[1],'2019-05-14官方站鏡像公告稱一般席種全數完售後，另售「若干數」見切席，每張4,400円；席數、申請時窗、中選方法、個人結果與最後售出數未核得。詳細文字本次由官方鏡像搜尋索引可見，直開頁回傳cache miss；AKB官方日期索引只交叉確認同日公告標題。',[sids[1],sids[2]],'2019-05-28','2019-05-14','official_mirror_indexed_notice_retrieval_limited','Do not label as lottery or infer quantity/results.'),
 claim(cids[2],'Real Sound於5月9日報道NTTドコモ「新体感ライブ」六種鏡頭，需購買授權key及下載專用App；網站版2,980円、Tower Records live card版3,450円，見逃し配信期6月7日18:00至7月31日12:00，另列副音聲、本人comment與幕後影片。這證明方案已公布，不證明玩家所在地、裝置資格、購買或收看。',[sids[3]],'2019-05-28','2019-05-09','verified_contemporaneous_multicamera_stream_terms','Territory/device compatibility and individual access remain unknown.'),
 claim(cids[3],'日刊スポーツ與デイリースポーツ同日報道，指原莉乃已於4月28日從HKT48畢業，5月28日在マリンメッセ福岡與HKT48成員舉行感謝祭。日刊報道約8,000人及「BINGO!」「ヘビーローテーション」、後輩段落、2期生舞台，最後「タンスのゲン」把麥克風收入衣櫃。這是媒體描述，非官方完整出演名冊或稽核觀眾統計。',[sids[4],sids[5]],'2019-05-28','2019-05-28','verified_same_day_event_reports','Media figures/scenes do not establish player attendance or universal reactions.'),
 claim(cids[4],'デイリースポーツ同日報道稱演出29曲，首次披露「いま、月は満ちる」。這補強H445既建的同日一曲初披露；單曲初演不等於完整HKT劇場公演完成。',[sids[5],sids[6]],'2019-05-28','2019-05-28','verified_song_first_performance_by_same_day_report','Attach to existing event; keep full-stage project separate.'),
 claim(cids[5],'HKT48官方於5月28日明言九州巡演是在感謝祭上宣布，列全9會場及七縣：福岡三個場，另有鹿兒島、宮崎、大分、長崎、熊本、佐賀各一場，日期7月21日至10月22日。當時票務細節待後續公告；本筆只記計劃。',[sids[7]],'2019-05-28','2019-05-28','verified_official_future_tour_schedule','Schedule is not proof of later completion, sales, roster or feasible travel.'),
 claim(cids[6],'HKT48官方物販頁列5月28日マリンメッセ福岡場外區預定13:00至終演後一小時（可臨時變更）；T恤3,100円、隨機生寫真五張裝（48種）1,050円，單次最多五套。刊載時刻、存貨、排隊及購買者結果未知。',[sids[8]],'2019-05-28','2019-05-28','verified_official_goods_terms_publication_time_unknown','No guarantee of stock, access, purchase or shopping time.'),
 claim(cids[7],'AKB48＠メモリスト同期歌單列5期生例えツッコミ、三四郎與松本日向MC、冨吉明日香參與2期生歌曲、「いま、月は満ちる」及終曲「タンスのゲン」等；只作來源受限的場景索引，不是官方完整as-run資料。',[sids[6],sids[4],sids[5]],'2019-05-28','2019-05-28','fan_log_crosschecked_not_authoritative','Do not treat as complete official cast/setlist.')
];
for(const x of addSources){must(!sources.some(y=>y.id===x.id),'Duplicate source '+x.id);sources.push(x);}
for(const x of addClaims){must(!claims.some(y=>y.id===x.id),'Duplicate claim '+x.id);claims.push(x);}
const sashihara=coverage.members.find(x=>x.id==='akb-person:5c726a530349'&&x.name_ja==='指原莉乃');
must(sashihara,'Canonical 指原莉乃 identity missing.');
must(!members.some(x=>x.member_id===sashihara.id&&x.topic_group===topic),'H446 member topic already exists.');
const memberRow={id:'akb15-member-h446-sashihara-fukuoka-5c726a530349',generation:5,cohort:'5期',member_id:sashihara.id,
 member_name_ja:'指原莉乃',event_date:'2019-05-28',announcement_date:'2019-05-28',known_since:'2019-05-28',
 kind:'former_member_post_departure_public_appearance_at_hkt_event',topic_group:topic,
 related_event_id:ids.event,related_event_ids:[ids.event],source_ids:[sids[4],sids[5]],claim_ids:[cids[3],cids[4]],
 verification_status:'Same-day reports identify a public role after her 2019-04-28 HKT48 departure; not active AKB membership.',
 content_sensitivity:'public_member_work_metadata',member_year_counted:false,
 participation_role:'離開HKT48後以主角／藝人身分回到福岡舉行感謝祭；細節依同期報道。',
 playability:'research_only; no player contact, private feeling or active membership inferred',
 research_target_tier:'non_counted_post_departure_public_role',
 date_precision:'Day-specific reported public appearance; no membership interval inferred.',
 scope_note:'已於4月28日從HKT48畢業；本場只保留前成員回顧連結，不增加2019 active member-year.'};
members.push(memberRow);
sashihara.member_event_candidates.push({id:memberRow.id,member_id:sashihara.id,member_name_ja:'指原莉乃',
 event_date:'2019-05-28',topic_group:topic,related_event_id:ids.event,kind:memberRow.kind,
 source_ids:memberRow.source_ids,claim_ids:memberRow.claim_ids,member_year_counted:false,
 verification_status:memberRow.verification_status});
for(const x of memberRow.source_ids)add(sashihara.source_ids,x);

const event=(id,date,known,kind,title,source_ids,claim_ids,attendance,access,scope,names=[],personIds=[])=>({
 id,generation:1,member_ids:personIds,member_names_ja:names,event_date:date,known_since:known,kind,title,source_ids,claim_ids,
 verification_status:'Limited to cited official notice, dated media report or explicitly identified partial fan log.',
 actual_attendance:attendance,
 playability:'research_only; player awareness, region, age, leave, family duties, income, travel, eligibility, result, purchase and attendance remain conditional. Preserve no-event, free, paid, miss, skip, delayed discovery and re-entry.',
 access,scope_note:scope});
const additions=[
 event(ids.ticket,'2019-05-28','2019-05-04','official_general_ticket_application_notice','平日福岡場：申請後仍要等結果',[sids[0]],[cids[0]],'individual outcome unknown',
 {venue_ja:'マリンメッセ福岡',doors:'17:00',show:'18:30',regular_yen:8800,family_yen:8800,premium_yen:13450,
 application:['2019-05-05T10:00','2019-05-08T10:00'],result_from:'2019-05-09T18:00',first_come:false,
 cancellation_waitlist_mentioned:true,eligibility_and_result:'unknown'},'不預設玩家有票、會員資格或可以赴福岡。',['指原莉乃'],[sashihara.id]),
 event(ids.sightline,'2019-05-28','2019-05-14','official_limited_sightline_seat_notice','一般席售罄後，另公告若干見切席',[sids[1],sids[2]],[cids[1]],'unknown',
 {seat_type_ja:'見切れ席',price_yen:4400,quantity:'若干数; exact quantity unknown',application_window:'unknown',
 allocation_method:'unknown',individual_result:'unknown'},'不臆測席數或抽選方式；鏡像細頁本次直開cache miss。'),
 event(ids.stream,'2019-05-28','2019-05-09','paid_multicamera_stream_announcement','遠方與輪班粉絲：六鏡頭及限期回看',[sids[3]],[cids[2]],'announced; individual viewing unknown',
 {service_ja:'新体感ライブ',camera_angles:6,live_start:'2019-05-28T18:30',replay:['2019-06-07T18:00','2019-07-31T12:00'],
 website_key_yen:2980,live_card_yen:3450,app_required:true,territory:'unknown',device:'unknown',player_access:'unknown'},
 '付費方案及期限已報道；不是免費、永久或保證海外可用。'),
 event(ids.merch,'2019-05-28','2019-05-28','official_event_day_goods_schedule','物販比開演早：隊伍、時間與預算',[sids[8]],[cids[6]],'stock and individual purchase unknown',
 {location_ja:'マリンメッセ福岡 会場外 特設物販エリア',planned_hours:'13:00–終演後1時間',may_change:true,
 tshirt_yen:3100,photo_pack_size:5,photo_types:48,photo_pack_yen:1050,max_packs_per_transaction:5,
 stock:'limited; actual stock unknown',notice_publication_date:'unknown'},'物販是提早到場的可選安排，不保證存貨或購買。'),
 event(ids.event,'2019-05-28','2019-05-28','same_day_reported_farewell_and_hkt_transition','「新生HKTを見てるから」：告別場也讓後輩站到前面',
 [sids[4],sids[5],sids[6]],[cids[3],cids[7]],'About 8,000 as reported by Nikkan and Daily; not audited',
 {venue_ja:'マリンメッセ福岡',reported_attendance:8000,reported_songs:29,
 attributed_moments:['BINGO!／ヘビーローテーション','後輩段落','5期生例えツッコミ／三四郎','冨吉明日香及2期生段落','「タンスのゲン」與衣櫃收麥克風'],
 full_as_run_cast:'not established',complete_authoritative_setlist:'not established'},
 '媒體場景只作敘事線索；玩家可現場、直播、讀報或完全沒接觸。',['指原莉乃'],[sashihara.id]),
 event(ids.tour,'2019-05-28','2019-05-28','official_future_regional_tour_announcement','告別場把故事交給後輩：九州巡演九站公布',
 [sids[7]],[cids[5]],'future schedule announced; completion not included',
 {venues:9,prefectures:['福岡','鹿児島','宮崎','大分','長崎','熊本','佐賀'],first_date:'2019-07-21',
 final_date:'2019-10-22',ticket_details_at_announcement:'not yet published'},
 '地域玩家可能等近場；其他人須考量交通與排班。此筆只記行程公告。')
];
for(const x of additions){must(!events.some(y=>y.id===x.id),'Duplicate event '+x.id);events.push(x);}
const firstSong=events.find(x=>x.id===ids.firstSong);
must(firstSong,'H445 first-song event missing.');
for(const x of [sids[5],sids[6]])add(firstSong.source_ids,x);
for(const x of [cids[4],cids[7]])add(firstSong.claim_ids,x);
firstSong.known_since='2019-05-28';
firstSong.verification_status+=' H446 adds same-day Daily Sports support and a scope-limited fan-log cross-check.';
firstSong.scope_note+=' H446 confirms this single song only, not the complete HKT48 theatre show.';

const h446Check=[
"check('H446 separates Fukuoka event access, same-day scenes and the later HKT regional path',()=>{",
" const row=historyMatrix.rows.find(x=>x.id==='H446'),ticket=groupEvents.find(x=>x.id==='akb-2019-sashihara-fukuoka-gratitude-general-ticket-access'),sightline=groupEvents.find(x=>x.id==='akb-2019-sashihara-fukuoka-gratitude-limited-sightline-ticket-notice'),stream=groupEvents.find(x=>x.id==='akb-2019-sashihara-fukuoka-gratitude-multicamera-stream-notice'),merch=groupEvents.find(x=>x.id==='akb-2019-sashihara-fukuoka-gratitude-event-day-merchandise'),event=groupEvents.find(x=>x.id==='akb-2019-sashihara-fukuoka-gratitude-event-as-reported'),tour=groupEvents.find(x=>x.id==='akb-2019-hkt-kyushu-tour-nine-venue-announcement'),firstSong=groupEvents.find(x=>x.id==='akb-2019-imatsukiha-michiru-first-song-performance-2019-05-28'),member=memberEvents.find(x=>x.id==='akb15-member-h446-sashihara-fukuoka-5c726a530349');",
" requireValue(Array.from({length:9},(_,i)=>'AKB15-S'+(1851+i)).every(id=>sources.some(x=>x.id===id))&&Array.from({length:8},(_,i)=>'AKB15-C'+(1914+i)).every(id=>claims.some(x=>x.id===id))&&['akb-2019-sashihara-fukuoka-gratitude-general-ticket-access','akb-2019-sashihara-fukuoka-gratitude-limited-sightline-ticket-notice','akb-2019-sashihara-fukuoka-gratitude-multicamera-stream-notice','akb-2019-sashihara-fukuoka-gratitude-event-day-merchandise','akb-2019-sashihara-fukuoka-gratitude-event-as-reported','akb-2019-hkt-kyushu-tour-nine-venue-announcement'].every(id=>groupEvents.some(x=>x.id===id)),'H446 adds nine sources and six distinct event rows.');",
" requireValue(ticket?.access?.application?.[0]==='2019-05-05T10:00'&&ticket.access.first_come===false&&sightline?.access?.quantity==='若干数; exact quantity unknown'&&sightline.access.allocation_method==='unknown','H446 separates general ticket terms from underspecified sightline notice.');",
" requireValue(stream?.access?.camera_angles===6&&stream.access.website_key_yen===2980&&stream.access.live_card_yen===3450&&stream.access.replay?.[1]==='2019-07-31T12:00'&&stream.access.territory==='unknown'&&merch?.access?.notice_publication_date==='unknown'&&merch.access.stock.includes('unknown'),'H446 preserves paid limited-time access and merchandise unknowns.');",
" requireValue(event?.access?.reported_attendance===8000&&event.access.reported_songs===29&&event.access.full_as_run_cast==='not established'&&tour?.access?.venues===9&&tour.access.prefectures.length===7&&tour.access.ticket_details_at_announcement==='not yet published','H446 separates reported completed event from a future tour plan.');",
" requireValue(firstSong?.event_date==='2019-05-28'&&firstSong.source_ids.includes('AKB15-S1856')&&firstSong.claim_ids.includes('AKB15-C1918')&&member?.member_year_counted===false&&member?.member_id==='akb-person:5c726a530349'&&coverage.member_years.length===1194&&coverage.members.length===421&&memberRosterRegister.date_evidence.length===3156,'H446 enriches H445 song event and keeps Sashihara post-departure.');",
" requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.tested_engine===null&&row.claim_ids.length===8&&historyMatrix.counts.rows===434&&historyMatrix.counts.checks===433&&historyMatrix.counts.gap===416&&researchSummary.latest_research_batch==='H446'&&researchSummary.latest_batch_runtime_changed===false,'H446 remains research-only.');",
" const report=readFileSync(resolve(root,'docs/research/akb-2019-sashihara-fukuoka-gratitude-event-and-access-routes-h446.md'),'utf8');requireValue(report.includes('不等同玩家看到')&&report.includes('未接入runtime')&&report.includes('後輩世代'),'H446 report keeps access conditional and is not runtime content.');",
"});"
].join('\n');
validator=validator.replace(/,'H445'\]\.includes\(researchSummary\.latest_research_batch\)/g,",'H445','H446'].includes(researchSummary.latest_research_batch)");
must(validator.includes("'H445','H446'].includes(researchSummary.latest_research_batch)"),'Latest-batch allowlists not extended.');
const h445Start=validator.indexOf("check('H445 separates Sashihara graduation access");
const h445End=validator.indexOf('\n\ncheck(',h445Start);
must(h445Start>=0&&h445End>h445Start,'H445 validator anchor missing.');
let h445Block=validator.slice(h445Start,h445End);
h445Block=h445Block.replace(
 "researchSummary.latest_research_batch==='H445'&&researchSummary.latest_batch_runtime_changed===false&&researchSummary.latest_batch_sources_added===13&&researchSummary.latest_batch_claims_added===13&&researchSummary.latest_batch_group_events_added===11&&researchSummary.latest_batch_member_event_rows_added===14&&researchSummary.latest_batch_identities_added===0",
 "['H445','H446'].includes(researchSummary.latest_research_batch)&&researchSummary.latest_batch_runtime_changed===false&&row?.claim_ids.length===13&&ev.length===11&&members.length===14&&Array.from({length:13},(_,i)=>'AKB15-S'+(1838+i)).every(id=>sources.some(x=>x.id===id))&&Array.from({length:13},(_,i)=>'AKB15-C'+(1901+i)).every(id=>claims.some(x=>x.id===id))");
must(!h445Block.includes("latest_research_batch==='H445'")&&h445Block.includes('row?.claim_ids.length===13'),'H445 test must preserve static historical assertions.');
validator=validator.slice(0,h445Start)+h446Check+'\n\n'+h445Block+validator.slice(h445End);

coverage.member_years.sort((a,b)=>a.year-b.year||a.name_ja.localeCompare(b.name_ja,'ja'));
coverage.counts.unique_member_identity_records=coverage.members.length;
coverage.counts.known_verified_member_year_records=coverage.member_years.length;
coverage.counts.source_member_event_candidate_rows=members.length;
coverage.counts.verified_member_year_denominator=null;
roster.counts.member_date_evidence_facts=roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records=coverage.member_years.length;
roster.counts.full_member_year_denominator=null;roster.counts.full_roster_denominator=null;
coverage.updated_at='2026-11-17';roster.updated_at='2026-11-17';matrix.date='2026-11-17';
const matrixRow={id:'H446',subject:'指原莉乃11年ありがとう！大感謝祭：福岡現場、多鏡頭直播與HKT地域後續',
 year_range:'2019-05-04 to 2019-10-22',claim_ids:cids,claim_source:f.claims,
 research_status:'Nine sources/eight claims distinguish general ticket application, unquantified sightline notice, paid six-angle stream/archive, same-day event report, one-song first performance, merchandise, partial fan setlist and nine-venue future tour. One former member role is non-counted. No identity or date fact.',
 runtime_status:'gap',runtime_verified:false,
 acceptance_contract:'Keep all access paths separate. The mirror says only 若干數; count, sale method/window and results unknown; direct page cache miss. Stream territory/device/personal viewing unknown. About 8,000 and 29 songs are attributed media figures, not audited totals or complete cast. One-song performance does not fulfill full HKT stage. Tour is schedule only. Sashihara departed HKT before this public appearance. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
 evidence:[...sids.map(x=>f.sources+'#'+x),...cids.map(x=>f.claims+'#'+x),...Object.values(ids).map(x=>f.events+'#'+x),f.members+'#'+memberRow.id],
 partial_mechanism_verified:false,tested_engine:null,note:'Unknown: seat count/sale method/results, service territory/device, complete as-run cast, goods stock, completed Kyushu tour details and personal fan access. Fan setlist not official.'};
matrix.rows.unshift(matrixRow);matrix.counts.rows++;matrix.counts.checks++;matrix.counts.gap++;

const batchNote='H446 adds the May 28 Fukuoka gratitude event: general tickets, unquantified sightline notice, six-angle paid stream/archive, event goods, same-day media moments, one-song event enrichment and official nine-venue Kyushu schedule. Adds 9 sources, 8 claims, 6 group rows and one non-counted post-departure member role; zero identities, member-years and date facts. Research-only; runtime/save/replay/frozen v0.11 unchanged.';
Object.assign(summary,{sources:sources.length,claims:claims.length,group_event_research_rows:events.length,member_event_candidates:members.length,
 known_verified_member_year_records:coverage.member_years.length,verified_member_year_denominator:null,
 history_matrix_rows:matrix.counts.rows,history_matrix_checks:matrix.counts.checks,history_matrix_gaps:matrix.counts.gap,
 history_matrix_partial_mechanism:matrix.counts.partial_mechanism,history_matrix_reference_study_only:matrix.counts.reference_study_only,
 history_matrix_full:matrix.counts.fully_verified_contracts,member_date_evidence_facts:roster.date_evidence.length,
 latest_research_batch:'H446',latest_research_batch_date:'2026-11-17',latest_batch_sources_added:9,latest_batch_claims_added:8,
 latest_batch_group_events_added:6,latest_batch_group_events_updated:1,latest_batch_member_event_rows_added:1,
 latest_batch_member_event_candidates_added:1,latest_batch_member_event_candidates_updated:0,latest_batch_member_years_added:0,
 latest_batch_new_member_years:0,latest_batch_member_years_updated:0,latest_batch_identity_records_added:0,latest_batch_identities_added:0,
 latest_batch_date_presence_facts_added:0,latest_batch_date_evidence_facts_added:0,latest_batch_date_evidence_rows_added:0,
 latest_batch_runtime_changed:false,latest_batch_runtime_changes:0,latest_batch_completed_member_topics:0,
 latest_batch_completed_member_topic_names:'',latest_batch_topic_counts:{},latest_batch_member_event_candidates_counted:0,
 latest_batch_member_event_candidates_count:1,latest_batch_non_counted_selection_candidates:1,latest_batch_scheduled_only_member_candidates:0,
 latest_batch_note:batchNote,latest_batch_source_note:batchNote,latest_research_batch_note:batchNote,latest_batch:batchNote,
 latest_batch_member_year_names_added:'',latest_batch_member_year_names_updated:'',
 latest_research_validator_result:{command:'node scripts/validate-r15-research.mjs',passed:null,failed:null,scope:'pending H446 research-data and frozen-v0.11 integrity checks; not gameplay'}});
summary.latest_batch_counts={sources:9,claims:8,group_events_added:6,group_events_updated:1,member_event_rows_added:1,
 member_event_candidates_added:1,member_event_candidates_updated:0,member_event_candidates_counted:0,member_years_added:0,
 member_years_updated:0,identities_added:0,date_presence_facts_added:0,date_evidence_rows_added:0,
 date_facts_enriched:0,matrix_rows_added:1,annual_topic_counts_added:0};
summary.latest_research_batch_counts=summary.latest_batch_counts;
summary.member_year_coverage={...(summary.member_year_coverage||{}),known_verified_member_year_records:coverage.member_years.length,
 verified_member_year_denominator:null};

const report=[
'# H446｜指原莉乃11年ありがとう！大感謝祭：福岡現場、遠端鏡頭與HKT後續','',
'## 研究界線','',
'本批把2019年5月28日マリンメッセ福岡活動視為H445畢業演唱會後的獨立告別場。售票規則是公告，媒體文章是事後報道，飯站歌單是來源有限的現場索引；三者不等同玩家看到、購票或親身到場。指原莉乃已於4月28日從HKT48畢業，本場保留為前成員公開工作，不增加2019 AKB現役人年。','',
'## 同一晚有多條不同成本的入口','',
'| 路徑 | 有來源的內容 | 不能推論的事 |','|---|---|---|',
'| 一般申請 | HKT官方5月4日公告：マリンメッセ福岡、17:00開場／18:30開演；一般席與家庭席8,800円、さしこプレミアム席13,450円。5月5日至8日申請、5月9日18:00後公布結果，非先着。 | 玩家會員資格、申請成功、中選、付款與交通安排。 |',
'| 最後追加席 | 5月14日官方站鏡像稱全席種售罄後追加「若干數」見切席，每張4,400円；官方日期索引確認同日有公告標題。 | 數量、申請方式與時窗、中選與否。本次直開鏡像細頁cache miss，詳情僅由官方搜尋索引可讀；不寫成已確認抽選。 |',
'| 在宅／延後看 | Real Sound報道「新体感ライブ」六種鏡頭，網站key 2,980円、Tower Records live card 3,450円；見逃し期6月7日18:00至7月31日12:00，需專用App。 | 海外／裝置資格、實際交付、玩家購買及收看。它是付費且有期限的公布方案，不是永久免費存檔。 |',
'| 場外物販 | 官方列活動日13:00起至終演後一小時（預定、可能改動）；T恤3,100円，隨機五張生寫真1,050円，每次交易最多五套。 | 公告刊載時刻、實際存貨、排隊時間、是否買到。 |','',
'## 當晚舞台：告別亦是新生HKT的交棒場','',
'日刊スポーツ與デイリースポーツ當晚報道約8,000人；每日體育報道稱29曲。這是媒體數字，不是官方稽核觀眾人數。報道把「BINGO!」「ヘビーローテーション」、過往綜藝回憶與後輩段落放在同一條11年回顧線上；日刊描述指原坐在側台看後輩、2期生舞台、冨吉明日香回歸，以及「タンスのゲン」把麥克風收進衣櫃的終幕。這些是記者描述，不是每位觀眾共有的感受。','',
'同期飯站保存較細歌單線索：5期生例えツッコミ、三四郎與松本日向MC、2期生段落及各代歌曲接續。這份資料標為部分歌單索引，不能當官方完整as-run名冊；不把所有HKT成員放入AKB canonical身份表。','',
'同晚首次演出「いま、月は満ちる」。新來源補強H445既有一曲事件：玩家可以記得歌曲先於完整劇場公演抵達，也可沒留意、日後才從報道或回看認出歌名。標題曲初演不代表原定HKT完整公演已完成。','',
'## 後輩世代的地域續篇','',
'HKT官方當日公告明言九州巡演是在感謝祭上宣布：全9個會場，跨福岡、鹿児島、宮崎、大分、長崎、熊本、佐賀七縣，排期由7月21日至10月22日。公布時票務細節仍待後續。住在九州的玩家可能等本縣／近場；福岡外輪班者要看排班和交通；遠方新飯也可略過現場，把公告當作認識HKT地域活動的入口。此批只核到行程公告，各站完成情況另查。','',
'## 可改寫的玩家遭遇（創作提案，非史實台詞）','',
'> 你午休滑到公告：5月28日的福岡場要等一般申請結果。若抽到票，還要計算平日來回、住宿或請假；若沒票，幾天後出現數量未明的見切席通知。你可以再試，也可以把這場留在新聞裡。','',
'> 你在晚班剛下，或要照顧家人，18:30直播不一定合適。若當時能負擔授權key並使用專用App，可以選推し鏡頭、全景或稍後回看；也可以不買，隔日讀報。後來者可能先遇到「タンスのゲン」收尾，再回頭認識前成員與新生HKT。','',
'> 若住在福岡附近，可能把早到物販與晚場合成一整天；若工廠輪班、臨時加班、照顧孩子或住在九州以外，可能只看一段、改看回放、追蹤下一站或完全略過。沒買生寫真不是失敗；收入、休假、地域與生活階段影響可行選項，不鎖定玩家是哪種飯。','',
'可依實際選擇生成「先排好交通，票還未中」、「只看了後輩綜藝段落」、「回看期限最後一週才補完」等個人記憶；不可由消費額換取成員好感。歌曲場面只保存metadata及有限描述，不收錄歌詞、完整影音或未授權場照。以上分支仍是提案，未接入遊戲。','',
'## 成員軸及計數','',
'新增9來源、8主張、6群體事件；更新H445初演事件1筆。新增1條指原莉乃畢業後公開活動候選但不計現役人年；身份、人年、日期事實新增均為0。HKT完整出演名冊及成員年度分母仍unknown。','',
'## 驗收與實裝狀態','',
'資料與原創玩法提案仍是research-only，未接入runtime、未做實玩／存檔／replay驗證，凍結v0.11未變。指定驗收器只檢查研究資料與凍結邊界。','',
'## Sources','',
'- [HKT48官方：大感謝祭一般售票](https://www.hkt48.jp/news/2019/05/6221)',
'- [NGT48官方站鏡像：5月14日見切席公告（直開cache miss）](https://ngt48.jp/news/detail/100003292)',
'- [AKB48官方日期索引：2019-05-14公告標題](https://org.akb48.co.jp/news/?date=2019-05-14)',
'- [Real Sound：六鏡頭、新体感ライブ票價與回看期](https://realsound.jp/tech/2019/05/post-358327.html)',
'- [日刊スポーツ：大感謝祭與「タンスのゲン」收尾](https://www.nikkansports.com/entertainment/akb48/news/201905280000853.html)',
'- [デイリースポーツ：29曲與標題曲初披露](https://www.daily.co.jp/gossip/2019/05/28/0012374095.shtml)',
'- [AKB48＠メモリスト：部分歌單索引](https://akb48.blog.fc2.com/blog-entry-30165.html)',
'- [HKT48官方：九州巡演九會場行程](https://www.hkt48.jp/news/2019/05/6265)',
'- [HKT48官方：活動日場外物販](https://www.hkt48.jp/news/2019/05/6262)'
].join('\n');

const line='- [x] H446｜福岡「指原莉乃11年ありがとう！大感謝祭」與HKT九州巡演後續：新增9來源／8主張／6群體事件、更新H445一曲初演事件1筆；新增1筆前成員公開工作候選但不計現役人年；新增0身份／人年／日期事實。一般申請、未量化若干見切席、六鏡頭付費直播、活動日物販、當晚媒體報道與九站／七縣巡演公告分開。媒體報道約8,000人、29曲；飯站歌單只作部分索引。總庫'+sources.length+'來源／'+claims.length+'主張／'+events.length+'群體事件／'+members.length+'成員候選；421身份／'+coverage.member_years.length+'點狀人年（分母unknown）／'+roster.date_evidence.length+'日期；矩陣'+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap。Research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H446]('+f.report+').';
let index=read(f.index);
must(index.includes('### H445｜'),'Research report H445 anchor missing.');
index=index.replace('### H445｜','### H446｜福岡感謝祭、遠端鏡頭與HKT地域續篇\n\n- 9來源／8主張／6新群體事件，補強H445一曲初演；一般申請、若干見切席、付費直播／限期回看、物販、當晚媒體與巡演公告分開。媒體報約8,000人／29曲；飯站歌單為部分索引。新增1筆畢業後角色但不計年；0身份／人年／日期事實。總庫'+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'；421身份／'+coverage.member_years.length+'點狀人年（分母unknown）／'+roster.date_evidence.length+'日期；矩陣'+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap。Research-only，驗收器待跑。詳見[H446研究稿]('+f.report+')。\n\n### H445｜');
let inventory=read(f.inventory);
must(inventory.includes('> H445新增'),'Source inventory H445 anchor missing.');
const inv='> H446新增2019-05-28福岡大感謝祭：一般售票、官方鏡像「若干數」見切席、六鏡頭付費直播、同期媒體、部分歌單、九州9會場公告與活動日物販。未量化見切席不寫死數量／抽選方式；個人接觸、票務結果、串流資格、存貨與出席未知。\n| ID | Source | URL | Evidence scope |\n|---|---|---|---|\n'+addSources.map(x=>'| '+x.id+' | '+x.title+' | '+x.url+' | '+x.source_level+' |').join('\n')+'\n\n';
inventory=inventory.replace('> H445新增',inv+'> H445新增');
const prepend=(path,section)=>{const text=read(path),p=text.indexOf('\n');must(p>=0,path+' title missing');return text.slice(0,p+1)+'\n'+section+'\n\n'+text.slice(p+1).replace(/^\s*/,'');};
let progress=prepend(f.progress,'## H446研究批次\n\n- 驗收待跑；9來源／8主張／6事件、更新一曲初演；1筆離團後工作候選不計年，0身份／人年／日期事實。HKT完整名冊與見切席數量unknown。\n- '+line+'\n- H445驗收453/453 PASS、0 FAIL。下一步跑指定研究驗收器，之後沿2019時間線續查。');
let tasks=prepend(f.tasks,'## H446完成／驗收待跑\n\n- [x] '+line+'\n- [ ] 執行唯一指定研究驗收器；之後研究2019下一個獨立節點，不把HKT群體索引升格成AKB身份或完整cast。');
let readme=read(f.readme);
const title='# AKB48 オタクの一生 — 專案入口\n\n';
must(readme.startsWith(title),'README title missing.');
const a=readme.indexOf('## 最新研究批次｜H445'),q=readme.indexOf('> 指定研究驗收器',a),e=readme.indexOf('\n\n',q);
must(a>=0&&q>=0,'README H445 summary missing.');
const readmeNew='## 最新研究批次｜H446\n\n'+line+'\n\n> H446指定研究驗收器待跑；仍是research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H446研究稿]('+f.report+')、[PROGRESS](PROGRESS.md)、[TASKS](TASKS.md)。';
readme=readme.slice(0,a)+readmeNew+'\n\n'+readme.slice(e>=0?e+2:a);
let handoff=read(f.handoff),hprior=handoff.indexOf('## Previous checkpoint — H444');
must(hprior>=0,'CODEX_HANDOFF prior anchor missing.');
handoff='# CODEX_HANDOFF — R15／v0.12.0（2026-11-17）\n\n## Latest checkpoint — H446\n- Nine sources/eight claims/six group rows; one H445 song event enriched; one non-counted post-departure Sashihara role; zero identities, member-years or date facts.\n- General application, unquantified 「若干數」 sightline notice, six-angle paid stream/archive, goods, same-day media and future tour are distinct. Mirror direct fetch cache-missed; quantity, method/window and results unknown.\n- Newspapers report about 8,000 / 29 songs; attributed figures. Fan log partial; full HKT cast unknown. Sashihara role followed HKT departure.\n- Totals '+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; 421 identities / '+coverage.member_years.length+' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+' gap. Validator pending; research-only; runtime/save/replay/frozen v0.11 unchanged.\n- Next: validate, then investigate next chronological event; do not infer Kyushu tour completion from its schedule.\n\n## Previous checkpoint — H445\n- H445 passed 453/453, 0 FAIL; one-song debut and full-stage project remain distinct.\n\n'+handoff.slice(hprior);
let debug=read(f.debug),dprior=debug.indexOf('## Previous checkpoint — after H444');
must(dprior>=0,'DEBUG_HANDOFF prior anchor missing.');
debug='# DEBUG_HANDOFF — R15／v0.12.0（2026-11-17）\n## Current checkpoint — after H446\n- 9 sources/8 claims/6 group rows; enrich one H445 row; 1 non-counted former-member role; zero identities/point-years/date facts.\n- Do not label 「若干數」 seats a lottery or assign quantity; official mirror direct fetch cache-missed. Keep ticket, stream, goods, reports and future tour separate.\n- About 8,000 and 29 are media figures; fan setlist partial; full HKT cast unknown. One song is not a complete HKT stage.\n- Totals '+sources.length+'/'+claims.length+'/'+events.length+'/'+members.length+'; 421 identities / '+coverage.member_years.length+' point-years (denominator unknown) / '+roster.date_evidence.length+' date facts; matrix '+matrix.counts.rows+'/'+matrix.counts.checks+'/'+matrix.counts.gap+'. Research-only; runtime/save/replay/frozen v0.11 unchanged. Run only node scripts/validate-r15-research.mjs.\n\n## Previous checkpoint — after H445\n- H445 validator: 453/453 PASS, 0 FAIL.\n\n'+debug.slice(dprior);

writeJson(f.sources,sources);writeJson(f.claims,claims);writeJson(f.events,events);writeJson(f.members,members);
writeJson(f.coverage,coverage);writeJson(f.roster,roster);writeJson(f.summary,summary);writeJson(f.matrix,matrix);
write(f.validator,validator);write(f.report,report+'\n');write(f.readme,readme);write(f.progress,progress);write(f.tasks,tasks);
write(f.index,index);write(f.inventory,inventory);write(f.handoff,handoff);write(f.debug,debug);
console.log(JSON.stringify({batch:'H446',sources_added:9,claims_added:8,group_events_added:6,group_events_updated:1,
 member_event_rows_added:1,member_years_added:0,identities_added:0,date_facts_added:0,
 totals:{sources:sources.length,claims:claims.length,group_events:events.length,member_events:members.length,
 identities:coverage.members.length,member_years:coverage.member_years.length,date_facts:roster.date_evidence.length,
 matrix_rows:matrix.counts.rows,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap},backup},null,2));
