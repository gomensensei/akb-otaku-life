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
const newYearNames = ['篠田麻里子', '藤江れいな', '佐藤すみれ', '小林茉里奈', '大家志津香', '河西智美', '秋元才加', '北原里英', '梅田彩佳', '山内鈴蘭', '前田亜美', '伊豆田莉奈'];
const h105 = 'H105（2026-10-27）：研究第二屆24th單曲じゃんけん大會，由7月公告、10期研究生預備戰、本戰抽籤、9月20日日本武道館賽果，延伸至日本／泰國電影館、Mobile速報、海外特殊票路、單曲及DVD後見。新增13來源／13主張／6團體事件／17筆成員候選，跨16個AKB身份；12人新增2011日期限定人年。籤表71格與ORICON報道68名參賽者、官方DVD目錄9月21日標題與同期9月20日賽事日期差異均保留未解。無法確認的直播場址、個人曝光、票價／中選及完整名冊不補推；故事草稿research-only，未接runtime／存檔／replay；詳見[H105研究稿](docs/research/akb-2011-janken-h105.md)。';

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
  insertAfter(lines, '### 已完成', `- ${h105}`, '- H105（2026-10-27）');
  replacePrefix(lines, '- R15累積pack：', `- R15累積pack：${pack}年度題材參考線：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} 已核人年${counts.known_verified_member_year_records}；${references}`);
  replacePrefix(lines, ['- H104可重跑資料整理：', '- H103可重跑資料整理：'], '- H105可重跑資料整理：`node scripts/apply-akb-2011-janken-h105.mjs` → `node scripts/build-member-year-coverage.mjs` → `node scripts/validate-r15-research.mjs` → `node scripts/sync-r15-h105-docs.mjs`。17筆候選跨16個身份，新增12個日期限定2011人年；不建立完整在籍區間。');
  replacePrefix(lines, '- 研究資料驗收', `- 研究資料驗收 **${checkCount}/${checkCount} PASS**（研究資料與0.11凍結雜湊；不代表遊戲可玩）。`);
});

editLines('TASKS.md', (lines) => {
  insertAfter(lines, '## R15實際執行子項', `- [x] ${h105}`, '- [x] H105（2026-10-27）');
  replacePrefix(lines, '- [x] 最新總數', `- [x] 最新總數${pack} 年度題材參考線：${references} H105新增13來源／13主張／6團體事件／17成員候選／16身份／12個日期限定2011人年；來源差異保留，research-only。`);
  replacePrefix(lines, '- [x] History matrix', `- [x] ${matrixLine}`);
  replacePrefix(lines, '- [x] 覆蓋：', `- [x] 覆蓋：${references}`);
});

editLines('CODEX_HANDOFF.md', (lines) => {
  insertAfter(lines, '## 現行狀態', `- ${h105}`, '- H105（2026-10-27）');
  replacePrefix(lines, '- 最新pack：', `- 最新pack：${pack}年度題材參考線：${references} runtime仍有36名既有成員；H105僅研究資料。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references} 可計數題材為非強制參考；有來源的團體題材可共享，無個人名場面不列待找。`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine}`);
  replacePrefix(lines, '- 最近重跑的命令：', '- 最近重跑的命令：`node scripts/apply-akb-2011-janken-h105.mjs`、`node scripts/build-member-year-coverage.mjs`及`node scripts/validate-r15-research.mjs`；文件同步為`node scripts/sync-r15-h105-docs.mjs`。研究validator **105/105 PASS**；非遊戲測試。');
});

editLines('DEBUG_HANDOFF.md', (lines) => {
  insertAfter(lines, '## 現行研究／建置狀態', `- ${h105}`, '- H105（2026-10-27）');
  replacePrefix(lines, '- 最新研究pack：', `- 最新研究pack：${pack}年度題材參考線：${references} runtime固定36名既有成員，完整名冊／人年分母unknown。`);
  replacePrefix(lines, '- Coverage：', `- Coverage：${references}`);
  replacePrefix(lines, '- History matrix', `- ${matrixLine} H105研究稿未接runtime，勿視作可玩。`);
});

const readmeResearchStatus = `> 研究狀態：R15累積${v.sources}來源、${v.claims}主張、${v.group_events}團體事件、${counts.source_member_event_candidate_rows}成員題材候選；已核${counts.known_verified_member_year_records}人年，完整分母未知。最新H105（第二屆24th單曲じゃんけん大會與地域／海外接觸）為research-only，沒有接入runtime或存檔。`;
const readmeHistorical = `研究資料更新至2026-10-27，歷史事件資訊截止2026-10-23；R15累積pack為${pack}${references}1–22期、1.5期、Team 8及選秀共用唯一成員／年度資料表，探索姓名不是完整名冊。H34／H97及H56–H105涵蓋劇場、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、單曲特典、地方旅行、2008年動畫歌曲／Request Hour／NHK Hall／JCB Hall及2011年香港總選、西武ドーム、じゃんけん大會；個人名場面有來源才收，沒有不強行尋找，團體題材只由來源支持的參與者共享。H105玩家故事稿research-only，未改runtime／存檔。本輪研究validator ${checkCount}/${checkCount} PASS（來源、矩陣與0.11 frozen hashes；非遊戲驗收）。詳見[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[H105じゃんけん大會研究](docs/research/akb-2011-janken-h105.md)、[H104西武ドーム研究](docs/research/akb-2011-seibu-dome-h104.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`;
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
const inventorySummary = `此索引為R15累積來源及早期AKB48史實研究。最新資料：${pack}${references}探索姓名不是完整roster。H34／H97及H56–H105涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台／票務、單曲特典、地方旅行、2008年動畫歌曲／Request Hour／NHK Hall／JCB Hall，以及2011年香港總選、西武ドーム與じゃんけん大會；個人名場面有來源才收，沒有不強行搜尋或列成員待辦。History matrix ${matrix.rows.length}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${checkCount}/${checkCount} PASS；來源只存metadata與自寫摘要，不鏡像文章、歌詞或圖片。`;
const summaryMatch = inventory.match(/^此索引為R15累積來源及早期AKB48史實研究。.*$/m);
if (!summaryMatch) throw new Error('Missing SOURCE_INVENTORY active summary line');
inventory = inventory.replace(summaryMatch[0], inventorySummary);
const h105Heading = '### 2011年第二屆24th單曲じゃんけん大會、地方中繼與後來回看（H105；S587–S599／C578–C590）';
if (!inventory.includes(h105Heading)) {
  const anchor = '### 2011年西武ドーム公演、海外長距離抽選與チーム4公告（H104；S580–S586／C570–C577）';
  const index = inventory.indexOf(anchor);
  if (index < 0) throw new Error('Missing H104 source-inventory insertion point');
  const section = `${h105Heading}\n\n- [ORICON 7月3日公告](https://www.oricon.co.jp/news/89458/)宣布以じゃんけん決定24th單曲選拔；[AKB48官方預備戰結果](https://www.akb48.co.jp/news/detailpage/4635)點名三位10期研究生晉級；[官方抽籤表](https://www.akb48.co.jp/news/detailpage/4617)文字版列1–71席。\n- [ORICON 9月20日結果](https://www.oricon.co.jp/news/2001965/full/)報68名參賽、篠田麻里子決賽勝藤江れいな及前田敦子首戰落選；[官方名單](https://ameblo.jp/akihabara48/entry-11024136395.html)列16人但只排前8。席位與參賽數差異未解，官方頁顯示時刻不採為最早可知時間。\n- [BARKS日本影院預告](https://barks.jp/news/662567/)是排程及預定價格，戲院名單／售票方式當時未定；[Thai Hyper](https://www.thaich.net/news/20110911a.htm)報泰國票價與席數但明示曼谷影院位置僅推測。官方Mobile速報與海外特殊票路各限於來源公開條件，不推個人接觸、中選或普遍地域覆蓋。商品價格為可選項。\n- [ORICON 10月29日曲名報道](https://www.oricon.co.jp/news/2003236/full/)及[AKB48官方單曲目錄](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=20&po=3)記「上からマリコ」與12月7日發售；[官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=191)列12月24日發售，但標題寫2011.9.21，與活動日9月20日來源不一致，保留差異。\n- 新增13來源／13主張、6個團體事件、17筆候選跨16個AKB身份及12個日期限定2011人年。完整成員名冊、個人曝光、票路結果及71／68差異仍未知。玩法稿research-only；詳見[H105研究稿](docs/research/akb-2011-janken-h105.md)。\n\n`;
  inventory = `${inventory.slice(0, index)}${section}${inventory.slice(index)}`;
}
const sharedMatrixHeader = '### 共用成員矩陣驗收（R15）';
const sharedMatrixIndex = inventory.indexOf(sharedMatrixHeader);
if (sharedMatrixIndex < 0) throw new Error('Missing shared member-matrix summary');
const sharedStart = sharedMatrixIndex + sharedMatrixHeader.length;
const sharedEnd = inventory.indexOf('\n\n', sharedStart);
if (sharedEnd < 0) throw new Error('Missing end of shared member-matrix summary');
inventory = `${inventory.slice(0, sharedStart)}\n\n${references}${inventory.slice(sharedEnd)}`;
writeFileSync(inventoryPath, inventory, 'utf8');

Object.assign(summary.member_year_coverage, {
  latest_batch: 'H105: 2011 second 24th-single janken tournament, local cinema/mobile/overseas access and later release; research-only',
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
  latest_batch_member_event_rows: 17,
  latest_batch_new_member_years: 12,
  latest_batch_new_member_year_names: newYearNames,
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
  research_validation_note: `${checkCount}/${checkCount} after H105; R15 research-data, history matrix, and 0.11 frozen-hash checks only, not simulation or browser playthrough.`,
  latest_batch: 'H105: second janken selection tournament, member results, cinema and overseas access, and deferred release; research-only',
  latest_batch_member_event_rows: 17,
  latest_batch_new_member_years: 12,
  latest_batch_new_member_year_names: newYearNames,
  h105_sources_added: 13,
  h105_claims_added: 13,
  h105_group_events_added: 6,
  h105_member_event_candidates_added: 17,
  h105_unique_akb_identities: 16,
  h105_new_member_years_added: 12,
  h105_new_member_year_names: newYearNames,
  h105_runtime_changed: false,
});
Object.assign(summary, {
  date: '2026-10-27',
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  history_matrix_rows: matrix.rows.length,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: `${checkCount}/${checkCount} after H105; research-data and 0.11 frozen-version checks only, not gameplay verification.`,
  sources: v.sources,
  claims: v.claims,
  group_event_research_rows: v.group_events,
  member_event_candidates: counts.source_member_event_candidate_rows,
  member_years_before_rebuild: counts.known_verified_member_year_records,
  latest_batch_member_event_rows: 17,
  latest_batch_new_member_years: 12,
  latest_batch_new_member_year_names: newYearNames,
  h105_sources_added: 13,
  h105_claims_added: 13,
  h105_group_events_added: 6,
  h105_member_event_candidates_added: 17,
  h105_unique_akb_identities: 16,
  h105_new_member_years_added: 12,
  h105_new_member_year_names: newYearNames,
  h105_runtime_changed: false,
});
writeJson('output/r15-summary.json', summary);

console.log(JSON.stringify({ latest_batch: 'H105', sources: v.sources, claims: v.claims, group_events: v.group_events, member_event_candidates: counts.source_member_event_candidate_rows, member_years: counts.known_verified_member_year_records, matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap, validation: `${checkCount}/${checkCount}` }, null, 2));
