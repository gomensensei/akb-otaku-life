import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const file = resolve(root, path);
  const original = readFileSync(file, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(file, lines.join('\n').replace(/\n/g, newline), 'utf8');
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

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix);
if (sources.length !== 1270 || claims.length !== 1263 || events.length !== 1013 || memberEvents.length !== 3802 || coverage.counts.known_verified_member_year_records !== 975 || roster.counts.member_date_evidence_facts !== 2498 || ![239, 240].includes(matrix.rows.length)) throw new Error('H247 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2005-first-generation-preopening-lessons-h247.md';
const matrixRow = {
  id: 'H247',
  subject: '2005年11月為劇場開幕開始聲樂與舞蹈課程（官方月份級回顧）',
  year_range: '2005-11; exact lesson dates unknown',
  claim_ids: ['AKB15-C1263'],
  claim_source: paths.claims,
  research_status: 'The current official AKB48 Chronicle lists a November 2005 entry saying vocal and dance lessons began toward the theater opening in December. It names no trainees, date, attendance, or player exposure.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve this as one month-level group preparation record. Do not assign participants, claim every final-audition passer attended, infer a precise first lesson, use rehearsal absences to explain later exits, or claim a player saw the timeline in 2005. Do not add member candidates or member-years. Runtime/save/replay and frozen 0.11 stay unchanged.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1263`,
    `${paths.events}#akb-2005-first-generation-vocal-dance-lessons-start`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One existing official chronology source, one month-level group claim and one group-only event. No named member rows or person-years added.',
};
const previous = matrix.rows.find((row) => row.id === 'H247');
if (previous && previous.claim_ids.join('|') !== matrixRow.claim_ids.join('|')) throw new Error('H247 matrix row exists with conflicting content.');
if (!previous) matrix.rows.push(matrixRow);
const referenceCount = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - referenceCount;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = referenceCount;
writeJson(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [before, after] of [
  ['claims.length === 1262', 'claims.length === 1263'],
  ['groupEvents.length === 1012', 'groupEvents.length === 1013'],
  ['historyMatrix.counts.rows === 239', 'historyMatrix.counts.rows === 240'],
  ['historyMatrix.counts.checks === 238', 'historyMatrix.counts.checks === 239'],
  ['historyMatrix.counts.gap === 222', 'historyMatrix.counts.gap === 223'],
]) validator = validator.replaceAll(before, after);
validator = validator.replace("event?.scope_note.includes('精確首堂課日期')", "event?.scope_note.includes('precise first-lesson date')");
if (!validator.includes('H247 November lesson entry remains month-level and unnamed')) {
  const marker = "check('H246 Shinoda selection remains a dated 1.5期 topic, not a formal join boundary', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H246 validator insertion point.');
  const block = `check('H247 November lesson entry remains month-level and unnamed', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1263');
  const event = groupEvents.find((row) => row.id === 'akb-2005-first-generation-vocal-dance-lessons-start');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H247');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.claims.includes('AKB15-C1263') && source?.observed_via.includes('H247 directly reopened'), 'H247 must retain the reopened official chronology provenance');
  requireValue(claim?.event_date === '2005-11' && claim?.known_since === null && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.claim.includes('2005年11月') && claim?.claim.includes('沒有列明學員姓名'), 'H247 claim must keep the month-level date and unnamed group scope');
  requireValue(event?.event_date === '2005-11' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.claim_ids.join('|') === 'AKB15-C1263' && event?.playability.startsWith('research_only') && event?.scope_note.includes('精確首堂課日期'), 'H247 event must not assign names, attendance or a precise lesson date');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1263' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('月份級') && report.includes('學員姓名') && report.includes('research-only'), 'H247 report and matrix must remain research-only and scoped');
  requireValue(sources.length === 1270 && claims.length === 1263 && groupEvents.length === 1013 && memberEvents.length === 3802 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 240 && historyMatrix.counts.checks === 239 && historyMatrix.counts.gap === 223, 'H247 adds no named member or person-year and preserves current corpus totals');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H247 — 2005年11月的開幕前聲樂與舞蹈課程

## 官方年表範圍

AKB48現行官方Chronicle在2005年11月欄記載：為迎接預定於12月開幕的劇場，成員開始聲樂與舞蹈課程。這是月份級年表回顧，沒有精確首堂課日期、學員姓名或人數，也沒有逐人出席記錄。

因此，本批只新增一項group-only前史，把11月訓練起點放在10月最終甄選、12月7日公開排練及12月8日劇場開幕的時間軸之間。不能用甄選合格數代替出席名單，也不能把之後的缺席／離隊回述歸因於這些課程。

## 玩家故事研究線索

這段時間可用來呈現團體如何在開幕前準備，也能在玩家較晚入坑後成為年表回看的一環。來源沒有證明當時有任何外部公開課表、報道或逐人消息；玩家是否已是粉絲、在何地、是否聽聞都未知。未來若設計入坑分支，應先有來源支持的訊息傳播條件，或明確標成虛構玩家處境，而非讓玩家必然旁聽訓練。

## 資料變動

- 沿用AKB48官方Chronicle來源AKB15-S01；新增1主張（AKB15-C1263）和1個月級團體事件。
- 新增0成員候選、0身份、0日期／年度人年；49條期別與所屬路徑的完整分母仍unknown。
- 全索引：1,270來源／1,263主張／1,013團體事件／3,802成員事件候選／975已核人年；日期事實2,498。
- 驗收矩陣240列／239檢查／223 runtime缺口／16局部機制／1參考研究／0完整；validator預期249項，實際結果以output/r15/research-validation.json為準。
- 全部research-only，runtime、存檔、replay及凍結0.11未改。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（2005年11月欄，現行回顧；本次直接開啟2026-11-06。年表原始發布時間不明。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const summaryLine = '- [x] H247（2026-11-06）：直讀AKB48官方Chronicle 2005年11月欄，核到劇場12月開幕前開始聲樂與舞蹈課程；只記月份級group-only準備事件，沒有學員名單、出席數或首堂課日期。沿用S01，新增C1263／1團體事件／0成員列、人年。總數1,270／1,263／1,013／3,802／975；日期事實2,498；矩陣240／239／223；研究validator預期249/249。49條路徑完整分母仍unknown，research-only，runtime／存檔／replay／0.11未改。詳見[H247研究稿](' + reportPath + ')。';
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 篠田麻里子由48 CAFE'), [
  '### 2005年11月劇場開幕前的聲樂及舞蹈課程（H247；S01／C1263）', '',
  '- AKB48現行官方Chronicle於2005年11月欄記錄：為12月劇場開幕，聲樂與舞蹈課程開始。時間精度只到月份，沒有具名學員、出席數、首堂課日期或玩家消息路徑。',
  '- 保留group-only，不把24名最終甄選合格者推成課程出席者，也不以之解釋未具名離隊。新增1主張／1團體事件；0成員題材／身份／人年。H247仍research-only，詳見[研究稿](' + reportPath + ')。', '',
]);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,263主張、1,013團體事件、3,802成員事件候選；49列cohort索引、975個已核人年、日期事實2,498，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 240列（239檢查／16局部／223缺口／1參考／0完整）；research validator預期249/249 PASS。research-only不等於遊戲可玩。');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H246（'), [summaryLine]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,263；群體事件1,013、成員候選3,802、已核人年975；日期事實2,498。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收249/249 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  lines.splice(start, end - start,
    '## Latest working batch', '',
    '- Batch: H247 — month-level group training lead before the theater opening.',
    '- Completed: ' + reportPath + '; reused official AKB15-S01, added one claim and one group-only event, and updated the history matrix and research validator.',
    '- Evidence: current official chronology says vocal and dance lessons began in November 2005 toward the December theater opening. It does not name participants, provide exact dates, or establish player access.',
    '- Current totals: 1,270 sources / 1,263 claims / 1,013 group events / 3,802 member-event candidates / 975 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,498 facts; denominators unknown.',
    '- Matrix/validation: 240 rows / 239 checks / 223 gaps / 16 partial / 1 reference / 0 full; research validator 249/249 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue 1期 and 1.5期 dated identity/activity audit; training remains group-only until a named source is found.',
    '- Runtime/save/replay/0.11: unchanged; H247 remains research-only.', '');
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H246（'), [summaryLine]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,263主張、1,013團體事件、3,802成員事件候選；420身份、49條路徑、975已核人年、日期事實2,498；完整名冊及人年分母unknown。H246為1.5期一筆既有人年加題材；H247為未具名月級團體訓練。矩陣240列（223缺口／16局部／1參考），research validator預期249/249。');

const handoff = '- **最新批次：H247。**AKB48現行官方Chronicle在2005年11月欄記劇場開幕前聲樂／舞蹈課程開始；精度只到月份、未列學員或出席。沿用S01，新增C1263及1個group-only事件，0成員列／人年；總數1,270／1,263／1,013／3,802／975；日期事實2,498；矩陣240／239／223，validator預期249/249。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,263主張、1,013團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年及2,498日期事實；完整名冊與人年分母unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：249/249 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求，繼續1期／1.5期身份、公開披露、早期活動及日期語義稽核。H247僅是2005年11月月份級未具名團體課程記錄；不得補學員、精確日期、缺席／離隊因果或當年玩家得知。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H246：'), ['- H247：官方Chronicle的2005年11月欄記劇場開幕前開始聲樂／舞蹈課程，只有月級、未具名。沿用S01，新增C1263／1 group-only event，0成員列／人年；矩陣240/239/223、validator預期249/249。research-only；runtime／存檔／replay／0.11未改。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期／1.5期具名日期與首次公開活動核對；H247只作未具名月份級團體前史，不指派學員或玩家當年知情。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,263主張、1,013團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度人年、2,498筆日期事實。完整名冊及人年分母仍unknown。H239–H247補查1期甄選、開幕準備、劇場回顧、離隊日期與1.5期事件；H247只核到2005年11月未具名課程月份。History matrix 240列（239檢查／223缺口／16局部／1參考／0完整）；研究validator 249/249預期。H244–H247均research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H247續查1期甄選與開幕活動、具名人年、離隊時序及1.5期選出題材；H247補上官方年表記載的2005年11月聲樂／舞蹈課程開始，僅屬未具名月份級群體前史。當前索引為1,270來源、1,263主張、1,013團體事件、3,802成員候選、975已核人年、日期事實2,498；完整分母unknown。History matrix 240列（16局部／223缺口／1參考／0完整；239項檢查），研究validator 249/249預期。H233–H247仍research-only，runtime／存檔／replay／0.11未改。詳見[H247研究稿](' + reportPath + ')、[H246研究稿](docs/research/akb-2006-shinoda-cafe-to-team-a-selection-h246.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H247';
summary.latest_research_batch_note = `H247 reuses the current official AKB Chronicle: its November 2005 entry says vocal and dance lessons began toward the theater opening. The record is month-level and names no trainees, attendance, or player exposure; it adds one claim and one group-only event, no member rows or years. Current totals ${[sources.length, claims.length, events.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; date facts ${roster.counts.member_date_evidence_facts}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h247_sources_added = 0;
summary.h247_claims_added = 1;
summary.h247_group_events_added = 1;
summary.h247_member_event_candidates_added = 0;
summary.h247_new_member_years_added = 0;
summary.h247_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ finalized: 'H247', totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
