import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(pack + '/sources.json');
const claims = readJson(pack + '/claims.json');
const events = readJson(pack + '/events.json');
const memberEvents = readJson(pack + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const countText = sources.length + '來源、' + claims.length + '主張、' + events.length + '團體事件、' + memberEvents.length + '成員事件候選；' +
  coverage.counts.unique_member_identity_records + '個身份／候選記錄、' + coverage.counts.known_verified_member_year_records +
  '個已核人年、' + coverage.counts.unified_member_cohort_rows + '列cohort索引；完整名冊與人年分母unknown。';
const validationText = validation.passed + '/' + (validation.passed + validation.failed) + ' PASS';
const matrixText = 'History matrix ' + matrix.counts.rows + '列（' + matrix.counts.partial_mechanism + '局部／' + matrix.counts.gap +
  '缺口／' + matrix.counts.reference_study_only + '參考／' + matrix.counts.fully_verified_contracts + '完整；計數欄' +
  matrix.counts.checks + '），研究validator ' + validationText + '（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。';
const h167Entry = '- H167（2026-10-28）：研究2017-10-29 Team 8「ハロウィン パーティー」公演與横山結衣生誕祭。新增1篇同日On Demand觀眾記錄／1主張／1團體事件／16筆同一topic成員舞台活動；新增6個日期限定人年（807→813）。作者說自己的劇場安排取消後改看On Demand，文章記錄15位unit成員與前座川原美咲；未辨識字串「高尾薫」不計入名冊，不推完整cast。官方公告只沿用H165排程；單一觀看路徑不代表普遍媒體可及。全部research-only，未改runtime／存檔／replay或0.11凍結。詳見[H167研究稿](docs/research/akb-2017-team8-halloween-yokoyama-birthday-on-demand-h167.md)。';
function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function setStart(rows, start, replacement) {
  const i = rows.findIndex((line) => line.startsWith(start));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error('Missing ' + start);
  }
  rows[i] = replacement;
}
function setContaining(rows, needle, replacement) {
  const i = rows.findIndex((line) => line.includes(needle));
  if (i < 0) {
    if (rows.includes(replacement)) return;
    throw new Error('Missing text ' + needle);
  }
  rows[i] = replacement;
}
function insertAfter(rows, heading, content) {
  if (rows.some((line) => line.includes('H167（2026-10-28）'))) return;
  const i = rows.findIndex((line) => line.trim() === heading);
  if (i < 0) throw new Error('Missing heading ' + heading);
  rows.splice(i + 1, 0, '', content, '');
}

const progress = lines('PROGRESS.md');
insertAfter(progress, '### 已完成', h167Entry);
setStart(progress, '- R15累積pack：', '- R15累積pack：' + countText + ' H167新增1來源／1主張／1團體事件／16筆同一topic成員活動；新增6個日期限定人年，完整人年分母unknown。');
setStart(progress, '- History matrix ', '- ' + matrixText + ' H167仍為research-only。');
setStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-team8-halloween-viewer-h167.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h167-docs.mjs；H167 research-only。');
setStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **' + validationText + '**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
insertAfter(tasks, '## R15實際執行子項', '- [x] H167（2026-10-28）：研究2017-10-29 Team 8萬聖節公演與横山結衣生誕祭的單一On Demand觀眾記錄。新增1來源／1主張／1團體事件／16筆具名舞台角色共用題材，新增6個日期限定人年（807→813）；15位unit角色與前座川原美咲來自該作者筆記，未辨識的「高尾薫」不入canonical名冊。實際公演內容及取消到場後改觀看均只歸因於該作者，不推普遍媒體可及或完整cast。研究validator 167/167 PASS；runtime、存檔、replay與0.11凍結未改。詳見[H167研究稿](docs/research/akb-2017-team8-halloween-yokoyama-birthday-on-demand-h167.md)。');
setStart(tasks, '- [x] 最新總數', '- [x] 最新總數' + countText + ' H167新增1來源／1主張／1團體事件／16筆同一topic成員列，新增6個日期限定人年；完整分母unknown。');
setStart(tasks, '- [x] History matrix ', '- [x] ' + matrixText);
setStart(tasks, '- [x] 覆蓋：', '- [x] 覆蓋：' + coverage.counts.known_verified_member_year_records + '個已核人年中，' +
  coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target +
  '低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。');
setStart(tasks, '- [ ] 下一步：研究2017年Team 8萬聖節', '- [ ] 下一步：沿2017年Team 8查同期有來源的劇場、地方活動與媒體題材；優先比較到場、無法到場、線上觀看與日後回看的個別條件，不再為補齊cast或人年參考線硬追缺少證據的Center日期。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
insertAfter(handoff, '## 現行狀態', h167Entry);
setStart(handoff, '- 最新pack：', '- 最新pack：' + countText + ' runtime仍沿用0.11凍結的36筆成員；H167只新增一篇個人On Demand觀看記錄及16筆同topic舞台角色。');
setStart(handoff, '- History matrix ', '- ' + matrixText + ' H167為research-only。');
setStart(handoff, '- Coverage：', '- Coverage：' + coverage.counts.known_verified_member_year_records + '個已核人年中，' +
  coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target +
  '低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。');
setStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H167 apply（1來源／1主張／1團體事件／16筆具名角色）、member-year coverage（813已核人年／分母unknown）、research validator 167/167 PASS、sync-r15-h167-docs；未跑build、遊戲或browser測試。');
setStart(handoff, '2. H69–H166', '2. H69–H167已研究至2017年Team 8新公演週末、9月23日單一觀眾記錄及10月29日生誕祭／On Demand觀看筆記；H167的取消到場與觀看路徑只屬一位作者。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
insertAfter(debug, '## 現行研究／建置狀態', h167Entry);
setStart(debug, '- 最新研究pack：', '- 最新研究pack：' + countText + ' runtime仍沿用0.11凍結；H167是單一觀看者報告，16筆僅為同一topic的舞台角色。');
setStart(debug, '- History matrix ', '- ' + matrixText + ' H167仍是research-only。');
setStart(debug, '- Coverage：', '- Coverage：' + coverage.counts.known_verified_member_year_records + '個已核人年中，' +
  coverage.counts.member_years_meeting_assigned_topic_target + '達所屬非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target +
  '低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。');
setStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H167 apply、member-year coverage（813已核人年／分母unknown）、research validator 167/167 PASS、sync-r15-h167-docs；未跑build、遊戲、browser或runtime測試。');
setStart(debug, '- 下一步：延續查證2017年「君も8（エイト）で泣こうじゃないか」', '- 下一步：沿2017年Team 8查同期有來源的劇場、地方活動與媒體題材；優先比較到場、無法到場、線上觀看與日後回看的個別條件，不再為補齊cast或人年參考線硬追缺少證據的Center日期。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
setStart(readme, '> 研究狀態：', '> 研究狀態：R15累積' + countText + ' H167新增一名同日On Demand觀看記錄、16筆具名舞台角色共用題材及6個日期限定人年。research-only，未接runtime／存檔.');
setStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H167新增1來源／1主張／1團體事件／16筆具名舞台角色共用題材，新增6個日期限定人年至' +
  coverage.counts.known_verified_member_year_records + '，完整分母unknown。' + matrixText +
  '詳見[H167研究稿](docs/research/akb-2017-team8-halloween-yokoyama-birthday-on-demand-h167.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。');
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
setStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', '此索引為R15累積來源及早期AKB48史實研究。最新資料：' + countText +
  '探索姓名不是完整roster。H34／H97及H56–H167涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。' +
  matrixText + ' 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。');
setContaining(inventory, '個已核人年到達非強制研究參考線',
  coverage.counts.member_years_meeting_assigned_topic_target + '/' + coverage.counts.known_verified_member_year_records +
  '個已核人年到達非強制研究參考線，' + coverage.counts.member_years_below_assigned_topic_target +
  '低於參考線（不代表缺漏或待辦）；完整人年分母unknown，不報完成率。');
const inventoryHeading = '### 2017 Team 8「ハロウィン パーティー」公演、横山結衣生誕祭與單一On Demand觀眾記錄（H167；S904／C903）';
if (!inventory.some((line) => line === inventoryHeading)) inventory.push('', inventoryHeading,
  '- [A４の挑戦：2017-10-29橫山結衣生誕祭觀看筆記](https://morisakitaku.hatenablog.com/entry/2017/10/29/143755)記錄作者取消劇場安排後改以On Demand觀看；點名15個unit角色、川原美咲前座及橫山結衣生誕祭。只作單一觀眾記錄，不推原因、訂閱條件、完整cast或一般可及性。',
  '- 沿用H165的AKB48官方預告S900／C899，兩場萬聖節公演及11:30生誕祭只保留排程層。H167新增1來源／1主張／1團體事件／16筆同topic具名活動，新增6個日期presence人年；未辨識字串「高尾薫」排除。全部research-only，詳見[H167研究稿](docs/research/akb-2017-team8-halloween-yokoyama-birthday-on-demand-h167.md)。');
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
  latest_batch: 'H167: same-day On Demand viewer report of the 2017-10-29 Team 8 Halloween/birthday performance; 16 resolved shared stage roles, six new date-limited member-years; full cast and general access unknown',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 16, latest_batch_member_event_rows_counted: 16, latest_batch_member_years_added: 6,
});
delete summary.implementation.latest_batch_member_year_names;
summary.latest_research_batch = {
  id: 'H167', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 1, claims_added: 1, group_events_added: 1, member_event_rows_added: 16,
  counted_activity_topics: 16, member_years_added: 6, member_year_names_added: null,
  verified_member_year_denominator: null, artifact: 'docs/research/akb-2017-team8-halloween-yokoyama-birthday-on-demand-h167.md',
};
summary.latest_research_batch_note = 'One same-day viewer report says their theater plan was canceled and they watched On Demand. The report names 15 unit roles and 川原美咲 as front act; unresolved 高尾薫 is excluded. Not a complete cast or general access rule.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h167-sync-summary.json', {
  batch: 'H167', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length,
    verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 6,
    member_year_denominator: null, matrix: matrix.counts, validation: validationText },
  attribution: 'one same-day On Demand viewer; partial named unit roles only, unresolved name excluded',
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H167', validation: validationText, sources: sources.length, claims: claims.length,
  group_events: events.length, member_event_candidates: memberEvents.length,
  verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 6, matrix: matrix.counts }));
