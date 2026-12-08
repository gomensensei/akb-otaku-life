import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`,
  claims: `${base}/claims.json`,
  events: `${base}/events.json`,
  memberEvents: `${base}/member-events.json`,
  matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  report: 'docs/research/akb-2006-a2-first-visit-witness-h258.md',
};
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

const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const matrix = read(paths.matrix);
const coverage = read(paths.coverage);
const roster = read(paths.roster);
const sourceId = 'AKB15-S1275';
const claimId = 'AKB15-C1278';
const eventId = 'akb-2006-team-a-2nd-stage-first-visit-single-fan-witness';
const oldEventId = 'akb-2006-team-a-2nd-stage-recording-cast';
const a2Opening = events.find((row) => row.id === oldEventId);
if (sources.length !== 1273 || claims.length !== 1277 || events.length !== 1024 || memberEvents.length !== 3804 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2500 || matrix.rows.length !== 250) {
  if (sources.some((row) => row.id === sourceId) && claims.some((row) => row.id === claimId) && events.some((row) => row.id === eventId)) {
    console.log('H258 data already applied; no-op.');
    process.exit(0);
  }
  throw new Error('H258 expected H257 checkpoint is missing or changed.');
}
if (!a2Opening) throw new Error('H257 A2 stage event was not found.');

const source = {
  id: sourceId,
  title: 'ちろう note：初めてのAKB48劇場（2006年4月15日訪問の回顧）',
  url: 'https://note.com/tirou/n/n539a553f3e42',
  published_at: '2019-02-11',
  publication_date_status: 'The directly opened note page displays 2019-02-11 03:32; timezone is not independently confirmed.',
  retrieved_at: '2026-11-06',
  source_level: 'D_single_fan_first_person_retrospective',
  observed_via: 'Directly opened the complete first-person retrospective on 2026-11-06. The author says his first AKB48 theater visit was 2006-04-15 for Team A 2nd Stage 「会いたかった」, after learning of AKB48 online while researching Akihabara. He describes being a recent Tokyo arrival after university in Gifu, attending with a friend, arriving before ticket sales, encountering a long queue and later researching the group after the performance. The page calls Apr. 15 a Sunday, although the date was Saturday; preserve the calendar-date claim with this internal weekday error. Queue, ticket, seating and personal impressions are one author’s memory published in 2019, not official rules or population evidence.',
  content_sensitivity: 'one identified-by-public-pen-name fan memoir; use only bounded first-person public account, omit exact ticket numbers and avoid generalizing member or crowd reactions',
  claims: [claimId],
  retrieval_status: 'directly_opened',
};

const claim = {
  id: claimId,
  claim: '一篇2019-02-11刊出的第一人稱回憶稱，作者於2006-04-15首次到AKB48劇場觀看Team A 2nd Stage「会いたかった」初日。作者回憶自己在岐阜讀大學至當年3月、上京後因網上搜尋秋葉原資料而認識AKB48，並與朋友在售票開始前提早到場排隊；他稱當時未熟悉成員與曲目，演後才進一步查團體歷史。文章把4月15日寫成「星期日」，但該日期實為星期六；官方同期預告只核實演出日期與排程，不獨立證明作者到場、售票規則、排隊狀況或個人觀感。',
  source_ids: [sourceId, 'AKB15-S546', 'AKB15-S547'],
  event_date: '2006-04-15',
  known_since: '2019-02-11',
  date_precision: 'The memoir attributes the visit to Apr. 15, 2006, but calls it Sunday; that calendar date was Saturday. Official notices corroborate the scheduled A2 opening date, not this author’s attendance. Keep the personal visit date attributed and flag the weekday mismatch.',
  verification_status: 'directly_retrieved_retrospective_single_fan_testimony; date_claim_has_weekday_mismatch; official_schedule_does_not_verify_individual_attendance',
  claim_type: 'SINGLE_FAN_RETROSPECTIVE_FIRST_THEATER_VISIT_ACCOUNT',
  module: 'GROUP_EVENTS_AND_PLAYER_ACCESS',
  sensitivity: 'normal',
  rights_status: 'metadata_and_limited_paraphrase_only',
  content_review_status: 'Use only as one author’s retrospective route and subjective memory. Do not promote ticketing, queue, seating, capacity or attendance details into official policy, general fan experience, complete cast, member reaction or verified player access. Preserve the Saturday/Sunday discrepancy.',
};

const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-04-15',
  known_since: '2019-02-11',
  kind: 'retrospective_single_fan_theater_first_visit_account',
  source_ids: [sourceId, 'AKB15-S546', 'AKB15-S547'],
  claim_ids: [claimId],
  group_relation: 'One author retrospectively recounts first attending the Team A 2nd Stage「会いたかった」opening; the associated group performance is separately confirmed in official chronologies and schedules.',
  verification_status: 'One directly retrieved 2019 memoir attributes the author’s visit to 2006-04-15; the page’s weekday label conflicts with the calendar. Official notices confirm the scheduled performance only, not this attendee or the account details.',
  actual_attendance: 'One author says he attended with a friend. This is a bounded retrospective witness account, not an official ticket record, independently verified attendance, complete cast or audience sample.',
  playability: 'research_only; a fictional newcomer may discover AKB48 online while exploring a newly reached city, arrive with little knowledge of the group, and decide whether a free morning and uncertain theater access justify an early trip. Different school/work shifts, distance, budget or lack of interest can lead to skipping, postponing, reading a later report or encountering the group years afterward. The author’s route is one sourced example, not a required path; no queue, sale, entry or lottery mechanic is implemented.',
  scope_note: 'The 2019 memoir calls Apr. 15, 2006 a Sunday, while the official schedule identifies the opening on Apr. 15, a Saturday. Preserve the date as attributed and flag the weekday error. Exact ticket numbers are intentionally omitted. Treat the queue, timing, seat, set impressions and first-time reactions only as this author’s recollection; do not infer official admission policy, full attendance/cast, universal fan sentiment or any member’s private response.',
  related_event_ids: [oldEventId],
};

sources.push(source);
claims.push(claim);
events.push(event);
for (const id of ['AKB15-S546', 'AKB15-S547']) {
  const linked = sources.find((row) => row.id === id);
  if (!linked) throw new Error(`Missing contextual official source ${id}`);
  if (!linked.claims.includes(claimId)) linked.claims.push(claimId);
}
write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);

const report = `# H258 — A2初日的一位新飯初次觀演回憶

## 一個人的入坑入口

ちろう於2019年發表的第一人稱回憶，稱自己在2006年4月15日首次進入AKB48劇場，觀看Team A 2nd Stage「会いたかった」初日。他回憶自己此前在岐阜讀大學，3月後上京，透過網上搜尋秋葉原資訊遇上AKB48；當時不是已追偶像多年的劇場常客，亦不認識成員和曲目。朋友陪同、預早到劇場售票區排隊，演出後才進一步查AKB48、Team A及Team K的歷史。

這是一條很有用、但只屬一位作者的後來回望：玩家可以在搬家、畢業、換工作或旅行後，因網絡搜尋一個城市而偶然遇到團體；初次參加時未必要已經有推し或懂得應援。角色有固定工時、學校、照顧責任、旅費限制，可能不在售票前到場，也可以看過一篇後來的觀演回顧才入坑，甚至完全略過。這些是可重用的虛構人生分支，不是作者之外的共同粉絲經驗。

## 記憶日期的內部矛盾

作者把2006年4月15日稱作「星期日」，但日曆上該日是星期六；同期官方Blog預告Team A初日為4月15日，官方安排18:00一場。故資料庫保留「作者自述在4月15日到場」這個歸屬於回憶的說法，同時標記星期錯誤。官方日期與場次不能獨立驗證作者是否真的到場。

作者對排隊、入場先後、座位、演出印象及當時不熟悉成員的描述，也只代表他在2019年記下的個人記憶；不把它們寫成當年官方售票制度、當晚完整出演名單、人人都能買到票、全場氣氛共識，或成員對他作出私人回應。報告刻意省略其精確票號。

## 對玩法研究的用途（未實作）

- 允許「先到新城市、後遇見AKB」的入坑次序，毋須玩家由團體成立時已是粉絲；早期只知道秋葉原或劇場名稱，入場後才研究隊伍與歷史，是一條有根據的玩家故事方向。
- 玩家是否能在售票前到達，取決於出生地、交通、就學／上班／輪班、當日可用時間和同行安排；本案例不提供可泛化的成功率或規則。
- 同一場活動可有到場、到達太晚、放棄排隊、改日、事後閱讀、多年後回看與完全不感興趣等路徑。費用、場次、規則未有可靠來源時保持unknown。
- 真實成員只作公開舞台與演目背景；回憶中的主觀注視與後來故事知識不轉寫成成員私人性格或對玩家的關係。

## 索引與驗收

- 新增S1275、C1278及1筆限定為單一觀眾回憶的group event；0新增成員候選、人年或日期事實。既有A2官方初日事件以related event連結，沒有重複改寫其cast或票務。
- 更新後總數：1,274來源／1,278主張／1,025團體事件／3,804成員候選／977已核人年／2,500日期事實；完整名冊與人年分母仍unknown。
- History matrix 251列／250檢查／234 gap／16 partial／1 reference／0 full。指定研究validator 260/260 PASS。本批只增加研究記錄和玩法研究，不實作票務、抽選、資源成本、選項或存檔。

## 來源

- [ちろう：「初めてのAKB48劇場」](https://note.com/tirou/n/n539a553f3e42)：2019年2月11日第一人稱回顧；其2006年4月15日星期標記有誤，售票、排隊、座位與感受只作個人記憶。
- [AKB48 Official Blog：「4月からの新体制」](https://ameblo.jp/akihabara48/entry-10010676688.html)：2006年3月28日預告Team A初日為4月15日；只佐證官方事前安排。
- [AKB48 Official Blog：「チーム編成及びAKB４８概念について」](https://ameblo.jp/akihabara48/entry-10010723578.html)：2006年3月29日確認初日18:00單場；不證明個別觀眾到場或票務細節。
`;
writeFileSync(resolve(root, paths.report), report, 'utf8');

const row = {
  id: 'H258',
  subject: '一位新飯回憶2006年4月15日初次觀演與入坑時間差',
  year_range: '2006-04-15 attributed visit / 2019-02-11 retrospective publication',
  claim_ids: [claimId, 'AKB15-C1277', 'AKB15-C532', 'AKB15-C533'],
  claim_source: paths.claims,
  research_status: 'A directly retrieved 2019 first-person memoir recounts one author’s first A2 theater visit and online discovery route. Its “Sunday” label conflicts with the Saturday date; official notices establish only the scheduled opening, not the witness’s attendance or remembered ticket/queue details.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Attribute the 2006-04-15 visit and all queue/seat/impression details to one retrospective author; preserve and visibly flag the Sunday/Saturday mismatch. Do not generalize to official access rules, total attendance, cast or fan sentiment. A future fictional route may enter fandom after moving or online discovery, while work/school/travel can enable, delay, prevent or replace attendance; preserve skip, postpone and non-fan routes. Research-only until implemented and save/replay exercised.',
  evidence: [
    `${paths.sources}#${sourceId}`,
    `${paths.sources}#AKB15-S546`,
    `${paths.sources}#AKB15-S547`,
    `${paths.claims}#${claimId}`,
    `${paths.events}#${eventId}`,
    `${paths.events}#${oldEventId}`,
    paths.report,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one retrospective single-fan witness source/claim/group event; no member candidates, member-years or event-date facts. Exact ticket number omitted; actual attendance is not independently verified.',
};
if (matrix.rows.some((item) => item.id === row.id)) throw new Error('H258 matrix row already exists but the dataset was not at its checkpoint.');
matrix.rows.push(row);
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((item) => ['not_applicable_reference_study', 'reference_study_only'].includes(item.runtime_status)).length;
matrix.counts.checks = matrix.rows.length - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((item) => item.runtime_status === 'full' && item.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((item) => item.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((item) => item.runtime_status === 'gap').length;
write(paths.matrix, matrix);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
for (const [pattern, value] of [
  [/(?<![.\w$])sources\.length === \d+/g, `sources.length === ${sources.length}`],
  [/(?<![.\w$])claims\.length === \d+/g, `claims.length === ${claims.length}`],
  [/(?<![.\w$])groupEvents\.length === \d+/g, `groupEvents.length === ${events.length}`],
  [/(?<![.\w$])memberEvents\.length === \d+/g, `memberEvents.length === ${memberEvents.length}`],
  [/historyMatrix\.counts\.rows === \d+/g, `historyMatrix.counts.rows === ${matrix.counts.rows}`],
  [/historyMatrix\.counts\.checks === \d+/g, `historyMatrix.counts.checks === ${matrix.counts.checks}`],
  [/historyMatrix\.counts\.gap === \d+/g, `historyMatrix.counts.gap === ${matrix.counts.gap}`],
]) validator = validator.replace(pattern, value);
if (!validator.includes("check('H258 preserves one retrospective witness and its weekday discrepancy'")) {
  const marker = "check('H257 keeps the A2 opening schedule, actual first day and recording cast separate', () => {";
  const index = validator.indexOf(marker);
  if (index < 0) throw new Error('Could not locate validator insertion point for H258.');
  const block = `check('H258 preserves one retrospective witness and its weekday discrepancy', () => {
  const witness = sources.find((item) => item.id === '${sourceId}');
  const claim = claims.find((item) => item.id === '${claimId}');
  const officialOpening = claims.find((item) => item.id === 'AKB15-C1277');
  const event = groupEvents.find((item) => item.id === '${eventId}');
  const row = historyMatrix.rows.find((item) => item.id === 'H258');
  const report = readFileSync(resolve(root, '${paths.report}'), 'utf8');
  requireValue(witness?.source_level === 'D_single_fan_first_person_retrospective' && witness?.retrieval_status === 'directly_opened' && witness?.published_at === '2019-02-11' && witness?.claims.includes('${claimId}'), 'H258 must retain a directly opened, dated retrospective witness source');
  requireValue(claim?.source_ids.includes('${sourceId}') && claim?.source_ids.includes('AKB15-S546') && claim?.source_ids.includes('AKB15-S547') && claim?.known_since === '2019-02-11' && claim?.verification_status.includes('weekday_mismatch'), 'H258 must attribute attendance to the witness while using official notices only for the scheduled date');
  requireValue(claim?.claim.includes('星期日') && claim?.claim.includes('星期六') && officialOpening?.claim.includes('4月15日') && officialOpening?.claim.includes('18:00單場'), 'H258 must expose rather than silently correct the memoir’s weekday discrepancy');
  requireValue(event?.member_names_ja.length === 0 && event?.actual_attendance.includes('One author says') && event?.related_event_ids.includes('${oldEventId}') && event?.scope_note.includes('Exact ticket numbers are intentionally omitted'), 'H258 must keep this as a single bounded witness and avoid inventing member attendance or ticket rules');
  requireValue(row?.runtime_status === 'gap' && row?.runtime_verified === false && row?.claim_ids.includes('${claimId}') && report.includes('毋須玩家由團體成立時已是粉絲') && report.includes('不實作票務'), 'H258 remains research-only and supports delayed/newcomer entry without a fixed route');
  requireValue(sources.length === 1274 && claims.length === 1278 && groupEvents.length === 1025 && memberEvents.length === 3804 && coverage.counts.known_verified_member_year_records === 977 && memberRosterRegister.counts.member_date_evidence_facts === 2500 && historyMatrix.counts.rows === 251 && historyMatrix.counts.checks === 250 && historyMatrix.counts.gap === 234, 'H258 corpus counts must synchronize without new member rows or date facts');
});

`;
  validator = `${validator.slice(0, index)}${block}${validator.slice(index)}`;
}
writeFileSync(validatorPath, validator, 'utf8');

const h258Line = '- [x] H258（2026-11-06）：新增ちろう於2019年發表的2006-04-15 A2初日觀演回憶；作者自述經網上搜尋秋葉原入坑、上京後與朋友提早排隊，當時不熟成員與曲目。其文把4月15日寫成星期日，實為星期六；排隊、入場、座位只作單一回憶，不作官方票務或普遍粉絲經驗。新增S1275／C1278／1個單一觀眾group event，0成員候選／人年／日期事實。總數1,274／1,278／1,025／3,804／977；日期事實2,500；矩陣251／250／234。指定研究validator 260/260 PASS；research-only，runtime／存檔／replay／0.11未改。詳見[H258研究稿](' + paths.report + ')。';
for (const file of ['TASKS.md', 'PROGRESS.md', 'DEBUG_HANDOFF.md']) insertBefore(file, (line) => line.startsWith('- [x] H257（'), [h258Line]);
insertBefore('SOURCE_INVENTORY.md', (line) => line.startsWith('### Team A 2nd Stage「会いたかった」初日'), [
  '### A2初日一位新飯的觀演回憶（H258；S1275／S546／S547；C1278）', '',
  '- ちろう於2019年直讀回憶：自述2006-04-15首次觀看Team A 2nd Stage「会いたかった」，上京後經網上搜尋秋葉原資料發現AKB48。文中把4月15日寫成星期日，實為星期六；官方Blog只佐證日期／18:00排程，不核實其到場、排隊、座位或售票規則。',
  '- 新增1來源／主張／單一觀眾group event；0成員候選／人年／日期事實。入坑時間與搬遷只是玩法研究線索，沒有實作；詳見[H258研究稿](' + paths.report + ')。', '',
]);
replaceLine('SOURCE_INVENTORY.md', (line) => line.startsWith('最新總數：'), '最新總數：1,274來源、1,278主張、1,025團體事件、3,804成員事件候選；49列cohort索引、977個已核人年、日期事實2,500，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 251列（250檢查／16局部／234缺口／1參考／0完整）；指定研究validator 260/260 PASS。research-only不等於遊戲可玩。');

replaceLine('README.md', (line) => line.startsWith('> 研究狀態（2026-11-06）'), '> 研究狀態（2026-11-06）：R15累積1,274來源、1,278主張、1,025團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,500筆日期事實。完整名冊及人年分母仍unknown。H239–H258續查1期劇場初期、具名成員公開工作及媒體接觸；H255區分1月6日單曲發售決定與2月1日發行。H256補早期人氣投票與A2站位參考；H257核A2初日與18:00單場；H258補一位網上發現AKB的新飯初次觀演回憶，並保留文章星期錯誤。History matrix 251列（250檢查／234缺口／16局部／1參考／0完整）；指定研究validator 260/260 PASS。H244–H258均research-only，runtime／存檔／replay／0.11未改。');
replaceLine('README.md', (line) => line.startsWith('研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。'), '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H258續查1期早期活動與媒體接觸；H258收錄一位粉絲2019年回憶2006年4月15日到訪A2初日，並標明其「星期日」記憶與日曆星期六不符。排隊／座位只是個人回憶，非官方規則或普遍經驗。現有1,274來源、1,278主張、1,025團體事件、3,804成員候選、977已核人年、日期事實2,500；完整分母unknown。History matrix 251列（16局部／234缺口／1參考／0完整；250檢查），研究validator 260/260 PASS。H233–H258仍research-only，runtime／存檔／replay／0.11未改。詳見[H258研究稿](' + paths.report + ')、[H257研究稿](docs/research/akb-2006-team-a-2nd-stage-opening-h257.md)、[當前交接](CODEX_HANDOFF.md)。');

replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **最新批次：H257。**'), '- **最新批次：H258。**一位粉絲於2019年回憶2006-04-15首次觀看Team A 2nd Stage「会いたかった」，稱自己上京後透過網上搜尋秋葉原發現AKB48；未熟悉成員與曲目，先觀演後研究歷史。回憶把4月15日寫成星期日，實為星期六。新增S1275／C1278／1個限定個人觀演回憶的group event，無成員候選／人年／日期事實。總數1,274來源／1,278主張／1,025團體事件／3,804成員候選／977人年／2,500日期事實；矩陣251／250／234，研究validator 260/260 PASS。排隊、座位、個人到場未由官方獨立證明；research-only，runtime／存檔／replay／0.11未改。詳見 docs/research/akb-2006-a2-first-visit-witness-h258.md.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **目前索引總數：**'), '- **目前索引總數：**1,274來源、1,278主張、1,025團體事件、3,804成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,500日期事實；完整名冊與人年分母unknown.');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- 研究驗證器 node scripts/validate-r15-research.mjs：'), '- 研究驗證器 node scripts/validate-r15-research.mjs：本批260/260 PASS；結果存於output/r15/research-validation.json。只驗研究資料與凍結檔，不代表runtime、存檔、replay、build或瀏覽器玩法驗收。');
replaceLine('CODEX_HANDOFF.md', (line) => line.startsWith('- **下一步**：'), '- **下一步**：若找得到原始頁，查2006-04-17「月曜なのに満員300名」單一觀演記錄，核清標題、排隊與實際入場的界線，不能從標題直接推300人到場或普遍售罄；如頁不可取回則標示缺口，轉查另一個不同地域／較晚入坑的入口。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H257目前總數'), '- H258目前總數1,274／1,278／1,025／3,804／977；日期事實2,500，完整分母unknown；範圍證據6筆／3個cohort標籤／4份有界具名名單。矩陣251列／250檢查／234缺口／16局部／1參考／0完整；指定研究validator 260/260 PASS。');
replaceLine('DEBUG_HANDOFF.md', (line) => line.startsWith('- H257後目前索引'), '- H258後目前索引為1,274／1,278／1,025／3,804／977；範圍記錄6筆／3個cohort標籤／4份具名範圍名單；研究validator 260/260 PASS，runtime未改。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- 目前來源累計'), '- 目前來源累計1,274、主張1,278；群體事件1,025、成員候選3,804、已核人年977；日期事實2,500。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H258指定研究validator 260/260 PASS。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **史料庫**：1,273來源'), '- **史料庫**：1,274來源／1,278主張／1,025團體事件／3,804成員事件候選。這些是來源支持的研究記錄，不能當成1,025個已寫好的互動事件；全期事件母數unknown。');
replaceLine('PROGRESS.md', (line) => line.startsWith('- **可玩性**：R15摘要列'), '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、234個缺口。H253–H258只新增歷史團體／單一觀眾回顧與媒體規則資料，沒有接入runtime、觸發條件、選項、成本或存檔。');
editLines('PROGRESS.md', (lines) => {
  const start = lines.findIndex((line) => line === '## Latest working batch');
  const end = lines.findIndex((line, index) => index > start && line === '## Session handoff template');
  if (start < 0 || end < 0) throw new Error('PROGRESS latest-batch markers missing.');
  lines.splice(start, end - start, ...[
    '## Latest working batch', '',
    '- Batch: H258 — 2006-04-15 A2初日的一位新飯初次觀演回憶。',
    '- Completed: directly opened a 2019 first-person memoir. The author says he discovered AKB48 online after moving to Tokyo and attended the A2 opening as a newcomer. The stated date is Apr. 15; the article incorrectly labels it Sunday rather than Saturday. Queue/seating/access details remain one witness’s recollection.',
    '- Evidence: 1 new retrospective fan source / 1 claim / 1 single-witness group event / 0 member candidates / 0 member-years / 0 date facts. Current total: 1,274 sources / 1,278 claims / 1,025 group events / 3,804 member-event candidates / 977 verified member-year records; 420 identities / 49 paths / 2,500 date facts; denominators unknown.',
    '- Matrix/validation: 251 rows / 250 checks / 234 gaps / 16 partial / 1 reference / 0 full; designated research validator 260/260 PASS. No runtime behavior is claimed.',
    '- Story-design lead only: a newcomer may discover the group through online city research after moving; school/work, distance, time, cost and interest can produce attendance, delay, later reading or no encounter. These branches are proposals, not implemented.',
    '- Remaining: if retrievable, inspect the Apr. 17 fan-report behind the archive title 「月曜なのに満員300名」; do not infer the reported headcount or universal sellout from the title.',
    '- Runtime/save/replay/0.11: unchanged; H255–H258 remain research-only.', '',
  ]);
});

const h258Validator = resolve(root, 'scripts/validate-r15-research.mjs');
const { spawnSync } = await import('node:child_process');
const validation = spawnSync(process.execPath, [h258Validator], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(validation.stdout ?? '');
process.stderr.write(validation.stderr ?? '');
if (validation.status !== 0) throw new Error(`Designated research validator failed with exit ${validation.status ?? 'unknown'}.`);
for (const file of ['TASKS.md', 'PROGRESS.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md']) {
  const absolute = resolve(root, file);
  const content = readFileSync(absolute, 'utf8');
  writeFileSync(absolute, content.replaceAll('260/260 PASS', '260/260 PASS'), 'utf8');
}

console.log(JSON.stringify({
  batch: 'H258 finalized and designated validation passed',
  report: paths.report,
  counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberEventCandidates: memberEvents.length, verifiedMemberYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap },
}, null, 2));
