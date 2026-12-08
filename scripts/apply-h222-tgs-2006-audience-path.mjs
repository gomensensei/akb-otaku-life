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
const before = { sources: 1213, claims: 1208, events: 986, members: 3684, rows: 222, checks: 221, gaps: 205 };
const actual = {
  sources: sources.length,
  claims: claims.length,
  events: events.length,
  members: members.length,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length,
  gaps: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
};
if (JSON.stringify(actual) !== JSON.stringify(before)) throw new Error(`Unexpected H222 base: ${JSON.stringify(actual)}`);

const urls = [
  'https://expo.nikkeibp.co.jp/tgs/2006/media/details.html',
  'https://www.itmedia.co.jp/mobile/articles/0609/22/news044.html',
  'https://ascii.jp/elem/000/000/355/355478/',
  'https://tubokura.hatenablog.com/archive/2006/09',
];
if (sources.some((row) => urls.includes(row.url))) throw new Error('An H222 source URL already exists; inspect and enrich instead.');
const officialEvent = events.find((row) => row.id === 'akb-2006-team-a-tgs-docomo-booth');
const businessDayEvent = events.find((row) => row.id === 'akb-tgs-docomo-booth-2006');
if (!officialEvent || !businessDayEvent) throw new Error('Expected existing TGS official event rows are missing.');
const ids = ['AKB15-S1214', 'AKB15-S1215', 'AKB15-S1216', 'AKB15-S1217', 'AKB15-C1209', 'AKB15-C1210', 'AKB15-C1211', 'akb-2006-tgs-team-a-one-fan-report', 'H222'];
if ([...sources, ...claims, ...events, ...matrix.rows].some((row) => ids.includes(row.id))) throw new Error('H222 ID collision; inspect before applying.');

const recovery = 'output/recovery/pre-h222-2026-11-03';
if (existsSync(resolve(root, recovery))) throw new Error(`Recovery snapshot already exists: ${recovery}`);
const recoveryFiles = [
  `${dataDir}/sources.json`, `${dataDir}/claims.json`, `${dataDir}/events.json`,
  'config/qa/history-interaction-matrix.json', 'scripts/validate-r15-research.mjs',
  'README.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md',
  'output/r15-summary.json', 'output/r15/research-validation.json',
  'docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md',
];
for (const p of recoveryFiles) {
  const dest = resolve(root, recovery, p);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(resolve(root, p), dest);
}

const newSources = [
  {
    id: 'AKB15-S1214',
    title: 'TOKYO GAME SHOW 2006官方開催概要：會期、公開日與入場費',
    url: urls[0],
    published_at: '2006-07-05',
    publication_date_status: 'The event-organizer archive dates this release July 5, 2006.',
    retrieved_at: '2026-11-03',
    source_level: 'A_event_organizer_archive',
    observed_via: 'Directly opened the CESA / Nikkei BP event archive. It states September 22 was a 10:00–17:00 Business Day; September 23–24 were 10:00–17:00 public days at Makuhari Messe. General middle-school-and-older admission was ¥1,000 advance / ¥1,200 same-day; elementary-school age and younger were free. It lists a ¥500 day ticket for specified eligible categories. These are TGS venue admission terms, not AKB stage admission or close-view guarantees.',
    claims: ['AKB15-C1209'],
  },
  {
    id: 'AKB15-S1215',
    title: 'ITmedia：東京ゲームショウ2006 DoCoMo攤位的手機遊戲與AKB48安排',
    url: urls[1],
    published_at: '2006-09-22',
    publication_date_status: 'The article page displays publication time 13:03 on September 22; timezone not independently established.',
    retrieved_at: '2026-11-03',
    source_level: 'B_contemporaneous_trade_press',
    observed_via: 'Directly opened. The article describes playable mobile games at the NTT DoCoMo booth, a collect-the-chip-straps / LAST MISSION prize promotion, and says an AKB48 appearance was planned at 14:00 during the event period. It does not establish the exact day, cast, completion, ticketing for the stage, or crowd size.',
    claims: ['AKB15-C1210'],
  },
  {
    id: 'AKB15-S1216',
    title: 'ASCII.jp：TGS2006手機電信商攤位與AKB48週末演出預定',
    url: urls[2],
    published_at: '2006-09-22',
    publication_date_status: 'The article page displays an update time of September 22, 2006 at 22:48; timezone not independently established.',
    retrieved_at: '2026-11-03',
    source_level: 'B_contemporaneous_trade_press_schedule',
    observed_via: 'Directly opened. It identifies September 22 as the Business Day and lists AKB48 shows at 14:00 on the September 23 and 24 public days as planned schedule items; it also describes the DoCoMo booth’s mobile-game setting. The reported schedule alone does not prove either show completed.',
    claims: ['AKB15-C1209', 'AKB15-C1210'],
  },
  {
    id: 'AKB15-S1217',
    title: 'tubokura’s essentials：2006-09-23東京ゲームショウ Team A行程的同期粉絲日記索引',
    url: urls[3],
    published_at: '2006-09-23',
    publication_date_status: 'The author-maintained monthly archive places the first-person entry under September 23, 2006. Exact posting time is not shown; the linked full post was not retrievable in this review.',
    retrieved_at: '2026-11-03',
    source_level: 'C_contemporaneous_single_fan_diary_archive_excerpt',
    observed_via: 'Directly read the web search result for the author-maintained September 2006 archive. Its September 23 entry says the author arrived at the DoCoMo booth at 13:10, took the far rear of the area in front of the stage, and records the Team A TGS event starting at 14:00; it notes video/audio recording were prohibited. The archive URL itself returned a cache miss when opened; only the indexed excerpt is used. No fan handle is needed in player-facing material.',
    content_sensitivity: 'single_pseudonymous_fan_attendance_route_and_viewing_position; do not reveal author identity or generalize access, crowd size or member interaction',
    claims: ['AKB15-C1211'],
  },
];
const newClaims = [
  {
    id: 'AKB15-C1209',
    claim: 'TGS主辦方2006-07-05開催概要列東京ゲームショウ於9月22日在幕張メッセ舉行商務日（10:00–17:00），9月23–24日為一般公開日（10:00–17:00）；一般中學生以上預售票1,000円、當日票1,200円，小學生及以下免費，另列符合特定證件／年齡條件的500円當日票。這些是展覽入場條款，並非AKB表演另行售票規則。',
    source_ids: ['AKB15-S1214', 'AKB15-S1216'],
    event_date: '2006-09-22 to 2006-09-24',
    known_since: '2006-07-05',
    date_precision: 'The organizer release is dated July 5; listed venue hours, day types and ticket prices apply to the scheduled September 22–24 event.',
    verification_status: 'direct_event_organizer_archive_crosschecked_with_contemporaneous_trade_press',
    scope: 'TGS admission did not guarantee a close view of the AKB stage or a separate member interaction. The September 22 business day was not a public attendance route. Do not infer any player bought a ticket or could travel to Makuhari.',
  },
  {
    id: 'AKB15-C1210',
    claim: 'ITmedia於2006-09-22 13:03報道NTT DoCoMo攤位提供手機遊戲試玩，集齊各區遊戲贈送的chip strap並完成LAST MISSION可獲一件被稱為稀有的獎品，並稱活動期間14:00有AKB48到場安排。ASCII同日22:48更新的報道把AKB48的14:00演出列於9月23及24日一般公開日，仍屬預定時段；官方Chronicle另記Team A在9月22–24 DoCoMo攤位活動。不可把各日活動格式合併、把預定節目一概寫作已完成，亦不可推定演出名單或另有AKB專屬入場券。',
    source_ids: ['AKB15-S1215', 'AKB15-S1216', 'AKB15-S308'],
    event_date: '2006-09-22 to 2006-09-24',
    known_since: '2006-09-22',
    date_precision: 'The ITmedia article is displayed as published September 22 at 13:03; ASCII displays an update at 22:48 that day. The exact time zone is not independently established.',
    verification_status: 'direct_contemporaneous_trade_press_schedule_and_official_retrospective_event_index',
    scope: 'The 14:00 show dates in ASCII are planned schedule, not standalone proof of completed performance. This event connects a game-interest venue to AKB, but does not prove every gamer noticed or watched the stage.',
  },
  {
    id: 'AKB15-C1211',
    claim: '作者維護的2006年9月Hatena月索引，於9月23日項目呈現第一人稱TGS記錄：作者稱13:10抵達DoCoMo攤位、站到舞台前方區域最後方，並記錄Team A的活動於14:00開始及該場禁止錄影／錄音。這是一位作者的現場路線與位置記述；月索引直連全文本次cache miss，未核實作者付費、入場票、舞台容量、其他觀眾位置或具名成員cast。',
    source_ids: ['AKB15-S1217'],
    event_date: '2006-09-23',
    known_since: '2006-09-23',
    date_precision: 'The author archive indexes the entry under September 23; arrival and start times are shown in the indexed first-person excerpt.',
    verification_status: 'contemporaneous_single_fan_archive_excerpt; full_linked_entry_unavailable',
    scope: 'Use only as one attendee’s report. Do not derive crowd size, general stage-view guarantee, actual cast, separate AKB ticketing, or the success of other fans.',
  },
];
const testimonyEvent = {
  id: 'akb-2006-tgs-team-a-one-fan-report',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2006-09-23',
  known_since: '2006-09-23',
  kind: 'single_fan_tgs_arrival_and_stage_viewing_report',
  source_ids: ['AKB15-S1217'],
  claim_ids: ['AKB15-C1211'],
  verification_status: 'One contemporary fan archive excerpt reports a September 23 DoCoMo booth visit and stage position; full linked entry could not be retrieved.',
  actual_attendance: 'One attendee’s first-person archive excerpt describes arriving at 13:10 and taking a place at the rear of the stage-front area before a 14:00 Team A event; it is not an attendance ledger.',
  playability: 'research_only; future narrative may connect mobile-game interest, school/work leave, regional travel, admission cost, event schedule and view position, while keeping nonattendance, game-only browsing and later discovery valid. No mechanics or probabilities have been implemented or playtested.',
  scope_note: 'One attendee report only. TGS public-admission rules are separate from the AKB booth schedule, and 9/22 was the business day. Related group event: akb-2006-team-a-tgs-docomo-booth.',
  related_event_ids: ['akb-2006-team-a-tgs-docomo-booth', 'akb-tgs-docomo-booth-2006'],
};
const dayRows = [
  {
    id: 'H222',
    subject: '2006東京ゲームショウ：手機遊戲攤位、公開日費用與一位Team A觀眾趕場記錄',
    year_range: '2006',
    claim_ids: ['AKB15-C1209', 'AKB15-C1210', 'AKB15-C1211'],
    claim_source: `${dataDir}/claims.json`,
    research_status: 'Directly read the TGS organizer admission schedule and two contemporaneous tech-press schedules. A single author-maintained fan archive excerpt reports one September 23 stage-front visit; the linked diary body was unavailable.',
    runtime_status: 'gap',
    runtime_verified: false,
    acceptance_contract: 'Keep September 22 business access distinct from September 23–24 public access. TGS prices govern venue entry, not a guaranteed AKB stage view. Keep press appearances as scheduled where phrased as plans; the fan archive supports one person’s arrival/time/viewing position only. Future fiction may test interest, leave/time, location, cost and view position with missed-event, game-only, late-discovery and opt-out branches. Research only; no runtime/save/replay change and no playable behavior verified.',
    evidence: [
      `${dataDir}/sources.json#AKB15-S1214`, `${dataDir}/sources.json#AKB15-S1215`,
      `${dataDir}/sources.json#AKB15-S1216`, `${dataDir}/sources.json#AKB15-S1217`,
      `${dataDir}/claims.json#AKB15-C1209`, `${dataDir}/claims.json#AKB15-C1210`, `${dataDir}/claims.json#AKB15-C1211`,
      `${dataDir}/events.json#akb-2006-tgs-team-a-one-fan-report`,
      'docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md',
    ],
    partial_mechanism_verified: false,
    tested_engine: 'growth-0.12.0',
    note: 'Adds four source records, three claims and one single-fan account event; enriches the official multi-day TGS event; adds no member topic or member-year.',
  },
];

officialEvent.source_ids = [...new Set([...(officialEvent.source_ids ?? []), 'AKB15-S1214', 'AKB15-S1215', 'AKB15-S1216'])];
officialEvent.claim_ids = [...new Set([...(officialEvent.claim_ids ?? []), 'AKB15-C1209', 'AKB15-C1210'])];
officialEvent.known_since = '2006-09-22';
officialEvent.verification_status = 'Official Chronicle event index, direct CESA/Nikkei BP public-day and pricing archive, and contemporaneous ITmedia/ASCII schedules. One fan diary archive excerpt separately reports a September 23 visit; cast and general access to the stage remain unknown.';
officialEvent.actual_attendance = 'The official chronology records Team A activity at the DoCoMo booth across September 22–24. Contemporary reports schedule public shows at 14:00 on September 23 and 24; a single fan archive excerpt describes a September 23 visit. None supplies a complete named cast or audience total.';
officialEvent.scope_note = `${officialEvent.scope_note} Separate 9/22 Business Day from 9/23–24 public access; TGS tickets do not guarantee a close stage view. See H222.`;
businessDayEvent.source_ids = [...new Set([...(businessDayEvent.source_ids ?? []), 'AKB15-S1214', 'AKB15-S1215'])];
businessDayEvent.claim_ids = [...new Set([...(businessDayEvent.claim_ids ?? []), 'AKB15-C1209', 'AKB15-C1210'])];
businessDayEvent.scope_note = `${businessDayEvent.scope_note ?? ''} The event archive identifies 9/22 as Business Day; public admission and the 9/23–24 14:00 schedules are recorded separately.`;

sources.push(...newSources);
claims.push(...newClaims);
events.push(testimonyEvent);
matrix.rows.push(...dayRows);
matrix.date = '2026-11-03';
matrix.counts.rows = matrix.rows.length;
matrix.counts.checks = matrix.rows.filter((row) => row.runtime_status !== 'not_applicable_reference_study').length;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'fully_verified' && row.runtime_verified).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => row.runtime_status === 'not_applicable_reference_study').length;

const report = [
  '# H222｜遊戲展裡遇見Team A：一個手機遊戲攤位上的偶像時段',
  '',
  '**查核日：2026-11-03｜資料截止：2026-10-23｜狀態：research-only**',
  '',
  '## 三層證據',
  '',
  'AKB48官方Chronicle列出Team A於2006年9月22–24日在DoCoMo攤位活動。TGS主辦方2006-07-05開催概要則把9月22日定為商務日，9月23–24日才是一般公開日；一般中學生以上預售票1,000円、當日票1,200円，小學生及以下免費。這是展覽入場費與日期，不保證近距離觀看AKB舞台。',
  '',
  '同年9月22日的ITmedia報道把DoCoMo攤位放進新款手機遊戲展示脈絡，寫到試玩收集chip strap、完成LAST MISSION可領稀有獎品，並預告活動期間14:00有AKB48到場。ASCII當晚的報道更把9月23、24日14:00列作預定演出。這些是同期媒體所見的日程；沒有完整成員名單，也不能單靠預告確認兩天的實際演出內容。',
  '',
  '作者維護的2006年9月日記索引另留下一位觀眾的9月23日路線：13:10到DoCoMo攤位，站在舞台前區域最後方，記錄14:00 Team A活動及錄影／錄音限制。該索引直連全文本次cache miss，所以只使用索引顯示的第一人稱內容。這是一個人的位置與時間，不是現場人數或觀眾通用體驗。',
  '',
  '## 可轉化的粉絲人生（尚未實裝）',
  '',
  '- 喜歡手機遊戲的學生或上班族可能本來只想試玩新遊戲，在展館內才發現14:00有AKB48活動；是否能請假、到幕張的交通、入場費和到場時間影響選項。這是虛構角色遭遇，不是歷史上全體玩家的路徑。',
  '- 玩家可以把時間留給試玩與任務獎品，也可走到舞台等待；即使入場，視線也可能像單一記錄所述落在後方。拍不到近景不等於沒有參與，錯過舞台亦可稍後從新聞或粉絲日記認識當天。',
  '- 9月22日商務日不能當作普通玩家可買票入場的一天；9月23–24日才是主辦方列出的公開日。費用與日程可做生活條件，不能變成必中或近距離互動保證。',
  '',
  '這些分支僅是帶條件的敘事提案：未實作票價負擔、交通、排隊或舞台視野模型；未有抽選率、舞台容量、獨立AKB門票規則、實際全員cast或兩日完整結果。可不去、只玩遊戲、錯過或日後才看到報道仍應是有效人生路徑。',
  '',
  '## 數據與驗收',
  '',
  '新增S1214–S1217、C1209–C1211及一筆個人見證群體事件，補強既有多日Team A／DoCoMo團體事件；新增成員候選與已核人年均為0。累計1217來源／1211主張／987團體事件／3684成員候選／944已核人年，人年完整分母unknown。History matrix 223列（222項檢查／206缺口／16局部／1參考／0完整）。本批仍research-only，未改runtime、存檔、replay或凍結0.11。',
].join('\n');

writeJson(`${dataDir}/sources.json`, sources);
writeJson(`${dataDir}/claims.json`, claims);
writeJson(`${dataDir}/events.json`, events);
writeJson('config/qa/history-interaction-matrix.json', matrix);
write('docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md', report);

const validatorPath = 'scripts/validate-r15-research.mjs';
let validator = read(validatorPath);
validator = validator.replaceAll('historyMatrix.counts.rows === 222 && historyMatrix.counts.checks === 221 && historyMatrix.counts.gap === 205', 'historyMatrix.counts.rows === 223 && historyMatrix.counts.checks === 222 && historyMatrix.counts.gap === 206');
validator = validator.replaceAll('sources.length === 1213 && claims.length === 1208 && groupEvents.length === 986', 'sources.length === 1217 && claims.length === 1211 && groupEvents.length === 987');
const h222Check = [
  "check('H222 TGS separates business/public access, scheduled shows and one fan view report', () => {",
  "  const row = historyMatrix.rows.find((entry) => entry.id === 'H222');",
  "  const s1214 = sources.find((entry) => entry.id === 'AKB15-S1214');",
  "  const s1215 = sources.find((entry) => entry.id === 'AKB15-S1215');",
  "  const s1216 = sources.find((entry) => entry.id === 'AKB15-S1216');",
  "  const s1217 = sources.find((entry) => entry.id === 'AKB15-S1217');",
  "  const c1209 = claims.find((entry) => entry.id === 'AKB15-C1209');",
  "  const c1210 = claims.find((entry) => entry.id === 'AKB15-C1210');",
  "  const c1211 = claims.find((entry) => entry.id === 'AKB15-C1211');",
  "  const fanEvent = groupEvents.find((entry) => entry.id === 'akb-2006-tgs-team-a-one-fan-report');",
  "  const official = groupEvents.find((entry) => entry.id === 'akb-2006-team-a-tgs-docomo-booth');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md'), 'utf8');",
  "  requireValue(row?.claim_ids.join('|') === 'AKB15-C1209|AKB15-C1210|AKB15-C1211' && row.runtime_status === 'gap' && row.runtime_verified === false, 'H222 must remain a research-only matrix gap');",
  "  requireValue(s1214?.source_level.includes('organizer') && s1215?.source_level.includes('trade_press') && s1216?.source_level.includes('trade_press') && s1217?.source_level.includes('single_fan') && s1217.observed_via.includes('cache miss'), 'H222 must preserve distinct organizer, contemporaneous press and limited fan-index source levels');",
  "  requireValue(c1209?.claim.includes('9月22日') && c1209.claim.includes('一般公開日') && c1209.claim.includes('1,200円') && c1209.scope.includes('close view'), 'H222 must separate public venue access and price from guaranteed stage access');",
  "  requireValue(c1210?.claim.includes('預定') && c1210.scope.includes('planned schedule') && official?.source_ids.includes('AKB15-S1216'), 'H222 must keep press schedule wording and official event linkage');",
  "  requireValue(c1211?.claim.includes('13:10') && c1211.claim.includes('最後方') && fanEvent?.actual_attendance.includes('one attendee') && fanEvent.playability.startsWith('research_only'), 'H222 must bound the first-person viewing report to one person');",
  "  requireValue(memberEvents.filter((entry) => entry.source_ids.some((id) => ['AKB15-S1214','AKB15-S1215','AKB15-S1216','AKB15-S1217'].includes(id))).length === 0 && historyMatrix.counts.rows === 223 && historyMatrix.counts.checks === 222 && historyMatrix.counts.gap === 206, 'H222 must add no member topic/year and synchronize matrix totals');",
  "  requireValue(report.includes('商務日') && report.includes('cache miss') && report.includes('仍是research-only') && report.includes('未實作'), 'H222 report must preserve date/access distinctions and implementation limits');",
  '});',
].join('\n');
if (!validator.includes("check('H221 same-day Team K")) throw new Error('H221 validator checkpoint is missing.');
if (validator.includes("check('H222 TGS separates")) throw new Error('H222 validator checkpoint already exists.');
const marker = "check('H221 same-day Team K";
validator = validator.replace(marker, `${h222Check}\n\n${marker}`);
write(validatorPath, validator);

const h222Line = '- H222 (2026-11-03)：核對2006東京ゲームショウ公開日與入場費，並把DoCoMo手機遊戲攤位及AKB48預定演出日程，連到一位9月23日觀眾的日記索引（13:10到場、站於舞台前區最後方、記錄14:00活動）。月索引全文直連cache miss，該人的路線不能泛化；9月22商務日與23–24公眾入場分開，展覽票不保證近看舞台。新增S1214–S1217／C1209–C1211／1筆個人見證事件、補強1既有團體事件／0成員候選／0人年；累計1217來源、1211主張、987群體事件、3684成員候選、944已核人年（人年分母unknown）；矩陣223列（222項檢查／206缺口／16局部／1參考／0完整），research validator待執行。全部research-only；runtime／存檔／replay／0.11凍結不變。詳見[H222研究稿](docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md)。';
const nextLine = '下一步：H223轉查2006年尚未覆蓋的粉絲／地域／媒體事件；先確認與既有研究去重，優先找公開原始資料或可追溯的同期日記，來源不足即保留unknown；再視2006缺口情況轉入2007年。';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const next = lines.findIndex((line) => line.startsWith('下一步：H222'));
  const prev = lines.findIndex((line) => line.startsWith('- H221 (2026-11-03)'));
  if (next < 0 || prev < 0) throw new Error(`Missing H221/H222 marker in ${p}`);
  lines[next] = nextLine;
  lines.splice(prev, 0, h222Line, '');
  write(p, lines.join('\n'));
}
{
  const p = 'TASKS.md';
  const lines = read(p).split(/\r?\n/);
  const pending = lines.findIndex((line) => line.startsWith('- [ ] H222：'));
  if (pending < 0) throw new Error('Missing pending H222 task.');
  lines.splice(pending, 1,
    '- [x] ' + h222Line.slice(2),
    '- [ ] H223：轉查2006年尚未覆蓋的粉絲／地域／媒體事件；先去重，優先找公開原始資料或可追溯的同期日記，來源不足即保留unknown；再視2006缺口情況轉入2007年。');
  const latest = lines.findIndex((line) => line.startsWith('- [x] 最新總數：'));
  if (latest < 0) throw new Error('Missing latest totals in TASKS.md.');
  lines[latest] = '- [x] 最新總數：1217來源、1211主張、987團體事件、3684成員事件候選；49列cohort索引、944個已核人年，完整名冊與人年分母unknown。H222新增4來源／3主張／1筆見證事件，補強既有事件／0成員候選／0人年；矩陣223列（206缺口／16局部／1參考／0完整），研究validator待執行。';
  write(p, lines.join('\n'));
}
{
  const p = 'SOURCE_INVENTORY.md';
  const lines = read(p).split(/\r?\n/);
  lines[2] = '最新總數：1217來源、1211主張、987團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。History matrix 223列（16局部／206缺口／1參考／0完整；計數欄222）；研究validator待執行。內容為來源metadata及自寫摘要，不鏡像文章、歌詞、圖片或影片；research-only不等於遊戲可玩。探索姓名不是完整roster。';
  const marker = lines.findIndex((line) => line.startsWith('### Team K公演散場後的驚喜ハイタッチ（H221'));
  if (marker < 0) throw new Error('Missing H221 inventory section.');
  lines.splice(marker, 0,
    '### TGS手遊攤位與Team A觀演路線（H222；新增S1214–S1217／C1209–C1211）', '',
    '- 主辦方列9月22商務日、23–24公眾日與票價；ITmedia及ASCII同期列DoCoMo遊戲攤位和14:00 AKB48安排。9月23日一位作者日記索引記13:10到場及舞台前區後方位置，全文直連cache miss。',
    '- 預定演出、個人視野、一般展覽票及獨立AKB互動規則保持分開。新增一筆見證事件、補強團體活動，0成員題材／人年；詳見[H222研究稿](docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md)。', '');
  write(p, lines.join('\n'));
}
{
  const p = 'README.md';
  let text = read(p);
  text = text.replace(/> 研究狀態：[^\r\n]*/mu, '> 研究狀態：R15累積1217來源、1211主張、987團體事件、3684成員事件候選；49列cohort索引、944個已核人年，人年完整分母unknown。H222擴充2006東京ゲームショウ的公開日、入場費、手機遊戲攤位與一位Team A觀眾記錄；矩陣223列（206缺口／16局部／1參考／0完整），研究validator待執行。內容仍research-only，未接runtime／存檔。');
  text = text.replace(/研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H221連結[^\r\n]*/mu, '研究資料更新至2026-11-03，歷史事件資料截止2026-10-23；H222補查2006東京ゲームショウ：主辦方列商務日與週末公眾日、入場費；同期媒體列DoCoMo手機遊戲攤位及AKB48預定時段；一則日記索引描述一位觀眾的到場與視野，全文直連cache miss。沒有推定舞台名單或人人可近距離觀看。累積1217來源、1211主張、987團體事件、3684成員候選、944已核人年；完整名冊／人年分母unknown。History matrix 223列（16局部／206缺口／1參考／0完整；計數欄222），研究validator待執行。全部research-only，runtime／存檔／replay／0.11未改；詳見[H222研究稿](docs/research/akb-2006-tokyo-game-show-team-a-game-fan-access-h222.md)、[H221觀演記錄](docs/research/akb-2006-team-k-high-touch-same-day-fan-account-h221.md)及[當前交接](CODEX_HANDOFF.md)。');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = readJson(p);
  summary.sources = 1217;
  summary.claims = 1211;
  summary.group_event_research_rows = 987;
  summary.member_event_candidates = 3684;
  summary.history_matrix_rows = 223;
  summary.history_matrix_checks = 222;
  summary.history_matrix_gaps = 206;
  summary.history_matrix_partial = 16;
  summary.history_matrix_reference_only = 1;
  summary.history_matrix_full = 0;
  summary.research_validation_passed = null;
  summary.research_validation_failed = null;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' };
  summary.latest_research_batch = 'H222';
  summary.latest_research_batch_note = 'H222 adds four sources and three claims about 2006 Tokyo Game Show business/public days, admission prices, the DoCoMo mobile-game booth, scheduled 14:00 AKB48 appearances and one attendee diary excerpt. It enriches the multi-day Team A event and adds one bounded group testimony event; no member/year, runtime, save, replay or frozen 0.11 change.';
  summary.latest_batch_runtime_changed = false;
  summary.latest_batch_sources_added = 4;
  summary.latest_batch_claims_added = 3;
  summary.latest_batch_group_events_added = 1;
  summary.latest_batch_group_events_updated = 2;
  summary.latest_batch_member_event_rows_added = 0;
  summary.latest_batch_new_member_years = 0;
  summary.current_history_matrix = { rows: 223, checks: 222, fully_verified_contracts: 0, partial_mechanism: 16, gap: 206, reference_study_only: 1 };
  writeJson(p, summary);
}

console.log(JSON.stringify({ batch: 'H222', recovery, sourcesAdded: 4, claimsAdded: 3, groupEventsAdded: 1, membersAdded: 0, totals: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts } }, null, 2));
