import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const summary = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const checks = validation.passed + validation.failed;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h118 = `H118（2026-10-27）：研究2012年第3回29th單曲選拔じゃんけん大会，整理AKB研究生、姊妹團預賽與兼任直入等資格分支，並串起増田有華為音樂劇退出、HKT48空缺補賽、會員票務、85人本戰／16人選拔、島崎遥香Center、12月單曲及翌年DVD回看。新增12來源／11主張／9團體事件／39筆具名成員共用題材，增加33個來源支持的人年活動切片及2個待合併13期身份候選。官方原公告直連現為404，保留索引存檔限制；同期分團名額算術有矛盾，故不拼造完整名單；中選率、完整參賽名冊、玩家入場與收視仍未知。全部research-only，未改runtime／存檔／replay。詳見[H118研究稿](docs/research/akb-2012-third-janken-tournament-h118.md)。`;

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}

function replacePrefix(lines, prefix, value) {
  const index = lines.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing current document line: ${prefix}`);
  lines[index] = value;
}

function upsertAfter(lines, anchor, marker, value) {
  const existing = lines.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) {
    lines[existing] = value;
    return;
  }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', value);
}

editLines('PROGRESS.md', (lines) => {
  upsertAfter(lines, '- H117（2026-10-27）', '- H118（2026-10-27）', '- ' + h118);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行`node scripts/apply-akb-2012-third-janken-h118.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；較早批次腳本保留。H118新增12來源／11主張／9團體事件／39成員題材及33個來源支持的日期活動人年切片；全部research-only。');
  replacePrefix(lines, '- History matrix', matrixLine + ` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H117（2026-10-27）', '- [x] H118（2026-10-27）', '- [x] ' + h118);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H118以有來源的團體／成員共用事件為題材；個人名場面缺乏時不補造。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H117（2026-10-27）', '- H118（2026-10-27）', '- ' + h118);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H118仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-third-janken-h118.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；非遊戲測試。');
  replacePrefix(lines, '2. H69–H117', '2. H69–H118已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑、2006–2007巡演／Team B節目，以及2006東京ドーム願望與2012巨蛋、猜拳大會等不同路徑；接續自主擴展不同年代接觸條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H117（2026-10-27）', '- H118（2026-10-27）', '- ' + h118);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H118研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-third-janken-h118.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H118（2012年第3回29th單曲選拔じゃんけん大会及其預賽、票務、工作衝突與後續回看）為research-only；新增9個團體事件、39筆具名共享成員題材及33個日期活動人年切片，未接入runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H118涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、巡演、節目媒體、東京ドーム及じゃんけん大會等路徑；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H118將官方公告索引內容與現行404限制分開，保留同期分團人數矛盾，不推定中選率、玩家入場、消費或完整觀眾經驗。所有遭遇research-only，未改runtime／存檔。本輪研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H118じゃんけん大会研究](docs/research/akb-2012-third-janken-tournament-h118.md)、[H117東京ドーム研究](docs/research/akb-2012-tokyo-dome-1830m-h117.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2011早期史實（2026-10-27）', '# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27）');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H118涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展、2006–2007巡演、Team B節目、2012東京ドーム及じゃんけん大會；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h118Heading = '### 2012年第3回29th單曲選拔じゃんけん大会：資格分支、工作衝突與後來回看（H118；S652–S663／C647–C657）';
const h118Section = `${h118Heading}\n\n- 官方公告索引記錄2012-06-24公布9月18日日本武道館本戰與不同資格入口；公告原始新聞直連本次重查回404，因此保留索引可見文字及限制。官方預賽頁逐名列出21名AKB48研究生，サイード横田絵玲奈勝出；兩個13期姓名尚未和canonical identity安全合併，只作日期限定候選。\n- 同期報道記増田有華為準備主演音樂劇「ウィズ～オズの魔法使い～」退出；HKT48的江藤彩也香退出後，劇場公演後舉行敗者復活賽，由下野由貴勝出。兩個空缺都依各自來源描述，不推測私人原因或粉絲共識。\n- 官方票務公告列會員申請窗口、3,000円指定席／2,000円立見、同行者資料及身份核對，但沒有中選率或玩家結果。MANTANWEB報道85人參加、16人入選；ORICON逐名列出14名AKB48及2名SKE48入選者。同期另一篇的姊妹團分項合計矛盾，不拼造完整名冊。島崎遥香在決賽勝出，翌日媒體記錄她談猜拳策略；媒體使用的「ぽんこつ」不當作客觀性格。\n- 官方唱片目錄列「永遠プレッシャー」於2012-12-05發售；官方DVD MAGAZINE VOL.11於2013-01-22發售，提供隔年預賽／本戰與幕後回看。這些是可選後續接觸，不證明玩家購買、觀看或負擔得起。新增12來源／11主張／9團體事件／39筆具名共用成員題材，含33個來源支持的人年活動日期切片及2個待核13期身份候選。中選率、完整本戰名冊、玩家票務結果與地域媒體可及性仍未知；全部research-only。詳見[H118研究稿](docs/research/akb-2012-third-janken-tournament-h118.md)。來源：[官方預賽檔案](https://www.akb48.co.jp/janken/single_29th/primaries.php)、[官方票務公告](https://www.akb48.co.jp/news/detailpage/8095)、[增田有華音樂劇報道](https://www.rbbtoday.com/article/2012/07/09/91483.html)、[HKT敗者復活報道](https://www.oricon.co.jp/news/2016853/)、[85人與16人選拔報道](https://mantan-web.jp/article/20120918dog00m200054000c.html)、[ORICON選拔名單](https://www.oricon.co.jp/news/2016910/full/)、[官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=188)。\n\n`;
if (!inventory.includes(h118Heading)) {
  const h117Heading = '### 2006–2012：從東京ドーム願望到「1830mの夢」（H117；S645–S651／C640–C646）';
  const index = inventory.indexOf(h117Heading);
  if (index < 0) throw new Error('Missing H117 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h118Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

const latestBatch = 'H118: third 29th single janken tournament research joins official qualification paths, AKB research-student prelim, sister-group replacement route, Masuda musical-work withdrawal, ticket constraints, 85 reported entrants and 16 finalists, Shimazaki center, December single and optional 2013 DVD review; 12 sources, 11 claims, nine group events, 39 shared member topics, 33 date-specific member-year slices and two provisional identities; research-only';
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records: coverage.counts.unique_member_identity_records,
  source_discovered_member_candidates: coverage.counts.source_discovered_candidate_names,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_gap: matrix.counts.gap,
  latest_batch: latestBatch,
  latest_batch_sources_added: 12,
  latest_batch_claims_added: 11,
  latest_batch_group_events_added: 9,
  latest_batch_member_event_rows_added: 39,
  latest_batch_new_member_years: 33,
  latest_batch_provisional_member_identities_added: 2,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H118: third janken tournament research added 39 source-named shared member topics and 33 date-specific presence slices; two provisional 13期 identities remain unresolved; no complete roster or tenure inferred; research-only',
  latest_batch_sources_added: 12,
  latest_batch_claims_added: 11,
  latest_batch_group_events_added: 9,
  latest_batch_member_event_rows: 39,
  latest_batch_new_member_years: 33,
  latest_batch_new_member_year_names: [],
});
Object.assign(summary, {
  latest_batch_member_event_rows: 39,
  latest_batch_new_member_years: 33,
  latest_batch_provisional_member_identities_added: 2,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H118', validator: `${validation.passed}/${checks}`, counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows, member_event_rows: memberEvents.length, identities: coverage.counts.unique_member_identity_records, verified_member_years: coverage.counts.known_verified_member_year_records, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap } }));
