import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const report = readJson('output/r15-summary.json');
if (validation.failed !== 0 || validation.passed !== 178) throw new Error(`Expected 178/178 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 933 || claims.length !== 933 || events.length !== 753 || memberEvents.length !== 2869 || matrix.counts.rows !== 178) throw new Error('H178 source pack counts do not match research validation');
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H178 expected 864 known member-years with an unknown denominator');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H178（2026-10-28）：研究2018 AKB48グループセンター試験，串起報名／地域考場、3月10日答案訂正、3月15日成員成績、3月19日一般結果、5月13日MV及5月30日歌曲發售。新增8來源／7主張／5團體事件及9位AKB48 canonical成員共用歌曲題材，成員題材保留3期、Team 8及ドラフト1期等既有路徑；新增1個去重已核人年（863→864）。官方來源限制包括後期報名場地額滿、兩場地輪椅限制及答案訂正的印製／新成員披露日期；不推定玩家中選、到場、觀看或海外報考權益，也不保存一般考生ID／暱稱／分數。驗收${validationText}；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H178研究稿](docs/research/akb-2018-group-center-exam-h178.md)。`;

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error(`Missing sync prefix in file: ${prefix}`);
  }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const previous = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (previous < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(previous, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H178（2026-10-28）：', '- H177（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H178新增知識測驗規則、修正公告、放榜及歌曲後續；九筆成員列共用一個歌曲題材，僅新增1個去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H178均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-group-center-exam-h178.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h178-docs.mjs；新增5團體事件與9位成員共用題材，去重新增1個已核人年；未實裝runtime。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H178（2026-10-28）：', '- [x] H177（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H178新增8來源／7主張、5個團體事件、9筆共享歌曲題材及1個去重人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} 8／5／至少2題參考層依各cohort目標另列；完整人年分母unknown，不報完成率。`);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H178（2026-10-28）：', '- H177（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H178新增知識測驗至「君は僕の風」的歷史弧及九名AKB48成員共用題材；完整roster與人年母數仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H178為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H178 apply冪等重跑、member-year coverage builder、research validator ${validationText}及sync-r15-h178-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H176', '2. H69–H176補入2018總選全100位報告中的非Team 8 AKB48入榜者；H177整理Request Hour歌曲投票跨年排名；H178由知識測驗延伸至成員結果、歌曲與MV。各批都維持research-only，不推定玩家報考、投票、觀看、購買或到場。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H178（2026-10-28）：', '- H177（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H178新增地域考試、答案更新、成績公布與作品後續；完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H178仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H178 apply冪等重跑、member-year coverage builder、research validator ${validationText}、sync-r15-h178-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿年份、團體曲目、劇場、綜藝與成員公開工作繼續找相鄰／反例資料；先看已存在事件，避免同一結果重複建列，缺來源就留空。', '- 下一步：繼續查2018未覆蓋的團體與成員公開題材，並沿年代與地區交叉找其反例；先檢查既有同年事件及canonical身份，缺來源就留明確缺口，不湊個人名場面。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H178新增中心試驗報名、答案訂正、成績／歌曲與MV的research-only資料；9位AKB48成員共用歌曲題材，去重新增1個人年，完整分母unknown。研究資料驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H178新增8來源／7主張／5團體事件及9筆共享成員題材。${matrixText}詳見[H178研究稿](docs/research/akb-2018-group-center-exam-h178.md)、[H177 Request Hour研究稿](docs/research/akb-2018-request-hour-team8-song-arc-h177.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2018早期史實（2026-10-28）';
inventory[2] = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H178涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果、Request Hour投票及センター試験。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h178Section = [
  '### 2018 AKB48グループセンター試験、答案訂正與「君は僕の風」（H178；S926–S933／C927–C933）',
  '- [官方2月18日先行受付](https://www.akb48.co.jp/news/detailpage/18891941)及[2月27日一般特別受付](https://www.akb48.co.jp/news/detailpage/19089341)列考試格式、7,500円、六個考區、後期額滿會場與兩處輪椅限制；[3月10日答案訂正](https://www.akb48.co.jp/news/detailpage/19331393)把印製日期、佐藤詩識公開披露及答案更新連起來。',
  '- [官方3月15日結果配信預告](https://www.akb48.co.jp/news/detailpage/19398921)屬scheduled roster；日刊スポーツ同期結果報導及[官方唱片目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=377&po=2)確認成員結果與16人歌曲，後續為[官方一般考生結果公告](https://ameblo.jp/akihabara48/entry-12361550499.html)、[5月13日MV公開](https://www.akb48.co.jp/news/detailpage/22513809)及5月30日發售。',
  '- 成員軸只加九名AKB48 canonical身份共用的一個歌曲題材，沿用3期、Team 8及ドラフト1期路徑；一般考生編號、暱稱及分數不匯入。新增5個群體事件、9筆成員題材與1個去重人年；沒有推定玩家中選、考場出席、收視或海外報考資格。詳見[H178研究稿](docs/research/akb-2018-group-center-exam-h178.md)。',
].join('\n');
const sectionIndex = inventory.findIndex((line) => line.startsWith('### 2018 Request Hour及Team 8'));
if (sectionIndex < 0) throw new Error('Missing H177 inventory section');
const h178Index = inventory.findIndex((line) => line.startsWith('### 2018 AKB48グループセンター試験'));
if (h178Index >= 0) inventory.splice(h178Index, 4, ...h178Section.split('\n'));
else inventory.splice(sectionIndex, 0, ...h178Section.split('\n'), '');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.early_group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.early_member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = 863;
report.latest_batch_member_event_rows = 9;
report.latest_batch_new_member_years = 1;
report.history_matrix_rows = matrix.counts.rows;
report.history_matrix_checks = matrix.counts.checks;
report.history_matrix_gaps = matrix.counts.gap;
report.history_matrix_partial = matrix.counts.partial_mechanism;
report.history_matrix_partial_mechanism = matrix.counts.partial_mechanism;
report.history_matrix_reference_study_only = matrix.counts.reference_study_only;
report.history_matrix_full = matrix.counts.fully_verified_contracts;
report.research_validation_passed = validation.passed;
report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
report.implementation.early_group_event_research_rows = events.length;
report.implementation.source_count = sources.length;
report.implementation.claim_count = claims.length;
report.implementation.early_member_event_candidates = memberEvents.length;
report.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
report.implementation.history_matrix_checks = matrix.counts.checks;
report.implementation.history_matrix_gap = matrix.counts.gap;
report.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
report.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
report.implementation.latest_batch = 'H178 adds the sourced 2018 AKB48 Group Center Examination rules, answer correction, member results, general result publication, MV and single follow-through. Nine existing AKB48 identities share one song-selection topic; one deduplicated member-year was added. No player exam entry, result viewing, travel, purchase, or attendance is inferred.';
report.implementation.research_batch_2018_center_exam_sources_added = 8;
report.implementation.research_batch_2018_center_exam_claims_added = 7;
report.implementation.research_batch_2018_center_exam_group_events_added = 5;
report.implementation.research_batch_2018_center_exam_member_candidates_added = 9;
report.implementation.research_batch_2018_center_exam_member_years_added = 1;
report.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
report.member_year_coverage.verified_member_year_denominator = null;
report.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
report.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
report.latest_research_batch = {
  id: 'H178', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 8, claims_added: 7, group_events_added: 5, group_events_updated: 0,
  member_event_rows_added: 9, existing_member_rows_updated: 0, counted_activity_topics: 9,
  member_years_added: 1, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-group-center-exam-h178.md',
};
report.latest_research_batch_note = 'Official sources document the 2018 group knowledge exam, regional and access restrictions, an answer correction after new-member disclosure, result streams, and the later group song. Nine AKB48 identities are linked through one shared song topic; no examinee identifiers or fictional player participation is imported.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H178', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 8, claims: 7, group_events: 5, member_event_candidates: 9, history_matrix_rows: 1, known_member_years: 1 },
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  player_content: 'Research/design only; no runtime/save/replay integration or playtest.',
};
writeJson('output/r15-h178-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
