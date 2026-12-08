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
const reportPath = 'docs/research/akb-2005-anata-to-christmas-eve-performance-period-h251.md';
const people = [
  { id: 'akb-person:1a462cc17203', name: '折井あゆみ' },
  { id: 'akb-person:f9f105bde854', name: '星野みちる' },
];
if (sources.length !== 1270 || claims.length !== 1267 || events.length !== 1017 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || ![243, 244].includes(matrix.rows.length)) {
  throw new Error('H251 source data or derived indexes are not synchronized before finalization.');
}
const existingMatrixRow = matrix.rows.find((row) => row.id === 'H251');
if (existingMatrixRow && existingMatrixRow.claim_ids.join('|') !== 'AKB15-C1267') throw new Error('Existing H251 matrix row conflicts with this claim.');

const report = `# H251 — 「あなたとクリスマスイブ」演出期間結束記錄

## 核對結果

AKB48現行官方Chronicle在2005年12月25日欄記載：unit曲「あなたとクリスマスイブ」由折井あゆみ與星野みちる演出的期間於該日結束。這是一項具名的共同作品／舞台活動線索。年表沒有交代演出期間何時開始、各場日期或完整出演紀錄；12月25日是期間結束標記，不能寫成兩人當日最後一次登台。

這個來源支持折井與星野各有一筆2005年度的活動存在點，不支持正式加入日期、連續在籍區間、完整1期名冊或同期粉絲一定知情。兩人各計一個共享題材組，沒有把同一首unit曲拆成多個事件，也沒有替成員補寫私人感想或玩家互動。來源頁原始公布日期未建立，故歷史遊戲時間線的玩家可知日期仍是unknown。

## 玩法素材邊界

- 可研究成一段玩家後來發現早期unit歌曲與劇場記憶的回望素材；玩家是否看過、聽過或到場必須由出生地、媒體渠道、年齡與當時生活安排另行支持。
- 年表沒有說這是聖誕節當天的演出、最終公演或告別儀式，因此不加「最後一次同台」或即時告別分支。
- 目前只建立research-only的群體事件與兩筆成員題材，沒有實作觸發、選項、成本、記憶回響或runtime驗收。

## 索引變更

- 沿用AKB15-S01，新增AKB15-C1267、1個具名群體演出期間事件及2筆共享成員題材。
- 折井あゆみ與星野みちる各新增一個2005年度點存在；兩人既有2006年度記錄保留，未更改joined_at、last_enrolled_at或推定連續年份。
- 來源1,270、主張1,267、團體事件1,017、成員候選3,804、已核人年977、日期事實2,500；49條路徑完整名冊及完整人年分母仍unknown。
- History matrix 244列／243檢查／227 runtime缺口／16局部機制／1參考／0完整；研究validator預期253/253 PASS。
- runtime、存檔、replay及凍結0.11未改；沒有執行遊戲、瀏覽器或應用程式建置測試。

## 來源

- [AKB48官方Chronicle](https://www.akb48.co.jp/about/chronicle/)（2005-12-25回顧年表；本次直讀日期2026-11-06；原始刊載日期unknown）。
`;
writeFileSync(resolve(root, reportPath), report, 'utf8');

const matrixRow = {
  id: 'H251',
  subject: '折井あゆみ與星野みちる演出的「あなたとクリスマスイブ」期間結束',
  year_range: '2005-12-25 period-end marker; performance period start unknown',
  claim_ids: ['AKB15-C1267'],
  claim_source: paths.claims,
  research_status: 'The current official Chronicle names Ayumi Orii and Michiru Hoshino as performers of 「あなたとクリスマスイブ」 and marks the performance period as over on 2005-12-25. This supports one shared topic and a 2005 year-presence slice for each; it does not prove either performed on the end date.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Preserve 2005-12-25 as the retrospective period-end marker, not either member’s exact final performance date. Keep the period start, per-show cast, player exposure, formal joining dates and continuous intervals unknown. Count one shared topic for each named person in 2005; keep the item research-only until a sourced runtime trigger, choices, resource effects, opt-out, delay and save/replay behavior are implemented and exercised.',
  evidence: [
    `${paths.sources}#AKB15-S01`,
    `${paths.claims}#AKB15-C1267`,
    `${paths.events}#akb-2005-anata-to-christmas-eve-performance-period-ended`,
    `${paths.memberEvents}#akb15-member-2005-1a462cc17203-anata-to-christmas-eve-period`,
    `${paths.memberEvents}#akb15-member-2005-f9f105bde854-anata-to-christmas-eve-period`,
    `${paths.coverage}#akb-person:1a462cc17203@2005`,
    `${paths.coverage}#akb-person:f9f105bde854@2005`,
    reportPath,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Reuses one directly reopened official retrospective. Adds one shared group event, one topic for each of two named members, and two year-only activity-presence records. No exact performance date or continuous membership inferred.',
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
const aggregateReplacements = [
  [/known_verified_member_year_records === 975/g, 'known_verified_member_year_records === 977'],
  [/known_date_presence_member_year_records === 975/g, 'known_date_presence_member_year_records === 977'],
  [/member_date_evidence_facts === 2498/g, 'member_date_evidence_facts === 2500'],
  [/claims\.length === 1266/g, 'claims.length === 1267'],
  [/groupEvents\.length === 1016/g, 'groupEvents.length === 1017'],
  [/memberEvents\.length === 3802/g, 'memberEvents.length === 3804'],
  [/historyMatrix\.counts\.rows === 243/g, 'historyMatrix.counts.rows === 244'],
  [/historyMatrix\.counts\.checks === 242/g, 'historyMatrix.counts.checks === 243'],
  [/historyMatrix\.counts\.gap === 226/g, 'historyMatrix.counts.gap === 227'],
];
for (const [pattern, replacement] of aggregateReplacements) validator = validator.replace(pattern, replacement);
validator = validator.replace(
  "member?.membership_years_verified.join('|') === '2006' && !path?.membership_years_verified.includes(2007) && memberRosterRegister.counts.known_date_presence_member_year_records === 975, 'H241 must not infer a continuous 2007 member-year from a retrospective graduation event'",
  "member?.membership_years_verified.join('|') === '2005|2006' && !path?.membership_years_verified.includes(2007) && memberRosterRegister.counts.known_date_presence_member_year_records === 977, 'H241 must retain the later-supported 2005 point-presence while not inferring a continuous 2007 member-year from the retrospective graduation event'",
);
if (!validator.includes('H251 keeps the Christmas Eve unit-song marker as a period end')) {
  const marker = "check('H250";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Cannot find H250 validator insertion point.');
  const block = `check('H251 keeps the Christmas Eve unit-song marker as a period end', () => {
  const source = sources.find((row) => row.id === 'AKB15-S01');
  const claim = claims.find((row) => row.id === 'AKB15-C1267');
  const event = groupEvents.find((row) => row.id === 'akb-2005-anata-to-christmas-eve-performance-period-ended');
  const membersExpected = [
    { id: 'akb-person:1a462cc17203', name: '折井あゆみ', eventId: 'akb15-member-2005-1a462cc17203-anata-to-christmas-eve-period' },
    { id: 'akb-person:f9f105bde854', name: '星野みちる', eventId: 'akb15-member-2005-f9f105bde854-anata-to-christmas-eve-period' },
  ];
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H251');
  const report = readFileSync(resolve(root, '${reportPath}'), 'utf8');
  requireValue(source?.retrieved_at === '2026-11-06' && source?.claims.includes('AKB15-C1267') && claim?.source_ids.join('|') === 'AKB15-S01' && claim?.event_date === '2005-12-25' && claim?.known_since === null && claim?.claim.includes('不表示兩人在12月25日當天演出'), 'H251 must preserve the directly reopened source, unknown publication time and the end-marker distinction');
  requireValue(event?.member_ids.join('|') === membersExpected.map((row) => row.id).join('|') && event?.member_names_ja.join('|') === membersExpected.map((row) => row.name).join('|') && event?.event_date === '2005-12-25' && event?.actual_attendance.includes('not a claim that either member performed on December 25') && event?.playability.startsWith('research_only'), 'H251 group event must retain only the two named performers and not turn the period end into a show date');
  for (const person of membersExpected) {
    const memberEvent = memberEvents.find((row) => row.id === person.eventId);
    const member = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
    const year = coverage.member_years.find((row) => row.member_id === person.id && row.year === 2005);
    const presence = member?.membership_intervals_verified.find((row) => row.year_presence_only === 2005 && row.source_ids.includes('AKB15-S01'));
    const dateFact = memberRosterRegister.date_evidence.find((row) => row.member_id === person.id && row.fact_type === 'year_specific_presence_only' && row.date_value === '2005' && row.source_ids.includes('AKB15-S01'));
    requireValue(memberEvent?.member_id === person.id && memberEvent?.event_date === '2005-12-25' && memberEvent?.topic_group === '2005_anata_to_christmas_eve_unit_performance_period' && memberEvent?.member_year_counted === true && memberEvent?.source_ids.join('|') === 'AKB15-S01' && memberEvent?.claim_ids.join('|') === 'AKB15-C1267' && memberEvent?.playability.startsWith('research_only') && member?.membership_years_verified.includes(2005) && presence && year?.counted_topic_count === 1 && dateFact, 'H251 must add one shared source-backed topic and one year-only presence fact for each named person');
  }
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C1267' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && !matrixRow?.partial_mechanism_verified && report.includes('12月25日是期間結束標記') && report.includes('research-only'), 'H251 must remain a runtime gap and state the period-end limitation');
  requireValue(sources.length === 1270 && claims.length === 1267 && groupEvents.length === 1017 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 244 && historyMatrix.counts.checks === 243 && historyMatrix.counts.gap === 227, 'H251 totals must synchronize while preserving unknown full denominators and adding no source or identity');
});

`;
  validator = validator.slice(0, index) + block + validator.slice(index);
}
writeFileSync(validatorPath, validator, 'utf8');

const h251Line = '- [x] H251（2026-11-06）：AKB48官方Chronicle具名記錄折井あゆみ與星野みちる演出的「あなたとクリスマスイブ」於2005-12-25演出期間結束；把該日保留為period-end、不當兩人當日出演／最後登台。沿用S01，新增C1267／1團體事件／2共享成員topic／2個2005人年切片。累計1,270／1,267／1,017／3,804／977；日期事實2,500；矩陣244／243／227；研究validator預期253/253。全research-only，runtime／存檔／replay／0.11未改。詳見[H251研究稿](' + reportPath + ')。';
insertBefore('TASKS.md', (line) => line.startsWith('- [x] H250（'), [h251Line]);
insertBefore('PROGRESS.md', (line) => line.startsWith('- [x] H250（'), [h251Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### HOT☆FANTASY ODAIBA兩處'), [
  '### 「あなたとクリスマスイブ」unit演出期間結束（H251；S01／C1267）', '',
  '- AKB48現行官方Chronicle在2005-12-25條目具名折井あゆみ與星野みちる，記錄她們演出的unit曲「あなたとクリスマスイブ」演出期間結束。12月25日只作period-end標記，並非兩位成員已核實的演出日；起日、各場名單及玩家接觸unknown。',
  '- 兩人各共用一個可追溯題材及2005年度點存在，不推加入日或連續在籍；1主張／1團體事件／2成員候選／2人年，research-only。詳見[研究稿](' + reportPath + ')。', '',
]);

replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,270來源、1,267主張、1,017團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 244列（243檢查／16局部／227缺口／1參考／0完整）；research validator預期253/253 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,270來源、1,267主張、1,017團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H251續查1期招募、劇場初期與年度活動；H251以官方年表具名記錄折井あゆみ、星野みちる及「あなたとクリスマスイブ」演出期間結束，新增兩個2005年度存在切片。History matrix 244列（243檢查／227缺口／16局部／1參考／0完整）；研究validator 253/253預期。H244–H251均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H251續查1期招募、劇場初期活動及具名成員公開紀錄；H251記2005-12-25「あなたとクリスマスイブ」演出期間結束，折井あゆみ與星野みちる各得一筆年度活動存在，不把結束日當演出日。索引為1,270來源、1,267主張、1,017團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 244列（16局部／227缺口／1參考／0完整；243項檢查），研究validator 253/253預期。H233–H251仍research-only，runtime／存檔／replay／0.11未改。詳見[H251研究稿](' + reportPath + ')、[H250研究稿](docs/research/akb-2005-hot-fantasy-odaiba-mini-lives-h250.md)、[名冊盤點](docs/research/member-roster-denominator-audit-2026-11-06.md)及[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：'), '- **最新批次：H251。**AKB48官方Chronicle具名記錄折井あゆみ與星野みちる演出的unit曲「あなたとクリスマスイブ」於2005-12-25演出期間結束；只把日期視為期間結束標記。沿用S01，新增C1267／1團體事件／2共享成員topic及2個年度存在切片。現為1,270來源／1,267主張／1,017團體事件／3,804成員候選／977已核人年；日期事實2,500；矩陣244／243／227，validator預期253/253。演出期間起日、兩人當日演出、每場名單與玩家知悉unknown；research-only，runtime／存檔／replay及0.11凍結未改。詳見 docs/research/akb-2005-anata-to-christmas-eve-performance-period-h251.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,270來源、1,267主張、1,017團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- `member-roster-register.json`含49條路徑'), '- `member-roster-register.json`含49條路徑及420個canonical身份引用、977筆日期／年度存在人年和2,500筆日期事實；範圍計數證據6筆、涵蓋3個cohort標籤，4份為有界具名名單；1期24人記錄只有最終甄選通過數，無姓名；Team A錄音名單20人已連到共用身份，篠田麻里子仍標為1.5期；完整名冊／人年分母仍未知。盤點報告位於 `docs/research/member-roster-denominator-audit-2026-11-06.md`。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：253/253 PASS預期；只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：延續2005年劇場初期與1期成員有來源的活動軌跡，優先核官方12月31日MVP制度記錄及可知日期；分開公告、實際可用規則與後來新增的優先票權益，不推玩家已參與100場或當年已知。');

insertBefore('DEBUG_HANDOFF.md', (line) => line.startsWith('- H250：'), ['- H251：官方Chronicle具名記錄折井あゆみ、星野みちる演出的「あなたとクリスマスイブ」於2005-12-25演出期間結束。新增C1267／1 group event／2 shared member topics／2 year-only member-years；累計1,270／1,267／1,017／3,804／977，日期事實2,500。矩陣244/243/227，validator預期253/253。12/25不是已核實演出日，period start／player exposure unknown；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2005-anata-to-christmas-eve-performance-period-h251.md.']);

replaceLine('PROGRESS.md', (line) => line.startsWith('- [x] 整理目前有值的日期欄位：'), '- [x] 整理目前有值的日期欄位：6個身份有joined_at欄、234個有last_enrolled_at邊界欄；這些欄位尚非全部逐筆確認為正式加入／有效離隊日。日期／年度存在切片共有977個人年記錄；4段來源覆核的連續公開活動跨度支持47個曆年人年下限。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- [x] 2,497筆日期事實'), '- [x] 2,500筆日期事實中93筆含294個未映射舊參照，保留在 `unresolved_provenance_refs`；沒有有效來源ID又沒有保留來源參照的日期列為0。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,270、主張1,267；群體事件1,017、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；研究驗收253/253 PASS、0 FAIL。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,262來源'), '- **史料庫**：1,270來源／1,267主張／1,017團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,017個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **成員年度覆蓋**：420個身份'), '- **成員年度覆蓋**：420個身份記錄、49條cohort路徑、977個已核人年；完整roster及人年分母unknown。977筆參考線分布為567筆×2題、330筆×5題（1–7期／1.5期）、80筆×8題（歷代神8）。475筆達非強制參考線、502筆低於；已計入2,901個不同題材組，按參考線相差1,160個題材位。此差額不是待找清單；同一事件不重複湊數，來源不足可共享有證據的團體工作或留白。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、227個缺口。靜態盤點發現現有 `akb-life.ts` 會把史實moment呈現為一般「了解／購買／略過」選項；購買使用抽象6生活單位，尚未接H233的2009年實際商品價或五地活動資源條件。H251補的是研究題材與來源日期語義，沒有runtime事件、可知性條件或實玩選項；未跑遊戲、建置或瀏覽器測試。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **整體判斷**：史料已累積'), '- **整體判斷**：史料已累積成可用底庫，但距離「全期成員與事件研究完整」無法報比例；已知人年裡仍有502筆低於非強制參考線。距離「資料真正成為有生活因果的可玩粉絲人生」更遠：需補事件專屬觸發／選擇／成本／錯過／延後回響，並驗證舊存檔和重玩。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  const block = [
    '## Latest working batch', '',
    '- Batch: H251 — 2005 unit-song performance-period record for 「あなたとクリスマスイブ」.',
    '- Completed: official Chronicle directly reopened; reused AKB15-S01, added AKB15-C1267, one group event and one shared topic each for 折井あゆみ／星野みちる. Added one year-only 2005 presence slice per person; no exact performance day, start date or continuous membership inferred.',
    '- Evidence: official current retrospective dates the period end 2005-12-25. It does not say either member performed that day, list each show, establish player exposure or reveal original publication date.',
    '- Current totals: 1,270 sources / 1,267 claims / 1,017 group events / 3,804 member-event candidates / 977 dated or year-level member records; 420 identities / 49 paths; date index 234 last-enrolled fields / 2,500 facts; denominators unknown.',
    '- Matrix/validation: 244 rows / 243 checks / 227 gaps / 16 partial / 1 reference / 0 full; research validator expected 253/253. No app build, runtime, save/replay or browser tests run.',
    '- Remaining: continue 2005 early theater and member activity research with date-specific source scope; next inspect the official MVP-system entry and distinguish original announcement from later benefits.',
    '- Runtime/save/replay/0.11: unchanged; H251 remains research-only.', '',
  ];
  lines.splice(start, end - start, ...block);
});

replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- 範圍證據6筆／') || line.startsWith('- H251目前總數'), '- H251目前總數1,270／1,267／1,017／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣244列／243檢查／227缺口／16局部／1參考／0完整；研究validator預期253/253 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H240後目前索引維持') || line.startsWith('- H251後目前索引'), '- H251後目前索引為1,270／1,267／1,017／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 253/253 PASS，runtime未改。');

console.log(JSON.stringify({
  batch: 'H251 finalized',
  report: reportPath,
  counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateEvidenceFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap, researchValidatorExpected: 253 },
}, null, 2));
