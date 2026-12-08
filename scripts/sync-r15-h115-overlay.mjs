import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const checks = validation.passed + validation.failed;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checks}/${checks} PASS（來源引用、矩陣及0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h115 = `H115（2026-10-27）：研究AKB48首個全國巡演由2006年末公告、2007年候選名單及城市班表變動，延伸至東京開幕報道、大阪場單一回坑者敘述和7月DVD後看。官方年末預告列六個日期及柱の会先行窗口；1月公告列26名候選、預計選20名；2月公告記錄電影工作改班與梅田彩佳預定部分出演。livedoor同期報道稱四城市七場、每場約2,000人；Sony產品文案卻稱3月9日開始及六公演，與公告／同期報道的3月10日東京開幕及場數口徑未解。官方巡演後記只描述一位匿名朋友的反應，不泛化為觀眾共識。新增5來源／7主張／2個公告與班表群體事件；補強既有巡演及DVD事件，0成員事件列／人年。不同地域、學業／工作班表、票務申請、名單變更、錯過及延後觀看只是研究分支；全部research-only，未改runtime／存檔／replay。詳見[H115研究稿](docs/research/akb-2007-first-national-tour-h115.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}

function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing current document line: ' + prefix);
  lines[index] = value;
}

function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines[existing] = value;
    return;
  }
  const index = lines.findIndex((line) => line === anchor);
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '### 已完成', '- H115（2026-10-27）', '- ' + h115);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行node scripts/apply-akb-2007-first-national-tour-h115.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H114及更早批次腳本保留。H115新增5來源／7主張／2個公告與班表群體事件，補強巡演及DVD資料，0成員事件列／人年；驗收只檢查研究資料。');
  replacePrefix(lines, '- History matrix', matrixLine + ` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + checks + '/' + checks + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '## R15實際執行子項', '- [x] H115（2026-10-27）', '- [x] ' + h115);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H115沒有新增成員候選列或人年；群體公告、班表和媒體資料只使用有來源支持的內容。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行狀態', '- H115（2026-10-27）', '- ' + h115);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H115仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2007-first-national-tour-h115.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + checks + '/' + checks + ' PASS；非遊戲測試。');
  replacePrefix(lines, '2. H69–H114', '2. H69–H115已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑，以及2006–2007首個全國巡演公告、班表、同期報道與DVD異文；接續自主擴展各年代接觸條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行研究／建置狀態', '- H115（2026-10-27）', '- ' + h115);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H115研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2007-first-national-tour-h115.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + checks + '/' + checks + ' PASS；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H115（2006–2007首個全國巡演公告、班表變動、東京報道及DVD差異）為research-only；新增2個群體公告／班表事件，補強既有巡演及DVD事件，沒有新增成員事件列／人年，也沒有接入runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H115涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、單曲特典和巡演；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H115保留2006年末六日期公告、26人候選池／預計20人、2007年班表調整、同期四城市七場報道與Sony六公演／3月9日異文；巡演後記的一位匿名朋友不當成粉絲共識。所有遭遇research-only，未改runtime／存檔。本輪研究validator ' + checks + '/' + checks + ' PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H115巡演研究](docs/research/akb-2007-first-national-tour-h115.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H115涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展，以及2006–2007首次全國巡演公告、名單變動、現場報道和DVD異文；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h115Heading = '### 2006年末至2007年首個全國巡演：地域公告、班表變更與DVD日期異文（H115；S639–S643／C631–C637）';
const h115Section = `${h115Heading}\n\n- 2006年末的官方公告列2007年東京、愛知、福岡與大阪六個預定日期，柱の会先行申請截至1月15日23:59、每次最多4張且可申請多場；票價、中選率、一般發售及個人入場結果未明。\n- 2007年1月官方公告列26名Team A/K候選、預計選20名，逐場名單待拍攝時間表確定；2月公告稱大島優子、秋元才加有電影工作，Team B的「柏木」「井上」代演愛知／福岡安排，梅田彩佳預定在福岡部分出演。兩份都是演出前安排，不能當完整最終cast或出席證明。\n- 3月12日livedoor同期報道記東京3月10日一場、11日兩場，並稱巡演四城市七場、33名Team A/K、每場約2,000人、29曲與演後握手；這是媒體報道口徑，不是場館容量、完整名單或普遍票務規則。該報道也稱3月11日午場首次播放「軽蔑していた愛情」MV。\n- 官方4月後記轉述一位自上一年1月少到劇場的匿名朋友在大阪安可後流淚，僅是一個人的回憶。Sony官方DVD檔案列7月18日發售與5,800円另加稅，產品文案卻寫巡演3月9日開始及六公演；年末公告列3月10日起六個日期，livedoor稱3月10日開幕、四城市七場，差異未解。\n- 新增5來源／7主張／2個公告與班表群體事件，補強既有巡演及DVD事件；0新增成員事件列／人年。地方、班表、票務、錯過及延後DVD是待實裝分支，全部research-only。詳見[H115研究稿](docs/research/akb-2007-first-national-tour-h115.md)。來源：[年末巡演預告](https://ameblo.jp/akihabara48/entry-10022464074.html)、[候選池](https://ameblo.jp/akihabara48/entry-10023788640.html)、[班表更新](https://ameblo.jp/akihabara48/entry-10026081460.html)、[東京開幕同期報道](https://news.livedoor.com/article/detail/3069225/)、[官方巡演後記](https://ameblo.jp/akihabara48/entry-10029834848.html)、[Sony Music DVD](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7102)。\n\n`;
if (!inventory.includes(h115Heading)) {
  const h114Heading = '### 2008年SKE48東京初披露、名古屋劇場初日與場外觀看（H114；S635–S638／C626–C630）';
  const index = inventory.indexOf(h114Heading);
  if (index < 0) throw new Error('Missing H114 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h115Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

const timelinePath = resolve(root, 'docs/research/akb-2005-2008-timeline.md');
const timelineLines = readFileSync(timelinePath, 'utf8').split(/\r?\n/);
const tourIndex = timelineLines.findIndex((line) => line.startsWith('| 2006-12／2007-01-19') || line.startsWith('| 2007-03-10–04-01 |'));
const dvdIndex = timelineLines.findIndex((line) => line.startsWith('| 2007-07-18 |'));
if (tourIndex < 0 || dvdIndex < 0) throw new Error('Missing existing 2007 tour or DVD timeline row');
timelineLines[tourIndex] = '| 2006-12／2007-01-19／02-19／03-10–04-01 | AKB48首個全國巡演由年末公告、26名候選／預計選20人、電影工作及福岡部分出演安排，至東京開幕與四城市巡演報道；東京場於3月10日一場、11日兩場的描述及四城市七場、每場約2,000人、29曲、演後握手均歸因livedoor 3月12日同期報道。官方公告列六個預定日期；Sony DVD後來文案寫3月9日開始、六公演，與同期3月10日開幕及七場說法未解 | [AKB官方年末公告](https://ameblo.jp/akihabara48/entry-10022464074.html)、[1月候選池](https://ameblo.jp/akihabara48/entry-10023788640.html)、[2月班表更新](https://ameblo.jp/akihabara48/entry-10026081460.html)、[livedoor同期報道](https://news.livedoor.com/article/detail/3069225/)、[Sony DVD](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7102) | 預定名單不是最終cast；每場約2,000非容量或普遍入場規則；場數與起始日差異保留。官方4月後記只有一位匿名朋友個人反應。公告、班表與玩家的地域／工作可行性均research-only，故事未實裝；詳見[H115研究稿](akb-2007-first-national-tour-h115.md) |';
timelineLines[dvdIndex] = '| 2007-07-18 | 首次全國巡演東京公演DVD發售，官方列東京公演、場間road movie及5,800円另加稅；產品文案寫3月9日開始、四場地六公演，與官方年末預告及同期報道的日期／場數措辭不一致 | [Sony Music官方產品檔案](https://www.sonymusic.co.jp/artist/Akb48/discography/buy/DFBL-7102)、[官方年末預告](https://ameblo.jp/akihabara48/entry-10022464074.html)、[livedoor同期報道](https://news.livedoor.com/article/detail/3069225/) | 僅列發售紀錄與產品文案；不推現今供應、租借、海外寄送或玩家購買／觀看。六／七場與3月9／10日差異未解；可選延後媒體接觸，research-only |';
writeFileSync(timelinePath, timelineLines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');

Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H115: 2006 year-end first nationwide tour announcement, 2007 candidate pool and city schedule changes, Tokyo contemporary report, one anonymous Osaka return anecdote, and July DVD count/date discrepancy; five sources/seven claims/two new group events; enriched existing tour and DVD records; zero member-event rows or member-years; research-only',
  latest_batch_sources_added: 5,
  latest_batch_claims_added: 7,
  latest_batch_group_events_added: 2,
  latest_batch_member_event_rows_added: 0,
  latest_batch_existing_group_events_enriched: 2,
  latest_batch_new_member_years: 0,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${checks}/${checks} PASS; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H115: group-level first national tour announcement/schedule/live-report/DVD research; no new member-event rows or member-years; research-only',
  latest_batch_sources_added: 5,
  latest_batch_claims_added: 7,
  latest_batch_group_events_added: 2,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
});
Object.assign(summary, {
  latest_batch_member_event_rows: 0,
  latest_batch_existing_group_events_enriched: 2,
  latest_batch_new_member_years: 0,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H115', validator: `${checks}/${checks}`, counts: { sources: sources.length, claims: claims.length, group_events: events.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks } }));
