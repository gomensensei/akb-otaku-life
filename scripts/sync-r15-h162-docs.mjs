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
  for (let old = rows.findIndex((line) => line.startsWith(markerPrefix)); old >= 0; old = rows.findIndex((line) => line.startsWith(markerPrefix))) rows.splice(old, 1);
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
const applied = read('output/r15-h162-apply-summary.json');
if (validation.failed !== 0 || validation.passed !== 162 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H162 before current research validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 798 || matrix.counts.rows !== 162 || matrix.counts.checks !== 161) {
  throw new Error('Unexpected H162 member-year denominator or history matrix counts');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h162 = '- H162（2026-10-28）：研究Team 8徳島県代表招募至春本ゆき公開亮相。官方7月3日招募公告列居住地、年齡、未隸屬事務所及監護人同意條件，並區分合格後東京訓練交通支援與甄選交通住宿自費；9月10日官方記錄她在「みんなのカローラまつり2017」公開亮相，當時17歲、高三。申請人數、各輪日期、合格率與正式加入日均未公開；沿用既有Team 8身份，只增1個日期限定2017活動切片，不推定連續在籍。新增2來源／2主張／2團體事件／1筆成員題材；去重人年+1（797→798）。申請者與地方粉絲遭遇仍是原創研究草稿，未接入runtime／存檔／replay或凍結0.11。詳見[H162研究稿](docs/research/akb-2017-team8-tokushima-audition-corolla-reveal-h162.md)。';
const nextTask = '- [ ] 延續2017 Team 8研究，找一個與公開招募及家庭自然節慶不同的「媒體／表演播後可回看」題材；核對排程與實際播出、地域收訊與後來回看渠道，分清可證實的團體內容和個人接觸，不足時保留缺口。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H161（2026-10-28）：', '- H162（2026-10-28）：', h162);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H162新增2來源／2主張／2團體事件／1筆共享成員題材；去重人年+1（797→798）。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H162為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-tokushima-harumoto-h162.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h162-docs.mjs；H162 research-only。');
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replacePrefixAny(progress, ['- [ ] 繼續沿2017 Team 8地方活動查證', '- [ ] 延續2017 Team 8研究'], nextTask);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究いわき「ふくしまキッズフェスタ2017」', '- [x] 研究Team 8徳島県代表招募與春本ゆき亮相', '- [x] ' + h162.slice('- H162（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H162新增2來源／2主張／2團體事件／1筆共享題材，去重人年+1（797→798）；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H161（2026-10-28）：', '- H162（2026-10-28）：', h162);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H162只改研究來源、主張、團體事件、共享成員題材、日期限定人年、驗收矩陣及文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H162為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H162 apply（2來源／2主張／2團體事件／1筆共享成員列）、member-year coverage（798已核人年／分母unknown）、research validator 162/162 PASS；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H160已研究至', '2. H69–H161已研究至', '2. H69–H162已研究至'], '2. H69–H162已研究至2017徳島県代表招募及春本ゆき地方活動亮相。招募資格、甄選自費及合格後支援均以該次公告為限；公開亮相不等於正式加入日。接續找有實際播後證據的不同媒體／表演題材，分清玩家可及性。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H161（2026-10-28）：', '- H162（2026-10-28）：', h162);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H162補一個徳島代表招募與公開亮相題材，新增一個日期限定人年，正式加入日期仍unknown。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H162為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H162 apply、member-year coverage（798已核人年／分母unknown）、research validator 162/162 PASS、sync-r15-h162-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefixAny(debug, ['- 下一步：續查另一個有官方完場或播後證據', '- 下一步：繼續沿2017 Team 8地方活動查證', '- 下一步：延續2017 Team 8研究'], '- 下一步：' + nextTask.slice('- [ ] '.length));
replacePrefix(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H162新增Team 8徳島代表招募與春本ゆき公開亮相題材，公開亮相不當作正式加入日；新增2來源／2主張／2團體事件／1筆共享成員題材及1個日期限定人年。仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H162新增2來源／2主張／2團體事件／1筆共享題材，去重人年+1至' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H162研究稿](docs/research/akb-2017-team8-tokushima-audition-corolla-reveal-h162.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
const readmeMatrixIndex = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (readmeMatrixIndex < 0) throw new Error('Missing README cohort matrix status');
readme[readmeMatrixIndex] = readme[readmeMatrixIndex].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H162涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、Team 8巡演與地域文化活動、代表招募及地方活動亮相。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
const h162Heading = '### 2017 Team 8徳島県代表招募與公開亮相（H162；S888–S889／C887–C888）';
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017ふくしまキッズフェスタTeam 8舞台（H161；S886–S887／C885–C886）', h162Heading, `- [Team 8官方招募公告（2017-07-03）](https://www.akb48team8.jp/news/chugoku_shikoku/20170703-023108533552809.php)列徳島居住、12至20歲、未隸屬事務所及15歲以下需監護人同意等該次資格；甄選交通住宿由參加者負擔，合格後東京訓練的交通支援與課程費用另列。申請人數、各輪日期及合格率未公開。
- [Team 8官方亮相記錄（2017-09-10）](https://www.akb48team8.jp/news/chugoku_shikoku/20170910-123249681459080.php)稱新徳島県代表春本ゆき於「みんなのカローラまつり2017」公開亮相，當時17歲、高校三年級。這是公開介紹日期，不是正式加入或連續在籍起日。
- 新增2來源／2主張／2團體事件／1筆共享成員題材；沿用既有春本ゆき與チーム8身份，只增加1個日期限定2017活動切片。申請者故事、家庭與學業分支仍是原創研究草稿，全部research-only。詳見[H162研究稿](docs/research/akb-2017-team8-tokushima-audition-corolla-reveal-h162.md).`);

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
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
  latest_batch: 'H162: Tokushima Team 8 representative audition terms are separated from 春本ゆき’s public introduction; one date-specific member-year slice, research-only',
  latest_batch_sources_added: applied.sources_added,
  latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added,
  latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: applied.shared_topic_groups,
  latest_batch_member_years_added: 1,
  latest_batch_member_year_names: applied.date_specific_member_presence_added,
});
summary.latest_research_batch = {
  id: 'H162',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: applied.sources_added,
  claims_added: applied.claims_added,
  group_events_added: applied.group_events_added,
  member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: applied.shared_topic_groups,
  scheduled_only_member_candidates: 0,
  member_years_added: 1,
  member_year_names_added: applied.date_specific_member_presence_added,
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-team8-tokushima-audition-corolla-reveal-h162.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h162-sync-summary.json', JSON.stringify({
  batch: 'H162', sources: sources.length, claims: claims.length, group_events: events.length,
  member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1,
  denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({ batch: 'H162', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, member_years_added: 1, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
