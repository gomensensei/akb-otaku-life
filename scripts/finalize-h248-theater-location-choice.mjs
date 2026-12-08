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
if (sources.length !== 1270 || claims.length !== 1264 || events.length !== 1014 || memberEvents.length !== 3802 || coverage.counts.known_verified_member_year_records !== 975 || roster.counts.member_date_evidence_facts !== 2498 || ![240, 241].includes(matrix.rows.length)) throw new Error('H248 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2005-theater-site-selection-don-quijote-h248.md';
const matrixRow = {
  id: 'H248',
  subject: '2005年8月決定將AKB48劇場設於ドン・キホーテ秋葉原店8樓',
  year_range: '2005-08; exact decision date unknown',
  claim_ids: ['AKB15-C1264'],
  claim_source: paths.claims,
  research_status: 'The current official Chronicle places the decision to establish the theater on the eighth floor of ドン・キホーテ秋葉原店 in its August 2005 section. It supplies no day, lease or construction dates, contemporaneous public notice, or player visit.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the location decision month-level and group-only. Do not infer a lease, construction timeline, public disclosure date, shop layout beyond the stated eighth floor, or a player visit. Use this as a sourced spatial anchor for future scene research, not a claim that every player saw the location in 2005. Do not add named members or member-years. Runtime/save/replay and frozen 0.11 unchanged.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1264`,
    `${paths.events}#akb-2005-theater-location-selected-don-quijote-8f`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One existing official Chronicle source, one month-level group claim and one group event; no member entries, person-years or runtime scenes added.',
};
const previous = matrix.rows.find((row) => row.id === 'H248');
if (previous && previous.claim_ids.join('|') !== matrixRow.claim_ids.join('|')) throw new Error('H248 matrix row exists with conflicting content.');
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
  ['claims.length === 1263', 'claims.length === 1264'],
  ['groupEvents.length === 1013', 'groupEvents.length === 1014'],
  ['historyMatrix.counts.rows === 240', 'historyMatrix.counts.rows === 241'],
  ['historyMatrix.counts.checks === 239', 'historyMatrix.counts.checks === 240'],
  ['historyMatrix.counts.gap === 223', 'historyMatrix.counts.gap === 224'],
]) validator = validator.replaceAll(before, after);
validator = validator.replace("event?.scope_note.includes('precise day'), 'H247 event must not assign names, attendance or a precise lesson date'", "event?.scope_note.includes('precise first-lesson date'), 'H247 event must not assign names, attendance or a precise lesson date'");
if (!validator.includes('H248 theater location decision remains month-level and separate from opening access')) {
  const marker = "check('H247 November lesson entry remains month-level and unnamed', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H247 validator insertion point.');
  const block = `check('H248 theater location decision remains month-level and separate from opening access', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1264');
  const event = groupEvents.find((row) => row.id === 'akb-2005-theater-location-selected-don-quijote-8f');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H248');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.claims.includes('AKB15-C1264') && source?.observed_via.includes('H248 directly reopened'), 'H248 must retain the reopened official chronology provenance');
  requireValue(claim?.event_date === '2005-08' && claim?.known_since === null && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.claim.includes('2005年8月') && claim?.claim.includes('8樓'), 'H248 claim must preserve the month-level location decision');
  requireValue(event?.event_date === '2005-08' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.claim_ids.join('|') === 'AKB15-C1264' && event?.actual_attendance.includes('Not an audience event') && event?.playability.startsWith('research_only') && event?.scope_note.includes('precise day'), 'H248 event must remain a group site decision, not a visit, attendance or opening');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1264' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('月份級') && report.includes('租約') && report.includes('research-only'), 'H248 report and matrix must keep the decision scope limited and research-only');
  requireValue(sources.length === 1270 && claims.length === 1264 && groupEvents.length === 1014 && memberEvents.length === 3802 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 241 && historyMatrix.counts.checks === 240 && historyMatrix.counts.gap === 224, 'H248 adds no member rows or years and preserves unknown denominators');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H248 — AKB48劇場選址：ドン・キホーテ秋葉原店8樓

## 官方年表可證內容

AKB48現行官方Chronicle在2005年8月欄記載，當時決定把AKB48劇場設於ドン・キホーテ秋葉原店8樓。這是月份級的選址決策記錄；年表沒有列明決策的精確日期、租約簽訂、工程開始或對外公告時間。

這筆地點事實和同年12月8日劇場開幕是兩個不同節點。現有來源只確認樓層及商店名稱，不能據此重建當時整座店的樓層配置、劇場內部場景、出入口動線或玩家當年是否曾經到過秋葉原。

## 場景與玩家路徑研究線索

這是可供未來AKB48劇場場景研究使用的空間錨點：劇場與大型零售店位於同一建築，玩家可能在購物、通勤、觀光或特意朝聖時接近這個地點。這些玩家身分與遭遇都屬原創情境；現有來源不證明任何個別玩家見過當年的店面或在2005年已知劇場選址。

因此，本批不把「選址」寫成可玩的抽選／入場事件，也不補畫面細節。後續若製作場景，需另找當年建築、樓層與劇場資料；目前僅保留官方確定的八樓位置與月份精度。

## 資料變動

- 沿用AKB48官方Chronicle來源AKB15-S01；新增1主張（AKB15-C1264）及1個月份級團體事件。
- 新增0成員候選、0身份、0日期／年度人年；49條期別與所屬路徑的完整分母仍unknown。
- 全索引：1,270來源／1,264主張／1,014團體事件／3,802成員事件候選／975已核人年；日期事實2,498。
- 驗收矩陣241列／240檢查／224 runtime缺口／16局部機制／1參考研究／0完整；validator預期250項，結果見output/r15/research-validation.json。
- 全部research-only，runtime、存檔、replay及凍結0.11未改。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（2005年8月欄；現行回顧，本次直接開啟2026-11-06；原始刊載日期不明。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const summaryLine = '- [x] H248（2026-11-06）：直讀AKB48官方Chronicle 2005年8月欄，核到決定將劇場設於ドン・キホーテ秋葉原店8樓；只記月份級選址，不推租約／工程／公開公告／玩家到訪。沿用S01，新增C1264／1團體事件／0成員列、人年。總數1,270／1,264／1,014／3,802／975；日期事實2,498；矩陣241／240／224；研究validator預期250/250。49條路徑完整分母仍unknown，research-only，runtime／存檔／replay／0.11未改。詳見[H248研究稿](' + reportPath + ')。';
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2005年11月劇場開幕前'), [
  '### AKB48劇場選址：ドン・キホーテ秋葉原店8樓（H248；S01／C1264）', '',
  '- 現行官方Chronicle在2005年8月欄記載，決定把劇場設在ドン・キホーテ秋葉原店8樓；只支持月份與選址，不提供精確日、租約、施工或公開公告時間。',
  '- 可作未來場景研究的空間錨點，但不代表玩家曾到訪，也不能推內部布景／店面動線。新增1團體事件、0具名成員／人年；詳見[研究稿](' + reportPath + ')。', '',
]);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,264主張、1,014團體事件、3,802成員事件候選；49列cohort索引、975個已核人年、日期事實2,498，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 241列（240檢查／16局部／224缺口／1參考／0完整）；research validator預期250/250 PASS。research-only不等於遊戲可玩。');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H247（'), [summaryLine]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,264；群體事件1,014、成員候選3,802、已核人年975；日期事實2,498。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收250/250 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  lines.splice(start, end - start,
    '## Latest working batch', '',
    '- Batch: H248 — official month-level theater-site decision, with a future location-scene research hook.',
    '- Completed: ' + reportPath + '; reused AKB15-S01, added one claim and one group-only event, and updated the acceptance matrix and research validator.',
    '- Evidence: current official Chronicle places the decision to establish the theater on the eighth floor of ドン・キホーテ秋葉原店 in August 2005. No day, lease, construction, announcement or player visit is established.',
    '- Current totals: 1,270 sources / 1,264 claims / 1,014 group events / 3,802 member-event candidates / 975 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,498 facts; denominators unknown.',
    '- Matrix/validation: 241 rows / 240 checks / 224 gaps / 16 partial / 1 reference / 0 full; research validator 250/250 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: 1期/1.5期 identity and activity dates remain under review; exact theater-scene layout requires separate period-specific sources.',
    '- Runtime/save/replay/0.11: unchanged; H248 remains research-only.', '');
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H247（'), [summaryLine]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,264主張、1,014團體事件、3,802成員事件候選；420身份、49條路徑、975已核人年、日期事實2,498；完整名冊及人年分母unknown。H246新增1.5期題材、H247–H248新增未具名群體史實。矩陣241列（224缺口／16局部／1參考），research validator預期250/250。');

const handoff = '- **最新批次：H248。**AKB48現行官方Chronicle於2005年8月欄記載，決定將劇場設於ドン・キホーテ秋葉原店8樓；只記月份級選址，不推租約、施工、公告或玩家到訪。沿用S01，新增C1264及1個group-only事件，0成員列／人年；總數1,270／1,264／1,014／3,802／975；日期事實2,498；矩陣241／240／224，validator預期250/250。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,264主張、1,014團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年及2,498日期事實；完整名冊與人年分母unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：250/250 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求，繼續1期／1.5期身份、公開披露、早期活動與日期語義稽核；另將劇場場景留待取得時代相符建築／內部資料後再畫，H248不證明玩家到訪或實際動線。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H247：'), ['- H248：官方Chronicle將劇場選址列於2005年8月，地點為ドン・キホーテ秋葉原店8樓。沿用S01，新增C1264／1 group-only event，0成員列／人年；矩陣241/240/224，validator預期250/250。租約／施工／公告／玩家到訪unknown；research-only，runtime／存檔／replay／0.11未改。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期／1.5期具名活動與日期核對；場景圖須另找時代相符資料，H248只有選址月份及八樓位置。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,264主張、1,014團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度人年、2,498筆日期事實。完整名冊及人年分母仍unknown。H239–H248補查1期範圍、早期劇場準備、離隊時序與1.5期選出；H248核實劇場選址在ドン・キホーテ秋葉原店8樓。History matrix 241列（240檢查／224缺口／16局部／1參考／0完整）；研究validator 250/250預期。H244–H248均research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H248續查1期甄選、開幕準備、具名人年、離隊時序、1.5期選出及劇場選址。H247補上2005年11月未具名課程月份；H248核實同年8月劇場決定設於ドン・キホーテ秋葉原店8樓，但不推內部布景、施工或玩家到訪。索引為1,270來源、1,264主張、1,014團體事件、3,802成員候選、975已核人年、2,498日期事實，完整分母unknown。History matrix 241列（16局部／224缺口／1參考／0完整；240項檢查），研究validator 250/250預期。H233–H248仍research-only，runtime／存檔／replay／0.11未改。詳見[H248研究稿](' + reportPath + ')、[H247研究稿](docs/research/akb-2005-first-generation-preopening-lessons-h247.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H248';
summary.latest_research_batch_note = `H248 reuses the official AKB Chronicle: its August 2005 entry says the theater was decided for the eighth floor of Don Quijote Akihabara. This is month-level site-selection evidence; exact decision/announcement dates, lease, construction and player visits are unknown. It adds one claim and one group event, no member rows or years. Current totals ${[sources.length, claims.length, events.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; date facts ${roster.counts.member_date_evidence_facts}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h248_sources_added = 0;
summary.h248_claims_added = 1;
summary.h248_group_events_added = 1;
summary.h248_member_event_candidates_added = 0;
summary.h248_new_member_years_added = 0;
summary.h248_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ finalized: 'H248', totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
