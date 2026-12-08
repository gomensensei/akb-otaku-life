import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value.replace(/\n*$/, '\n'), 'utf8');
const lines = (path) => readText(path).split(/\r?\n/);
const save = (path, rows) => writeText(path, rows.join('\n'));
function replacePrefix(rows, prefix, value) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error('Missing row ' + prefix);
  rows[index] = value;
}
function upsertAfter(rows, anchorPrefix, markerPrefix, value) {
  const old = rows.findIndex((line) => line.startsWith(markerPrefix));
  if (old >= 0) rows.splice(old, 1);
  const anchor = rows.findIndex((line) => line.startsWith(anchorPrefix));
  if (anchor < 0) throw new Error('Missing anchor ' + anchorPrefix);
  rows.splice(anchor + 1, 0, value, '');
}
function upsertSectionAfterHeading(path, anchorHeading, newHeading, body) {
  const rows = lines(path);
  const old = rows.indexOf(newHeading);
  if (old >= 0) {
    let end = rows.findIndex((line, index) => index > old && line.startsWith('### '));
    if (end < 0) end = rows.length;
    rows.splice(old, end - old);
  }
  const anchor = rows.indexOf(anchorHeading);
  if (anchor < 0) throw new Error('Missing heading ' + anchorHeading);
  let end = rows.findIndex((line, index) => index > anchor && line.startsWith('### '));
  if (end < 0) end = rows.length;
  rows.splice(end, 0, '', newHeading, '', ...body.trim().split(/\r?\n/), '');
  save(path, rows);
}

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(pack + '/sources.json');
const claims = read(pack + '/claims.json');
const events = read(pack + '/events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h156-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) throw new Error('Refusing to sync H156 before current validation and coverage pass');
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Unexpected known full member-year denominator');

const total = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h156 = '- H156（2026-10-28）：研究チバテレ《KANTO白書 バッチこーい！》第2集「正解は8番目」。電視台自家檔案列2017-10-22、問答企劃摘要及九名Team 8出演者；官方摘要提到吉川七瀬、岡部麟、清水麻璃亜在同一題目中的角色，作節目內容記錄，不推成成員日常外貌事實。新增1來源／1主張／1團體事件／9筆共享成員列；成員均已有2017來源支持人年，去重人年維持795，完整分母unknown。檔案上架時間、原始影音、家庭收訊、個人收看、錄影及回看均未核實。只設一個共享節目topic，其他六人沒有獨立摘要段落，故不強行補名場面。全部research-only，runtime／存檔／replay及0.11凍結未改。詳見[H156研究稿](docs/research/akb-2017-kanto-hakusho-episode02-h156.md)。';
const nextTask = '- [ ] 轉查2017年與《KANTO白書》不同的Team 8地方媒體或在地活動，優先找節目方／主辦方播後或完場記錄；把公告、完成狀態、列名成員與玩家的地域／時段／交通條件分開，不重複累加同一節目的泛用曝光。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H155（2026-10-28）：', '- H156（2026-10-28）：', h156);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H156新增1來源／1主張／1團體事件／9成員列，去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H156為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-kanto-hakusho-episode02-h156.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h156-docs.mjs；H156 research-only。');
replacePrefix(progress, '- [ ] 續查2017年Team 8另一個', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究チバテレ《KANTO白書 バッチこーい！》第1集', '- [x] 研究チバテレ《KANTO白書 バッチこーい！》第2集', '- [x] ' + h156.slice('- H156（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H156新增1來源／1主張／1團體事件／9成員列，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H155（2026-10-28）：', '- H156（2026-10-28）：', h156);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H156只改來源、主張、研究事件、共用候選列及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H156為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H156 apply（1來源／1主張／1團體事件／9共享成員列）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefix(handoff, '2. H69–', '2. H69–H156已研究至2017年Team 8地方媒體。H156以チバテレ官方第2集頁核對2017-10-22節目日期、問答摘要與九名出演者；摘要內三位具名成員只作同一集角色註記，外貌排名不泛化成成員事實。下一步轉查不同地方媒體／活動的播後或完場記錄。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H155（2026-10-28）：', '- H156（2026-10-28）：', h156);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H156九名成員共用一個第2集題材，沒有新增人年。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H156為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H156 apply、member-year coverage（795已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：續查2017', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H156核對チバテレ《KANTO白書 バッチこーい！》第2集官方檔案，新增1來源／1主張／1團體事件／9共享成員列，人年仍795；仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H156新增1來源／1主張／1團體事件／9共享成員列，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。チバテレ第2集官方檔案列2017-10-22、摘要與九名成員；節目摘要不證明玩家收看。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H156研究稿](docs/research/akb-2017-kanto-hakusho-episode02-h156.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H156涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄與關東冠名節目。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年チバテレ《KANTO白書 バッチこーい！》第1集（H155；S873–S874／C872–C873）', '### 2017年チバテレ《KANTO白書 バッチこーい！》第2集（H156；S875／C874）', '- [チバテレ第2集節目頁](https://www.chiba-tv.com/program/detail/1068/16417)直接列2017-10-22、「正解は8番目」問答摘要及九名Team 8出演者；摘要內具名互動只作節目內容，不外推成真實外貌或私下性格。\n- 新增1來源／1主張／1團體事件／9共享成員列；成員已具2017來源支持人年，重建後人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。玩家收訊、收視、錄影及回看未核，全部research-only；詳見[H156研究稿](docs/research/akb-2017-kanto-hakusho-episode02-h156.md)。');

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H156: Chiba TV official KANTO Hakusho episode #02 dated archive and synopsis; one shared nine-member topic, research-only',
  latest_batch_sources_added: applied.source_added ? 1 : 0,
  latest_batch_claims_added: applied.claim_added ? 1 : 0,
  latest_batch_group_events_added: applied.group_event_added ? 1 : 0,
  latest_batch_member_event_rows_added: applied.member_event_row_count_added,
  latest_batch_member_event_rows_counted: applied.member_event_row_count_added,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H156',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: 1,
  claims_added: 1,
  group_events_added: 1,
  member_event_rows_added: applied.member_event_row_count_added,
  counted_activity_topics: 1,
  scheduled_only_member_candidates: 0,
  member_years_added: 0,
  member_year_names_added: [],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-kanto-hakusho-episode02-h156.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h156-sync-summary.json', JSON.stringify({
  batch: 'H156',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0,
  denominator: null,
  matrix_rows: matrix.counts.rows,
  matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism,
  matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed,
  validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  research_only: true,
  runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({ batch: 'H156', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS' }));
