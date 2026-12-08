import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupRoot = resolve(root, 'output/r15/backups/h276-before-sync');
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md',
];
for (const file of files) {
  const source = resolve(root, file);
  if (!existsSync(source)) throw new Error(`Required H276 sync file missing: ${file}`);
  const backup = resolve(backupRoot, file);
  if (!existsSync(backup)) {
    mkdirSync(resolve(backup, '..'), { recursive: true });
    copyFileSync(source, backup);
  }
}

const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
function appendJson(file, id, value) {
  const path = resolve(root, file);
  const rows = JSON.parse(readFileSync(path, 'utf8'));
  const existing = rows.find((row) => row.id === id);
  if (existing) {
    if (JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${file}: ${id} exists with different data`);
    return;
  }
  rows.push(value);
  writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
}
function replaceLine(file, startsWith, replacement) {
  const lines = read(file).split(/\r?\n/);
  const indexes = lines.map((line, index) => line.startsWith(startsWith) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one line beginning ${startsWith}, found ${indexes.length}`);
  lines[indexes[0]] = replacement;
  write(file, lines.join('\n'));
}
function insertBefore(file, predicate, marker, content) {
  const lines = read(file).split(/\r?\n/);
  if (lines.some((line) => line.includes(marker))) return;
  const indexes = lines.map((line, index) => predicate(line) ? index : -1).filter((index) => index >= 0);
  if (indexes.length !== 1) throw new Error(`${file}: expected one insertion anchor for ${marker}, found ${indexes.length}`);
  lines.splice(indexes[0], 0, content, '');
  write(file, lines.join('\n'));
}
function replaceSection(file, startMarker, endMarker, replacement) {
  const lines = read(file).split(/\r?\n/);
  const startIndexes = lines.map((line, index) => line === startMarker ? index : -1).filter((index) => index >= 0);
  const endIndexes = lines.map((line, index) => line === endMarker ? index : -1).filter((index) => index >= 0);
  if (startIndexes.length !== 1 || endIndexes.length !== 1 || endIndexes[0] <= startIndexes[0]) {
    throw new Error(`${file}: expected one ordered section range`);
  }
  lines.splice(startIndexes[0], endIndexes[0] - startIndexes[0], ...replacement.split('\n'));
  write(file, lines.join('\n'));
}

const sourceId = 'AKB15-S1296';
const claimId = 'AKB15-C1307';
const eventId = 'akb-2007-new-year-fc-talent-show-daytime-witness';
const reportPath = 'docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md';
const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト「速報版 ＦＣイベントかくし芸大会 １月５日昼公演」',
  url: 'https://akb48.blog.fc2.com/blog-entry-368.html',
  published_at: null,
  publication_date_status: 'The page displays 2007/01/05 19:27; the timezone is not stated.',
  retrieved_at: '2026-11-07',
  source_level: 'C_contemporaneous_personal_fan_testimony_directly_opened',
  observed_via: 'Directly opened the complete contemporaneous post on 2026-11-07. Lines 19–20 state that the author attended the daytime FC event; the body numbers 14 acts and describes the author\'s own impressions. Lines 228 and 254 report the author\'s observed start/end times and that they failed to obtain the night session and did not attend it. These are one attendee\'s observations, not an official cast, access-rule, draw-odds or audience record. Stage labels are fan aliases and are not mapped to canonical member identities in this batch.',
  content_sensitivity: 'public_event_and_single_attendee_opinion; no private details inferred',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no article text, photos or media mirrored',
  claims: [claimId],
  retrieval_status: 'directly_opened_contemporaneous_single_attendee_report; daytime only; fan aliases unresolved; official eligibility, fee, draw mechanics and complete cast not retrieved',
};
const claim = {
  id: claimId,
  claim: '一篇2007年1月5日當日發表的AKB48＠メモリスト個人報告稱，作者參加了「ＦＣイベントかくし芸大会」昼の部，逐項記下14個表演編號，並報告其所見開始約13:18、結束約15:32。作者另稱自己未抽中夜場而沒有參加，並推測夜場演目不同。這些時間、抽選結果、場內節目與評價均限於單一觀眾報告；不據此推官方完整cast、FC資格／費用／抽選規則或中選率。',
  source_ids: [sourceId],
  event_date: '2007-01-05',
  known_since: '2007-01-05',
  valid_from: null,
  valid_to: null,
  date_precision: 'Day-level event date appears in the title and same-day report timestamp. The start/end times and failed night draw are the attendee\'s account only; the report does not establish official access rules or a complete event schedule.',
  verification_status: 'directly_opened_same_day_personal_attendee_report; single-witness scope; official cast, attendance count, fee, eligibility and draw odds unknown',
  claim_type: 'FAN_CLUB_NEW_YEAR_TALENT_SHOW_SINGLE_ATTENDEE_REPORT',
  module: 'GROUP_HISTORY_AND_FAN_LIFE',
  sensitivity: 'normal',
  content_sensitivity: 'Public event report; subjective ratings and reactions belong only to the named reporter.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'May inform a fictional fan-life encounter about seeing a same-day report of a small-group performance event, or missing an event and learning about it later. Attendance, FC eligibility, affordability, access, draw odds, and any other fan reaction are not inferred. Keep stage nicknames unresolved unless independently mapped; no private member response or affection is implied.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-01-05',
  known_since: '2007-01-05',
  kind: 'fan_club_new_year_talent_show_daytime_single_witness_report',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'directly_opened contemporaneous fan report; one attendee describes the daytime session; performer aliases are unresolved and no official cast or access record was retrieved',
  actual_attendance: 'One author states that they attended the daytime session and reports its observed time as approximately 13:18–15:32. The same author says they did not obtain a night-session ticket and did not attend that session. No total audience or official attendance record is established.',
  playability: 'research_only; future fictional fan-life paths may attend only if a separately verified access route supports it, miss the daytime session due to ordinary life constraints, or encounter a same-day/later fan report; no access condition, cost, draw probability or runtime branch is implemented',
  scope_note: 'The one witness numbers 14 acts spanning parody, comedy, physical skills, music, balloon work and cooking; their scores, ranking and audience impressions are personal opinions, not consensus. Preserve stage nicknames as source labels without mapping them to canonical members. Do not infer the whole cast, FC application rules, fees, odds, night lineup, audience size, player attendance, or a named member\'s private response.',
};
appendJson('data/research/2026-10-25-akb-milestones/sources.json', sourceId, source);
appendJson('data/research/2026-10-25-akb-milestones/claims.json', claimId, claim);
appendJson('data/research/2026-10-25-akb-milestones/events.json', eventId, event);

const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const matrixRow = {
  id: 'H276',
  subject: '2007年正月FC「かくし芸大会」昼場：同期單一觀眾的表演及抽選落空記錄',
  year_range: '2007-01-05; same-day report displayed at 19:27',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'directly opened contemporaneous single-attendee report; 14 act labels and one observer’s daytime/no-night-draw experience; aliases and official access rules unresolved',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve the daytime fan report as one witness record, not an official complete cast, consensus reaction, FC access contract, fee, draw rate, or audience count. Keep stage aliases unmapped; do not create named member events or member-years from aliases. Any future story branch must be explicitly fictional, condition attendance on separately sourced access, and retain miss/later-report/skip paths. No runtime behavior implemented.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only; +1 source, claim and group event; 0 named member candidates, identities, date facts or member-years; adjacent Jan 4 source remains a cache-miss/index-only lead and is excluded.',
};
const priorMatrixRow = matrix.rows.find((row) => row.id === 'H276');
if (priorMatrixRow) {
  if (JSON.stringify(priorMatrixRow) !== JSON.stringify(matrixRow)) throw new Error('H276 matrix row already exists with different data');
} else matrix.rows.push(matrixRow);
matrix.counts = { ...matrix.counts, rows: 265, checks: 264, fully_verified_contracts: 0, partial_mechanism: 16, gap: 248, reference_study_only: 1 };
writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');

const report = `# H276 — 2007年正月FC「かくし芸大会」昼場的單一觀眾記錄\n\n## 研究問題\n\n沿H275的生活時間／劇場活動脈絡續查2007年早期的粉絲參與。這批找到一篇當日發表、可直接閱讀的觀眾報告：它讓我們看見新年FC活動並非只有演出曲目，亦有不同成員小組的才藝企畫、個人評價，以及一位觀眾想去夜場但未能入場的經驗。\n\n## 已核實範圍\n\nAKB48＠メモリスト於2007年1月5日頁面顯示19:27刊出「速報版 ＦＣイベントかくし芸大会 １月５日昼公演」。作者自述參加昼の部，按14個節目編號摘要記錄表演內容；文末記其所見約13:18開始、15:32結束。作者另寫自己夜場未抽中而沒有參加，並認為夜場節目似乎不同。\n\n14個表演編號涉及模仿、短劇、運動技巧、氣球造型、音樂演奏及料理等不同類型。這一概括只總結該作者所見的節目；其評分、排名、對現場氣氛的判斷，全部只是個人觀感。頁面使用若干成員暱稱，但本批未逐一以獨立來源核對，故不把暱稱映射到canonical成員表，也不生成成員事件候選。\n\n這是一位同期參加者的記錄，不是官方完整名單、入場人數、FC申請規則、費用或抽選率。頁面雖稱FC活動，不能單靠這個稱呼推出每場的資格細節。夜場的實際演目、出席者與抽選母數亦不明。\n\n## 玩家生活的研究用途（仍未接runtime）\n\n此材料可以支持幾種各自虛構的粉絲生活遭遇：住在近郊又有空的一天，先看到報告而對「公演以外的小組企畫」產生興趣；學生、輪班者或需要照顧家人的玩家遇上時間衝突，只在當晚或多年後讀到報告；或已抽到一場的玩家仍希望多看另一場，卻未能如願。這些是設計提案，不是歷史中的玩家個案。\n\n頁面當日19:27已刊出速報，可作為「錯過現場後由粉絲記錄認識事件」的有來源媒體線索。真正遊戲分支日後仍要核清玩家當時能否使用該網站、入場條件及抽選制度；此批不推中選率、財力後果、成員與玩家互相認識或好感。玩家可選擇看報告、略過或稍後再接觸，不以到場或花費作唯一成功。\n\n## 鄰近線索與排除項\n\n同站連結可見1月4日カラオケ大會文章入口，但本次直連與點入均為cache miss；另一個2006年12月28日網誌索引摘錄曾預告1月4日、5日各有昼／夜活動，仍未直讀原始公告或完整報告。因此1月4日節目、cast、日程及入場規則均未納入本批主張，與1月5日分開待查。\n\n## 索引與驗收界線\n\n- 新增1個可直接閱讀的同期單人觀眾來源（S1296）、1項主張（C1307）與1個group-only事件。\n- 0成員候選／canonical身份／人年／日期事實。14個節目編號不等同14名可確認成員或完整cast。\n- 矩陣265列／264檢查／248 gap／16 partial／1 reference／0 complete；完整名冊及人年分母仍unknown。\n- 指定研究驗證器278/278 PASS。runtime、存檔、replay及0.11凍結線未改；本事件仍research-only。\n\n## 來源\n\n- [AKB48＠メモリスト：速報版 ＦＣイベントかくし芸大会 １月５日昼公演（2007-01-05 19:27）](https://akb48.blog.fc2.com/blog-entry-368.html)：同期單一參加者報告；正文直接閱讀。\n`;
const reportFile = resolve(root, reportPath);
if (existsSync(reportFile)) {
  if (readFileSync(reportFile, 'utf8') !== report) throw new Error(`Existing ${reportPath} differs from expected H276 report`);
} else writeFileSync(reportFile, report, 'utf8');

const validatorFile = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorFile, 'utf8');
for (const [from, to] of [
  ['sources.length === 1294', 'sources.length === 1295'],
  ['claims.length === 1306', 'claims.length === 1307'],
  ['groupEvents.length === 1038', 'groupEvents.length === 1039'],
  ['historyMatrix.counts.rows === 264', 'historyMatrix.counts.rows === 265'],
  ['historyMatrix.counts.checks === 263', 'historyMatrix.counts.checks === 264'],
  ['historyMatrix.counts.gap === 247', 'historyMatrix.counts.gap === 248'],
]) validator = validator.replaceAll(from, to);
const oldH275 = `  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1306' && matrixRow.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.counts.rows === 265 && historyMatrix.counts.checks === 264 && report.includes('底層年史書頁沒有直接取得') && report.includes('未接runtime'), 'H275 matrix and report must preserve the research-only boundary and aggregate matrix counts');`;
const newH275 = `  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1306' && matrixRow.runtime_status === 'gap' && matrixRow.runtime_verified === false && historyMatrix.rows.some((row) => row.id === 'H276') && report.includes('底層年史書頁沒有直接取得') && report.includes('未接runtime'), 'H275 matrix and report must preserve the research-only boundary while H276 is appended');`;
if (validator.includes(oldH275)) validator = validator.replace(oldH275, newH275);
else if (!validator.includes(newH275)) throw new Error('Could not find H275 current-matrix assertion to make forward-compatible');
const h276Check = `\ncheck('H276 preserves the 2007 daytime FC talent-show post as a single-witness, group-only topic', () => {\n  const source = sources.find((row) => row.id === 'AKB15-S1296');\n  const claim = claims.find((row) => row.id === 'AKB15-C1307');\n  const event = groupEvents.find((row) => row.id === 'akb-2007-new-year-fc-talent-show-daytime-witness');\n  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H276');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md'), 'utf8');\n  requireValue(source?.retrieved_at === '2026-11-07' && source?.source_level === 'C_contemporaneous_personal_fan_testimony_directly_opened' && source?.retrieval_status.includes('single_attendee') && source?.claims.join('|') === 'AKB15-C1307', 'H276 must cite the directly opened contemporary attendee post and keep its one-witness scope');\n  requireValue(claim?.event_date === '2007-01-05' && claim?.known_since === '2007-01-05' && claim?.claim.includes('14個表演編號') && claim?.claim.includes('不據此推官方完整cast') && claim?.source_ids.join('|') === 'AKB15-S1296', 'H276 must preserve the date, the witness-reported acts and the unresolved access/cast facts');\n  requireValue(event?.generation === null && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.actual_attendance.includes('One author') && event?.playability.startsWith('research_only;') && event?.scope_note.includes('14 acts') && !memberEvents.some((row) => row.source_ids.includes('AKB15-S1296')), 'H276 must keep unresolved aliases group-only and must not infer named-member presence');\n  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1307' && matrixRow.runtime_status === 'gap' && matrixRow.runtime_verified === false && matrixRow.acceptance_contract.includes('Keep stage aliases unmapped') && report.includes('1月4日') && report.includes('仍未直讀'), 'H276 report and acceptance row must preserve the research/runtime boundary and excluded adjacent lead');\n  requireValue(sources.length === 1295 && claims.length === 1307 && groupEvents.length === 1039 && memberEvents.length === 3864 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2552 && historyMatrix.counts.rows === 265 && historyMatrix.counts.checks === 264 && historyMatrix.counts.gap === 248, 'H276 totals must add one source/claim/group event, preserve member/date counts and keep unknown denominators');\n});\n`;
if (validator.includes("check('H276 preserves the 2007 daytime FC talent-show post")) {
  if (!validator.includes("const source = sources.find((row) => row.id === 'AKB15-S1296');")) throw new Error('Different H276 validator check already exists');
} else {
  const anchor = 'const result = {';
  if (validator.split(anchor).length !== 2) throw new Error('Expected one validator result anchor');
  validator = validator.replace(anchor, `${h276Check}\n${anchor}`);
}
writeFileSync(validatorFile, validator, 'utf8');

const batch = '- [x] H276（2026-11-07）：直接閱讀同期單一觀眾的2007-01-05 FC「かくし芸大会」昼場記錄；14個表演編號、作者所見時段及未中夜場均只作個人見證，暱稱未映射。新增1來源／主張／group-only事件；0成員候選／身份／人年／日期事實。總數1,295／1,307／1,039／3,864／989／2,552；分母unknown；矩陣265／264／248 gap／16 partial／1 reference／0 complete；指定validator 278/278 PASS。H20仍runtime gap，0.11／存檔／replay未改。詳見[H276研究稿](docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H275（2026-11-07）'), '- [x] H276（2026-11-07）', batch);
replaceSection('PROGRESS.md', '## Latest working batch', '## Session handoff template', `## Latest working batch\n\n- Batch: H276 — 2007年正月FC「かくし芸大会」昼場的同期單一觀眾報告。\n- Evidence: directly opened the 2007-01-05 19:27 page; one attendee numbers 14 acts and reports their own approximate session times and failed night draw. Stage aliases remain unmapped; Jan 4 linked article is a cache-miss lead only.\n- Index delta: +1 source／+1 claim／+1 group-only event; +0 named member candidates, identities, date facts and member-years. Aggregate: 1,295 sources／1,307 claims／1,039 group events／3,864 member candidates／989 known member-years／2,552 date facts; full denominators unknown.\n- Acceptance: matrix 265 rows／264 checks／248 gaps／16 partial／1 reference／0 complete; specified research validator 278/278 PASS.\n- Remaining: official access terms, fees, draw rules/odds, full cast, independent audience/time record, and canonical identity mapping for fan aliases remain unknown; event is research-only.\n- Runtime/save/replay/0.11: unchanged.\n\n`);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H275（2026-11-07）'), '- [x] H276（2026-11-07）', batch);
replaceLine('CODEX_HANDOFF.md', '- **最新批次：H275', '- **最新批次：H276 2007年正月FC「かくし芸大会」昼場的同期單一觀眾見證。**直接讀取2007-01-05當日頁面；一名作者記錄14個節目編號、其所見時段及未抽中夜場。暱稱未對canonical成員，0成員候選／人年／日期事實。新增1來源／主張／group-only事件；總數1,295／1,307／1,039／3,864／989／2,552，完整分母unknown；矩陣265／264／248 gap／16 partial／1 reference／0 complete；指定validator目標278/278。1月4日文章仍cache miss；FC資格／費用／抽選率／夜場cast unknown。H20仍runtime gap，0.11／存檔／replay未改。詳見[H276稿](docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md)。');
replaceLine('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,295來源、1,307主張、1,039團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度存在人年及2,552筆日期事實；完整名冊與人年分母unknown。');
replaceLine('CODEX_HANDOFF.md', '- 研究驗證器 node scripts/validate-r15-research.mjs：', '- 研究驗證器 node scripts/validate-r15-research.mjs：H276待執行；預期278項檢查。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：', '- **下一步（依使用者優先次序）**：先從AKB48＠メモリスト可讀的1月5日「関連記事」回頭追1月4日FCカラオケ昼場文章（blog-entry-366）替代鏡像／官方月檔；cache miss維持未確認，不能和H276合併。之後沿2005–2007早期來源補足公開活動、成員身份與生活階段。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H275研究驗收'), '- **H276研究驗收278/278 PASS', '- **H276研究驗收278/278 PASS**：2007-01-05 FC「かくし芸大会」昼場由一位同期觀眾記錄；14項內容及未中夜場屬單人見證。原文暱稱未映射，不生成成員題材；FC入場規則、票價、抽選率、完整cast未知。research-only，runtime／存檔／replay／0.11不變。');
const inventoryEntry = `### 2007年正月FC「かくし芸大会」昼場同期粉絲報告（H276；S1296／C1307）\n\n- 2007-01-05當日的AKB48＠メモリスト文章直接可讀；一名作者自述到場，記錄14個表演編號、約13:18–15:32個人所見時段，以及自己未抽中夜場。\n- 觀感、時間及抽選結果限單人證言；不把暱稱映射到canonical身份，不推官方完整cast、FC資格／費用／抽選率、觀眾量或夜場演目。\n- +1來源／主張／團體事件，0成員候選／身份／人年／日期事實；matrix 265／264；research-only。1月4日相連報告cache miss並排除於本批。詳見[H276研究稿](docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md)。\n\n`;
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2006年成人の日與劇場班表'), '### 2007年正月FC「かくし芸大会」昼場同期粉絲報告（H276', inventoryEntry);
replaceLine('README.md', '> 研究狀態（2026-11-07）：', '> 研究狀態（2026-11-07）：R15累積1,295來源、1,307主張、1,039團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H276續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276保存一名觀眾的2007年FC才藝活動昼場報告、暱稱不映射。History matrix 265列（264檢查／248缺口／16局部／1參考／0完整）；指定研究validator目標278項。H244–H276均research-only，runtime／存檔／replay／0.11未改.');
replaceLine('README.md', '研究資料索引更新至', '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H276續查2005–2007早期活動、成員範圍、地域與生活階段入口。H274交叉核對早期名冊快照，H275記錄匿名成人式與劇場班表衝突回顧；H276新增2007-01-05單一觀眾的FC「かくし芸大会」昼場記錄，原文暱稱未映射，1月4日文章cache miss排除。現有1,295來源、1,307主張、1,039團體事件、3,864成員候選、989已核人年、日期事實2,552；名冊範圍9筆。History matrix 265列（264檢查／248缺口／16局部／1參考／0完整）；指定研究驗證器目標278項。H244–H276仍research-only，runtime／存檔／replay／0.11未改。詳見[H276研究稿](docs/research/akb-2007-new-year-fc-talent-show-daytime-h276.md)、[當前交接](CODEX_HANDOFF.md)。');

console.log('H276 source, claim, group event, matrix, report and handoff files synchronized. Run the specified R15 research validator next.');
