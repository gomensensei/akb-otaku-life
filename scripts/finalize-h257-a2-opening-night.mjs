import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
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
const reportPath = 'docs/research/akb-2006-team-a-2nd-stage-opening-h257.md';
if (sources.length !== 1273 || claims.length !== 1277 || events.length !== 1024 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![249, 250].includes(matrix.rows.length)) {
  throw new Error('H257 research data or derived matrix is not at the expected checkpoint.');
}
const claim = claims.find((row) => row.id === 'AKB15-C1277');
const stageClaim = claims.find((row) => row.id === 'AKB15-C286');
const stageEvent = events.find((row) => row.id === 'akb-2006-team-a-2nd-stage-recording-cast');
if (!claim || !stageClaim || !stageEvent) throw new Error('H257 claim or linked stage-period event is incomplete.');
for (const sourceId of claim.source_ids) {
  const source = sources.find((row) => row.id === sourceId);
  if (!source) throw new Error(`H257 claim references missing source ${sourceId}`);
  if (!source.claims.includes('AKB15-C1277')) source.claims.push('AKB15-C1277');
}
const existing = matrix.rows.find((row) => row.id === 'H257');
if (existing && existing.claim_ids.join('|') !== 'AKB15-C1277|AKB15-C286|AKB15-C532|AKB15-C533') throw new Error('Existing H257 matrix row conflicts with this evidence.');

const report = `# H257 — Team A 2nd Stage「会いたかった」初日與一場限定排程

## 從預告到初日

2006年3月28日，AKB48 Official Blog公布4月新體制，列出Team A主要演出日為星期一、三、五、日，Team K為星期二、四、六，並表示雙隊制度希望協助健康管理與學業兼顧。這是制度目的的說明，不是已量度的健康或學業結果；活動和採訪亦可令公演日調整。

官方Blog於3月28日預告Team A新公演初日為4月15日。3月29日再細化初日安排：Team K 4月1日與Team A 4月15日的初日均只有18:00一場，沒有13:00場。現行官方Chronicle現列4月15日為Team A 2nd Stage「会いたかった」初日；AKB48官方收錄公演頁列該Stage於4月15日至8月11日演出，並記20名錄音收錄成員。

因此，4月15日是已由官方回顧確認的Stage初日，3月28／29日是玩家可能提早得知的安排。錄音名單不能代替初日出演名單；官方公告也沒有提供票價、抽選方式、入場上限、當晚實到觀眾數或任何玩家入場證據。

## 對玩家人生的條件化設計（未實作）

- 18:00單場會把當日學校／工作／輪班、照顧家人、交通距離與所在地變成實際限制；角色可以請假、下課趕到、改日再看、只讀後續報告或完全錯過。這些是玩法分支，不能寫成原來粉絲的普遍經驗。
- 官方公布雙隊主要週表及「較易兼顧健康管理和學業」的制度目的，可成為「平日公演增加，但成員是否因此更容易兼顧生活」的玩家觀察線；個人健康、學業成果及4月15日實際attendance均未證實。
- 如果玩家早前已讀到1月人氣投票至2月底的回顧解說，之後看見4月15日新Stage，可以把「意見只作unit與站位參考」記成有限影響感；沒有票數及個人因果，不能讓玩家決定某成員登台、站位或隊伍歸屬。
- Stage名稱「会いたかった」可在8月30日官方宣布它成為DefSTAR主流出道單曲時形成延後回響；這是跨月故事連結，不應把4月Stage初日寫成當天已經主流出道。

## 索引與驗收

- 新增C1277並補強既有Team A 2nd Stage記錄；沿用S01、S309、S546、S547，不新增來源、團體事件、成員候選或人年。既有20個錄音收錄成員題材維持原本的「期間／錄音cast」語義。
- 更新後總數：1,273來源／1,277主張／1,024團體事件／3,804成員候選／977已核日期或年度人年／2,500日期事實；完整名冊及人年分母unknown。
- History matrix 250列／249檢查／233 gap／16 partial／1 reference／0 full。指定研究validator 259/259 PASS。本研究只增補歷史來源索引及驗收契約，沒有實作劇場抽選、工時成本、分支或存檔。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行官方年表索引列2006-04-15為Team A 2nd Stage初日；舊年份頁本輪未能直讀。
- [AKB48 Official Blog：「4月からの新体制」](https://ameblo.jp/akihabara48/entry-10010676688.html)：2006-03-28公布雙隊每週主要公演日、宣稱易兼顧健康管理及學業（制度目的），並預告Team A初日4月15日。
- [AKB48 Official Blog：「チーム編成及びAKB４８概念について」](https://ameblo.jp/akihabara48/entry-10010723578.html)：2006-03-29列出4月15日18:00單場、沒有13:00場，並說明早期投票結果參考於unit與站位。
- [AKB48官方收錄公演頁：Team A 2nd Stage「会いたかった」](https://www.akb48.co.jp/studio_recordings_collection/a2/index.php)：列演出期間、曲目與20名錄音收錄成員；不提供每場出席名單。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H257',
  subject: 'Team A 2nd Stage「会いたかった」初日、18時單場及錄音cast界線',
  year_range: '2006-03-28/29 advance schedule / 2006-04-15 opening / 2006-08-11 stage period end',
  claim_ids: ['AKB15-C1277', 'AKB15-C286', 'AKB15-C532', 'AKB15-C533'],
  claim_source: paths.claims,
  research_status: 'Current official Chronicle and stage-recording archive confirm the Apr. 15 first day and Apr. 15–Aug. 11 period; contemporaneous official blogs announced the date and one 18:00 show. Recording credits do not establish opening-night cast; admission rules and actual attendance remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Separate the March 28/29 schedule from retrospective opening confirmation. Preserve the single 18:00 show and no 13:00 performance. Do not substitute the 20 recording credits for the opening-night cast, or invent ticket price, ballot, attendance or player entry. A future player route must vary by location, work/school time, leave, travel and missed/delayed discovery; the vote is only an organizational reference and must not determine a named member’s lineup. Remains research-only until implemented and save/replay exercised.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.sources}#AKB15-S309`,
    `${paths.sources}#AKB15-S546`,
    `${paths.sources}#AKB15-S547`,
    `${paths.claims}#AKB15-C1277`,
    `${paths.claims}#AKB15-C286`,
    `${paths.claims}#AKB15-C532`,
    `${paths.claims}#AKB15-C533`,
    `${paths.events}#akb-2006-team-a-2nd-stage-recording-cast`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one retrospective first-day claim and enriches the existing stage-period/recording-cast event; no new source, event, member candidate or member-year. Attendance and ticket mechanics remain unknown.'
};
if (!existing) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
writeJson(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [pattern, replacement] of [
  [/claims\.length === 1276/g, 'claims.length === 1277'],
  [/historyMatrix\.counts\.rows === 249/g, 'historyMatrix.counts.rows === 250'],
  [/historyMatrix\.counts\.checks === 248/g, 'historyMatrix.counts.checks === 249'],
  [/historyMatrix\.counts\.gap === 232/g, 'historyMatrix.counts.gap === 233'],
]) validator = validator.replace(pattern, replacement);
if (!validator.includes("check('H257 keeps the A2 opening schedule, actual first day and recording cast separate'")) {
  const marker = "check('H256 keeps the first theater ballot distinct from its later stage reference', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate validator insertion point for H257.');
  const block = `check('H257 keeps the A2 opening schedule, actual first day and recording cast separate', () => {
  const chronicle = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1277');
  const stage = claims.find((row) => row.id === 'AKB15-C286');
  const schedule28 = claims.find((row) => row.id === 'AKB15-C532');
  const schedule29 = claims.find((row) => row.id === 'AKB15-C533');
  const event = groupEvents.find((row) => row.id === 'akb-2006-team-a-2nd-stage-recording-cast');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H257');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(chronicle?.claims.includes('AKB15-C1277') && chronicle?.observed_via.includes('H257 checked the current official Chronicle search result') && claim?.event_date === '2006-04-15' && claim?.known_since === '2006-03-29' && claim?.source_ids.includes('AKB15-S309'), 'H257 must preserve first-day confirmation, advance knowledge and stage archive cross-reference');
  requireValue(schedule28?.claim.includes('4月15日') && schedule29?.source_ids.includes('AKB15-S547') && claim?.claim.includes('沒有13:00場') && event?.event_date === '2006-04-15/2006-08-11', 'H257 must keep the contemporaneous one-show schedule and stage period distinct');
  requireValue(claim?.claim.includes('20名錄音收錄成員') && claim?.claim.includes('不等於4月15日實際出演名單') && event?.actual_attendance.includes('not a per-performance attendance roster') && event?.scope_note.includes('no 13:00'), 'H257 must not turn recording credits into an opening-night cast or attendance list');
  requireValue(matrixRow?.claim_ids.includes('AKB15-C1277') && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('沒有實作劇場抽選') && report.includes('錄音名單不能代替初日出演名單'), 'H257 remains research-only and retains conditional access and no invented cast');
  requireValue(sources.length === 1273 && claims.length === 1277 && groupEvents.length === 1024 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 250 && historyMatrix.counts.checks === 249 && historyMatrix.counts.gap === 233, 'H257 totals must synchronize without new sources, events, member rows or closed denominators');
});

`;
  validator = `${validator.slice(0, index)}${block}${validator.slice(index)}`;
}
writeFileSync(validatorPath, validator, 'utf8');

const h257Line = '- [x] H257（2026-11-06）：AKB48官方年表確認Team A 2nd Stage「会いたかった」於2006-04-15初日；官方同期Blog於3月28日預告日期、3月29日說初日18:00單場且無13:00場；官方錄音頁列4月15日至8月11日演出期及20名錄音成員，不作初日cast。沿用S01／S309／S546／S547新增C1277並擴充既有群體事件，0新增來源／事件／成員候選／人年。總數1,273／1,277／1,024／3,804／977；矩陣250／249／233；研究validator 259/259 PASS。票價、抽選、入場數、實際cast／觀眾與玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見[H257研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H256（'), [h257Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H256（'), [h257Line]);
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H256（'), [h257Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 2006年劇場人氣投票'), [
  '### Team A 2nd Stage「会いたかった」初日與排程（H257；S01／S309／S546／S547；C1277）', '',
  '- 官方現行Chronicle列2006-04-15為初日；3月28日Blog預告初日，3月29日指18:00單場且無13:00場。官方收錄頁列4月15日至8月11日演出期間與20名錄音成員；不當成初日具名出演名單。',
  '- 新增1主張並擴充既有Stage記錄，無新增來源／團體事件／成員題材／人年。票價、抽選、入場數及玩家到場未知；詳見[H257研究稿](' + reportPath + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,273來源、1,277主張、1,024團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 250列（249檢查／16局部／233缺口／1參考／0完整）；指定研究validator 259/259 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,273來源、1,277主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H257續查1期劇場初期、具名成員公開工作及媒體接觸；H255區分1月6日單曲發售決定與2月1日發行。H256補早期人氣投票與A2站位參考；H257核Team A 2nd Stage「会いたかった」初日與18:00單場排程，20名錄音cast不作初日名單。History matrix 250列（249檢查／233缺口／16局部／1參考／0完整）；指定研究validator 259/259 PASS。H244–H257均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H257續查1期早期活動與媒體接觸；H257把3月28／29日的Team A新公演預告、4月15日官方回顧初日及20名錄音cast分開，18:00只有一場，票務及初日cast未知。現有1,273來源、1,277主張、1,024團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 250列（16局部／233缺口／1參考／0完整；249檢查），研究validator 259/259 PASS。H233–H257仍research-only，runtime／存檔／replay／0.11未改。詳見[H257研究稿](' + reportPath + ')、[H256研究稿](docs/research/akb-2006-local-popularity-vote-and-stage-input-h256.md)、[H255研究稿](docs/research/akb-2006-sakura-no-hanabiratachi-release-decision-h255.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H257。**Team A 2nd Stage「会いたかった」初日為2006-04-15；3月28日官方Blog預告日期，3月29日列18:00單場、無13:00場；官方收錄頁列4月15日至8月11日及20名錄音收錄成員，不代表初日出演者。新增C1277，沿用S01／S309／S546／S547並擴充既有Stage事件，0新增來源／團體事件／成員候選／人年。總數1,273來源／1,277主張／1,024團體事件／3,804成員候選／977已核人年／2,500日期事實；矩陣250／249／233，研究validator 259/259 PASS。票價、抽選、入場數、初日cast及玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-team-a-2nd-stage-opening-h257.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,273來源、1,277主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批259/259 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：追查A2初日或首月中可直接取回的同期觀演／官方報告，限定單一目擊者陳述，不推成完整cast、普遍售罄或普通觀眾的共同飯圈情緒；票價／入場條件若無原始資料則保留unknown。');

replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H256目前總數'), '- H257目前總數1,273／1,277／1,024／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣250列／249檢查／233缺口／16局部／1參考／0完整；指定研究validator 259/259 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H256後目前索引'), '- H257後目前索引為1,273／1,277／1,024／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 259/259 PASS，runtime未改。');

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,273、主張1,277；群體事件1,024、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H257指定研究validator 259/259 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,273來源'), '- **史料庫**：1,273來源／1,277主張／1,024團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,024個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、233個缺口。H253–H257只新增歷史團體回顧／媒體規則資料，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H257 — Team A 2nd Stage「会いたかった」初日與單場排程。',
    '- Completed: current official chronology confirms Apr. 15 as the opening; official blogs announced the date and one 18:00 show with no 13:00 performance; the stage archive gives the period and 20 recording credits. Opening-night lineup and attendance remain unknown.',
    '- Evidence: 0 new sources / 1 claim / 0 new group events / 0 member candidates / 0 member-years; one existing stage record enriched. Current total: 1,273 sources / 1,277 claims / 1,024 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 250 rows / 249 checks / 233 gaps / 16 partial / 1 reference / 0 full; designated research validator expected 259/259. No runtime behavior is claimed.',
    '- Story-design lead only: one Saturday 18:00 opening can interact with school/work, shifts, travel and family duties; no ticket price, ballot or entry odds are inferred.',
    '- Remaining: seek a directly accessible contemporaneous or first-person opening-night report; keep one witness separate from full attendance/cast and do not generalize it into fan sentiment.',
    '- Runtime/save/replay/0.11: unchanged; H255–H257 remain research-only.', '',
  ]);
});

console.log(JSON.stringify({ batch: 'H257 finalized', report: reportPath, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 259 } }, null, 2));
