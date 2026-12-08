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
const applied = read('output/r15-h160-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length || validation.counts.early_member_event_candidates !== coverage.counts.source_member_event_candidate_rows) {
  throw new Error('Refusing to sync H160 before current validation and coverage pass');
}
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records !== 795) {
  throw new Error('Unexpected member-year denominator or count');
}

const total = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h160 = '- H160（2026-10-28）：研究2017嬉野デザインウィーク「音話祭／嬉野ピーヒャラ」與Team 8地域文化活動。協賛者11月10日事前公告列11日免費音樂會及免預約、即場可加入的街區巡遊；Team 8官方2018年1月30日回顧確認川原美咲、山田菜々美、倉野尾成美均參與兩項活動；嬉野市議會市長發言回顧節目與整體三日活動，沒有觀眾調查。新增3來源／3主張／3團體事件／3筆共享題材，去重人年仍795、分母unknown。新聞稿原定曲目不當作完成演奏，官方精華影片只記連結、不重製；全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H160研究稿](docs/research/akb-2017-ureshino-design-week-h160.md)。';
const nextTask = '- [ ] 續查另一個有官方完場或播後證據的AKB48／Team 8地方文化、公益或市民活動；優先選擇有清楚日期、地域參與方式及可追溯成員列名的題材，將預告、完場與玩家可及性分開。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H159（2026-10-28）：', '- H160（2026-10-28）：', h160);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + total + ' H160新增3來源／3主張／3團體事件／3筆共享題材；去重人年變動0。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H160為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-ureshino-design-week-h160.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h160-docs.mjs；H160 research-only。');
replacePrefixAny(progress, ['- [ ] 續查2017年另一種非體育、非校園', '- [ ] 續查另一個有官方完場或播後'], nextTask);
replacePrefix(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017年第68回お茶の水女子大学「徽音祭」Team 8校園舞台', '- [x] 研究2017嬉野デザインウィークTeam 8地方文化活動', '- [x] ' + h160.slice('- H160（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + total + ' H160新增3來源／3主張／3團體事件／3筆共享題材，去重人年變動0；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H159（2026-10-28）：', '- H160（2026-10-28）：', h160);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + total + ' runtime仍沿用0.11凍結的36筆成員；H160只改研究來源、主張、團體事件、共享成員題材、驗收矩陣及交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H160為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H160 apply（3新來源／3主張／3團體事件／3筆共享成員題材）、member-year coverage（' + coverage.counts.known_verified_member_year_records + '已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS；未跑build、遊戲或browser測試。');
replacePrefixAny(handoff, ['2. H69–H159', '2. H69–H160'], '2. H69–H160已研究至2017嬉野デザインウィークTeam 8音樂活動與街區巡遊。H160分開協賛者事前時程、Team 8官方成員參與回顧與嬉野市長的活動後城市總結；三位成員共用一個題材，不把原定曲目當成已證實演奏。下一步找另一個有活動後證據的地方文化／公益／市民活動，分清公告、實際活動與玩家接觸。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H159（2026-10-28）：', '- H160（2026-10-28）：', h160);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + total + ' runtime仍沿用0.11凍結；H160記三位成員一個共享的地方音樂與巡遊topic，沒有新增去重人年。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H160為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H160 apply、member-year coverage（795已核人年／分母unknown）、research validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS、sync-r15-h160-docs；未跑build、遊戲、browser或runtime測試。');
replacePrefixAny(debug, ['- 下一步：續查2017年另一種非體育、非校園', '- 下一步：續查另一個有官方完場或播後'], '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + total + ' H160補充嬉野デザインウィークTeam 8地方音樂會及街區巡遊；協賛者預告、官方三人成員參與回顧與市議會紀錄分開保存，新增3來源／3主張／3事件／3共享題材、人年仍795。仍為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至2026-10-28', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H160新增3來源／3主張／3團體事件／3筆共享題材，去重人年仍' + coverage.counts.known_verified_member_year_records + '、完整分母unknown。研究validator ' + validation.passed + '/' + (validation.passed + validation.failed) + ' PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H160研究稿](docs/research/akb-2017-ureshino-design-week-h160.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
const readmeMatrix = readme.findIndex((line) => line.startsWith('共用矩陣執行規則：'));
if (readmeMatrix < 0) throw new Error('Missing README cohort matrix status');
readme[readmeMatrix] = readme[readmeMatrix].replace(/最近R15資料驗收\d+\/\d+ PASS/, `最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + total + ' 探索姓名不是完整roster。H34／H97及H56–H160涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體、播後目錄、關東冠名節目、地方節目延期、棒球場聯動、校園祭與地方文化巡遊。來源不足時共享團體題材或保留缺口。' + matrixLine + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年第68回徽音祭 Team 8校園舞台（H159；S880–S882／C879–C881）', '### 2017嬉野デザインウィーク Team 8「音話祭／嬉野ピーヒャラ」（H160；S883–S885／C882–C884）', `- [株式会社エイブル＆パートナーズ事前新聞稿](https://pdf.irpocket.com/C3272/Rt66/tWR4/ME0V.pdf)刊於2017年11月10日，列11日「音話祭」13:00–17:00及「嬉野ピーヒャラ」17:00–17:30；兩者標示免費，巡遊寫明免預約、當日參加歡迎。這是前一日公告，不是完成記錄。
- [AKB48 Team 8官方後續頁](https://www.akb48team8.jp/news/kyushu/20180130-650159503286428.php)於2018年1月30日確認川原美咲、山田菜々美、倉野尾成美在兩項活動出演，並連結官方精華影片；不據此補個別曲目、台詞或服裝。
- [嬉野市議會2017年12月紀錄](https://www.city.ureshino.lg.jp/var/rev0/0013/3917/201857152315.pdf)所載市長開會發言回顧活動與街區音樂巡遊；市長的「熱鬧」描述不視為觀眾調查。新增3來源／3主張／3團體事件／3筆共享題材，去重人年仍${coverage.counts.known_verified_member_year_records}、完整分母unknown。全部research-only，詳見[H160研究稿](docs/research/akb-2017-ureshino-design-week-h160.md).`);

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
  latest_batch: 'H160: Ureshino Design Week Team 8 appearances are separated from the sponsor schedule and municipal retrospective; three members share one topic, research-only',
  latest_batch_sources_added: applied.sources_added.length,
  latest_batch_claims_added: applied.claims_added.length,
  latest_batch_group_events_added: applied.group_events_added.length,
  latest_batch_member_event_rows_added: applied.member_event_row_count_added,
  latest_batch_member_event_rows_counted: applied.counted_shared_member_topics,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H160',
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
  artifact: 'docs/research/akb-2017-ureshino-design-week-h160.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h160-sync-summary.json', JSON.stringify({
  batch: 'H160',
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
console.log(JSON.stringify({ batch: 'H160', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts, validator: `${validation.passed}/${validation.passed + validation.failed} PASS` }));
