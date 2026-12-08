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
if (validation.failed !== 0 || validation.passed !== 169) throw new Error(`Expected 169/169 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 826 || coverage.counts.verified_member_year_denominator !== null) throw new Error('Coverage count or unknown denominator mismatch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、` +
  `${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const currentEntry = '- H169（2026-10-28）：研究Team 8四隊兼任名單公告及2018 Team 4新公演初日。新增3來源／4主張／3團體事件／54筆成員題材：45筆是12月8日官方兼任名冊（不等同45人到場）、7筆是6月6日「手をつなぎながら」初日出演、另2筆為官方回顧提到的大西桃香／濵咲友菜MC片段。同期「春季開始」只保留為預期，不寫成確切生效日。年度表新增10個有來源支持人年（816→826），完整分母unknown。研究驗收169/169 PASS；全部research-only，未改runtime／存檔／replay或凍結0.11。詳見[H169研究稿](docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md)。';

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
    const old = rows.findIndex((line) => line.startsWith('- H168（2026-10-28）：') || line.startsWith('- [x] H168（2026-10-28）：'));
    if (old < 0) throw new Error(`Missing previous H168 handoff entry in ${prefix}`);
    rows.splice(old, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H169（2026-10-28）：', currentEntry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H169新增3來源／4主張／3團體事件／54筆成員題材，新增10個有來源支持人年（816→826）；完整分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H169仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-team8-shuffle-team4-debut-h169.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h169-docs.mjs；H169 research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H169（2026-10-28）：', `- [x] ${currentEntry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H169新增3來源／4主張／3團體事件／54筆共享及特定成員題材，新增10個已核人年；完整分母unknown。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：沿Team 8的2017–2018年表', '- [ ] 下一步：沿Team 8新制兼任脈絡核對Team A/K/B的實際新公演初日與排期差異，逐隊查完場報導；分清正式生效、初日出演及個人首次出演，保留未證實日期。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H169（2026-10-28）：', currentEntry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H169新增45名Team 8兼任公告身份與7名Team 4初日演出者的共享日期／人年題材，公告名單不代表到場。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H169為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H169 apply（3來源／4主張／3團體事件／54筆成員題材）、member-year coverage（826已核人年／分母unknown）、research validator ${validationText}及sync-r15-h169-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H168', '2. H69–H169已研究至2017–2018年Team 8四隊兼任公告與Team 4初日；A/K/B其他隊伍的實際初日及逐人成員首次出演仍待查。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H169（2026-10-28）：', currentEntry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H169保留兼任公告名冊、預期時序與Team 4實際初日三層；公告不等同到場，完整Team A/K/B新制初日未覆蓋。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H169仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H169 apply、member-year coverage（826已核人年／分母unknown）、research validator ${validationText}、sync-r15-h169-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿Team 8的2017–2018年表', '- 下一步：追查Team A/K/B兼任首演的官方排期與演後報導；如只找到排期則保持scheduled-only，不猜實際出演。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H169新增Team 8兼任公告、Team 4新公演初日與一段公開MC題材；54筆成員題材，新增10個人年。research-only，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H169新增3來源／4主張／3團體事件／54筆成員題材，新增10個已核人年至${coverage.counts.known_verified_member_year_records}，完整分母unknown。${matrixText}詳見[H169研究稿](docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H169涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, '340/816個已核人年', `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### Team 8四隊兼任公告與Team 4「手をつなぎながら」新公演初日（H169；S911–S913／C908–C911）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [Team 8官方組閣回顧](https://www.akb48team8.jp/news/list/20171211-934476200679161.php)列45名兼任成員分布於Team A/K/B/4，兩位已宣布畢業成員除外，並表示Team 8活動持續；不證明所有名列成員出席公告公演。 [ORICON同期報導](https://www.oricon.co.jp/news/2101966/)所寫新制預計春季開始只作當時預期。',
  '- [Team 8官方初日回顧](https://www.akb48team8.jp/report/kanto/20180607-501754740491190.php)確認2018-06-06 Team 4初日及七名Team 8出演者，另有一段大西桃香／濵咲友菜公開MC題材。新增3來源／4主張／3團體事件／54筆成員題材、10個已核人年（816→826）；所有分支research-only。詳見[H169研究稿](docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md)。');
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
  latest_batch: 'H169: Team 8’s 45 announced concurrent assignments, expected spring implementation timing, and the seven named members on Team 4’s June 2018 opening day; the assignment roster does not prove attendance or exact effective dates',
  latest_batch_sources_added: 3, latest_batch_claims_added: 4, latest_batch_group_events_added: 3,
  latest_batch_member_event_rows_added: 54, latest_batch_member_event_rows_counted: 54, latest_batch_member_years_added: 10,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H169', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 3, claims_added: 4, group_events_added: 3, member_event_rows_added: 54,
  counted_activity_topics: 54, member_years_added: 10, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-team8-shuffle-and-2018-team4-debut-h169.md',
};
summary.latest_research_batch_note = 'The official 2017 Team 8 roster lists 45 concurrent assignments across Teams A/K/B/4, except the two who had announced graduation; roster inclusion is not physical attendance and the exact effective date is not established. ORICON reported spring 2018 as the expected new-system start. A separate official recap confirms seven Team 8 members performed on Team 4 opening day on 2018-06-06 and reports one MC/photo-book segment. All player paths are research-only.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h169-sync-summary.json', {
  batch: 'H169', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 10,
    member_year_denominator: null, matrix: matrix.counts, validation: validationText },
  attribution: '45 announced assignments, not attendance; spring start is contemporaneous expectation; seven named Team 4 opening-day performers; MC moment attributed to official recap',
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H169', validation: validationText, sources: sources.length, claims: claims.length,
  group_events: events.length, member_event_candidates: memberEvents.length,
  verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 10,
  matrix: matrix.counts, meeting_target: coverage.counts.member_years_meeting_assigned_topic_target,
  below_target: coverage.counts.member_years_below_assigned_topic_target }));
