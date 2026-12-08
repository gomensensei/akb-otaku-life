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
if (validation.failed !== 0 || validation.passed !== 168) throw new Error(`Expected 168/168 research checks, got ${validation.passed}/${validation.failed}`);
if (coverage.counts.known_verified_member_year_records !== 816 || coverage.counts.verified_member_year_denominator !== null) throw new Error('Coverage count or unknown denominator mismatch');

const countText = `${sources.length}來源、${claims.length}主張、${events.length}團體事件、${memberEvents.length}成員事件候選；` +
  `${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、` +
  `${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const validationText = `${validation.passed}/${validation.passed + validation.failed} PASS`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validationText}（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const entry = '- H168（2026-10-28）：整理Team 8舞木香純與廣瀬なつき於不同場次宣布畢業、後續日期安排及實際最後活動。新增6來源／4主張／4團體事件／5筆具名成員活動，新增3個日期限定人年（813→816）。舞木的劇場畢業公演為2月17日，官方確認翌日地方活動才是最後活動；廣瀬原定3月10日，官方3月4日公告確認改期後實際活動結束，改期原因仍未知。官方新聞索引只證明有改期公告標題，正文未取得。全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H168研究稿](docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, prefix, replacement) {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line prefix: ${prefix}`); }
  rows[i] = replacement;
}
function setContaining(rows, predicate, replacement, label) {
  const i = rows.findIndex(predicate);
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing line: ${label}`); }
  rows[i] = replacement;
}
function replaceCurrentH167(rows, replacement = entry, prefix = '- H167（2026-10-28）：') {
  const i = rows.findIndex((line) => line.startsWith(prefix));
  if (i < 0) { if (rows.includes(replacement)) return; throw new Error(`Missing current H167 entry: ${prefix}`); }
  rows[i] = replacement;
}

const progress = lines('PROGRESS.md');
replaceCurrentH167(progress);
setStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H168新增6來源／4主張／4團體事件／5筆成員活動；新增3個日期限定人年，分母unknown。`);
setStart(progress, '- History matrix ', `- ${matrixText} H168仍為research-only。`);
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-2018-team8-double-graduation-h168.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h168-docs.mjs；H168 research-only。');
setStart(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validationText}**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
const tasksEntry = '- [x] H168（2026-10-28）：研究Team 8舞木香純與廣瀬なつき分開宣布畢業、各自的排程及最後活動。新增6來源／4主張／4團體事件／5筆具名成員活動，新增3個日期限定人年（813→816）。舞木劇場畢業公演為2月17日，官方確認2月18日地方活動後結束；廣瀬原定3月10日、實際3月4日結束，官方索引只證明曾刊登改期公告標題，正文和原因仍未知。研究validator 168/168 PASS；runtime、存檔、replay與0.11凍結未改。詳見[H168研究稿](docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md)。';
replaceCurrentH167(tasks, tasksEntry, '- [x] H167（2026-10-28）：');
setStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H168新增6來源／4主張／4團體事件／5筆同一topic相關活動，新增3個日期限定人年；完整分母unknown。`);
setStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
setStart(tasks, '- [x] 覆蓋：', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
setStart(tasks, '- [ ] 下一步：沿2017年Team 8', '- [ ] 下一步：沿Team 8的2017–2018年表查找其他有來源的劇場、地方活動、媒體及成員公開作品；將玩家延後得知、只能追一場、行程改期與不跟進保留為可選分支，不從日期變更推定原因或粉絲反應。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
replaceCurrentH167(handoff);
setStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36筆成員；H168新增兩名Team 8成員的不同公告及最後活動時間線，只有日期限定presence切片。`);
setStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(handoff, '- History matrix ', `- ${matrixText} H168為research-only。`);
setStart(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H168 apply（6來源／4主張／4團體事件／5筆成員活動）、member-year coverage（816已核人年／分母unknown）、research validator ${validationText}、sync-r15-h168-docs；未跑build、遊戲或browser測試。`);
setStart(handoff, '2. H69–H167', '2. H69–H168已研究至2017–2018年Team 8兩位成員的分開畢業公告、舞木香純最後地方活動與廣瀬なつき改期後的實際最後公演；改期原因仍未知。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
replaceCurrentH167(debug);
setStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} runtime仍沿用0.11凍結；H168保留不同公告／預定／實際離隊日期，改期公告正文未取得。`);
setStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整人年分母unknown，不報完成率。`);
setStart(debug, '- History matrix ', `- ${matrixText} H168仍是research-only。`);
setStart(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H168 apply、member-year coverage（816已核人年／分母unknown）、research validator ${validationText}、sync-r15-h168-docs；未跑build、遊戲、browser或runtime測試。`);
setStart(debug, '- 下一步：沿2017年Team 8', '- 下一步：沿Team 8的2017–2018年表查找其他有來源的劇場、地方活動、媒體及成員公開作品；不為題數目標硬湊個人名場面。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${countText} H168新增兩名Team 8成員的分開宣布及實際活動終點題材、5筆共用／個別公開活動切片與3個日期限定人年。research-only，未接runtime／存檔。`);
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H168新增6來源／4主張／4團體事件／5筆成員活動，新增3個日期限定人年至${coverage.counts.known_verified_member_year_records}，完整分母unknown。${matrixText}詳見[H168研究稿](docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '# 來源與使用範圍：', '# 來源與使用範圍：R15累積索引與2005–2018早期史實（2026-10-28）');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H168涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
setContaining(inventory, (line) => /^\d+\/\d+個已核人年到達非強制研究參考線/.test(line), `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。`, 'member-year reference line');
const inventoryHeading = '### Team 8：舞木香純與廣瀬なつき的兩條離隊時間線（H168；S905–S910／C904–C907）';
if (!inventory.includes(inventoryHeading)) inventory.push('', inventoryHeading,
  '- [AKB48 Team 8官方公告](https://www.akb48team8.jp/news/list/20171126-199499966400642.php)記錄兩人在2017-11-26不同場次宣布畢業；後續公告分別列出舞木香純的劇場公演及翌日地方活動，以及廣瀬なつき改期後的3月4日實際公演／活動終點。握手會日期僅作預定，不當作玩家出席或成員實際參與證明。',
  '- 新增6來源／4主張／4團體事件／5筆日期限定成員活動及3個新增人年；官方改期索引只保存公告標題／日期，正文和原因unknown。媒體對舞木活動現場粉絲的描述保持記者歸因，不作人數或普遍反應。全部research-only，詳見[H168研究稿](docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md)。');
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
  latest_batch: 'H168: separate Team 8 graduation announcements and sourced 2017–2018 final-activity timelines for 舞木香純 and 廣瀬なつき; the date-change notice body/reason remains unknown',
  latest_batch_sources_added: 6, latest_batch_claims_added: 4, latest_batch_group_events_added: 4,
  latest_batch_member_event_rows_added: 5, latest_batch_member_event_rows_counted: 5, latest_batch_member_years_added: 3,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H168', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 6, claims_added: 4, group_events_added: 4, member_event_rows_added: 5,
  counted_activity_topics: 5, member_years_added: 3, member_year_names_added: ['舞木香純 (2018)', '廣瀬なつき (2017, 2018)'],
  verified_member_year_denominator: null, artifact: 'docs/research/akb-2017-2018-team8-hirose-mougi-double-graduation-h168.md',
};
summary.latest_research_batch_note = 'Two official Team 8 announcements occurred in separate shows on 2017-11-26. 舞木香純’s final activity followed her graduation performance by one day; 廣瀬なつき’s scheduled date changed and the official page confirms 2018-03-04 as actual end. The change-notice body and reason remain unknown; all player paths are research-only.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h168-sync-summary.json', {
  batch: 'H168', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 3,
    member_year_denominator: null, matrix: matrix.counts, validation: validationText },
  attribution: 'Two separate official announcements; different scheduled and actual activity-end dates; press crowd description attributed; reschedule reason unknown',
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H168', validation: validationText, sources: sources.length, claims: claims.length,
  group_events: events.length, member_event_candidates: memberEvents.length,
  verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 3, matrix: matrix.counts }));
