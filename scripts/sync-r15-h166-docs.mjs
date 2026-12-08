import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(pack + '/sources.json');
const claims = readJson(pack + '/claims.json');
const groupEvents = readJson(pack + '/events.json');
const memberEvents = readJson(pack + '/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
const validation = readJson('output/r15/research-validation.json');
const countText = `${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h166Entry = '- H166（2026-10-28）：補查Team 8「君も8で泣こうじゃないか」9月23日11:30場，新增一名同期觀演者親歷記錄。該作者列出16名成員、前座川原美咲，並稱下尾みう擔任該場Center；亦記錄自己的伊勢崎早行、Mobile會員抽選、第三順和柱位遮擋視線。這是單一觀眾來源，不是官方演後報導或普遍經驗。17筆共享成員活動列帶來7個日期限定人年（800→807），完整分母unknown。小田えりな仍只有官方Center安排與10月29日預定cast，實際Center日期未核實。所有玩法為research-only，未改runtime／存檔／replay或0.11凍結。詳見[H166研究稿](docs/research/akb-2017-team8-kimi8-attendee-center-h166.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function replaceStart(rows, start, replacement) {
  const index = rows.findIndex((line) => line.startsWith(start));
  if (index < 0) {
    if (rows.includes(replacement)) return;
    throw new Error(`Missing ${start}`);
  }
  rows[index] = replacement;
}
function insertAfterHeading(rows, heading, content) {
  if (rows.some((line) => line.includes('H166（2026-10-28）') || line.includes('H166 research batch'))) return;
  const index = rows.findIndex((line) => line.trim() === heading);
  if (index < 0) throw new Error(`Missing heading ${heading}`);
  rows.splice(index + 1, 0, '', content, '');
}

const progress = lines('PROGRESS.md');
insertAfterHeading(progress, '### 已完成', h166Entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H166新增1來源／1主張／1團體事件／17筆同期觀演成員活動；新增7個日期限定人年，完整人年分母unknown。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H166仍為research-only。`);
replaceStart(progress, '- 研究資料驗收 **', '- 研究資料驗收 **166/166 PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。');
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-team8-center-attendee-h166.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h166-docs.mjs；H166 research-only。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
insertAfterHeading(tasks, '## R15實際執行子項', '- [x] H166（2026-10-28）：補入2017-09-23 11:30場單一觀眾親歷記錄，列出16名實際演出成員、前座川原美咲、觀者自身通勤／Mobile會員抽選／柱位視線，並把下尾みうCenter標為觀者歸因。新增1來源／1主張／1團體事件／17筆共享成員活動，新增7個日期限定人年（800→807）；小田えりな實際Center日期仍unknown。研究validator 166/166 PASS；未跑build／game／browser測試，runtime、存檔、replay及0.11凍結未改。詳見[H166研究稿](docs/research/akb-2017-team8-kimi8-attendee-center-h166.md)。');
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H166新增1來源／1主張／1團體事件／17筆同場成員列，新增7個日期限定人年；完整分母unknown。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
replaceStart(tasks, '- [x] 覆蓋：268/720人年', `- [x] 覆蓋：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；8／5／至少2題參考層依各cohort目標另列，完整人年分母unknown，不報完成率。`);
replaceStart(tasks, '- [ ] 下一步：延續查證2017年「君も8（エイト）で泣こうじゃないか」', '- [ ] 下一步：研究2017年Team 8萬聖節／兒童限定公演的實際完成情況與可追溯成員活動；H165僅有公告與預定名單，不能計為已發生。');
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
insertAfterHeading(handoff, '## 現行狀態', h166Entry);
replaceStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36筆成員；H166僅加入一場親歷報告及17筆成員共享題材。`);
replaceStart(handoff, '- History matrix ', `- ${matrixText} H166為research-only。`);
replaceStart(handoff, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H166 apply（1來源／1主張／1團體事件／17筆同場活動）、member-year coverage（807已核人年／分母unknown）、research validator 166/166 PASS、sync-r15-h166-docs；未跑build、遊戲或browser測試。');
replaceStart(handoff, '2. H69–H166', '2. H69–H166已研究至Team 8新公演週末接觸及9月23日單一觀眾所記實際演出。下尾みう該場Center是觀者陳述；小田えりな實際Center日期仍unknown，僅於發現可靠同期或官方演後來源時更新。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
insertAfterHeading(debug, '## 現行研究／建置狀態', h166Entry);
replaceStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} runtime仍沿用0.11凍結；H166一名觀演者報告9月23日11:30實際場次，17筆僅表示同場活動，不代表個人互動。`);
replaceStart(debug, '- History matrix ', `- ${matrixText} H166仍是research-only。`);
replaceStart(debug, '- Coverage：', `- Coverage：${coverage.counts.known_verified_member_year_records}個已核人年中，${coverage.counts.member_years_meeting_assigned_topic_target}達所屬非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不等於缺漏／待辦）；完整分母unknown，不報完成率。`);
replaceStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H166 apply、member-year coverage（807已核人年／分母unknown）、research validator 166/166 PASS、sync-r15-h166-docs；未跑build、遊戲、browser或runtime測試。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。H166新增一名觀演者記錄、17筆同場共享成員活動及7個日期限定人年；下尾Center屬單一觀眾歸因，小田實際日期仍unknown。research-only，未接runtime／存檔.`);
replaceStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H166新增1來源／1主張／1團體事件／17筆同場活動，新增7個日期限定人年至${coverage.counts.known_verified_member_year_records}，完整分母unknown。${matrixText}詳見[H166研究稿](docs/research/akb-2017-team8-kimi8-attendee-center-h166.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2017早期史實（2026-10-28）';
replaceStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${countText}探索姓名不是完整roster。H34／H97及H56–H166涵蓋劇場與成員活動、票務及參與者觀察、電視節目、歌曲、地域媒體、地方巡演、Team 8、新stage、直播回看與紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
replaceStart(inventory, '268/720人年到達非強制研究參考線', `${coverage.counts.member_years_meeting_assigned_topic_target}/${coverage.counts.known_verified_member_year_records}個已核人年到達非強制研究參考線，${coverage.counts.member_years_below_assigned_topic_target}低於參考線（不代表缺漏或待辦）；完整分母unknown，不報完成率。`);
const h166Heading = '### 2017 Team 8「君も8で泣こうじゃないか」9月23日單一觀眾親歷與下尾みうCenter（H166；S903／C902）';
if (!inventory.some((line) => line === h166Heading)) inventory.push('', h166Heading,
  '- [MCNP／RENSA：2017-09-23 11:30場第一身觀演記錄](https://ameblo.jp/ma7360/entry-12313639513.html)刊於9月24日，記16名主要出演者、川原美咲前座、下尾みうCenter及一位觀眾自己的伊勢崎早行、Mobile會員抽選與柱位視線。只作單一親歷來源，非官方演後cast表或一般抽選規則。',
  '- 新增1來源／1主張／1團體事件／17筆同場成員活動；17個日期presence切片令已核人年由800增至807，完整分母仍unknown。下尾日期屬觀者歸因；小田えりな實際Center日期仍未核實。research-only，詳見[H166研究稿](docs/research/akb-2017-team8-kimi8-attendee-center-h166.md)。');
save('SOURCE_INVENTORY.md', inventory);

const summary = readJson('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = groupEvents.length;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.history_matrix_partial = matrix.counts.partial_mechanism;
summary.history_matrix_full = matrix.counts.fully_verified_contracts;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length,
  early_group_event_research_rows: groupEvents.length,
  early_member_event_candidates: memberEvents.length,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H166: one contemporaneous attendee report of a Sep. 23 Team 8 show; attributed Shitao center, 17 shared presences and seven new member-years; Oda date unresolved',
  latest_batch_sources_added: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_member_event_rows_added: 17,
  latest_batch_member_event_rows_counted: 17, latest_batch_member_years_added: 7,
  latest_batch_member_year_names: ['左伴彩佳','行天優莉奈','橋本陽菜','下尾みう','清水麻璃亜','服部有菜','人見古都音'],
});
summary.latest_research_batch = {
  id: 'H166', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 1, claims_added: 1, group_events_added: 1,
  member_event_rows_added: 17, counted_activity_topics: 17,
  reported_performers: 16, reported_front_act: '川原美咲',
  member_years_added: 7,
  member_year_names_added: ['左伴彩佳','行天優莉奈','橋本陽菜','下尾みう','清水麻璃亜','服部有菜','人見古都音'],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-team8-kimi8-attendee-center-h166.md',
};
summary.latest_research_batch_note = 'One attendee report of the Sep. 23, 2017 11:30 show; Shitao center is attributed to that report. Seventeen exact-date presences add seven member-year records. Oda center date remains unknown.';
writeJson('output/r15-summary.json', summary);
writeJson('output/r15-h166-sync-summary.json', {
  batch: 'H166', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 7, member_year_denominator: null, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed}` },
  attribution: 'single contemporaneous attendee report; Shitao center is observer-attributed',
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H166', validation: `${validation.passed}/${validation.passed + validation.failed}`, counts: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, new_member_years: 7, matrix: matrix.counts } }));
