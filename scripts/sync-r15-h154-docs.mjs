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
const applied = read('output/r15-h154-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length) throw new Error('Refusing to sync H154 before current validator passes');
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Unexpected known full member-year denominator');

const total = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + coverage.counts.source_member_event_candidate_rows + '成員事件候選；' + coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records + '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const matrixLine = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap + '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' + matrix.counts.checks + '），研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h154 = '- H154（2026-10-28）：核對《あんた、ロケロケ！》青森縣篇第16集與鶴田町播前資料。テレ朝チャンネル現行官方目錄索引列2017-07-07初回放送、谷川聖／横山結衣／長久玲奈及青森篇摘要；原頁本輪cache miss，未取得逐字稿或影片。鶴田町觀光推廣網站2017-06-27預告つがる富士見荘、ツル多はげます会吸盤綱引き及7月弘前巡演，仍只作播前地方情境。新增2來源／2主張／2團體事件／3筆共用成員活動列；重建後已核人年維持795、完整分母unknown。地區訊號、2017年頻道方案、玩家收視、錄影與回看不推定；三人只共用一個群體節目topic，無個人名場面。全部research-only，runtime／存檔／replay及0.11凍結未改。詳見[H154研究稿](docs/research/akb-2017-anroke-aomori-episode16-h154.md)。';
const nextTask = '- [ ] 續查2017年Team 8另一個有節目方播後檔案的地方節目或電台，優先找直接可核的地方台／官方節目索引與回播條件；把預告、首播目錄、實際內容及玩家可接觸性分層，不重複累加個人亮點。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H153（2026-10-28）', '- H154（2026-10-28）', h154);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H154新增2來源／2主張／2團體事件／3成員列，去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H154為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-anroke-aomori-episode16-h154.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h154-docs.mjs；H154 research-only。');
replacePrefix(progress, '- [ ] 續查2017年Team 8地方媒體', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 追查KANSAI白書第5／21集播後', '- [x] 研究《あんた、ロケロケ！》青森縣篇第16集', '- [x] ' + h154.slice('- H154（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H154新增2來源／2主張／2團體事件／3成員列，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H153（2026-10-28）', '- H154（2026-10-28）', h154);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H154只改來源、主張、研究事件、共用候選列及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H154為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H154 apply（' + applied.sources_added + '來源／' + applied.claims_added + '主張／' + applied.group_events_added + '團體事件／' + applied.member_event_rows_added + '共享成員列）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefix(handoff, '2. H69–', '2. H69–H154已研究至2017年Team 8地方媒體；H154以テレ朝チャンネル現行官方目錄列出的《あんた、ロケロケ！》#16初回放送資料核一個青森地方節目，共享谷川聖、横山結衣、長久玲奈單一topic。節目目錄為搜尋索引摘錄；玩家收視、頻道方案、回看及地方訊號未知。下一步再找另一個有播後記錄的地方電視／電台題材。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H153（2026-10-28）', '- H154（2026-10-28）', h154);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H154三位成員只共享一個官方節目目錄題材。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H154為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H154 apply、member-year coverage、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲、browser或runtime測試。');
replacePrefix(debug, '- 下一步：續查2017', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H154核對《あんた、ロケロケ！》青森篇第16集官方目錄與地方播前資料，新增2來源／2主張／2團體事件／3共享成員列，去重人年仍795；仍全為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H154新增2來源／2主張／2團體事件／3共享成員列，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。官方目錄索引記《あんた、ロケロケ！》#16於2017-07-07初回放送及三名Team 8列名；地方站文章只作播前場景脈絡，無玩家收視證據。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H154研究稿](docs/research/akb-2017-anroke-aomori-episode16-h154.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H154涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄與青森地方節目。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017–2019年KANSAI白書播後目錄與正式回看查核（H153；S867–S870／C866–C869）', '### 2017年《あんた、ロケロケ！》青森縣篇第16集（H154；S871–S872／C870–C871）', '- [テレ朝チャンネル官方節目目錄](https://www.tv-asahi.co.jp/ch/team8_anroke/?pa=post)搜尋索引列#16為2017-07-07初回放送，列谷川聖、横山結衣、長久玲奈及青森縣篇摘要；原頁本輪cache miss，沒有複製或播放影片。\\n- [鶴田町觀光推廣網站](https://www.medetai-tsuruta.jp/14415.html)2017-06-27播前介紹排定22:00–23:00播出並描述つがる富士見荘、ツル多はげます会與青森巡演脈絡；不當播後證據。\\n- 新增2來源／2主張／2團體事件／3共享成員列；去重後已核人年維持' + coverage.counts.known_verified_member_year_records + '、分母unknown。CS方案、訊號、個人收視、錄影及回看均未知；全部research-only，詳見[H154研究稿](docs/research/akb-2017-anroke-aomori-episode16-h154.md)。');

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
  latest_batch: 'H154: official TV Asahi archive index for Team 8 Anroke Aomori episode #16, separated from local pre-air notice; shared group topic, research-only',
  latest_batch_sources_added: applied.sources_added, latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added, latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: applied.member_event_rows_added, latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H154', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: 1, scheduled_only_member_candidates: 0, member_years_added: 0,
  member_year_names_added: [], verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-anroke-aomori-episode16-h154.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h154-sync-summary.json', JSON.stringify({
  batch: 'H154', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0, denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({batch:'H154',sources:sources.length,claims:claims.length,group_events:events.length,member_rows:coverage.counts.source_member_event_candidate_rows,member_years:coverage.counts.known_verified_member_year_records,matrix:matrix.counts,validator:validation.passed+'/'+(validation.passed+validation.failed)+' PASS'}));
