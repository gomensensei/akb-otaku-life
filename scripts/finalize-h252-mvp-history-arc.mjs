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
const reportPath = 'docs/research/akb-theater-mvp-milestone-history-and-current-rules-h252.md';
if (sources.length !== 1272 || claims.length !== 1270 || events.length !== 1019 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![244, 245].includes(matrix.rows.length)) {
  throw new Error('H252 source data or derived indexes are not synchronized before finalization.');
}
const existingMatrixRow = matrix.rows.find((row) => row.id === 'H252');
if (existingMatrixRow && existingMatrixRow.claim_ids.join('|') !== 'AKB15-C1268|AKB15-C1269|AKB15-C1270') throw new Error('Existing H252 matrix row conflicts with this research set.');

const report = `# H252 — 劇場MVP制度：長期參與、權益變化與當代規則

## 已核實的歷史線

| 時點 | 資料所支持的內容 | 限制 |
|---|---|---|
| 2005-12-31 | 現行官方Chronicle回顧當日公布MVP制度：100場公演後成為MVP，並記MVP T恤及全體成員合照。原文括號註明最優先入場是後來追加。 | 這是現行回顧年表，不是2005年原始公告；優先入場何時加入、當時粉絲何時知悉均unknown。 |
| 2006-04-08 | 既有官方Blog記錄首位匿名MVP觀眾於劇場第107回公演時達成100回；作者說會展示可自選暱稱的名牌，T恤及合照稍後交付。 | 不公布觀眾身份、逐場紀錄、入場抽選／計數細節或個人玩家到場。 |
| 2009 | 已有官方公告記錄100／200／300MVP層級；4月公告特別說300MVP當時尚未實施，11月另行公告並安排12月8日四周年資格活動。 | 不能把11月安排倒填成4月已落實，或推全體觀眾的反應。 |
| 2014-04-21 | 官方公告MVP名牌由劇場走廊移到官方網站，並允許達成人選擇不刊登；當時合照與最優先入場權益繼續。 | 只證當時的展示及權益狀態，不證2005年原始規則相同。 |
| 2024-11-30起的翻新公告 | 既有官方指引記錄售票轉向Ticket Center電子票，紙票與數碼入場紀錄可合併核對100回資格。 | 屬2024年公告，不用來推早期的點算方法。 |
| 2026-11-06現行頁面快照 | 100回可提交票券申請；現列優先入場、出演成員合照（研究生不參加）、特別公演／活動不適用、每場最多5名、24小時內滿額時抽選、每人限用一次；兩項權益可分開用。 | 頁面未列政策生效日；只保存為當下快照，不回溯套用到早期年份。 |

2006年首位達成者已是資料庫內的具名度受限群體事件，本批沒有重建第二筆。2009及2024資料同樣沿用既有claim/event。新增只有2005回顧公告、2014展示方式更新和2026現行規則快照。

## 對人生模擬的啟發（設計研究，未實作）

- 把MVP設成可選擇、可放棄、可能跨多年的劇場參與目標；只在模擬角色實際完成且符合當年規則的觀劇後增加計數，不把買票、落選申請或看直播自動當成一次。
- 生活條件可影響累積速度：住處距秋葉原的交通與住宿成本、學業／輪班／照顧責任、可請假日及當年售票方式。這些是待接遊戲世界模型的假想因果，不是史料中存在的統計機率。
- 每個年代套用當時有來源的證明與權益：2006計數流程unknown；2014公告要求提交觀劇票；2024有電子紀錄合併方式；現行容量及抽選規則不可倒填。達到門檻也不等於一定能在玩家想看的成員或特別公演使用。
- 稱號可由實際長期參與形成，免費略過、延期、停止累積、先追配信、成年後回坑都要能成立。100回不是消費競賽、不代表成員認得玩家，也不保證任何私人感情。

## 索引與驗收

- 沿用AKB15-S01與已存2006／2009／2024材料；新增S1272–S1273、C1268–C1270及2個group-only事件。無成員候選或人年變更。
- 目前總數：1,272來源／1,270主張／1,019團體事件／3,804成員候選／977已核人年／2,500日期事實；完整分母unknown。
- History matrix 245列／244檢查／228 gap／16 partial／1 reference／0 complete；研究validator預期254/254。
- runtime、存檔、replay及0.11凍結未改。本報告、current-policy snapshot及matrix row均research-only；沒有跑遊戲、瀏覽器或app build測試。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)：2005-12-31制度回顧與後來優先入場權益括號；本次直讀2026-11-06。
- [AKB48 Official Blog：MVPネームプレートについて](https://ameblo.jp/akihabara48/entry-11829068069.html)：2014-04-21。
- [AKB48劇場官方MVP頁](https://org.akb48.co.jp/theater/mvp.php)：本次current-policy snapshot直讀2026-11-06，原始刊載／生效日unknown。
- 既有交叉索引：[2006-04-08首位MVP記錄](https://ameblo.jp/akihabara48/entry-10011091653.html)、[2009-04-29官方更新](https://ameblo.jp/akihabara48/entry-10251304955.html)、[2024-11-30翻新劇場公告](https://ameblo.jp/akihabara48/entry-12876894730.html)。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H252',
  subject: 'MVP百場門檻的公告、權益變化與現行使用限制',
  year_range: '2005-12-31 / 2006-04-08 / 2009 / 2014-04-21 / 2024 / current snapshot retrieved 2026-11-06',
  claim_ids: ['AKB15-C1268', 'AKB15-C1269', 'AKB15-C1270'],
  claim_source: paths.claims,
  research_status: 'Adds the official retrospective starting point, 2014 nameplate display change, and directly read current rule snapshot. Reuses the already indexed 2006 first attendee, 2009 policy tiers/event and 2024 e-ticket reconciliation; no duplicate topics or member-years.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep each era’s verified rules separate and leave policy effective dates unknown where unstated. The 2005 announcement is known through a current retrospective only; the 2014 website display policy included an opt-out; current five-person capacity, 24-hour draw, research-student photo exclusion and one-use limit must not be backdated. Any future player MVP trajectory needs actual attended-show accounting, sourced era-appropriate access and costs, opt-out/delay/re-entry, and no implication of member affection. Research-only until runtime and save/replay behavior are implemented and exercised.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.sources}#AKB15-S1272`,
    `${paths.sources}#AKB15-S1273`,
    `${paths.claims}#AKB15-C1268`,
    `${paths.claims}#AKB15-C1269`,
    `${paths.claims}#AKB15-C1270`,
    `${paths.claims}#AKB15-C517`,
    `${paths.claims}#AKB15-C599`,
    `${paths.claims}#AKB15-C1195`,
    `${paths.events}#akb-2005-mvp-system-announcement`,
    `${paths.events}#akb-2006-first-100-performance-mvp-recognition`,
    `${paths.events}#akb-2014-mvp-nameplate-publication-moved-online`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Sources document a milestone and policy evolution, not an implemented counter or a guaranteed award. Uses two new group-only events, three claims, and no new member rows/person-years.',
};
if (!existingMatrixRow) matrix.rows.push(matrixRow);
matrix.counts.rows = matrix.rows.length;
const referenceCount = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - referenceCount;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'verified').length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = referenceCount;
write(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
const replacements = [
  [/sources\.length === 1270/g, 'sources.length === 1272'],
  [/claims\.length === 1267/g, 'claims.length === 1270'],
  [/groupEvents\.length === 1017/g, 'groupEvents.length === 1019'],
  [/historyMatrix\.counts\.rows === 244/g, 'historyMatrix.counts.rows === 245'],
  [/historyMatrix\.counts\.checks === 243/g, 'historyMatrix.counts.checks === 244'],
  [/historyMatrix\.counts\.gap === 227/g, 'historyMatrix.counts.gap === 228'],
];
for (const [pattern, replacement] of replacements) validator = validator.replace(pattern, replacement);
if (!validator.includes('H252 distinguishes the MVP announcement, changing display rules and current policy')) {
  const marker = "check('H251 keeps the Christmas Eve unit-song marker as a period end', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H251 validator insertion point.');
  const block = `check('H252 distinguishes the MVP announcement, changing display rules and current policy', () => {
  const chronicle = sources.find((row) => row.id === 'AKB15-S01');
  const nameplateSource = sources.find((row) => row.id === 'AKB15-S1272');
  const currentSource = sources.find((row) => row.id === 'AKB15-S1273');
  const initialClaim = claims.find((row) => row.id === 'AKB15-C1268');
  const nameplateClaim = claims.find((row) => row.id === 'AKB15-C1269');
  const currentClaim = claims.find((row) => row.id === 'AKB15-C1270');
  const initialEvent = groupEvents.find((row) => row.id === 'akb-2005-mvp-system-announcement');
  const firstAttendee = groupEvents.find((row) => row.id === 'akb-2006-first-100-performance-mvp-recognition');
  const nameplateEvent = groupEvents.find((row) => row.id === 'akb-2014-mvp-nameplate-publication-moved-online');
  const h2009Claim = claims.find((row) => row.id === 'AKB15-C599');
  const h2024Claim = claims.find((row) => row.id === 'AKB15-C1195');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H252');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(chronicle?.claims.includes('AKB15-C1268') && chronicle?.observed_via.includes('H252 directly reopened') && initialClaim?.event_date === '2005-12-31' && initialClaim?.known_since === null && initialClaim?.claim.includes('現行追加權益') && initialClaim?.claim.includes('不證玩家當時已知'), 'H252 must scope the 2005 MVP start to the present-day retrospective and keep later priority entry separate');
  requireValue(initialEvent?.event_date === '2005-12-31' && initialEvent?.member_ids.length === 0 && initialEvent?.member_names_ja.length === 0 && initialEvent?.playability.startsWith('research_only') && firstAttendee?.event_date === '2006-04-08' && firstAttendee?.actual_attendance.includes('not named'), 'H252 must preserve the anonymous 2006 first achiever and not invent a player or member-level MVP story');
  requireValue(nameplateSource?.published_at === '2014-04-21' && nameplateSource?.retrieval_status === 'directly_opened' && nameplateClaim?.event_date === '2014-04-21' && nameplateClaim?.known_since === '2014-04-21' && nameplateClaim?.claim.includes('選擇不公開') && nameplateEvent?.member_ids.length === 0 && nameplateEvent?.playability.startsWith('research_only'), 'H252 must document the 2014 online nameplate change with the opt-out and no invented recipient data');
  requireValue(currentSource?.retrieval_status === 'directly_opened' && currentSource?.retrieved_at === '2026-11-06' && currentClaim?.event_date === null && currentClaim?.known_since === null && currentClaim?.claim.includes('每場最多5人') && currentClaim?.claim.includes('不倒填'), 'H252 must keep current capacity and access rules undated and prevent retroactive application');
  requireValue(h2009Claim?.event_date === '2009-04-29' && h2009Claim?.claim.includes('300MVP') && h2024Claim?.event_date.includes('2024-11-30'), 'H252 should reuse the already indexed 2009 tier change and 2024 digital-ticket record rather than duplicate them');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1268|AKB15-C1269|AKB15-C1270' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && report.includes('未實作') && report.includes('不回溯套用到早期年份'), 'H252 remains research-only and retains the era separation required for future simulation');
  requireValue(sources.length === 1272 && claims.length === 1270 && groupEvents.length === 1019 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 245 && historyMatrix.counts.checks === 244 && historyMatrix.counts.gap === 228, 'H252 aggregate totals must synchronize without adding a member topic or closing unknown denominators');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const h252Line = '- [x] H252（2026-11-06）：整理劇場MVP長期參與制度沿革；沿用S01補2005回顧公布，新增S1272–S1273及C1268–C1270、2個group-only事件。沿用2006首位匿名達成者、2009層級變更及2024電子票規則，不重複成員題材／人年。總數1,272／1,270／1,019／3,804／977；日期事實2,500；矩陣245／244／228；研究validator預期254/254。現行五人上限、抽選與研究生不入合照不可倒填；research-only，runtime／存檔／replay／0.11未改。詳見[H252研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H251（'), [h252Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H251（'), [h252Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### 「あなたとクリスマスイブ」unit'), [
  '### 劇場MVP百場制度及權益沿革（H252；S01／S1272–S1273；C1268–C1270）', '',
  '- 現行官方Chronicle回顧2005-12-31公布100場MVP門檻與早期T恤／全體合照，並明標最優先入場是後來追加；此為回顧資料，不證原始公告或2005玩家知悉。既有2006-04-08官方Blog記首位匿名達成者在第107回公演達到100回。',
  '- 2014-04-21官方Blog把MVP名牌改刊官方網站並提供不公開選擇，確認當時合照及優先入場持續。現行官方頁另有每場最多5名、滿額抽選等規則，生效日unknown，不能回填舊年。2009及2024資料已入庫，本批沿用不重複。',
  '- 新增2來源／3主張／2個group-only事件／0成員候選／0人年。MVP可作有工作、地域、財力及假期條件的長線玩法研究；目前仍research-only，詳見[H252研究稿](' + reportPath + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,272來源、1,270主張、1,019團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 245列（244檢查／16局部／228缺口／1參考／0完整）；research validator預期254/254 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,272來源、1,270主張、1,019團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H252續查1期劇場初期、具名成員公開工作及MVP長期參與制度；H252補足2005 MVP回顧公布、2014名牌轉移及當代官方規則，不倒填權益。History matrix 245列（244檢查／228缺口／16局部／1參考／0完整）；研究validator 254/254預期。H244–H252均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H252續查1期早期活動及成員公開紀錄；H252追MVP由2005回顧公布、2006首位匿名達成、2009等級制度、2014名牌公開方式、2024電子票到現行權益限制。現有1,272來源、1,270主張、1,019團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 245列（16局部／228缺口／1參考／0完整；244檢查），研究validator 254/254預期。H233–H252仍research-only，runtime／存檔／replay／0.11未改。詳見[H252研究稿](' + reportPath + ')、[H251研究稿](docs/research/akb-2005-anata-to-christmas-eve-performance-period-h251.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H252。**補全MVP制度的早期回顧、2014名牌展示轉移及現行官方規則；沿用2006首位匿名MVP、2009層級事件及2024電子票規則，沒有重複建檔。新增2來源／3主張／2 group-only事件／0成員列／人年。現為1,272來源／1,270主張／1,019團體事件／3,804成員候選／977已核人年；日期事實2,500；矩陣245／244／228，validator預期254/254。來源日期及現行政策有效期不明處保留unknown；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-theater-mvp-milestone-history-and-current-rules-h252.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,272來源、1,270主張、1,019團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：254/254 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：繼續查2005年劇場初期有明確日期的史實，例如12月27日劇場公演後首次上映「桜の花びらたち」PV；先查原始來源與公開可知日期，不將團體上映寫成玩家必定看過。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H251：'), ['- H252：MVP沿革新增2005年回顧制度公布、2014年名牌轉到官網、2026現行規則快照；沿用既有2006首次匿名達成、2009 100/200/300層級、2024電子票核對。新增2來源／3主張／2群體事件／0成員列或人年。矩陣245/244/228，研究validator預期254/254；當代每場5名／滿額抽選等規則不回填早年。詳見 docs/research/akb-theater-mvp-milestone-history-and-current-rules-h252.md.']);

replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,272、主張1,270；群體事件1,019、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收254/254 PASS、0 FAIL。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,270來源'), '- **史料庫**：1,272來源／1,270主張／1,019團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,019個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、228個缺口。靜態盤點仍有通用史實選項及抽象資源路徑；H252只提出依年代逐次累積劇場實際觀劇、受地域／工作／假期條件限制的MVP長期目標研究，未接runtime、機率、成本、觸發或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  const block = [
    '## Latest working batch', '',
    '- Batch: H252 — AKB48 Theater MVP long-term participation milestone and changing rules.',
    '- Completed: added the current Chronicle’s 2005-12-31 retrospective announcement, directly opened the official 2014 nameplate-display notice, and captured the directly opened current official MVP rules. Reused the existing 2006 first-achiever, 2009 tiers/event, and 2024 e-ticket reconciliation records.',
    '- Evidence: 2 new sources / 3 claims / 2 group-only events / 0 member topics / 0 member-years. Current total: 1,272 sources / 1,270 claims / 1,019 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 245 rows / 244 checks / 228 gaps / 16 partial / 1 reference / 0 full; research validator expected 254/254. No app build, runtime, save/replay or browser tests run.',
    '- Story-design lead only: count actual eligible visits under each era’s documented rules; model location, work, travel and free time as future fictional constraints. Do not backdate current slot/lottery/photo rules or imply member affection.',
    '- Remaining: continue source-led 2005–2006 chronology from the official post-performance 「桜の花びらたち」 PV screening on Dec. 27; verify original access/publication timing before proposing any player trigger.',
    '- Runtime/save/replay/0.11: unchanged; H252 remains research-only.', '',
  ];
  lines.splice(start, end - start, ...block);
});

replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H251目前總數'), '- H252目前總數1,272／1,270／1,019／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣245列／244檢查／228缺口／16局部／1參考／0完整；研究validator預期254/254 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H251後目前索引'), '- H252後目前索引為1,272／1,270／1,019／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 254/254 PASS，runtime未改。');

console.log(JSON.stringify({
  batch: 'H252 finalized',
  report: reportPath,
  counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 254 },
}, null, 2));
