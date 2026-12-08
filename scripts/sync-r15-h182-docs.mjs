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

if (validation.failed !== 0 || validation.passed !== 182) throw new Error(`Expected 182/182 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 947 || claims.length !== 943 || events.length !== 763 || memberEvents.length !== 2875 || matrix.counts.rows !== 182 || matrix.counts.checks !== 181) {
  throw new Error('H182 research counts do not match the validated snapshot');
}
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H182 must preserve 864 known member-years and the unknown denominator');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H182（2026-10-28）：核對《Beginner》2010-10-27發售、ORICON首週約82.7萬（11月8日付榜；11月2日報道）、RIAJ 2010認定名單，以及2011-01-25報道ORICON累計100萬1,000枚。RIAJ口徑為累計淨出貨，與ORICON榜單不同；RIAJ精確認證日／實際出貨總數不明。新增5來源／4主張／4群體事件、0成員事件列／0去重人年。把2010東京秋祭り首披露設為「如玩家曾接觸才可能形成記憶」的前置，不假設玩家知道榜單、購買或能用活動券入場。研究驗收${validationText}；故事仍research-only，未改runtime／存檔／replay或0.11凍結。詳見[H182研究稿](docs/research/akb-2010-beginner-release-sales-certification-h182.md)。`;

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
upsertLatest(progress, '- H182（2026-10-28）：', '- H181（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H182新增Beginner發售／榜單／認證的4個群體事件；0成員事件列及去重人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H182均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2010-beginner-h182.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h182-docs.mjs；沒有runtime改動。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H182（2026-10-28）：', '- [x] H181（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H182新增5來源／4主張／4群體事件，沒有新增成員事件或人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} H182只增共享群體題材；1–7期及歷代神8的研究參考線仍非強制補題數。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：續查2010年有來源的歌曲版本／媒體與地域接觸路徑；先核對已存在的東京秋祭り、首披露、發售及榜單記錄，找出沒有重複的後續故事節點，個人素材不足時維持群體層。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H182（2026-10-28）：', '- H181（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H182區分ORICON首週／累計與RIAJ淨出貨認證，沒有新增成員題材或人年。完整roster與分母仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H182為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H182 apply、member-year coverage builder、research validator ${validationText}及sync-r15-h182-docs；未跑build、遊戲或browser測試。`);
const handoffArc = handoff.findIndex((line) => line.startsWith('2. H69–H181'));
if (handoffArc >= 0) handoff[handoffArc] = '2. H69–H182累積總選、劇場、電視、地域媒體、歌曲、紅白、週刊AKB及《Beginner》發售與榜單記錄；H182區分ORICON首週、ORICON翌年累計與RIAJ淨出貨認證。玩家的地區、工作／課業、預算及實際資訊接觸仍按來源分支，不假設普遍收看、購買或知情。';
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H182（2026-10-28）：', '- H181（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H182為4個群體層事件，未新增獨立成員名場面或人年；完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H182仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H182 apply、member-year coverage builder、research validator ${validationText}、sync-r15-h182-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：延伸2010年來源充分而尚未重複的歌曲、媒體和地域接觸題材；維持來源日期、生活條件與玩家是否知道之間的界線。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H182新增《Beginner》發售／榜單／認證4個群體事件；0成員事件列／去重人年。研究驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H182補入《Beginner》發售、ORICON首週與翌年累計、RIAJ出貨認證四條不同日期／統計事件。${matrixText}詳見[H182研究稿](docs/research/akb-2010-beginner-release-sales-certification-h182.md)、[H181研究稿](docs/research/akb-2009-weekly-akb-broadcast-and-dvd-h181.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H182涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲與商品、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果、Request Hour投票、センター試験、紅白、《週刊AKB》及《Beginner》發售／榜單／RIAJ認證。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h182Section = [
  '### 2010–2011年《Beginner》發售與銷量／出貨認證口徑（H182；S943–S947／C940–C943）',
  '- 官方唱片目錄列2010-10-27發售與附活動參加券的Type A商品版本；ORICON於2010-11-02報道首週約82.7萬、11月8日付榜首；MANTAN於2011-01-25報道ORICON累計100萬1,000枚。RIAJ 2011年鑑把《Beginner》列入2010年認定作品；其認證依累計淨出貨量，與ORICON榜單不是同一數字。RIAJ精確認證日與實際出貨總數未知。',
  '- 新增5來源／4主張／4群體事件，沒有新增成員事件列或人年。玩家接觸、購買、活動券使用與榜單知情均未驗證；詳見[H182研究稿](docs/research/akb-2010-beginner-release-sales-certification-h182.md)。',
].join('\n');
const h181Index = inventory.findIndex((line) => line.startsWith('### 2009年《週刊AKB》開播與DVD後看'));
const h182Index = inventory.findIndex((line) => line.startsWith('### 2010–2011年《Beginner》發售與銷量／出貨認證口徑'));
if (h182Index >= 0) inventory.splice(h182Index, 3, ...h182Section.split('\n'));
else if (h181Index >= 0) inventory.splice(h181Index, 0, ...h182Section.split('\n'), '');
else throw new Error('Missing H181 inventory entry for H182 placement');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 0;
report.latest_batch_new_member_years = 0;
report.latest_batch_sources_added = 5;
report.latest_batch_claims_added = 4;
report.latest_batch_group_events_added = 4;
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
  latest_batch: 'H182 adds the 2010-10-27 Beginner release, ORICON first-week report, 2010 RIAJ certified-million listing, and the 2011 ORICON cumulative 1,001,000 report as separate group events. RIAJ uses cumulative net shipments; individual exposure, exact RIAJ certification day/units, and runtime branches remain unknown.',
  research_batch_2010_beginner_sources_added: 5,
  research_batch_2010_beginner_claims_added: 4,
  research_batch_2010_beginner_group_events_added: 4,
  research_batch_2010_beginner_member_candidates_added: 0,
  research_batch_2010_beginner_unique_member_years_added: 0,
});
Object.assign(report.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: null,
  member_years_meeting_assigned_topic_target: coverage.counts.member_years_meeting_assigned_topic_target,
  member_years_below_assigned_topic_target: coverage.counts.member_years_below_assigned_topic_target,
});
report.latest_research_batch = {
  id: 'H182', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 5, claims_added: 4, group_events_added: 4, group_events_updated: 0,
  member_event_rows_added: 0, existing_member_rows_updated: 0, duplicate_draft_rows_removed: 0,
  counted_activity_topics_added: 0, member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2010-beginner-release-sales-certification-h182.md',
};
report.latest_research_batch_note = 'H182 separates the official 2010-10-27 product release, ORICON first-week 827,000 report (reported 2010-11-02), RIAJ 2010 certification-year listing by cumulative net shipments, and ORICON cumulative 1,001,000 report published 2011-01-25. Exact RIAJ certification day and shipment units are not shown. No player purchase, media exposure, ticket access, member topic, or runtime branch is inferred.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H182', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 5, claims: 4, group_events: 4, member_event_candidates: 0, history_matrix_rows: 1, unique_member_years: 0 },
  milestones: [
    { date: '2010-10-27', measure: 'official single release and product metadata' },
    { date: '2010-11-02', measure: 'ORICON first-week 827,000 report for 2010-11-08 chart' },
    { date: '2010', measure: 'RIAJ certified-million year listing; cumulative net shipments; exact day/units unknown' },
    { date: '2011-01-25', measure: 'ORICON cumulative 1,001,000 report for 2011-01-31 chart' },
  ],
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  player_content: 'Original optional encounter design only; no runtime/save/replay integration, no member event candidates, no player purchase/attendance/media-exposure inference, and no playtest.',
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
};
writeJson('output/r15-h182-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
