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
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const applySummary = readJson('output/r15-h119-apply-summary.json');
const checks = validation.passed + validation.failed;
const addedYears = coverage.counts.known_verified_member_year_records - applySummary.baseline_verified_member_year_records;
const pack = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `- History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'with failures'}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h119 = `H119（2026-10-27）：研究2012東京ドーム組閣，分開8月24日公布、8月25日個人公開說法、11月1日新制生效、10月預告排期與已確認的K/A初日。新增9來源／9主張／9團體事件／125筆具名成員題材；68名新Team A/K/B成員加日期限定歸屬切片，新增${addedYears}個去重已核人年；K/A各16名初日演出有來源，Team B的16名初日只保留scheduled-only、不計發生。五項公布的海外／跨團去向不推定實際抵達日，三則移籍成員說法分別歸因，渡辺麻友片段不泛化成全體反應。全部research-only，未改runtime／存檔／replay。詳見[H119研究稿](docs/research/akb-2012-team-shuffle-h119.md)。`;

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
  upsertAfter(lines, '- H118（2026-10-27）', '- H119（2026-10-27）', '- ' + h119);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行`node scripts/apply-akb-2012-team-shuffle-h119.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；較早批次腳本保留。H119新增9來源／9主張／9團體事件／125成員題材，Team B初日保持scheduled-only；research-only。');
  replacePrefix(lines, '- History matrix', matrixLine + ` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H118（2026-10-27）', '- [x] H119（2026-10-27）', '- [x] ' + h119);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H119已分開公告、有效日期與實際初日；Team B scheduled-only不計完成。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H118（2026-10-27）', '- H119（2026-10-27）', '- ' + h119);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H119仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-team-shuffle-h119.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；非遊戲測試。');
  replacePrefix(lines, '2. H69–H118', '2. H69–H119已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑、東京ドーム及猜拳大會、2012年組閣與Team Waiting初日；來源未確認的Team B初日仍只記排期。接續自主擴展不同年代接觸條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H118（2026-10-27）', '- H119（2026-10-27）', '- ' + h119);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H119研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-team-shuffle-h119.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H119（2012東京ドーム組閣、Team A/K/B編制、11月新制及ウェイティング公演）為research-only；新增9個團體事件、125筆具名共享／排程成員題材及' + addedYears + '個去重已核人年，未接入runtime或存檔。Team B初日只確認排程。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H119涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、巡演、東京ドーム、じゃんけん大會及2012年組閣／新Team公演等路徑；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H119明確區分公布、11月1日生效、K/A已確認初日與Team B排程；沒有推定海外抵達日期、所有成員反應或玩家入場。所有遭遇research-only，未改runtime／存檔。本輪研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H119組閣研究](docs/research/akb-2012-team-shuffle-h119.md)、[H118じゃんけん大会研究](docs/research/akb-2012-third-janken-tournament-h118.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27）', '# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27）');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H119涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展、巡演、Team B節目、2012東京ドーム、じゃんけん大會與組閣／新Team公演；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h119Heading = '### 2012東京ドーム組閣：Team 4終止、A/K/B新制與ウェイティング公演（H119；S664–S672／C658–C666）';
const h119Section = `${h119Heading}\n\n- AKB48官方8月24日公告及同日MANTANWEB報道記錄Team 4解散並重組A/K/B，分別22／23／23人、每場16人；公告也列研究生昇格、兼任與跨團移籍。名取稚菜官方舊頁一處出現「名取椎菜」異字，與同期MANTAN名單對照後沿用既有canonical身份，不另建成員。\n- 8月24日是宣布日，不代表移籍完成或抵達海外。官方後續公告說新制自11月1日起生效，並按隊長冠名。渡辺麻友當晚得知Team A安排的片段來自翌日一則報道；高城亜樹、宮澤佐江、仲川遥香的翌日公開文字各自記錄，不外推到其他成員或全體粉絲。\n- 官方10月排期列Team K、A、B三場初日和各16名名單。同期日刊スポーツ與官方回顧確認K於11月1日完成；ORICON確認A於11月2日完成。新公演準備期間以48集團既有歌曲構成ウェイティング公演。Team B的11月3日仍只有排期來源，本批不計作已完成演出。\n- 新增9來源／9主張／9團體事件／125筆成員題材，其中68名Team A/K/B成員有11月1日來源支持的日期限定歸屬切片，另新增${addedYears}個去重已核人年；K/A各16名已確認初日題材，B 16名保留scheduled-only。已公布的海外去向不代表到任日，移籍成員公開說法不等於私人動機。全部research-only，未接runtime／存檔／replay。來源：[官方組閣名單](https://www.akb48.co.jp/news/detail.php?id=7929)、[MANTAN完整名單](https://mantan-web.jp/article/20120824dog00m200045000c.html)、[官方初日排程](https://www.akb48.co.jp/news/detailpage/8557)、[官方生效日期](https://www.akb48.co.jp/news/detail.php?id=8861)、[Team K公演回顧](https://www.akb48.co.jp/news/detail.php?id=8704)、[Team A初日報道](https://www.oricon.co.jp/news/2018373/full/)。研究稿：[H119組閣研究](docs/research/akb-2012-team-shuffle-h119.md)。\n\n`;
if (!inventory.includes(h119Heading)) {
  const h118Heading = '### 2012年第3回29th單曲選拔じゃんけん大会：資格分支、工作衝突與後來回看（H118；S652–S663／C647–C657）';
  const index = inventory.indexOf(h118Heading);
  if (index < 0) throw new Error('Missing H118 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h119Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

const latestBatch = 'H119: 2012 Tokyo Dome team shuffle with distinct announcement/effective/scheduled/completed dates; nine sources, claims and group events; 125 member topics; 68 dated team affiliation slices; K/A opening completed, Team B scheduled-only; research-only';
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
  latest_batch_sources_added: 9,
  latest_batch_claims_added: 9,
  latest_batch_group_events_added: 9,
  latest_batch_member_event_rows_added: applySummary.member_topic_rows_added,
  latest_batch_new_member_years: addedYears,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H119: team shuffle announcement/effective date and sourced K/A openings add 125 named shared or scheduled-only topics and 68 dated affiliation presence slices; Team B remains scheduled-only; no continuous tenure inferred; research-only',
  latest_batch_sources_added: 9,
  latest_batch_claims_added: 9,
  latest_batch_group_events_added: 9,
  latest_batch_member_event_rows: applySummary.member_topic_rows_added,
  latest_batch_new_member_years: addedYears,
  latest_batch_new_member_year_names: [],
});
Object.assign(summary, {
  latest_batch_member_event_rows: applySummary.member_topic_rows_added,
  latest_batch_new_member_years: addedYears,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H119', validator: `${validation.passed}/${checks}`, added_member_years: addedYears, counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows, member_event_rows: coverage.counts.member_event_rows, identities: coverage.counts.unique_member_identity_records, verified_member_years: coverage.counts.known_verified_member_year_records, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap } }));
