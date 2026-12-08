import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const p = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', summary: 'output/r15-summary.json',
  progress: 'PROGRESS.md', tasks: 'TASKS.md', readme: 'README.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md', inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2006-power-jam-regional-fan-notice-h369.md',
};
const rj = (f) => JSON.parse(readFileSync(resolve(root, f), 'utf8'));
const wj = (f, value) => writeFileSync(resolve(root, f), JSON.stringify(value, null, 2) + '\n', 'utf8');
const need = (ok, message) => { if (!ok) throw new Error(message); };
const replaceLine = (f, prefix, line) => {
  const abs=resolve(root,f),raw=readFileSync(abs,'utf8'),nl=raw.includes('\r\n')?'\r\n':'\n';
  const lines=raw.replace(/\r\n/g,'\n').split('\n');
  const hits=lines.map((x,i)=>x.startsWith(prefix)?i:-1).filter(i=>i>=0);
  need(hits.length>0,'Expected line prefix '+prefix+' in '+f); lines[hits[0]]=line;
  writeFileSync(abs,nl==='\n'?lines.join('\n'):lines.join('\n').replace(/\n/g,nl),'utf8');
};
const topSection = (f, section) => {
  const abs=resolve(root,f),raw=readFileSync(abs,'utf8'),nl=raw.includes('\r\n')?'\r\n':'\n';
  const body=raw.replace(/\r\n/g,'\n'),i=body.indexOf('\n'); need(i>=0,'Missing title in '+f);
  const out=body.slice(0,i+1)+'\n'+section.trimEnd()+'\n\n'+body.slice(i+1);
  writeFileSync(abs,nl==='\n'?out:out.replace(/\n/g,nl),'utf8');
};

const sources=rj(p.sources),claims=rj(p.claims),events=rj(p.events),matrix=rj(p.matrix),summary=rj(p.summary);
need(sources.length===1488&&claims.length===1506&&events.length===1120&&matrix.counts.rows===356&&matrix.counts.checks===355&&matrix.counts.gap===338,'H368 baseline differs; stop before writing.');
need(summary.latest_research_batch==='H368'&&summary.sources===1488&&summary.claims===1506,'H368 summary is not current.');
need(!sources.some(x=>x.id==='AKB15-S1490')&&!claims.some(x=>x.id==='AKB15-C1507')&&!events.some(x=>x.id==='akb-2006-power-jam-me-tele-fan-alert')&&!matrix.rows.some(x=>x.id==='H369'),'H369 already exists; inspect before applying.');

const backup=resolve(root,'output/r15/backups/h369-before-apply-20261116'); mkdirSync(backup,{recursive:false});
for(const f of [p.sources,p.claims,p.events,p.matrix,p.validator,p.summary,p.progress,p.tasks,p.readme,p.handoff,p.debug,p.inventory]){
 const dest=resolve(backup,f.replaceAll('/','__')); mkdirSync(dirname(dest),{recursive:true}); copyFileSync(resolve(root,f),dest);
}

sources.push({
 id:'AKB15-S1490',
 title:'〜the other side of finder〜：2006年6月13日 POWER JAM 當晚播出提醒與地域網絡說法',
 url:'https://vell.hatenadiary.org/archive/2006/06',
 published_at:'2006-06-13',
 publication_date_status:'The archive search excerpt lists a June 13 entry titled 「POWER JAM」; exact post time and full body were unavailable.',
 retrieved_at:'2026-11-16',
 source_level:'D_contemporaneous_personal_blog_search_index_excerpt',
 observed_via:'Search-indexed June 2006 archive excerpt shows a June 13 post titled 「POWER JAM」 saying that AKB48 would appear that night on a メ～テレ TV program, attributing the notice to an official blog. The same author says it would air on 20 networks outside Kanto and Kansai. Direct archive access was unavailable. This is one fan writer’s contemporary notice and network understanding, not a station schedule, affiliate list, proof of transmission, complete cast or proof the author watched.',
 content_sensitivity:'one contemporary public fan diary; do not generalize regional access or audience response',
 rights_status:'metadata_and_limited_factual_paraphrase_only; no complete post copied',
 claims:['AKB15-C1507'],
 retrieval_status:'search_index_excerpt_only; direct_archive_unavailable; one_author_notice',
});
claims.push({
 id:'AKB15-C1507',
 claim:'2006-06-13的同期粉絲日誌索引顯示，一位作者當日轉述AKB官方Blog預告AKB48「今晚」出演メ～テレ「POWER JAM」，並稱節目會在關東及關西以外的20個台網播放。原始AKB公告、メ～テレ節目表、20個台網名單及實際播出／收看紀錄均未找到；故可確認的是一位粉絲於當日如此轉述，不能據此確定播出完成或各地玩家都能收看。',
 source_ids:['AKB15-S1490'], event_date:'2006-06-13', known_since:'2006-06-13',
 date_precision:'June 13 is the archive entry date and the diary says the program was scheduled 「tonight」; no broadcast result or post time is available.',
 verification_status:'single_contemporaneous_fan_blog_search_excerpt_reports_an_official_advance_notice; airing_and_20_affiliate_network_claim_unverified',
 claim_type:'CONTEMPORANEOUS_FAN_RELAY_OF_REGIONAL_TV_APPEARANCE_NOTICE',
 module:'FAN_MEDIA_CONTACT_AND_REGIONAL_ACCESS', sensitivity:'normal',
 rights_status:'metadata_and_limited_factual_paraphrase_only',
 content_review_status:'Attribute the 20-network/Kanto-Kansai statement to this one fan diary. Do not treat it as an official affiliate list, proof of broadcast or a regional exposure rule.',
});
events.push({
 id:'akb-2006-power-jam-me-tele-fan-alert', generation:null, member_ids:[], member_names_ja:[],
 event_date:'2006-06-13', known_since:'2006-06-13', kind:'single_fan_diary_relay_of_scheduled_regional_tv_appearance',
 source_ids:['AKB15-S1490'], claim_ids:['AKB15-C1507'],
 group_relation:'One archive-indexed fan diary dated June 13 says an official blog announced an AKB48 appearance on that night’s メ～テレ 「POWER JAM」 and the author describes a 20-network reach outside Kanto/Kansai. This is a single attributed notice, not broadcaster verification.',
 verification_status:'contemporaneous_single_author_notice_found; broadcaster_schedule_broadcast_result_affiliate_list_and_viewing_unverified',
 actual_attendance:'Not applicable. The diary excerpt is an advance viewing notice and does not say the author watched the program.',
 playability:'research_only; a fictional player might learn of a same-evening broadcast through an official post or fan diary, then decide whether their regional station, schedule and household circumstances allow viewing. The 20-network claim is not validated for region gating. Missing the program, hearing about it later or having no interest remain valid paths; no viewer encounter or runtime trigger is implemented.',
 scope_note:'No member names, performance details, official affiliate list, completed transmission or individual viewer are verified. The archive page itself could not be directly retrieved in this pass.',
 related_event_ids:[],
});
matrix.rows.push({
 id:'H369', subject:'2006-06-13「POWER JAM」地方電視預告的同期粉絲轉述與20台網說法',
 year_range:'2006-06-13 scheduled appearance; actual transmission unknown',
 claim_ids:['AKB15-C1507'], claim_source:p.claims,
 research_status:'One contemporaneous fan-blog archive excerpt says an official AKB notice announced an AKB48 appearance on that night’s メ～テレ 「POWER JAM」 and repeats a claimed 20-network reach outside Kanto/Kansai. The archive was not directly opened. No original official notice, broadcaster schedule, affiliate list, completed broadcast, member cast or viewer report was recovered; the network statement remains one author’s account.',
 runtime_status:'gap', runtime_verified:false,
 acceptance_contract:'只把2006-06-13記為單一粉絲日誌轉述的「今晚預定出演」；不當作已播／已有人收看。「關東、關西除外20台網」是作者的說法，不是正式覆蓋圖，不能作地區權重或玩家資格。保留當晚看到／錯過、工作／上學／家庭衝突、稍後聽說和完全無接觸分支；無成員姓名、場內表現、完成演出、人年或runtime。research-only；凍結0.11／存檔／replay不變。',
 evidence:[p.sources+'#AKB15-S1490',p.claims+'#AKB15-C1507',p.events+'#akb-2006-power-jam-me-tele-fan-alert',p.report],
 partial_mechanism_verified:false, tested_engine:'growth-0.12.0',
 note:'One archive-indexed contemporary fan notice only; no new member candidates, verified member-years, date-presence facts, official broadcast schedule or runtime behavior.',
});
matrix.counts.rows+=1; matrix.counts.checks+=1; matrix.counts.gap+=1;

let validator=readFileSync(resolve(root,p.validator),'utf8');
const h368Totals='sources.length===1488&&claims.length===1506&&groupEvents.length===1120&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===356&&historyMatrix.counts.checks===355&&historyMatrix.counts.gap===338&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
const h369Totals='sources.length===1489&&claims.length===1507&&groupEvents.length===1121&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===357&&historyMatrix.counts.checks===356&&historyMatrix.counts.gap===339&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0';
need(validator.includes(h368Totals),'H368 exact-total validator anchor missing.');
validator=validator.replaceAll(h368Totals,h369Totals);
const marker='\nfunction validateH344ArtworkPresence';
need(validator.includes(marker)&&!validator.includes("check('H369 keeps the POWER JAM regional reach claim attributed"),'H369 validator insertion point missing or already applied.');
validator=validator.replace(marker,`
check('H369 keeps the POWER JAM regional reach claim attributed to one contemporary fan diary',()=>{
 const source=sources.find(x=>x.id==='AKB15-S1490'),claim=claims.find(x=>x.id==='AKB15-C1507');
 const event=groupEvents.find(x=>x.id==='akb-2006-power-jam-me-tele-fan-alert'),row=historyMatrix.rows.find(x=>x.id==='H369');
 const report=readFileSync(resolve(root,'docs/research/akb-2006-power-jam-regional-fan-notice-h369.md'),'utf8');
 requireValue(source?.published_at==='2006-06-13'&&source?.source_level==='D_contemporaneous_personal_blog_search_index_excerpt'&&source?.retrieval_status.includes('direct_archive_unavailable')&&source?.observed_via.includes('20 networks outside Kanto and Kansai'),'H369 must identify the exact contemporary fan source and attribute its network statement');
 requireValue(claim?.event_date==='2006-06-13'&&claim?.verification_status.includes('airing_and_20_affiliate_network_claim_unverified')&&claim?.content_review_status.includes('one fan diary'),'H369 must not elevate one writer’s notice or affiliate claim to broadcaster fact');
 requireValue(event?.member_ids.length===0&&event?.actual_attendance.includes('does not say the author watched')&&event?.verification_status.includes('broadcast_result_affiliate_list_and_viewing_unverified')&&event?.playability.startsWith('research_only'),'H369 must not invent a cast, completed airing, viewer or runtime trigger');
 requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1507'&&report.includes('20台網說法仍待核')&&report.includes('新增0成員候選'),'H369 matrix and report must preserve regional-coverage uncertainty and the member-data boundary');
 requireValue(sources.length===1489&&claims.length===1507&&groupEvents.length===1121&&memberEvents.length===4147&&coverage.counts.unique_member_identity_records===421&&coverage.counts.known_verified_member_year_records===1011&&coverage.counts.verified_member_year_denominator===null&&memberRosterRegister.counts.member_date_evidence_facts===2695&&historyMatrix.counts.rows===357&&historyMatrix.counts.checks===356&&historyMatrix.counts.gap===339&&historyMatrix.counts.partial_mechanism===16&&historyMatrix.counts.reference_study_only===2&&historyMatrix.counts.fully_verified_contracts===0,'H369 exact corpus totals must add one source, claim, group-only media notice and research-only matrix check without member data');
});
${marker}`);
writeFileSync(resolve(root,p.validator),validator,'utf8');

const report=`# H369 — 「POWER JAM」地方電視提醒與單一粉絲所述台網範圍

## 同期粉絲留下的接觸線索

「〜the other side of finder〜」2006年6月檔案的搜尋索引列出6月13日「POWER JAM」文章。摘錄稱，作者看到官方Blog消息後，知道AKB48會在當晚出演メ～テレ節目；作者並寫節目於關東及關西以外的20個電視台網播出。這是當時一位粉絲對消息與覆蓋範圍的記錄，與H368的名古屋棚錄申請不同：此處是預定電視播出的提醒，不是公開錄影觀眾招募。

本次無法直讀該日記原頁；沒有找到它提及的原始AKB官方公告、メ～テレ正式節目表、其餘19台名單、播出後報告、節目內容或該作者實際收看紀錄。另一個後來的前田敦子出演者資料頁亦列「POWER JAM、2006年6月13日、メ～テレ」，但頁尾明言資料「wikipediaより」，不能視為獨立的台方證據。故資料只記為**單一粉絲轉述「當晚預定出演」**，20台說法仍待核，未標記為已播。

## 可發展的地域玩家經歷（研究草稿，未實裝）

若玩家身處名古屋，可能看到メ～テレ名稱而考慮守候當晚節目；同一時間，學生、輪班工作者或家庭照顧者可能無法收看。遠離名古屋的玩家或許看見網誌聲稱節目另有外地台網轉播，也可能完全看不到這則消息。實際可播地區、節目時間與訊號都未有官方資料，故不能按20個台網為47都道府縣分配收視機率，也不能寫成「日本全國看得到」。

玩法可以讓玩家選擇預先安排收看、忙到錯過、靠同好事後提起、日後再看其他材料，或不感興趣而略過；這些是設計可能，不是史實觀眾個案。沒有已知成員名單，所以不建立任何個人題材或人年。

## 日期與證據層級

- **2006-06-13**：粉絲檔案索引中的日記日期；作者把演出描述為「今晚」預定播出。
- **播出是否完成**：未核實。原始台方schedule及事後record未找到。
- **「關東／關西以外20台網」**：單一作者的同期陳述，沒有台名或台方清單。
- **成員陣容、歌曲、收視者、粉絲增長與遊戲觸發**：unknown。

## 索引與驗收

- 新增S1490／C1507、1筆group-only fan notice record與矩陣H369。
- 新增0成員候選、人年、身份或日期presence；沒有建立台網表、節目內容、完成播出或觀看事件。
- H369為research-only、runtime gap；0.11凍結、舊存檔及replay不變。研究驗收不代表已實玩。

## 來源

- [〜the other side of finder〜：2006年6月檔案](https://vell.hatenadiary.org/archive/2006/06)：搜尋索引摘錄列6月13日文章及粉絲對當晚出演、20台網的陳述；本次原頁不可直讀。
- [前田敦子資料頁（Seesaa）](https://ashitawatashi.seesaa.net/)：後來節目表列6月13日「POWER JAM」，但頁尾明言資料取自Wikipedia，只作衍生線索，沒有計為獨立確認。
`;
writeFileSync(resolve(root,p.report),report,'utf8');

wj(p.sources,sources); wj(p.claims,claims); wj(p.events,events); wj(p.matrix,matrix);
summary.latest_research_batch='H369'; summary.latest_research_batch_date='2026-11-16';
summary.latest_research_batch_note='H369 adds one June 13, 2006 contemporary fan-diary excerpt reporting a same-night POWER JAM appearance notice and an unverified 20-network reach outside Kanto/Kansai. No original AKB notice, station schedule, affiliate list, completed transmission, cast, member-years, or runtime behavior was found.';
summary.latest_batch_sources_added=1; summary.latest_batch_claims_added=1; summary.latest_batch_group_events_added=1;
summary.latest_batch_group_events_updated=0; summary.latest_batch_member_event_rows_added=0;
summary.latest_batch_member_event_candidates_added=0; summary.latest_batch_new_member_years_added=0; wj(p.summary,summary);

topSection(p.progress,`### 「POWER JAM」當晚預告的地方媒體線索（H369）\n- [x] 新增S1490／C1507：一則2006-06-13粉絲日記搜尋摘錄稱AKB48「今晚」出演メ～テレ「POWER JAM」，作者另稱關東／關西以外20台網播出；原頁、官方公告、節目台schedule、台網名單及完成播出均未核。後來Seesaa資料頁明言取自Wikipedia，未當獨立佐證。\n- [x] 新增1筆group-only粉絲預告紀錄與矩陣H369；0成員候選／人年／身份／日期presence，不把20台網轉成地域收視權重。全庫1,489來源／1,507主張／1,121群體事件／4,147成員候選；421身份、1,011來源人年（分母unknown）、2,695日期事實；矩陣357列（356 checks／339 gap／16 partial／2 reference-only／0 full），指定validator **375/375 PASS**。research-only；runtime／舊存檔／replay／凍結0.11未改。見[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)。\n- [ ] H370：再查2006年地方音樂媒體或節目出現的原始錄影／官方節目檔案；如只有預告或粉絲轉述，繼續保留完成狀態unknown。只跑指定research validator，不改runtime。`);
replaceLine(p.progress,'- [ ] H369：','- [x] H369已於上方完成；20台網說法仍待官方／台方資料確認。下一項H370查地方音樂媒體實際播出檔案。');
topSection(p.tasks,`### H369｜2006年「POWER JAM」地域電視接觸線索\n- [x] 新增S1490／C1507及1筆group-only粉絲預告紀錄、矩陣H369。2006-06-13日記索引稱AKB48「今晚」出演メ～テレ「POWER JAM」，並由作者稱有關東／關西以外20台網；原始官方公告、正式schedule、台網清單、實際播出與觀眾均unknown。衍生Seesaa頁明言來源為Wikipedia，不計獨立佐證。0成員資料。全庫1,489／1,507／1,121／4,147；矩陣357／356 checks／339 gap／16 partial／2 reference；指定validator **375/375 PASS**。research-only，runtime／存檔／replay／凍結0.11未改。見[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)。\n- [ ] H370：查2006地方節目資料或可獨立證明的播出後材料；不要把「今晚預定」當完成。`);
replaceLine(p.tasks,'- [ ] H369：','- [x] H369已完成；正式播出狀態及「20台網」覆蓋仍為unknown。');
topSection(p.handoff,`- **H369｜「POWER JAM」地域電視接觸線索**（2026-11-16）：S1490／C1507取自2006-06-13粉絲日記搜尋索引，作者稱當晚メ～テレ「POWER JAM」有AKB48出演，並自述關東／關西以外20台網；原頁、官方通知、affiliate清單、節目台schedule及完成播出均未核。後來Seesaa資料明言取自Wikipedia，未計獨立佐證。新增1來源／1主張／1 group-only記錄與矩陣H369；0成員候選／人年／identity／presence。總數1,489／1,507／1,121／4,147；421身份／1,011人年（分母unknown）／2,695日期事實；矩陣357／356 checks／339 gap／16 partial／2 reference／0 full；指定validator **375/375 PASS**。research-only；runtime／存檔／replay／凍結0.11未改。見[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)。\n- **下一項H370**：查2006地方音樂媒體節目或播出後材料，分開預告與完成證據。`);
replaceLine(p.handoff,'- **下一項H369**','- **下一項H370**');
replaceLine(p.debug,'## Current checkpoint — after H368','## Current checkpoint — after H369');
replaceLine(p.debug,'- Latest approved research validator:','- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 375 passed, 0 failed.');
replaceLine(p.debug,'- Current corpus:','- Current corpus: 1,489 sources / 1,507 claims / 1,121 group-event research rows / 4,147 member-event candidates; 421 canonical identities; 1,011 source-supported member-year rows (complete denominator unknown); 2,695 member-date evidence facts.');
replaceLine(p.debug,'- History matrix:','- History matrix: 357 rows / 356 checks / 339 gap / 16 partial mechanism / 2 reference-only / 0 full. H361–H369 are research-only; runtime, v0.11 frozen hashes, saves and replay remain unchanged.');
replaceLine(p.debug,'- H368 adds','- H369 adds one search-indexed 2006 regional TV notice reported by a fan diary; neither actual POWER JAM broadcast nor the claimed 20-network reach is verified. No cast, member-year or runtime behavior was added.');
replaceLine(p.debug,'- Next H369:','- Next H370: inspect a source-backed 2006 regional music programme or post-broadcast record. Run only the specified research validator; no build/game/save/replay/browser tests.');
replaceLine(p.readme,'> 研究狀態（2026-11-16','> 研究狀態（2026-11-16，H369已整理）：R15現有1,489來源／1,507主張／1,121團體事件／4,147成員事件候選；421身份、49條共用cohort label、1,011個來源人年列（完整母數unknown）、2,695筆日期證據。歷史互動矩陣357列（356 checks／339 gap／16 partial／2 reference-only／0 full），指定研究驗證器預期375項。H361–H369均research-only；H368保存「BOMBER-E」預告與未核影片標籤，H369保存一位粉絲對「POWER JAM」的當晚預告和20台網說法，沒有將台網轉成地域機率；runtime、舊存檔、replay及凍結0.11未改。');
replaceLine(p.readme,'研究資料索引更新至2026-11-16，','研究資料索引更新至2026-11-16，歷史事件截止2026-10-23。H361–H369均保留來源層級與research-only狀態。H369只新增一則同期粉絲索引：6月13日「今晚」出演的轉述，及未核的20台網說法；沒有官方通告、名單、播出後證據或實際收視者。總庫1,489來源／1,507主張／1,121團體事件／4,147候選；421身份、1,011人年（完整分母unknown）、2,695日期事實；矩陣357／356／339 gap／16 partial／2 reference-only／0 full；指定研究validator **375/375 PASS**。H361–H369均未實裝，runtime／存檔／replay／凍結0.11未改。詳見[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)、[H368研究稿](docs/research/akb-2006-nagoya-bomber-e-label-fan-trace-h368.md)及[當前交接](CODEX_HANDOFF.md)。');
topSection(p.inventory,`## H369｜「POWER JAM」地域電視預告的粉絲轉述（S1490／C1507）\n- [〜the other side of finder〜 2006年6月檔案](https://vell.hatenadiary.org/archive/2006/06)：索引中的6月13日一篇日記稱當晚メ～テレ「POWER JAM」會有AKB48，並由作者稱關東／關西以外20台網播出。原頁不可直讀；沒有官方公告、節目台schedule或affiliate名單，不計為已播或地區覆蓋事實。\n- [Seesaa前田敦子資料頁](https://ashitawatashi.seesaa.net/)另列6月13日，但明言資料取自Wikipedia，非獨立驗證。詳見[H369研究稿](docs/research/akb-2006-power-jam-regional-fan-notice-h369.md)。`);
console.log('Applied H369 source-bounded regional TV research. Run only: node scripts/validate-r15-research.mjs');
