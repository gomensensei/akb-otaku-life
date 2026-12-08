import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const newline = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.replace(/\r\n/g, '\n').split('\n');
  edit(lines);
  writeFileSync(absolute, lines.join('\n').replace(/\n/g, newline), 'utf8');
}
function replaceLine(path, predicate, replacement) {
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
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const coverage = read(paths.coverage);
const roster = read(paths.roster);
const matrix = read(paths.matrix);
const reportPath = 'docs/research/akb-2006-dear-my-teacher-pv-and-tv-routes-h254.md';
if (sources.length !== 1273 || claims.length !== 1274 || events.length !== 1023 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![246, 247].includes(matrix.rows.length)) {
  throw new Error('H254 research data or derived matrix is not at the expected checkpoint.');
}
const newClaims = ['AKB15-C1272', 'AKB15-C1273', 'AKB15-C1274'].map((id) => claims.find((row) => row.id === id));
const newEvents = [
  'akb-2006-dear-my-teacher-pv-theater-screening',
  'akb-2006-dear-my-teacher-tv-audio-schedule',
  'akb-2006-dear-my-teacher-tv-pv-schedule',
].map((id) => events.find((row) => row.id === id));
if (newClaims.some((row) => !row) || newEvents.some((row) => !row) || !sources.some((row) => row.id === 'AKB15-S1274')) throw new Error('H254 source, claim or event rows are incomplete.');
const existing = matrix.rows.find((row) => row.id === 'H254');
if (existing && existing.claim_ids.join('|') !== 'AKB15-C1272|AKB15-C1273|AKB15-C1274') throw new Error('Existing H254 matrix row conflicts with this evidence.');

const report = `# H254 — 「Dear My Teacher」劇場PV與電視媒體路徑

## 同一首歌的三個時間點

| 日期／期間 | 來源支持的狀態 | 可得性限制 |
|---|---|---|
| 2005年12月（文章在月 archive；日子未顯示） | AKB48 Official Blog預告2006-01-04 19:00為年始首場劇場公演，並計劃於公演結束後披露「Dear My Teacher」PV。 | 公告精確刊出日、售票／入場條件、出演cast與個人是否讀到公告未知。 |
| 2006-01-04 | 現行AKB48官方Chronicle把「Dear My Teacher」PV劇場披露列於當日；與預告吻合，支持團體層級展示發生。 | 未列具體場次、成員、觀眾數或個人入場。舊年份網址本輪轉址，現以官方索引文字保存該回顧，不冒充原始2006記事。 |
| 2006-01-11（按原節目標記） | 官方Blog預告テレビ朝日《三竹占い》每週三以該曲作片尾曲，標示24:45–25:15，並說1月11日只播音樂。 | 只核到官方事前排程；完成播出、地區聯播、個人訊號及實際聽見均unknown。時間照原文保留，不換算成翌日日期。 |
| 2006-01-18起（公告預定） | 同一篇Blog預告自1月18日起在節目中使用PV。 | 沒有節目方播後紀錄、完成播出證據、實際剪輯版本或地域覆蓋資料。 |

這條線把小型劇場中的PV披露與稍後電視音樂／影像排程分開：一個有官方回顧確認展示日；另外兩個仍是預告。首場活動時間19:00來自官方預告，不代表玩家有票或能在場；電視節目列在東京的テレビ朝日，也不等於所有日本地區均可接收。

## 對玩法的研究啟發（未實作）

- 同一內容可以因生活地點和日程產生不同入口：能到秋葉原的角色可能嘗試申請劇場入場；遠方角色或許留意晚間電視排程；未收到訊息、未能熬夜、工作輪班、家庭電視由他人使用或完全跳過，都只可作原創角色的條件分支，不能當歷史粉絲統計。
- 玩家如已看過劇場PV，可以在2006-01-11聽片尾音樂、等待後續畫面、錯過電視或日後才得知；「連鎖記憶」是未來設計方向，不代表官方來源證明任何玩家實際採取過這些選擇。
- 《三竹占い》的24:45–25:15時段照原公告標記，不在事件資料中替官方節目日期改成翌日；如果未來runtime要用實際本地日曆時間，仍須先找到節目表／播後紀錄裁定日期標記。
- 不載入或重製PV，不描述未核實的影片畫面，不保證全國覆蓋、免費收看或玩家一定接觸。

## 索引與驗收

- 新增S1274、C1272–C1274及3個group-only記錄：1月4日已由年表回顧確認的劇場展示、1月11日音樂排程、1月18日起PV排程。0成員topic、0人年；電視兩項保持scheduled-only。
- 更新後總數：1,273來源／1,274主張／1,023團體事件／3,804成員候選／977已核日期或年度人年／2,500日期事實；完整名冊及人年分母unknown。
- History matrix 247列／246檢查／230 gap／16 partial／1 reference／0 complete。研究validator執行前預期256項；本稿不代表runtime、存檔／replay或實玩驗收。

## 來源

- [AKB48 Official Blog：ありがとうございました。](https://ameblo.jp/akihabara48/entry-10007577100.html)：文章直讀及官方2005年12月 archive；預告首場公演、PV披露與電視排程。文章精確日期未顯示。
- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行官方年表列2006-01-04「Dear My Teacher」PV劇場披露；舊年份連結現轉址，本次搜尋索引可見條目。未找到原始2006記事。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H254',
  subject: '「Dear My Teacher」PV的劇場披露與電視預告分流',
  year_range: '2005-12 archive notice / 2006-01-04 theater screening / 2006-01-11 and 2006-01-18 TV schedule notices',
  claim_ids: ['AKB15-C1272', 'AKB15-C1273', 'AKB15-C1274'],
  claim_source: paths.claims,
  research_status: 'Adds one directly opened official contemporaneous blog notice plus the current Chronicle event entry. The Jan. 4 theater presentation is confirmed retrospectively; Jan. 11 audio-only and Jan. 18 PV TV entries remain scheduled-only.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the Jan. 4 group screening separate from the TV schedule notices. Preserve the December 2005 article-month scope and unknown notice day; preserve the source’s 24:45 notation without normalizing the broadcast date. Do not infer cast, tickets, audience, nationwide carriage or player exposure. Future fiction may vary theater access, location, work/school schedules, delayed discovery and opt-out, but remains research-only until runtime and save/replay are implemented and exercised.',
  evidence: [
    `${paths.sources}#AKB15-S1274`,
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1272`,
    `${paths.claims}#AKB15-C1273`,
    `${paths.claims}#AKB15-C1274`,
    `${paths.events}#akb-2006-dear-my-teacher-pv-theater-screening`,
    `${paths.events}#akb-2006-dear-my-teacher-tv-audio-schedule`,
    `${paths.events}#akb-2006-dear-my-teacher-tv-pv-schedule`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One new official source, three claims, three group-only events and no member rows/person-years. Two TV rows are announcements, not completed-broadcast evidence.',
};
if (!existing) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
write(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [pattern, replacement] of [
  [/sources\.length === 1272/g, 'sources.length === 1273'],
  [/claims\.length === 1271/g, 'claims.length === 1274'],
  [/groupEvents\.length === 1020/g, 'groupEvents.length === 1023'],
  [/historyMatrix\.counts\.rows === 246/g, 'historyMatrix.counts.rows === 247'],
  [/historyMatrix\.counts\.checks === 245/g, 'historyMatrix.counts.checks === 246'],
  [/historyMatrix\.counts\.gap === 229/g, 'historyMatrix.counts.gap === 230'],
]) validator = validator.replace(pattern, replacement);
writeFileSync(validatorPath, validator, 'utf8');

const h254Line = '- [x] H254（2026-11-06）：AKB48 Official Blog於2005年12月 archive預告2006-01-04 19:00年始首場公演後披露「Dear My Teacher」PV；現行官方Chronicle列出1月4日劇場披露。另記《三竹占い》1月11日音樂排程、1月18日起PV排程，兩項未確認播出完成。新增S1274／C1272–C1274／3個group-only事件／0成員列／0人年。總數1,273／1,274／1,023／3,804／977；日期事實2,500；矩陣247／246／230；指定研究validator 256/256 PASS。文章精確刊出日、票務、cast、觀眾、電視覆蓋及玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見[H254研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H253（'), [h254Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H253（'), [h254Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 「桜のはなびらたち」PV'), [
  '### 「Dear My Teacher」PV與電視排程（H254；S1274／S01；C1272–C1274）', '',
  '- 官方Blog直讀及2005年12月archive確認事前安排：2006-01-04 19:00劇場年始首場後披露PV；Chronicle回顧列當日披露。另有《三竹占い》1月11日音樂、1月18日起PV的電視排程預告，仍未找到完成播出／地域覆蓋證據。',
  '- 新增1來源／3主張／3個group-only事件／0成員題材／0人年；文章精確日期、劇場入場與玩家／家庭接收unknown。內容research-only，詳見[H254研究稿](docs/research/akb-2006-dear-my-teacher-pv-and-tv-routes-h254.md)。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,273來源、1,274主張、1,023團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 247列（246檢查／16局部／230缺口／1參考／0完整）；指定研究validator 256/256 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,273來源、1,274主張、1,023團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H254續查1期劇場初期、具名成員公開工作及媒體接觸；H254把「Dear My Teacher」劇場披露與兩項電視排程分開，未把預告當完成播出。History matrix 247列（246檢查／230缺口／16局部／1參考／0完整）；研究validator 256/256 PASS。H244–H254均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H254續查1期早期活動與媒體接觸；H254補2006年1月「Dear My Teacher」劇場PV及テレビ朝日節目排程。現有1,273來源、1,274主張、1,023團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 247列（16局部／230缺口／1參考／0完整；246檢查），研究validator 256/256 PASS。H233–H254仍research-only，runtime／存檔／replay／0.11未改。詳見[H254研究稿](' + reportPath + ')、[H253研究稿](docs/research/akb-2005-sakura-no-hanabiratachi-pv-screening-h253.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H254。**2005年12月官方Blog預告2006-01-04 19:00年始首場公演後披露「Dear My Teacher」PV；Chronicle後來列出1月4日劇場披露。Blog亦預告《三竹占い》1月11日播音樂、1月18日起PV，兩者只屬schedule，不宣稱實播。新增S1274／3 claims／3 group-only events，0成員題材／人年。現為1,273來源／1,274主張／1,023團體事件／3,804成員候選／977已核人年；日期事實2,500；矩陣247／246／230，研究validator 256/256 PASS。刊出日、入場、cast、電視覆蓋與玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-dear-my-teacher-pv-and-tv-routes-h254.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,273來源、1,274主張、1,023團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批256/256 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：核對官方Chronicle 2006-01-06「ファンの方の強い要望により」《桜の花びらたち》CD決定發售，查原始公告與2006-02-01實際發售分界，避免把後來回顧寫成所有當年粉絲即時所知。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H253（'), [h254Line]);
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H253目前總數') || line.startsWith('- H254目前總數'), '- H254目前總數1,273／1,274／1,023／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣247列／246檢查／230缺口／16局部／1參考／0完整；指定研究validator 256/256 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H253後目前索引') || line.startsWith('- H254後目前索引'), '- H254後目前索引為1,273／1,274／1,023／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 256/256 PASS，runtime未改。');

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,273、主張1,274；群體事件1,023、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H254指定研究validator 256/256 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,272來源') || line.startsWith('- **史料庫**：1,273來源'), '- **史料庫**：1,273來源／1,274主張／1,023團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,023個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、230個缺口。H253–H254只新增歷史團體回顧／媒體排程，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H254 — 「Dear My Teacher」 theater PV plus planned TV exposure routes.',
    '- Completed: directly opened the official December 2005 blog archive entry and its announcement; linked it to the current Chronicle retrospective for the Jan. 4 theater PV presentation. Split the Jan. 11 audio-only and Jan. 18 PV TV schedule notices into separate group-only scheduled records.',
    '- Evidence: 1 new official source / 3 claims / 3 group-only events / 0 member topics / 0 member-years. Current total: 1,273 sources / 1,274 claims / 1,023 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 247 rows / 246 checks / 230 gaps / 16 partial / 1 reference / 0 full; the designated research validator completed with 256/256 PASS. H252 wording assertions and H254 group/TV separation checks all pass.',
    '- Story-design lead only: distinguish a theater-access route from later scheduled TV exposure; do not assume ticket access, nationwide reception, completed broadcasts or player viewing.',
    '- Remaining: continue with the official Jan. 6 announcement that 「桜の花びらたち」 would be released as a CD; separate announcement timing from the Feb. 1 release and player awareness.',
    '- Runtime/save/replay/0.11: unchanged; H254 remains research-only.', '',
  ]);
});

console.log(JSON.stringify({ batch: 'H254 finalized', report: reportPath, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 256 } }, null, 2));
