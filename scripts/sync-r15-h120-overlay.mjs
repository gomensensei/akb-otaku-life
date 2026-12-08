import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const readJson=(path)=>JSON.parse(readFileSync(resolve(root,path),'utf8'));
const writeJson=(path,value)=>writeFileSync(resolve(root,path),`${JSON.stringify(value,null,2)}\n`,'utf8');
const summary=readJson('output/r15-summary.json');
const validation=readJson('output/r15/research-validation.json');
const matrix=readJson('config/qa/history-interaction-matrix.json');
const sources=readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims=readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events=readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents=readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage=readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const applySummary=readJson('output/r15-h120-apply-summary.json');
const checks=validation.passed+validation.failed;
const newYears=coverage.counts.known_verified_member_year_records-applySummary.baseline_verified_member_year_records;
const pack=`${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine=`- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed===0?'PASS':'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h120=`H120（2026-10-27）：研究2012–2013「UZA」首演、雙Center、劇場盤抽選、不同版本特典及全國握手會路線。新增9來源／9主張／8團體事件／18筆成員題材；大島優子、松井珠理奈各一筆已報道首演題材，福岡場16名只保留scheduled-only、不計完成活動。握手中選率、個人購買與赴場未知；時間標記錯誤只見官方索引標題、全文未取得。首週112.9萬枚標為同期報道轉述的Oricon初週銷售，未改runtime／存檔／replay。詳見[H120研究稿](docs/research/akb-2012-uza-release-and-event-access-h120.md)。`;

function editLines(path,edit){const file=resolve(root,path);const lines=readFileSync(file,'utf8').split(/\r?\n/);edit(lines);writeFileSync(file,lines.join('\n').replace(/\n+$/,'')+'\n','utf8');}
function replacePrefix(lines,prefix,value){const i=lines.findIndex(line=>line.startsWith(prefix));if(i<0)throw new Error(`Missing current document line: ${prefix}`);lines[i]=value;}
function upsertAfter(lines,anchor,marker,value){const existing=lines.findIndex(line=>line.startsWith(marker));if(existing>=0){lines[existing]=value;return;}const i=lines.findIndex(line=>line.startsWith(anchor));if(i<0)throw new Error(`Missing insertion anchor: ${anchor}`);lines.splice(i+1,0,'',value);}

editLines('PROGRESS.md',(lines)=>{
  upsertAfter(lines,'- H119（2026-10-27）','- H120（2026-10-27）','- '+h120);
  replacePrefix(lines,'- R15當前可重跑資料整理：','- R15當前可重跑資料整理：依序執行`node scripts/apply-akb-2012-uza-h120.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；批次腳本保留。H120新增9來源／9主張／8團體事件／18成員題材，福岡預告成員仍scheduled-only；research-only。');
  replacePrefix(lines,'- History matrix',matrixLine+` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines,'- 研究資料驗收','- 研究資料驗收 **'+validation.passed+'/'+checks+(validation.failed===0?' PASS':'，有失敗')+'**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md',(lines)=>{
  upsertAfter(lines,'- [x] H119（2026-10-27）','- [x] H120（2026-10-27）','- [x] '+h120);
  replacePrefix(lines,'- [x] 最新總數','- [x] 最新總數'+pack+' 年度題材參考線：未知母數不計完成率。H120已把劇場盤抽選與全國握手券分開；福岡名單只算排程。');
  replacePrefix(lines,'- [x] History matrix','- [x] '+matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md',(lines)=>{
  upsertAfter(lines,'- H119（2026-10-27）','- H120（2026-10-27）','- '+h120);
  replacePrefix(lines,'- 最新pack：','- 最新pack：'+pack+' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines,'- History matrix',matrixLine+' H120仍為research-only，未接runtime。');
  replacePrefix(lines,'- 最近重跑的命令：','- 最近重跑的命令：`node scripts/apply-akb-2012-uza-h120.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；非遊戲測試。');
  replacePrefix(lines,'2. H69–H119','2. H69–H120已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑、東京ドーム、じゃんけん大會、2012組閣與「UZA」首演／抽選握手／福岡場路線。抽選率未知、福岡16名未證實完成演出；接續自主擴展不同年代與生活條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md',(lines)=>{
  upsertAfter(lines,'- H119（2026-10-27）','- H120（2026-10-27）','- '+h120);
  replacePrefix(lines,'- 最新研究pack：','- 最新研究pack：'+pack+' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines,'- History matrix',matrixLine+' H120研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines,'- 最近重跑的命令：','- 最近重跑的命令：`node scripts/apply-akb-2012-uza-h120.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md',(lines)=>{
  replacePrefix(lines,'> 研究狀態：','> 研究狀態：R15累積'+pack+'最新H120（「UZA」首演、單曲格式、劇場盤抽選與全國握手會）為research-only；新增8個團體事件、18筆成員題材，其中福岡16人是scheduled-only，未接runtime或存檔。');
  replacePrefix(lines,'研究資料更新至','研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為'+pack+'1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H120涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、巡演、東京ドーム、じゃんけん大會、2012年組閣及「UZA」首演／握手會路線；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H120區分劇場盤抽選與全國握手券、官方排程與實際出席；抽選率、購買和到場未知，握手券時間錯誤全文未取得。銷量只作同期報道口徑，不視為個人責任。所有遭遇research-only，未改runtime／存檔。本輪研究validator '+validation.passed+'/'+checks+(validation.failed===0?' PASS':' 有失敗')+'（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H120「UZA」研究](docs/research/akb-2012-uza-release-and-event-access-h120.md)、[H119組閣研究](docs/research/akb-2012-team-shuffle-h119.md)、[H118じゃんけん大会研究](docs/research/akb-2012-third-janken-tournament-h118.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath=resolve(root,'SOURCE_INVENTORY.md');
let inventory=readFileSync(inventoryPath,'utf8');
inventory=inventory.replace('# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27)','# 來源與使用範圍：R15累積索引與2005–2013早期史實（2026-10-27)');
inventory=inventory.replace('# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27）','# 來源與使用範圍：R15累積索引與2005–2013早期史實（2026-10-27）');
const oldSummary='此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart=inventory.indexOf(oldSummary);if(summaryStart<0)throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd=inventory.indexOf('\n',summaryStart);
const inventorySummary=`${oldSummary}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H120涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展、巡演、Team B節目、2012東京ドーム、じゃんけん大會、組閣／新Team公演與「UZA」首演及握手路線；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory=inventory.slice(0,summaryStart)+inventorySummary+inventory.slice(summaryEnd);
const h120Heading='### 2012–2013「UZA」首演、劇場盤抽選與全國握手路線（H120；S673–S681／C667–C675）';
const h120Section=`${h120Heading}\n\n- 9月18日じゃんけん大会開始前先披露「UZA」，同期報道點名大島優子、松井珠理奈雙Center；不把表演宣傳和猜拳結果混為一談。\n- 9月24日官方劇場盤公告列1000日圓、指定成員及部次、抽選、隨機生寫真、本人照合和幕張三個握手日期。10月18日登錄不備分再販有自己的數量／代引／地址限制，不能泛化成一般申購。官方索引另列握手券時間標記錯誤致歉，但全文目前無法直接取得，修正內容不明。\n- 10月31日「UZA」發售；唱片公司Type-A頁及官方店舖文章列各版本新Team歌曲、Dance ver.、初回盤握手券與Request Hour投票券。11月6日日刊スポーツ報道轉述首週112.9萬枚與連續第15作週榜首位；按同期報道的首週口徑記錄。\n- 2013年2月的全國握手券路線依①／②分場，與劇場盤事前指定成員／部次不同。福岡公告預列16名、mini FM及當日流程，成員列表保持scheduled-only，未計實際出席。新增9來源／9主張／8團體事件／18筆成員題材；沒有增加已核人年。玩家故事、抽選結果、買碟與到場都未接runtime。來源：[UZA首演報道](https://www.cinematoday.jp/news/N0045915)、[官方劇場盤公告](https://www.akb48.co.jp/news/detailpage/8250)、[KING RECORDS產品頁](https://www.kingrecords.co.jp/cs/g/gKIZM-173/)、[官方發售日說明](https://www.akb48.co.jp/news/detail.php?id=8671)、[官方福岡場公告](https://www.akb48.co.jp/news/detailpage/9721)、[同期榜單報道](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20121106-1042968.html)。詳見[H120研究稿](docs/research/akb-2012-uza-release-and-event-access-h120.md)。\n\n`;
if(!inventory.includes(h120Heading)){const anchor='### 2012東京ドーム組閣：Team 4終止、A/K/B新制與ウェイティング公演（H119；S664–S672／C658–C666）';const index=inventory.indexOf(anchor);if(index<0)throw new Error('Missing H119 section in SOURCE_INVENTORY');inventory=inventory.slice(0,index)+h120Section+inventory.slice(index);}
writeFileSync(inventoryPath,inventory,'utf8');

const latestBatch='H120: 2012–2013 UZA premiere/double-center report, theater-edition lottery and handshake timetable, product types, separate national-event ticket routes and scheduled Fukuoka roster; nine sources, nine claims, eight group events and 18 member topics; research-only';
Object.assign(summary.implementation,{
  source_count:sources.length,claim_count:claims.length,early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  source_discovered_member_candidates:coverage.counts.source_discovered_candidate_names,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks,history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism,history_matrix_gaps:matrix.counts.gap,history_matrix_gap:matrix.counts.gap,
  latest_batch:latestBatch,latest_batch_sources_added:9,latest_batch_claims_added:9,latest_batch_group_events_added:8,
  latest_batch_member_event_rows_added:applySummary.member_topic_rows_added,latest_batch_new_member_years:newYears,
  research_validation_passed:validation.passed,research_validation_failed:validation.failed,
  research_validation:`${validation.passed}/${checks} ${validation.failed===0?'PASS':'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage,{
  latest_batch:'H120: two completed named UZA center topics plus 16 scheduled-only Fukuoka roster candidates; no new unique member-year records or completed event attendance inferred; research-only',
  latest_batch_sources_added:9,latest_batch_claims_added:9,latest_batch_group_events_added:8,
  latest_batch_member_event_rows:applySummary.member_topic_rows_added,latest_batch_new_member_years:newYears,latest_batch_new_member_year_names:[],
});
Object.assign(summary,{latest_batch_member_event_rows:applySummary.member_topic_rows_added,latest_batch_new_member_years:newYears});
writeJson('output/r15-summary.json',summary);
console.log(JSON.stringify({latest_batch:'H120',validator:`${validation.passed}/${checks}`,new_member_years:newYears,counts:{sources:sources.length,claims:claims.length,group_events:events.length,member_event_candidates:coverage.counts.source_member_event_candidate_rows,identities:coverage.counts.unique_member_identity_records,verified_member_years:coverage.counts.known_verified_member_year_records,matrix_rows:matrix.rows.length,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap}}));
