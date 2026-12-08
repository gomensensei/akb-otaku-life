import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const p={sources:'data/research/2026-10-25-akb-milestones/sources.json',claims:'data/research/2026-10-25-akb-milestones/claims.json',events:'data/research/2026-10-25-akb-milestones/events.json',matrix:'config/qa/history-interaction-matrix.json',validator:'scripts/validate-r15-research.mjs',summary:'output/r15-summary.json',progress:'PROGRESS.md',tasks:'TASKS.md',readme:'README.md',handoff:'CODEX_HANDOFF.md',debug:'DEBUG_HANDOFF.md',inventory:'SOURCE_INVENTORY.md',report:'docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md'};
const rj=f=>JSON.parse(readFileSync(resolve(root,f),'utf8'));
const wj=(f,x)=>writeFileSync(resolve(root,f),JSON.stringify(x,null,2)+'\n','utf8');
const need=(x,m)=>{if(!x)throw new Error(m);};
const replaceLine=(f,prefix,line)=>{const abs=resolve(root,f),raw=readFileSync(abs,'utf8'),nl=raw.includes('\r\n')?'\r\n':'\n',a=raw.replace(/\r\n/g,'\n').split('\n'),hits=a.map((x,i)=>x.startsWith(prefix)?i:-1).filter(i=>i>=0);need(hits.length>0,'Expected '+prefix+' in '+f);a[hits[0]]=line;writeFileSync(abs,nl==='\n'?a.join('\n'):a.join('\n').replace(/\n/g,nl),'utf8');};
const topSection=(f,section)=>{const abs=resolve(root,f),raw=readFileSync(abs,'utf8'),nl=raw.includes('\r\n')?'\r\n':'\n',body=raw.replace(/\r\n/g,'\n'),i=body.indexOf('\n');need(i>=0,'Missing title in '+f);const out=body.slice(0,i+1)+'\n'+section.trimEnd()+'\n\n'+body.slice(i+1);writeFileSync(abs,nl==='\n'?out:out.replace(/\n/g,nl),'utf8');};

const sources=rj(p.sources),claims=rj(p.claims),events=rj(p.events),matrix=rj(p.matrix),summary=rj(p.summary);
need(sources.length===1489&&claims.length===1507&&events.length===1121&&matrix.counts.rows===357&&matrix.counts.checks===356&&matrix.counts.gap===339,'H369 baseline differs; stop before writing.');
need(summary.latest_research_batch==='H369'&&summary.sources===1489&&summary.claims===1507,'H369 summary is not current.');
need(!sources.some(x=>x.id==='AKB15-S1491')&&!claims.some(x=>x.id==='AKB15-C1508')&&!events.some(x=>x.id==='akb-2006-m-on-holiday-shibuya-fan-observation')&&!matrix.rows.some(x=>x.id==='H370'),'H370 already exists; inspect before retrying.');

const backup=resolve(root,'output/r15/backups/h370-before-apply-20261116');mkdirSync(backup,{recursive:false});
for(const f of [p.sources,p.claims,p.events,p.matrix,p.validator,p.summary,p.progress,p.tasks,p.readme,p.handoff,p.debug,p.inventory]){const dest=resolve(backup,f.replaceAll('/','__'));mkdirSync(dirname(dest),{recursive:true});copyFileSync(resolve(root,f),dest);}

sources.push({
 id:'AKB15-S1491',title:'うみのひの日記：M-ON!「Make On The Holiday」公開生放送の単一観察者記録',
 url:'https://uminohi.hatenadiary.org/archive/2006/06',published_at:'2006-06-17',
 publication_date_status:'The June 2006 archive search excerpt places the entry on June 17; the full page and post time were not retrieved.',
 retrieved_at:'2026-11-16',source_level:'D_contemporaneous_personal_blog_search_index_excerpt',
 observed_via:'Search-index excerpt of the June 17, 2006 diary shows an entry titled 「M-ON! Make On The Holiday」公開生放送＠「shibuya@future」, categorized as an AKB48 event, with the note 「スカひら隊。遠くからのんびり鑑賞。」. The excerpt supports one writer’s report of watching from afar at the named venue. Direct archive access was unavailable; it does not establish a ticket rule, full/official member lineup, exact event access, the complete program, satellite transmission, replay date or other viewers.',
 content_sensitivity:'one public contemporaneous fan observation; no author identity or general audience inference',
 rights_status:'metadata_and_limited_factual_paraphrase_only; no complete post copied',
 claims:['AKB15-C1508'],retrieval_status:'search_index_excerpt_only; direct_archive_unavailable; single_author_observation',
});
claims.push({
 id:'AKB15-C1508',
 claim:'「うみのひの日記」2006年6月檔案的搜尋索引列出6月17日「M-ON! Make On The Holiday」於「shibuya@future」公開生放送的文章，並記有作者遠處觀看「スカひら隊」。這是一位作者的同期在場觀察及其用語；原頁本次不可直讀。它不提供正式出演名單、該作者的入場資格／座位、完整演出內容、衛星頻道訊號或其他收視者資料。',
 source_ids:['AKB15-S1491'],event_date:'2006-06-17',known_since:'2006-06-17',
 date_precision:'The archive index dates the post and event title to June 17, 2006; exact show duration and time are not available.',
 verification_status:'one_contemporaneous_fan_archive_excerpt_reports_watching_from_afar_at_open_live_broadcast; direct_page_unavailable; cast_and_tv_relay_unknown',
 claim_type:'CONTEMPORANEOUS_SINGLE_FAN_OBSERVATION_OF_OPEN_MUSIC_BROADCAST',
 module:'FAN_MEDIA_CONTACT_AND_PUBLIC_EVENT_ACCESS',sensitivity:'normal',rights_status:'metadata_and_limited_factual_paraphrase_only',
 content_review_status:'Attribute 「スカひら隊」 and distant viewing to this one diarist. Do not infer the formal lineup, all viewers, admission terms or an M-ON subscription/replay route.',
});
events.push({
 id:'akb-2006-m-on-holiday-shibuya-fan-observation',generation:null,member_ids:[],member_names_ja:[],
 event_date:'2006-06-17',known_since:'2006-06-17',kind:'single_fan_observation_of_m_on_public_live_broadcast',
 source_ids:['AKB15-S1491'],claim_ids:['AKB15-C1508'],
 group_relation:'A single contemporaneous diary archive excerpt titles a June 17 open live 「Make On The Holiday」 broadcast at shibuya@future and says the writer watched 「スカひら隊」 from afar. The label is the author’s wording, not an official lineup.',
 verification_status:'one contemporaneous single-author observation excerpt; direct page unavailable; no official schedule, full roster or satellite-rebroadcast proof',
 actual_attendance:'One diarist says they watched from afar. This is not an audience count, admission record or proof of other viewers.',
 playability:'research_only; a fictional player already near Shibuya might notice a public music broadcast, or be unable to attend because of school, shift work, family, travel or lack of timely information. The source does not establish how the author accessed the viewing area or whether remote M-ON subscribers could watch. Missing it, hearing about it later or skipping remain valid paths; no runtime trigger is implemented.',
 scope_note:'「スカひら隊」 is the fan writer’s label; no individual performers are named. A later member profile lists June 21 as a repeat broadcast but explicitly attributes its data to Wikipedia, so that date is not independent or included as verified schedule.',
 related_event_ids:[],
});
matrix.rows.push({
 id:'H370',subject:'2006-06-17 M-ON!「Make On The Holiday」渋谷公開生放送の一人粉絲觀察',
 year_range:'2006-06-17 event/post; remote broadcast and replay scope unknown',claim_ids:['AKB15-C1508'],claim_source:p.claims,
 research_status:'A single archive-indexed contemporaneous diary titles the event as an open live broadcast at shibuya@future and says the author watched 「スカひら隊」 from afar. The original post was not directly retrieved. There is no official M-ON/AKB schedule, formal lineup, access rule, complete broadcast record, or independent confirmation of a June 21 replay. One later profile states June 17 and June 21 but declares Wikipedia as its source; it is not independent evidence.',
 runtime_status:'gap',runtime_verified:false,
 acceptance_contract:'可保存一位作者於2006-06-17遠處觀看公開生放送的粉絲記錄；「スカひら隊」保留為作者用語，不擴寫成正式七人cast。「公開」不等於任何玩家必能入場；節目完整內容、M-ON付費收視條件、6月21重播與玩家收看均未知。允許路過、聽說、因工作／學業／家庭錯過、後來才發現或略過；research-only、不新增成員候選／人年／runtime，凍結0.11／存檔／replay不變。',
 evidence:[p.sources+'#AKB15-S1491',p.claims+'#AKB15-C1508',p.events+'#akb-2006-m-on-holiday-shibuya-fan-observation',p.report],
 partial_mechanism_verified:false,tested_engine:'growth-0.12.0',
 note:'One contemporaneous fan archive excerpt only; no formal cast, verified subscription/replay access, member-year or runtime behavior.',
});matrix.counts.rows+=1;matrix.counts.checks+=1;matrix.counts.gap+=1;

let validator=readFileSync(resolve(root,p.validator),'utf8');
const h369Totals='sources.length===1489&&claims.length===1507&&groupEvents.length===1121&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===357&&historyMatrix.counts.checks===356&&historyMatrix.counts.gap===339&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
const h370Totals='sources.length===1490&&claims.length===1508&&groupEvents.length===1122&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===358&&historyMatrix.counts.checks===357&&historyMatrix.counts.gap===340&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
need(validator.includes(h369Totals),'H369 exact-total validator anchor missing.');validator=validator.replaceAll(h369Totals,h370Totals);
const marker='\nfunction validateH344ArtworkPresence';need(validator.includes(marker)&&!validator.includes("check('H370 keeps the M-ON viewing note"),'H370 validator insertion point missing or already applied.');
validator=validator.replace(marker,`
check('H370 keeps the M-ON viewing note as one attendee observation and leaves the formal cast unknown',()=>{
 const source=sources.find(x=>x.id==='AKB15-S1491'),claim=claims.find(x=>x.id==='AKB15-C1508');
 const event=groupEvents.find(x=>x.id==='akb-2006-m-on-holiday-shibuya-fan-observation'),row=historyMatrix.rows.find(x=>x.id==='H370');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md'),'utf8');
 requireValue(source?.published_at==='2006-06-17'&&source?.source_level==='D_contemporaneous_personal_blog_search_index_excerpt'&&source?.observed_via.includes('watched from afar')&&source?.retrieval_status.includes('direct_archive_unavailable'),'H370 must preserve the one diarist excerpt and its direct retrieval limit');
 requireValue(claim?.event_date==='2006-06-17'&&claim?.claim.includes('一位作者')&&claim?.claim.includes('正式出演名單'),'H370 claim must attribute the observation and retain cast/access unknowns');
 requireValue(event?.member_ids.length===0&&event?.actual_attendance.includes('One diarist')&&event?.verification_status.includes('no official schedule')&&event?.playability.startsWith('research_only'),'H370 must not invent performers, universal entry or remote viewing');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1508'&&report.includes('一位粉絲的遠距現場觀察')&&report.includes('新增0成員候選'),'H370 matrix and report must retain one-person scope and zero member data');
 requireValue(sources.length===1490&&claims.length===1508&&groupEvents.length===1122&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===358&&historyMatrix.counts.checks===357&&historyMatrix.counts.gap===340&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H370 exact totals must add one source, claim, group-only observation and research-only matrix check without member data');
});
${marker}`);writeFileSync(resolve(root,p.validator),validator,'utf8');

const report=`# H370 — M-ON!「Make On The Holiday」渋谷公開生放送與一位遠處觀察者

## 同期日記所保存的現場片段

「うみのひの日記」2006年6月檔案索引在6月17日列出一篇「M-ON! Make On The Holiday」公開生放送＠「shibuya@future」文章。條目歸於AKB48活動，摘要只寫「スカひら隊。遠くからのんびり鑑賞。」。這是目前找到的一位同期作者遠處觀看記錄；原始日記頁本次未能直讀，故不當成正式入場登記、完整觀眾名單或完整節目記錄。

這條現場觀察與H368名古屋預約棚錄預告、H369「POWER JAM」當晚電視提醒不同：H370提供一個具體的東京渋谷公開生放送場景，以及一位粉絲表示自己從遠處看；卻仍沒有節目台正式出演公告、可進場規則、活動時段、完整演出名單或Satellite傳輸紀錄。「スカひら隊」是日記作者的簡稱，不能據此把七人預定／正式成員逐一列出。

## 可發展的玩家遭遇（研究草稿，未實裝）

角色已在渋谷附近、當天又剛好知道公開生放送消息，可能停下腳步遠處觀看；學生可能要趕補習，輪班者可能要返工，外縣市來東京的人亦可能有交通預算與時間限制。即使角色看見人群，也不代表能進指定區域、接觸演出者或聽清全部內容。另一位玩家只在家聽同好講，或多年後才知道這一場，亦同樣合理。現存來源只記一位粉絲，不能當作普遍「渋谷路過都看得到」的規則。

## 日期與重播資料界線

- **2006-06-17**：日記索引日期與「公開生放送」題名；作者說自己遠處觀看。
- **正式名單、入場規則、場內觀眾與完整節目**：unknown。
- **2006-06-21重播**：後來成員資料頁有列，但同頁明言根據Wikipedia；沒有找到M-ON正式節目表，因此不計為獨立確認。
- **M-ON付費收視與玩家家中能否收看**：本批來源沒有提供，不能做成遠距玩家必然可看。

## 索引與驗收

- 新增S1491／C1508、1筆group-only一人觀察事件及矩陣H370。
- 新增0成員候選、人年、identity或date-presence；不把「スカひら隊」拆成個人出演名單。
- H370為research-only、runtime gap。0.11凍結、舊存檔、replay不變；驗證只檢查研究資料及凍結界線，非遊戲實玩。

## 來源

- [うみのひの日記：2006年6月檔案](https://uminohi.hatenadiary.org/archive/2006/06)：搜尋索引列6月17日的公開生放送文章與一行遠處觀看記述；本次原頁不可直讀。
- [前田敦子出演資料頁（Seesaa）](https://ashitawatashi.seesaa.net/)：列6月17日播出、6月21日重播，但明言資料來自Wikipedia，並非獨立台方證據。
`;
writeFileSync(resolve(root,p.report),report,'utf8');

wj(p.sources,sources);wj(p.claims,claims);wj(p.events,events);wj(p.matrix,matrix);
summary.latest_research_batch='H370';summary.latest_research_batch_date='2026-11-16';
summary.latest_research_batch_note='H370 adds one contemporaneous fan-diary excerpt describing a June 17 M-ON! Make On The Holiday open broadcast at shibuya@future and the writer viewing 「スカひら隊」 from afar. Formal cast, admission and remote M-ON/replay access remain unknown; the June 21 replay appears only in a derivative profile that cites Wikipedia.';
summary.latest_batch_sources_added=1;summary.latest_batch_claims_added=1;summary.latest_batch_group_events_added=1;summary.latest_batch_group_events_updated=0;summary.latest_batch_member_event_rows_added=0;summary.latest_batch_member_event_candidates_added=0;summary.latest_batch_new_member_years_added=0;wj(p.summary,summary);

topSection(p.progress,`### M-ON!「Make On The Holiday」渋谷公開生放送の一人觀察（H370）\n- [x] 新增S1491／C1508：2006-06-17同期日記索引以「公開生放送＠shibuya@future」為題，寫作者遠處觀看「スカひら隊」。這是單一粉絲現場觀察；原頁不可直讀，正式名單、入場規則、節目完整內容、衛星收視與6月21重播均未核。衍生成員資料頁自稱資料取自Wikipedia，不作獨立佐證。\n- [x] 新增1筆group-only觀察事件與矩陣H370；0成員候選／人年／身份／日期presence，不把「スカひら隊」拆成個人cast。全庫1,490來源／1,508主張／1,122群體事件／4,147成員候選；421身份、1,011來源人年（分母unknown）、2,695日期事實；矩陣358列（357 checks／340 gap／16 partial／2 reference-only／0 full），指定validator **376/376 PASS**。research-only；runtime／舊存檔／replay／凍結0.11未改。見[H370研究稿](docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md)。\n- [ ] H371：查另一類2006年公開媒體接觸（電台、雜誌或店頭螢幕），優先找同期官方節目表或當事人原記錄；不硬補個人名單。只跑指定research validator，不改runtime。`);
replaceLine(p.progress,'- [ ] H370：','- [x] H370已於上方完成；仍只是一人遠處觀察。下一項H371轉查另一類2006媒體接觸。');
topSection(p.tasks,`### H370｜2006年M-ON!渋谷公開生放送的粉絲目擊摘要\n- [x] 新增S1491／C1508及1筆group-only現場觀察事件、矩陣H370。同期粉絲日記索引列6月17日「Make On The Holiday」公開生放送＠shibuya@future，作者稱從遠處看「スカひら隊」；完整原頁、正式演出名單、進場規則、重播和遠距收看未知。0成員資料。全庫1,490／1,508／1,122／4,147；矩陣358／357 checks／340 gap／16 partial／2 reference；指定validator **376/376 PASS**。research-only，runtime／存檔／replay／凍結0.11未改。見[H370研究稿](docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md)。\n- [ ] H371：查另一種同期媒體接觸入口，不把不完整直播名單或重播日期湊成成員題材。`);
replaceLine(p.tasks,'- [ ] H370：','- [x] H370已完成；節目完整cast、重播及M-ON遠距收視仍unknown。');
topSection(p.handoff,`- **H370｜M-ON!「Make On The Holiday」渋谷目擊**（2026-11-16）：S1491／C1508取自同期日記搜尋摘錄，列6月17日「公開生放送＠shibuya@future」，作者說遠處觀看「スカひら隊」。原頁不可直讀；正式cast、入場規則、完整節目、M-ON遠距收視與6月21重播均未核，後來資料頁自稱取自Wikipedia。新增1來源／1主張／1 group-only觀察事件與矩陣H370；0成員候選／人年／identity／presence。總數1,490／1,508／1,122／4,147；421身份／1,011人年（分母unknown）／2,695日期事實；矩陣358／357 checks／340 gap／16 partial／2 reference／0 full；指定validator **376/376 PASS**。research-only；runtime／存檔／replay／凍結0.11未改。見[H370研究稿](docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md)。\n- **下一項H371**：查另一種2006媒體接觸入口（電台／雜誌／店頭媒體），優先找同期一手資料。`);
replaceLine(p.handoff,'- **下一項H370**','- **下一項H371**');
replaceLine(p.debug,'## Current checkpoint — after H369','## Current checkpoint — after H370');
replaceLine(p.debug,'- Latest approved research validator:','- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 376 passed, 0 failed.');
replaceLine(p.debug,'- Current corpus:','- Current corpus: 1,490 sources / 1,508 claims / 1,122 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine(p.debug,'- History matrix:','- History matrix: 358 rows / 357 checks / 340 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H370 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.');
replaceLine(p.debug,'- H369 adds','- H370 adds one diary-indexed Shibuya open-broadcast observation from a single writer; formal performers, admission, satellite access and the alleged June 21 replay are not confirmed. No member or runtime data was added.');
replaceLine(p.debug,'- Next H370:','- Next H371: research a different 2006 media route such as radio, magazines or store displays. Run only the specified research validator; no build/game/save/replay/browser tests.');
replaceLine(p.readme,'> 研究狀態（2026-11-16','> 研究狀態（2026-11-16，H370已整理）：R15現有1,490來源／1,508主張／1,122團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣358列（357 checks／340 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期376項。H361–H370均research-only；H368／H369保留名古屋、地方電視各一條來源受限紀錄；H370是單一作者在渋谷遠處觀看M-ON公開生放送的摘要，不把「スカひら隊」擴成個人cast；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(p.readme,'研究資料索引更新至2026-11-16，','研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H370均保留來源層級與research-only狀態。H370只記一位同期日記作者從遠處觀看M-ON!「Make On The Holiday」公開生放送；正式cast、觀眾規則、遠距收視及6月21重播未核，後來重播表自稱取自Wikipedia。總庫1,490來源／1,508主張／1,122團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣358／357／340 gap／16 partial／2 reference-only／0 full；指定研究validator **376/376 PASS**。H361–H370均未實裝，runtime／存檔／replay／凍結0.11未改。詳見[H370研究稿](docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md)、[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)及[當前交接](CODEX_HANDOFF.md)。');
topSection(p.inventory,`## H370｜M-ON!「Make On The Holiday」渋谷公開生放送（S1491／C1508）\n- [うみのひの日記：2006年6月檔案](https://uminohi.hatenadiary.org/archive/2006/06)：搜尋索引列6月17日公開生放送文章，作者稱從遠處觀看「スカひら隊」；原頁未直讀，不能據此建立正式cast或入場規則。\n- [Seesaa前田敦子資料頁](https://ashitawatashi.seesaa.net/)列6月17日／21日播出與重播，但明言來源為Wikipedia，故只記為衍生線索，不計獨立確認。詳見[H370研究稿](docs/research/akb-2006-m-on-make-on-the-holiday-shibuya-witness-h370.md)。`);
console.log('Applied H370 one-witness M-ON archive record. Run only: node scripts/validate-r15-research.mjs');
