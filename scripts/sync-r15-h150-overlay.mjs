import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const packDir = 'data/research/2026-10-25-akb-milestones';
const sources = read(packDir + '/sources.json');
const claims = read(packDir + '/claims.json');
const events = read(packDir + '/events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const summary = read('output/r15-summary.json');
const batch = read('output/r15-h150-apply-summary.json');
const pack = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.rows.length + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : '有失敗') + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h150 = '- H150（2026-10-28）：研究2017年 M-1季軍ミキ與Team 8《KANSAI白書》第21集的年末回響。M-1官方歷史頁列ミキ以首輪650分獲最終第三名（分數與最終名次分開），官方賽事報道確認其進入最終決戰。Team 8官方12月8日搜尋索引預告12月11日「慰勞ミキ」特別集，列五位預定出演者；原頁cache miss，未推完播、山本瑠香未列名原因、收視或玩家接觸。新增3來源／2主張／2團體事件／0成員列及0人年，完整分母unknown。全部research-only，未改runtime／存檔／replay。詳見[H150研究稿](docs/research/akb-2017-kansai-hakusho-m1-callback-h150.md)。';
const nextTask = '- [ ] 續查2017年Team 8地方電視／廣播及KawaiianTV冠名節目後續，優先尋找「KANSAI白書」第5集與第21集播後結果、正式回看入口，以及關西以外的Team 8地方媒體／公開舞台。官方預告仍標schedule-only；不推地域收訊、個人觀看或未列出演者的原因，避免重複周年與已收錄訪問題材。';
const applyCommand = 'node scripts/apply-akb-2017-kansai-m1-callback-h150.mjs';
const syncCommand = 'node scripts/sync-r15-h150-overlay.mjs';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').split(/\r?\n/); }
function saveLines(path, data) { writeFileSync(resolve(root, path), data.join('\n').replace(/\n+$/, '') + '\n', 'utf8'); }
function replacePrefix(data, prefix, value) {
  const index = data.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing active document line: ' + prefix);
  data[index] = value;
}
function upsertAfter(data, anchor, marker, value) {
  const existing = data.findIndex((line) => line.startsWith(marker));
  if (existing >= 0) data.splice(existing, 1);
  const index = data.findIndex((line) => line.startsWith(anchor));
  if (index < 0) throw new Error('Missing insertion anchor: ' + anchor);
  data.splice(index + 1, 0, value, '');
}
function insertBeforeHeading(document, heading, section, anchorHeading) {
  const data = document.split(/\r?\n/);
  const oldStart = data.findIndex((line) => line === heading);
  if (oldStart >= 0) {
    let oldEnd = data.findIndex((line, index) => index > oldStart && line.startsWith('### '));
    if (oldEnd < 0) oldEnd = data.length;
    data.splice(oldStart, oldEnd - oldStart);
  }
  const anchor = data.findIndex((line) => line === anchorHeading);
  if (anchor < 0) throw new Error('Missing SOURCE_INVENTORY anchor: ' + anchorHeading);
  const before = data.slice(0, anchor);
  while (before.length > 0 && before.at(-1) === '') before.pop();
  return [...before, '', ...section.trim().split(/\r?\n/), '', ...data.slice(anchor)].join('\n');
}

const progress = lines('PROGRESS.md');
progress[0] = progress[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(progress, '- H149（2026-10-28）', '- H150（2026-10-28）', h150);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + pack + ' H150新增3來源／2主張／2團體事件，沒有新增成員事件候選或人年；完整分母unknown。');
replacePrefix(progress, '- History matrix', '- ' + matrixLine + ' H148–H150均為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：' + applyCommand + '、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及' + syncCommand + '；H150 research-only。');
const progressNext = progress.findIndex((line) => line.startsWith('- [ ] 續查2017年Team 8'));
if (progressNext < 0) throw new Error('Missing active PROGRESS next task');
progress[progressNext] = nextTask;
const progressValidator = progress.findIndex((line) => line.startsWith('- 研究資料驗收 **'));
if (progressValidator >= 0) progress[progressValidator] = '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。';
saveLines('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017年Team 8「ブンブン！エイト大放送」', '- [x] H150（2026-10-28）', '- [x] ' + h150.slice('- H150（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + pack + ' H150新增3來源／2主張／2團體事件，新增0成員列／人年，完整分母unknown。');
replacePrefix(tasks, '- [x] History matrix', '- [x] ' + matrixLine);
saveLines('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
handoff[0] = handoff[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(handoff, '- H149（2026-10-28）', '- H150（2026-10-28）', h150);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + pack + ' runtime仍沿用0.11凍結的36筆成員；H150只改研究資料。');
replacePrefix(handoff, '- History matrix', '- ' + matrixLine + ' H150為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H150 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；研究資料與0.11凍結雜湊，不是遊戲實玩。');
replacePrefix(handoff, '2. H69–', '2. H69–H150已核至2017年Team 8周年、分區冠名節目、AKBINGO!三番勝負結果與地方節目對M-1的年末回響。H150確認M-1官方第三名資料，並找到Team 8官方索引的第21集預告；不推節目實際播出及個人觀看。下一步追查第5／21集播後與其他地方媒體，保持未完成狀態明確。');
saveLines('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
debug[0] = debug[0].replace('(2026-10-27)', '(2026-10-28)');
upsertAfter(debug, '- H149（2026-10-28）', '- H150（2026-10-28）', h150);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + pack + ' runtime仍沿用0.11凍結；H150新增M-1官方結果及Team 8節目預告，無新增成員列。');
replacePrefix(debug, '- History matrix', '- ' + matrixLine + ' H150為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H150 apply、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
const debugNext = debug.findIndex((line) => line.startsWith('- 下一步：續查2017年Team 8'));
if (debugNext < 0) throw new Error('Missing active DEBUG_HANDOFF next task');
debug[debugNext] = '- 下一步：' + nextTask.slice('- [ ] '.length);
saveLines('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + pack + ' H150研究M-1季軍ミキ與Team 8關西冠名節目的年末回響；全部research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H150新增3來源／2主張／2團體事件，沒有新增成員列。M-1官方結果將ミキ列第三，Team 8第21集只找到官方索引預告，播後狀態及玩家收看未知。已核人年' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H150研究稿](docs/research/akb-2017-kansai-hakusho-m1-callback-h150.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replacePrefix(readme, '共用矩陣執行規則：', '共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收' + validation.passed + '/' + (validation.passed + validation.failed) + ' ' + (validation.failed === 0 ? 'PASS' : 'FAIL') + '並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
saveLines('README.md', readme);

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
const inventoryLines = inventory.split(/\r?\n/);
const current = inventoryLines.findIndex((line) => line.startsWith('此索引為R15累積來源'));
if (current < 0) throw new Error('Missing SOURCE_INVENTORY current summary');
inventoryLines[0] = inventoryLines[0].replace('(2026-10-27)', '(2026-10-28)');
inventoryLines[current] = '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + pack + '探索姓名不是完整roster。H34／H97及H56–H150涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、冠名節目、三番勝負、地方內容與年末跨媒體回響。來源不足時共享團體題材或保留缺口。' + matrixLine + '來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。';
const section = `### 2017年M-1季軍ミキ與Team 8關西冠名節目的年末回響（H150；S853–S855／C853–C854）

- [M-1グランプリ官方結果](https://www.m-1gp.com/history/)及[2017現場報道](https://www.m-1gp.com/archive/2017/report/)記錄大會期間與決賽結果；ミキ首輪650分、最終名次第三，兩種計分／名次分開保存。
- [Team 8官方索引](https://www.akb48team8.jp/news/kansai/20171208-525169501671789.php)預告12月11日「KANSAI白書」第21集為慰勞ミキ的特別企劃，列五位scheduled cast。原頁cache miss，未核播出、回看、地域收訊或玩家觀看；未列山本瑠香的原因unknown。
- 新增3來源／2主張／2團體事件／0成員列／0人年。完整分母unknown；全部research-only，詳見[H150研究稿](docs/research/akb-2017-kansai-hakusho-m1-callback-h150.md)。`;
const heading = '### 2017年M-1季軍ミキ與Team 8關西冠名節目的年末回響（H150；S853–S855／C853–C854）';
inventory = insertBeforeHeading(inventory, heading, section, '### 2017年Team 8《AKBINGO!》三番勝負結果與關西分區冠名節目（H149；S850–S852／C850–C852）');
writeFileSync(inventoryPath, inventory.replace(/\n+$/, '') + '\n', 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H150: official M-1 result and Team 8 Kansai programme callback preview; research-only, no member-year changes',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: 0,
  deduplicated_member_year_records_added: 0, target_is_mandatory: false, requires_forced_follow_up: false,
  independent_member_highlight_required: false, shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.rows.length,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap, history_matrix_gap: matrix.counts.gap,
  latest_batch: 'H150: M-1 final ranking, Kansai Whitebook M-1 callback preview; research-only',
  latest_batch_sources_added: batch.sources_added, latest_batch_claims_added: batch.claims_added,
  latest_batch_group_events_added: batch.group_events_added, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: 0,
  deduplicated_member_year_records_added: 0,
});
summary.date = '2026-10-28';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.rows.length; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.research_validation_note = 'R15 research-data integrity, matrix and frozen-0.11 checks only; not gameplay verification.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: validation.failed === 0 ? 'PASS' : 'FAIL', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.compatibility = { ...summary.compatibility, v0_11_snapshot: 'output/r15/freeze-v011.json', frozen_files: 10, old_snapshots_modified: false };
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h150-sync-summary.json', {
  batch: 'H150', documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','docs/research/akb-member-generation-coverage.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0, member_year_denominator: coverage.counts.verified_member_year_denominator,
  cohort_rows: coverage.counts.unified_member_cohort_rows, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed, research_only: true,
});
console.log(JSON.stringify({ batch: 'H150', documents_updated: 8, pack, matrix: matrixLine, member_years_added: 0 }));
