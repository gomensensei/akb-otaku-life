import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupRoot = resolve(root, 'output/r15/backups/h277-before-sync');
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
  if (!existsSync(source)) throw new Error(`Required H277 sync file missing: ${file}`);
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
  if (startIndexes.length !== 1 || endIndexes.length !== 1 || endIndexes[0] <= startIndexes[0]) throw new Error(`${file}: expected one ordered section range`);
  lines.splice(startIndexes[0], endIndexes[0] - startIndexes[0], ...replacement.split('\n'));
  write(file, lines.join('\n'));
}

const sourceId = 'AKB15-S1297';
const claimId = 'AKB15-C1308';
const eventId = 'akb-2007-new-year-fc-karaoke-daytime-search-excerpt';
const reportPath = 'docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md';
const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト「ＦＣイベント、カラオケ大会（1/4 昼公演）」—検索結果で部分確認',
  url: 'https://akb48.blog.fc2.com/blog-entry-367.html',
  published_at: null,
  publication_date_status: 'Search result exposes 2007/01/04 23:20; the original page could not be retrieved to verify its displayed timestamp.',
  retrieved_at: '2026-11-07',
  source_level: 'D_contemporaneous_fan_report_search_excerpt_only',
  observed_via: 'Search result for the original AKB48＠メモリスト URL exposed the title, a displayed same-day timestamp, the author’s explicit note that this was a provisional partial upload, and excerpts of first-person claims about arrival, a ¥5,000 lucky bag, a ticket number/order, estimated audience size and not winning the night session. Direct opens and the linked entry from the adjacent Jan 5 report returned cache miss. Do not treat excerpted observations or estimates as official price/stock/ticket policy, verified attendance, full article content, complete cast or lottery odds.',
  content_sensitivity: 'public_single_fan_report; no user identity or private information retained',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only; no full article or media mirrored',
  claims: [claimId],
  retrieval_status: 'search_result_excerpt_only; original article direct open returned cache miss; article itself labels upload provisional; no independent official access record retrieved',
};
const claim = {
  id: claimId,
  claim: 'AKB48＠メモリスト搜尋結果顯示一篇標題為「ＦＣイベント、カラオケ大会（1/4 昼公演）」的頁面，頁面時間摘錄為2007/01/04 23:20，並明言內容是暫定、逐步上載。可見的第一人稱摘錄稱作者約11時到場、買了5,000円福袋、未抽中特典、持票券編號118並自述約第22巡，按號碼推估入場者約232人；又稱夜場抽選未中、沒有參加。原文未能直讀，故以上只記為搜尋摘錄所展示的一人說法，尤其232是作者推算，不是官方人數；不得當成正式票價、福袋存量／價值、票務制度或抽選率。',
  source_ids: [sourceId],
  event_date: '2007-01-04',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The day appears in the indexed article title and its exposed timestamp, but the original page is a cache miss; treat the date as search-index-reported, not independently rechecked.',
  verification_status: 'search_index_excerpt_only; original post and its explicitly provisional full text not retrieved; every detail remains attributed to one reported attendee',
  claim_type: 'FAN_CLUB_KARAOKE_AND_LUCKY_BAG_SINGLE_FAN_SEARCH_EXCERPT',
  module: 'GROUP_HISTORY_AND_FAN_LIFE',
  sensitivity: 'normal',
  content_sensitivity: 'Public fan report metadata and limited factual paraphrase; no username or private profile details stored.',
  rights_status: 'limited_factual_paraphrase_only',
  content_review_status: 'May be retained as a low-confidence research lead for a fictional fan who weighs a reported purchase against time and event access, or later reads a partial report after missing the night session. No player purchase, attendance, financial consequence, official event rule, odds, or consensus reaction is established; require direct-source retrieval or corroboration before runtime use.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-01-04',
  known_since: null,
  kind: 'fan_club_new_year_karaoke_daytime_single_fan_search_excerpt',
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'search-result excerpt only; original same-day fan report and its full context unavailable; all attendee details remain attributed and provisional',
  actual_attendance: 'The indexed excerpt contains one author’s first-person attendance, purchase, ticket-number and missed-night claims. It also exposes that the article was marked provisional. The original page could not be directly read; neither attendance, inferred audience size nor access details are independently verified.',
  playability: 'research_only; at most a later archival lead for time/budget trade-offs, after direct source or corroboration; no purchase prompt, ticket-access condition, lottery probability or runtime branch is implemented',
  scope_note: 'Keep this Jan 4 snippet separate from the directly opened Jan 5 daytime talent-show report. Preserve ¥5,000 and the approx. 232 attendance only as one search-indexed author’s statements/estimate; do not convert them into an official price, inventory, event total, ticket rule, cast, night result, player outcome or fanbase-wide experience. No participant aliases are mapped.',
};
appendJson('data/research/2026-10-25-akb-milestones/sources.json', sourceId, source);
appendJson('data/research/2026-10-25-akb-milestones/claims.json', claimId, claim);
appendJson('data/research/2026-10-25-akb-milestones/events.json', eventId, event);

const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
const matrixRow = {
  id: 'H277',
  subject: '2007年1月4日FCカラオケ昼場：原頁不可讀的福袋／抽籤單人見證摘錄',
  year_range: '2007-01-04; date and 23:20 timestamp exposed only through a search result',
  claim_ids: [claimId],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'search-result excerpt only; original report explicitly described as provisional but direct page returns cache miss',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve every price, ticket detail, attendance estimate and missed-night statement as one search-indexed attendee claim. Do not treat ~232 as an official count or infer ticket rules, rates, cast, member identity, broad fan behavior or player access. Keep Jan 4 distinct from H276 Jan 5. No runtime use until the original or independent corroboration is directly reviewed.',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${sourceId}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claimId}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Research-only, low-confidence lead; +1 source/claim/group event; 0 member candidates, identities, date facts or member-years. Original direct page and official access/ticket sources remain unavailable.',
};
const existingRow = matrix.rows.find((row) => row.id === 'H277');
if (existingRow) {
  if (JSON.stringify(existingRow) !== JSON.stringify(matrixRow)) throw new Error('H277 matrix row exists with different data');
} else matrix.rows.push(matrixRow);
matrix.counts = { ...matrix.counts, rows: 266, checks: 265, fully_verified_contracts: 0, partial_mechanism: 16, gap: 249, reference_study_only: 1 };
writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');

const report = `# H277 — 2007年1月4日FCカラオケ昼場：原頁不可讀的粉絲報告摘錄\n\n## 研究問題\n\nH276已保存1月5日可直接閱讀的昼場才藝活動見證；這批追到前一天的FCカラオケ昼場頁面，但原文直連仍回傳cache miss。搜尋結果公開的片段涉及到場時間、福袋支出與一次抽選落空，正好能成為後續「時間／預算／想看更多」玩法的研究線索；來源層級不足以作現行遊戲事件。\n\n## 可見摘錄與限制\n\n搜尋結果顯示頁題為「ＦＣイベント、カラオケ大会（1/4 昼公演）」，內文日期為2007/01/04 23:20，並明說作者先上載暫定內容。摘錄中的作者自述大約11時到場、購買一個5,000円福袋，並稱未抽中特典；另記票券編號、排隊巡次和自行推算的約232人。作者又說自己未抽中夜場，因此沒有參加。\n\n原文章無法直接讀取，以上所有數字都只證明搜尋索引曾展示這些字句；「約232人」是作者按票券號碼作的推算，並非官方統計。福袋定價／存量／內容價值、抽選機制、夜場曲目及入場條件均不能由摘錄升格為已核官方資料。文章本身標明暫定版，所以也不能假設摘錄代表完整文章。\n\n## 玩家生活研究提案（不得接runtime）\n\n若日後找回原文或其他來源交叉核實，可讓不同生活條件形成不同路線：玩家可先花時間排隊與購買、只保留入場預算、遇上上學／上班而遲到，或對額外抽選無興趣；未中夜場後也可讀取可取得的報告、略過或隔年再看。現階段這些只是虛構提案；不把一名粉絲的購買、票號、估算人數或抽選失敗改成玩家必經經驗，更不能用來估算官方抽選率。\n\nH276的1月5日昼場是另一事件，而且有可直接閱讀的觀眾報告；不要合併兩天的表演內容、時間、參與者或票務條件。此批未把暱稱配對成員，也未新增任何成員年度題材。\n\n## 索引與驗收界線\n\n- 新增1個原頁不可讀、只由搜尋結果展示片段的來源（S1297）、1項受限主張（C1308）及1個group-only研究線索。\n- 0成員候選／canonical身份／人年／日期事實；「約232人」維持單一作者估算。\n- 矩陣266列／265檢查／249 gap／16 partial／1 reference／0 complete；名冊及人年分母仍unknown。\n- 指定研究驗證器279/279 PASS。此筆為research-only，不表示已可玩或已驗證遊戲票務。\n\n## 來源\n\n- [AKB48＠メモリスト：ＦＣイベント、カラオケ大会（1/4 昼公演）](https://akb48.blog.fc2.com/blog-entry-367.html)：搜尋結果部分摘錄；原頁直連cache miss，頁面自身標為暫定。\n`;
const reportFile = resolve(root, reportPath);
if (existsSync(reportFile)) {
  if (readFileSync(reportFile, 'utf8') !== report) throw new Error(`Existing ${reportPath} differs from expected H277 report`);
} else writeFileSync(reportFile, report, 'utf8');

const validatorFile = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorFile, 'utf8');
for (const [from, to] of [
  ['sources.length === 1295', 'sources.length === 1296'],
  ['claims.length === 1307', 'claims.length === 1308'],
  ['groupEvents.length === 1039', 'groupEvents.length === 1040'],
  ['historyMatrix.counts.rows === 265', 'historyMatrix.counts.rows === 266'],
  ['historyMatrix.counts.checks === 264', 'historyMatrix.counts.checks === 265'],
  ['historyMatrix.counts.gap === 248', 'historyMatrix.counts.gap === 249'],
]) validator = validator.replaceAll(from, to);
const h277Check = `\ncheck('H277 keeps the Jan 4 FC karaoke fan account search-excerpt-only and separate from Jan 5', () => {\n  const source = sources.find((row) => row.id === 'AKB15-S1297');\n  const claim = claims.find((row) => row.id === 'AKB15-C1308');\n  const event = groupEvents.find((row) => row.id === 'akb-2007-new-year-fc-karaoke-daytime-search-excerpt');\n  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H277');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md'), 'utf8');\n  requireValue(source?.source_level === 'D_contemporaneous_fan_report_search_excerpt_only' && source?.retrieval_status.includes('search_result_excerpt_only') && source?.observed_via.includes('provisional partial upload') && source?.claims.join('|') === 'AKB15-C1308', 'H277 source must remain search-result-only, provisional and attributed to its author');\n  requireValue(claim?.event_date === '2007-01-04' && claim?.known_since === null && claim?.claim.includes('搜尋摘錄') && claim?.claim.includes('232是作者推算') && claim?.source_ids.join('|') === 'AKB15-S1297', 'H277 must keep the indexed date tentative and explicitly limit all numerical statements to one search excerpt');\n  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.known_since === null && event?.actual_attendance.includes('one author') && event?.playability.startsWith('research_only;') && !memberEvents.some((row) => row.source_ids.includes('AKB15-S1297')), 'H277 must not infer member identities, independent attendance, or runtime access');\n  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1308' && matrixRow.runtime_status === 'gap' && matrixRow.runtime_verified === false && matrixRow.acceptance_contract.includes('one search-indexed attendee claim') && report.includes('cache miss') && report.includes('未新增任何成員'), 'H277 report and matrix must preserve the low-confidence boundary and separate Jan 4 from Jan 5');\n  requireValue(sources.length === 1296 && claims.length === 1308 && groupEvents.length === 1040 && memberEvents.length === 3864 && coverage.counts.known_verified_member_year_records === 989 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2552 && historyMatrix.counts.rows === 266 && historyMatrix.counts.checks === 265 && historyMatrix.counts.gap === 249, 'H277 totals must add one source/claim/group event, preserve member/date counts and keep unknown denominators');\n});\n`;
if (validator.includes("check('H277 keeps the Jan 4 FC karaoke")) {
  if (!validator.includes("const source = sources.find((row) => row.id === 'AKB15-S1297');")) throw new Error('Different H277 validator check already exists');
} else {
  const anchor = 'const result = {';
  if (validator.split(anchor).length !== 2) throw new Error('Expected one validator result anchor');
  validator = validator.replace(anchor, `${h277Check}\n${anchor}`);
}
writeFileSync(validatorFile, validator, 'utf8');

const batch = '- [x] H277（2026-11-07）：1月4日FCカラオケ文章原頁仍cache miss，只能使用搜尋結果顯示的暫定片段，保存一名作者報告的福袋／票號／夜場落選，不把約232人推算或金額升格為官方規則。新增1來源／主張／group-only線索；0成員候選／身份／人年／日期事實。總數1,296／1,308／1,040／3,864／989／2,552；分母unknown；矩陣266／265／249 gap／16 partial／1 reference／0 complete；指定validator 279/279 PASS。H20仍runtime gap，0.11／存檔／replay未改。詳見[H277研究稿](docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md)。';
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H276（2026-11-07）'), '- [x] H277（2026-11-07）', batch);
replaceSection('PROGRESS.md', '## Latest working batch', '## Session handoff template', `## Latest working batch\n\n- Batch: H277 — 2007年1月4日FCカラオケ昼場的搜尋索引摘錄。\n- Evidence: original AKB48＠メモリスト post cannot be opened; the search result exposes a provisional-article note and one attendee’s bag/ticket/night-session account. Treat all numbers and estimates as search-excerpt testimony only.\n- Index delta: +1 search-excerpt source／+1 bounded claim／+1 group-only lead; +0 named member candidates, identities, date facts and member-years. Aggregate: 1,296 sources／1,308 claims／1,040 group events／3,864 member candidates／989 known member-years／2,552 date facts; full denominators unknown.\n- Acceptance: matrix 266 rows／265 checks／249 gaps／16 partial／1 reference／0 complete; specified research validator 279/279 PASS.\n- Remaining: direct Jan 4 report, official price/stock/ticket/eligibility rules, independent attendance and full cast remain unknown. H276 Jan 5 stays a separate direct report.\n- Runtime/save/replay/0.11: unchanged.\n\n`);
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H276（2026-11-07）'), '- [x] H277（2026-11-07）', batch);
replaceLine('CODEX_HANDOFF.md', '- **最新批次：H276', '- **最新批次：H277 2007年1月4日FCカラオケ昼場搜尋索引摘錄。**AKB48＠メモリスト原頁仍cache miss，結果片段顯示作者聲明內容暫定，並摘出一人的福袋／票號／未中夜場報告。0成員候選／人年／日期事實；不把作者約232人估算或價格當官方規則。新增1來源／主張／group-only線索；總數1,296／1,308／1,040／3,864／989／2,552，完整分母unknown；矩陣266／265／249 gap／16 partial／1 reference／0 complete；指定validator 279/279 PASS。H276 1月5日昼場仍分開保存為可直讀單人見證；0.11／存檔／replay未改。詳見[H277稿](docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md)。');
replaceLine('CODEX_HANDOFF.md', '- **目前索引總數：**1,295來源、1,307主張、1,039團體事件', '- **目前索引總數：**1,296來源、1,308主張、1,040團體事件');
replaceLine('CODEX_HANDOFF.md', '- 研究驗證器 node scripts/validate-r15-research.mjs：H276累計278/278 PASS；', '- 研究驗證器 node scripts/validate-r15-research.mjs：H277累計279/279 PASS；');
replaceLine('CODEX_HANDOFF.md', '- **下一步（依使用者優先次序）**：先從AKB48＠メモリスト可讀的1月5日「関連記事」', '- **下一步（依使用者優先次序）**：續追1月4日原文（blog-entry-367）及作者2025年遷移至note的同週「イベント連発」文章，確認搜尋索引展示內容是否可直讀或可由第二份來源交叉核對；不可將線索變成官方票務／成員事實。再沿2005–2007早期來源補足公開活動、成員身份與生活階段。');
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- **H276研究驗收'), '- **H277研究驗收279/279 PASS', '- **H277研究驗收279/279 PASS**：1月4日FCカラオケ文章的原頁不可讀，僅存一名粉絲報告的搜尋摘錄；文中自稱暫定。價格、福袋量、票號、約232人推算及未中夜場均不升格為官方資料。group-only／research-only，runtime／存檔／replay／0.11不變。');
const inventoryEntry = `### 2007年1月4日FCカラオケ昼場搜尋結果摘錄（H277；S1297／C1308）\n\n- AKB48＠メモリスト原頁直連cache miss；搜尋結果露出「暫定版」標記及一位作者的福袋購買、票號／巡次、估算觀眾數與未中夜場敘述。\n- 只存單人搜尋摘錄，不當官方票價／存量／抽選率／入場數；約232人是作者推算。與H276可直讀的1月5日才藝活動分開。\n- 新增1來源／主張／group-only線索，0成員候選／身份／人年／日期事實；research-only。詳見[H277研究稿](docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md)。\n\n`;
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2007年正月FC「かくし芸大会」昼場同期粉絲報告'), '### 2007年1月4日FCカラオケ昼場搜尋結果摘錄（H277', inventoryEntry);
replaceLine('README.md', '> 研究狀態（2026-11-07）：', '> 研究狀態（2026-11-07）：R15累積1,296來源、1,308主張、1,040團體事件、3,864成員事件候選；420身份、49條路徑、989個已核日期／年度人年、2,552筆日期事實。完整名冊及人年分母仍unknown。H239–H277續查2005–2007早期活動與地域／生活階段線索；H271–H273交叉核對Team A A1/A2/A3錄音範圍並補宇佐美友紀DVD入口；H274分開早期甄選／排練／典禮人數與具名快照；H275保存匿名成人式／劇場缺席回顧；H276記錄1月5日FC才藝昼場直讀見證；H277只保存1月4日FC卡拉OK頁的搜尋索引單人摘錄，金額及人數估算均未核實。History matrix 266列（265檢查／249缺口／16局部／1參考／0完整）；指定研究validator 279/279 PASS。H244–H277均research-only，runtime／存檔／replay／0.11未改.');
replaceLine('README.md', '研究資料索引更新至', '研究資料索引更新至2026-11-07，歷史事件資料截止2026-10-23。H239–H277續查2005–2007早期活動、成員範圍、地域與生活階段入口。H274交叉核對早期名冊快照，H275記錄匿名成人式與劇場班表衝突回顧；H276新增2007-01-05單一觀眾的FC「かくし芸大会」昼場直讀報告；H277新增2007-01-04卡拉OK頁的搜尋摘錄低信度線索，原頁cache miss、作者聲明暫定，作者估算不當官方人數。現有1,296來源、1,308主張、1,040團體事件、3,864成員候選、989已核人年、日期事實2,552；名冊範圍9筆。History matrix 266列（265檢查／249缺口／16局部／1參考／0完整）；指定研究驗證器279/279 PASS。H244–H277仍research-only，runtime／存檔／replay／0.11未改。詳見[H277研究稿](docs/research/akb-2007-new-year-fc-karaoke-daytime-search-excerpt-h277.md)、[當前交接](CODEX_HANDOFF.md)。');
console.log('H277 source, claim, group-only event, matrix, report and handoff files synchronized. Run the specified R15 research validator next.');
