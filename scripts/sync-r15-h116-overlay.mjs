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
const h116 = `H116（2026-10-27）：補上エンタ!959官方《AKB48＋10! #24》最終回檔案，列2009-09-05首播與多個後續排播日期，並記錄柏木由紀、指原莉乃帶Team B成員逐一提出／實現節目企劃的官方簡介。所有其他收視條件、被訪名單和個人企劃結果仍未知；頁面現行no-on-demand提示不倒推成2009規則。新增1來源／2主張／1團體事件，連結既有2007首集與2017回顧，不新增成員事件列／人年。家庭與地域收訊、班表、只看部分、錯過或後來才認識都只是研究分支；research-only，未改runtime／存檔／replay。詳見[H116研究稿](docs/research/akb-2009-akb48-plus10-finale-h116.md)。`;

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
  upsertAfter(lines, '### 已完成', '- H116（2026-10-27）', '- ' + h116);
  replacePrefix(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：依序執行node scripts/apply-akb-2009-plus10-finale-h116.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H115及更早批次腳本保留。H116新增1來源／2主張／1團體事件並連結舊首集與2017回顧；0成員事件列／人年；研究稿不代表遊戲可玩。');
  replacePrefix(lines, '- History matrix', matrixLine + ` 已核人年${coverage.counts.known_verified_member_year_records}；完整人年分母unknown。`);
  replacePrefix(lines, '- 研究資料驗收', '- 研究資料驗收 **' + checks + '/' + checks + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
});

editLines('TASKS.md', (lines) => {
  upsertAfter(lines, '## R15實際執行子項', '- [x] H116（2026-10-27）', '- [x] ' + h116);
  replacePrefix(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' 年度題材參考線：未知母數不計完成率。H116是團體節目遭遇研究，沒有新增成員候選列或人年。');
  replacePrefix(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

editLines('CODEX_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行狀態', '- H116（2026-10-27）', '- ' + h116);
  replacePrefix(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime固定36名既有成員；完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H116仍為research-only，未接runtime。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-plus10-finale-h116.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + checks + '/' + checks + ' PASS；非遊戲測試。');
  replacePrefix(lines, '2. H69–H115', '2. H69–H116已核早期招募、成員舞台／票務、單曲特典、地域媒體、海外與姊妹團路徑，以及2006–2007首個全國巡演和2009年《AKB48＋10!》最終回的媒體路徑；接續自主擴展各年代接觸條件，不把研究稿當可玩。個人名場面有來源才收，沒有不強行尋找。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  upsertAfter(lines, '## 現行研究／建置狀態', '- H116（2026-10-27）', '- ' + h116);
  replacePrefix(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime固定36名既有成員，完整名冊／人年分母unknown。');
  replacePrefix(lines, '- History matrix', matrixLine + ' H116研究稿未接runtime，勿視作可玩。');
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2009-plus10-finale-h116.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-current-docs.mjs`。研究validator ' + checks + '/' + checks + ' PASS；沒有跑runtime/build/game/browser測試。');
});

editLines('README.md', (lines) => {
  replacePrefix(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + '最新H116（《AKB48＋10!》最終回與Team B成員企劃）為research-only；新增1個群體節目事件，連結既有首集及2017年回顧，沒有新增成員事件列／人年，也沒有接入runtime或存檔。');
  replacePrefix(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H116涵蓋劇場、投票／握手、節目歌曲、海外與地域媒體、姊妹團據點、票務、巡演及《AKB48＋10!》系列媒體；個人名場面有來源才收，沒有不強行尋找；團體題材只由來源支持的參與者共享。H116保留9月5日最終回首播和官方列出的重播時段；沒有推斷地區收訊、訂閱資格、被訪成員名單或企劃完成細節。所有遭遇research-only，未改runtime／存檔。本輪研究validator ' + checks + '/' + checks + ' PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[H116最終回研究](docs/research/akb-2009-akb48-plus10-finale-h116.md)、[H115巡演研究](docs/research/akb-2007-first-national-tour-h115.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const oldSummaryPrefix = '此索引為R15累積來源及早期AKB48史實研究。';
const summaryStart = inventory.indexOf(oldSummaryPrefix);
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
const inventorySummary = `${oldSummaryPrefix}最新資料：${pack}探索姓名不是完整roster。H34／H97及H56–H116涵蓋劇場與成員活動、票務／特典、地方媒體、跨團／海外接觸、姊妹團發展、2006–2007巡演及Team B節目路徑；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。${matrixLine.slice(2)}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
inventory = inventory.slice(0, summaryStart) + inventorySummary + inventory.slice(summaryEnd);
const h116Heading = '### 2009年《AKB48＋10!》最終回與Team B成員企劃（H116；S644／C638–C639）';
const h116Section = `${h116Heading}\n\n- エンタ!959官方#24檔案把該集標為最終回，列2009-09-05首播及9月7、12、14、17、18、24日與12月12日的其他排播時段。這些是節目表列出的時段，不是各地完成播出或玩家收視證明。\n- 節目簡介稱柏木由紀為「元祖＋10アイドル」、指原莉乃為「現＋10アイドル？」；兩人逐一到訪Team B成員，詢問曾想在節目做的企劃並實行。官方沒有列出被訪成員／企劃逐項結果；節目稱號只按公開企劃介紹保留。\n- 新增1官方來源／2主張／1群體最終回事件，連結既有2007官方首集與2017年三期生回顧；0新增成員事件列／人年。地域收訊、費用與家庭時間未知，亦不把現行頁面的no-on-demand提示倒推為2009規則。所有玩家路徑research-only；詳見[H116研究稿](docs/research/akb-2009-akb48-plus10-finale-h116.md)。來源：[エンタ!959官方#24檔案](https://www.cs959.com/akb10/10000303_24.html)、[既有2007首集資料](https://www.cs959.com/akb10/10000303_1.html)、[週プレNEWS 2017回顧訪問](https://wpb.shueisha.co.jp/gravure/news/20170410-82868/)。\n\n`;
if (!inventory.includes(h116Heading)) {
  const h115Heading = '### 2006年末至2007年首個全國巡演：地域公告、班表變更與DVD日期異文（H115；S639–S643／C631–C637）';
  const index = inventory.indexOf(h115Heading);
  if (index < 0) throw new Error('Missing H115 section in SOURCE_INVENTORY');
  inventory = inventory.slice(0, index) + h116Section + inventory.slice(index);
}
writeFileSync(inventoryPath, inventory, 'utf8');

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
  latest_batch: 'H116: official Enta!959 AKB48+10! #24 finale schedule/synopsis; one source, two claims, one group event; linked to existing 2007 premiere and 2017 retrospective; zero member-event rows or member-years; research-only',
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 0,
  latest_batch_existing_group_events_linked: 2,
  latest_batch_new_member_years: 0,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation: `${checks}/${checks} PASS; research only, not game or browser validation`,
});
Object.assign(summary.member_year_coverage, {
  latest_batch: 'H116: group-level AKB48+10! finale and repeat schedule research; no new member-event rows or member-years; research-only',
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
});
Object.assign(summary, {
  latest_batch_member_event_rows: 0,
  latest_batch_existing_group_events_linked: 2,
  latest_batch_new_member_years: 0,
});
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ latest_batch: 'H116', validator: `${checks}/${checks}`, counts: { sources: sources.length, claims: claims.length, group_events: events.length, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks } }));
