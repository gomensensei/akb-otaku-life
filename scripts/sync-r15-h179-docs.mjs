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

if (validation.failed !== 0 || validation.passed !== 179) throw new Error(`Expected 179/179 checks; got ${validation.passed}/${validation.failed}`);
if (sources.length !== 940 || claims.length !== 937 || events.length !== 757 || memberEvents.length !== 2870 || matrix.counts.rows !== 179 || matrix.counts.checks !== 178) {
  throw new Error('H179 source pack counts do not match the validated snapshot');
}
if (coverage.counts.known_verified_member_year_records !== 864 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H179 must preserve 864 known member-years and the unknown denominator');
}

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const coverageText = `${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`;
const entry = `- H179（2026-10-28）：補查AKB48 2007首次登上NHK紅白、2008未列入最終曲順、2009再獲選的年末媒體弧。新增7來源／4主張／4團體事件及1筆前田敦子可歸因的公開發言；新增0個去重人年（864維持）。同期報道把2007三組聯袂段落稱作「アキバ系」，本批不將其升格為NHK官方「動漫歌曲環節」；2007個人成員cast、2008選考理由、個人收視與粉絲共同感受均未知。研究驗收${validationText}；遭遇設計仍research-only，未改runtime／存檔／replay或0.11凍結。亦修復H179匯入時全表排序造成的歷史cast順序回歸，按來源名單順序重排，成員事件內容與ID不變。詳見[H179研究稿](docs/research/akb-2007-2009-kohaku-return-arc-h179.md)。`;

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
upsertLatest(progress, '- H179（2026-10-28）：', '- H178（2026-10-28）：', entry);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H179新增2007首次紅白、2008最終曲順缺席及2009再獲選的research-only媒體弧；四筆群體事件與前田敦子一項公開說法，不新增人年。`);
setStart(progress, '- History matrix ', `- ${matrixText} H173–H179均為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2007-2009-kohaku-arc-h179.mjs、node scripts/build-member-year-coverage.mjs、node scripts/repair-member-event-cast-order.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h179-docs.mjs；未實裝runtime。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertLatest(tasks, '- [x] H179（2026-10-28）：', '- [x] H178（2026-10-28）：', `- [x] ${entry.slice(2)}`);
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H179新增7來源／4主張／4個群體事件、1筆前田敦子公開說法及0個去重人年。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverageText} 1–7期及歷代神8的研究參考線不強制逐人補題；來源不足者可共享團體工作或保留缺口。`);
setStart(tasks, '- [ ] 下一步：', '- [ ] 下一步：沿2007–2009相鄰媒體、歌曲與地域接觸繼續核實；先檢查同年事件和canonical成員，分開官方史實、同期媒體用語與玩家回憶，無獨立成員工作時沿用共享團體題材，不硬湊。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertLatest(handoff, '- H179（2026-10-28）：', '- H178（2026-10-28）：', entry);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36名成員；H179新增紅白三年媒體弧，沒有把同期「アキバ系」報道用語寫成官方分類；完整roster與人年母數仍unknown。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverageText}`);
setStart(handoff, '- History matrix ', `- ${matrixText} H173–H179為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H179 apply、member-year coverage builder、cast-order repair、research validator ${validationText}及sync-r15-h179-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H176', '2. H69–H178累積了總選、劇場、電視、地域媒體、Request Hour及センター試験資料；H179回補2007–2009紅白弧。各批仍不推定玩家報考、投票、觀看、購買或到場。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertLatest(debug, '- H179（2026-10-28）：', '- H178（2026-10-28）：', entry);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} H179新增2007首次出場、2008缺席與2009回歸選拔媒體弧；完整分母仍unknown。`);
setStart(debug, '- Coverage：', `- Coverage：${coverageText}`);
setStart(debug, '- History matrix ', `- ${matrixText} H173–H179仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H179 apply、member-year coverage builder、cast-order repair、research validator ${validationText}、sync-r15-h179-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：', '- 下一步：沿2007–2009相鄰媒體、歌曲與地域接觸找可追溯的反例及生活入口；先檢查既有事件、成員canonical身份與有效日期，來源不足時保留缺口或共享團體題材，不湊個人名場面。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H179新增2007首次紅白、2008名單缺席及2009再獲選的research-only資料；另有一項前田敦子公開說法，沒有新增人年，完整分母unknown。研究資料驗收${validationText}；未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H179新增7來源／4主張／4團體事件與1筆前田敦子公開說法。${matrixText}詳見[H179研究稿](docs/research/akb-2007-2009-kohaku-return-arc-h179.md)、[H178研究稿](docs/research/akb-2018-group-center-exam-h178.md)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2026史實研究（2026-10-28）';
inventory[2] = `此索引為R15累積來源及AKB48史實研究。最新資料：${countText} 探索姓名不是完整roster。H34／H97及H56–H179涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看、JKT48節假日、跨地投票渠道、世界總選結果、Request Hour投票、センター試験及2007–2009紅白弧。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`;
const h179Section = [
  '### 2007首次紅白、2008最終曲順缺席與2009再獲選（H179；S934–S940／C934–C937）',
  '- Sony Music官方簡介回顧確認AKB48於2007-12-31首次登上第58回NHK紅白；日刊スポーツ報道12月4日正式公布名單。官方簡介中較後的成員數據不當成當晚完整cast。',
  '- 日刊スポーツ把2007三組聯袂段落描述為「アキバ系」，曲目表列「会いたかった」；這是同期媒體用語與播前安排，不等同NHK正式「動漫歌曲環節」。ORICON完整2008曲順未列AKB48，選考理由未知。',
  '- ORICON於2009-11-23報道AKB48再獲選及前田敦子一項公開回應。新增7來源／4主張／4團體事件／1位成員的公開說法；2007完整個人成員cast、玩家收視和粉絲共同反應均未知，沒有新增人年。遭遇內容仍research-only，詳見[H179研究稿](docs/research/akb-2007-2009-kohaku-return-arc-h179.md)。',
].join('\n');
const h178Index = inventory.findIndex((line) => line.startsWith('### 2018 AKB48グループセンター試験'));
if (h178Index < 0) throw new Error('Missing H178 inventory section');
const h179Index = inventory.findIndex((line) => line.startsWith('### 2007首次紅白、2008最終曲順缺席'));
if (h179Index >= 0) inventory.splice(h179Index, 4, ...h179Section.split('\n'));
else inventory.splice(h178Index, 0, ...h179Section.split('\n'), '');
save('SOURCE_INVENTORY.md', inventory);

report.sources = sources.length;
report.claims = claims.length;
report.group_event_research_rows = events.length;
report.member_event_candidates = memberEvents.length;
report.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
report.latest_batch_member_event_rows = 1;
report.latest_batch_new_member_years = 0;
report.history_matrix_gaps = matrix.counts.gap;
report.history_matrix_rows = matrix.counts.rows;
report.research_validation_passed = validation.passed;
report.research_validation_failed = validation.failed;
report.research_validation_note = 'R15 research-data integrity and frozen-0.11 checks only; not simulation tests or browser playthrough.';
report.implementation.early_group_event_research_rows = events.length;
report.implementation.source_count = sources.length;
report.implementation.claim_count = claims.length;
report.implementation.early_member_event_candidates = memberEvents.length;
report.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
report.implementation.history_matrix_checks = matrix.counts.checks;
report.implementation.history_matrix_gap = matrix.counts.gap;
report.implementation.history_matrix_partial = matrix.counts.partial_mechanism;
report.implementation.history_matrix_reference_study_only = matrix.counts.reference_study_only;
report.implementation.latest_batch = 'H179 adds the sourced 2007 first NHK Kohaku group appearance, the 2008 absence from the final program order, and the 2009 second-selection announcement with one attributed 前田敦子 public comment. Contemporary “アキバ系” press framing is not promoted to an official NHK anime-song category; no member cast or player viewing is inferred.';
report.implementation.research_batch_2007_kohaku_sources_added = 7;
report.implementation.research_batch_2007_kohaku_claims_added = 4;
report.implementation.research_batch_2007_kohaku_group_events_added = 4;
report.implementation.research_batch_2007_kohaku_member_candidates_added = 1;
report.implementation.research_batch_2007_kohaku_member_years_added = 0;
report.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
report.member_year_coverage.verified_member_year_denominator = null;
report.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
report.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
report.latest_research_batch = {
  id: 'H179', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 7, claims_added: 4, group_events_added: 4, group_events_updated: 0,
  member_event_rows_added: 1, existing_member_rows_updated: 0, counted_activity_topics: 1,
  member_years_added: 0, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2007-2009-kohaku-return-arc-h179.md',
};
report.latest_research_batch_note = 'Official retrospective and contemporaneous reporting establish the 2007 group appearance, the 2008 final-lineup omission, and the 2009 return-selection announcement with one attributed member remark. No full 2007 cast, selection rationale, universal audience reaction, or player access is inferred.';
report.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
writeJson('output/r15-summary.json', report);

const batchSummary = {
  batch: 'H179', date: '2026-10-28', status: 'research-only', runtime_changed: false,
  added: { sources: 7, claims: 4, group_events: 4, member_event_candidates: 1, history_matrix_rows: 1, known_member_years: 0 },
  cumulative: {
    sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    member_identities: coverage.counts.unique_member_identity_records, known_member_years: coverage.counts.known_verified_member_year_records,
    member_year_denominator: null, history_matrix: matrix.counts,
  },
  member_event_order_repair: { changed_row_values: 0, restored_from_sourced_cast_order: true },
  validation: { passed: validation.passed, failed: validation.failed, frozen_011: 'PASS' },
  player_content: 'Research/design only; no runtime/save/replay integration or playtest.',
};
writeJson('output/r15-h179-sync-summary.json', batchSummary);
console.log(JSON.stringify(batchSummary, null, 2));
