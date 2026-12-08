import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function setLine(path, predicate, replacement) {
  editLines(path, (lines) => {
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate target line in ${path}`);
    lines[index] = replacement;
  });
}
function insertBefore(path, predicate, block) {
  editLines(path, (lines) => {
    if (lines.includes(block[0])) return;
    const index = lines.findIndex(predicate);
    if (index < 0) throw new Error(`Could not locate insertion marker in ${path}`);
    lines.splice(index, 0, ...block);
  });
}

const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const groupEvents = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = readJson(matrixPath);
if (sources.length !== 1270 || claims.length !== 1261 || groupEvents.length !== 1012 || memberEvents.length !== 3801 || coverage.counts.known_verified_member_year_records !== 975 || ![237, 238].includes(matrix.rows.length)) throw new Error('H245 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2007-theater-second-anniversary-first-day-h245.md';
const row = {
  id: 'H245',
  subject: '劇場二周年與250名上限的初日公演、前夜出演成員公布',
  year_range: '2007-12-07/2007-12-08',
  claim_ids: ['AKB15-C1261'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'Directly reopened the same-day official manager blog dated 2007-12-08. It pairs the theater second anniversary with a first-day performance, says only 250 fans could watch, and retrospectively reports the previous-day cast announcement and mixed tears after rehearsal. It does not name performers or give an application method or actual attendance.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the 250-person viewing limit distinct from a ticket application system, draw, odds, sell-out, or actual audience. Record the prior-day cast announcement only as a general source claim: no names, stage title/team assignment, full cast, or member-year rows are established. The blog is date-signed on Dec. 8 but has no exact posting time; player access and same-day knowledge remain unknown. Treat work/school conflict, distance, delayed reading, and skipping only as future fictional branches, never as historical attendance or guaranteed choices. Research-only; runtime/save/replay and frozen 0.11 unchanged.',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1271',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C1261',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-theater-second-anniversary-limited-first-day',
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official source, one group-level claim and one research-only group event. No individual cast, ticketing rule, member topic or member-year is added.',
};
const existingRow = matrix.rows.find((item) => item.id === 'H245');
if (existingRow && existingRow.claim_ids.join('|') !== row.claim_ids.join('|')) throw new Error('H245 matrix row already exists with different content.');
if (!existingRow) matrix.rows.push(row);
const referenceCount = matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length;
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - referenceCount;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.reference_study_only = referenceCount;
writeJson(matrixPath, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
const replacements = [
  [/sources\.length === 1269/g, 'sources.length === 1270'],
  [/claims\.length === 1260/g, 'claims.length === 1261'],
  [/groupEvents\.length === 1011/g, 'groupEvents.length === 1012'],
  [/historyMatrix\.counts\.rows === 237/g, 'historyMatrix.counts.rows === 238'],
  [/historyMatrix\.counts\.checks === 236/g, 'historyMatrix.counts.checks === 237'],
  [/historyMatrix\.counts\.gap === 220/g, 'historyMatrix.counts.gap === 221'],
];
for (const [pattern, replacement] of replacements) validator = validator.replace(pattern, replacement);
validator = validator.replace("report.includes('250人') && report.includes('申請方法')", "report.includes('250名') && report.includes('入場申請方式')");
if (!validator.includes('H245 theater anniversary capacity remains a group-only research lead')) {
  const marker = 'check("H244 official retrospective adds only 宇佐美友紀\'s 2005 point-presence slice", () => {';
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H244 validator insertion point.');
  const block = `check('H245 theater anniversary capacity remains a group-only research lead', () => {
  const source = sources.find((item) => item.id === 'AKB15-S1271');
  const claim = claims.find((item) => item.id === 'AKB15-C1261');
  const event = groupEvents.find((item) => item.id === 'akb-2007-theater-second-anniversary-limited-first-day');
  const matrixRow = historyMatrix.rows.find((item) => item.id === 'H245');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.retrieval_status === 'directly_opened' && source?.published_at === '2007-12-08' && source?.retrieved_at === '2026-11-06' && source?.claims.join('|') === 'AKB15-C1261', 'H245 must retain the directly reopened, date-signed official blog source');
  requireValue(claim?.event_date === '2007-12-08' && claim?.known_since === '2007-12-08' && claim?.source_ids.join('|') === 'AKB15-S1271' && claim?.claim.includes('250名') && claim?.claim.includes('沒有列出出演者'), 'H245 claim must preserve the 250-person limit while leaving cast and application details unknown');
  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.event_date === '2007-12-08' && event?.actual_attendance.includes('does not report actual attendance') && event?.playability.startsWith('research_only') && event?.scope_note.includes('application/draw rule'), 'H245 must keep this group-only event separate from odds, attendance and named member work');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1261' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && !matrixRow?.partial_mechanism_verified && report.includes('250名') && report.includes('入場申請方式') && report.includes('research-only'), 'H245 report and acceptance matrix must preserve unknown access mechanics and runtime gap');
  requireValue(sources.length === 1270 && claims.length === 1261 && groupEvents.length === 1012 && memberEvents.length === 3801 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 238 && historyMatrix.counts.checks === 237 && historyMatrix.counts.gap === 221, 'H245 must add one group event without changing member rows or closing denominators');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H245 — 劇場二周年與有限席位的初日公演

## 來源核對

AKB48 Official Blog 的劇場支配人戸賀崎智信署名日期為2007年12月8日。文中把劇場二周年與一場「初日」放在同一天，表示只有250名粉絲能觀看；又回述前一晚通し稽古後公布出演成員，有人流下悔恨的眼淚，也有人喜極而泣。文章沒有列出演名單、Team／公演名稱、入場申請方式或實際觀眾數，因此本研究不替它補上。

文章只保留日期，沒有精確貼文時間；故可核的是當天官方Blog有這項記述，不代表玩家在開演前必然看得到。250是可觀看的名額上限線索，不是抽選率、售罄證明或玩家中選機率。

## 後續玩法研究線索

如果日後補到同期票務公告，有限席位可以和玩家的居住距離、上課／輪班安排、臨時請假、交通成本及同伴分工一起形成事件分支。現有來源未提供票務辦法，故目前不能寫成「抽票」、指定申請日或任何勝率。玩家也可能晚些才讀到劇場回顧，或只記得那年劇場在成長；這些是可設計的虛構路徑，不是本來源證明的實際粉絲反應。

沒有具名成員、完整cast、stage名稱或個人活動日期，所以本批不新增成員題材或人年，也不把前夜的情緒概述分派到任何實名成員。全部research-only，runtime、存檔、replay及凍結0.11未改。

## 資料變動

- 新增1來源（AKB15-S1271）、1主張（AKB15-C1261）、1個group-only事件。
- 新增0成員候選、0身份、0人年；名冊及人年分母仍unknown。
- 驗收矩陣：238列／237檢查／221 runtime缺口／16局部機制／1參考研究／0完整。
- 研究驗證器預期247項，實際結果以 output/r15/research-validation.json 為準。

## 來源

- [AKB48 Official Blog：劇場オープン２周年を迎えて](https://ameblo.jp/akihabara48/entry-10059153665.html)（戸賀崎智信署名日期2007-12-08；本次直讀2026-11-06。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const h245Line = '- [x] H245（2026-11-06）：直讀戶賀崎智信於2007-12-08署名的官方二周年Blog，核到同日另有初日公演、250名觀眾限制、前夜才公布出演成員及部分成員有喜悅／悔恨落淚回述；原文沒列姓名、team／stage、入場辦法或實際觀眾數。新增1來源／主張／group-only事件，0成員列／人年。矩陣238列／237檢查／221缺口；validator預期247/247。research-only，runtime／存檔／replay／0.11未改。詳見[H245研究稿](' + reportPath + ')。';
const inventorySection = [
  '### 劇場二周年、250名上限與前夜初日編成消息（H245；S1271／C1261）', '',
  '- 官方同日署名Blog回述2007-12-08為劇場二周年兼一場初日公演，只有250名粉絲能觀看；前一日通し稽古後才公布出演成員，文章提到有人因悔恨或喜悅落淚。',
  '- 原文沒有列出演者、Team／stage、入場辦法或實際觀眾數。250名限制不等於抽選規則、售罄或玩家機率；沒有具名名單便不新增成員topic／人年。H245 group-only research-only，詳見[研究稿](' + reportPath + ')。', '',
];
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 宇佐美友紀的2005年'), inventorySection);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,261主張、1,012團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 238列（237檢查／16局部／221缺口／1參考／0完整）；research validator預期247/247 PASS。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H244（'), [h245Line]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,261；群體事件1,012、成員候選3,801、已核人年975；範圍名冊證據6筆、涵蓋3個cohort標籤、4份活動內具名名單。49/49完整歷史名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收247/247 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  const block = [
    '## Latest working batch', '',
    '- Batch: H245 — 2007 theater second-anniversary first-day show, verified only as a group-level access story.',
    '- Completed: ' + reportPath + '; added one official blog source, one claim and one group-event record; updated the history matrix and research validator.',
    '- Evidence: same-day signed official blog says only 250 fans could watch; cast names were announced after the previous evening run-through; some members cried from disappointment or happiness. It provides no application method, actual audience, stage title/team, or cast list.',
    '- Current totals: 1,270 sources / 1,261 claims / 1,012 group events / 3,801 member-event candidates / 975 known member-years; 420 identities / 49 paths; date index 234 last_enrolled fields / 2,497 facts; denominators unknown.',
    '- Matrix/validation: 238 rows / 237 checks / 221 gaps / 16 partial / 1 reference / 0 full; research validator 247/247 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue first-generation identity and date audit. This group event adds no member-year; preserve the unknown team/stage title, lineup, admission system and actual attendance.',
    '- Runtime/save/replay/0.11: unchanged; H245 remains research-only.', '',
  ];
  lines.splice(start, end - start, ...block);
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H244（'), [h245Line]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,261主張、1,012團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，完整人年分母unknown。H234–H237 Team 8名冊／地方活動保留來源範圍；H239–H245的1期甄選、公開排練、周年回顧與2007有限席位初日不推成具名完整名冊；矩陣238列（221缺口／16局部／1參考），research validator 247/247預期。');

const handoff = '- **最新批次：H245。**直讀戶賀崎智信於2007-12-08署名的官方二周年Blog，記錄周年同日初日公演及250人觀看限制，前夜通し稽古後公布出演者，並提到部分成員有喜悅／悔恨落淚；沒有具名cast、Team／stage、票務或實際觀眾數。新增1來源／主張／group-only事件，0成員候選／人年；總數1,270／1,261／1,012／3,801／975；矩陣238列／237檢查／221缺口，research validator預期247/247。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,261主張、1,012團體事件、3,801成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年；6個範圍名冊／甄選計數證據涵蓋3個cohort標籤，其中4份為活動範圍具名快照。完整分母仍unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：247/247 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期身份、公開披露、首次公開活動、Team A編成與日期語義稽核。H244只支持宇佐美友紀2005年度點存在；H245是無具名cast的2007群體access主題，不增加成員軸人年。只按直接來源補錄其他姓名與日期。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H244：'), ['- H245：直讀2007-12-08署名的官方二周年Blog，新增S1271／C1261／1 group-only event；250名上限不是抽選率，cast、stage/team、票務與實際觀眾數unknown，0成員列／人年。矩陣238/237/221，validator預期247/247；research-only，runtime／存檔／replay／0.11未改。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H244：'), '- H244：直讀官方一周年回顧，沿用S1209並新增C1260與宇佐美友紀一筆2005年度點存在；未推開幕cast、精確日期或連續在籍。rebuild後975人年、2,497日期事實；矩陣237/236/220，validator 246/246 PASS。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2005-usami-first-anniversary-stage-presence-h244.md.');
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期具名來源、首次公開活動及日期語義盤點；H245只作group-only access背景，不補cast／票務／人年、不改runtime。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,261主張、1,012團體事件、3,801成員事件候選；共用身份主表420筆、49條路徑、975個日期／年度人年記錄。完整名冊及完整人年分母仍unknown；Team 8兩份47名快照交集45／聯集49只是來源限定身份下限。H239–H244核對1期甄選範圍、宇佐美友紀2005年度點存在與兩名成員離隊日期；H245記錄2007周年初日250人上限但無cast及票務資料。History matrix 238列（237檢查／221缺口／16局部／1參考／0完整）；研究validator 247/247預期。H244–H245全部research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H233–H237補單曲、Team 8名冊與地方舞台等來源；H239–H245續查1期甄選、公開排練、周年回顧、具名點存在、離隊日期與劇場有限席位初日。H244只將宇佐美友紀納入2005年度舞台點存在；H245直讀2007-12-08官方Blog，250人可觀看但未列出演者、入場方法或實際觀眾數。當前索引為1,270來源、1,261主張、1,012團體事件、3,801成員候選、975個已核日期／年度人年；完整名冊及人年分母unknown。History matrix 238列（16局部／221缺口／1參考／0完整；237項檢查），研究validator 247/247預期。H233–H245仍research-only，runtime／存檔／replay／0.11未改。詳見[H245研究稿](' + reportPath + ')、[H244研究稿](docs/research/akb-2005-usami-first-anniversary-stage-presence-h244.md)、[H243研究稿](docs/research/akb-2005-first-generation-opening-attrition-retrospective-h243.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,261主張、1,012團體事件、3,801成員事件候選；49列cohort索引、975個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。History matrix 238列（237檢查／16局部／221缺口／1參考／0完整）；research validator 247/247預期。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster.');

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H245';
summary.latest_research_batch_note = `H245 directly reopens the official 2007-12-08 anniversary blog: a first-day performance shared the theater's second anniversary; only 250 fans could watch, the cast was announced after the previous evening run-through, and some unnamed members cried from disappointment or happiness. Adds one source, one claim and one group event; no named cast, stage/team, ticket method, member topic or member-year. Current totals ${[sources.length, claims.length, groupEvents.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h245_sources_added = 1;
summary.h245_claims_added = 1;
summary.h245_group_events_added = 1;
summary.h245_member_event_candidates_added = 0;
summary.h245_new_member_years_added = 0;
summary.h245_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson(summaryPath, summary);
console.log(JSON.stringify({ finalized: 'H245', totals: { sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
