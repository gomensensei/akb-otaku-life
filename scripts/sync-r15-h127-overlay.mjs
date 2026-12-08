import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validation = read('output/r15/research-validation.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const batch = read('output/r15-h127-apply-summary.json');
const summary = read('output/r15-summary.json');
const totalChecks = validation.passed + validation.failed;
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = '- History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + totalChecks + ' ' + (validation.failed === 0 ? 'PASS' : 'with failures') + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h127 = 'H127（2026-10-27）：研究2008-05-26 AKB48劇場第1000回，串連支配人回顧、四名畢業成員回場、當晚Team A復活公演報告及2010年2000回的後續計數文字。支配人所稱超過24萬是累計到場計算，不是單場觀眾數或獨立粉絲；2010年明列的排除項不倒推為2008計數規則。新增3來源／5主張／1團體事件，0個人成員列／人年；玩家親歷與票務未知。遭遇草稿仍research-only。詳見[H127研究稿](docs/research/akb-2008-theater-1000th-performance-h127.md)。';

function edit(path, callback) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  callback(lines);
  writeFileSync(file, lines.join('\n').replace(/\n+$/, '') + '\n', 'utf8');
}
function replace(lines, prefixes, value) {
  const list = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => list.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error('Missing document line: ' + list.join(' or '));
  lines[index] = value;
}
function insertAfter(lines, anchor, marker, value) {
  const current = lines.findIndex((line) => line.startsWith(marker));
  if (current >= 0) { lines[current] = value; return; }
  const index = lines.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  lines.splice(index + 1, 0, '', value);
}

edit('PROGRESS.md', (lines) => {
  insertAfter(lines, '- H126（2026-10-27）', '- H127（2026-10-27）', '- ' + h127);
  replace(lines, '- R15累積pack：', '- R15累積pack：' + pack + ' H127新增3來源／5主張／1團體事件，0成員題材列／人年；完整分母unknown。');
  replace(lines, '- History matrix', matrixLine + ' H127為research-only，現役名單不由現場報告補造。');
  replace(lines, '- 研究資料驗收', '- 研究資料驗收 **' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : '，有失敗') + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
  replace(lines, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2008-theater-1000th-h127.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；H127新增3來源／5主張／1團體事件、0成員列／人年；研究稿未接runtime。');
  replace(lines, ['- [ ] 延伸2008–2010', '- [ ] 沿2008–2010'], '- [ ] 沿2008–2010查找尚未覆蓋的歌曲、劇場、節目與地域接觸題材；先核官方／同期來源、日期和在籍狀態，稀疏者採團體共用或留缺口。');
});

edit('TASKS.md', (lines) => {
  insertAfter(lines, '- [x] H126（2026-10-27）', '- [x] H127（2026-10-27）', '- [x] ' + h127);
  replace(lines, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H127新增3來源／5主張／1團體事件，0成員列／人年；完整人年分母unknown。');
  replace(lines, '- [x] History matrix', '- [x] ' + matrixLine.slice(2));
});

edit('CODEX_HANDOFF.md', (lines) => {
  insertAfter(lines, '- H126（2026-10-27）', '- H127（2026-10-27）', '- ' + h127);
  replace(lines, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍為v0.11沿用的36筆成員；H127僅研究資料，完整名冊／人年分母unknown。');
  replace(lines, '- History matrix', matrixLine + ' H127為團體史實研究，未接runtime／存檔／replay。');
  replace(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-theater-1000th-h127.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-current-docs.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replace(lines, ['2. H69–H126已核', '2. H69–H125已核'], '2. H69–H127已核劇場、歌曲／選拔、活動／媒體、地域接觸與後看題材；H127補劇場1000回、畢業成員回場及估算口徑界線。下一步沿2008–2010補尚未覆蓋的群體史實與有來源的成員內容；個人名場面不足就共享團體題材或留缺口。研究稿不得標成已實裝。');
});

edit('DEBUG_HANDOFF.md', (lines) => {
  insertAfter(lines, '- H126（2026-10-27）', '- H127（2026-10-27）', '- ' + h127);
  replace(lines, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍固定36名既有成員；完整名冊／人年分母unknown。');
  replace(lines, '- History matrix', matrixLine + ' H127研究稿未接runtime或存檔。');
  replace(lines, '- 最近重跑的命令：', '- 最近重跑的命令：node scripts/apply-akb-2008-theater-1000th-h127.mjs及node scripts/validate-r15-research.mjs；研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' 有失敗') + '。沒有跑runtime/build/game/browser測試。');
  replace(lines, ['- 下一步：沿2008年再查', '- 下一步：延伸2008年單曲', '- 下一步：沿2008–2010'], '- 下一步：沿2008–2010查未覆蓋的歌曲、劇場、節目與地域接觸；保留來源分級、發布／事件日期差別、在籍缺口和非強制個人成員題材參考線。');
});

edit('README.md', (lines) => {
  replace(lines, '> 研究狀態：', '> 研究狀態：R15累積' + pack + 'H127新增3來源／5主張／1團體事件，0成員題材列／人年；劇場支配人所稱24萬以上只作累計到場估算，2010年2000回排除項不倒推為2008規則。玩家遭遇仍research-only，未接runtime或存檔。');
  replace(lines, '研究資料更新至', '研究資料更新至2026-10-27，歷史事件資料截止2026-10-23；R15累積pack為' + pack + '1–22期、1.5期、Team 8與選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H127涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；H126補2008《Baby! Baby! Baby!》手機／PC活動，H127補劇場1000回與畢業成員回場。H127的24萬為管理方累計估算，非單場人數；票務、完整cast與玩家接觸未知。研究validator ' + validation.passed + '/' + totalChecks + (validation.failed === 0 ? ' PASS' : ' FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非實玩驗收）。詳見[H127研究稿](docs/research/akb-2008-theater-1000th-performance-h127.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const summaryStart = inventory.indexOf('此索引為R15累積來源及早期AKB48史實研究。');
if (summaryStart < 0) throw new Error('Missing SOURCE_INVENTORY summary');
const summaryEnd = inventory.indexOf('\n', summaryStart);
inventory = inventory.slice(0, summaryStart) + '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H127涵蓋劇場、歌曲／選拔、握手／投票、綜藝、地域媒體、海外接觸、姐妹團、巡演與團隊變動；個人來源不足時共享團體題材或保留缺口。' + matrixLine.slice(2) + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。' + inventory.slice(summaryEnd);
const heading = '### 2008年AKB48劇場1000回公演與畢業成員回場（H127；S740–S742／C724–C728）';
const section = [
  heading,
  '',
  '- AKB官方劇場支配人回顧記錄2008-05-26達第1000回，並稱開幕以來累計超過24萬到場；這是管理方的累計估算，不是單場人數或去重粉絲數。',
  '- 官方文章點名折井あゆみ、渡邊志穂、星野みちる、増山加弥乃四位畢業成員，以及Team B的浦野一美、平嶋夏海；不當成完整出演名單或把畢業者重新列為現役。',
  '- 同日AKB48＠メモリスト提供Team A「ただいま、恋愛中」復活公演節目細節，保留為單一觀演記錄。2010年2000回回顧所列排除項不倒推2008計數口徑。',
  '- 新增3來源／5主張／1團體事件，0成員題材列／人年；票務、抽選、完整cast、單場觀眾與玩家是否接觸皆unknown。原創遭遇仍research-only。詳見[H127研究稿](docs/research/akb-2008-theater-1000th-performance-h127.md)。',
].join('\n');
const oldStart = inventory.indexOf(heading);
if (oldStart >= 0) {
  const next = inventory.indexOf('\n### ', oldStart + heading.length);
  inventory = next < 0 ? inventory.slice(0, oldStart) + section + '\n' : inventory.slice(0, oldStart) + section + inventory.slice(next);
} else {
  const anchor = '### 2008年《Baby! Baby! Baby!》數位發行與手機點數活動（H126；S734–S739／C718–C723）';
  const at = inventory.indexOf(anchor);
  if (at < 0) throw new Error('Missing H126 SOURCE_INVENTORY anchor');
  const next = inventory.indexOf('\n### ', at + anchor.length);
  inventory = next < 0 ? inventory + '\n' + section + '\n' : inventory.slice(0, next + 1) + section + '\n' + inventory.slice(next + 1);
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  canonical_member_identity_records: coverage.counts.unique_member_identity_records,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  latest_batch: 'H127: 2008 AKB48 Theater 1,000th performance, attributed cumulative visitor estimate, returning alumni and later count-scope callback; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: batch.member_topic_rows_added,
  latest_batch_new_member_years: batch.new_unique_member_years, latest_batch_new_member_year_names: [],
  research_validation_passed: validation.passed, research_validation_failed: validation.failed,
  research_validation_scope: 'research data and frozen-file integrity; not runtime or browser playability',
});
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h127-sync-summary.json', {
  batch: 'H127', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-2008-theater-1000th-performance-h127.md','output/r15-summary.json'],
  sources_added: batch.sources_added, claims_added: batch.claims_added, group_events_added: batch.group_events_added,
  member_topic_rows_added: batch.member_topic_rows_added, new_unique_member_years: batch.new_unique_member_years,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  matrix_rows: matrix.rows.length, validation_passed: validation.passed, validation_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({latest_batch:'H127',validator:validation.passed+'/'+totalChecks,counts:{sources:sources.length,claims:claims.length,group_events:events.length,member_events:coverage.counts.source_member_event_candidate_rows,known_member_years:coverage.counts.known_verified_member_year_records,matrix_rows:matrix.rows.length,matrix_checks:matrix.counts.checks,matrix_gaps:matrix.counts.gap}}));
