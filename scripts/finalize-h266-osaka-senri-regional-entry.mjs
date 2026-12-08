import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: base + '/sources.json', claims: base + '/claims.json', events: base + '/events.json',
  memberEvents: base + '/member-events.json', coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  report: 'docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md',
};
const ids = {
  localArchive: 'AKB15-S1289', witness: 'AKB15-S1290',
  localClaim: 'AKB15-C1293', witnessClaim: 'AKB15-C1294',
  event: 'akb-2006-aitakatta-osaka-senri-cellsee-regional-event',
};
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const coverage = readJson(paths.coverage); const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
if (sources.some((row) => row.id === ids.localArchive) || events.some((row) => row.id === ids.event)) throw new Error('H266 already exists; inspect current state before rerunning.');
if (sources.length !== 1287 || claims.length !== 1292 || events.length !== 1032 || memberEvents.length !== 3827 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2516 || matrix.counts.rows !== 258 || matrix.counts.gap !== 241) throw new Error('H266 expected the H265 checkpoint; current counts differ.');

const backup = resolve(root, 'output/r15/backups/h266-before-apply');
mkdirSync(backup, { recursive: true });
const targets = [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.report, 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const path of targets) if (existsSync(resolve(root, path))) copyFileSync(resolve(root, path), resolve(backup, path.replaceAll('/', '__')));

sources.push(
  {
    id: ids.localArchive, title: 'ディスカバー千里だより No.14「セルシー広場の主な出演者」',
    url: 'https://discover-senri.com/wp-content/uploads/2024/10/5d7440bfc18c73bacf82247af74389a5.pdf',
    published_at: '2024-10-20', publication_date_status: 'PDF masthead identifies issue No.14 as the 2024-10-20 issue.',
    retrieved_at: '2026-11-06', source_level: 'B_local_historical_center_retrospective_pdf_directly_opened',
    observed_via: 'Directly opened a local historical-center newsletter PDF. Its retrospective list of principal performers at Cellsee Plaza places AKB48 under 2006 (November). It corroborates venue and month only; it gives no exact date, event format, performers, ticket terms or attendance.',
    content_sensitivity: 'Public venue-history listing; retrospective source.',
    rights_status: 'Metadata_and_limited_factual_paraphrase_only', claims: [ids.localClaim],
    retrieval_status: 'directly_opened_local_historical_center_pdf_month_level_entry',
  },
  {
    id: ids.witness, title: '☆akb48+1☆「akb48+1 大阪握手会参戦レポート」',
    url: 'https://blog.livedoor.jp/akb48plus1/archives/850440.html', published_at: '2006-11-11',
    publication_date_status: 'Search-index excerpt shows a local-time post timestamp of 2006-11-11 23:48 and a first-person account of that day’s Osaka event; the full page timed out on direct retrieval.',
    retrieved_at: '2026-11-06', source_level: 'C_contemporary_single_attendee_testimony_search_index_excerpt',
    observed_via: 'Direct page retrieval timed out. The search-index excerpt exposes the contemporary entry and its first-person event report: the author says they traveled from Tokyo on an early Shinkansen, reached 千里セルシー for the 11:00 reception, attended a 13:00 live with three reported songs followed by handshake, and describes one-CD-limited same-day sales and an on-site ticket route. These are one author’s account; event terms and impressions are not generalized. The excerpt also includes uncertain nickname spellings in the reported lineup, so no member identity is assigned.',
    content_sensitivity: 'Public personal testimony; attribute route, observations and estimates to the author.',
    rights_status: 'Metadata_and_limited_factual_paraphrase_only_no_blog_text_mirrored', claims: [ids.witnessClaim],
    retrieval_status: 'search_index_excerpt_only_direct_page_timeout_single_witness_scope',
  },
);

claims.push(
  {
    id: ids.localClaim,
    claim: 'ディスカバー千里が2024年に発行した地域回顧紙は、セルシー広場の主な出演者として2006年11月にAKB48を掲載している。これは地域史料による会場・月単位の裏付けで、具体的な日付、催事形式、出演者、入場条件、来場者数までは示さない。',
    source_ids: [ids.localArchive], event_date: '2006-11', known_since: '2024-10-20', valid_from: '2006-11', valid_to: '2006-11',
    date_precision: 'Retrospective venue list provides year and month only.',
    verification_status: 'local_historical_center_pdf_directly_opened_month_level_venue_listing',
    claim_type: '2006_OSAKA_SENRI_CELLSEE_VENUE_MONTH_RETROSPECTIVE', module: 'REGIONAL_FAN_ACCESS_AND_LOCAL_LIVE',
    sensitivity: 'normal', content_sensitivity: 'Public venue-history fact; exact event detail absent.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Use only as venue/month corroboration; the exact day and event description rely on the separately scoped contemporary witness.',
  },
  {
    id: ids.witnessClaim,
    claim: '一篇時間標記為2006-11-11深夜的同期粉絲網誌，以第一人稱記錄大阪千里セルシー活動：作者稱自己由東京乘早班新幹線前往、配合11:00受付到場，並參與13:00開始、演出三首歌後進入握手會的活動；作者亦稱當地有限量CD販售及現場參加券安排。文章全文本輪無法直接開啟，以上只按搜尋索引可見的單一作者報告保存；不推廣為全場規則、所有觀眾經驗、完整成員名單或總人數。',
    source_ids: [ids.witness], event_date: '2006-11-11', known_since: '2006-11-11', valid_from: '2006-11-11', valid_to: '2006-11-11',
    date_precision: 'The index displays 2006-11-11 23:48 JST; same-day attendance details are visible only in the search-index excerpt because direct page retrieval timed out.',
    verification_status: 'single_contemporary_attendee_testimony_visible_in_search_index_and_month_level_venue_retrospective',
    claim_type: '2006_OSAKA_SENRI_REGIONAL_LIVE_AND_HANDSHAKE_SINGLE_WITNESS', module: 'FAN_ACCESS_AND_REGIONAL_TRAVEL',
    sensitivity: 'normal', content_sensitivity: 'Public personal account; no private member interaction inferred.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep exact schedule, same-day sale and journey attributed to the indexed witness; do not reconstruct names from uncertain nicknames or treat one reported ticket route as universal access.',
  },
);

events.push({
  generation: null, member_ids: [], member_names_ja: [], id: ids.event, event_date: '2006-11-11', known_since: '2006-11-11',
  kind: 'regional_cd_release_live_handshake_contemporary_single_witness',
  source_ids: [ids.localArchive, ids.witness], claim_ids: [ids.localClaim, ids.witnessClaim],
  verification_status: 'A local historical-center PDF directly lists AKB48 at Cellsee Plaza in November 2006. A same-day blog’s search-index excerpt records one author’s account of the Osaka event, but direct retrieval timed out. Treat the event itinerary and access details as single-witness testimony, not official rules. No reliable complete lineup or attendance denominator is established.',
  actual_attendance: 'One indexed contemporary first-person account says its author traveled from Tokyo, attended the live and participated in handshake. The author’s estimate and any complete audience count are not used.',
  scope_note: 'The local retrospective supports only venue and month. The event day and program details come from one search-indexed contemporary attendee account. Its reported early Shinkansen trip, 11:00 reception, 13:00 program, three songs, handshake and limited same-day CD/ticket path are not generalized. The author’s lineup contains uncertain nickname readings; no member identity or member-year is created. Ticket stock, price, lottery odds, other regions’ rules and player access remain unknown.',
  related_event_ids: ['akb-2006-aitakatta-sapporo-promotion-announced', 'akb-2006-aitakatta-fukuoka-weather-cancelled-live-handshake-only'],
  playability: 'research_only; a fictional Kansai student might hear about a nearby shopping-center stage through school or family, while a distant fan might weigh an early train, fare, work shift and one-day trip. A player could go if they learn of the event and meet its actual ticket conditions, decide the travel cost is too high, skip school/work only if their life circumstances allow, or discover the group later through songs and media. The one witness’s on-site CD/ticket account is not a universal rule. These are design possibilities, not implemented triggers or options.',
});

matrix.rows.push({
  id: 'H266', subject: '2006年《会いたかった》大阪千里セルシー地方活動：遠征、商業施設舞台與握手路徑',
  year_range: '2006-11-11 attendee entry; venue-history source lists November 2006',
  claim_ids: [ids.localClaim, ids.witnessClaim], claim_source: paths.claims,
  research_status: 'A directly opened local-history newsletter lists AKB48 among Cellsee Plaza’s November 2006 performers, but only at month level. A same-day first-person Osaka event report is visible through search-index excerpts; the page timed out on direct retrieval. It describes one Tokyo fan’s early train, 11:00 reception, 13:00 live, three songs, handshake and reported local CD/ticket route. Exact rules beyond this witness, complete lineup, headcount and player access remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the local retrospective limited to venue and month. Attribute the exact day, itinerary, set, reception and on-site CD/ticket account to one search-indexed attendee; record the failed direct retrieval. Do not generalize the author’s route, crowd impressions or ticket availability, do not map uncertain nicknames to real members, and do not invent a full lineup, attendance, price or odds. Fictional branches may weigh travel, fare, class/work and later discovery, but no trigger, player outcome or runtime behavior is implemented.',
  evidence: [paths.sources + '#' + ids.localArchive, paths.sources + '#' + ids.witness, paths.claims + '#' + ids.localClaim, paths.claims + '#' + ids.witnessClaim, paths.events + '#' + ids.event, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two sources, two claims and one group-only event; zero member candidates, person-years or date facts. Regional-travel encounter remains research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H266 — 2006年《会いたかった》大阪千里セルシー地方活動', '',
  '## 查證結果', '',
  '千里ニュータウン研究・情報センター（ディスカバー千里）於2024年發行的《ディスカバー千里だより》回顧セルシー広場主要出演者時，把AKB48列在2006年11月項下。這份地域史料能證明場地與月份，沒有列出具體日子或節目資料。', '',
  '一篇標示2006年11月11日23:48發出的粉絲網誌，以第一人稱記錄大阪握手活動。搜尋索引可見作者由東京乘早班新幹線前往，趕11:00受付；文章稱活動13:00開始，演出《会いたかった》、《スカート、ひらり》、《だけど…》後進入握手會，另稱現場有一人限量的CD販售及參加券安排。全文本輪直連逾時，以上只保存搜尋索引可見的單人報告，不視為官方規則。', '',
  '網誌記載親子與一般商場客人、現場站立觀看、排隊入場及作者對握手速度的觀感，均只屬一個觀眾的現場印象。文中成員名單使用暱稱並含不確定姓名，未逐一映射成員身份；不新增個人成員題材、人年或日期事實。', '',
  '### 可供玩法研究的切面', '',
  '- 關西在地學生可能由同學、家人或商場海報先接觸AKB；附近不等於一定知道活動、能請假或符合參加條件。',
  '- 遠方粉絲可能像該作者一樣考慮首班車、路費、抵達時間與當日返回；輪班者、照顧者或有病痛者也可以選擇不去。',
  '- 早期單曲、戶外／商場舞台、家庭客流及握手活動可以形成不同入坑入口；玩家可以只聽歌、遠遠觀看、排隊參加、放棄遠征，或多年後才認識這段歷史。',
  '- 以上是依史料設計的虛構遭遇方向，尚未成為遊戲觸發、費用計算、選項或回憶回響。', '',
  '## 索引與驗收', '',
  '- 新增S1289–S1290／C1293–C1294／1個group-only活動；沒有新增成員候選、人年或日期事實。',
  '- 累計1,289來源／1,294主張／1,033團體事件／3,827成員候選／977個已核人年／2,516筆日期事實；完整名冊與人年分母仍unknown。',
  '- History matrix 259列／258檢查／242 gap／16 partial／1 reference／0 full；研究validator預期268項檢查。H266為research-only；0.11、runtime、存檔及replay未改。', '',
  '## 來源', '',
  '- [ディスカバー千里だより No.14（2024年10月20日）PDF](https://discover-senri.com/wp-content/uploads/2024/10/5d7440bfc18c73bacf82247af74389a5.pdf)：地域回顧將AKB48列作2006年11月セルシー広場主要出演者之一；只支持月份與場地。',
  '- [☆akb48+1☆「大阪握手会参戦レポート」](https://blog.livedoor.jp/akb48plus1/archives/850440.html)：2006年11月11日深夜的同期單人網誌；本輪只可讀搜尋索引摘錄，直連頁面逾時。行程、曲目、票券及人流均限於作者個人報告。',
].join('\n') + '\n';
writeFileSync(resolve(root, paths.report), report, 'utf8');

const replaceFirst = (path, startsWith, replacement) => {
  const file = resolve(root, path); const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((line) => line.startsWith(startsWith));
  if (index < 0) throw new Error('Could not locate line ' + startsWith + ' in ' + path);
  lines[index] = replacement; writeFileSync(file, lines.join('\n'), 'utf8');
};
const insertBefore = (path, startsWith, lines) => {
  const file = resolve(root, path); const text = readFileSync(file, 'utf8'); const arr = text.replace(/\r\n/g, '\n').split('\n');
  const index = arr.findIndex((line) => line.startsWith(startsWith));
  if (index < 0) throw new Error('Could not locate insertion point ' + startsWith + ' in ' + path);
  arr.splice(index, 0, ...lines); writeFileSync(file, arr.join('\n'), 'utf8');
};

writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.matrix, matrix);
const headline = '- [x] H266（2026-11-06）：千里セルシー地域史料列AKB48為2006年11月セルシー広場出演者；同期粉絲網誌搜尋索引記一名東京粉絲乘早班新幹線，參加13:00地方live與握手。全文直連逾時，行程／曲目／券路限單人見證，不映射不確定暱稱。新增2來源／2主張／1群體事件／0成員候選／0人年／0日期事實；總數1,289／1,294／1,033／3,827／977／2,516，矩陣259／258／242，研究validator目標268檢查。research-only，runtime／存檔／replay／0.11未改。詳見[H266研究稿](docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md)。';
insertBefore('PROGRESS.md', '- [x] H265（', [headline]);
insertBefore('TASKS.md', '- [x] H265（', [headline]);
insertBefore('DEBUG_HANDOFF.md', '- [x] H265（', [headline]);
insertBefore('SOURCE_INVENTORY.md', '### 福岡《会いたかった》', [
  '### 千里セルシー地方活動與遠征粉絲見證（H266；S1289–S1290／C1293–C1294）', '',
  '- 地域史料只列2006年11月セルシー広場出演者中的AKB48；同期網誌搜尋索引有單人當日遠征／演出／握手報告，直連本輪逾時。',
  '- 兩來源／兩主張／一個group-only事件；0成員候選／人年／日期事實。完整名單、官方活動條件及總人數unknown；見[H266研究稿](docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md)。', '',
]);
replaceFirst('SOURCE_INVENTORY.md', '最新總數：', '最新總數：1,289來源、1,294主張、1,033團體事件、3,827成員事件候選；49列cohort索引、977個已核人年、日期事實2,516，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 259列（258檢查／16局部／242缺口／1參考／0完整）；research-only不等於遊戲可玩。');
replaceFirst('README.md', '> 研究狀態（2026-11-06）', '> 研究狀態（2026-11-06）：R15累積1,289來源、1,294主張、1,033團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,516筆日期事實。完整名冊及人年分母仍unknown。H239–H266續查2005–2006早期活動、地域接觸、網絡、媒體與粉絲活動入口；H266補入千里セルシー地方活動與一名遠征粉絲的搜尋索引見證。History matrix 259列（258檢查／242缺口／16局部／1參考／0完整）；指定研究validator預期268項檢查。H244–H266均research-only，runtime／存檔／replay／0.11未改。');
replaceFirst('README.md', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H266續查早期活動、生活地域、媒體入口及參加成本；H266把地方史料的月份／場地範圍和一名同期粉絲的行程、演出／握手報告分開保存。現有1,289來源、1,294主張、1,033團體事件、3,827成員候選、977已核人年、日期事實2,516；完整分母unknown。History matrix 259列（258檢查／242缺口／16局部／1參考／0完整）；H266研究validator目標268項檢查。H233–H266仍research-only，runtime／存檔／replay／0.11未改。詳見[H266研究稿](docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md)、[當前交接](CODEX_HANDOFF.md)。');
insertBefore('CODEX_HANDOFF.md', '- **最新批次：H265。**', ['- **最新批次：H266。**千里セルシー地域回顧PDF將AKB48列作2006年11月セルシー広場主要出演者；同期粉絲網誌只以搜尋索引可讀，標示一位東京觀眾遠征及13:00 live／握手報告，直連逾時。新增2來源／2主張／1 group-only事件，0成員候選／人年／日期事實。總數1,289／1,294／1,033／3,827／977／2,516；矩陣259／258／242；研究validator目標268檢查。research-only，runtime／存檔／replay／0.11未改。詳見docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md.']);
replaceFirst('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,289來源、1,294主張、1,033團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,516筆日期事實；完整名冊與人年分母unknown.');
replaceFirst('CODEX_HANDOFF.md', '- **下一步**：', '- **下一步**：延續2006年《会いたかった》地方宣傳期，查找名古屋場的同期參加記錄、Sony官方公告或場地主檔；保留已公告／已舉行／個人參加三種證據邊界。若官方原頁不可得，可用多個同期見證交叉，但不以搜尋索引湊完整名單或票務規則。');
replaceFirst('DEBUG_HANDOFF.md', '- H265目前總數', '- H266目前總數1,289／1,294／1,033／3,827／977；日期事實2,516，完整分母unknown；矩陣259列／258檢查／242缺口／16局部／1參考／0完整。H266待指定validator 268項檢查；runtime未改.');
replaceFirst('PROGRESS.md', '- 目前來源累計', '- 目前來源累計1,289、主張1,294；群體事件1,033、成員候選3,827、已核人年977；日期事實2,516。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H266研究驗收待本輪執行。');
replaceFirst('PROGRESS.md', '- **史料庫**：', '- **史料庫**：1,289來源／1,294主張／1,033團體事件／3,827成員事件候選。這些是來源支持的研究記錄，不是同數量的可玩互動；全期事件母數unknown。');
replaceFirst('PROGRESS.md', '- **可玩性**：R15摘要列', '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、242個缺口。H260–H266新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');

const progressPath = resolve(root, 'PROGRESS.md');
const progress = readFileSync(progressPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
const start = progress.findIndex((line) => line === '## Latest working batch'); const end = progress.findIndex((line, index) => index > start && line === '## Session handoff template');
if (start < 0 || end < 0) throw new Error('Could not locate progress latest-batch section.');
progress.splice(start, end - start, '## Latest working batch', '',
  '- Batch: H266 — 2006年《会いたかった》大阪千里セルシー地方活動與遠征粉絲見證。',
  '- 已核實：地域史料列AKB48為2006年11月セルシー広場出演者；一名同期觀眾網誌的搜尋索引記其早班新幹線、受付、13:00演出與握手。網誌直連逾時，節目與票券細節限單人見證。',
  '- 索引：新增2來源／2主張／1 group-only事件；0成員候選／人年／日期事實。總數1,289／1,294／1,033／3,827／977／2,516；完整分母unknown。',
  '- 驗收：矩陣259列／258檢查／242缺口／16局部／1參考／0完整；本輪指定研究validator待執行。',
  '- 缺漏：完整出席成員名單、官方活動公告／完整票務條款、總人數與其他觀眾經歷unknown。資料與故事分支research-only。',
  '- Runtime/save/replay/0.11：不變。', '',
);
writeFileSync(progressPath, progress.join('\n'), 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest = 'H266 adds a November 2006 Osaka regional-event record: a local-history newsletter lists AKB48 at Cellsee Plaza; one same-day fan blog search excerpt reports a Tokyo attendee’s train trip, live and handshake, but direct retrieval timed out. Adds 2 sources, 2 claims and 1 group-only event; no member candidates, person-years or date facts. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest; summary.research_validation_passed = null; summary.research_validation_failed = null;
Object.assign(summary.implementation, { source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length, early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, member_years_verified: coverage.counts.known_verified_member_year_records });
Object.assign(summary.member_year_coverage, { known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [], deduplicated_member_year_records_added: 0 });
summary.latest_batch_sources_added = 2; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
writeJson(paths.summary, summary);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H266 preserves the regional archive and single-witness limits'")) throw new Error('H266 validator check already exists.');
const marker = "check('H265 keeps the weather contingency and final handshake plan distinct', () => {";
const at = validator.indexOf(marker); if (at < 0) throw new Error('Could not locate H265 validator insertion marker.');
const block = [
  "check('H266 preserves the regional archive and single-witness limits', () => {",
  "  const local = sources.find((row) => row.id === 'AKB15-S1289');",
  "  const witness = sources.find((row) => row.id === 'AKB15-S1290');",
  "  const month = claims.find((row) => row.id === 'AKB15-C1293');",
  "  const attendee = claims.find((row) => row.id === 'AKB15-C1294');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-osaka-senri-cellsee-regional-event');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H266');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-osaka-senri-cellsee-regional-entry-h266.md'), 'utf8');",
  "  requireValue(local?.retrieval_status.includes('directly_opened') && month?.event_date === '2006-11' && month?.claim.includes('具体的な日付') && month?.source_ids.join('|') === 'AKB15-S1289', 'H266 must keep the local retrospective limited to venue and month');",
  "  requireValue(witness?.retrieval_status.includes('search_index_excerpt_only') && attendee?.source_ids.join('|') === 'AKB15-S1290' && attendee?.claim.includes('單一作者報告') && attendee?.claim.includes('不推廣為全場規則'), 'H266 must preserve direct-retrieval failure and scope details to one contemporary witness');",
  "  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.playability.startsWith('research_only') && !memberEvents.some((row) => row.related_event_id === event.id), 'H266 must not infer a member roster or add individual event rows');",
  "  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && report.includes('全文本輪直連逾時') && report.includes('尚未成為遊戲觸發'), 'H266 must remain a research-only runtime gap and disclose retrieval limits');",
  "  requireValue(sources.length === 1289 && claims.length === 1294 && groupEvents.length === 1033 && memberEvents.length === 3827 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2516 && historyMatrix.counts.rows === 259 && historyMatrix.counts.checks === 258 && historyMatrix.counts.gap === 242, 'H266 totals must add one group event without changing member-year or date denominators');",
  '});', '',
].join('\n');
validator = validator.slice(0, at) + block + validator.slice(at);
writeFileSync(validatorPath, validator, 'utf8');

const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || ''); if (sync.status !== 0) throw new Error('Validator aggregate synchronization failed.');
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 });
process.stderr.write(validation.stderr || '');
if (validation.stdout) {
  const result = JSON.parse(validation.stdout);
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' };
  summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed; writeJson(paths.summary, summary);
  console.log(JSON.stringify({ batch: 'H266 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years_added: 0, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validation: result.passed + '/' + (result.passed + result.failed), failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2));
}
if (validation.status !== 0) throw new Error('R15 research validator failed; inspect output/r15/research-validation.json.');
