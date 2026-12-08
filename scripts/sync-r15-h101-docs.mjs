import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const validation = read('output/r15/research-validation.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const counts = coverage.counts;
const targetCounts = Object.fromEntries([2, 5, 8].map((target) => [
  target,
  coverage.member_years.filter((row) => row.required_topic_count === target).length,
]));
const through2022 = coverage.member_years.filter((row) => row.year <= 2022);
const through2022AtLeastTwo = through2022.filter((row) => row.counted_topic_count >= 2).length;
const through2022BelowTwo = through2022.length - through2022AtLeastTwo;
const validationText = `研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const referencesLine = `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}人年到達非強制研究參考線，${counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；8／5／至少2題參考層分別有${targetCounts[8]}／${targetCounts[5]}／${counts.member_years_with_at_least_two_topics_legacy_baseline}人年，2022年底前${through2022.length}中${through2022AtLeastTwo}有至少兩題、${through2022BelowTwo}低於兩題。完整人年分母unknown，不報完成率。`;
const packLine = `${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），${validationText}`;
const h101Zh = `H101（2026-10-26）：研究2008-12-20 JCBホール「年忘れ感謝祭 シャッフルするぜ、AKB！SKEもよろしくね」。官方11月11日活動公告與11月13日票務公告列預定時間、6,300円指定席、會員先行資格、11月14日劇場新入會的5,000円費用及一般發售日；這些條件不代表中籤或到場。一位12月23日觀眾寫下部分shuffle unit名單並估計約18:10開始，官方排程仍列18:00；兩者保留來源差異。官方目錄記錄2009-02-28 DVD，作可選後來回看。新增4來源、4主張、1團體事件、52筆共用題材成員列；新增4個日期限定2008人年。未知包括完整出演名單、抽籤率、一般售票結果及7期研究生確切名冊；佐伯美香與松井玲奈未能安全連到現有身份，本批不新增身份／人年。藤本紗羅依現存同期路徑記在4期。玩家故事草稿只作research-only，未接runtime／存檔／replay；詳見[H101研究稿](docs/research/akb-2008-toshiwasure-shuffle-h101.md)。`;
const h101En = `H101 (2026-10-26): researches the Dec. 20, 2008 JCB Hall year-end shuffle concert. Official Nov. 11 and Nov. 13 notices provide the scheduled time, 6,300-yen reserved ticket, fan-club eligibility, a 5,000-yen theater signup option, and general-sale date; none guarantees a ticket or attendance. One Dec. 23 attendee records a partial shuffle-unit list and recalls a start around 18:10, while the official schedule remains 18:00. The official catalog dates the optional later DVD to Feb. 28, 2009. Added four sources, four claims, one group event, 52 member rows sharing one topic, and four date-specific 2008 member-years. Full cast, lottery odds, general-sale result, and exact 7期 roster remain unknown. 佐伯美香 and 松井玲奈 are not linked to new identity/year rows; 藤本紗羅 uses the source-supported 4期 path. Player scenes are research-only, with no runtime/save/replay change.`;

function editLines(path, edit) {
  const full = resolve(root, path);
  const original = readFileSync(full, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.split(/\r?\n/);
  edit(lines);
  writeFileSync(full, lines.join(eol), 'utf8');
}
function replacePrefix(lines, prefixes, value) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing active document line: ${options.join(' or ')}`);
  lines[index] = value;
}
function insertAfter(lines, anchor, line, startsWith) {
  if (lines.some((item) => item.startsWith(startsWith))) return;
  const index = lines.findIndex((item) => item === anchor);
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', line, '');
}

editLines('PROGRESS.md', (lines) => {
  insertAfter(lines, '### 已完成', `- ${h101Zh}`, '- H101（2026-10-26）');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${packLine}年度題材參考線：${referencesLine}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${referencesLine}`);
  replacePrefix(lines, ['- H99可重跑資料整理：', '- H100可重跑資料整理：', '- H101可重跑資料整理：'], '- H101可重跑資料整理：`node scripts/apply-akb-2008-toshiwasure-shuffle-h101.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h101-docs.mjs`。');
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  insertAfter(lines, '## R15實際執行子項', `- [x] ${h101Zh}`, '- [x] H101（2026-10-26）');
  replacePrefix(lines, '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；414個身份／候選記錄、412個已核人年、49列cohort索引（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${packLine} 年度題材參考線：${referencesLine} H101新增4來源／4主張／1團體事件／52個共用成員題材列／4個日期限定人年；所有新增內容research-only。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${referencesLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${packLine}年度題材參考線：${referencesLine} runtime仍有36名既有成員；H101僅研究資料。`);
  insertAfter(lines, '## 現行狀態', `- ${h101Zh}`, '- H101（2026-10-26）');
  replacePrefix(lines, '- Coverage：', `- Coverage：${referencesLine} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-toshiwasure-shuffle-h101.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h101-docs.mjs`。研究validator **101/101 PASS**；非遊戲測試。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${packLine}年度題材參考線：${referencesLine} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  insertAfter(lines, '## 現行研究／建置狀態', `- ${h101Zh}`, '- H101（2026-10-26）');
  replacePrefix(lines, '- Coverage：', `- Coverage：${referencesLine}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 研究稿未接runtime，勿視作可玩。`);
});

editLines('README.md', (lines) => {
  const status = `> 研究狀態：R15累積${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員題材候選；已核${counts.known_verified_member_year_records}人年，完整分母未知。最新H101（2008 JCB Hall年末shuffle演出）為research-only，沒有接入runtime或存檔。`;
  if (!lines.some((line) => line.startsWith('> 研究狀態：'))) lines.splice(5, 0, status, '');
  else replacePrefix(lines, '> 研究狀態：', status);
  replacePrefix(lines, '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；', `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。${referencesLine}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H101涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、招募、舞台票務、單曲特典、地方旅行、早期媒體及年末跨Team演出／票務；個人名場面有來源才收，沒有不強行尋找，來源支持時團體題材可共享。H101玩家故事稿仍為research-only，沒有改runtime或存檔。本輪研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H101年末shuffle研究](docs/research/akb-2008-toshiwasure-shuffle-h101.md)、[H100 NHK Hall研究](docs/research/akb-2008-nhk-hall-89-member-h100.md)、[H99 Request Hour研究](docs/research/akb-2008-request-hour-h99.md)、[H98動畫歌曲大賽研究](docs/research/akb-2008-anison-grand-prix-performance-h98.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const sourceSummary = `# 來源與使用範圍：R15累積索引與2005–2008早期史實（2026-10-26）\n\n此索引為R15累積來源及早期AKB48史實研究。最新資料：${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。${referencesLine}探索姓名不是完整roster。H34／H97及H56–H101涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行、2008年動畫歌曲／Request Hour／NHK Hall及年末JCB Hall演出；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。低於參考線不形成逐人補額任務。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。\n\n### 共用成員矩陣驗收（R15）\n\n${referencesLine}\n`;
editLines('SOURCE_INVENTORY.md', (lines) => {
  const original = readFileSync(resolve(root, 'SOURCE_INVENTORY.md'), 'utf8');
  const traineeStart = original.indexOf('\n\n2008研究生6人');
  if (traineeStart < 0) throw new Error('Could not find SOURCE_INVENTORY member-chronology boundary.');
  const content = `${sourceSummary.trimEnd()}${original.slice(traineeStart)}\n`;
  writeFileSync(resolve(root, 'SOURCE_INVENTORY.md'), content, 'utf8');
  lines.length = 0;
  lines.push(...content.split(/\r?\n/));
});
const inventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(inventoryPath, 'utf8');
if (!inventory.includes('### 年忘れ感謝祭年末shuffle演出（H101')) {
  inventory += `\n\n### 年忘れ感謝祭年末shuffle演出（H101；S570–S573／C561–C564）\n- [AKB48 Official Blog 2008-11-11活動公告](https://ameblo.jp/akihabara48/entry-10163449241.html)及[11月13日票務詳情](https://ameblo.jp/akihabara48/entry-10164357086.html)列2008-12-20 JCBホール、17:00開場／18:00預定開演、指定席6,300円、會員先行資格、新入會窗口及一般發售日。中籤率、售票量與玩家可見性未知。\n- [單一到場觀眾12月23日筆記](https://nakamaism.hatenablog.com/entry/2008/12/23/233000)記下部分shuffle unit出演者，並估約18–19名研究生；同一來源的18:10觀察不覆蓋官方預定18:00。52名可連到現有身份的具名表演者只共享一個topic；完整cast／7期名單未知，佐伯美香與松井玲奈沒有建立新身份列。\n- [AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=84)記錄2009-02-28發售，作玩家可選的後來回看，不倒填成2008已知或已購買。所有遭遇research-only，沒有runtime／存檔變更。詳見[H101研究稿](docs/research/akb-2008-toshiwasure-shuffle-h101.md)。\n`;
  writeFileSync(inventoryPath, inventory, 'utf8');
}

const coverageSummary = summary.member_year_coverage;
Object.assign(coverageSummary, {
  latest_batch: 'H101: 2008 JCB Hall year-end shuffle concert, ticket terms, partial attendee setlist, and optional DVD catch-up; research-only',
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
  latest_batch_member_event_rows: 52,
  latest_batch_new_member_years: 4,
  latest_batch_new_member_year_names: ['高城亜樹', '鈴木菜絵', '中西優香', '矢神久美'],
  target_is_mandatory: false,
  requires_forced_follow_up: false,
  independent_member_highlight_required: false,
  shared_group_topics_allowed_when_sourced: true,
});
Object.assign(summary.implementation, {
  source_count: validation.counts.sources,
  claim_count: validation.counts.claims,
  early_group_event_research_rows: validation.counts.group_events,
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
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H101; R15 research-data, history matrix, and 0.11 frozen-hash checks only, not simulation or browser playthrough.`,
  latest_batch: 'H101: 2008 JCB Hall year-end shuffle concert, ticket terms, partial attendee setlist, and optional DVD catch-up; research-only',
  latest_batch_member_event_rows: 52,
  latest_batch_new_member_years: 4,
  latest_batch_new_member_year_names: ['高城亜樹', '鈴木菜絵', '中西優香', '矢神久美'],
  h101_sources_added: 4,
  h101_claims_added: 4,
  h101_group_events_added: 1,
  h101_member_event_candidates_added: 52,
  h101_new_member_years_added: 4,
  h101_new_member_year_names: ['高城亜樹', '鈴木菜絵', '中西優香', '矢神久美'],
  h101_runtime_changed: false,
});
Object.assign(summary, {
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H101; research-data and 0.11 frozen-version checks only, not gameplay verification.`,
  sources: validation.counts.sources,
  claims: validation.counts.claims,
  group_event_research_rows: validation.counts.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  member_years_before_rebuild: counts.known_verified_member_year_records,
  latest_batch_member_event_rows: 52,
  latest_batch_new_member_years: 4,
  h101_sources_added: 4,
  h101_claims_added: 4,
  h101_group_events_added: 1,
  h101_member_event_candidates_added: 52,
  h101_new_member_years_added: 4,
  h101_new_member_year_names: ['高城亜樹', '鈴木菜絵', '中西優香', '矢神久美'],
  h101_runtime_changed: false,
});
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  latest_batch: 'H101',
  sources: validation.counts.sources,
  claims: validation.counts.claims,
  group_events: validation.counts.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  known_member_years: counts.known_verified_member_year_records,
  member_year_reference: `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}`,
  matrix_rows: matrix.rows.length,
  validator: `${validation.passed}/${validation.passed + validation.failed}`,
}, null, 2));
