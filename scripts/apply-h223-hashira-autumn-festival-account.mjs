import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dataDir = 'data/research/2026-10-25-akb-milestones';
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const readJson = (p) => JSON.parse(read(p));
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const writeJson = (p, value) => write(p, `${JSON.stringify(value, null, 2)}\n`);

const sources = readJson(`${dataDir}/sources.json`);
const claims = readJson(`${dataDir}/claims.json`);
const events = readJson(`${dataDir}/events.json`);
const members = readJson(`${dataDir}/member-events.json`);
const matrix = readJson('config/qa/history-interaction-matrix.json');
const before = { sources: 1217, claims: 1211, events: 987, members: 3684, rows: 223, checks: 222, gaps: 206 };
const actual = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(actual) !== JSON.stringify(before)) throw new Error(`Unexpected H223 base: ${JSON.stringify(actual)}`);

const url = 'https://akb48.blog.fc2.com/blog-entry-292.html';
if (sources.some((row) => row.url === url)) throw new Error('H223 fan account URL already exists; inspect and enrich instead.');
const officialEvent = events.find((row) => row.id === 'akb-2006-hashira-no-kai-first-offline-meetup');
const officialClaim = claims.find((row) => row.id === 'AKB15-C298');
if (!officialEvent || !officialClaim) throw new Error('Existing official autumn-festival chronology record is missing.');
const ids = ['AKB15-S1218', 'AKB15-C1212', 'akb-2006-hashira-no-kai-autumn-festival-one-fan-report', 'H223'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H223 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h223-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
];
for (const p of recoveryFiles) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const source = {
  id: 'AKB15-S1218',
  title: 'AKB48＠メモリスト：2006-10-21「第１回ファンクラブイベント・AKB秋祭り」單一參加者記錄',
  url,
  published_at: '2006-10-21',
  publication_date_status: 'The indexed article heading displays 2006/10/21 23:52; timezone is not independently established. Direct page opening returned a cache miss, and the search index exposed the first-person article text.',
  retrieved_at: '2026-11-03',
  source_level: 'C_contemporaneous_single_fan_report_search_index_excerpt',
  observed_via: 'The search-indexed page displays a dated first-person report for the official Chronicle’s October 21, 2006 first fan-club offline event. It describes reception scheduled from 11:00, a noon start, the author arriving about 15 minutes before noon and encountering a long queue, spending about an hour in a food queue without reaching the desired item before the theater program, and the author’s report of the theater event starting at 14:05 and ending at 16:00. The direct article URL returned a cache miss in this review. Preserve only the author’s route and time estimates; do not copy their pseudonym or individual member commentary.',
  content_sensitivity: 'single_pseudonymous_fan_attendance_route_and_queue_experience; omit author identity and minimize reidentifying ticket details; not population evidence',
  claims: ['AKB15-C1212'],
};
const claim = {
  id: 'AKB15-C1212',
  claim: '一篇刊於2006-10-21的第一人稱參加者記錄，把「AKB秋祭り」描述為當天11:00開始接待、12:00開始活動；作者約在中午前15分鐘抵達劇場大樓時遇上長隊，花約一小時排某個屋台，仍趕不及在劇場環節前買到自己想要的食品；該作者另記錄劇場活動約14:05開始、16:00結束。以上只代表一名作者所報的時間、排隊和個人結果，並非票務、參與資格、人流或全體體驗統計。',
  source_ids: ['AKB15-S1218', 'AKB15-S308'],
  event_date: '2006-10-21',
  known_since: '2006-10-21',
  date_precision: 'The official retrospective Chronicle dates the first fan-club offline gathering to October 21, 2006. The indexed first-person page displays the same calendar date and a 23:52 timestamp; direct page retrieval returned a cache miss and timezone is not independently established.',
  verification_status: 'official_retrospective_event_date_plus_contemporaneous_single_fan_search_index_excerpt; direct_page_cache_miss',
  scope: 'One author’s queue and timing report only. The page does not establish exact membership eligibility, application or ticketing rules, event capacity, prices, attendee totals, other participants’ experience, or a guaranteed player route. The retrospective Chronicle’s event date is independently recorded; no member dialogue or fan interpretation is imported as historical fact.',
};
const testimony = {
  id: 'akb-2006-hashira-no-kai-autumn-festival-one-fan-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-10-21',
  known_since: '2006-10-21',
  kind: 'single_fan_autumn_festival_queue_and_timing_report',
  source_ids: ['AKB15-S1218'],
  claim_ids: ['AKB15-C1212'],
  verification_status: 'One contemporaneous first-person search-index excerpt reports its author’s arrival, queue and event timing; full page direct fetch returned a cache miss.',
  actual_attendance: 'One author says they arrived shortly before noon, encountered a long queue, spent about an hour waiting for food without securing their preferred item before the theater program, and records the theater portion as approximately 14:05–16:00. This is not an attendance ledger or a general result.',
  playability: 'research_only; a future fictional route could make schedule, travel, queue choice and time available compete, while preserving partial attendance, a missed stall, later recollection, nonattendance and opt-out. Membership eligibility, event capacity, prices and ticket rules remain unknown; no mechanic or probability has been implemented or playtested.',
  scope_note: 'Single-author account only; omit the author pseudonym, exact ticket numbers and member-specific subjective commentary. Related official group event: akb-2006-hashira-no-kai-first-offline-meetup.',
  related_event_ids: ['akb-2006-hashira-no-kai-first-offline-meetup'],
};
const dayRow = {
  id: 'H223',
  subject: '2006「柱の会」第1回秋祭り：同期參加者記錄中的屋台排隊與劇場節目時間',
  year_range: '2006',
  claim_ids: ['AKB15-C1212'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'The official retrospective Chronicle already records the event date. A contemporaneous search-indexed first-person report adds one author’s approximate arrival, queue and theater-program timeline; the linked page direct fetch returned a cache miss.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the official event date separate from one attendee’s approximate schedule and queue outcome. Do not infer membership eligibility, prices, capacity, ticket rules, general queue outcomes or player attendance. A future fictional encounter may model time and route tradeoffs, but must allow partial participation, missed activities, no attendance and later discovery. Research only; no runtime/save/replay change or playable behavior verified.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S308`, `${dataDir}/sources.json#AKB15-S1218`,
    `${dataDir}/claims.json#AKB15-C298`, `${dataDir}/claims.json#AKB15-C1212`,
    `${dataDir}/events.json#akb-2006-hashira-no-kai-autumn-festival-one-fan-report`,
    'docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds one single-author fan account and enriches the existing official group event; adds no member topic or member-year.',
};

officialClaim.source_ids = [...new Set([...officialClaim.source_ids, 'AKB15-S1218'])];
officialClaim.scope = '可作粉絲由劇場觀眾轉為有組織線下社群的入口；資格、票價、申請方式與玩家參加未知。一位同期報告另記其本人遇上長隊並未趕及排到想要的屋台食品，不代表其他參加者。';
officialEvent.source_ids = [...new Set([...officialEvent.source_ids, 'AKB15-S1218'])];
officialEvent.claim_ids = [...new Set([...officialEvent.claim_ids, 'AKB15-C1212'])];
officialEvent.verification_status = 'Official retrospective Chronicle records the August 22 fan-club launch and October 21 first offline gathering; one contemporaneous search-indexed fan report describes a single author’s queue and theater-program timing. Direct fan-page fetch returned a cache miss; eligibility and ticketing rules remain unknown.';
officialEvent.actual_attendance = 'The official chronology records the gathering, without a participant list. One fan report says its author arrived shortly before noon, faced long queues and records the theater portion at approximately 14:05–16:00; this is one attendee’s route, not event-wide attendance data.';
officialEvent.scope_note = 'Membership application and event-entry eligibility, price, capacity and ticketing remain unverified. Keep the fan report as one account only; no member dialogue, player attendance or general queue result is inferred.';

sources.push(source);
claims.push(claim);
events.push(testimony);
matrix.rows.push(dayRow);
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = [
  '# H223｜秋祭り不是每個人都能趕上：一位參加者的排隊路線',
  '',
  '**查核日：2026-11-03｜資料截止：2026-10-23｜狀態：research-only**',
  '',
  '## 官方事件與同期個人記錄',
  '',
  'AKB48官方Chronicle記錄「柱の会」於2006年8月22日成立，並把10月21日列作首個線下聚會「第1回秋祭り」。這確認活動日期及歷史定位，但沒有提供參加名單、票價、申請條件或入場規則。',
  '',
  'AKB48＠メモリスト一篇標示2006年10月21日的第一人稱報告，稱當天11:00接待、12:00開始；作者約在中午前15分鐘抵達劇場大樓，遇上長隊。該作者描述自己在某個食品屋台排了約一小時，仍未能在劇場節目開始前買到想要的食物；文中把劇場環節記為約14:05至16:00。直接開啟原文時本次遇到cache miss，以上只保留搜尋索引呈現的單一參加者記錄，時間亦按作者自己的敘述，不推作官方流程。',
  '',
  '這份記錄沒有證明所有人都遇上相同隊伍、活動是否只限會員、可否即場購票、屋台存貨、到場總人數或任何玩家參與。文章對成員個別表演的評語是作者當時的主觀感受，本稿不轉作成員客觀性格或全體粉絲共識；亦不保存作者名稱和可識別票號。',
  '',
  '## 粉絲人生的分支草稿（未實裝）',
  '',
  '- 已在東京附近生活、日程能配合的虛構玩家，可能在屋台和劇場環節之間取捨；排一條隊可能錯過另一個體驗，仍可把「只趕上一部分」視為完整記憶。',
  '- 遠方玩家、學生或需要交班的工作者，可能因交通、返家時間或請假成本而選擇不去、只待一段、或事後才從日記得知當天發生過什麼。',
  '- 即使人物已加入粉絲會，也不能在資格與售票細節未核前保證能參加；金錢、抽選機率、會員費與活動容量都不應憑空填值。',
  '',
  '這些是新寫的條件分支，不是歷史參加者的人生紀錄，也尚未接入遊戲。可選擇排隊、改看其他環節、提早離開、完全錯過或稍後再接觸；不把排得更久、花費更多或接觸成員當成唯一成功。',
  '',
  '## 數據與驗收',
  '',
  '新增S1218／C1212及一筆單一參加者見證事件，為既有官方秋祭活動補上同期個人路線；新增成員候選與已核人年均為0。累計1218來源／1212主張／988群體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 224列（223項檢查／207缺口／16局部／1參考／0完整）。全部內容仍research-only；未改runtime、存檔、replay或凍結0.11。',
  '',
  '## 來源',
  '',
  '- [AKB48官方Chronicle：2006年10月「第1回秋祭り」](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)（官方年表索引；本地既有S308保存了2006年條目）',
  '- [AKB48＠メモリスト：第１回ファンクラブイベント「AKB秋祭り」（10/21）](https://akb48.blog.fc2.com/blog-entry-292.html)（搜尋索引顯示同期第一人稱全文片段；直接頁面本次cache miss）',
].join('\n');

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md', report);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 223 && historyMatrix.counts.checks === 222 && historyMatrix.counts.gap === 206', 'historyMatrix.counts.rows === 224 && historyMatrix.counts.checks === 223 && historyMatrix.counts.gap === 207');
validator = validator.replaceAll('sources.length === 1217 && claims.length === 1211 && groupEvents.length === 987', 'sources.length === 1218 && claims.length === 1212 && groupEvents.length === 988');
const h223Check = [
  "check('H223 autumn festival account stays single-person, access rules unknown and research-only', () => {",
  "  const row = historyMatrix.rows.find((entry) => entry.id === 'H223');",
  "  const source = sources.find((entry) => entry.id === 'AKB15-S1218');",
  "  const claim = claims.find((entry) => entry.id === 'AKB15-C1212');",
  "  const fanEvent = groupEvents.find((entry) => entry.id === 'akb-2006-hashira-no-kai-autumn-festival-one-fan-report');",
  "  const official = groupEvents.find((entry) => entry.id === 'akb-2006-hashira-no-kai-first-offline-meetup');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md'), 'utf8');",
  "  requireValue(row?.claim_ids.join('|') === 'AKB15-C1212' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H223 must remain a research-only matrix gap');",
  "  requireValue(source?.source_level.includes('single_fan') && source.observed_via.includes('cache miss') && source.content_sensitivity.includes('omit author identity'), 'H223 must preserve the single-author scope and privacy/access limitation');",
  "  requireValue(claim?.event_date === '2006-10-21' && claim.known_since === '2006-10-21' && claim.claim.includes('一名作者') && claim.scope.includes('eligibility'), 'H223 must attribute the queue and timing account without generalizing access');",
  "  requireValue(fanEvent?.actual_attendance.includes('One author') && fanEvent.playability.startsWith('research_only') && fanEvent.member_names_ja.length === 0 && official?.claim_ids.includes('AKB15-C1212'), 'H223 must enrich the official group event with one bounded account and no member invention');",
  "  requireValue(memberEvents.filter((entry) => entry.source_ids.includes('AKB15-S1218')).length === 0 && historyMatrix.counts.rows === 224 && historyMatrix.counts.checks === 223 && historyMatrix.counts.gap === 207, 'H223 must add no member topic/year and synchronize matrix totals');",
  "  requireValue(report.includes('cache miss') && report.includes('資格') && report.includes('未實裝') && report.includes('research-only'), 'H223 report must retain access unknowns and runtime boundary');",
  '});',
].join('\n');
if (!validator.includes("check('H222 TGS separates")) throw new Error('H222 validator checkpoint is missing.');
if (validator.includes("check('H223 autumn festival")) throw new Error('H223 validator checkpoint already exists.');
validator = validator.replace("check('H222 TGS separates", `${h223Check}\n\ncheck('H222 TGS separates`);
write(validatorPath, validator);

const h223Line = '- H223 (2026-11-03)：官方Chronicle確認2006-10-21「柱の会」首次線下秋祭；一位同期參加者搜尋索引記其約11:45抵達、遇長隊、排隊約一小時仍錯過想要的屋台食品，並記劇場環節約14:05–16:00。直連全文cache miss；不保存作者名或票號，不推會員資格、售票、容量或一般人流。新增S1218／C1212／1筆單人見證事件、補強既有秋祭團體事件／0成員候選／0人年；累計1218來源、1212主張、988群體事件、3684成員候選、944已核人年（人年分母unknown）；矩陣224列（223項檢查／207缺口／16局部／1參考／0完整），research validator待執行。全部research-only；runtime／存檔／replay／0.11凍結不變。詳見[H223研究稿](docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md)。';
const nextLine = '下一步：H224先查2006年10月至12月成員以外的媒體／劇場／跨地域事件，去重後轉入2007年；若只剩同一篇文章的重述或搜尋索引不足以支持新事實，保留缺口並另選一條可追溯路徑。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const latest = lines.findIndex((line) => line.startsWith('- H222 (2026-11-03)'));
  if (latest < 0) throw new Error(`Missing H222 marker in ${p}`);
  lines[latest] = lines[latest].replace('research validator 222/222 PASS', 'research validator待執行');
  lines.splice(latest, 0, h223Line, '');
  const next = lines.findIndex((line) => line.startsWith('下一步：H223'));
  if (next >= 0) lines[next] = nextLine;
  write(p, lines.join('\n'));
}
{
  const p = 'TASKS.md';
  const lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H223：'));
  if (pending < 0) throw new Error('Missing pending H223 task.');
  lines.splice(pending, 1, '- [x] ' + h223Line.slice(2), '- [ ] H224：查2006年末剩餘的媒體／劇場／跨地域事件並開始覆蓋2007年；先去重，保留資料缺口，不以同文轉載湊數。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS.md.');
  lines[latest] = '- [x] 最新總數：1218來源、1212主張、988團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H223新增1來源／1主張／1筆單人見證事件，補強既有事件／0成員候選／0人年；矩陣224列（207缺口／16局部／1參考／0完整），研究validator待執行。';
  write(p, lines.join('\n'));
}
{
  const p = 'SOURCE_INVENTORY.md';
  const lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1218來源、1212主張、988團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 224列（16局部／207缺口／1參考／0完整；計數欄223）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### TGS手遊攤位與Team A觀演路線（H222'));
  if (marker < 0) throw new Error('Missing H222 inventory section.');
  lines.splice(marker, 0,
    '### 「柱の会」第1回秋祭り的一位參加者排隊路線（H223；新增S1218／C1212）', '',
    '- 官方Chronicle確認2006-10-21活動日期；一篇同期第一人稱索引記錄一位作者約11:45抵達、排隊未及買到想要的屋台食物，並把劇場環節記為約14:05–16:00。全文直連cache miss，未推會員資格、票務、容量、一般人流或玩家到場。',
    '- 新增單人見證群體事件並補強官方活動；不增成員題材／人年。詳見[H223研究稿](docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1218來源、1212主張、988團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H223補查2006年「柱の会」秋祭り的一位參加者排隊與劇場節目路線；矩陣224列（207缺口／16局部／1參考／0完整），研究validator待執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H222補查[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H223核對2006年「柱の会」秋祭り：官方年表確認首個線下活動日期，一篇同期索引呈現一位參加者的排隊和劇場環節時間，原文直連cache miss。沒有推定會員資格、票務規則、一般人流或玩家參加。累積1218來源、1212主張、988團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 224列（16局部／207缺口／1參考／0完整；計數欄223），研究validator待執行。全部research-only，runtime／存檔／replay／0.11未改；詳見[H223研究稿](docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md)、[H222東京ゲームショウ研究稿](docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = readJson(p);
  summary.sources = 1218;
  summary.claims = 1212;
  summary.group_event_research_rows = 988;
  summary.member_event_candidates = 3684;
  summary.history_matrix_rows = 224;
  summary.history_matrix_checks = 223;
  summary.history_matrix_gaps = 207;
  summary.history_matrix_partial = 16;
  summary.history_matrix_reference_only = 1;
  summary.history_matrix_full = 0;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
  summary.latest_research_batch = 'H223';
  summary.latest_research_batch_note = 'H223 adds one contemporaneous single-fan account and claim about the 2006 Hashira no Kai autumn festival queue and theater-program timing, enriching the existing official event; direct page cache miss; no membership eligibility or ticket rules inferred; no member/year/runtime/save/replay/frozen 0.11 change.';
  summary.latest_batch_runtime_changed = false;
  summary.latest_batch_sources_added = 1;
  summary.latest_batch_claims_added = 1;
  summary.latest_batch_group_events_added = 1;
  summary.latest_batch_group_events_updated = 1;
  summary.latest_batch_member_event_rows_added = 0;
  summary.latest_batch_new_member_years = 0;
  summary.current_history_matrix = { rows: 224, checks: 223, fully_verified_contracts: 0, partial_mechanism: 16, gap: 207, reference_study_only: 1 };
  writeJson(p, summary);
}

console.log(JSON.stringify({ batch: 'H223', recovery, sourcesAdded: 1, claimsAdded: 1, groupEventsAdded: 1, groupEventsUpdated: 1, membersAdded: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts } }, null, 2));
