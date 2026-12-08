import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(`${pack}/sources.json`);
const claims = readJson(`${pack}/claims.json`);
const events = readJson(`${pack}/events.json`);
const memberEvents = readJson(`${pack}/member-events.json`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const report = readJson('output/r15-summary.json');
if (validation.failed !== 0 || validation.passed !== 186) throw new Error(`Expected 186/186 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 963 || claims.length !== 959 || events.length !== 775 || memberEvents.length !== 2939 || matrix.counts.rows !== 186 || matrix.counts.checks !== 185) throw new Error('H186 validated data counts do not match');
if (coverage.counts.verified_member_year_denominator !== null || coverage.counts.known_verified_member_year_records < 864) throw new Error('H186 coverage count or unknown denominator changed unexpectedly');
const finalEvent = events.find((row) => row.id === 'akb-3rd-senbatsu-election-result-2011-06-09');
const preliminaryEvent = events.find((row) => row.id === 'akb-2011-senbatsu-election-preliminary-results-2011-05-25');
if (!finalEvent?.claim_ids.includes('AKB15-C957') || !preliminaryEvent?.claim_ids.includes('AKB15-C956')) throw new Error('H186 election result records are not attached to their dated events');
const rowFor = (name, topic) => memberEvents.find((row) => row.member_name_ja === name && row.topic_group === topic);
if (rowFor('大島優子','2011_22nd_single_senbatsu_preliminary_result_snapshot')?.participation_role.includes('17,156') !== true) throw new Error('H186 preliminary result sample missing');
if (rowFor('前田敦子','2011_22nd_single_senbatsu_election_results')?.participation_role.includes('139,892') !== true) throw new Error('H186 final result sample missing');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const newYears = coverage.counts.known_verified_member_year_records - 864;
const finalRows = memberEvents.filter((row) => row.topic_group === '2011_22nd_single_senbatsu_election_results');
const timestampRows = finalRows.filter((row) => row.known_since === '2011-06-09T20:25:00+09:00').length;
const nextDayRows = finalRows.filter((row) => row.known_since === '2011-06-10').length;
if (timestampRows !== 20 || nextDayRows !== 15) throw new Error(`Unexpected H186 final-result known_since split: ${timestampRows}/${nextDayRows}`);
const resultTimingText = `${timestampRows}個已連結前21名以ORICON 6月9日20:25為可知時間，${nextDayRows}個22–40位票數以官方6月10日頁為可知時間`;
const entry = `- H186（2026-10-29）：補完2011年第3回選抜総選挙速報與最終前40名。新增4來源／4主張／1個速報群體事件；擴充既有6月9日最終事件，沿用H102發言和H103香港本地投票紀錄。為每個有既存身份的成員分開記速報與最終排名，共新增64筆成員topic、更新6筆既有最終列；兩個快照各有35人可連結，松井玲奈、高柳明音、須田亜香里、秦佐和子、大矢真那仍是identity mapping缺口，未造身份。最後結果時間分源處理：${resultTimingText}。新增${newYears}個已核人年（由864到${coverage.counts.known_verified_member_year_records}；完整分母unknown）。官方4月公告152人與ORICON開票日報道150人差異未解；日刊スポーツ的「新たな神7」保留為後年媒體用語。研究驗收${validationText}；research-only，runtime／存檔／replay及0.11凍結不變。詳見[H186研究稿](docs/research/akb-2011-third-election-preliminary-final-and-kami7-h186.md)。`;
function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing sync prefix: ${prefix}`); }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else { const previous = rows.findIndex((line) => line.startsWith(previousPrefix)); if (previous < 0) throw new Error(`Missing previous entry: ${previousPrefix}`); rows.splice(previous, 0, replacement); }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H186（2026-10-29）：', '- H185（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H186新增速報事件1個；成員topic新增64筆、更新6筆，包含兩個分開的日期快照；${newYears}個已核人年增量，完整人年分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H186均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2011-third-election-arc-h186.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h186-docs.mjs；只改研究資料，沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H186（2026-10-29）：', '- [x] H185（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H186新增4來源／4主張／1速報事件，並擴充既有最終開票事件；新增64、更新6成員topic，已核人年增量${newYears}。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} H186以已有身份連結35人速報與最終結果；五個SKE48名字保留identity gap，沒有推定世代或完整在籍。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：沿2011年6月9日選舉結果追查22nd單曲「フライングゲット」後續：官方公布選拔名單、作品發售／宣傳／電視媒體路徑及可核成員題材；先檢查舊來源和既有事件，避免重複，將速報、最終結果與單曲正式發佈分開。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H186（2026-10-29）：', '- H185（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H186補2011第三屆總選速報與完整前40結果，沿用H102發言、H103香港路徑，未新增投票／轉播玩法。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H186為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H186 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h186-docs；未跑build、遊戲或browser測試。`);
const arc = handoff.findIndex((line) => line.startsWith('2. H69–H185'));
if (arc >= 0) handoff[arc] = '2. H69–H186累積總選、劇場、媒體、歌曲、紅白、握手與Request Hour路徑；H186保留2011年5月25速報及6月9最終前40兩個快照，補官方香港影院預告和新飯首次參與脈絡，沒有重複H102發言或H103香港本地投票。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H186（2026-10-29）：', '- H185（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H186新增一個速報群體事件並擴充一個最終事件；35人各有兩個日期topic，五個結果姓名未對應identity；不推算完整分母。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H186為research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H186 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h186-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：先查現有2011「フライングゲット」來源、事件與成員題材，再補總選後的選拔名單／發售／宣傳和媒體路徑；已存在部分只更新來源和缺口，不建重複題材。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H186新增速報事件1個、擴充最終結果；成員topic新增64、更新6，已核人年增量${newYears}。研究驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-29，歷史事件資料截止2026-10-23；H186補2011選抜総選挙速報與最終前40榜單，分開媒體用語、首投新飯和香港中繼路徑。${matrixText}詳見[H186研究稿](docs/research/akb-2011-third-election-preliminary-final-and-kami7-h186.md)、[H185研究稿](docs/research/akb-2010-request-hour-2011-voting-countdown-and-catch-up-h185.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-29）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H186涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、握手地域路徑、Request Hour歌曲投票與回看、總選速報／最終／海外中繼、PV版本與媒體報道、地方活動、Team 8、新stage、直播回看、紅白、週刊AKB及銷量口徑。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const section = [
  '### 2011年第3回選抜総選挙速報、最終40位與後年「神7」回顧（H186；S960–S963／C956–C959）',
  `- 官方5月25日速報和6月10日最終頁都列第1–40位與票數；ORICON於6月9日20:25先報第1–40名次與前21位票數。${resultTimingText}。官方4月公告列152名，ORICON開票日報道150名，原因unknown。官方同期公告確認日本83銀幕加香港中繼；H103已保存三間MCL預告及本地投票差異。日刊スポーツ後年以「新たな神7」描述2011，保留作媒體回顧而非官方／普遍用語。`,
  '- 35個已有身份連結速報與最終結果，另五名SKE48結果姓名仍待identity mapping；新增64筆成員topic、更新6筆既有列。詳見[H186研究稿](docs/research/akb-2011-third-election-preliminary-final-and-kami7-h186.md)。',
].join('\n');
const h185Index = inventory.findIndex((line) => line.startsWith('### 2010–2011年Request Hour投票、SHIBUYA-AX倒數與香港放映報道'));
const h186Index = inventory.findIndex((line) => line.startsWith('### 2011年第3回選抜総選挙速報、最終40位與後年「神7」回顧'));
if (h186Index >= 0) inventory.splice(h186Index, 3, ...section.split('\n'));
else if (h185Index >= 0) inventory.splice(h185Index, 0, ...section.split('\n'), '');
else throw new Error('Missing H185 inventory anchor');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length; report.claims = claims.length; report.group_event_research_rows = events.length; report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 64; report.latest_batch_new_member_years = newYears;
report.latest_batch_sources_added = 4; report.latest_batch_claims_added = 4; report.latest_batch_group_events_added = 1; report.latest_batch_group_events_updated = 1;
report.latest_batch_existing_member_rows_enriched = 6; report.latest_batch_duplicate_member_rows_removed = 0;
report.history_matrix_gaps = matrix.counts.gap; report.history_matrix_rows = matrix.counts.rows; report.history_matrix_checks = matrix.counts.checks;
report.research_validation_passed = validation.passed; report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
Object.assign(report.implementation, {
  early_group_event_research_rows: events.length, source_count: sources.length, claim_count: claims.length,
  early_member_event_candidates: memberEvents.length, member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  latest_batch: 'H186 adds the official May 25 preliminary top-40 snapshot as a separate event; extends the existing June 9 final-results event with the full official top-40 table, 35 mapped identities, official cinema schedule, the dated 152-versus-150 candidate-count discrepancy, an attributed retrospective Kami7 label, and the official note addressing newer fans. Source-aware known_since uses ORICON 2011-06-09 20:25 for mapped ranks 1-21 and the official 2011-06-10 page for mapped ranks 22-40 ballot totals. It reuses H102/H103 evidence and leaves five names unlinked.',
  research_batch_2011_third_election_sources_added: 4, research_batch_2011_third_election_claims_added: 4,
  research_batch_2011_third_election_preliminary_group_events_added: 1, research_batch_2011_third_election_final_group_events_updated: 1,
  research_batch_2011_third_election_member_rows_added: 64, research_batch_2011_third_election_member_rows_enriched: 6,
  research_batch_2011_third_election_unmapped_ranked_names_per_snapshot: 5,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H186', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 1, group_events_updated: 1,
  member_event_rows_added: 64, existing_member_rows_updated: 6, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 64, member_years_added: newYears, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2011-third-election-preliminary-final-and-kami7-h186.md',
};
report.latest_research_batch_note = 'H186 keeps the official May 25 preliminary table separate from the June 9 final table; reuses the existing final group event and H102/H103 context, links 35 existing identities per table, leaves five names unlinked, dates mapped final-result rows by source (20 ORICON timestamps and 15 official next-day pages), records the unexplained 152-versus-150 count difference, and attributes the later 神7 terminology to Nikkansports.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const summary = {
  batch: 'H186', date: '2026-10-29', status: 'research-only', runtime_changed: false,
  added: { sources: 4, claims: 4, preliminary_group_events: 1, member_event_rows: 64, matrix_rows: 1, unique_member_years: newYears },
  updated: { final_group_events: 1, existing_final_member_rows: 6, h103_relay_claims: 1, full_final_claims: 1 },
  identity_mapping: { mapped_per_snapshot: 35, unmapped_preliminary: ['松井玲奈','高柳明音','須田亜香里','秦佐和子','大矢真那'], unmapped_final: ['松井玲奈','高柳明音','大矢真那','秦佐和子','須田亜香里'] },
  distinctions: ['2011-05-25 preliminary vs 2011-06-09 final', 'ORICON 2011-06-09 20:25 results-known time for ranks/ballots through 21 vs official 2011-06-10 page for ranks 22-40 ballot totals', '152 candidates in April official notice vs 150 in June ORICON report; reason unknown', 'ballots vs unique voters', 'retroactive media term 神7 vs official structure', 'Japanese count vs Hong Kong local ballot and cinema relay'],
  cumulative: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, history_matrix: matrix.counts },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  playability: 'No runtime, save/replay or player eligibility, vote, venue or memory branch implemented or played.',
};
writeJson('output/r15-h186-sync-summary.json', summary);
console.log(JSON.stringify(summary, null, 2));
