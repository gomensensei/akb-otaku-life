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
const applied = read('output/r15-h155-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) throw new Error('Refusing to sync H155 before current validation and coverage pass');
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Unexpected known full member-year denominator');

const total = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h155 = '- H155（2026-10-28）：研究チバテレ《KANTO白書 バッチこーい！》第1集，將10月6日Team 8官方播前公告與10月8日チバテレ單集檔案分開。電視台頁直接列第1集日期、節目摘要與九名Team 8成員；播前公告列首播時段、隔週新作、八名出演成員加初MC吉川七瀬，以及「千葉県全域、一部関東エリア」。新增2來源／2主張／2團體事件／9筆共用成員活動列；重建後已核人年維持795、完整分母unknown。節目區域標示不等同每戶收訊；玩家頻道、家庭方案、週日晚間時間、收看、錄影及回看均未知。九人共用一個首集topic，不拆個人名場面。全部research-only，runtime／存檔／replay及0.11凍結未改。詳見[H155研究稿](docs/research/akb-2017-kanto-hakusho-episode01-h155.md)。';
const nextTask = '- [ ] 續查2017年Team 8另一個有電視台／電台播後檔案的地方題材，優先找直接可核的地方節目索引或播後頁；保留預告、節目目錄、實際內容與玩家收訊／時段條件的分層，成員不足時採團體共享題材。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H154（2026-10-28）', '- H155（2026-10-28）', h155);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H155新增2來源／2主張／2團體事件／9成員列，去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H155為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-kanto-hakusho-episode01-h155.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h155-docs.mjs；H155 research-only。');
replacePrefix(progress, '- [ ] 續查2017年Team 8另一個', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 核對《あんた、ロケロケ！》青森縣篇第16集', '- [x] 研究チバテレ《KANTO白書 バッチこーい！》第1集', '- [x] ' + h155.slice('- H155（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H155新增2來源／2主張／2團體事件／9成員列，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H154（2026-10-28）', '- H155（2026-10-28）', h155);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H155只改來源、主張、研究事件、共用候選列及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H155為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H155 apply（' + applied.sources_added + '來源／' + applied.claims_added + '主張／' + applied.group_events_added + '團體事件／' + applied.member_event_rows_added + '共享成員列）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefix(handoff, '2. H69–', '2. H69–H155已研究至2017年Team 8地方媒體。H155以チバテレ自家第1集頁核對2017-10-08節目日期、摘要與九名成員；Team 8播前頁列出首播時段與「千葉県全域、一部関東エリア」。公告區域不等於玩家實際收訊。下一步續找另一個具節目方播後檔案的地方題材。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H154（2026-10-28）', '- H155（2026-10-28）', h155);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H155九位成員只共享一個チバテレ首集題材。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H155為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H155 apply、member-year coverage、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：續查2017', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H155核對チバテレ《KANTO白書 バッチこーい！》第1集官方節目檔案與Team 8播前公告，新增2來源／2主張／2團體事件／9共享成員列，去重人年仍795；仍全為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H155新增2來源／2主張／2團體事件／9共享成員列，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。チバテレ第1集頁列2017-10-08日期、摘要與九名成員；播前公告所述放送區域不是個人收訊證明。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H155研究稿](docs/research/akb-2017-kanto-hakusho-episode01-h155.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H155涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄與關東冠名節目。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年《あんた、ロケロケ！》青森縣篇第16集（H154；S871–S872／C870–C871）', '### 2017年チバテレ《KANTO白書 バッチこーい！》第1集（H155；S873–S874／C872–C873）', '- [チバテレ第1集節目頁](https://www.chiba-tv.com/program/detail/1068/16418)直接列2017-10-08、初回摘要與九名Team 8成員；保存自家metadata，沒有播放或複製節目影片。\n- [Team 8官方播前公告](https://www.akb48team8.jp/news/kanto/20171006-286826300145414.php)列10月8日23:30首播、隔週新作、八名關東成員與初MC吉川七瀬，並寫「千葉県全域、一部関東エリア」。這不證明各戶收訊或玩家觀看。\n- 新增2來源／2主張／2團體事件／9共享成員列；去重後已核人年維持' + coverage.counts.known_verified_member_year_records + '、分母unknown。全部research-only，詳見[H155研究稿](docs/research/akb-2017-kanto-hakusho-episode01-h155.md)。');

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H155: Chiba TV official KANTO Hakusho episode #01 archive and separate Team 8 pre-air area notice; one shared regional-group topic, research-only',
  latest_batch_sources_added: applied.sources_added, latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added, latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: applied.member_event_rows_added, latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H155', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: 1, scheduled_only_member_candidates: 0, member_years_added: 0,
  member_year_names_added: [], verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-kanto-hakusho-episode01-h155.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h155-sync-summary.json', JSON.stringify({
  batch: 'H155', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0, denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({batch:'H155',sources:sources.length,claims:claims.length,group_events:events.length,member_rows:coverage.counts.source_member_event_candidate_rows,member_years:coverage.counts.known_verified_member_year_records,matrix:matrix.counts,validator:validation.passed+'/'+(validation.passed+validation.failed)+' PASS'}));
