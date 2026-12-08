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
if (validation.failed !== 0 || validation.passed !== 170) throw new Error(`Expected 170/170 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 840 || coverage.counts.verified_member_year_denominator !== null) throw new Error('Coverage count or unknown denominator mismatch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、` +
  `${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H170（2026-10-28）：串起2018年新Team A/K/B初日，並把初始預定表、實際演出、延期與年末DVD目錄分開。新增5來源／5主張／4團體事件／14筆具名Team 8初日出演題材；Team B官方回顧稱初日延期兩個半月，原因未證；Team K實際日期比同期預定表晚，原因未查明。官方商品目錄列12月DVD收錄四隊初日與紀錄片、未稅18,000円，但不能推定玩家購買或觀看。年度表新增14個已核人年（826→840），完整分母unknown。驗收170/170 PASS；全部research-only，未改runtime／存檔／replay或凍結0.11。詳見[H170研究稿](docs/research/akb-2018-new-team-theater-rollout-h170.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const old = rows.findIndex((line) => line.startsWith('- H169（2026-10-28）：') || line.startsWith('- [x] H169（2026-10-28）：'));
    if (old < 0) throw new Error(`Missing previous H169 handoff entry in ${prefix}`);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H170（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H170新增5來源／5主張／4團體事件／14筆具名出演題材，新增14個有來源支持人年（826→840）；完整分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H170仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-new-team-theater-rollout-h170.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h170-docs.mjs；H170 research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H170（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H170新增5來源／5主張／4團體事件／14筆共享出演題材，新增14個已核人年；完整分母unknown。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：沿Team 8新制兼任脈絡', '- [ ] 下一步：沿2018新Team首演後的成員個人公開工作、節目與地方活動補來源；優先追未被團體初日題材涵蓋的在籍年度，接受共享團體事件，不硬湊個人名場面。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H170（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H170新增14名Team 8成員在Team A/K/B初日的日期限定演出題材，完整成員首日cast仍不在本批範圍。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H170為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H170 apply（5來源／5主張／4團體事件／14筆出演題材）、member-year coverage（840已核人年／分母unknown）、research validator ${validationText}及sync-r15-h170-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H169', '2. H69–H170已研究至2018年新Team A/K/B公演初日、Team B延期與年末商品回看資料；延期原因、玩家票務與DVD存取均未知。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H170（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H170把4月預定日期與A/K/B實際初日分開；Team B官方稱延期兩個半月但原因unknown，Team K日期差異的原因也unknown。DVD只是一項有標價的商品目錄記錄。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H170仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H170 apply、member-year coverage（840已核人年／分母unknown）、research validator ${validationText}、sync-r15-h170-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：追查Team A/K/B', '- 下一步：沿2018年各團隊初日之後追成員公開工作／媒體及地方活動；只補有來源且實際在籍的記錄，不把新Team首演名單當整年履歷。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H170新增A/K/B實際初日及延期／DVD回看題材；14筆成員公開出演切片，新增14個人年。research-only，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H170新增5來源／5主張／4團體事件／14筆成員題材，新增14個已核人年至${coverage.counts.known_verified_member_year_records}，完整分母unknown。${matrixText}詳見[H170研究稿](docs/research/akb-2018-new-team-theater-rollout-h170.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H170涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, '356/826個已核人年', `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018年新Team A/K/B劇場初日、延期與年末DVD目錄（H170；S914–S918／C912–C916）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [ORICON 2018-04-01](https://www.oricon.co.jp/news/2108644/full/)記錄四隊當時的預定初日順序；三篇[Team A](https://www.akb48team8.jp/report/kanto/20180613-625151886104164.php)、[Team K](https://www.akb48team8.jp/report/kanto/20180709-320466675080825.php)、[Team B](https://www.akb48team8.jp/report/kanto/20180911-567525378143255.php)官方演後回顧確認三場實際日期與14位Team 8出演者。Team B回顧明言延期兩個半月，但原因unknown。',
  '- [AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/media_id-389/)列12月24日、未稅18,000円及四隊初日／紀錄片收錄；不推定玩家取得或觀看。新增5來源／5主張／4團體事件／14筆具名出演題材及14個人年（826→840），全部research-only。詳見[H170研究稿](docs/research/akb-2018-new-team-theater-rollout-h170.md)。');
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
  latest_batch: 'H170: the April 2018 planned first-day schedule, official Team A/K/B actual opening performances, Team B’s attributed two-and-a-half-month postponement, and the December DVD catalog; player access remains unknown',
  latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 4,
  latest_batch_member_event_rows_added: 14, latest_batch_member_event_rows_counted: 14, latest_batch_member_years_added: 14,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H170', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 5, claims_added: 5, group_events_added: 4, member_event_rows_added: 14,
  counted_activity_topics: 14, member_years_added: 14, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-new-team-theater-rollout-h170.md',
};
summary.latest_research_batch_note = 'The April 1 ORICON report states planned first-day dates for Team 4/A/K/B. Official post-event reports verify Team A on June 12, Team K on July 6, and Team B on September 8, with 14 named Team 8 concurrent performers across the latter three reports. Team B’s official recap calls its opening a two-and-a-half-month postponement; the cause remains unknown. The official DVD catalog lists all four stages and documentary/backstage content for a December 24 release at 18,000 yen before tax; no individual access is inferred.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h170-sync-summary.json', {
  batch: 'H170', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 14,
    member_year_denominator: null, matrix: matrix.counts, validation: validationText },
  attribution: 'ORICON planned schedule; official Team 8 post-event reports verify actual Team A/K/B dates and named performers; Team B report attributes two-and-a-half-month postponement; official DVD catalog does not establish individual access',
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H170', validation: validationText, sources: sources.length, claims: claims.length,
  group_events: events.length, member_event_candidates: memberEvents.length,
  verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 14,
  matrix: matrix.counts, meeting_target: coverage.counts.member_years_meeting_assigned_topic_target,
  below_target: coverage.counts.member_years_below_assigned_topic_target }));
