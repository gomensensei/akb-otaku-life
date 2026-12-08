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
const reportPath = 'docs/research/akb-2006-sakura-no-hanabiratachi-release-decision-h255.md';
if (sources.length !== 1273 || claims.length !== 1275 || events.length !== 1024 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![247, 248].includes(matrix.rows.length)) {
  throw new Error('H255 research data or derived matrix is not at the expected checkpoint.');
}
const claim = claims.find((row) => row.id === 'AKB15-C1275');
const event = events.find((row) => row.id === 'akb-2006-sakura-no-hanabiratachi-first-single-announcement');
const chronicle = sources.find((row) => row.id === 'AKB15-S01');
if (!claim || !event || !chronicle?.claims.includes('AKB15-C1275')) throw new Error('H255 source, claim or event row is incomplete.');
const existing = matrix.rows.find((row) => row.id === 'H255');
if (existing && existing.claim_ids.join('|') !== 'AKB15-C1275') throw new Error('Existing H255 matrix row conflicts with this evidence.');

const report = `# H255 — 「桜の花びらたち」發售決定公告與實際發行分開記錄

## 官方年表回顧的1月6日決定

AKB48現行官方Chronicle的2006年1月欄把1月6日列為：因「ファンの方の強い要望により」，決定於2月1日將「桜の花びらたち」作為AKB48第一張單曲發行。這補上了既有2月1日發售線之前的決定節點。

證據限度要留在事件資料裡：本輪只在官方年表搜尋結果中看到這條回顧；舊年份頁面無法直讀，也沒有找回2006年1月6日的同期原始公告。因此，1月6日是年表標示的事件日期，不等同已確認玩家當天可見的公告時間。來源用「粉絲強烈要求」描述決定背景，但沒有交代請求者人數、身份、發聲途徑、營運決策細節，也不能把它概括成全體粉絲共同意見。

## 三個日期節點不能合併

| 日期 | 目前可核實內容 | 不應由此推論 |
|---|---|---|
| 2006-01-06 | 官方現行回顧年表記錄發售決定，並歸因於粉絲強烈要求。 | 原始公告文本、何時傳到每位粉絲、請求數量或所有人反應。 |
| 2006-02-01 | 同期ORICON報道記錄CD發行與媒體發布會；官方商品目錄／ORICON作品頁列發售日。 | 每位玩家已買CD、參與公開活動，或作品即時成為全國熱門。 |
| 2006-10-25 | 後續「会いたかった」DefSTAR作品屬主流出道節點，和這次獨立製作發行分開。 | 把「第一張單曲」直接翻成主流出道。 |

## 玩法研究方向（未實作）

- 若角色早前已透過有來源支持的劇場或媒體接觸認識這首歌，往後得知CD將發行時，可以把「熟悉的劇場歌曲要出CD」寫成個人故事轉折；那是玩家角色的虛構感受，不是史實記錄所有粉絲都曾這樣想。
- 角色可以留意店舖、存零用錢、向同學談起、等待別人分享、完全錯過消息，或到2月才第一次知道這首歌。各種消息路徑尚須另找同期來源，未核實前不得作確定觸發或全國同步事件。
- 不購買也可以繼續故事；不給購買者虛構成員好感，不把「粉絲強烈要求」轉成玩家對團體人氣的自動加成。實際發售、活動行程與角色可及性須各按所在地、年齡、學校／工作時間及財力條件另外設計。

## 索引與驗收

- 新增C1275／1個group-only官方回顧事件，沿用S01；新增0來源、0成員題材、0人年。既有2月1日發售與發布會記錄不重複新增。
- 更新後總數：1,273來源／1,275主張／1,024團體事件／3,804成員候選／977已核日期或年度人年／2,500日期事實；完整名冊及人年分母unknown。
- History matrix 248列／247檢查／231 gap／16 partial／1 reference／0 full。指定研究validator 257/257 PASS。本稿只更新研究資料，並非runtime遭遇或實玩驗收。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：官方現行年表搜尋結果列2006年1月6日發售決定；本輪無法直讀舊年份頁，未取回同期公告。此條按官方回顧保存，不標作同期原始文件。
- [AKB48官方商品目錄：「桜の花びらたち」](https://www.akb48.co.jp/about/discography/detail_cd/?media_id=52)：官方目錄列發售日2006-02-01。另有既存同期ORICON發售報道與發布會資料，已在資料庫C524等項目交叉記錄。
- [ORICON同期新聞：AKB48首支CD單曲發布會](https://www.oricon.co.jp/news/10978/full/)：刊於2006-02-01 17:00，記錄當日CD debut發布會；這不是1月6日的決定公告。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H255',
  subject: '「桜の花びらたち」官方回顧發售決定與2月1日實際發行分開',
  year_range: '2006-01-06 current official retrospective announcement / 2006-02-01 release-day record',
  claim_ids: ['AKB15-C1275'],
  claim_source: paths.claims,
  research_status: 'The current official Chronicle index dates the release decision to Jan. 6 and attributes it to strong fan requests. The contemporaneous notice was not retrieved; existing official catalog and same-day press sources independently support the Feb. 1 release.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve Jan. 6 as a current official retrospective entry with unknown contemporaneous publication and individual awareness. Do not quantify or identify requesting fans, infer universal opinion, purchase, popularity or a player response. Keep the Feb. 1 release and its press events separate from the decision. A future fictional route must allow prior song familiarity, delayed discovery, missed news, no purchase and opt-out, and needs a sourced exposure route before becoming a deterministic trigger.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1275`,
    `${paths.claims}#AKB15-C524`,
    `${paths.events}#akb-2006-sakura-no-hanabiratachi-first-single-announcement`,
    `${paths.events}#akb-indie-first-sakura`,
    `${paths.events}#akb-2006-sakura-no-hanabiratachi-release-day-promo-schedule`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Reuses one official retrospective source for one group-only dated decision record; adds no source, member topic or member-year. The Feb. 1 release and event were already indexed and are not duplicates.'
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
  [/claims\.length === 1274/g, 'claims.length === 1275'],
  [/groupEvents\.length === 1023/g, 'groupEvents.length === 1024'],
  [/historyMatrix\.counts\.rows === 247/g, 'historyMatrix.counts.rows === 248'],
  [/historyMatrix\.counts\.checks === 246/g, 'historyMatrix.counts.checks === 247'],
  [/historyMatrix\.counts\.gap === 230/g, 'historyMatrix.counts.gap === 231'],
]) validator = validator.replace(pattern, replacement);
if (!validator.includes("check('H255 separates the Jan. 6 decision from the Feb. 1 release'")) {
  const marker = "check('H253 keeps the 2005 PV screening as a group-only retrospective record', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate validator insertion point for H255.');
  const block = `check('H255 separates the Jan. 6 decision from the Feb. 1 release', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1275');
  const event = groupEvents.find((row) => row.id === 'akb-2006-sakura-no-hanabiratachi-first-single-announcement');
  const februaryRelease = claims.find((row) => row.id === 'AKB15-C524');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H255');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.claims.includes('AKB15-C1275') && source?.observed_via.includes('H255 checked the current official AKB48 Chronicle search result') && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.event_date === '2006-01-06' && claim?.known_since === null && claim?.claim.includes('未取回同期1月6日原始公告'), 'H255 must preserve the indexed retrospective source and unknown original announcement/awareness route');
  requireValue(event?.event_date === '2006-01-06' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.playability.startsWith('research_only') && event?.scope_note.includes('does not quantify') && februaryRelease?.event_date === '2006-02-01', 'H255 must keep the group-only announcement separate from the verified Feb. 1 release');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1275' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('不能把它概括成全體粉絲共同意見') && report.includes('並非runtime遭遇'), 'H255 must not turn the retrospective wording into universal fan opinion or playable status');
  requireValue(sources.length === 1273 && claims.length === 1275 && groupEvents.length === 1024 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 248 && historyMatrix.counts.checks === 247 && historyMatrix.counts.gap === 231, 'H255 totals must synchronize without adding member rows or closing unknown denominators');
});

`;
  validator = `${validator.slice(0, index)}${block}${validator.slice(index)}`;
}
writeFileSync(validatorPath, validator, 'utf8');

const h255Line = '- [x] H255（2026-11-06）：AKB48現行官方Chronicle將2006-01-06列為因粉絲強烈要求，決定2月1日發行「桜の花びらたち」作為第一張單曲；同期1月公告未取回，保留官方回顧層級，不推請求人數、玩家知悉或全體粉絲意見。沿用S01，新增C1275／1個group-only事件／0成員列／0人年。總數1,273／1,275／1,024／3,804／977；日期事實2,500；矩陣248／247／231；指定研究validator 257/257 PASS。2月1日實際發售及發布會另有既存同期記錄；research-only，runtime／存檔／replay／0.11未改。詳見[H255研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H254（'), [h255Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H254（'), [h255Line]);
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H254（'), [h255Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 「Dear My Teacher」PV'), [
  '### 「桜の花びらたち」發售決定回顧（H255；S01／C1275）', '',
  '- 現行官方Chronicle索引將2006-01-06列作因粉絲強烈要求而決定2月1日發行首張單曲；原始同期公告未找回，索引文字不提供請求人數或玩家消息路徑。',
  '- 2月1日實際發售及發布會沿用既有商品目錄和同期報道，不重複建事件。新增1主張／1 group-only回顧事件、0來源／成員題材／人年；research-only。詳見[H255研究稿](' + reportPath + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,273來源、1,275主張、1,024團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 248列（247檢查／16局部／231缺口／1參考／0完整）；指定研究validator 257/257 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,273來源、1,275主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H255續查1期劇場初期、具名成員公開工作及媒體接觸；H255把1月6日發售決定回顧與2月1日實際發行分開，不將「粉絲強烈要求」擴大成全體粉絲意見。History matrix 248列（247檢查／231缺口／16局部／1參考／0完整）；指定研究validator 257/257 PASS。H244–H255均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H255續查1期早期活動與媒體接觸；H255新增官方年表回顧的2006-01-06單曲發售決定，與已有2月1日CD發行及發布會分開。現有1,273來源、1,275主張、1,024團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 248列（16局部／231缺口／1參考／0完整；247檢查），研究validator 257/257 PASS。H233–H255仍research-only，runtime／存檔／replay／0.11未改。詳見[H255研究稿](' + reportPath + ')、[H254研究稿](docs/research/akb-2006-dear-my-teacher-pv-and-tv-routes-h254.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H255。**現行官方Chronicle索引把2006-01-06列作因粉絲強烈要求，決定於2月1日發行「桜の花びらたち」作為AKB48第一張單曲；同期公告未取回，按回顧層級保存。新增C1275／1個group-only事件，沿用S01，0新來源／成員題材／人年。總數1,273來源／1,275主張／1,024團體事件／3,804成員候選／977已核人年／2,500日期事實；矩陣248／247／231，研究validator 257/257 PASS。與2月1日已收錄的發售、發布會記錄分開；玩家知悉／請求人數／全體粉絲感受unknown。research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-sakura-no-hanabiratachi-release-decision-h255.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,273來源、1,275主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批257/257 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：核對官方Chronicle所列2006-01-25「AKB48人気投票」起始及2月底期限，找同期規則／結果資料；與2006-04新公演的連結須按原始資料核實，不把早期團內人氣投票稱作後來的選拔總選舉。');

replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H254目前總數'), '- H255目前總數1,273／1,275／1,024／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣248列／247檢查／231缺口／16局部／1參考／0完整；指定研究validator 257/257 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H254後目前索引'), '- H255後目前索引為1,273／1,275／1,024／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 257/257 PASS，runtime未改。');

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,273、主張1,275；群體事件1,024、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H255指定研究validator 257/257 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,273來源'), '- **史料庫**：1,273來源／1,275主張／1,024團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,024個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、231個缺口。H253–H255只新增歷史團體回顧／媒體排程，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H255 — 「桜の花びらたち」發售決定公告回顧與2月實際發行分流。',
    '- Completed: current official Chronicle index dates the decision to Jan. 6 and attributes it to strong fan requests. The contemporaneous announcement was not retrieved; the current retrospective entry is explicitly not presented as a real-time source. Existing Feb. 1 catalog and contemporary release-day records remain separate.',
    '- Evidence: 0 new sources / 1 claim / 1 group-only event / 0 member topics / 0 member-years. Current total: 1,273 sources / 1,275 claims / 1,024 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 248 rows / 247 checks / 231 gaps / 16 partial / 1 reference / 0 full; designated research validator expected 257/257. No new runtime behavior is claimed.',
    '- Story-design lead only: a character with earlier sourced contact may later interpret the CD decision through their own memory; leave room for delayed discovery, missed news, no purchase and opt-out. No universal fan reaction or automatic affinity.',
    '- Remaining: investigate the official chronology’s Jan. 25 popularity-vote start and Feb. deadline, distinguish its original scope from later senbatsu general elections, and find contemporary rules before designing choices.',
    '- Runtime/save/replay/0.11: unchanged; H255 remains research-only.', '',
  ]);
});

console.log(JSON.stringify({ batch: 'H255 finalized', report: reportPath, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 257 } }, null, 2));
