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
if (validation.failed !== 0 || validation.passed !== 176) throw new Error(`Expected 176/176 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 862 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H176 expected 862 known member-years and unknown denominator');
if (sources.length !== 921 || claims.length !== 922 || events.length !== 747 || memberEvents.length !== 2858 || matrix.counts.rows !== 176) throw new Error('H176 data counts do not match the accepted batch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H176（2026-10-28）：讀取ORICON 2018-06-16第10回世界選拔總選全100位同期報告，以既有canonical身份補入21名非Team 8 AKB48入榜者的名次、隊伍及票數共享題材；九名Team 8結果仍由H175獨立記錄。新增1來源／1主張／0團體事件／20成員事件列，並把峯岸みなみ既有結果列併入同一topic；日期限定切片為21人，新增19個去重已核人年（843→862）。報導的公開講評只作同一題材的可選記憶細節，不推成到場、玩家投票或粉絲數。驗收176/176 PASS；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H176研究稿](docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix in sync target: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const old = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (old < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H176（2026-10-28）：', '- H175（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H176沿ORICON同期全100位報告擴展21名非Team 8 AKB48入榜者；新增20筆成員列並合併峯岸既有列，去重新增19個人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H176均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-world-election-ranked-akb-members-h176.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h176-docs.mjs；H176新增20筆成員事件列並更新1列，19個新人年，未實裝runtime。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H176（2026-10-28）：', '- [x] H175（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H176增加1來源／1主張、20筆新成員事件列並更新峯岸既有列，去重增19個已核人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：繼續追查2018總選結果', '- [ ] 下一步：繼續沿2005–2026年度和成員軸補可追溯的團體共享題材及有獨立來源的成員公開時刻；遇到代表作不足的成員沿用團體題材，不硬湊名場面或年度題數。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H176（2026-10-28）：', '- H175（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H176增加21位非Team 8 AKB48結果名次切片，19個人年去重新增。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H176為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H176 apply冪等重跑、member-year coverage builder、research validator ${validationText}及sync-r15-h176-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H175', '2. H69–H176補全2018總選中非Team 8的21位AKB48入榜成員。Team 8九位已由H175獨立列代表地域；數據仍是研究候選，不代表玩家投票、實體到場或已實裝的互動。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H176（2026-10-28）：', '- H175（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H176使用ORICON同期媒體全100位報告，擴展21個非Team 8 AKB48結果成員切片；新增19個去重人年，完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H176仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H176 apply冪等重跑、member-year coverage builder、research validator ${validationText}、sync-r15-h176-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：查找2018總選結果', '- 下一步：拓展其他年份／成員題材時，分清同場共享結果與真正獨立公開工作；只有來源可追姓名、日期及身份時才加成員列，未知活動或不人氣成員可保持資料稀疏。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H176補入21名非Team 8 AKB48總選入榜成員共享結果題材，去重增加19個已核人年；完整人年分母unknown。研究資料驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H176新增1來源／1主張／20筆成員事件列並更新峯岸既有列，新增19個去重人年。${matrixText}詳見[H176研究稿](docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md)、[H175 Team 8結果稿](docs/research/akb-2018-team8-election-results-and-prefectures-h175.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H176涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道及總選100位結果。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, `${coverage.counts.member_years_meeting_assigned_topic_target - 1}/${coverage.counts.known_verified_member_year_records - 19}個已核人年`, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018年第10回世界選拔總選：非Team 8 AKB48入榜者（H176；S921／C922）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [ORICON全100位報告，2018-06-16](https://www.oricon.co.jp/special/51267/)及[同日最終名次表](https://www.oricon.co.jp/news/2113792/full/)列出團別／隊伍、排名與得票；本批收錄21名非Team 8 AKB48入榜者。這是同期媒體來源，非主辦單位官方結果頁。',
  '- 21人共享一個最終結果topic，Team 8九人另見H175；公開講評只作同一題材的可選回憶。得票不等於獨立投票者，媒體報告不證明每位成員親身到場或玩家接觸。新增20筆成員列、更新峯岸既有列，去重新增19個已核人年。詳見[H176研究稿](docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md)。');
save('SOURCE_INVENTORY.md', inventory);

const summary = readJson('output/r15-summary.json');
summary.sources = sources.length; summary.claims = claims.length;
summary.group_event_research_rows = events.length; summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap; summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.research_validation_passed = validation.passed; summary.research_validation_failed = validation.failed;
summary.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length, member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H176 added one contemporaneous ORICON full-rank report and 20 new AKB48 non-Team-8 result rows; Minegishi Minami’s existing result row joined the same topic. Twenty-one exact-date rows added 19 deduplicated member-years; no venue attendance or unique-voter count inferred.',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 0,
  latest_batch_member_event_rows_added: 20, latest_batch_member_event_rows_counted: 21, latest_batch_member_years_added: 19,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H176', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 1, claims_added: 1, group_events_added: 0, member_event_rows_added: 20,
  existing_member_rows_updated: 1, counted_activity_topics: 21, member_years_added: 19,
  verified_member_year_denominator: null, artifact: 'docs/research/akb-2018-world-election-all-akb-ranked-results-h176.md',
};
summary.latest_research_batch_note = 'The six-page ORICON report contemporaneously lists the top 100 rankings and group/team labels. This batch records the 21 non-Team-8 AKB48 members; Team 8’s nine ranked members remain in the H175 official result slice. Rank, reported public remarks, and ballot totals stay in one shared result topic. The media report is not an organizer-primary source and does not establish venue attendance or a player’s exposure.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h176-sync-summary.json', {
  batch: 'H176', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H176', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
