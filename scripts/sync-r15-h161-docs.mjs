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
const applied = read('output/r15-h161-apply-summary.json');
if (validation.failed !== 0 || validation.passed !== 161 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H161 before current research validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 797 || matrix.counts.rows !== 161 || matrix.counts.checks !== 160) {
  throw new Error('Unexpected H161 member-year denominator or history matrix counts');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h161 = '- H161（2026-10-28）：研究いわき「ふくしまキッズフェスタ2017」的家庭自然體驗與Team 8地方舞台。福島縣教育委員會年報記錄10月28–29日全活動合計3,213名，未提AKB；一位10月29日參加者回顧稱在兒童節目後看到Team 8，並以照片標示谷川聖、佐藤七海、舞木香純。3,213不是單日或舞台觀眾數；雨勢及約30分鐘均只保留為該作者回憶／估算，未找到官方完場頁交叉確認。新增2來源／2主張／2團體事件／3筆成員列，三人共用一個題材；只為谷川聖、佐藤七海新增2017日期限定活動切片（+2已核人年），舞木香純既有2017人年；正式加入及連續在籍期不推定。遭遇稿保留家庭活動、偶遇舞台、轉場離場及未觸發等選項，尚未接入遊戲，未改runtime／存檔／replay或凍結0.11。詳見[H161研究稿](docs/research/akb-2017-fukushima-kids-festa-team8-h161.md)。';
const nextTask = '- [ ] 繼續沿2017 Team 8地方活動查證：優先挑選與家庭自然節慶不同的通勤／商業／公共服務接觸場景；需找到活動後來源或具名同期目擊，將活動本身、成員出席與玩家可及性分層，缺來源時不硬湊。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H160（2026-10-28）：', '- H161（2026-10-28）：', h161);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H161新增2來源／2主張／2團體事件／3筆共享成員題材；去重人年+2（795→797）。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H161為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-fukushima-kids-festa-h161.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h161-docs.mjs；H161 research-only。');
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replacePrefix(progress, '- [ ] 繼續沿2017 Team 8地方活動查證', nextTask);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017嬉野デザインウィーク', '- [x] 研究いわき「ふくしまキッズフェスタ2017」', '- [x] ' + h161.slice('- H161（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H161新增2來源／2主張／2團體事件／3筆共享題材，去重人年+2（795→797）；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H160（2026-10-28）：', '- H161（2026-10-28）：', h161);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H161只改研究來源、主張、團體事件、共享成員題材、日期限定人年、驗收矩陣及文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H161為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H161 apply（2來源／2主張／2團體事件／3筆共享成員列）、member-year coverage（797已核人年／分母unknown）、research validator 161/161 PASS；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H160已研究至', '2. H69–H161已研究至'], '2. H69–H161已研究至2017ふくしまキッズフェスタTeam 8地方舞台。H161區分縣教育年報的兩日活動總數與單一參加者的舞台回憶；三人只共享一個舞台題材，谷川聖與佐藤七海新增2017日期限定活動切片。接續查不同場景，分清活動、成員出席與玩家可及性。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H160（2026-10-28）：', '- H161（2026-10-28）：', h161);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H161記一個家庭自然活動中的Team 8舞台題材，新增兩個日期限定人年，官方場域數據與單一目擊者敘述分開。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H161為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H161 apply、member-year coverage（797已核人年／分母unknown）、research validator 161/161 PASS、sync-r15-h161-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefixAny(debug, ['- 下一步：續查另一個有官方完場或播後證據', '- 下一步：繼續沿2017 Team 8地方活動查證'], '- 下一步：' + nextTask.slice('- [ ] '.length));
replacePrefix(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H161新增福島親子自然活動中的Team 8單一目擊舞台記錄，官方兩日總人數與舞台證據分開，新增2來源／2主張／2團體事件／3共享成員列及2個日期限定人年。仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H161新增2來源／2主張／2團體事件／3筆共享題材，去重人年+2至' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H161研究稿](docs/research/akb-2017-fukushima-kids-festa-team8-h161.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
const readmeMatrixIndex = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (readmeMatrixIndex < 0) throw new Error('Missing README cohort matrix status');
readme[readmeMatrixIndex] = readme[readmeMatrixIndex].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H161涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方節目與播後目錄、校園祭、地方文化巡遊與親子自然活動。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
const h161Heading = '### 2017ふくしまキッズフェスタTeam 8舞台（H161；S886–S887／C885–C886）';
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017嬉野デザインウィーク Team 8「音話祭／嬉野ピーヒャラ」（H160；S883–S885／C882–C884）', h161Heading, `- [福島縣教育委員會年度報告](https://www.pref.fukushima.jp/uploaded/attachment/297303.pdf)記錄「ふくしまキッズフェスタ2017 in いわき」於10月28–29日在いわき海浜自然の家舉行，兩日合計3,213人，含自然體驗、戶外運動及舞台節目；報告沒有提Team 8，不能把3,213當成單日或偶像舞台觀眾數。
- [一位參加者的2017年回顧](https://wotaku.hatenablog.jp/entry/2017/11/04/162423)稱其10月29日在兒童節目後看到Team 8舞台，並以照片標示谷川聖、佐藤七海、舞木香純。雨勢與約30分鐘均為單一作者回憶／估算，沒有官方播後頁交叉確認；不複製原文、照片或無關個人行程。
- 新增2來源／2主張／2團體事件／3筆成員列；三人共用一個題材，只有谷川聖及佐藤七海新增日期限定2017活動人年。完整人年分母unknown，全部research-only。詳見[H161研究稿](docs/research/akb-2017-fukushima-kids-festa-team8-h161.md).`);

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
  latest_batch: 'H161: Fukushima two-day family/nature event is separated from one attendee’s Team 8 stage recollection; one shared topic and two date-specific member-year slices, research-only',
  latest_batch_sources_added: applied.sources_added,
  latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added,
  latest_batch_member_event_rows_added: applied.member_event_rows_added,
  latest_batch_member_event_rows_counted: applied.shared_topic_groups,
  latest_batch_member_years_added: 2,
  latest_batch_member_year_names: applied.date_specific_member_presence_added.slice(0, 2),
});
summary.latest_research_batch = {
  id: 'H161',
  date: '2026-10-28',
  research_only: true,
  runtime_changed: false,
  sources_added: applied.sources_added,
  claims_added: applied.claims_added,
  group_events_added: applied.group_events_added,
  member_event_rows_added: applied.member_event_rows_added,
  counted_activity_topics: applied.shared_topic_groups,
  scheduled_only_member_candidates: 0,
  member_years_added: 2,
  member_year_names_added: applied.date_specific_member_presence_added.slice(0, 2),
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-fukushima-kids-festa-team8-h161.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h161-sync-summary.json', JSON.stringify({
  batch: 'H161',
  sources: sources.length,
  claims: claims.length,
  group_events: events.length,
  member_event_candidates: memberEvents.length,
  identities: coverage.counts.unique_member_identity_records,
  member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 2,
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
console.log(JSON.stringify({ batch: 'H161', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, member_years_added: 2, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
