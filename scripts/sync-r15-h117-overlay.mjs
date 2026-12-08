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
const h117 = `H117（2026-10-27）：把2006年官方部落格記錄的匿名東京ドーム願望，連到2012年三日東京ドーム演出、售票門檻、媒體場面及後來商品回看。官方票務列480円音席但只能聽、看不到成員／舞台／影像，並非保證可負擔入場；首日約48,000是報道數，144,000／145,000是最後一天開演前不同媒體預估，不是最終實績。官方回顧記下漏叫「渡辺」後道歉，原文未寫全名；ORICON報道24時間テレビ中繼，不能推定各地都收到或玩家看過。新增7來源／7主張／6團體事件／8筆共享成員題材，增加2個日期限定2012人年；售票中選率、完整現場名單、各地收視與最終入場數仍未知。2006與2012只作敘事回響，不認作同一候選人或玩家記憶。全部research-only，未改runtime／存檔／replay。詳見[H117東京ドーム研究稿](docs/research/akb-2012-tokyo-dome-1830m-h117.md)。`;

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
  upsertAfter(lines, '- H116（2026-10-27）', '- H117（2026-10-27）', '- ' + h117);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行`node scripts/apply-akb-2012-tokyo-dome-h117.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`；較早批次腳本保留。H117新增7來源／7主張／6團體事件／8共享成員題材及2個日期限定人年；全部research-only。');
  replacePrefix(lines, '- History matrix', matrixLine + ` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '- [x] H116（2026-10-27）', '- [x] H117（2026-10-27）', '- [x] ' + h117);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H117共用已來源支持的團體題材，不把人物反應寫成事實。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H116（2026-10-27）', '- H117（2026-10-27）', '- ' + h117);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H117仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-tokyo-dome-h117.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；非遊戲測試。');
  replacePrefix(lines, '2. H69–H116', '2. H69–H117已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑、2006–2007巡演／Team B節目，以及2006匿名東京ドーム願望至2012巨蛋、票務與媒體回看；接續自主擴展不同年代接觸條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '- H116（2026-10-27）', '- H117（2026-10-27）', '- ' + h117);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H117研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2012-tokyo-dome-h117.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H117（2006匿名東京ドーム願望至2012年東京ドーム三日演出、售票及媒體回看）為research-only；新增6個團體事件、8筆共享成員題材及2個日期限定人年，沒有接入runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H117涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、巡演、節目媒體與東京ドーム演出；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H117區分480円音席的聽覺限制、首日約48,000報道與最後一天前的144,000／145,000預估，並保留「渡辺」未具名道歉及各地收視未知。所有遭遇research-only，未改runtime／存檔。本輪研究validator ' + validation.passed + '/' + checks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H117東京ドーム研究](docs/research/akb-2012-tokyo-dome-1830m-h117.md)、[H116最終回研究](docs/research/akb-2009-akb48-plus10-finale-h116.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
inventory = inventory.replace('# 來源與使用範圍：R15累積索引與2005–2011早期史實（2026-10-27）', '# 來源與使用範圍：R15累積索引與2005–2012早期史實（2026-10-27）');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H117涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展、2006–2007巡演、Team B節目路徑及2012東京ドーム；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h117Heading = '### 2006–2012：從東京ドーム願望到「1830mの夢」（H117；S645–S651／C640–C646）';
const h117Section = `${h117Heading}\n\n- 2006年Team B二次審查官方部落格轉述一名匿名應募者的東京ドーム願望；2012年8月24–26日三日公演及日刊スポーツ的「1830米」敘事可作跨年回響，但不能認作同一人、玩家記憶或因果。\n- 官方微型網站及8月13日公告記錄開場時段與席種：普通指定席6,800円、死角席3,400円、音席480円；音席在舞台後方、只能聽，不能看成員／舞台／影像。票價不代表完整交通成本、抽中率或保證入場。\n- 首日約48,000人為官方回顧及同期報道口徑；8月25日媒體對三日總數的144,000／145,000是最後一天尚未舉行前的預估，非最終實績。官方翌日回顧有「PARTYが始まるよ」及未具名「渡辺」道歉；ORICON記錄最終日24時間テレビ中繼，不能推各地／每戶收視或所有觀眾立場。12月官方商品目錄提供自選回看線索，未證明玩家購買。\n- 新增7來源／7主張／6團體事件／8筆共享成員題材，新增2個日期限定已核人年；售票中選率、完整現場名單、各地收視及最終入場數未知。全部research-only；詳見[H117研究稿](docs/research/akb-2012-tokyo-dome-1830m-h117.md)。來源：[官方微型網站](https://www.akb48.co.jp/tokyodome/)、[8月13日票務公告](https://www.akb48.co.jp/news/detailpage/7794)、[官方首日回顧](https://www.akb48.co.jp/news/detailpage/7932)、[日刊スポーツ](https://www.nikkansports.com/entertainment/akb48/news/p-et-tp0-20120825-1005909.html)、[スポニチ](https://www.sponichi.co.jp/entertainment/news/2012/08/25/kiji/K20120825003972440.html)、[ORICON](https://www.oricon.co.jp/news/2016141/full/)、[HKT48官方目錄](https://www.hkt48.jp/discography/group/69)。\n\n`;
if (!inventory.includes(h117Heading)) {
  const h116Heading = '### 2009年《AKB48＋10!》最終回與Team B成員企劃（H116；S644／C638–C639）';
  const index = inventory.indexOf(h116Heading);
  if (index < 0) throw new Error('Missing H116 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h117Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

const latestBatch = 'H117: 2006 anonymous Tokyo Dome aspiration linked narratively to 2012 three-day Dome run, historic ticket tiers, contemporary projections, final-day relay and optional later DVD; seven sources, seven claims, six group events, eight shared member topics and two date-specific member-years; research-only';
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
  latest_batch: latestBatch,
  latest_batch_sources_added: 7,
  latest_batch_claims_added: 7,
  latest_batch_group_events_added: 6,
  latest_batch_member_event_rows_added: 8,
  latest_batch_existing_group_events_linked: 2,
  latest_batch_new_member_years: 2,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${validation.passed}/${checks} ${validation.failed === 0 ? 'PASS' : 'WITH FAILURES'}; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H117: Tokyo Dome research added eight source-supported shared member topics and two date-specific member-year slices; no complete 2012 cast reconstructed; research-only',
  latest_batch_sources_added: 7,
  latest_batch_claims_added: 7,
  latest_batch_group_events_added: 6,
  latest_batch_member_event_rows: 8,
  latest_batch_new_member_years: 2,
});
Object.assign(summary, {
  latest_batch_member_event_rows: 8,
  latest_batch_existing_group_events_linked: 2,
  latest_batch_new_member_years: 2,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H117', validator: `${validation.passed}/${checks}`, counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_events: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap } }));
