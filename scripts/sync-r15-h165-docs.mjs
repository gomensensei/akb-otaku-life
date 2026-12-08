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
const r15 = readJson('output/r15-summary.json');
const validation = readJson('output/r15/research-validation.json');

const countText = `${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixText = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h165Entry = '- H165（2026-10-28）：研究Team 8「君も8（エイト）で泣こうじゃないか」9月週末場次與10月萬聖節生誕祭／兒童票，並連到DMM預定回看及紙本初日報導。來源為4、主張4、團體事件4、預定cast候選32；全部候選保持scheduled-only，0新增成員人年（800維持），完整母數unknown。9月18日官方detail頁本輪直連404，保留官方搜尋索引內容；DMM 10月1日上架為預定，非觀看證據。沒有來源足以確認小田えりな／下尾みう的實際Center日期，保留缺口。所有玩家故事為research-only，未改runtime／存檔／replay或0.11凍結。詳見[H165研究稿](docs/research/akb-2017-team8-center-rotation-media-access-h165.md)。';

function lines(path) { return readFileSync(resolve(root, path), 'utf8').replace(/\r\n/g, '\n').split('\n'); }
function save(path, rows) { writeFileSync(resolve(root, path), rows.join('\n'), 'utf8'); }
function replaceStart(rows, start, replacement, label = start) {
  const index = rows.findIndex((line) => line.startsWith(start));
  if (index < 0) throw new Error(`Missing ${label}`);
  rows[index] = replacement;
}
function insertAfterHeading(rows, heading, content) {
  if (rows.some((line) => line.includes('H165（2026-10-28）') || line.includes('H165 research batch'))) return;
  const index = rows.findIndex((line) => line.trim() === heading);
  if (index < 0) throw new Error(`Missing heading ${heading}`);
  rows.splice(index + 1, 0, '', content, '');
}

const progress = lines('PROGRESS.md');
insertAfterHeading(progress, '### 已完成', h165Entry);
replaceStart(progress, '- R15累積pack：', `- R15累積pack：${countText} H165新增4來源／4主張／4團體事件／32筆預定cast候選；去重人年維持800，沒有把排程列算成已演出或個人年度題材。`);
replaceStart(progress, '- History matrix ', `- ${matrixText} H165為research-only。`);
replaceStart(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-team8-center-and-access-h165.mjs、node scripts/build-member-year-coverage.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h165-docs.mjs；H165 research-only。');
replaceStart(progress, '- [ ] 延續查證2017年「君も8（エイト）で泣こうじゃないか」', '- [ ] 延續查證2017年「君も8（エイト）で泣こうじゃないか」各成員實際演出與Center輪替：優先找小田えりな、下尾みう的可直接追溯演後來源，再核對其他成員；保留官方排程、媒體回顧及粉絲回憶的來源層級，不把預定cast或單篇網誌當普遍事實。');
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
insertAfterHeading(tasks, '## R15實際執行子項', '- [x] H165（2026-10-28）：核對Team 8新公演週末場次、兩場生日祭、兒童票價及名額、DMM預定回看和紙本報導入口。新增4來源／4主張／4團體事件／32筆預定cast候選；9月18日detail頁直連404，官方搜尋索引留存；所有cast仍scheduled-only，人年800不變。沒有把粉絲網誌推成實際Center定論；小田／下尾日期仍缺來源。研究validator 165/165 PASS；未跑build／game／browser測試，runtime、存檔、replay及0.11凍結未改。詳見[H165研究稿](docs/research/akb-2017-team8-center-rotation-media-access-h165.md)。');
replaceStart(tasks, '- [x] 最新總數', `- [x] 最新總數${countText} H165新增4來源／4主張／4團體事件／32筆scheduled-only候選、0新增人年；分母unknown。`);
replaceStart(tasks, '- [x] History matrix ', `- [x] ${matrixText}`);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
insertAfterHeading(handoff, '## 現行狀態', h165Entry);
replaceStart(handoff, '- 最新pack：', `- 最新pack：${countText} runtime仍沿用0.11凍結的36筆成員；H165只新增預定公演、媒體接觸與32筆scheduled-only候選。`);
replaceStart(handoff, '- History matrix ', `- ${matrixText} H165為research-only。`);
replaceStart(handoff, '- 最近重跑的命令：', '- 最近重跑的命令：H165 apply（4來源／4主張／4團體事件／32筆scheduled-only候選）、member-year coverage（800已核人年／分母unknown）、research validator 165/165 PASS、sync-r15-h165-docs；未跑build、遊戲或browser測試。');
replaceStart(handoff, '2. H69–H165', '2. H69–H165已研究至Team 8新公演週末場次、兒童票務及延後媒體路徑。所有排程cast仍為scheduled-only；延續查證小田えりな、下尾みう實際Center演出日期，須保留個人媒體與粉絲回憶的來源層級。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
insertAfterHeading(debug, '## 現行研究／建置狀態', h165Entry);
replaceStart(debug, '- 最新研究pack：', `- 最新研究pack：${countText} runtime仍沿用0.11凍結；H165保存週末／生日／兒童票排程、延後stream計劃和印刷媒體預告，32筆名單均不算實際演出。`);
replaceStart(debug, '- History matrix ', `- ${matrixText} H165仍是research-only。`);
replaceStart(debug, '- 最近重跑的命令：', '- 最近重跑的命令：H165 apply、member-year coverage（800已核人年／分母unknown）、research validator 165/165 PASS、sync-r15-h165-docs；未跑build、遊戲、browser或runtime測試。');
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replaceStart(readme, '> 研究狀態：', `> 研究狀態：R15累積${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。 H165新增Team 8週末／萬聖節公演排程及DMM／紙本延後接觸；32筆cast候選保持scheduled-only，去重人年不變。仍為research-only，未接runtime／存檔.`);
replaceStart(readme, '研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H165新增4來源／4主張／4團體事件／32筆預定cast候選，成員人年維持${coverage.counts.known_verified_member_year_records}、完整分母unknown。${matrixText}詳見[H165研究稿](docs/research/akb-2017-team8-center-rotation-media-access-h165.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = '# 來源與使用範圍：R15累積索引與2005–2017早期史實（2026-10-28）';
replaceStart(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${memberEvents.length}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。探索姓名不是完整roster。H34／H97及H56–H165涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、Team 8巡演與劇場stage、地方媒體、活動、週年、遊戲宣傳、直播回看和紙本後看。來源不足時共享團體題材或保留缺口。${matrixText} 來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
const h165Heading = '### 2017 Team 8週末場次、年齡票務與延後媒體接觸（H165；S899–S902／C898–C901）';
if (!inventory.some((line) => line === h165Heading)) inventory.push('', h165Heading,
  '- [AKB48官方9月場次索引（detail頁404）](https://www.akb48.co.jp/news/detailpage/15545032)列出9月23–24日五場、16名預定cast、左伴彩佳／清水麻璃亜生誕祭及部分兒童日間票價；本批不認作完場證據。',
  '- [AKB48官方10月29日萬聖節公演公告](https://www.akb48.co.jp/news/detailpage/16330111)列横山結衣生誕祭、16人預定cast、年齡票價及15:30場12名小／中學生當日票；名單與售票均屬預定。',
  '- [DMM官方2017高畫質公演檔案公告](https://www.dmm.com/lod/akb48/-/news/)將9月24日兩場列入10月1日12:00的預定公開清單，日期可能更改；不證明個人取得或收看。',
  '- [Team 8官方月刊預告](https://www.akb48team8.jp/news/list/20170913-964196507448084.php)稱9月15日紙本將收錄新stage初日報導及太田奈緒作文；不鏡像紙本內容。新增4來源／4主張／4團體事件／32筆scheduled-only候選，0新增人年。實際後續Center日期未核實；全部research-only。詳見[H165研究稿](docs/research/akb-2017-team8-center-rotation-media-access-h165.md)。');
save('SOURCE_INVENTORY.md', inventory);

r15.date = '2026-10-28';
r15.sources = sources.length;
r15.claims = claims.length;
r15.group_event_research_rows = groupEvents.length;
r15.member_event_candidates = memberEvents.length;
r15.history_matrix_rows = matrix.counts.rows;
r15.history_matrix_checks = matrix.counts.checks;
r15.history_matrix_gaps = matrix.counts.gap;
r15.history_matrix_partial = matrix.counts.partial_mechanism;
r15.history_matrix_full = matrix.counts.fully_verified_contracts;
r15.research_validation_passed = validation.passed;
r15.research_validation_failed = validation.failed;
r15.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
Object.assign(r15.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: groupEvents.length,
  early_member_event_candidates: memberEvents.length,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks,
  history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism,
  history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H165: Team 8 weekend stage schedule, child ticket access, DMM archive and print preview; all 32 cast rows remain scheduled-only, research-only',
  latest_batch_sources_added: 4,
  latest_batch_claims_added: 4,
  latest_batch_group_events_added: 4,
  latest_batch_member_event_rows_added: 32,
  latest_batch_member_event_rows_counted: 0,
  latest_batch_member_years_added: 0,
  latest_batch_member_year_names: [],
});
r15.latest_research_batch = {
  id: 'H165', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: 4, claims_added: 4, group_events_added: 4,
  member_event_rows_added: 32, counted_activity_topics: 0,
  scheduled_cast_candidates: 32, member_years_added: 0, member_year_names_added: [],
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-team8-center-rotation-media-access-h165.md',
};
r15.latest_research_batch_note = '4 sources, 4 claims, 4 group events and 32 scheduled-only member candidates; zero new member-years; no runtime change.';
writeJson('output/r15-summary.json', r15);
writeJson('output/r15-h165-sync-summary.json', {
  batch: 'H165', files_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  counts: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, member_year_denominator: null, matrix: matrix.counts, validation: `${validation.passed}/${validation.passed + validation.failed}` },
  runtime_changed: false, research_only: true,
});
console.log(JSON.stringify({ batch: 'H165', validation: `${validation.passed}/${validation.passed + validation.failed}`, counts: { sources: sources.length, claims: claims.length, group_events: groupEvents.length, member_event_candidates: memberEvents.length, verified_member_years: coverage.counts.known_verified_member_year_records, matrix: matrix.counts } }));
