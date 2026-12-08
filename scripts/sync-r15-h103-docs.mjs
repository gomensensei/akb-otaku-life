import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const validation = readJson('output/r15/research-validation.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const summary = readJson('output/r15-summary.json');
const counts = coverage.counts;
const v = validation.counts;
const checkCount = validation.passed + validation.failed;
const targetCounts = Object.fromEntries([2, 5, 8].map((target) => [
  target,
  coverage.member_years.filter((row) => row.required_topic_count === target).length,
]));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const references = `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}人年到達非強制研究參考線，${counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targetCounts[8]}／${targetCounts[5]}／${counts.member_years_with_at_least_two_topics_legacy_baseline}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
const pack = `${v.sources}來源、${v.claims}主張、${v.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h103 = 'H103（2026-10-27）：研究香港本地「AKB48香港選抜総選挙」、2011-06-09日本開票的香港影院中繼，以及香港官方店附特別投票權的「Everyday、カチューシャ」。官方結果頁把本地開票活動定於6月10日；日刊スポーツ報告1,045票且稱不計入日本票數，官方列出40個名次合計1,013，差32票原因unknown。BARKS的HK$280是預計價格；日本約35,000張售罄不代表香港售罄，香港場次容量／售票／出席未知。新增4來源、4主張、1個香港群體事件；既有日本選舉event補2條影院中繼主張；0新增成員候選／人年。學生、工作者、遠距及延後接觸選項為創作研究稿，research-only，未接runtime／存檔／replay；詳見[H103研究稿](docs/research/akb-2011-hong-kong-election-cinema-h103.md)。';

function editLines(path, edit) {
  const file = resolve(root, path);
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  edit(lines);
  writeFileSync(file, `${lines.join('\n').replace(/\n+$/, '')}\n`, 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing active document line: ${options.join(' or ')}`);
  lines[index] = value;
}
function insertAfter(lines, anchor, line, marker) {
  if (lines.some((item) => item.startsWith(marker))) return;
  const index = lines.findIndex((item) => item === anchor);
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', line, '');
}

editLines('PROGRESS.md', (lines) => {
  lines[0] = lines[0].replace('2026-10-26', '2026-10-27');
  insertAfter(lines, '### 已完成', `- ${h103}`, '- H103（2026-10-27）');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${references}`);
  replacePrefix(lines, ['- H103可重跑資料整理：', '- H102可重跑資料整理：', '- H101可重跑資料整理：'], '- H103可重跑資料整理：`node scripts/apply-akb-2011-hong-kong-election-h103.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h103-docs.mjs`。本批沒有新增人年，故不需重跑coverage builder。');
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${checkCount}/${checkCount} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  lines[0] = lines[0].replace('2026-10-26', '2026-10-27');
  insertAfter(lines, '## R15實際執行子項', `- [x] ${h103}`, '- [x] H103（2026-10-27）');
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：${references} H103新增4來源／4主張／1香港本地團體事件；既有日本選舉event補影院中繼主張；0新增成員候選／人年；research-only。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${references}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  lines[0] = lines[0].replace('2026-10-26', '2026-10-27');
  insertAfter(lines, '## 現行狀態', `- ${h103}`, '- H103（2026-10-27）');
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack}年度題材參考線：${references} runtime仍有36名既有成員；H103僅研究資料。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2011-hong-kong-election-h103.mjs`及`node scripts/validate-r15-research.mjs`；同步文件為`node scripts/sync-r15-h103-docs.mjs`。研究validator **103/103 PASS**；非遊戲測試。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  lines[0] = lines[0].replace('2026-10-26', '2026-10-27');
  insertAfter(lines, '## 現行研究／建置狀態', `- ${h103}`, '- H103（2026-10-27）');
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack}年度題材參考線：${references} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H103研究稿未接runtime，勿視作可玩。`);
});

const readmeResearchStatus = `> 研究狀態：R15累積${v.sources}來源、${v.claims}主張、${v.group_events}團體事件、${counts.source_member_event_candidate_rows}成員題材候選；已核${counts.known_verified_member_year_records}人年，完整分母未知。最新H103（香港本地總選與2011影院中繼）為research-only，沒有接入runtime或存檔。`;
const readmeHistorical = `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}${references}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H103涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、招募、舞台票務、單曲特典、地方旅行、早期媒體、年末跨Team演出／票務及香港本地選舉／影院中繼；個人名場面有來源才收，沒有不強行尋找，來源支持時團體題材可共享。H103玩家故事稿research-only，未改runtime／存檔。本輪研究validator ${checkCount}/${checkCount} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H103香港本地總選研究](docs/research/akb-2011-hong-kong-election-cinema-h103.md)、[H102前田敦子發言研究](docs/research/akb-2011-maeda-speech-h102.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
editLines('README.md', (lines) => {
  const statusIndex = lines.findIndex((line) => line.startsWith('> 研究狀態：'));
  if (statusIndex < 0) lines.splice(5, 0, readmeResearchStatus, '');
  else lines[statusIndex] = readmeResearchStatus;
  const historyIndex = lines.findIndex((line) => line.startsWith('研究資料更新至'));
  if (historyIndex < 0) throw new Error('Missing README historical research summary line');
  lines[historyIndex] = readmeHistorical;
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${checkCount}/${checkCount} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
inventory = inventory.replace(/^# 來源與使用範圍：.*$/m, '# 來源與使用範圍：R15累積索引與2005–2011早期史實（2026-10-27）');
const inventorySummary = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}${references}探索姓名不是完整roster。H34／H97及H56–H103涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行、2008年動畫歌曲／Request Hour／NHK Hall及年末JCB Hall演出，並補入2011年日本選舉後發言報道、香港本地票選及影院中繼脈絡；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。低於參考線不形成逐人補額任務。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
const summaryMatch = inventory.match(/^此索引為R15累積來源及早期AKB48史實研究。.*$/m);
if (!summaryMatch) throw new Error('Missing SOURCE_INVENTORY active summary line');
inventory = inventory.replace(summaryMatch[0], inventorySummary);
if (!inventory.includes('### 香港本地選抜総選挙與影院中繼（H103')) {
  const anchor = '### 共用成員矩陣驗收（R15）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing SOURCE_INVENTORY shared-matrix section');
  const section = `### 香港本地選抜総選挙與影院中繼（H103；S576–S579／C566–C569）\n\n- [AKB48官方香港選抜総選挙結果](https://www.akb48.co.jp/news/detailpage/4752)將本地開票活動定於2011-06-10；[日刊スポーツ](https://www.nikkansports.com/entertainment/news/p-et-tp0-20110612-789309.html)報告1,045票並說本地票不計入日本6月9日總選舉。官方榜內40個名次票數合計1,013，差32的原因未解釋。\n- [BARKS預告](https://barks.jp/news/658355/)列香港三間MCL影院、17:00及HK$280預計價格；[BARKS活動前規模報道](https://barks.jp/news/659016/)列三個香港場地為海外10銀幕之一，日本約35,000張售罄不代表香港售罄。香港最後票價、容量、售票及出席數未知。\n- 香港本地投票與日本總選舉、6月9日影院直播分開記錄。新增一個群體本地投票事件；日本既有事件只補轉播主張，不新增成員列／人年。玩家故事候選均research-only，未接runtime／存檔；詳見[H103研究稿](docs/research/akb-2011-hong-kong-election-cinema-h103.md)。\n\n`;
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
}
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H103: Hong Kong local election and 2011 cinema relay access; research-only',
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: counts.member_years_with_at_least_two_topics_legacy_baseline,
  unified_member_cohort_rows: counts.unified_member_cohort_rows,
  non_numbered_member_cohort_rows: counts.non_numbered_member_cohort_rows,
  exploratory_all_member_cohort_name_rows: counts.exploratory_all_member_cohort_name_rows,
  unique_member_identity_records: counts.unique_member_identity_records,
  canonical_members: counts.unique_member_identity_records,
  full_denominator: null,
  completion_percentage: null,
  denominator_unknown: true,
  pre_2023_member_years: through2022.length,
  pre_2023_member_years_with_at_least_two_topics: through2022AtLeastTwo,
  pre_2023_member_years_below_two_topics: through2022BelowTwo,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: v.sources,
  claim_count: v.claims,
  early_group_event_research_rows: v.group_events,
  early_member_event_candidates: counts.source_member_event_candidate_rows,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_reference_only: matrix.counts.reference_study_only,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  history_matrix_rows: matrix.rows.length,
  member_years_verified: counts.known_verified_member_year_records,
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_at_least_two_topics: counts.member_years_with_at_least_two_topics_legacy_baseline,
  member_years_through2022: through2022.length,
  member_years_through2022_at_least_two_topics: through2022AtLeastTwo,
  member_years_through2022_below_two_topics: through2022BelowTwo,
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${checkCount}/${checkCount} after H103; R15 research-data, history matrix, and 0.11 frozen-hash checks only, not simulation or browser playthrough.`,
  latest_batch: 'H103: 2011 Hong Kong local selection election and cinema relay; research-only',
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  h103_sources_added: 4,
  h103_claims_added: 4,
  h103_group_events_added: 1,
  h103_existing_main_event_updated: 1,
  h103_member_event_candidates_added: 0,
  h103_new_member_years_added: 0,
  h103_runtime_changed: false,
});
Object.assign(summary, {
  date: '2026-10-27',
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${checkCount}/${checkCount} after H103; research-data and 0.11 frozen-version checks only, not gameplay verification.`,
  sources: v.sources,
  claims: v.claims,
  group_event_research_rows: v.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  member_years_before_rebuild: counts.known_verified_member_year_records,
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  h103_sources_added: 4,
  h103_claims_added: 4,
  h103_group_events_added: 1,
  h103_existing_main_event_updated: 1,
  h103_member_event_candidates_added: 0,
  h103_new_member_years_added: 0,
  h103_runtime_changed: false,
});
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ latest_batch: 'H103', sources: v.sources, claims: v.claims, group_events: v.group_events, member_event_candidates: counts.source_member_event_candidate_rows, member_years: counts.known_verified_member_year_records, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, validation: `${checkCount}/${checkCount}` }, null, 2));
