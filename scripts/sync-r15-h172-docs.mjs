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
if (validation.failed !== 0 || validation.passed !== 172) throw new Error(`Expected 172/172 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 842 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H172 coverage count or unknown denominator mismatch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H172（2026-10-28）：重用ORICON同場setlist，記錄16期生「家出の夜」、Team 8選拔16人「夢へのルート」、Team 8「47の素敵な街へ」及安可「10年桜」的團體／編制層並置。新增0來源／1主張／1團體事件／0成員事件列／0人年；報導沒有列出選拔16人的完整姓名，未以其他場次名單補造本場cast。驗收172/172 PASS；research-only，未改runtime／存檔／replay或0.11凍結。詳見[H172研究稿](docs/research/akb-2018-solo-concert-generation-bridges-h172.md)。';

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
upsertLatest(progress, '- H172（2026-10-28）：', '- H171（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H172重用既有同期來源，新增1主張／1團體事件，不補個人名單或人年；完整分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H172仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-solo-concert-generation-bridges-h172.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h172-docs.mjs；H172無新成員人年，research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H172（2026-10-28）：', '- [x] H171（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H172新增0來源／1主張／1團體事件，不新增成員事件列或人年；完整分母unknown。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：沿2018轉型期', '- [ ] 下一步：繼續沿2018年多條媒體、劇場與成員公開工作線搜尋，不重複以單一setlist湊題；有來源的團體題材可共享，沒有獨立名場面的成員不強行補寫。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H172（2026-10-28）：', '- H171（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H172僅增加一項group-level setlist event，未建立個人cast或成員人年。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H172為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H172 apply（重用來源、1主張／1團體事件、0個人事件列）、research validator ${validationText}及sync-r15-h172-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H171', '2. H69–H172已研究至2018年新Team劇場初日、單獨演唱會轉型報導與曲目表；選拔16人完整名單及個人接觸途徑仍未知。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H172（2026-10-28）：', '- H171（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H172新增同期setlist的團體層資料；沒有16人個人cast或新增人年。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H172仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H172 apply、research validator ${validationText}、sync-r15-h172-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿2018年新舊Team', '- 下一步：沿2018年其他同期媒體、劇場與成員公開活動找獨立題材；若來源只支持團體層面便共享保存，未具姓名的cast不推定。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H172重用同期setlist，補上16期生、Team 8及「10年桜」並置的團體題材；未增加成員人年。research-only，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H172重用S918，新增1主張／1團體事件，不新增成員事件列或已核人年；完整分母unknown。${matrixText}詳見[H172研究稿](docs/research/akb-2018-solo-concert-generation-bridges-h172.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H172涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年`, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 2018年4月單獨演唱會setlist的世代與Team 8並置（H172；重用S918／C919）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [ORICON同期報道，2018-04-01](https://www.oricon.co.jp/news/2108644/full/)列16期生「家出の夜」、Team 8選拔16人「夢へのルート」、Team 8「47の素敵な街へ」及安可「10年桜」。原文未列選拔16人完整姓名，不用其他場次補名。',
  '- H172重用S918，新增1主張／1團體事件；0成員事件列／0人年。團體曲目只是潛在玩家故事材料，玩家是否看過仍unknown。詳見[H172研究稿](docs/research/akb-2018-solo-concert-generation-bridges-h172.md)。');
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
  latest_batch: 'H172: reuses the April 1, 2018 ORICON setlist for a group-level sequence featuring 16期生, two Team 8 units, and “10年桜”; no unnamed individual cast or player exposure is inferred',
  latest_batch_sources_added: 0, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_counted: 0, latest_batch_member_years_added: 0,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H172', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 0, claims_added: 1, group_events_added: 1, member_event_rows_added: 0,
  counted_activity_topics: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-solo-concert-generation-bridges-h172.md',
};
summary.latest_research_batch_note = 'H172 reuses the contemporary S918 setlist. ORICON lists “家出の夜” by 16期生, “夢へのルート” by Team 8選抜16人, “47の素敵な街へ” by Team 8, and “10年桜” in the encore. No individual names are supplied for the sixteen-person selection; no member rows, member-years, or player exposure are inferred.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h172-sync-summary.json', {
  batch: 'H172', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H172', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
