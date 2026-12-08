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
const h100Zh = `H100（2026-10-26）：擴展同一場2008-11-23 NHK Hall演出的群體脈絡。マイナビニュース翌日報道寫AKB48與SKE48合計89人、33曲，並在照片說明點名12人；這不是完整名冊或逐曲cast。該媒體與ORICON報約3,000名觀眾，日刊スポーツ報約3,800張售出票券，保留口徑差異。新增1來源、2主張、1個同場團體脈絡事件及10筆共用題材成員列；既有五位畢業成員仍只計原告別topic，沒有重複計題。報道中的紅白期待可選擇與H73的2008-11-25名單缺席形成延後回響；不推原因或普遍感受。新增資料與玩家遭遇均research-only，無runtime／存檔改動；詳見[H100研究稿](docs/research/akb-2008-nhk-hall-89-member-h100.md)。`;
const h100En = `H100 (2026-10-26): expands the group context of the same Nov. 23, 2008 NHK Hall concert. Mynavi's next-day report describes 89 AKB48/SKE48 performers and 33 songs, with 12 names in a photo caption; it is not a complete roster or song-by-song cast. Audience reporting remains split between about 3,000 people (Mynavi/ORICON) and about 3,800 tickets sold (Nikkansports). Added one source, two claims, one same-concert context event, and ten member rows sharing one topic. The five graduates remain on their existing farewell topic and are not double-counted. The report's 紅白 hope may optionally echo H73's Nov. 25 list omission; no cause or universal reaction is inferred. Research-only; runtime/save unchanged.`;

function editLines(path, edit) {
  const full = resolve(root, path);
  const original = readFileSync(full, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.split(/\r?\n/);
  edit(lines);
  writeFileSync(full, lines.join(eol), 'utf8');
}
function replacePrefix(lines, prefix, value) {
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const index = lines.findIndex((line) => prefixes.some((item) => line.startsWith(item)));
  if (index < 0) throw new Error(`Missing line in active document: ${prefixes.join(' or ')}`);
  lines[index] = value;
}
function insertAfter(lines, anchor, line, startsWith) {
  const existing = lines.findIndex((item) => item.startsWith(startsWith));
  if (existing >= 0) {
    if (existing > 0 && lines[existing - 1] !== '') lines.splice(existing, 0, '');
    return;
  }
  const index = lines.findIndex((item) => item === anchor);
  if (index < 0) throw new Error(`Missing insertion anchor: ${anchor}`);
  lines.splice(index + 1, 0, '', line, '');
}

const progressH100 = `- ${h100Zh}`;
editLines('PROGRESS.md', (lines) => {
  insertAfter(lines, '### 已完成', progressH100, '- H100（2026-10-26）');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${packLine}年度題材參考線：${referencesLine}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${referencesLine}`);
  replacePrefix(lines, ['- H99可重跑資料整理：', '- H100可重跑資料整理：'], '- H100可重跑資料整理：`node scripts/apply-akb-2008-nhk-hall-89-member-h100.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h100-docs.mjs`。');
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  insertAfter(lines, '## R15實際執行子項', `- [x] ${h100Zh}`, '- [x] H100（2026-10-26）');
  replacePrefix(lines, '- [x] 統一成員／年度矩陣：', '- [x] 統一成員／年度矩陣：1–22期、1.5期、Team 8及選秀同欄位處理；412 canonical members、414 identity/candidate records、408 known verified member-years、49 cohort rows（22 numbered＋27 special/history paths）。232數字期別姓名／409全部路徑姓名仍非官方完整名冊。');
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${packLine} 年度題材參考線：${referencesLine} H100新增1來源／2主張／1同場團體脈絡事件／10個共用成員題材列；沒有新增已核人年，所有新增內容research-only。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${referencesLine}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${packLine}年度題材參考線：${referencesLine} runtime仍有36名既有成員；H100僅研究資料。`);
  insertAfter(lines, '## 現行狀態', `- ${h100Zh}`, '- H100（2026-10-26）');
  replacePrefix(lines, '- Coverage：', `- Coverage：${referencesLine} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2008-nhk-hall-89-member-h100.mjs`、`node scripts/build-member-year-coverage.mjs`、`node scripts/validate-r15-research.mjs`及`node scripts/sync-r15-h100-docs.mjs`。研究validator **100/100 PASS**；非遊戲測試。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${packLine}年度題材參考線：${referencesLine} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  insertAfter(lines, '## 現行研究／建置狀態', `- ${h100Zh}`, '- H100（2026-10-26）');
  replacePrefix(lines, '- Coverage：', `- Coverage：${referencesLine}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 研究稿未接runtime，勿視作可玩。`);
});

editLines('README.md', (lines) => {
  const status = `> 研究狀態：R15累積${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員題材候選；已核${counts.known_verified_member_year_records}人年，完整分母未知。最新H100（2008 NHK Hall跨Team／SKE48場次）為research-only，沒有接入runtime或存檔。`;
  if (!lines.some((line) => line.startsWith('> 研究狀態：'))) lines.splice(5, 0, status, '');
  else replacePrefix(lines, '> 研究狀態：', status);
  replacePrefix(lines, '研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；', `研究資料更新至2026-10-26，歷史事件資訊截止2026-10-23；R15累積pack為${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。${referencesLine}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H100覆蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、招募、舞台票務、單曲特典、地方旅行與早期媒體；個人名場面有來源才收，沒有不強行尋找，來源支持時團體題材可共享。H100玩家遭遇仍為research-only，沒有改runtime或存檔。本輪研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H100 NHK Hall研究](docs/research/akb-2008-nhk-hall-89-member-h100.md)、[H99 Request Hour研究](docs/research/akb-2008-request-hour-h99.md)、[H98動畫歌曲大賽研究](docs/research/akb-2008-anison-grand-prix-performance-h98.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
  replacePrefix(lines, '共用矩陣執行規則：', `共用矩陣執行規則：1.5期、Team 8、選秀各期與1–22期同等使用唯一成員主檔、來源追溯、人年證據及題材覆蓋規則；cohorts只存群組摘要和ID索引，member_years以人ID與年份唯一去重。最近R15資料驗收${validation.passed}/${validation.passed + validation.failed} PASS並核對0.11 frozen hashes；只驗研究資料，不代表runtime或browser實玩。詳見[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
});

const sourceSummary = `# 來源與使用範圍：R15累積索引與2005–2008早期史實（2026-10-26）\n\n此索引為R15累積來源及早期AKB48史實研究。最新資料：${validation.counts.sources}來源、${validation.counts.claims}主張、${validation.counts.group_events}團體事件、${counts.source_member_event_candidate_rows}成員事件候選；${counts.unique_member_identity_records}個身份／候選記錄、${counts.known_verified_member_year_records}個已核人年、${counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。${referencesLine}探索姓名不是完整roster。H34／H97及H56–H100涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行及2008年動畫歌曲／Request Hour／NHK Hall事件；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。低於參考線不形成逐人補額任務。${matrixLine}來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。\n\n### 共用成員矩陣驗收（R15）\n\n${referencesLine}\n`;
editLines('SOURCE_INVENTORY.md', (lines) => {
  const original = readFileSync(resolve(root, 'SOURCE_INVENTORY.md'), 'utf8');
  const traineeStart = original.indexOf('\n\n2008研究生6人');
  if (traineeStart < 0) throw new Error('Could not find SOURCE_INVENTORY member-chronology boundary.');
  const content = `${sourceSummary.trimEnd()}${original.slice(traineeStart)}\n`;
  const full = resolve(root, 'SOURCE_INVENTORY.md');
  writeFileSync(full, content, 'utf8');
  lines.length = 0;
  lines.push(...content.split(/\r?\n/));
});
const sourceInventoryPath = resolve(root, 'SOURCE_INVENTORY.md');
let inventory = readFileSync(sourceInventoryPath, 'utf8');
if (!inventory.includes('### 2008年NHK Hall跨Team／SKE48合演規模（H100')) {
  inventory += `\n\n### 2008年NHK Hall跨Team／SKE48合演規模（H100；S569／C559–C560）\n- [マイナビニュース同期報道（2008-11-24 11:30）](https://news.mynavi.jp/article/20081124-a003/)描述前一日NHK Hall演出有AKB48與SKE48合計89人、33曲，並於照片說明點名12人。這是報道尺度與照片標示，不是官方完整名冊或逐曲cast；十名新增姓名共享一個同場題材，五位畢業成員沿用既有告別topic。\n- Mynavi與ORICON報約3,000名觀眾；日刊スポーツ報約3,800張票售罄，保留觀眾人數與售出票數差別。報道中的紅白期待可選擇連到H73的2008-11-25名單缺席；不推原因或普遍反應。完整89人名單、票務規則、逐曲出演、玩家接觸仍未知；所有遭遇research-only，無runtime／存檔變更。詳見[H100研究稿](docs/research/akb-2008-nhk-hall-89-member-h100.md)。\n`;
  writeFileSync(sourceInventoryPath, inventory, 'utf8');
}

const coverageSummary = summary.member_year_coverage;
Object.assign(coverageSummary, {
  latest_batch: 'H100: 2008 NHK Hall cross-team/SKE48 concert context with optional Kōhaku echo; research-only',
  topic_target_distribution: { target_2: targetCounts[2], target_5: targetCounts[5], target_8: targetCounts[8] },
  member_years_meeting_assigned_topic_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: counts.member_years_below_assigned_topic_target,
  member_years_with_at_least_two_topics_legacy_baseline: counts.member_years_with_at_least_two_topics_legacy_baseline,
  unified_member_cohort_rows: counts.unified_member_cohort_rows,
  non_numbered_member_cohort_rows: counts.non_numbered_member_cohort_rows,
  exploratory_all_member_cohort_name_rows: counts.exploratory_all_member_cohort_name_rows,
  unique_member_identity_records: counts.unique_member_identity_records,
  canonical_members: 412,
  full_denominator: null,
  completion_percentage: null,
  denominator_unknown: true,
  pre_2023_member_years: through2022.length,
  pre_2023_member_years_with_at_least_two_topics: through2022AtLeastTwo,
  pre_2023_member_years_below_two_topics: through2022BelowTwo,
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
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H100; R15 research-data, history matrix, and 0.11 frozen-hash checks only, not simulation or browser playthrough.`,
  latest_batch: 'H100: 2008 NHK Hall cross-team/SKE48 concert context and optional Kōhaku echo; research-only',
  h100_sources_added: 1,
  h100_claims_added: 2,
  h100_group_events_added: 1,
  h100_member_event_candidates_added: 10,
  h100_new_member_years_added: 0,
  h100_new_member_year_names: [],
  h100_runtime_changed: false,
});
Object.assign(summary, {
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${validation.passed}/${validation.passed + validation.failed} after H100; research-data and 0.11 frozen-version checks only, not gameplay verification.`,
  sources: validation.counts.sources,
  claims: validation.counts.claims,
  group_event_research_rows: validation.counts.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  member_years_before_rebuild: counts.known_verified_member_year_records,
  latest_batch_member_event_rows: 10,
  latest_batch_new_member_years: 0,
  h100_sources_added: 1,
  h100_claims_added: 2,
  h100_group_events_added: 1,
  h100_member_event_candidates_added: 10,
  h100_new_member_years_added: 0,
  h100_new_member_year_names: [],
  h100_runtime_changed: false,
});
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  latest_batch: 'H100',
  sources: validation.counts.sources,
  claims: validation.counts.claims,
  group_events: validation.counts.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  known_member_years: counts.known_verified_member_year_records,
  member_year_reference: `${counts.member_years_meeting_assigned_topic_target}/${counts.known_verified_member_year_records}`,
  matrix_rows: matrix.rows.length,
  validator: `${validation.passed}/${validation.passed + validation.failed}`,
}, null, 2));
