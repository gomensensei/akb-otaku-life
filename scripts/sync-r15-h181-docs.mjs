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

if (validation.failed !== 0 || validation.passed !== 181) throw new Error(`Expected 181/181 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 942 || claims.length !== 939 || events.length !== 759 || memberEvents.length !== 2875 || matrix.counts.rows !== 181 || matrix.counts.checks !== 180) {
  throw new Error('H181 research counts do not match the validated snapshot');
}
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H181 must preserve 864 known member-years and the unknown denominator');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H181（2026-10-28）：補查2009年《週刊AKB》首播與DVD後看路徑。官方AKB48目錄列出2009-07-10第1集日期、Vol.1於11月14日發售、六集日期、雙碟238分鐘、未稅4,743円及五位成員特典標題；ORICON／ニホンモニター後見資料列出17:30–18:00時段。新增2來源／2主張／2群體事件／5筆既有身份或候選的具名媒體題材，新增0去重人年。地方電視覆蓋、家庭收訊、海外商品可得性及未觀看特典內容均不推定。研究驗收${validationText}；故事仍research-only，未改runtime／存檔／replay或0.11凍結。詳見[H181研究稿](docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md)。`;

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error(`Missing sync prefix in file: ${prefix}`);
  }
  rows[i] = replacement;
}
function upsertLatest(rows, prefix, previousPrefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i >= 0) rows[i] = replacement;
  else {
    const previous = rows.findIndex((line) => line.startsWith(previousPrefix));
    if (previous < 0) throw new Error(`Missing previous handoff entry: ${previousPrefix}`);
    rows.splice(previous, 0, replacement);
  }
}

const progress = lines('PROGRESS.md');
upsertLatest(progress, '- H181（2026-10-28）：', '- H180（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H181新增《週刊AKB》首播／DVD後看群體事件及5個具名媒體題材；0新增去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H181均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2009-weekly-akb-broadcast-and-dvd-h181.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h181-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H181（2026-10-28）：', '- [x] H180（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H181新增2來源／2主張／2群體事件／5成員題材及0去重人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} 1–7期及歷代神8的研究參考線不強制逐人補題；來源不足者可共享團體工作或保留缺口。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：續查2009年其他媒體／地域接觸與未被重複記錄的團體經歷；優先選有同期或官方來源、能呈現工時與地域差異的題材，沒有可靠個人事件時共享團體topic，不強行補名場面。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H181（2026-10-28）：', '- H180（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H181新增《週刊AKB》首播與DVD後看題材，未假設地方或海外收視／購買。完整roster與人年母數仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H181為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H181 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h181-docs；未跑build、遊戲或browser測試。`);
const handoffArc = handoff.findIndex((line) => line.startsWith('2. H69–H180'));
if (handoffArc >= 0) handoff[handoffArc] = '2. H69–H181累積總選、劇場、電視、地域媒體、歌曲及2007–2009紅白資料；H180校正紅白回憶日期，H181補入《週刊AKB》播出與DVD目錄路徑。所有玩家接觸仍按居住地、家中收訊、時間及商品可得性分流，不假設普遍收看或購買。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H181（2026-10-28）：', '- H180（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H181新增《週刊AKB》兩個群體日期及5筆成員DVD特典題材；完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H181仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H181 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h181-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：延續2009年生活接觸與公開媒體研究；先核對同期／官方來源及已有事件，地域播映與商品路徑未明時保留unknown，個人成員材料不足時採共享團體topic。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H181新增《週刊AKB》首播／DVD後看群體事件與5個具名成員媒體題材；0新增去重人年，完整分母unknown。研究資料驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H181新增《週刊AKB》首播和DVD目錄後看研究。${matrixText}詳見[H181研究稿](docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md)、[H180研究稿](docs/research/akb-2007-kohaku-retrospective-two-member-perspectives-h180.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H181涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果、Request Hour投票、センター試験、2007–2009紅白及《週刊AKB》首播／DVD。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h181Section = [
  '### 2009年《週刊AKB》開播與DVD後看（H181；S941–S942／C938–C939）',
  '- AKB48官方DVD目錄列Vol.1於2009-11-14發售，收錄2009-07-10至08-14六集，記錄雙碟238分鐘、未稅4,743円及具名特典標題。ORICON／ニホンモニター後見電視檔列2009-07-10 17:30–18:00「テレビ東京系列」；沒有都道府縣affiliate或海外可得性結論。',
  '- 新增2來源／2主張／2群體事件／5筆具名成員媒體topic；沒有新增去重人年。DVD特典未觀看，標題不推演成員性格或實際對話；玩家收看、購買及預算選擇仍research-only。詳見[H181研究稿](docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md)。',
].join('\n');
const h180Index = inventory.findIndex((line) => line.startsWith('### 2007紅白回憶與2025年回顧日期校正'));
const h181Index = inventory.findIndex((line) => line.startsWith('### 2009年《週刊AKB》開播與DVD後看'));
if (h181Index >= 0) inventory.splice(h181Index, 3, ...h181Section.split('\n'));
else if (h180Index >= 0) inventory.splice(h180Index, 0, ...h181Section.split('\n'), '');
else throw new Error('Missing H180 inventory entry for H181 placement');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 5;
report.latest_batch_new_member_years = 0;
report.latest_batch_sources_added = 2;
report.latest_batch_claims_added = 2;
report.latest_batch_group_events_added = 2;
report.latest_batch_group_events_updated = 0;
report.latest_batch_existing_member_rows_enriched = 0;
report.latest_batch_duplicate_member_rows_removed = 0;
report.history_matrix_gaps = matrix.counts.gap;
report.history_matrix_rows = matrix.counts.rows;
report.history_matrix_checks = matrix.counts.checks;
report.research_validation_passed = validation.passed;
report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
Object.assign(report.implementation, {
  early_group_event_research_rows: events.length,
  source_count: sources.length,
  claim_count: claims.length,
  early_member_event_candidates: memberEvents.length,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_gap: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_reference_study_only: matrix.counts.reference_study_only,
  latest_batch: 'H181 adds the 2009 first-broadcast date of 週刊AKB and its later Vol.1 DVD catch-up path. The official catalog supports release/episode dates and named DVD-extra titles; the ORICON/Nihon Monitor archive supplies a retrospective 17:30–18:00 network-level listing. Local reception, overseas product access, full casts, and unseen extra contents are not inferred.',
  research_batch_2009_weekly_akb_sources_added: 2,
  research_batch_2009_weekly_akb_claims_added: 2,
  research_batch_2009_weekly_akb_group_events_added: 2,
  research_batch_2009_weekly_akb_member_candidates_added: 5,
  research_batch_2009_weekly_akb_unique_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H181', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 2, claims_added: 2, group_events_added: 2, group_events_updated: 0,
  member_event_rows_added: 5, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 5, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md',
};
report.latest_research_batch_note = 'The broadcast date is supported by the official DVD catalog; the 17:30–18:00 テレビ東京系列 slot is from a later ORICON/Nihon Monitor archive. The official product catalog lists six episode dates, a pre-tax price and five named feature topics. H181 does not infer local/overseas access, actual viewing or purchase, a full cast, or the contents of unseen DVD extras.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H181', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 2, claims: 2, group_events: 2, member_event_candidates: 5, history_matrix_rows: 1, unique_member_years: 0 },
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  member_topic_candidates: [
    { member: '大島優子', cohort: '2期', topic: 'DVD-exclusive talk title shared with 宮崎美穂' },
    { member: '宮崎美穂', cohort: '5期', topic: 'DVD-exclusive talk title shared with 大島優子' },
    { member: '前田敦子', cohort: '1期', topic: 'officially listed DVD feature title only' },
    { member: '小野恵令奈', cohort: '2期', topic: 'officially listed DVD feature title only' },
    { member: '渡辺麻友', cohort: '3期 candidate', topic: 'officially listed short-prank feature title only' },
  ],
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  player_content: 'Research/design only; no runtime/save/replay integration, broadcast coverage map, product availability map, or playtest.',
};
writeJson('output/r15-h181-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
