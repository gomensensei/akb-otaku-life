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

function replacePrefixAny(rows, prefixes, value) {
  const index = rows.findIndex((line) => prefixes.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error('Missing any row ' + prefixes.join(' OR '));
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
const memberEvents = read(pack + '/member-events.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h159-apply-summary.json');

if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H159 before current validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 795) {
  throw new Error('Unexpected member-year denominator or count');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h159 = '- H159（2026-10-28）：研究2017年第68回お茶の水女子大学「徽音祭」Team 8校園舞台。Team 8官方公告列岡部麟、長久玲奈、倉野尾成美三日後預定17:20出演，徽音祭免費入場但保留變更／取消；一位次日到場者記下三人登台、長久玲奈自彈自唱、追加曲及拍攝時間，約20分鐘與五分鐘延遲只屬其估算。Dip協賛者報告的逾25,000人是全祭訪客，不是舞台觀眾。新增3來源／3主張／3團體事件／3筆共享成員題材，去重人年仍795、分母unknown；個人記錄公開敘事需隱私審閱。全部research-only，runtime／存檔／replay及0.11凍結未改。詳見[H159研究稿](docs/research/akb-2017-kiinsai-team8-campus-stage-h159.md)。';
const nextTask = '- [ ] 續查2017年另一種非體育、非校園的地方文化／公眾活動；核對主辦方公告與完場紀錄、實際出演、票務／免費參與條件，再寫地域、工作與生活安排分支。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H158（2026-10-28）：', '- H159（2026-10-28）：', h159);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H159新增3來源／3主張／3團體事件／3筆共享題材；去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H159為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-kiinsai-team8-campus-stage-h159.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h159-docs.mjs；H159 research-only。');
replacePrefixAny(progress, ['- [ ] 續查2017年另一種非體育地方接觸', '- [ ] 續查2017年另一種非體育、非校園'], nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究楽天イーグルス2017-07-01主場賽與Team 8聯動', '- [x] 研究2017年第68回徽音祭Team 8校園舞台', '- [x] ' + h159.slice('- H159（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H159新增3來源／3主張／3團體事件／3筆共享題材，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H158（2026-10-28）：', '- H159（2026-10-28）：', h159);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H159只改研究來源、主張、團體事件、共享成員題材、驗收矩陣及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H159為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS、sync-r15-h159-docs；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H158', '2. H69–H159'], '2. H69–H159已研究至2017年Team 8地方及校園公開活動。H159分開Team 8官方短通知、單一到場者的舞台筆記與Dip協賛者全祭統計；三位同場成員共用一個topic，沒有把逾25,000全祭訪客算成AKB觀眾。下一步續查非體育、非校園地方文化／公眾活動，要求活動後證據。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H158（2026-10-28）：', '- H159（2026-10-28）：', h159);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H159為三筆共享校園舞台題材，沒有新增去重人年。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H159為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：member-year coverage（795已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS、sync-r15-h159-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefixAny(debug, ['- 下一步：續查2017年另一種非體育地方接觸', '- 下一步：續查2017年另一種非體育、非校園'], '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H159補充2017年徽音祭Team 8校園舞台；官方預告、一位到場者所述與全祭人流分開保存，新增3來源／3主張／3事件／3共享題材、人年仍795。仍為research-only，未接runtime／存檔；公開敘事重用個人到場記錄前需隱私審閱。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H159新增3來源／3主張／3團體事件／3筆共享題材，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H159研究稿](docs/research/akb-2017-kiinsai-team8-campus-stage-h159.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
replacePrefix(readme, '共用矩陣執行規則：', '共用矩陣執行規則：');
const readmeMatrix = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (readmeMatrix < 0) throw new Error('Missing README cohort matrix status');
readme[readmeMatrix] = readme[readmeMatrix].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H159涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄、關東冠名節目、地方節目延期、棒球場聯動與校園祭。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年楽天イーグルス × Team 8「クリムゾンレッド大作戦」（H158；S877–S879／C876–C878）', '### 2017年第68回徽音祭 Team 8校園舞台（H159；S880–S882／C879–C881）', `- [Team 8官方公告](https://www.akb48team8.jp/news/kanto/20171109-944766564446693.php)於11月9日預告岡部麟、長久玲奈、倉野尾成美三日後在お茶の水女子大学徽音祭17:20登台，徽音祭免費入場並保留變更／取消；公告沒有單一舞台的容量或排隊資料。
- [一位次日到場者筆記](https://ameblo.jp/ymo1980/entry-12327900814.html)記錄三人出演、長久玲奈吉他自彈自唱、加演歌曲及拍攝時間；約20分鐘與五分鐘延遲只屬作者估算，不是官方全程紀錄。
- [Dip協賛者新聞稿](https://prtimes.jp/main/html/rd/p/000000374.000002302.html)報告全祭訪客逾25,000人及90人國際導覽；不作Team 8舞台觀眾數。新增3來源／3主張／3團體事件／3筆共享成員題材，去重人年仍${coverage.counts.known_verified_member_year_records}、完整分母unknown。個人網誌只限低細節歸因摘要，公開敘事重用前需隱私審閱；全部research-only，詳見[H159研究稿](docs/research/akb-2017-kiinsai-team8-campus-stage-h159.md).`);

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
  latest_batch: 'H159: 徽音祭 Team 8 campus stage announcement, one attendee report, and festival-wide sponsor context kept separate; research-only and not yet playable',
  latest_batch_sources_added: applied.sources_added.length,
  latest_batch_claims_added: applied.claims_added.length,
  latest_batch_group_events_added: applied.group_events_added.length,
  latest_batch_member_event_rows_added: applied.member_event_row_count_added,
  latest_batch_member_event_rows_counted: applied.counted_shared_member_topics,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H159',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: applied.sources_added.length,
  claims_added: applied.claims_added.length,
  group_events_added: applied.group_events_added.length,
  member_event_rows_added: applied.member_event_row_count_added,
  counted_activity_topics: applied.counted_shared_member_topics,
  scheduled_only_member_candidates: 0,
  member_years_added: 0,
  member_year_names_added: [],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-kiinsai-team8-campus-stage-h159.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h159-sync-summary.json', JSON.stringify({
  batch: 'H159',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_candidates: memberEvents.length,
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
console.log(JSON.stringify({ batch: 'H159', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
