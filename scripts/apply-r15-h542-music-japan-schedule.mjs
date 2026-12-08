import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H542-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2007-music-japan-late-night-schedule-h542.md';
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const documents = [
  'SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md',
  'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md',
];
const allPaths = [...Object.values(paths), ...documents];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const putJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const ensure = (condition, message) => { if (!condition) throw new Error(message); };

ensure(!existsSync(backup) && !existsSync(resolve(root, reportPath)), 'H542 backup/report already exists; inspect current state before applying.');
const sources = readJson(paths.sources);
const claims = readJson(paths.claims);
const events = readJson(paths.events);
const matrix = readJson(paths.matrix);
const summary = readJson(paths.summary);
ensure(summary.latest_research_batch === 'H541' && summary.h541_validated === true && summary.h541_validation_passed === 548 && summary.h541_validation_failed === 0, 'H542 requires the validated H541 baseline.');
ensure(sources.length === 2126 && claims.length === 2236 && events.length === 1591 && matrix.counts.rows === 526 && matrix.counts.checks === 525 && matrix.counts.gap === 508, 'H542 baseline totals changed; inspect before applying.');
ensure(sources.some((row) => row.id === 'AKB15-S315' && row.url === 'https://www.akb48-web.com/m_media.html'), 'Expected previously indexed official artist-media page AKB15-S315.');
ensure(sources.some((row) => row.id === 'AKB15-S1225' && row.url === 'https://www.oricon.co.jp/prof/385015/tv/p/60/'), 'Expected previously indexed ORICON TV catalogue AKB15-S1225.');
ensure(!claims.some((row) => row.id === 'AKB15-C2245') && !events.some((row) => row.id === 'akb-2007-nhk-music-japan-late-night-schedule') && !matrix.rows.some((row) => row.id === 'H542'), 'H542 identifiers already exist.');

mkdirSync(backup, { recursive: true });
for (const path of allPaths) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

const official = sources.find((row) => row.id === 'AKB15-S315');
official.last_rechecked_at = '2026-11-19';
official.observed_via += ' H542: directly reopened 2026-11-19; the TV section lists NHK「MUSIC JAPAN」for 2007-07-27(金) 24:40–25:10. This is a schedule entry, not proof of as-run transmission, episode content, cast or player access.';
official.claims = [...new Set([...(official.claims ?? []), 'AKB15-C2245'])];

const scheduleSource = sources.find((row) => row.id === 'AKB15-S1225');
scheduleSource.title = 'ORICON：AKB48電視出演索引（ニホンモニター提供）';
scheduleSource.last_rechecked_at = '2026-11-19';
scheduleSource.observed_via += ' H542: directly reopened 2026-11-19. The July 2007 section lists 2007-07-27(金) NHK「MUSIC JAPAN」24:40–25:25, credited to ニホンモニター株式会社. This remains a schedule listing, not an as-run log or programme transcript; it does not identify a song, member cast, recording date, regional reach or viewer.';
scheduleSource.claims = [...new Set([...(scheduleSource.claims ?? []), 'AKB15-C2245'])];

const claim = {
  id: 'AKB15-C2245',
  claim: 'The official Sony Music Online Japan AKB48 media page lists NHK「MUSIC JAPAN」for 2007-07-27(金) 24:40–25:10; ORICON NEWS’s AKB48 TV catalogue, credited to ニホンモニター株式会社, lists the same programme and start time but an end time of 25:25. The listed 24-hour clock crosses civil midnight into 2007-07-28. Both records are programme listings; they do not establish completed transmission, a song or member lineup, the recording date, regional reception, or any player’s viewing.',
  source_ids: ['AKB15-S315', 'AKB15-S1225'],
  event_date: '2007-07-27/2007-07-28',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'Both catalogues label the listing 2007-07-27; the start is 24:40, which crosses civil midnight to 2007-07-28 00:40. Listed end times differ: 25:10 versus 25:25.',
  verification_status: 'Two directly opened programme-listing pages agree on title, NHK, date label and start time but conflict on end time; neither is an as-run record. The official schedule page original publication/update date is unknown.',
  claim_type: 'AKB48_2007_NHK_MUSIC_JAPAN_LATE_NIGHT_SCHEDULE_AND_DURATION_VARIANCE',
  module: 'MEMBER_PUBLIC_WORK_AND_FAN_DISCOVERY',
  sensitivity: 'normal',
  content_sensitivity: 'Public programme schedule metadata only; no private member-player interaction inferred.',
  rights_status: 'Metadata and concise factual paraphrase only; no programme transcript, still, video, music, or artwork copied.',
  content_review_status: 'Create one research-only group schedule record. Preserve the 15-minute duration discrepancy and midnight crossover. No cast, song, recording date, as-run status, regional reception or player exposure is established; do not create member-topic rows or runtime triggers.',
};
claims.push(claim);

events.push({
  id: 'akb-2007-nhk-music-japan-late-night-schedule',
  generation: null,
  member_ids: [],
  member_names_ja: [],
  event_date: '2007-07-27',
  event_end_date: '2007-07-28',
  known_since: null,
  kind: 'national_music_program_broadcast_schedule_with_duration_variance',
  title: 'NHK「MUSIC JAPAN」深夜播出排程（官方媒體頁／ORICON節目索引）',
  venue: null,
  source_ids: ['AKB15-S315', 'AKB15-S1225'],
  claim_ids: ['AKB15-C2245'],
  related_event_ids: [],
  group_relation: 'One NHK programme entry with two separately maintained listing durations; no separate performance, cast, or as-run item is created.',
  verification_status: 'Two directly opened programme catalogues agree on the listing label, programme and 24:40 start; the listed end times differ by 15 minutes. Original announcement time and as-run completion are unknown.',
  scheduled_broadcast_slots: [
    { source_id: 'AKB15-S315', listed_date: '2007-07-27', start: '24:40', end: '25:10', normalized_civil_start: '2007-07-28T00:40', normalized_civil_end: '2007-07-28T01:10' },
    { source_id: 'AKB15-S1225', listed_date: '2007-07-27', start: '24:40', end: '25:25', normalized_civil_start: '2007-07-28T00:40', normalized_civil_end: '2007-07-28T01:25' },
  ],
  actual_attendance: 'Both sources are programme listings, not as-run logs. The programme’s completed transmission and the exact broadcast content are unverified.',
  event_access: 'No source in this batch establishes the programme’s reception in a particular household or region, recording options, rebroadcast, or access outside Japan.',
  playability: 'research_only; a future story could make the after-midnight schedule matter to a student, worker, household routine or viewer who learns about the programme later, but no viewing access, recording, broadcast completion or player encounter is asserted and no runtime logic is implemented.',
  scope_note: 'One group-level schedule record. No member is named, so there are no member candidate rows, annual topic increments, member-year additions or date-presence facts.',
});

const matrixRow = {
  id: 'H542',
  subject: 'NHK「MUSIC JAPAN」深夜節目表：跨午夜日期與節目時長異文',
  year_range: 'Schedule date label 2007-07-27; listed 24:40 start corresponds to 2007-07-28 00:40',
  claim_ids: ['AKB15-C2245'],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: '兩個直接開啟的節目列表均列2007-07-27 NHK「MUSIC JAPAN」24:40開始；Sony頁列至25:10，ORICON／ニホンモニター列至25:25。只核排程索引，不證明實播、曲目、名單或地域收視。',
  runtime_status: 'gap',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: null,
  acceptance_contract: '保留兩來源的排程終點差15分鐘及24:40跨日；以來源日期標籤2007-07-27記錄、民用時鐘開始為2007-07-28 00:40。Sony頁原始發布／更新日、節目完成、曲目、出演成員、錄影／重播、地域收訊與玩家接觸均unknown。0成員候選、人年、身份及date-presence；research-only，凍結v0.11／runtime／存檔／replay不變。',
  evidence: [
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S315',
    'data/research/2026-10-25-akb-milestones/sources.json#AKB15-S1225',
    'data/research/2026-10-25-akb-milestones/claims.json#AKB15-C2245',
    'data/research/2026-10-25-akb-milestones/events.json#akb-2007-nhk-music-japan-late-night-schedule',
    reportPath,
  ],
  note: '可作為深夜媒體入口的研究案例：玩家是否醒着、當地頻道可否收看、家人作息、工作／上學、錄影設備及延後得知都要另有年代與地域證據後才可成為觸發條件；本列不代表任何runtime或實玩已完成。',
};
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

const report = `# H542｜NHK「MUSIC JAPAN」深夜節目表與跨午夜時刻異文\n\n研究日期：2026-11-19｜狀態：research-only；沒有接入runtime、存檔或replay。\n\n## 來源直接支持的內容\n\nSony Music Online Japan 的AKB48媒體頁列出 NHK「MUSIC JAPAN」於2007-07-27（星期五）24:40–25:10播出。ORICON 的AKB48電視出演資料庫也列出同日同節目、同一開始時間，但結束時間寫作25:25；ORICON頁面標明資訊提供方為ニホンモニター株式会社。兩者都是節目表／出演資料列表，並非節目播出紀錄。\n\n「24:40」是跨午夜的節目表寫法，民用時鐘對應2007-07-28 00:40；依同一寫法，25:10及25:25分別對應01:10及01:25。資料保留來源所列的兩個結束時間，不把其中一個自行修正為正確值。官方媒體頁的原始刊登或更新時間亦未查明。\n\n## 未核實與去重界線\n\n本批沒有核實實際播出、節目單元、歌曲、成員出場名單、錄影日、重播、收視區域、家庭設備或個別觀眾是否收看。搜尋到一篇2010年粉絲回顧的索引摘錄，把2007-07-28與「僕の太陽」並列；原頁直接開啟失敗，故只作後續追查線索，不升格為本批史實或歌單。\n\n本事件只新增一筆group-level節目表記錄，不建立成員候選、人年題材、身份或date-presence；更不可把官方排程轉成「玩家當晚看了」的保證觸發。後續如找到NHK節目檔案、同期錄影記錄或可直接閱讀的觀眾日記，再另行分層補證。\n\n## 遊戲研究方向\n\n跨午夜節目表可成為生活時間限制的素材：學生翌日要上課、夜班工作者正在返工、家中只有共用電視、玩家沒有錄影設備，或多年後才從節目回顧認識這次出場，會是不同的虛構玩家處境。這些分支要先核各年代收視／錄影條件及地域可及性；本研究尚未證明任何一種設備、接收範圍或玩家接觸。\n\n## 入庫與驗收\n\n新增0來源／重用2來源（Sony Music與ORICON節目列表）、1主張、1個group-level節目表事件及1個矩陣gap。新增0成員候選、身份、人年及date-presence。研究驗收待跑。\n\n## 來源\n\n- [Sony Music Online Japan：AKB48 TV・ラジオ・雑誌・インターネット](https://www.akb48-web.com/m_media.html)（官方藝人節目表；本次直接開啟，排程列2007-07-27 24:40–25:10。）\n- [ORICON NEWS：AKB48のTV出演情報](https://www.oricon.co.jp/prof/385015/tv/p/60/)（直接開啟的電視節目索引；列同日24:40–25:25並註明資訊提供方為ニホンモニター株式会社。）\n- [2010年粉絲回顧索引頁](https://ameblo.jp/akb48-holic/entry-10500351089.html)（搜尋索引曾顯示2007-07-28與「僕の太陽」字樣；原頁本次開啟cache miss，只列作線索，未入庫為本批證據。）\n`;
write(reportPath, report);

const h542Inventory = `## H542來源使用｜NHK「MUSIC JAPAN」跨午夜節目表\n\n- 重用 **AKB15-S315**：[Sony Music Online Japan：AKB48同期TV、radio與雜誌安排](https://www.akb48-web.com/m_media.html)，本次重開確認2007-07-27 24:40–25:10的NHK「MUSIC JAPAN」排程。\n- 重用既有 **AKB15-S1225**：[ORICON NEWS：AKB48のTV出演情報](https://www.oricon.co.jp/prof/385015/tv/p/60/)，同列2007-07-27 24:40–25:25，資訊提供方為ニホンモニター株式会社。兩頁是節目列表，沒有證明實播；保留15分鐘異文及跨午夜日期。\n- H542新增0來源／重用2來源／1主張／1 group-level節目表事件／1 matrix gap；0成員候選、身份、人年及date-presence；指定驗收待跑，research-only。研究稿：[H542](docs/research/akb-2007-music-japan-late-night-schedule-h542.md)。\n\n`;
for (const path of ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md']) write(path, h542Inventory + read(path));

const progress = `## H542｜NHK「MUSIC JAPAN」跨午夜節目表（研究驗收待跑）\n\n### 已完成\n\n- 重開AKB48官方藝人媒體表，並直讀ORICON／ニホンモニター節目索引；兩者均列2007-07-27 24:40開始，結束時間分別為25:10與25:25。\n- 重用Sony與既有ORICON來源，新增1主張、1個研究專用group event及1矩陣列。不新增成員列、人年、身份或date-presence。\n- 建立H542研究稿、套用前備份及validator斷言草稿；runtime／save／replay／凍結v0.11未改。\n\n### 證據／驗收\n\n- Source pages: https://www.akb48-web.com/m_media.html and https://www.oricon.co.jp/prof/385015/tv/p/60/\n- 尚未執行指定驗收器；排程不是as-run，且媒體頁原始更新時間、歌曲、成員名單、實際播出、地方收視與玩家觀看均unknown。\n\n### 未完成／下一步\n\n- 執行 node scripts/validate-r15-research.mjs；若失敗，先修復對應資料／相容斷言，再更新handoff。\n- 後續去重查2007年另一種未覆蓋的公開工作，不沿NHK節目表重複拆條目。\n\n`;
write('PROGRESS.md', progress + read('PROGRESS.md'));

const tasks = `## H542｜NHK「MUSIC JAPAN」跨午夜節目表\n\n- [x] 直讀Sony Music官方藝人媒體頁與ORICON／ニホンモニター節目索引；保存2007-07-27日期標籤、24:40開始及兩個異文結束時間。\n- [x] 明確標示兩來源都是節目列表，未證明實播、曲目、出演名單或地域收視；不建立成員候選、人年、身份或date-presence。\n- [x] 建立group-level研究事件、H542矩陣列、研究稿、來源索引與套用前備份；runtime／存檔／replay／v0.11不變。\n- [ ] 執行指定 node scripts/validate-r15-research.mjs 並記錄結果。\n\n`;
write('TASKS.md', tasks + read('TASKS.md'));

const handoff = `## Latest research checkpoint — H542 (validation pending)\n\nH542 reuses the official Sony Music and ORICON/Nihon Monitor programme-listing sources for NHK「MUSIC JAPAN」. Both list 2007-07-27 at 24:40; Sony ends 25:10 and ORICON ends 25:25. Treat the date as the schedule label, note that the listed time crosses into 2007-07-28 00:40, and preserve the 15-minute discrepancy. Neither listing proves as-run transmission, song/cast, region reception or player exposure. One group-level schedule event and one research matrix gap; zero member candidates, identity/member-year/date-presence additions. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\nReport: [H542](docs/research/akb-2007-music-japan-late-night-schedule-h542.md). Pre-apply backup: output/r15/backups/H542-2026-11-19-preapply/. Next: run only node scripts/validate-r15-research.mjs; then close the checkpoint documents.\n\n`;
write('CODEX_HANDOFF.md', handoff + read('CODEX_HANDOFF.md'));

const debugHandoff = `## H542 validation checkpoint\n\n- Research batch applied with two reused schedule sources, no new source, one claim, one group schedule event and one matrix gap.\n- Expected final cumulative counts after validation: 2126 sources / 2237 claims / 1592 group events / 5561 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3673 date facts; matrix 527 rows / 526 checks / 509 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.\n- Duration conflict and after-midnight clock normalization are deliberate; do not change to as-run, member roster or player exposure without new evidence.\n- Run only node scripts/validate-r15-research.mjs; build/game/browser tests remain outside this checkpoint.\n\n`;
write('DEBUG_HANDOFF.md', debugHandoff + read('DEBUG_HANDOFF.md'));

const readme = `## Latest research update — H542\n\n2007 NHK「MUSIC JAPAN」schedule source notes: the official Sony artist page lists 24:40–25:10 on July 27, while ORICON/Nihon Monitor lists 24:40–25:25. These are listings only, not proof of completed broadcast, cast, song, regional reception or viewing. See [H542 research](docs/research/akb-2007-music-japan-late-night-schedule-h542.md). Research-only; runtime/save/replay/frozen v0.11 unchanged; validator pending.\n\n`;
write('README.md', readme + read('README.md'));

const validatorPath = paths.validator;
let validator = read(validatorPath);
const oldCumulative = "  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;";
const newCumulative = oldCumulative + "\n  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;";
ensure(validator.includes(oldCumulative), 'Could not locate the H538 cumulative assertion for extension.');
validator = validator.replaceAll(oldCumulative, newCumulative);
ensure(validator.includes('sources.length === 2124 || h540Cumulative || h541Cumulative'), 'Could not locate H538 source cumulative condition.');
validator = validator.replace('sources.length === 2124 || h540Cumulative || h541Cumulative', 'sources.length === 2124 || h540Cumulative || h541Cumulative || h542Cumulative');
ensure(validator.includes('(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative)'), 'Could not locate H538 cumulative condition.');
validator = validator.replace('(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative)', '(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative || h542Cumulative)');
ensure(validator.includes('(h539Baseline || h540Cumulative || h541Cumulative)'), 'Could not locate H539 cumulative condition.');
validator = validator.replace('(h539Baseline || h540Cumulative || h541Cumulative)', '(h539Baseline || h540Cumulative || h541Cumulative || h542Cumulative)');
ensure(validator.includes('(h540Baseline || h541Cumulative)'), 'Could not locate H540 cumulative condition.');
validator = validator.replace('(h540Baseline || h541Cumulative)', '(h540Baseline || h541Cumulative || h542Cumulative)');

const h541Exact = "sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541'";
const h541Compatible = "((sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541') || (actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509))";
ensure(validator.includes(h541Exact), 'Could not locate H541 final cumulative assertion.');
validator = validator.replace(h541Exact, h541Compatible);

const checkMarker = '\nconst result = {\n';
ensure(validator.includes(checkMarker) && !validator.includes("check('H542 records the NHK MUSIC JAPAN schedule listing"), 'Could not add or H542 validator check already exists.');
const h542Check = `\n\ncheck('H542 records the NHK MUSIC JAPAN schedule listing without asserting as-run broadcast', () => {\n  const sony = sources.find((row) => row.id === 'AKB15-S315');\n  const oricon = sources.find((row) => row.id === 'AKB15-S1225');\n  const claim = claims.find((row) => row.id === 'AKB15-C2245');\n  const event = groupEvents.find((row) => row.id === 'akb-2007-nhk-music-japan-late-night-schedule');\n  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H542');\n  const report = readFileSync(resolve(root, 'docs/research/akb-2007-music-japan-late-night-schedule-h542.md'), 'utf8');\n  requireValue(sony?.url === 'https://www.akb48-web.com/m_media.html' && sony?.observed_via.includes('24:40–25:10') && oricon?.url === 'https://www.oricon.co.jp/prof/385015/tv/p/60/' && oricon?.observed_via.includes('24:40–25:25') && oricon?.observed_via.includes('ニホンモニター株式会社'), 'H542 must preserve both schedule sources and their differing durations.');\n  requireValue(claim?.source_ids.join('|') === 'AKB15-S315|AKB15-S1225' && claim?.event_date === '2007-07-27/2007-07-28' && claim?.claim.includes('crosses civil midnight') && claim?.claim.includes('do not establish completed transmission'), 'H542 claim must preserve the midnight boundary and schedule-only status.');\n  requireValue(event?.event_date === '2007-07-27' && event?.event_end_date === '2007-07-28' && event?.member_names_ja.length === 0 && event?.scheduled_broadcast_slots.length === 2 && event?.actual_attendance.includes('not as-run logs') && event?.playability.startsWith('research_only;'), 'H542 event must contain two schedule variants and no invented cast or as-run claim.');\n  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2245' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('25:25'), 'H542 matrix/report must remain a research-only gap.');\n  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;\n  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;
  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;\n  requireValue(h542Cumulative || h541Cumulative, 'H542 or unchanged H541 cumulative counts must match.');\n  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && memberRosterRegister.date_evidence.length === 3673 && memberEvents.length === coverageRaw.counts.source_member_event_candidate_rows && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && researchSummary.h542_member_event_candidates_added === 0 && researchSummary.h542_new_member_years_added === 0 && researchSummary.h542_date_evidence_facts_added === 0 && researchSummary.h542_identity_records_added === 0 && researchSummary.h542_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H542 must not create member, presence or runtime facts.');\n});\n`;
validator = validator.replace(checkMarker, `${h542Check}${checkMarker}`);
ensure(validator.includes('summary.h541_validation_scope = result.scope;'), 'Could not locate validator summary update block.');
validator = validator.replace('summary.h541_validation_scope = result.scope;', 'summary.h541_validation_scope = result.scope;\nsummary.h542_validated = result.failed === 0;\nsummary.h542_validation_passed = result.passed;\nsummary.h542_validation_failed = result.failed;\nsummary.h542_validation_scope = result.scope;');
write(validatorPath, validator);

summary.latest_research_batch = 'H542';
summary.latest_research_batch_note = 'H542 adds one source-led group schedule record for NHK MUSIC JAPAN: Sony lists 24:40–25:10 and ORICON/Nihon Monitor 24:40–25:25 on the 2007-07-27 schedule label, crossing midnight. As-run status, song, cast, region access and player exposure remain unknown. Research-only.';
Object.assign(summary, {
  h542_sources_added: 0,
  h542_sources_reused: 2,
  h542_claims_added: 1,
  h542_group_events_added: 1,
  h542_member_event_candidates_added: 0,
  h542_new_member_years_added: 0,
  h542_date_evidence_facts_added: 0,
  h542_identity_records_added: 0,
  h542_matrix_rows_added: 1,
  h542_runtime_changed: false,
  h542_validated: false,
  h542_validation_passed: 0,
  h542_validation_failed: 0,
  h542_validation_scope: 'Pending designated research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2126,
  latest_batch_claim_count: 2237,
  latest_batch_group_event_count: 1592,
  latest_batch_member_event_candidate_count: 5561,
  latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 0,
  latest_batch_sources_reused: 2,
  latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0,
  latest_batch_date_evidence_facts_added: 0,
  latest_batch_runtime_changed: false,
  latest_batch_save_changed: false,
  latest_batch_replay_changed: false,
  latest_batch_runtime_verified: false,
  latest_batch_counts: {
    sources: 0, sources_reused: 2, claims: 1, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
    member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
    identities_added: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0,
    matrix_rows_added: 1, annual_topic_counts_added: 0,
  },
});
putJson(paths.sources, sources);
putJson(paths.claims, claims);
putJson(paths.events, events);
putJson(paths.matrix, matrix);
putJson(paths.summary, summary);

console.log(JSON.stringify({ batch: 'H542', backup, added: { sources: 0, claims: 1, groupEvents: 1, matrixRows: 1 }, reusedSources: 2, memberCandidates: 0, memberYears: 0, dateFacts: 0, runtimeChanged: false }));
