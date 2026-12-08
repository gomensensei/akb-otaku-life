import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = readJson('output/r15-h125-apply-summary.json');
const summary = readJson('output/r15-summary.json');
const checkCount = validation.passed + validation.failed;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = '- History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + checkCount + ' ' + (validation.failed === 0 ? 'PASS' : 'with failures') + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h125 = 'H125（2026-10-27）：研究2013年第4回34th單曲選拔じゃんけん大会，串連官方配額、AKB研究生預賽、SKE／NMB／HKT地方預賽、武道館先行抽選、富士電視台資料播送「推しメン投票」、猜拳選拔與年末《鈴懸》。官方賽前規劃85人；ORICON及日刊スポーツ演後報道83人，差額原因unknown。官方主公告把SKE及HKT預賽日期誤列為2012年，採各分團頁的2013日期並保留差異。新增12來源／9主張／9團體事件／19筆共享成員題材，涵蓋17個AKB或兼任成員身份；去重新增' + batch.new_unique_member_years + '個來源支持人年（' + batch.prior_known_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '），完整人年母數unknown。研究生原頁直接讀取cache miss，只依官方索引摘要；NMB-only名單沒有寫成AKB成員。所有選擇、投票、票務、收聽及購買情境仍research-only，未接runtime／存檔／replay。詳見[H125猜拳大會研究稿](docs/research/akb-2013-fourth-janken-tournament-h125.md)。';

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((candidate) => line.startsWith(candidate)));
  if (index < 0) throw new Error('Missing active document line: ' + prefixes.join(' or '));
  lines[index] = value;
}
function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) { lines[existing] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H124（2026-10-27）', '- H125（2026-10-27）', '- ' + h125);
  replacePrefix(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H125新增12來源／9主張／9團體事件／19成員題材，去重新增' + batch.new_unique_member_years + '個來源支持人年。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H125為research-only。已核人年' + coverage.counts.known_verified_member_year_records + '；完整人年分母unknown。');
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2013-janken-tournament-h125.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H125新增12來源／9主張／9團體事件／19成員題材，去重新增' + batch.new_unique_member_years + '人年。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H124（2026-10-27）', '- [x] H125（2026-10-27）', '- [x] ' + h125);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線仍非強制，未知母數不計完成率。H125以分團官方頁保留日期差異，85人賽前計畫與83人演後報道並存，不補造個人名場面。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H124（2026-10-27）', '- H125（2026-10-27）', '- ' + h125);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H125為research-only。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：H125 node scripts/apply-akb-2013-janken-tournament-h125.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；非遊戲測試。');
  replacePrefix(lines, ['2. H69–H124已核', '2. H69–H123已核', '2. H69–H122已核'], '2. H69–H125已核劇場／歌曲／活動／媒體與成員題材；H125延伸2013猜拳大會的預賽地域路線、抽票與電視資料播送互動、當屆成員選拔及《鈴懸》後看。僅加入有來源的共享團體題材，85計畫／83報道差異保留，研究稿不得標為已實裝。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H124（2026-10-27）', '- H125（2026-10-27）', '- ' + h125);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H125研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2013-janken-tournament-h125.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H125猜拳大會研究稿新增9個團體事件與19筆共享成員題材，去重新增' + batch.new_unique_member_years + '個來源支持人年；85是官方賽前計畫、83是兩則演後報道，差額未核。所有票務、投票與玩家遭遇仍research-only；未接runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H125涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演、團隊變動與後看路線；H122研究第五回總選、H123參與式影片、H124巨蛋巡演、H125第四回猜拳大會。H125保留官方85人賽前計畫及媒體83人完賽報道差異，AKB官方主公告的2012預賽日期與分團頁2013日期也分開記錄。票務、投票、電視地域可用性、個人出席與購買未知；可靠個人名場面不足時可共用來源支持的團體題材。故事未接runtime。研究validator ' + validation.passed + '/' + checkCount + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H125猜拳大會研究](docs/research/akb-2013-fourth-janken-tournament-h125.md)、[H124巡演研究](docs/research/akb-2013-summer-dome-tour-h124.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
  replacePrefix(lines, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + checkCount + ' PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const reportPath = resolve(root, 'docs/research/akb-2013-fourth-janken-tournament-h125.md');
let report = readFileSync(reportPath, 'utf8');
report = report.replace('- 本批新增人年由覆蓋產生器更新後以實際數字補記；未核實的總母數不換算成完成率。', '- 去重後新增' + batch.new_unique_member_years + '個來源支持人年（' + batch.prior_known_member_year_records + '→' + coverage.counts.known_verified_member_year_records + '）；完整母數unknown，不換算完成率。');
report = report.replace('- 19筆具名共享成員題材。', '- 19筆具名共享成員題材，去重涵蓋17個canonical身份與' + batch.new_unique_member_years + '個新來源支持人年。');
writeFileSync(reportPath, report, 'utf8');

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventorySummary = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H125涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；沒有個人名場面來源時不強行補造。' + matrixLine.slice(2) + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h125Heading = '### 2013年第4回34th單曲選拔じゃんけん大会（H125；S722–S733／C709–C717）';
const h125Section = [
  h125Heading,
  '',
  '- AKB官方公布9月18日日本武道館大會及預賽名額配置，並更正研究生預賽名額誤記；SKE／HKT主公告日期寫作2012年，分團頁各列2013年。',
  '- AKB研究生原頁無法直開，官方索引摘要列24人參賽與四名晉級；SKE、NMB、HKT專頁列本地預賽及代表。分團與AKB本部身份保持分開。',
  '- 先行票務公告列3,000日圓指定席、2,000日圓二樓後方立見及會員抽選窗口；富士電視台說明遙控器資料播送投票及獲勝後的畫面回饋，地域與設備可用範圍unknown。',
  '- 官方預告85人；ORICON及日刊スポーツ演後報道83人，差額不推因。14位AKB本部／兼任成員及兩位NMB成員進入16人選拔；NMB-only不加入AKB在籍表。',
  '- 官方列34th單曲《鈴懸》於12月11日發售，四版本各1,600日圓，初回盤有Request Hour投票券與隨機生寫真；不構成買齊版本條件。',
  '- 新增12來源／9主張／9團體事件／19筆共享成員題材，去重新增' + batch.new_unique_member_years + '個來源支持人年。所有玩家故事、地域收視、投票資格、抽票及購買仍research-only。詳見[H125研究稿](docs/research/akb-2013-fourth-janken-tournament-h125.md)。',
].join('\n');
const oldH125Start = inventory.indexOf(h125Heading);
if (oldH125Start >= 0) {
  const oldH125End = inventory.indexOf('\n### ', oldH125Start + h125Heading.length);
  if (oldH125End < 0) inventory = inventory.slice(0, oldH125Start) + h125Section + '\n';
  else inventory = inventory.slice(0, oldH125Start) + h125Section + inventory.slice(oldH125End);
} else {
  const h124Heading = '### 2013年「真夏のドームツアー」巡演公告、票務、畢業回場與Team 4（H124；S710–S721／C700–C708）';
  const h124Start = inventory.indexOf(h124Heading);
  if (h124Start < 0) throw new Error('Missing H124 SOURCE_INVENTORY anchor');
  const nextHeading = inventory.indexOf('\n### ', h124Start + h124Heading.length);
  if (nextHeading < 0) inventory += '\n' + h125Section + '\n';
  else inventory = inventory.slice(0, nextHeading + 1) + h125Section + '\n' + inventory.slice(nextHeading + 1);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count:sources.length,
  claim_count:claims.length,
  early_group_event_research_rows:events.length,
  early_member_event_candidates:coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records:coverage.counts.unique_member_identity_records,
  member_years_verified:coverage.counts.known_verified_member_year_records,
  history_matrix_checks:matrix.counts.checks,
  history_matrix_rows:matrix.rows.length,
  history_matrix_partial:matrix.counts.partial_mechanism,
  history_matrix_gaps:matrix.counts.gap,
  latest_batch:'H125: 2013 fourth janken tournament, regional preliminaries, member ticket lottery, Fuji TV data-broadcast vote, 34th single selection and Suzukake follow-up; research-only',
  latest_batch_sources_added:batch.sources_added,
  latest_batch_claims_added:batch.claims_added,
  latest_batch_group_events_added:batch.group_events_added,
  latest_batch_member_event_rows_added:batch.member_topic_rows_added,
  latest_batch_new_member_years:batch.new_unique_member_years,
  latest_batch_existing_member_rows_promoted:0,
  latest_batch_existing_member_rows_enriched:0,
  research_validation_passed:validation.passed,
  research_validation_failed:validation.failed,
  research_validation_scope:'research data and frozen-file integrity; not runtime or browser playability',
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h125-sync-summary.json', {
  batch:'H125',
  documents_updated:['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-2013-fourth-janken-tournament-h125.md','output/r15-summary.json'],
  sources_added:batch.sources_added,
  claims_added:batch.claims_added,
  group_events_added:batch.group_events_added,
  member_topic_rows_added:batch.member_topic_rows_added,
  new_unique_member_years:batch.new_unique_member_years,
  known_verified_member_year_records:coverage.counts.known_verified_member_year_records,
  matrix_rows:matrix.rows.length,
  validation_passed:validation.passed,
  validation_failed:validation.failed,
  research_only:true,
});
