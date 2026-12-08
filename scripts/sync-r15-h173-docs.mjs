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
if (validation.failed !== 0 || validation.passed !== 173) throw new Error(`Expected 173/173 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 842 || coverage.counts.verified_member_year_denominator !== null) throw new Error('H173 must preserve the current member-year count and unknown denominator');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H173（2026-10-28）：補入AKB48官方2018-03-27公告：JKT48原獲本屆成員立候補資格，但因6月16日開票與公告所列預期Lebaran假期重疊、管理方認為難以讓全體成員公平決定是否立候補，故團體決定今屆不參加。新增1來源／1主張／1團體事件／0成員事件列／0人年。以此寫出2018世界總選的地域、假期、投票資格、交通、工時和媒體路徑設計草稿；當前規則頁有404／503，可讀性及海外投票／收視權益不作推定。驗收173/173 PASS；全文仍research-only，未改runtime／存檔／replay或0.11凍結。詳見[H173研究稿](docs/research/akb-2018-world-election-regional-life-paths-h173.md)。';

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
upsertLatest(progress, '- H173（2026-10-28）：', '- H172（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H173新增JKT48與印尼Lebaran行事曆之間的已核團體決策；未新增成員人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2018-jkt-lebaran-election-h173.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h173-docs.mjs；H173未增加成員人年，design draft仍research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H173（2026-10-28）：', '- [x] H172（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H173新增1官方來源／主張／團體事件，不新增成員事件列或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：繼續沿2018年多條', '- [ ] 下一步：繼續沿2018總選、Team 8地域活動與同期媒體工作各自找可靠新增來源，避免把相鄰題材塞成同一固定人生線。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H173（2026-10-28）：', '- H172（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H173只增加JKT48團體決策與regional-calendar敘事草稿，無成員履歷／人年變更。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H173 apply（1官方來源／1主張／1團體事件）、research validator ${validationText}及sync-r15-h173-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H172', '2. H69–H173已新增2018世界總選的JKT48/Lebaran區域日曆決策與玩家生活設計草稿；全球投票權、海外收看及個人反應仍未知。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H173（2026-10-28）：', '- H172（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H173新增官方JKT48不參加公告與地域日曆因果；不擴大成個人動機或印尼粉絲普遍行為。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H173仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H173 apply、research validator ${validationText}、sync-r15-h173-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿2018年其他同期媒體', '- 下一步：繼續2018新Team／Team 8 regional活動與總選周邊的獨立來源研究；先核原公告可讀性，保留全球資格與分地接觸缺口。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H173新增JKT48因Lebaran日期而決定不參加第10回世界選拔總選舉的官方團體公告；配套人生路徑仍research-only。未新增成員人年，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H173新增1來源／1主張／1團體事件，0成員事件列／0人年；完整分母unknown。${matrixText}詳見[H173研究稿](docs/research/akb-2018-world-election-regional-life-paths-h173.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H173涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setStart(inventory, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年`, `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`);
const heading = '### 第10回世界選拔總選舉與JKT48的Lebaran日曆決定（H173；S919／C920）';
if (!inventory.includes(heading)) inventory.push('', heading,
  '- [AKB48官方公告，2018-03-27](https://www.akb48.co.jp/news/detailpage/19702280)：JKT48原獲立候補資格，後決定今屆不參加；公告將理由歸於開票日與預期Lebaran假期重疊，以及管理方對成員公平決策的考量。',
  '- 與已存的投票規則、Nagoya ticket／小中學生席、直播排程與結果資料相連時，成員參選資格、粉絲投票資格、入場及媒體可及必須分開檢查。新增1來源／1主張／1團體事件；沒有成員人年變化。詳見[H173研究稿](docs/research/akb-2018-world-election-regional-life-paths-h173.md)。');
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
  latest_batch: 'H173: official JKT48 2018 decision not to participate in the 53rd Single World Senbatsu Election because the June 16 count date overlapped with the expected Lebaran holiday period; connected to a research-only regional player-life path',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 0, latest_batch_member_event_rows_counted: 0, latest_batch_member_years_added: 0,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H173', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 1, claims_added: 1, group_events_added: 1, member_event_rows_added: 0,
  counted_activity_topics: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2018-world-election-regional-life-paths-h173.md',
};
summary.latest_research_batch_note = 'The official JKT48 notice says the group had initially received candidacy eligibility but would not participate this year because the June 16 count date overlapped with Lebaran, then expected June 13–19; management said this made a fair decision process for all members difficult. This is a group-management reason, not a view shared by every member or fan. Candidacy rights, fan voting, tickets, travel and broadcast access remain separate player checks; no global voting or viewing access is inferred.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h173-sync-summary.json', {
  batch: 'H173', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  history_matrix: matrix.counts, research_validation: { passed: validation.passed, failed: validation.failed },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H173', validation: validationText, sources: sources.length, claims: claims.length,
  groupEvents: events.length, memberEventCandidates: memberEvents.length,
  knownVerifiedMemberYears: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator,
  matrix: matrix.counts, filesUpdated: 7 }));
