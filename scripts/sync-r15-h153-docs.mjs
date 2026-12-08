import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value.replace(/\n*$/, '\n'), 'utf8');
const lines = (path) => readText(path).split(/\r?\n/);
const save = (path, rows) => writeText(path, rows.join('\n'));
function replacePrefix(rows, prefix, value) {
  const index = rows.findIndex((line) => line.startsWith(prefix));
  if (index < 0) throw new Error(`Missing row ${prefix}`);
  rows[index] = value;
}
function upsertAfter(rows, anchorPrefix, markerPrefix, value) {
  const old = rows.findIndex((line) => line.startsWith(markerPrefix));
  if (old >= 0) rows.splice(old, 1);
  const anchor = rows.findIndex((line) => line.startsWith(anchorPrefix));
  if (anchor < 0) throw new Error(`Missing anchor ${anchorPrefix}`);
  rows.splice(anchor + 1, 0, value, '');
}
function upsertSectionAfterHeading(path, anchorHeading, newHeading, body) {
  const rows = lines(path);
  const old = rows.indexOf(newHeading);
  if (old >= 0) {
    let end = rows.findIndex((line, index) => index > old && line.startsWith('### '));
    if (end < 0) end = rows.length;
    rows.splice(old, end - old);
  }
  const anchor = rows.indexOf(anchorHeading);
  if (anchor < 0) throw new Error(`Missing ${anchorHeading}`);
  let end = rows.findIndex((line, index) => index > anchor && line.startsWith('### '));
  if (end < 0) end = rows.length;
  rows.splice(end, 0, '', newHeading, '', ...body.trim().split(/\r?\n/), '');
  save(path, rows);
}

const pack = 'data/research/2026-10-25-akb-milestones';
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const groupEvents = read(`${pack}/events.json`);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const validation = read('output/r15/research-validation.json');
const applied = read('output/r15-h153-apply-summary.json');
if (validation.failed !== 0 || validation.counts.sources !== sources.length || validation.counts.claims !== claims.length) throw new Error('Refusing to sync H153 before the research validator passes on the current data');
if (coverage.counts.verified_member_year_denominator !== null) throw new Error('Unexpected known full member-year denominator');

const totals = `${sources.length}來源、${claims.length}主張、${groupEvents.length}團體事件、${coverage.counts.source_member_event_candidate_rows}成員事件候選；${coverage.counts.unique_member_identity_records}個身份／候選記錄、${coverage.counts.known_verified_member_year_records}個已核人年、${coverage.counts.unified_member_cohort_rows}列cohort索引；完整名冊與人年分母unknown。`;
const matrixLine = `History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。`;
const h153 = '- H153（2026-10-28）：追查KANSAI白書第5／21集播後與正式回看、KawaiianTV停播後存檔，以及FM GUNMA《STAY TUNED!》2017期號。第5集僅找到與官方預告相符的第三方粉絲目錄標記，沒有節目方播後報告；嵌入影片未開啟。第21集仍是官方搜尋索引預告。KawaiianTV官方索引記錄2019-11-30服務終止，後續Niconico可見清單列若干NMB節目但無KANSAI白書；這不是其他平台從未存檔的證明。FM GUNMA現行頁只列過去一年，2017指南刊行與否仍未知。新增4來源／4主張／2團體事件，0成員事件／人年；成員個人收看、實際播出、地域資格與正式回看仍unknown。全部research-only，runtime／存檔／replay與0.11凍結未改。詳見[H153研究稿](docs/research/akb-2017-media-archive-followup-h153.md)。';
const nextTask = '- [ ] 續查2017年Team 8地方媒體的另一個具正式播後紀錄的電視／廣播題材，補出可供不同入坑年代與地域共用的團體事件；避免重複把已查無節目方播後資料的第5／21集標成已播，並保留成員個人接觸未知。';

const progress = lines('PROGRESS.md');
upsertAfter(progress, '- H152（2026-10-28）', '- H153（2026-10-28）', h153);
replacePrefix(progress, '- R15累積pack：', '- R15累積pack：' + totals + ' H153新增4來源／4主張／2團體事件，沒有新增成員列或人年。');
replacePrefix(progress, '- History matrix ', '- ' + matrixLine + ' H153為research-only。');
replacePrefix(progress, '- R15當前可重跑資料整理：', '- R15當前可重跑資料整理：node scripts/apply-akb-2017-regional-archive-followup-h153.mjs、node scripts/validate-r15-research.mjs及node scripts/sync-r15-h153-docs.mjs；H153 research-only，未重建member-year coverage。');
replacePrefix(progress, '- [ ] 續查2017年Team 8地方媒體', nextTask);
replacePrefix(progress, '- 研究資料驗收 **', `- 研究資料驗收 **${validation.passed}/${validation.passed + validation.failed} PASS**（研究資料、驗收矩陣與0.11凍結雜湊；不代表遊戲可玩）。`);
save('PROGRESS.md', progress);

const tasks = lines('TASKS.md');
upsertAfter(tasks, '- [x] 研究2017年Team 8栃木、和歌山', '- [x] 追查KANSAI白書第5／21集播後', '- [x] ' + h153.slice('- H153（2026-10-28）：'.length));
replacePrefix(tasks, '- [x] 最新總數', '- [x] 最新總數' + totals + ' H153新增4來源／4主張／2團體事件，新增0個成員事件列及0個人年；分母unknown。');
replacePrefix(tasks, '- [x] History matrix ', '- [x] ' + matrixLine);
save('TASKS.md', tasks);

const handoff = lines('CODEX_HANDOFF.md');
upsertAfter(handoff, '- H152（2026-10-28）', '- H153（2026-10-28）', h153);
replacePrefix(handoff, '- 最新pack：', '- 最新pack：' + totals + ' runtime仍沿用0.11凍結的36筆成員；H153只改來源、主張、團體事件和交接文件。');
replacePrefix(handoff, '- History matrix ', '- ' + matrixLine + ' H153為research-only。');
replacePrefix(handoff, '- 最近重跑的命令：', `- 最近重跑的命令：H153 apply（${applied.sources_added}來源／${applied.claims_added}主張／${applied.group_events_added}團體事件／0成員列／0人年）、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；沒有重建member-year coverage，未跑build、遊戲或browser測試。`);
replacePrefix(handoff, '2. H69–', '2. H69–H153已研究至2017年Team 8地方媒體。H153只找到第5集的第三方目錄線索，沒有節目方播後確認；第21集仍為預告。KawaiianTV後續官方索引列出部分Niconico存檔但未列KANSAI白書，不能推斷其他平台均無存檔；FM GUNMA現行頁只列一年期號，2017刊行狀態仍未知。下一步找另一個具正式播後紀錄的地方電視／電台題材。');
save('CODEX_HANDOFF.md', handoff);

const debug = lines('DEBUG_HANDOFF.md');
upsertAfter(debug, '- H152（2026-10-28）', '- H153（2026-10-28）', h153);
replacePrefix(debug, '- 最新研究pack：', '- 最新研究pack：' + totals + ' runtime仍沿用0.11凍結；H153新增的第5集來源是第三方目錄線索，沒有節目方播後確認，0成員列／0人年。');
replacePrefix(debug, '- History matrix ', '- ' + matrixLine + ' H153為research-only。');
replacePrefix(debug, '- 最近重跑的命令：', `- 最近重跑的命令：H153 apply、research validator ${validation.passed}/${validation.passed + validation.failed} PASS；沒有重建member-year coverage，未跑build、遊戲、browser或runtime測試。`);
replacePrefix(debug, '- 下一步：續查2017', '- 下一步：' + nextTask.slice('- [ ] '.length));
save('DEBUG_HANDOFF.md', debug);

const readme = lines('README.md');
replacePrefix(readme, '> 研究狀態：', '> 研究狀態：R15累積' + totals + ' H153追查KANSAI白書回看與FM GUNMA期號，新增4來源／4主張／2團體事件，沒有新增成員事件或人年；目前仍全為research-only，未接runtime／存檔。');
replacePrefix(readme, '研究資料更新至', `研究資料更新至2026-10-28，歷史事件資料截止2026-10-23；H153新增4來源／4主張／2團體事件、0成員列及0人年。KANSAI白書第5集只有第三方目錄線索，第21集仍只有官方預告；KawaiianTV官方Niconico可見清單沒有列KANSAI白書，但其他平台與早期回看未知。FM GUNMA現行頁只列過去一年，2017刊物刊行與否仍unknown。已核人年${coverage.counts.known_verified_member_year_records}、完整分母unknown。研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料、矩陣與0.11凍結雜湊；非遊戲實玩驗收）。詳見[H153研究稿](docs/research/akb-2017-media-archive-followup-h153.md)、[成員年度統一矩陣](docs/research/akb-member-generation-coverage.md)、[研究驗收矩陣](config/qa/history-interaction-matrix.json)及[當前交接](CODEX_HANDOFF.md)。`);
save('README.md', readme);

const inventory = lines('SOURCE_INVENTORY.md');
inventory[0] = inventory[0].replace('(2026-10-27)', '(2026-10-28)');
replacePrefix(inventory, '此索引為R15累積來源及早期AKB48史實研究。最新資料：', `此索引為R15累積來源及早期AKB48史實研究。最新資料：${totals} 探索姓名不是完整roster。H34／H97及H56–H153涵蓋劇場與成員活動、投票／握手、節目歌曲、紅白、海外與地域媒體、早期招募、舞台票務、地方旅行、姐妹團、媒體宣傳、戶外演出、武道館加場、粉絲絆隊、握手會安全流程及Team 8巡演、地方舞台、周年、合宿、地方冠名節目、CBC電台、地方媒體與存檔邊界。來源不足時共享團體題材或保留缺口。History matrix ${matrix.counts.rows}列（${matrix.counts.partial_mechanism}局部／${matrix.counts.gap}缺口／${matrix.counts.reference_study_only}參考／${matrix.counts.fully_verified_contracts}完整；計數欄${matrix.counts.checks}），研究validator ${validation.passed}/${validation.passed + validation.failed} PASS（研究資料引用、矩陣與0.11凍結雜湊；不代表runtime或遊戲實玩）。來源只存metadata與自寫摘要，不鏡像文章、歌詞、圖片或影片。`);
save('SOURCE_INVENTORY.md', inventory);
upsertSectionAfterHeading('SOURCE_INVENTORY.md', '### 2017年Team 8栃木、和歌山與群馬地方媒體（H152；S859–S866／C858–C865）', '### 2017–2019年KANSAI白書播後目錄與正式回看查核（H153；S867–S870／C866–C869）', `- [Team 8官方第5集頁](https://www.akb48team8.jp/news/kansai/20170426-657585409789699.php)只作播前預告；一個[5月2日第三方粉絲目錄](https://akb48g-release.blog.jp/archives/15170631.html)把5月1日列為播出日、名單與官方相符，但沒有節目方播後報告，嵌入影片未開啟。
- [Team 8官方第21集索引](https://www.akb48team8.jp/news/kansai/20171208-525169501671789.php)仍是12月11日播前預告，直連cache miss。KawaiianTV官方服務公告索引記錄2019-11-30終止；後續官方Niconico可見節目清單未列KANSAI白書，但不能推論其他平台完全沒有回看。
- [FM GUNMA官方回顧頁](https://www.fmgunma.com/stay-tuned/)於2026-10-28查看只列過去一年期號，2017期號未顯示。這不是清水麻璃亜訪談未刊的證據；其他紙本及網頁副本仍unknown。
- 新增4來源／4主張／2團體事件，0成員列／0人年；第5集播出、兩集回看、地域收視、視聽條件及2017指南成刊仍待核。全部research-only，詳見[H153研究稿](docs/research/akb-2017-media-archive-followup-h153.md)。`);

const summary = read('output/r15-summary.json');
summary.date = '2026-10-28';
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = groupEvents.length;
summary.member_event_candidates = coverage.counts.source_member_event_candidate_rows;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_gaps = matrix.counts.gap;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
Object.assign(summary.implementation, {
  source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: groupEvents.length,
  early_member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  history_matrix_checks: matrix.counts.checks, history_matrix_rows: matrix.counts.rows,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_gaps: matrix.counts.gap,
  history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: 'H153: 2017 KANSAI白書 secondary catalogue lead, KawaiianTV closure/archive scope, and current FM GUNMA one-year back-number snapshot; research-only',
  latest_batch_sources_added: applied.sources_added, latest_batch_claims_added: applied.claims_added,
  latest_batch_group_events_added: applied.group_events_added, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_rows_counted: 0, latest_batch_member_years_added: 0, latest_batch_member_year_names: [],
});
summary.latest_research_batch = {
  id: 'H153', date: '2026-10-28', research_only: true, runtime_changed: false,
  sources_added: applied.sources_added, claims_added: applied.claims_added,
  group_events_added: applied.group_events_added, member_event_rows_added: 0,
  counted_activity_topics: 0, scheduled_only_member_candidates: 0, member_years_added: 0,
  member_year_names_added: [], verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2017-media-archive-followup-h153.md',
};
writeText('output/r15-summary.json', JSON.stringify(summary, null, 2));
writeText('output/r15-h153-sync-summary.json', JSON.stringify({
  batch: 'H153', sources: sources.length, claims: claims.length, group_events: groupEvents.length,
  member_event_candidates: coverage.counts.source_member_event_candidate_rows,
  identities: coverage.counts.unique_member_identity_records, member_years: coverage.counts.known_verified_member_year_records,
  member_years_added: 0, denominator: null, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks,
  matrix_partial: matrix.counts.partial_mechanism, matrix_gaps: matrix.counts.gap,
  validator_passed: validation.passed, validator_failed: validation.failed,
  documents_updated: ['PROGRESS.md','TASKS.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md','SOURCE_INVENTORY.md','output/r15-summary.json'],
  research_only: true, runtime_changed: false,
}, null, 2));
console.log(JSON.stringify({batch:'H153',sources:sources.length,claims:claims.length,group_events:groupEvents.length,member_rows:coverage.counts.source_member_event_candidate_rows,member_years:coverage.counts.known_verified_member_year_records,matrix:matrix.counts,validator:`${validation.passed}/${validation.passed+validation.failed} PASS`}));
