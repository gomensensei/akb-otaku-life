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
const before = { sources: 1219, claims: 1213, events: 989, members: 3684, rows: 225, checks: 224, gaps: 208 };
const actual = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(actual) !== JSON.stringify(before)) throw new Error(`Unexpected H225 base: ${JSON.stringify(actual)}`);

const urls = [
  'https://ameblo.jp/akihabara48/entry-10016985546.html',
  'https://petri.tdiary.net/20061104.html',
];
if (sources.some((row) => urls.includes(row.url))) throw new Error('H225 source URL already exists; inspect and enrich instead.');
const officialEvent = events.find((row) => row.id === 'akb-2006-nippon-seinenkan-and-unit-announcement');
if (!officialEvent) throw new Error('Existing official concert/unit announcement group event is missing.');
const ids = ['AKB15-S1220', 'AKB15-S1221', 'AKB15-C1214', 'AKB15-C1215', 'akb-2006-nippon-seinenkan-day2-one-attendee-report', 'H225'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H225 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h225-2026-11-03-r1';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md',
];
for (const p of recoveryFiles) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const newSources = [
  {
    id: 'AKB15-S1220',
    title: 'AKB48 Official Blog：「会いたかった～柱はないぜ！～」青年館公演的演出編排預告',
    url: urls[0],
    published_at: null,
    publication_date_status: 'The directly retrieved post shows no publication timestamp in its visible article body. It says registration had started the previous day, but the posting date is not independently established.',
    retrieved_at: '2026-11-03',
    source_level: 'A_official_contemporaneous_group_schedule_notice_original_post_date_unknown',
    observed_via: 'Directly opened AKB48 Official Blog. The post says the Nov. 3 18:00 show would use original members, Nov. 4 14:30 would be a special Team A/Team K shuffle, and Nov. 4 18:30 would return to original members. It describes the set list as nearly decided and the sessions as plans; no named session cast, ticket price, eligibility or completed outcome is established by this notice. It also says ticket registration began the previous day, without a visible post date or reproduced access terms.',
    content_sensitivity: 'public_group_schedule_notice; no member health or private commentary imported',
    claims: ['AKB15-C1214'],
  },
  {
    id: 'AKB15-S1221',
    title: '墨田ペトリ堂の身辺雜記：2006-11-04青年館午場洗牌與晚場觀演日記',
    url: urls[1],
    published_at: '2006-11-04',
    publication_date_status: 'The author-maintained tDiary page is directly displayed under 2006-11-04; exact posting time and timezone are not shown.',
    retrieved_at: '2026-11-03',
    source_level: 'C_contemporaneous_single_fan_attendee_diary_directly_retrieved',
    observed_via: 'Directly opened the author-maintained diary. In first person, the author reports attending the Nov. 4 matinee and evening performance, describes the afternoon as the advertised shuffle and the evening as the original lineup, and records the post-final-show announcement of the future ばら組／ゆり組 plan. This is one fan route and interpretation, not a full event log or fan consensus. The diary also contains extensive personal member opinions and a third-party ticket anecdote; these are excluded from the project summary.',
    content_sensitivity: 'single_author_attendance_route_and_subjective_member_commentary; omit author identity, third_party_ticket_details, and personal evaluations',
    claims: ['AKB15-C1215'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C1214',
    claim: 'AKB48 Official Blog預告「会いたかった～柱はないぜ！～」日本青年館公演：11月3日18:00為オリジナルメンバー、11月4日14:30為Team A／Team K shuffle特別場、11月4日18:30為オリジナルメンバー。這些是公告所列預定安排，文章可見區域沒有逐場具名cast、完成紀錄、票價或入場資格；「前一日開始受理」亦因原刊日未能核定，無法換算成確切申請日。',
    source_ids: ['AKB15-S1220'],
    event_date: '2006-11-03/2006-11-04',
    known_since: null,
    date_precision: 'The official blog directly lists intended show dates and times, but its visible post body has no original publication date. Its phrase that registration began the previous day cannot be converted to a calendar date without the post timestamp.',
    verification_status: 'direct_official_pre_event_schedule_notice; original_post_timestamp_unknown; named_cast_and_completion_not_established',
    scope: 'Treat the matinee shuffle as a published plan, not proof by itself that each listed member appeared. Do not infer ticket price, general eligibility, availability, draw results, or that the applicant/player attended.',
  },
  {
    id: 'AKB15-C1215',
    claim: '一篇2006-11-04的第一人稱日記稱作者當日看了日本青年館午場與晚場，並把午場描述為Team A／Team K的shuffle、晚場描述為オリジナルメンバー；作者也記錄最後一場後公布往後ばら組／ゆり組的計畫。官方Chronicle另記錄該組別公告。這一人的到場路線及現場理解不代表完整觀眾紀錄；組別公告是未來計畫，不證明其後確實按原案運作。',
    source_ids: ['AKB15-S1221', 'AKB15-S308'],
    event_date: '2006-11-04',
    known_since: '2006-11-04',
    date_precision: 'The diary is directly dated November 4, 2006; the writer reports attending both afternoon and evening shows. Exact session cast, all audience reactions, and any separate official post-show transcript remain unavailable in this batch.',
    verification_status: 'one_directly_retrieved_same_day_fan_account_crosslinked_to_official_retrospective_group_event',
    scope: 'Only one writer’s attendance and description are known. Do not infer that this route, double attendance, seat/view, or the writer’s interpretation was typical; do not treat the announced group plan as an implemented change.',
  },
];
const testimony = {
  id: 'akb-2006-nippon-seinenkan-day2-one-attendee-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-11-04',
  known_since: '2006-11-04',
  kind: 'single_fan_report_of_shuffle_matinee_regular_evening_and_future_unit_announcement',
  source_ids: ['AKB15-S1221', 'AKB15-S308'],
  claim_ids: ['AKB15-C1215'],
  verification_status: 'One contemporaneous attendee directly reports both Nov. 4 sessions and the after-show announcement; the official Chronicle independently records the future-unit announcement. Exact full cast and universal reactions are not established.',
  actual_attendance: 'One author says they attended the afternoon shuffle session and evening original-member session, and records the future ばら組／ゆり組 announcement after the final show. This is not a complete roster, ticketing record or general attendance sample.',
  playability: 'research_only; a future fictional fan may choose between advertised session formats based on travel, school/work hours, budget and later availability, or miss the trip and follow the group-plan news afterward. No session-specific eligibility, sale result, ticket price, player attendance or mechanics are established or playtested.',
  scope_note: 'Keep the official schedule notice as planned, the one attendee’s route as testimony and the later team plan as an announcement. Exclude that writer’s subjective member assessments and third-party ticket anecdote. Related group event: akb-2006-nippon-seinenkan-and-unit-announcement.',
  related_event_ids: ['akb-2006-nippon-seinenkan-and-unit-announcement', 'akb-2006-first-nippon-seinenkan-concert-night1'],
};
const dayRow = {
  id: 'H225',
  subject: '日本青年館第二日：預定洗牌午場、原卡司晚場與一位觀眾的雙場路線',
  year_range: '2006',
  claim_ids: ['AKB15-C1214', 'AKB15-C1215'],
  claim_source: `${dataDir}/claims.json`,
  research_status: 'Directly read the official pre-event notice for the three-session plan and one dated, directly retrieved fan diary that describes attending both Nov. 4 sessions. The official chronology separately records the following-year group plan announcement.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Separate the official schedule plan from one attendee’s report of completion and attendance. Do not infer session-specific cast, prices, access rules, sale outcomes, typical double attendance or public reaction. Keep ばら組／ゆり組 as an announced future plan rather than an implemented roster. Future fiction may model work/school time, travel and session choice, with partial attendance, nonattendance and later news as valid routes. Research only; runtime/save/replay unchanged.',
  evidence: [
    `${dataDir}/sources.json#AKB15-S1220`, `${dataDir}/sources.json#AKB15-S1221`, `${dataDir}/sources.json#AKB15-S308`,
    `${dataDir}/claims.json#AKB15-C1214`, `${dataDir}/claims.json#AKB15-C1215`,
    `${dataDir}/events.json#akb-2006-nippon-seinenkan-day2-one-attendee-report`,
    'docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Adds two sources/two claims and one bounded fan-account event, enriching the existing future-unit announcement; no member topic or member-year.',
};

officialEvent.source_ids = [...new Set([...(officialEvent.source_ids ?? []), 'AKB15-S1220', 'AKB15-S1221'])];
officialEvent.claim_ids = [...new Set([...(officialEvent.claim_ids ?? []), 'AKB15-C1214', 'AKB15-C1215'])];
officialEvent.verification_status = 'Official Chronicle records the first Nippon Seinenkan concert and the following-day future-unit announcement; the official blog pre-announces original-member and Team A/Team K shuffle sessions; one contemporaneous fan diary reports attending both Nov. 4 sessions. Schedule, individual attendance and future-unit implementation remain separate evidence layers.';
officialEvent.actual_attendance = 'The official chronology records the concert and future-unit announcement. A single attendee reports the Nov. 4 afternoon shuffle and evening original-member shows. The official notice alone is a schedule, and neither source supplies a complete independently audited audience or member roster.';
officialEvent.scope_note = 'Keep the ばら組／ゆり組 announcement as a plan and do not imply it was implemented. The single attendee’s route and evaluations are not general audience evidence; see H225.';

sources.push(...newSources);
claims.push(...newClaims);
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
  '# H225｜青年館第二日：午場換陣容，晚場回到原卡司',
  '',
  '**查核日：2026-11-03｜歷史資料截止：2026-10-23｜狀態：research-only**',
  '',
  '## 三場安排與一位觀眾的雙場路線',
  '',
  'AKB48 Official Blog的演出預告把11月3日18:00列為オリジナルメンバー，11月4日14:30列為Team A／Team K shuffle特別場，當晚18:30再回到オリジナルメンバー。這是演前安排；該頁可見文章沒有具名逐場cast或票價，亦只能看出「前一日已開始受理」而不能確認原刊日期及報名細節。',
  '',
  '直接讀取的2006年11月4日日記記下一位作者當日看了午場及晚場：作者將午場描述為shuffle，晚場則為オリジナルメンバー；並記錄最後一場後公布下一年度「ばら組」「ゆり組」的構想。官方Chronicle也列出這項構想。兩者支持當日活動與一位參加者的經驗，但不證明完整演員表、售票結果、一般觀眾意見或組別構想後來按原樣落實。',
  '',
  '同一位作者對成員的評價、角色偏好及現場觀感都是個人文字。本稿不轉述那些評論，不由人設推測私下性格，也不把它們擴寫成飯圈共識。',
  '',
  '## 粉絲人生的分支草稿（未實裝）',
  '',
  '- 如果人物有時間和交通條件，可以在「想看shuffle的特別組合」與「想看熟悉的原卡司」之間選場；兩場相隔幾小時也不表示遠方玩家能合理往返或請到假。',
  '- 工作者可能只能趕及晚場，學生可能只能選午場，遠方家庭則可能只在事後從新聞知道Team A／Team K的未來分組構想。這些都是原創角色路線，不是歷史觀眾分布。',
  '- 不預設玩家買到票、能看兩場、認同分組方案或對公告感到悲傷／興奮；可以只看一場、錯過、略過消息或在日後才理解那次計畫。',
  '',
  '這些分支仍是研究稿，未接入遊戲。沒有票價、抽選率、容量、各場全員名單、交通成本或玩家參加資料；不得把一位作者的雙場行程當成常態機率。',
  '',
  '## 數據與驗收',
  '',
  '新增S1220–S1221／C1214–C1215及一筆個人見證群體事件，補強既有青年館／未來組別公告；新增成員候選與已核人年均為0。累計1221來源／1215主張／990群體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 226列（225項檢查／209缺口／16局部／1參考／0完整）。全部research-only；runtime／存檔／replay／0.11凍結不變。',
  '',
  '## 來源',
  '',
  '- [AKB48 Official Blog：青年館三場演出形式預告](https://ameblo.jp/akihabara48/entry-10016985546.html)',
  '- [墨田ペトリ堂の身辺雜記：2006-11-04參加者日記](https://petri.tdiary.net/20061104.html)',
  '- [AKB48官方Chronicle：青年館演出與「ばら組」「ゆり組」公告](https://www.akb48.co.jp/about/chronicle/index.php?year=2009)（既有S308，原刊日unknown）',
].join('\n');

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md', report);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 225 && historyMatrix.counts.checks === 224 && historyMatrix.counts.gap === 208', 'historyMatrix.counts.rows === 226 && historyMatrix.counts.checks === 225 && historyMatrix.counts.gap === 209');
validator = validator.replaceAll('sources.length === 1219 && claims.length === 1213 && groupEvents.length === 989', 'sources.length === 1221 && claims.length === 1215 && groupEvents.length === 990');
const h225Check = [
  "check('H225 second-day shuffle stays scheduled-vs-observed, single-attendee and research-only', () => {",
  "  const row = historyMatrix.rows.find((entry) => entry.id === 'H225');",
  "  const s1220 = sources.find((entry) => entry.id === 'AKB15-S1220');",
  "  const s1221 = sources.find((entry) => entry.id === 'AKB15-S1221');",
  "  const c1214 = claims.find((entry) => entry.id === 'AKB15-C1214');",
  "  const c1215 = claims.find((entry) => entry.id === 'AKB15-C1215');",
  "  const fanEvent = groupEvents.find((entry) => entry.id === 'akb-2006-nippon-seinenkan-day2-one-attendee-report');",
  "  const official = groupEvents.find((entry) => entry.id === 'akb-2006-nippon-seinenkan-and-unit-announcement');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md'), 'utf8');",
  "  requireValue(row?.claim_ids.join('|') === 'AKB15-C1214|AKB15-C1215' && row.runtime_status === 'gap' && row.runtime_verified === false && !row.partial_mechanism_verified, 'H225 must remain a research-only matrix gap');",
  "  requireValue(s1220?.source_level.includes('official_contemporaneous') && s1220.published_at === null && s1221?.source_level.includes('single_fan') && s1221.observed_via.includes('Directly opened'), 'H225 must distinguish the undated official plan from a direct contemporaneous attendee diary');",
  "  requireValue(c1214?.claim.includes('11月4日14:30') && c1214.known_since === null && c1215?.claim.includes('一人的到場') && c1215.scope.includes('implemented'), 'H225 must preserve planned sessions, one-person observation, and the future-plan limit');",
  "  requireValue(fanEvent?.actual_attendance.includes('One author') && fanEvent.playability.startsWith('research_only') && official?.claim_ids.includes('AKB15-C1215'), 'H225 must bound both sessions to one account and link the existing group event');",
  "  requireValue(memberEvents.filter((entry) => entry.source_ids.some((id) => ['AKB15-S1220','AKB15-S1221'].includes(id))).length === 0 && historyMatrix.counts.rows === 226 && historyMatrix.counts.checks === 225 && historyMatrix.counts.gap === 209, 'H225 must add no member topic/year and synchronize matrix totals');",
  "  requireValue(report.includes('一位參加者') && report.includes('未實裝') && report.includes('抽選率') && report.includes('research-only'), 'H225 report must preserve the single-account, access and runtime limits');",
  '});',
].join('\n');
if (!validator.includes("check('H224 concert DVD")) throw new Error('H224 validator checkpoint is missing.');
if (validator.includes("check('H225 second-day shuffle")) throw new Error('H225 validator checkpoint already exists.');
validator = validator.replace("check('H224 concert DVD", `${h225Check}\n\ncheck('H224 concert DVD`);
write(validatorPath, validator);

const h225Line = '- H225 (2026-11-03)：AKB官方Blog預告11-03原卡司、11-04午場Team A/K shuffle、晚場原卡司；一位同期日記作者稱自己看了11-04兩場並記最後公演後公布ばら組／ゆり組計畫，官方Chronicle另記公告。日記評論不轉載、不當成共識；組別是計畫非已實施改組。新增S1220–S1221／C1214–C1215／1筆單人見證、補強既有青年館事件／0成員候選／0人年；累計1221來源、1215主張、990群體事件、3684成員候選、944已核人年（分母unknown）；矩陣226列（225檢查／209缺口／16局部／1參考／0完整），研究validator待執行。research-only；runtime／存檔／replay／0.11凍結不變。詳見[H225研究稿](docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md)。';
const nextLine = '下一步：H226轉查2007年尚未由既有活動重複覆蓋的地域／職業／日常媒體入口；優先找可直接核讀的官方公告、播出紀錄或同期親歷資料，將宣傳、觀眾回憶及實際完成分開。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const latest = lines.findIndex((line) => line.startsWith('- H224 (2026-11-03)'));
  if (latest < 0) throw new Error(`Missing H224 marker in ${p}`);
  lines.splice(latest, 0, h225Line, '');
  const next = lines.findIndex((line) => line.startsWith('下一步：H225'));
  if (next >= 0) lines[next] = nextLine;
  write(p, lines.join('\n'));
}
{
  const p = 'TASKS.md';
  const lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H225：'));
  if (pending < 0) throw new Error('Missing pending H225 task.');
  lines.splice(pending, 1, '- [x] ' + h225Line.slice(2), '- [ ] H226：查2007年尚未由既有研究覆蓋的地域／職業／日常媒體接觸；先去重，再按直接及同期來源建立玩家可選路徑。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS.md.');
  lines[latest] = '- [x] 最新總數：1221來源、1215主張、990團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H225新增2來源／2主張／1筆單人見證事件，補強既有青年館事件／0成員候選／0人年；矩陣226列（209缺口／16局部／1參考／0完整），研究validator待執行。';
  write(p, lines.join('\n'));
}
{
  const p = 'SOURCE_INVENTORY.md';
  const lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1221來源、1215主張、990團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 226列（16局部／209缺口／1參考／0完整；計數欄225）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### 青年館初演DVD的延後觀看路徑'));
  if (marker < 0) throw new Error('Missing H224 inventory section.');
  lines.splice(marker, 0,
    '### 日本青年館第二日shuffle午場與一位雙場觀眾（H225；新增S1220–S1221／C1214–C1215）', '',
    '- 官方Blog預告11月4日14:30 Team A／K shuffle與18:30原卡司；一位同期日記作者記其本人到場兩場，並記最後公演後公布的ばら組／ゆり組計畫。計畫、完成情況與個人感受分層，原刊時刻和售票細節未知。',
    '- 只新增一筆個人見證群體事件並補強團體公告；不新增成員題材／人年，不將單人行程或評論推為一般粉絲模式。詳見[H225研究稿](docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1221來源、1215主張、990團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H225補查青年館第二日shuffle午場、晚場及一位雙場觀眾記錄；矩陣226列（209缺口／16局部／1參考／0完整），研究validator待執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H224核對[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H225核對日本青年館第一演唱會第二日：官方Blog預告午場Team A／K shuffle及晚場原卡司，一位同期觀眾日記記其本人看了兩場並記組別計畫公告。個人評語不轉載，分組公告不當成已實施改組。累積1221來源、1215主張、990團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 226列（16局部／209缺口／1參考／0完整；計數欄225），研究validator待執行。全部research-only，runtime／存檔／replay／0.11未改；詳見[H225研究稿](docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md)、[H224DVD回看研究稿](docs/research/akb-2007-first-concert-dvd-delayed-viewing-h224.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = readJson(p);
  summary.sources = 1221;
  summary.claims = 1215;
  summary.group_event_research_rows = 990;
  summary.member_event_candidates = 3684;
  summary.history_matrix_rows = 226;
  summary.history_matrix_checks = 225;
  summary.history_matrix_gaps = 209;
  summary.history_matrix_partial = 16;
  summary.history_matrix_reference_only = 1;
  summary.history_matrix_full = 0;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
  summary.latest_research_batch = 'H225';
  summary.latest_research_batch_note = 'H225 adds the official pre-event schedule and one directly read same-day fan diary for the 2006 Nippon Seinenkan second day, keeping the shuffle matinee, original-member evening, single-person attendance, and announced future-group plan distinct; no member/year/runtime/save/replay/frozen 0.11 change.';
  summary.latest_batch_runtime_changed = false;
  summary.latest_batch_sources_added = 2;
  summary.latest_batch_claims_added = 2;
  summary.latest_batch_group_events_added = 1;
  summary.latest_batch_group_events_updated = 1;
  summary.latest_batch_member_event_rows_added = 0;
  summary.latest_batch_new_member_years = 0;
  summary.current_history_matrix = { rows: 226, checks: 225, fully_verified_contracts: 0, partial_mechanism: 16, gap: 209, reference_study_only: 1 };
  writeJson(p, summary);
}

console.log(JSON.stringify({ batch: 'H225', recovery, sourcesAdded: 2, claimsAdded: 2, groupEventsAdded: 1, groupEventsUpdated: 1, membersAdded: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts } }, null, 2));
