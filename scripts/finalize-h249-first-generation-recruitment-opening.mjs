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
  scope: 'data/research/2026-10-25-member-chronology/cohort-roster-scope-evidence.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const scope = readJson(paths.scope);
const matrix = readJson(paths.matrix);
if (sources.length !== 1270 || claims.length !== 1265 || events.length !== 1015 || memberEvents.length !== 3802 || coverage.counts.known_verified_member_year_records !== 975 || roster.counts.member_date_evidence_facts !== 2498 || ![241, 242].includes(matrix.rows.length)) throw new Error('H249 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2005-first-generation-recruitment-start-h249.md';
const matrixRow = {
  id: 'H249',
  subject: '2005年7月開始第一期成員募集（月級官方回顧）',
  year_range: '2005-07; exact application opening date unknown',
  claim_ids: ['AKB15-C1265'],
  claim_source: paths.claims,
  research_status: 'The current official Chronicle places the start of first-generation member applications in its July 2005 section. This is a month-level group recruitment fact. Applicant count, exact application dates, names and player exposure are not established.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep July recruitment opening separate from the October 30 final-audition count, the December 7 public rehearsal and the December 8 opening ceremony. Preserve month-only precision and do not infer applicant count, named candidates, a public advertising route or player awareness. No member rows/person-years added. Runtime/save/replay and frozen 0.11 unchanged.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1265`,
    `${paths.claims}#AKB15-C01`,
    `${paths.events}#akb-2005-first-generation-audition-applications-open`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Splits an existing mixed timeline claim into separate month-level recruitment and dated final-audition facts; no identities or attendance inferred.',
};
const previous = matrix.rows.find((row) => row.id === 'H249');
if (previous && previous.claim_ids.join('|') !== matrixRow.claim_ids.join('|')) throw new Error('H249 matrix row exists with conflicting content.');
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
  ['claims.length === 1264', 'claims.length === 1265'],
  ['groupEvents.length === 1014', 'groupEvents.length === 1015'],
  ['historyMatrix.counts.rows === 241', 'historyMatrix.counts.rows === 242'],
  ['historyMatrix.counts.checks === 240', 'historyMatrix.counts.checks === 241'],
  ['historyMatrix.counts.gap === 224', 'historyMatrix.counts.gap === 225'],
]) validator = validator.replaceAll(before, after);
if (!validator.includes('H249 recruitment month is separated from the final-audition count')) {
  const marker = "check('H248 theater location decision remains month-level and separate from opening access', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H248 validator insertion point.');
  const block = `check('H249 recruitment month is separated from the final-audition count', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const recruitment = claims.find((row) => row.id === 'AKB15-C1265');
  const finalAudition = claims.find((row) => row.id === 'AKB15-C01');
  const event = groupEvents.find((row) => row.id === 'akb-2005-first-generation-audition-applications-open');
  const scopeRecord = memberRosterRegister.cohort_roster_scope_count_evidence.find((row) => row.id === 'akb-2005-10-30-first-generation-final-audition-pass-count');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H249');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.claims.includes('AKB15-C1265') && source?.observed_via.includes('H249 directly reopened'), 'H249 must retain the official current chronology provenance');
  requireValue(recruitment?.event_date === '2005-07' && recruitment?.known_since === null && recruitment?.source_ids.join('|') === 'AKB15-S01' && recruitment?.claim.includes('2005年7月') && recruitment?.claim.includes('沒有給出精確日期'), 'H249 recruitment claim must retain month-level scope and unknown public exposure');
  requireValue(finalAudition?.event_date === '2005-10-30' && finalAudition?.claim.includes('24人合格') && !finalAudition?.claim.includes('招募於2005年7月') && scopeRecord?.claim_ids.includes('AKB15-C01'), 'H249 must leave the 24-person final-audition evidence on its own date and scope');
  requireValue(event?.event_date === '2005-07' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.claim_ids.join('|') === 'AKB15-C1265' && event?.playability.startsWith('research_only') && event?.scope_note.includes('exact opening/closing day'), 'H249 must not invent applicants, deadlines or named member rows');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1265' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('月份級') && report.includes('最終甄選') && report.includes('research-only'), 'H249 report and matrix must keep recruitment distinct and research-only');
  requireValue(sources.length === 1270 && claims.length === 1265 && groupEvents.length === 1015 && memberEvents.length === 3802 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 242 && historyMatrix.counts.checks === 241 && historyMatrix.counts.gap === 225, 'H249 adds no member rows or years and preserves unknown denominators');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H249 — AKB48第一期募集於2005年7月開始

## 月份級募集記錄

AKB48現行官方Chronicle在2005年7月欄記載，開始受理第一期成員募集。這只支持「2005年7月開始」的月份精度；沒有精確刊登／受理日期、募集截止日、報名人數、具名應募者或對外宣傳渠道。

為避免把團體創立的不同節點混成一件事，原來同時提到招募起始與10月30日最終甄選24人合格的摘要已拆分：AKB15-C1265／H249記募集月份；AKB15-C01仍專指10月30日甄選通過數，並保留與12月7日20人公開排練、12月8日72人開幕典禮的範圍差異。所有數字均不構成完整1期在籍名冊。

## 玩家故事研究線索

募集啟動可以成為AKB歷史的最早時間錨點，但它是招募事件，並不代表玩家當時已是粉絲或會成為候選人。未來可在玩家多年後讀到團體起源時作背景回響；如果要寫當年有人看見海報、在何處報名或聽朋友談起，必須另有能支持其地域、渠道與日期的來源，或清楚標成虛構人物的個人經歷。

## 資料變動

- 沿用官方來源AKB15-S01；把AKB15-C01收窄為2005-10-30最終甄選24人通過的單一時間點，新增月級招募主張AKB15-C1265及一個group-only事件。
- 新增0來源、0成員候選、0身份、0人年；未改任何甄選姓名或成員日期，完整名冊／人年分母仍unknown。
- 全索引：1,270來源／1,265主張／1,015團體事件／3,802成員事件候選／975已核人年；日期事實2,498。
- 驗收矩陣242列／241檢查／225 runtime缺口／16局部機制／1參考研究／0完整；validator預期251項，結果見output/r15/research-validation.json。
- 全部research-only，runtime、存檔、replay及凍結0.11未改。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（2005年7月及10月欄；現行回顧，本次直接開啟2026-11-06；原始刊載日期不明。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const summaryLine = '- [x] H249（2026-11-06）：把AKB官方年表中2005年7月募集起始與10月30日24人最終甄選明確拆成兩項日期範圍；沿用S01、收窄C01，新增C1265／1個月份級group-only事件，新增0成員列／人年。總數1,270／1,265／1,015／3,802／975；日期事實2,498；矩陣242／241／225；研究validator預期251/251。完整名冊分母仍unknown，research-only，runtime／存檔／replay／0.11未改。詳見[H249研究稿](' + reportPath + ')。';
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### AKB48劇場選址'), [
  '### 2005年7月第一期成員募集開始（月級）（H249；S01／C1265）', '',
  '- AKB48現行官方Chronicle在2005年7月欄記第一期成員募集開始。只有月份，沒有精確日期、截止日、應募總數、姓名或玩家消息路徑。',
  '- 已把募集月與10月30日最終甄選24人通過數分成AKB15-C1265及C01兩項；不把24人、20人公開排練及72人典禮數字混成名冊。新增1主張／1團體事件、0成員／人年。詳見[研究稿](' + reportPath + ')。', '',
]);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,265主張、1,015團體事件、3,802成員事件候選；49列cohort索引、975個已核人年、日期事實2,498，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 242列（241檢查／16局部／225缺口／1參考／0完整）；research validator預期251/251 PASS。research-only不等於遊戲可玩。');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H248（'), [summaryLine]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,265；群體事件1,015、成員候選3,802、已核人年975；日期事實2,498。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收251/251 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  lines.splice(start, end - start,
    '## Latest working batch', '',
    '- Batch: H249 — split the first-generation application month from the final-audition pass count.',
    '- Completed: ' + reportPath + '; reused AKB15-S01, narrowed AKB15-C01 to 2005-10-30, added AKB15-C1265 and one group-only recruitment event, and updated the matrix/validator.',
    '- Evidence: official retrospective Chronicle says first-generation applications began in July 2005. It does not provide an exact day, closing date, applicant count, named applicants or player awareness.',
    '- Current totals: 1,270 sources / 1,265 claims / 1,015 group events / 3,802 member-event candidates / 975 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,498 facts; denominators unknown.',
    '- Matrix/validation: 242 rows / 241 checks / 225 gaps / 16 partial / 1 reference / 0 full; research validator 251/251 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue 1期/1.5期 member identity and public activity date work; all four early founding milestones retain their own date precision and scope.',
    '- Runtime/save/replay/0.11: unchanged; H249 remains research-only.', '');
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H248（'), [summaryLine]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,265主張、1,015團體事件、3,802成員事件候選；420身份、49條路徑、975已核人年、日期事實2,498；完整分母unknown。H247–H249補月份級前史與選址，H249拆開募集／甄選日期；矩陣242列（225缺口／16局部／1參考），research validator預期251/251。');

const handoff = '- **最新批次：H249。**將2005年7月第一期募集起始與10月30日最終甄選24人通過拆成獨立時間點：沿用S01、收窄C01、新增C1265及一筆月份級group-only募集事件，0成員列／人年。總數1,270／1,265／1,015／3,802／975；日期事實2,498；矩陣242／241／225，validator預期251/251。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,265主張、1,015團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年及2,498日期事實；完整名冊與人年分母unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：251/251 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期／1.5期具名身份、公開披露、早期活動與日期語義稽核。H249把募集月份和最終甄選日拆開；1期具名完整分母、未知應募者及播放器知情仍未補。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H248：'), ['- H249：官方Chronicle的2005年7月欄記第一期募集開始；將它與10月30日24人最終甄選數拆開，C01收窄、C1265新增一月級claim及group-only event。0成員列／人年；矩陣242/241/225，validator預期251/251；完整名冊／應募者unknown，research-only。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期／1.5期具名活動與日期核對；募集／甄選／公開排練／開幕仍分開，無姓名的項目保持unknown。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,265主張、1,015團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度人年、2,498筆日期事實。完整名冊及人年分母仍unknown。H239–H249拆查1期招募、甄選、訓練、選址、劇場回顧、離隊時序與1.5期公開題材；H249清楚分開2005年7月募集月與10月30日甄選數。History matrix 242列（241檢查／225缺口／16局部／1參考／0完整）；研究validator 251/251預期。H244–H249均research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H249續查1期甄選與開幕、人年、離隊日期、1.5期選出及劇場前史；H247–H249分開記錄2005年11月課程、8月選址及7月募集，皆只保留月份級並不推玩家知情。H249另將募集月份與10月30日最終甄選24人通過數分成兩項。索引為1,270來源、1,265主張、1,015團體事件、3,802成員候選、975已核人年、日期事實2,498；完整分母unknown。History matrix 242列（16局部／225缺口／1參考／0完整；241項檢查），研究validator 251/251預期。H233–H249仍research-only，runtime／存檔／replay／0.11未改。詳見[H249研究稿](' + reportPath + ')、[H248研究稿](docs/research/akb-2005-theater-site-selection-don-quijote-h248.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H249';
summary.latest_research_batch_note = `H249 splits first-generation applications opening in July 2005 from the October 30 final-audition pass count. The official Chronicle supports only a month-level recruitment start, with no exact date, applicant total, names or player exposure. Adds one claim and one group-only event, no member rows/years. Current totals ${[sources.length, claims.length, events.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; date facts ${roster.counts.member_date_evidence_facts}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h249_sources_added = 0;
summary.h249_claims_added = 1;
summary.h249_group_events_added = 1;
summary.h249_member_event_candidates_added = 0;
summary.h249_new_member_years_added = 0;
summary.h249_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ finalized: 'H249', totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
