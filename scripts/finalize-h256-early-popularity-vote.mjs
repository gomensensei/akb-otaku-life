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
const reportPath = 'docs/research/akb-2006-local-popularity-vote-and-stage-input-h256.md';
if (sources.length !== 1273 || claims.length !== 1276 || events.length !== 1024 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![248, 249].includes(matrix.rows.length)) {
  throw new Error('H256 research data or derived matrix is not at the expected checkpoint.');
}
const claim = claims.find((row) => row.id === 'AKB15-C1276');
const priorClaim = claims.find((row) => row.id === 'AKB15-C533');
const laterBallotClaim = claims.find((row) => row.id === 'AKB15-C518');
const event = events.find((row) => row.id === 'akb-2006-local-fan-vote-used-for-stage-arrangement');
if (!claim || !priorClaim || !laterBallotClaim || !event) throw new Error('H256 claim or linked prior event is incomplete.');
const existing = matrix.rows.find((row) => row.id === 'H256');
if (existing && existing.claim_ids.join('|') !== 'AKB15-C1276|AKB15-C533') throw new Error('Existing H256 matrix row conflicts with this evidence.');

const report = `# H256 — 2006年劇場人氣投票：舞台參考，不是隊伍選舉

## 日期與用途的兩層證據

AKB48現行官方Chronicle把2006年1月25日列為「AKB48人気投票」開始，記至2月底，並寫明結果供4月起的新公演構成參考。本次舊年份頁無法直讀，這個精確起始日與截止月份只按現行官方回顧保存。

較接近事件當時的官方Blog在2006年3月29日補充說明：當初的專案概念曾將人氣投票等作為一、二軍選出與替換的參考；文章回應粉絲對「1月底的投票是否反映在這次Team A／Team K編成」的疑問，表示**這次隊伍編成不受該投票結果決定**。文章另外明確說，2月底前投票結果被參考於4月15日Team A新公演的unit編成和立ち位置。這只能證明「作為參考」，沒有票數、排名、個別成員因果，也不能說投票決定了新隊伍。

## 不同投票制度不要倒灌

2006年4月8日，官方Blog又記錄劇場新設「人気投票ボックス」：該次投票資格連到購買公演票取得的サポーターズカード、每人一票，結果提供公演構成會議參考。這是後續另一個投票安排。它的卡片資格與一人一票規則不能倒推到1月25日開始的投票；1月投票的申請、票券、投票內容、票數與參加資格仍未找到。

這些2006年劇場內意見回饋，也不是2009年開始的唱片選拔總選舉：用途、時間、資格和對排名的影響均不同。不要將「人気投票」翻譯成一次已知排名公布的總選。

## 未來玩法方向（未實作）

- 可以把「玩家投票是否被聽見」寫成不確定、有限的影響感：玩家若透過可證實的訊息渠道在稍後讀到3月29日官方說明，可能得知結果作為4月公演編成參考；角色可感到參與、疑惑或失望，但這些只是虛構玩家心情。
- 不能給玩家一張具歷史規則的1月選票，也不能假設投票使某位成員升降、得到特定unit／站位，或改變Team A／K成員。制度細節與票數缺失時，保留旁觀、延後得知、錯過、無感或不參與。
- 已核的4月8日新投票盒只可在該次具體制度條件下研究：需要支持者卡與購買公演票、每人一次；仍不代表每個角色能買到票、知道消息或實際投票。
- 若後續把4月15日Team A新公演做成遭遇，需另核當時票務及玩家生活條件；投票結果作「參考」的歷史描述，不直接轉成數值保證或指定成員劇情。

## 索引與驗收

- 新增C1276並補強既有事件akb-2006-local-fan-vote-used-for-stage-arrangement；沿用S01、S547及已核S532，不新增來源或團體事件。新增0成員題材／人年。
- 更新後總數：1,273來源／1,276主張／1,024團體事件／3,804成員候選／977已核日期或年度人年／2,500日期事實；完整名冊及人年分母unknown。
- History matrix 249列／248檢查／232 gap／16 partial／1 reference／0 full。指定研究validator 258/258 PASS。本研究仍未接runtime，不代表已做出投票玩法。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：現行官方年表索引列2006-01-25人氣投票開始、持續到2月底，結果供4月新公演構成參考。舊年頁未能直讀，原始公告、投票規則和個人接觸未知。
- [AKB48 Official Blog：「チーム編成及びAKB４８概念について」](https://ameblo.jp/akihabara48/entry-10010723578.html)：2006-03-29同期說明；投票沒有決定A／K隊伍編成，但結果作為4月15日Team A新公演unit及站位的參考。
- [AKB48 Official Blog：「４８の日」](https://ameblo.jp/akihabara48/entry-10011091653.html)：2006-04-08記錄之後一次人気投票箱、supporter card票券資格與每人一票；不得回填1月投票規則。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H256',
  subject: '2006年劇場人気投票的期間、舞台參考用途及後續制度分流',
  year_range: '2006-01-25 to 2006-02 retrospective poll dates / 2006-03-29 contemporary explanation / 2006-04-08 distinct later ballot box',
  claim_ids: ['AKB15-C1276', 'AKB15-C533'],
  claim_source: paths.claims,
  research_status: 'The current official Chronicle specifies Jan. 25 through end-February; a directly accessed March 29 official blog says those results were only a reference for Apr. 15 Team A unit arrangement and positions, not A/K team formation. The Apr. 8 supporter-card ballot is a separate later poll.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the early theater ballot separate from later 2009 senbatsu elections and from the Apr. 8 ballot-box procedure. Preserve retrospective-only Jan. 25 precision and the March 29 contemporary statement that the Feb. results informed stage units/positions as a reference, not team composition. Do not invent ballot eligibility, votes, ranks, player participation or member-specific effects. Allow delayed discovery, nonparticipation and opt-out; keep research-only until triggers and save/replay are implemented and exercised.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.sources}#AKB15-S547`,
    `${paths.sources}#AKB15-S532`,
    `${paths.claims}#AKB15-C1276`,
    `${paths.claims}#AKB15-C533`,
    `${paths.claims}#AKB15-C518`,
    `${paths.events}#akb-2006-local-fan-vote-used-for-stage-arrangement`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one official retrospective date claim and enriches one existing group event; no new source, event, member row or member-year. Apr. 8 ballot rules are explicitly not carried backward.'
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
  [/claims\.length === 1275/g, 'claims.length === 1276'],
  [/historyMatrix\.counts\.rows === 248/g, 'historyMatrix.counts.rows === 249'],
  [/historyMatrix\.counts\.checks === 247/g, 'historyMatrix.counts.checks === 248'],
  [/historyMatrix\.counts\.gap === 231/g, 'historyMatrix.counts.gap === 232'],
]) validator = validator.replace(pattern, replacement);
if (!validator.includes("check('H256 keeps the first theater ballot distinct from its later stage reference'")) {
  const marker = "check('H255 separates the Jan. 6 decision from the Feb. 1 release', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate validator insertion point for H256.');
  const block = `check('H256 keeps the first theater ballot distinct from its later stage reference', () => {
  const chronicle = sources.find((row) => row.id === 'AKB15-S01');
  const currentClaim = claims.find((row) => row.id === 'AKB15-C1276');
  const contemporaryClaim = claims.find((row) => row.id === 'AKB15-C533');
  const laterPollClaim = claims.find((row) => row.id === 'AKB15-C518');
  const event = groupEvents.find((row) => row.id === 'akb-2006-local-fan-vote-used-for-stage-arrangement');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H256');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(chronicle?.claims.includes('AKB15-C1276') && chronicle?.observed_via.includes('H256 checked the current official Chronicle search result') && currentClaim?.source_ids.includes('AKB15-S01') && currentClaim?.source_ids.includes('AKB15-S547') && currentClaim?.event_date === '2006-01-25/2006-02' && currentClaim?.known_since === null, 'H256 must keep the exact ballot period at the retrospective source level and awareness unknown');
  requireValue(contemporaryClaim?.source_ids.includes('AKB15-S547') && contemporaryClaim?.claim.includes('沒有公開票數') && event?.claim_ids.includes('AKB15-C1276') && event?.source_ids.includes('AKB15-S01') && event?.known_since === '2006-03-29', 'H256 must reuse the contemporaneous explanation while preserving the known-since date and no vote totals');
  requireValue(event?.scope_note.includes('not A/K team formation') && event?.scope_note.includes('Do not borrow Apr. 8') && laterPollClaim?.event_date === '2006-04-08', 'H256 must not transfer the later ballot rules or imply the early vote decided team composition');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1276|AKB15-C533' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('可能得知') && report.includes('不代表已做出投票玩法'), 'H256 remains research-only and keeps discovery and player reaction conditional');
  requireValue(sources.length === 1273 && claims.length === 1276 && groupEvents.length === 1024 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 249 && historyMatrix.counts.checks === 248 && historyMatrix.counts.gap === 232, 'H256 totals must synchronize without adding sources, events, members or closing unknown denominators');
});

`;
  validator = `${validator.slice(0, index)}${block}${validator.slice(index)}`;
}
writeFileSync(validatorPath, validator, 'utf8');

const h256Line = '- [x] H256（2026-11-06）：現行AKB48官方Chronicle列2006-01-25起人氣投票至2月底，官方3月29日Blog確認其結果只作4月15日Team A新公演unit與站位參考，沒有決定A／K隊伍編成；沿用S01、S547、S532補C1276並擴充既有群體事件，新增0來源／事件／成員題材／人年。4月8日投票盒的サポーターズカード資格及每人一次規則不可回填1月投票。總數1,273／1,276／1,024／3,804／977；矩陣249／248／232；研究validator 258/258 PASS。票數、排名、1月投票規則及玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見[H256研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H255（'), [h256Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H255（'), [h256Line]);
insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- [x] H255（'), [h256Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 「桜の花びらたち」發售決定回顧'), [
  '### 2006年劇場人氣投票至Team A新公演編成參考（H256；S01／S547／S532；C1276、C533、C518）', '',
  '- 現行官方Chronicle把首輪投票列作1月25日至2月底；2006-03-29官方Blog同期說結果參考於4月15日Team A新公演unit／站位，並非決定A／K隊伍編成。Jan. 25精確日期仍屬現行年表回顧，未找到原始投票公告。',
  '- 4月8日「人気投票ボックス」是另一輪，票券／supporter-card資格及每人一票不可倒推。新增C1276並擴充既有事件，不新增來源／團體事件／成員題材／人年；詳見[H256研究稿](' + reportPath + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,273來源、1,276主張、1,024團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 249列（248檢查／16局部／232缺口／1參考／0完整）；指定研究validator 258/258 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,273來源、1,276主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H256續查1期劇場初期、具名成員公開工作及媒體接觸；H255區分1月6日單曲發售決定與2月1日發行。H256確認早期人氣投票作4月Team A舞台編成參考，未決定Team A／K隊伍組成，也不等同2009總選舉。History matrix 249列（248檢查／232缺口／16局部／1參考／0完整）；指定研究validator 258/258 PASS。H244–H256均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H256續查1期早期活動與媒體接觸；H256以2006-03-29同期Blog分清早期劇場人氣投票、Team A新公演構成參考及Team A／K編成；4月8日另一次投票規則不回填。現有1,273來源、1,276主張、1,024團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 249列（16局部／232缺口／1參考／0完整；248檢查），研究validator 258/258 PASS。H233–H256仍research-only，runtime／存檔／replay／0.11未改。詳見[H256研究稿](' + reportPath + ')、[H255研究稿](docs/research/akb-2006-sakura-no-hanabiratachi-release-decision-h255.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H256。**現行官方Chronicle回顧列2006-01-25起人氣投票、至2月底；官方2006-03-29同期Blog確認結果只作4月15日Team A新公演unit／站位參考，沒有決定Team A／K編成。新增C1276、沿用S01/S547擴充既有事件，0新來源／團體事件／成員題材／人年。H256另確認4月8日投票盒為不同制度，不把其supporter-card與一人一票規則倒推。總數1,273來源／1,276主張／1,024團體事件／3,804成員候選／977已核人年／2,500日期事實；矩陣249／248／232，研究validator 258/258 PASS。1月規則、票數、排名、玩家接觸unknown；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-local-popularity-vote-and-stage-input-h256.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,273來源、1,276主張、1,024團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批258/258 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：沿4月15日Team A新公演繼續核證劇場演出、場地名單及4月8日投票盒後續用途，保留有來源支持的入場／排班選項；不要從人氣投票推成員反應、個別站位因果或玩家到場。');

replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H255目前總數'), '- H256目前總數1,273／1,276／1,024／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣249列／248檢查／232缺口／16局部／1參考／0完整；指定研究validator 258/258 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H255後目前索引'), '- H256後目前索引為1,273／1,276／1,024／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 258/258 PASS，runtime未改。');

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,273、主張1,276；群體事件1,024、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H256指定研究validator 258/258 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,273來源'), '- **史料庫**：1,273來源／1,276主張／1,024團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,024個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、232個缺口。H253–H256只新增歷史團體回顧／媒體規則資料，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H256 — 2006年劇場人氣投票、Team A新公演參考用途及4月後續投票分流。',
    '- Completed: current official Chronicle index specifies Jan. 25 through end-February; the March 29 official blog directly says those results were a reference for Apr. 15 Team A units and positions, not A/K team formation. The Apr. 8 ballot box had a different documented eligibility rule and is not backdated.',
    '- Evidence: 0 new sources / 1 claim / 0 new group events / 0 member topics / 0 member-years; one existing event enriched. Current total: 1,273 sources / 1,276 claims / 1,024 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 249 rows / 248 checks / 232 gaps / 16 partial / 1 reference / 0 full; designated research validator expected 258/258. No runtime behavior is claimed.',
    '- Story-design lead only: a player who later reads the official explanation can form a personal opinion about limited fan input. January ballot access, rules, totals, individual effects and player participation remain unknown.',
    '- Remaining: research the Apr. 15 Team A stage itself, its actual performance and any sourced admission/work-time constraints; keep poster, event schedule, performance and ballot-derived arrangement distinct.',
    '- Runtime/save/replay/0.11: unchanged; H255–H256 remain research-only.', '',
  ]);
});

console.log(JSON.stringify({ batch: 'H256 finalized', report: reportPath, counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 258 } }, null, 2));
