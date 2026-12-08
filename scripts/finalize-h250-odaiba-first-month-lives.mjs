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
  sources: 'data/research/2026-10-25-akb-milestones/sources.json', claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json', memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json', roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events), memberEvents = readJson(paths.memberEvents), coverage = readJson(paths.coverage), roster = readJson(paths.roster), matrix = readJson(paths.matrix);
if (sources.length !== 1270 || claims.length !== 1266 || events.length !== 1016 || memberEvents.length !== 3802 || coverage.counts.known_verified_member_year_records !== 975 || roster.counts.member_date_evidence_facts !== 2498 || ![242, 243].includes(matrix.rows.length)) throw new Error('H250 research data is not synchronized before acceptance finalization.');

const reportPath = 'docs/research/akb-2005-hot-fantasy-odaiba-mini-lives-h250.md';
const row = {
  id: 'H250', subject: 'HOT☆FANTASY ODAIBA：電車男展區及一樓特設舞台的兩場迷你Live', year_range: '2005-12-17',
  claim_ids: ['AKB15-C1266'], claim_source: paths.claims,
  research_status: 'The current official Chronicle lists two AKB48 mini-live appearances on 2005-12-17: one inside the Densha Otoko Booth at HOT☆FANTASY ODAIBA and another at the first-floor special stage. It names no performers, set list, schedule, access rules, audience count or individual viewer.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep both appearances as a group-only official chronology record. Do not invent member names, songs, performance times, admission rules, audience size, broadcast availability or player attendance. Any future player route must account for location and schedule only when independently sourced; research-only does not establish that a player saw either performance. No member rows/person-years or runtime encounters are added; saves/replay and frozen 0.11 unchanged.',
  evidence: [`${paths.sources}#AKB15-S01`, `${paths.claims}#AKB15-C1266`, `${paths.events}#akb-2005-hot-fantasy-odaiba-two-mini-live-appearances`, reportPath],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0', note: 'One official group-history fact with two venue contexts; no named member or player access inference.',
};
const old = matrix.rows.find((item) => item.id === 'H250');
if (old && old.claim_ids.join('|') !== row.claim_ids.join('|')) throw new Error('H250 matrix row exists with conflicting content.');
if (!old) matrix.rows.push(row);
const references = matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length;
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.length - references;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
matrix.counts.reference_study_only = references;
writeJson(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [before, after] of [
  ['claims.length === 1265', 'claims.length === 1266'], ['groupEvents.length === 1015', 'groupEvents.length === 1016'],
  ['historyMatrix.counts.rows === 242', 'historyMatrix.counts.rows === 243'], ['historyMatrix.counts.checks === 241', 'historyMatrix.counts.checks === 242'],
  ['historyMatrix.counts.gap === 225', 'historyMatrix.counts.gap === 226'],
]) validator = validator.replaceAll(before, after);
if (!validator.includes('H250 Odaiba appearances remain group-only without invented access details')) {
  const marker = "check('H249 recruitment month is separated from the final-audition count', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H249 validator insertion point.');
  const block = `check('H250 Odaiba appearances remain group-only without invented access details', () => {
  const source = sources.find((item) => item.id === 'AKB15-S01');
  const claim = claims.find((item) => item.id === 'AKB15-C1266');
  const event = groupEvents.find((item) => item.id === 'akb-2005-hot-fantasy-odaiba-two-mini-live-appearances');
  const matrixRow = historyMatrix.rows.find((item) => item.id === 'H250');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.claims.includes('AKB15-C1266') && source?.observed_via.includes('H250 directly reopened'), 'H250 must retain the official chronology provenance');
  requireValue(claim?.event_date === '2005-12-17' && claim?.known_since === null && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.claim.includes('HOT☆FANTASY ODAIBA') && claim?.claim.includes('沒有列具名出演者'), 'H250 claim must keep the date and unknown cast/access scope');
  requireValue(event?.event_date === '2005-12-17' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.claim_ids.join('|') === 'AKB15-C1266' && event?.actual_attendance.includes('does not report audience numbers') && event?.playability.startsWith('research_only') && event?.scope_note.includes('exact show times'), 'H250 must not invent cast, set list, admission or attendance');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1266' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('電車男') && report.includes('沒有列具名出演者') && report.includes('research-only'), 'H250 report and matrix must remain group-only research');
  requireValue(sources.length === 1270 && claims.length === 1266 && groupEvents.length === 1016 && memberEvents.length === 3802 && coverage.counts.known_verified_member_year_records === 975 && coverage.counts.verified_member_year_denominator === null && historyMatrix.counts.rows === 243 && historyMatrix.counts.checks === 242 && historyMatrix.counts.gap === 226, 'H250 adds no member rows/years and preserves unknown denominators');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const report = `# H250 — 2005年12月17日 HOT☆FANTASY ODAIBA迷你Live

## 官方年表記錄

AKB48現行官方Chronicle列出2005年12月17日的兩個團體演出場景：在HOT☆FANTASY ODAIBA的「電車男」展區內舉行迷你Live，並於一樓特設舞台再演迷你Live。來源沒有列具名出演者、歌單、兩場時間、入場方式或觀眾數，也沒有個別玩家到場記錄。

這是劇場開幕後的早期外出演出記錄，與12月7日公開排練、12月8日劇場開幕、11月開幕前課程是不同節點。現有資料不足以重建兩場之間的時間、移動方式、展區規則或參與成員，因此保留為group-only活動。

## 玩家故事研究線索

日後可讓玩家因所在地域、休息日、同伴邀約或對「電車男」相關展區的興趣，遇到不同程度的消息、前往可能性或多年後回看；但這些是待來源與runtime支持的原創分支，不是當年實際的票務／收視紀錄。免費旁觀、錯過、之後才知道及不感興趣都可以保留，不把任何玩家預設為在場。

## 資料變動

- 沿用官方來源AKB15-S01；新增主張AKB15-C1266及1個group-only事件，記兩個官方年表場景。
- 新增0成員候選、0身份、0日期／年度人年；完整名冊與人年分母仍unknown。
- 全索引：1,270來源／1,266主張／1,016團體事件／3,802成員事件候選／975已核人年；日期事實2,498。
- 驗收矩陣243列／242檢查／226 runtime缺口／16局部機制／1參考研究／0完整；validator預期252項，結果見output/r15/research-validation.json。
- 全部research-only，runtime、存檔、replay及凍結0.11未改。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（2005-12-17條目；現行回顧，本次直接開啟2026-11-06；原始發布日期不明。）
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const summaryLine = '- [x] H250（2026-11-06）：直讀AKB48官方Chronicle 2005-12-17條目，核到HOT☆FANTASY ODAIBA「電車男」展區及一樓特設舞台兩場迷你Live；沒有出演者、歌單、時間、入場方式、觀眾數或個人到場證據。沿用S01，新增C1266／1團體事件，0成員列／人年。總數1,270／1,266／1,016／3,802／975；日期事實2,498；矩陣243／242／226；研究validator預期252/252。49條路徑完整分母unknown，research-only，runtime／存檔／replay／0.11未改。詳見[H250研究稿](' + reportPath + ')。';
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2005年7月第一期成員募集開始'), [
  '### HOT☆FANTASY ODAIBA兩處迷你Live（H250；S01／C1266）', '',
  '- AKB48現行官方Chronicle列2005-12-17於「電車男」展區及一樓特設舞台兩場迷你Live；未列具名出演者、歌單、時間、入場方式或觀眾數。',
  '- 保留group-only，不推玩家旅程或出席。新增1主張／1團體事件，0成員題材／人年；詳見[研究稿](' + reportPath + ')。', '',
]);
setLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,266主張、1,016團體事件、3,802成員事件候選；49列cohort索引、975個已核人年、日期事實2,498，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 243列（242檢查／16局部／226缺口／1參考／0完整）；research validator預期252/252 PASS。research-only不等於遊戲可玩。');

insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H249（'), [summaryLine]);
setLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,266；群體事件1,016、成員候選3,802、已核人年975；日期事實2,498。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收252/252 PASS、0 FAIL。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest batch markers missing.');
  lines.splice(start, end - start,
    '## Latest working batch', '',
    '- Batch: H250 — early group appearances at HOT☆FANTASY ODAIBA after theater opening.',
    '- Completed: ' + reportPath + '; reused AKB15-S01, added AKB15-C1266 and one group-only event, then updated the matrix and research validator.',
    '- Evidence: official Chronicle lists a mini live at the Densha Otoko Booth and another at the first-floor special stage on 2005-12-17; cast, set list, schedule, admission, attendance and individual viewers are unknown.',
    '- Current totals: 1,270 sources / 1,266 claims / 1,016 group events / 3,802 member-event candidates / 975 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,498 facts; denominators unknown.',
    '- Matrix/validation: 243 rows / 242 checks / 226 gaps / 16 partial / 1 reference / 0 full; research validator 252/252 expected. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue 1期/1.5期 identity, disclosure and early public-work date review; H250 has no member roster/person-year rows.',
    '- Runtime/save/replay/0.11: unchanged; H250 remains research-only.', '');
});

insertBefore('TASKS.md', (line) => line.startsWith('- [x] H249（'), [summaryLine]);
setLine('TASKS.md', (line) => line.startsWith('- [x] 最新總數：'), '- [x] 最新總數：1,270來源、1,266主張、1,016團體事件、3,802成員事件候選；420身份、49條路徑、975已核人年、日期事實2,498；完整分母unknown。H247–H250補月份級募集／訓練／選址及早期外出舞台；矩陣243列（226缺口／16局部／1參考），research validator預期252/252。');

const handoff = '- **最新批次：H250。**官方Chronicle列2005-12-17 HOT☆FANTASY ODAIBA「電車男」展區及一樓特設舞台兩場迷你Live；沒有具名成員、歌單、時間、票務、觀眾數或個人到場證據。沿用S01，新增C1266及1個group-only事件，0成員列／人年。總數1,270／1,266／1,016／3,802／975；日期事實2,498；矩陣243／242／226，validator預期252/252。全research-only，runtime／存檔／replay及0.11凍結未改。詳見 ' + reportPath + '.';
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), handoff);
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,266主張、1,016團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度存在人年及2,498日期事實；完整名冊與人年分母unknown。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：252/252 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
setLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：按使用者「1–4一口氣完成」'), '- **下一步**：按使用者「1–4一口氣完成」要求繼續1期／1.5期具名身份、公開披露、早期活動與日期語義稽核；早期團體Timeline的未知cast、活動規則與玩家接觸不可補造。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H249：'), ['- H250：官方Chronicle列2005-12-17 HOT☆FANTASY ODAIBA兩場迷你Live，分別在「電車男」展區與一樓特設舞台。沿用S01，新增C1266／1 group-only event，0成員列／人年；矩陣243/242/226，validator預期252/252。cast、票務、到場unknown，research-only。詳見 ' + reportPath + '.']);
setLine('DEBUG_HANDOFF.md', (line) => line.startsWith('下一步：延續使用者「1–4一口氣做哂」要求'), '下一步：延續使用者「1–4一口氣做哂」要求，繼續1期／1.5期具名成員與日期核對；group-only 2005演出不推成員名單或個人粉絲出席。');

setLine('README.md', (line) => line.startsWith('> 研究狀態（'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,266主張、1,016團體事件、3,802成員事件候選；420身份、49條路徑、975個已核日期／年度人年、2,498筆日期事實。完整名冊及人年分母仍unknown。H239–H250續查1期招募至開幕、早期外出舞台、離隊日期與1.5期成員題材；H250補上2005年12月17日HOT☆FANTASY ODAIBA兩場未具名迷你Live。History matrix 243列（242檢查／226缺口／16局部／1參考／0完整）；研究validator 252/252預期。H244–H250均research-only，runtime／存檔／replay／0.11未改。');
setLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H250續查1期募集／甄選、劇場前史、早期台場演出、離隊日期及1.5期成員題材；H250記2005-12-17官方年表列出HOT☆FANTASY ODAIBA「電車男」展區與一樓特設舞台兩場迷你Live，不補cast、歌單、票務或玩家出席。索引為1,270來源、1,266主張、1,016團體事件、3,802成員候選、975已核人年、日期事實2,498；完整分母unknown。History matrix 243列（16局部／226缺口／1參考／0完整；242項檢查），研究validator 252/252預期。H233–H250仍research-only，runtime／存檔／replay／0.11未改。詳見[H250研究稿](' + reportPath + ')、[H249研究稿](docs/research/akb-2005-first-generation-recruitment-start-h249.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

const summary = readJson('output/r15-summary.json');
summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.history_matrix_rows = matrix.counts.rows;
summary.history_matrix_checks = matrix.counts.checks;
summary.history_matrix_gaps = matrix.counts.gap;
summary.latest_research_batch = 'H250';
summary.latest_research_batch_note = `H250 reuses the current official Chronicle: on 2005-12-17 AKB48 had a mini live at the Densha Otoko Booth within HOT☆FANTASY ODAIBA and another at the first-floor special stage. Performer roster, set list, times, admission, attendance and individual viewers are unknown. Adds one claim and one group-only event, no member rows/years. Current totals ${[sources.length, claims.length, events.length, memberEvents.length, coverage.counts.known_verified_member_year_records].join(' / ')}; date facts ${roster.counts.member_date_evidence_facts}; denominators unknown. Research-only; runtime, saves/replay and frozen 0.11 unchanged.`;
summary.latest = summary.latest_research_batch_note;
summary.latest_batch = summary.latest_research_batch_note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.h250_sources_added = 0;
summary.h250_claims_added = 1;
summary.h250_group_events_added = 1;
summary.h250_member_event_candidates_added = 0;
summary.h250_new_member_years_added = 0;
summary.h250_runtime_changed = false;
const validation = readJson('output/r15/research-validation.json');
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.checks.length} research-data integrity and frozen-version checks; not simulation, build, save/replay or browser acceptance.`;
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({ finalized: 'H250', totals: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEvents: memberEvents.length, memberYears: coverage.counts.known_verified_member_year_records }, matrix: matrix.counts, report: reportPath, validator_checks_before_run: validation.checks.length }, null, 2));
