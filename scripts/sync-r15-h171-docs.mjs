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
if (validation.failed !== 0 || validation.passed !== 171) throw new Error(`Expected 171/171 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 842 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H171 coverage count or unknown denominator mismatch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H171（2026-10-28）：重用ORICON 2018-04-01同期演出報導，記錄「AKB48単独コンサート」以五位仍兼任姊妹團的成員演唱「炎上路線」開場，以及報導所稱「部分粉絲」反應；同文亦記下高橋朱里與柏木由紀的愚人節逸事。新增0來源／2主張／2團體事件／2筆成員題材；兩位成員各添一個日期限定2018人年（840→842），五位跨團表演者只列共享團體事件，不從演出推定AKB cohort。觀眾意見不泛化，逸事不推作私人關係。驗收171/171 PASS；全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H171研究稿](docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix: ${prefix}`); }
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
upsertLatest(progress, '- H171（2026-10-28）：', '- H170（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H171重用1個既有同期來源，新增2主張／2團體事件／2筆成員題材及2個已核日期限定人年（840→842）；完整分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H171仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-april-concert-media-memory-h171.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h171-docs.mjs；H171 research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H171（2026-10-28）：', '- [x] H170（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H171新增0來源／2主張／2團體事件／2筆具名題材及2個已核人年；完整分母unknown。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：沿2018新Team首演後', '- [ ] 下一步：沿2018轉型期再追具來源的團體與成員公開工作、演出及媒體回看；接受共享團體題材，不硬湊個人名場面，並保留玩家沒接觸／晚些才認識的可能。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H171（2026-10-28）：', '- H170（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H171重用S918，新增兩位AKB成員的日期限定逸事題材，跨團五人只列同場團體事件。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H171為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H171 apply（重用來源、2主張／2團體事件／2筆成員題材）、member-year coverage（842已核人年／分母unknown）、research validator ${validationText}及sync-r15-h171-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H170', '2. H69–H171已研究至2018年新Team A/K/B公演初日及同期單獨演唱會報導；粉絲意見分布、實際玩家收看、售票入場與個人記憶仍未知。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H171（2026-10-28）：', '- H170（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H171重用ORICON S918，將媒體所述「部分粉絲」限定為報導歸因；五位跨團表演者不建立AKB cohort人年。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H171仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H171 apply、member-year coverage（842已核人年／分母unknown）、research validator ${validationText}、sync-r15-h171-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿2018年各團隊初日', '- 下一步：沿2018年新舊Team交接與媒體曝光繼續找可分辨的公開題材；來源不足時可共享團體事件或明示缺口，不強求每位成員都有獨立名場面。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H171重用一項同期報導，補上轉型期同場兼任成員開場與兩位成員愚人節逸事。新增2個已核日期限定人年。research-only，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H171重用S918，新增2主張／2團體事件／2筆成員題材及2個已核日期限定人年至${coverage.counts.known_verified_member_year_records}，完整分母unknown。${matrixText}詳見[H171研究稿](docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H171涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, '356/840個已核人年', `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018年4月單獨演唱會的兼任開場與愚人節逸事（H171；重用S918／C917–C918）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [ORICON同期報道，2018-04-01](https://www.oricon.co.jp/news/2108644/full/)記錄宮脇咲良、矢吹奈子、白間美瑠、渋谷凪咲、北川綾巴演唱「炎上路線」開場；「部分粉絲」反應只按該記者描述保留，不當成全場共識。',
  '- 同文另記高橋朱里與柏木由紀的愚人節逸事，採轉述、不補對白或私人關係。H171重用既有S918，新增2主張／2團體事件／2筆成員題材及2個人年（840→842），全部research-only。詳見[H171研究稿](docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md)。');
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
  latest_batch: 'H171: reuses the contemporaneous 2018-04-01 ORICON concert report for a five-person sister-group concurrent opening, bounded report of some fan objections, and a paraphrased April Fool anecdote about 柏木由紀 and 高橋朱里; no player exposure or universal audience response is inferred',
  latest_batch_sources_added: 0, latest_batch_claims_added: 2, latest_batch_group_events_added: 2,
  latest_batch_member_event_rows_added: 2, latest_batch_member_event_rows_counted: 2, latest_batch_member_years_added: 2,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H171', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 0, claims_added: 2, group_events_added: 2, member_event_rows_added: 2,
  counted_activity_topics: 2, member_years_added: 2, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-april-solo-concert-and-april-fools-h171.md',
};
summary.latest_research_batch_note = 'H171 reuses the April 1 ORICON report, not a duplicate source. It describes five concurrent HKT48/NMB48/SKE48 members opening with “炎上路線” and attributes objections to some fans; the wording is not treated as universal audience opinion. The same article recounts an April Fool anecdote involving 柏木由紀 and 高橋朱里. Only the latter pair receive date-specific AKB member-year slices; no player attendance, media exposure, or private relationship is inferred.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h171-sync-summary.json', {
  batch: 'H171', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H171', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
