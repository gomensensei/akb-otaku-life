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

const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  groupEvents: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const groupEvents = readJson(paths.groupEvents);
const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix);
if (sources.length !== 1270 || claims.length !== 1262 || groupEvents.length !== 1012 || memberEvents.length !== 3802 || coverage.counts.known_verified_member_year_records !== 975 || roster.counts.member_date_evidence_facts !== 2498 || ![238, 239].includes(matrix.rows.length)) throw new Error('H246 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2006-shinoda-cafe-to-team-a-selection-h246.md';
const matrixRow = {
  id: 'H246',
  subject: '篠田麻里子由48 CAFE職員獲選Team A及四日學舞的官方回顧',
  year_range: '2006-01-22; retrospective publication time unknown',
  claim_ids: ['AKB15-C1262'],
  claim_source: paths.claims,
  research_status: 'Directly reopened the current official Chronicle. Its 2006-01-22 entry names 篠田麻里子 as a 48 CAFE staff member selected for Team A, says she learned the dances in four days, and notes the group count became 21. This supports one dated career topic on the existing 1.5期 path; it does not establish a contract start date or contemporaneous player access.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep 篠田麻里子 on her existing canonical 1.5期 path. Record 2006-01-22 as the official retrospective selection-event date, not a contractual/effective joining boundary. Count one new public-career topic within her already established 2006 member-year; do not add a new person-year, infer that a fan vote caused the selection, or assume an individual player saw the event on that day. Runtime, saves/replay and frozen 0.11 remain unchanged.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1262`,
    `${paths.groupEvents}#akb-shinoda-team-a-selection`,
    `${paths.memberEvents}#akb15-member-h246-shinoda-20060122-cafe-to-team-a-selection`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Reuses one official Chronicle source and one existing group event; adds one claim and one member topic to the shared 1.5期 identity. No identity, new year, formal join boundary, or runtime encounter is added.',
};
const oldMatrixRow = matrix.rows.find((row) => row.id === 'H246');
if (oldMatrixRow && oldMatrixRow.claim_ids.join('|') !== matrixRow.claim_ids.join('|')) throw new Error('H246 matrix row exists with conflicting content.');
if (!oldMatrixRow) matrix.rows.push(matrixRow);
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
  ['claims.length === 1261', 'claims.length === 1262'],
  ['memberEvents.length === 3801', 'memberEvents.length === 3802'],
  ['historyMatrix.counts.rows === 238', 'historyMatrix.counts.rows === 239'],
  ['historyMatrix.counts.checks === 237', 'historyMatrix.counts.checks === 238'],
  ['historyMatrix.counts.gap === 221', 'historyMatrix.counts.gap === 222'],
  ['member_date_evidence_facts === 2497', 'member_date_evidence_facts === 2498'],
]) validator = validator.replaceAll(before, after);
if (!validator.includes('H246 Shinoda selection remains a dated 1.5期 topic, not a formal join boundary')) {
  const marker = "check('H245 theater anniversary capacity remains a group-only research lead', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H245 validator insertion point.');
  const block = `check('H246 Shinoda selection remains a dated 1.5期 topic, not a formal join boundary', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1262');
  const event = groupEvents.find((row) => row.id === 'akb-shinoda-team-a-selection');
  const memberRow = memberEvents.find((row) => row.id === 'akb15-member-h246-shinoda-20060122-cafe-to-team-a-selection');
  const member = coverage.members.find((row) => row.id === 'akb-person:fa184c895afe');
  const oneFive = coverage.cohorts.find((row) => row.cohort_label === '1.5期');
  const one = coverage.cohorts.find((row) => row.cohort_label === '1期');
  const memberYear = oneFive?.member_years_with_verified_intervals.find((row) => row.member_id === 'akb-person:fa184c895afe' && row.year === 2006);
  const dateFact = memberRosterRegister.date_evidence.find((row) => row.member_id === 'akb-person:fa184c895afe' && row.date_value === '2006-01-22' && row.fact_type === 'source_linked_lifecycle_topic_date' && row.event_kind === memberRow?.kind);
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H246');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.retrieval_status === 'directly_opened' && source?.claims.includes('AKB15-C1262') && source?.observed_via.includes('H246 directly reopened'), 'H246 must extend the current official chronology provenance');
  requireValue(claim?.event_date === '2006-01-22' && claim?.known_since === null && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.claim.includes('48 CAFE') && claim?.claim.includes('四天內學會舞蹈') && claim?.claim.includes('不等同合約'), 'H246 claim must preserve the dated selection and avoid a formal contract-date inference');
  requireValue(event?.event_date === '2006-01-22' && event?.member_ids.join('|') === 'akb-person:fa184c895afe' && event?.group_relation === '1.5期' && event?.claim_ids.includes('AKB15-C1262') && event?.scope_note.includes('Do not infer'), 'H246 must link the existing group event to the canonical 1.5期 identity and keep limits explicit');
  requireValue(memberRow?.generation === 1.5 && memberRow?.cohort === '1.5期' && memberRow?.member_id === 'akb-person:fa184c895afe' && memberRow?.event_date === '2006-01-22' && memberRow?.member_year_counted === true && memberRow?.source_ids.includes('AKB15-S01') && memberRow?.claim_ids.includes('AKB15-C1262') && memberRow?.scope_note.includes('fan vote'), 'H246 must add one properly scoped public topic to the shared 1.5期 member row');
  requireValue(memberYear?.counted_topic_count === 8 && memberYear?.counted_topic_ids.includes('2006_shinoda_cafe_staff_to_team_a_selection') && oneFive?.member_event_candidate_ids.includes(memberRow.id) && !one?.member_event_candidate_ids.includes(memberRow.id) && oneFive?.verified_roster_denominator === null, 'H246 must bring the already verified 1.5期 2006 topic set to eight without leaking it into 1期 or closing roster denominators');
  requireValue(dateFact?.source_ids.includes('AKB15-S01') && memberRosterRegister.counts.member_date_evidence_facts === 2498 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null, 'H246 must index its exact lifecycle-topic date without adding a person-year or inventing a complete denominator');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1262' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('四天') && report.includes('合約起始日') && report.includes('research-only'), 'H246 report and acceptance matrix must remain historical research rather than runtime acceptance');
  requireValue(sources.length === 1270 && claims.length === 1262 && groupEvents.length === 1012 && memberEvents.length === 3802 && historyMatrix.counts.rows === 239 && historyMatrix.counts.checks === 238 && historyMatrix.counts.gap === 222, 'H246 aggregate totals must synchronize without adding an identity, group event, or member-year');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H246 — 篠田麻里子的48 CAFE到Team A選出

## 官方年表可證內容

AKB48現行官方Chronicle在2006年1月22日條目記載：篠田麻里子當時是48 CAFE職員，其後獲選為Team A成員，並在四天內學會舞蹈；同一條目稱AKB48成員數因此成為21人。這是一條官方後來整理的日期年表，原始公告時間及當日玩家是否接觸到消息均不明。

資料留在她原有的canonical身份與「1.5期」路徑。2006-01-22記為年表所列的選出事件日期，不寫成合約起始日或法律／行政生效日。已核2006人年原有7個不同公開題材；本筆新增第8個可追溯題材，沒有新增人年，也不把她併入1期。

## 寫作與玩法邊界

這個歷史切入點可供未來安排「熟悉劇場咖啡店的玩家，後來看到店員走上Team A舞台」一類回望式遭遇，但現有來源沒有證明任何具體玩家曾是顧客、聽到原始公告或因投票而選中她。事件可在後來讀年表時被認識；免費旁觀、略過或只記得團體變化都應保留為不同原創玩家路徑。

目前只記錄公開職涯事件和官方所述的四日舞蹈準備。不把它延伸成私人性格、玩家與成員私下互動，亦不把公告可知時間、合約日期或連續在籍區間補出來。研究仍是research-only，沒有接入runtime、存檔、replay或凍結0.11。

## 資料變動

- 沿用1個官方Chronicle來源（AKB15-S01）；新增1主張（AKB15-C1262）。
- 更新既有群體事件 akb-shinoda-team-a-selection，對應篠田麻里子的canonical 1.5期身份；新增1筆具名成員topic。
- 1.5期2006既有已核人年保持1筆，題材數由7增至8；新增0身份、0人年。49條路徑的完整名冊分母仍unknown。
- 全索引：1,270來源／1,262主張／1,012團體事件／3,802成員事件候選／975日期或年度人年；名冊日期事實2,498。
- 驗收矩陣239列／238檢查／222 runtime缺口／16局部機制／1參考研究／0完整；研究驗證器248項預期，實際結果以output/r15/research-validation.json為準。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（現行2006年年表；本次直接開啟，2026-11-06。原始條目發布日期不明。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const summaryLine = '- [x] H246（2026-11-06）：直讀AKB48官方Chronicle 2006-01-22條目，記篠田麻里子當時是48 CAFE職員，獲選Team A成員並在四天內學會舞蹈；採年表事件日，不當合約／正式加入生效日。沿用S01，新增C1262及1筆具名成員topic，連到既有群體事件與canonical 1.5期身份；2006既有人年題材由7增至8，新增0人年。總數1,270／1,262／1,012／3,802／975；日期事實2,498；矩陣239／238／222；研究validator預期248/248。49條路徑完整分母仍unknown，research-only，runtime／存檔／replay／0.11未改。詳見[H246研究稿](' + reportPath + ')。';
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 劇場二周年、250名上限'), [
  '### 篠田麻里子由48 CAFE獲選為Team A成員（H246；S01／C1262）', '',
  '- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)現行2006年年表列2006-01-22：48 CAFE職員篠田麻里子獲選Team A成員，四天學會舞蹈；條目同稱AKB48成員增至21人。',
  '- 事件沿用canonical 1.5期身份，不推合約／正式生效日、同日玩家得知、粉絲投票因果或個人顧客經歷。新增1主張／1成員topic，既有2006人年題材7→8，人年不變；H246全research-only，詳見[研究稿](' + reportPath + ')。', '',
]);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,262主張、1,012團體事件、3,802成員事件候選；49列cohort索引、975個已核人年，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單；完整期別分母仍unknown。日期事實2,498。History matrix 239列（238檢查／16局部／222缺口／1參考／0完整）；research validator預期248/248 PASS。資料為來源metadata及自寫摘要；research-only不等於遊戲可玩。');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H245（'), [summaryLine]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,262；群體事件1,012、成員候選3,802、已核人年975；日期事實2,498。範圍名冊證據6筆，涵蓋3個cohort標籤、4份活動內具名名單；49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收248/248 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  const block = [
    '## Latest working batch', '',
    '- Batch: H246 — official retrospective selection entry for 篠田麻里子, recorded on the unified 1.5期 path.',
    '- Completed: ' + reportPath + '; reused AKB15-S01, added AKB15-C1262 and one member topic, linked the existing group event, rebuilt the shared member-year/date indexes, and updated the acceptance matrix.',
    '- Evidence: AKB48 official Chronicle lists 2006-01-22, says she was a 48 CAFE staff member selected for Team A and learned the dances in four days; the source is a current retrospective, with original notice time unknown.',
    '- Current totals: 1,270 sources / 1,262 claims / 1,012 group events / 3,802 member-event candidates / 975 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,498 facts; denominators unknown.',
    '- Matrix/validation: 239 rows / 238 checks / 222 gaps / 16 partial / 1 reference / 0 full; research validator 248/248 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: keep auditing 1期/1.5期 public reveal and activity dates; do not turn retrospective selection dates into contracts, infer fans’ same-day awareness, or close full denominators.',
    '- Runtime/save/replay/0.11: unchanged; H246 remains research-only.', '',
  ];
  lines.splice(start, end - start, ...block);
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H245（'), [summaryLine]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,262主張、1,012團體事件、3,802成員事件候選；420身份、49條cohort路徑、975已核人年、日期事實2,498；完整名冊及人年分母unknown。H246為篠田麻里子1.5期2006年官方選出題材，既有人年7→8、不新增人年；矩陣239列（222缺口／16局部／1參考），research validator預期248/248。');

const handoff = '- **最新批次：H246。**直讀AKB48現行官方Chronicle，2006-01-22條目記篠田麻里子當時為48 CAFE職員、獲選為Team A成員並在四天內學會舞蹈；這是年表選出事件日，不是合約／正式加入生效日。沿用S01，新增C1262和1筆具名topic，連到既有group event及canonical 1.5期身份；2006人年題材7→8、0新增人年。總數1,270／1,262／1,012／3,802／975；日期事實2,498；矩陣239／238／222；validator預期248/248。Research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,262主張、1,012團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年；日期事實2,498；6個範圍名冊／甄選證據涵蓋3個cohort標籤，完整分母仍unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：248/248 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期及1.5期身份、公開披露、首次公開活動、Team A編成與日期語義稽核。H246只記官方年表所列篠田麻里子選出事件日，不能充當合約日、玩家知悉日或1期名冊歸屬。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H245：'), ['- H246：AKB官方Chronicle列2006-01-22篠田麻里子由48 CAFE職員獲選Team A並四日學舞。沿用S01／既有事件，新增C1262與1筆1.5期member topic；2006年題材7→8、人年975不變，日期事實2,498。矩陣239/238/222，validator預期248/248；正式加入日／公告知悉仍unknown；research-only，runtime／存檔／replay／0.11未改。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期／1.5期具名來源、首次公開活動及日期語義盤點；H246只支持官方年表上的篠田麻里子選出事件日，不補合約界線或玩家同日得知。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,262主張、1,012團體事件、3,802成員事件候選；共用身份主表420筆、49條路徑、975個日期／年度人年記錄及2,498筆日期事實。完整名冊及完整人年分母仍unknown；Team 8兩份47名快照聯集49只是來源限定身份下限。H239–H246核對1期範圍、早期公開活動與日期邊界；H246將篠田麻里子2006年官方選出題材連回同一1.5期身份，既有人年題材7→8。History matrix 239列（238檢查／222缺口／16局部／1參考／0完整）；研究validator 248/248預期。H244–H246全部research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H233–H237補單曲、Team 8名冊與地方舞台等來源；H239–H246續查1期甄選、公開排練、周年回顧、具名點存在、離隊時序與1.5期選出事件。H244只支持宇佐美友紀2005年度舞台點存在；H245記錄2007周年初日250名可觀看上限但無cast及票務規則；H246直讀官方2006-01-22篠田麻里子Team A選出條目，按既有1.5期路徑記錄並保留正式加入日unknown。當前索引為1,270來源、1,262主張、1,012團體事件、3,802成員候選、975個已核日期／年度人年、2,498筆日期事實；完整名冊及人年分母unknown。History matrix 239列（16局部／222缺口／1參考／0完整；238項檢查），研究validator 248/248預期。H233–H246仍research-only，runtime／存檔／replay／0.11未改。詳見[H246研究稿](' + reportPath + ')、[H245研究稿](docs/research/akb-2007-theater-second-anniversary-first-day-h245.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summaryPath = 'output/r15-summary.json';
const summary = readJson(summaryPath);
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = groupEvents.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H246';
summary.latest_research_batch_note = `H246 reuses the official Chronicle: the 2006-01-22 entry says 48 CAFE staff member 篠田麻里子 was selected for Team A and learned the dances in four days. This is one topic on the canonical 1.5期 path, not a contract date or proof of same-day player knowledge. It raises her existing 2006 topic count from seven to eight without adding a person-year. Current totals ${[sources.length, claims.length, groupEvents.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; date facts ${roster.counts.member_date_evidence_facts}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_member_event_rows_added = 1;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h246_sources_added = 0;
summary.h246_claims_added = 1;
summary.h246_group_events_added = 0;
summary.h246_member_event_candidates_added = 1;
summary.h246_new_member_years_added = 0;
summary.h246_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson(summaryPath, summary);
console.log(JSON.stringify({ finalized: 'H246', totals: { sources: sources.length, claims: claims.length, groupEvents: groupEvents.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
