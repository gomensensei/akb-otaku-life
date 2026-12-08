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
  if (anchor < 0) throw new Error('Missing anchor heading ' + anchorHeading);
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
const applied = read('output/r15-h157-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) throw new Error('Refusing to sync H157 before current validation and coverage pass');
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Unexpected known full member-year denominator');

const total = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h157 = '- H157（2026-10-28）：補查山本瑠香主持的テレビ和歌山月度預錄單元「瑠香のCAFE TRIP」。Team 8官方公告只證明欄目及4月15日首回預定日期；WACOCA保存的具名帳號貼文（標示2017-08-13）自述7月分受高校野球轉播影響延後，8月12日才播。該頁是第三方鏡像，原始Instagram permalink及電視台播後紀錄未找到，故以具名自述而非台方確認保存。新增1來源／1主張／1團體事件／1筆山本瑠香活動列；其2017人年已有來源支持，去重人年維持795、完整分母unknown。改期、原定播出日、精確時段、玩家收訊、收看及回看均未知。所有分支仍research-only，runtime／存檔／replay及0.11凍結未改。詳見[H157研究稿](docs/research/akb-2017-wakayama-cafe-trip-airdate-h157.md)。';
const nextTask = '- [ ] 轉查2017年Team 8另一種地方題材（例如完場有官方記錄的地方活動、電台播後回顧或地域合作），優先找主辦方／台方記錄；將預告、完成、具名參與和玩家接觸分開，不重複堆同一電視節目曝光。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H156（2026-10-28）：', '- H157（2026-10-28）：', h157);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H157新增1來源／1主張／1團體事件／1成員列，去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H157為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-wakayama-cafe-trip-airdate-h157.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h157-docs.mjs；H157 research-only。');
replacePrefix(progress, '- [ ] 轉查2017年與《KANTO白書》不同的', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究チバテレ《KANTO白書 バッチこーい！》第2集', '- [x] 核對山本瑠香「瑠香のCAFE TRIP」七月分延期後播出自述', '- [x] ' + h157.slice('- H157（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H157新增1來源／1主張／1團體事件／1成員列，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H156（2026-10-28）：', '- H157（2026-10-28）：', h157);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H157只改來源、主張、研究事件、共用候選列及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H157為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H157 apply（1新來源／1主張／1團體事件／1成員列，並連結既有S863官方公告）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefix(handoff, '2. H69–', '2. H69–H157已研究至2017年Team 8地方媒體。H157以Team 8公告確認「瑠香のCAFE TRIP」月度欄目及首回預定日期，再以WACOCA保存的山本瑠香名義貼文回報7月集受高校野球轉播影響延至8月12日；此為第三方鏡像，非台方播後證據。下一步轉查不同類型的地方活動／電台／地域合作完場記錄。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H156（2026-10-28）：', '- H157（2026-10-28）：', h157);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H157新增一筆具名自述媒體題材但沒有電視台獨立完播確認，人年不變。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H157為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H157 apply、member-year coverage（795已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：轉查2017年與《KANTO白書》不同的', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H157補充山本瑠香地方電視欄目的延期播出自述，新增1來源／1主張／1事件／1成員列、人年仍795；仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H157新增1來源／1主張／1團體事件／1成員列，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。WACOCA頁面歸屬於山本瑠香名義的貼文回報8月12日播出，但缺原始貼文連結及電視台播後檔案。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H157研究稿](docs/research/akb-2017-wakayama-cafe-trip-airdate-h157.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H157涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄與關東冠名節目、地方節目延期回響。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年チバテレ《KANTO白書 バッチこーい！》第2集（H156；S875／C874）', '### 2017年和歌山《瑠香のCAFE TRIP》七月分延期播出自述（H157；S876／C875）', '- [Team 8官方欄目公告](https://www.akb48team8.jp/news/kansai/20170329-986882900262921.php)確認月度預錄VTR單元及4月15日首回預定日期；[WACOCA保存頁](https://www.wacoca.com/603733/)標示2017-08-13並歸屬於山本瑠香名義，稱7月分因高校野球轉播延期、8月12日播出。後者是第三方鏡像，原始Instagram permalink及電視台播後確認未取得。\n- 新增1來源／1主張／1團體事件／1成員候選；山本瑠香2017人年已存在，重建後人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。全部research-only，詳見[H157研究稿](docs/research/akb-2017-wakayama-cafe-trip-airdate-h157.md)。');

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
  latest_batch: 'H157: attributed Yamamoto Ruka post mirror reports a delayed Wakayama local cafe-program segment aired Aug. 12; research-only, broadcaster confirmation unavailable',
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 1,
  latest_batch_member_event_rows_counted: 1,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H157',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: 1,
  claims_added: 1,
  group_events_added: 1,
  member_event_rows_added: 1,
  counted_activity_topics: 1,
  scheduled_only_member_candidates: 0,
  member_years_added: 0,
  member_year_names_added: [],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-wakayama-cafe-trip-airdate-h157.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h157-sync-summary.json', JSON.stringify({
  batch: 'H157',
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
console.log(JSON.stringify({ batch: 'H157', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: coverage.counts.source_member_event_candidate_rows, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: validation.passed + '/' + (validation.passed + validation.failed) + ' PASS' }));
