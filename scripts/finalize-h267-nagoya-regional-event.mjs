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
  report: 'docs/research/akb-2006-nagoya-nadia-park-event-h267.md',
};
const ids = { witness: 'AKB15-S1291', scheduleClaim: 'AKB15-C1295', witnessClaim: 'AKB15-C1296', event: 'akb-2006-aitakatta-nagoya-nadia-park-event' };
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const sources = readJson(paths.sources); const claims = readJson(paths.claims); const events = readJson(paths.events);
const memberEvents = readJson(paths.memberEvents); const coverage = readJson(paths.coverage); const roster = readJson(paths.roster);
const matrix = readJson(paths.matrix); const summary = readJson(paths.summary);
if (sources.some((row) => row.id === ids.witness) || events.some((row) => row.id === ids.event)) throw new Error('H267 already exists; inspect current state before rerunning.');
if (sources.length !== 1289 || claims.length !== 1294 || events.length !== 1033 || memberEvents.length !== 3827 || coverage.counts.known_verified_member_year_records !== 977 || roster.counts.member_date_evidence_facts !== 2516 || matrix.counts.rows !== 259 || matrix.counts.gap !== 242) throw new Error('H267 expected the H266 checkpoint; current counts differ.');

const backup = resolve(root, 'output/r15/backups/h267-before-apply'); mkdirSync(backup, { recursive: true });
const targets = [paths.sources, paths.claims, paths.events, paths.matrix, paths.summary, paths.report, 'scripts/validate-r15-research.mjs', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md'];
for (const path of targets) if (existsSync(resolve(root, path))) copyFileSync(resolve(root, path), resolve(backup, path.replaceAll('/', '__')));

sources.push({
  id: ids.witness, title: '〜the other side of finder〜 AKB48カテゴリ記事一覧（2006-11-12記事抜粋）',
  url: 'https://vell.hatenadiary.org/archive/category/AKB48',
  published_at: '2006-11-12', publication_date_status: 'The directly opened category archive lists a 2006-11-12 event/report entry and excerpt; the underlying entry itself returned a cache miss.',
  retrieved_at: '2026-11-06', source_level: 'C_contemporary_single_attendee_archive_excerpt_directly_opened',
  observed_via: 'Directly opened the author-maintained AKB48 category archive. It lists a 2006-11-12 post tagged AKB48 / event / report, with an excerpt saying the author attended the local Nagoya AKB48 「会いたかった」 release event. The full post at /entry/20061112/p1 returned a cache miss. Separately, AKB15-S1290 is a different attendee’s 11/11 post that reproduces a planned 11/12 14:00 Nadia Park 2F Atrium schedule; this archive alone does not prove venue, time, program, access rules or attendance beyond the author’s self-report.',
  content_sensitivity: 'Public personal testimony; attendance is attributed to one author.',
  rights_status: 'Metadata_and_limited_factual_paraphrase_only_no_blog_text_mirrored', claims: [ids.witnessClaim],
  retrieval_status: 'category_archive_directly_opened; event_entry_cache_miss; same_day_attendance_excerpt_visible',
});

claims.push(
  {
    id: ids.scheduleClaim,
    claim: '一名大阪活動參加者於2006-11-11發表的網誌，在轉載的活動日程中列出名古屋場預定於11月12日14:00在ナディアパーク2Fアトリウム開始。該文作者當時表示對場地容納方式有疑問；這只是一份同期粉絲文章中的行程資訊，並非本批找到的官方公告或活動完成證明。',
    source_ids: ['AKB15-S1290'], event_date: '2006-11-12', known_since: '2006-11-11', valid_from: '2006-11-11', valid_to: '2006-11-12',
    date_precision: 'The copied schedule gives 11/12 (Sunday), 14:00 and Nadia Park 2F Atrium; source is a contemporary fan blog, not the primary announcement.',
    verification_status: 'scheduled_event_details_visible_in_contemporary_fan_blog_only',
    claim_type: '2006_NAGOYA_RELEASE_EVENT_SCHEDULE_AS_REPRODUCED_BY_ATTENDEE', module: 'REGIONAL_EVENT_ACCESS_AND_SCHEDULE',
    sensitivity: 'normal', content_sensitivity: 'Public event schedule reproduced by one attendee.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Do not treat a fan-reproduced schedule, venue-capacity concern or planned format as official event rules or proof the event occurred.',
  },
  {
    id: ids.witnessClaim,
    claim: '作者維護的AKB48分類頁直接列出2006-11-12一篇標註「活動／報告」的文章，摘錄稱作者參加了名古屋本地的《会いたかった》發售紀念活動。原始單篇本輪cache miss；故只確認一名作者的到場自述，不能據此補寫確切會場、開始時間、演出內容、參加券條件、出演成員或總人數。',
    source_ids: [ids.witness], event_date: '2006-11-12', known_since: '2006-11-12', valid_from: '2006-11-12', valid_to: '2006-11-12',
    date_precision: 'The directly opened category archive dates the entry to 2006-11-12 and displays the attendance excerpt; the underlying article did not load.',
    verification_status: 'contemporary_category_archive_attendance_excerpt_directly_opened_single_witness',
    claim_type: '2006_NAGOYA_RELEASE_EVENT_SINGLE_ATTENDEE_REPORT', module: 'FAN_ACCESS_AND_PERSONAL_EVENT_MEMORY',
    sensitivity: 'normal', content_sensitivity: 'Public single-person attendance statement.',
    rights_status: 'metadata_and_limited_factual_paraphrase_only',
    content_review_status: 'Keep this as one attendance self-report. Do not resolve missing event facts from a different city’s report or from the planned schedule.',
  },
);

events.push({
  generation: null, member_ids: [], member_names_ja: [], id: ids.event, event_date: '2006-11-12', known_since: '2006-11-11',
  kind: 'regional_cd_release_event_scheduled_then_single_attendee_report',
  source_ids: ['AKB15-S1290', ids.witness], claim_ids: [ids.scheduleClaim, ids.witnessClaim],
  verification_status: 'One contemporary fan post reproduces a 11/12 14:00 Nadia Park schedule. A separately maintained category archive directly shows a same-day first-person attendance excerpt, but its underlying report was inaccessible. The activity is supported by a single attendee self-report; exact official arrangements and full lineup remain unknown.',
  actual_attendance: 'One author’s 2006-11-12 category entry says they attended the local Nagoya release event. It is not a headcount or independent event report.',
  scope_note: 'Keep the schedule as fan-reproduced and the attendance as one author’s self-report. The full report is cache-missing. Do not copy Osaka’s venue, sequence, songs, ticket route or participant description into Nagoya. No cast, audience total, ticket cost, lottery odds, player access or member-level event is established.',
  related_event_ids: ['akb-2006-aitakatta-osaka-senri-cellsee-regional-event', 'akb-2006-aitakatta-sapporo-promotion-announced', 'akb-2006-aitakatta-fukuoka-weather-cancelled-live-handshake-only'],
  status_timeline: [
    { date: '2006-11-11', status: 'fan_reproduced_schedule', detail: 'A contemporary Osaka attendee post lists the next day’s Nagoya event as planned for 14:00 at Nadia Park 2F Atrium.', source_ids: ['AKB15-S1290'] },
    { date: '2006-11-12', status: 'single_attendee_report', detail: 'A same-day category archive excerpt says its author attended the local Nagoya release event; full entry unavailable.', source_ids: [ids.witness] },
  ],
  playability: 'research_only; the dated event can support fictional regional-fan choices about hearing of a local release event, weighing a Sunday outing against family or work duties, and later reading one fan’s brief report. The planned time and venue came from a fan-reproduced schedule, and attendance comes from one person’s archive excerpt. No player eligibility, ticket supply, cost, event details, member selection, trigger or runtime branch is established.',
});

matrix.rows.push({
  id: 'H267', subject: '2006年《会いたかった》名古屋地方活動：同期預定日程與一名觀眾到場自述',
  year_range: '2006-11-11 reproduced schedule; 2006-11-12 same-day attendee archive excerpt',
  claim_ids: [ids.scheduleClaim, ids.witnessClaim], claim_source: paths.claims,
  research_status: 'One contemporary attendee blog reproduces a planned 11/12 14:00 Nadia Park schedule. A separate directly opened author archive contains a same-day excerpt saying its writer attended the Nagoya release event; the underlying report returned a cache miss. No official schedule/completion notice, full cast, ticket terms or headcount was located.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Preserve the 11/11 fan-reproduced schedule separately from the 11/12 single-witness attendance excerpt. Treat the venue/time as planned rather than independently official; state that the underlying attendee report is inaccessible. Do not transfer Osaka details to Nagoya or invent cast, songs, ticket rules, price, lottery odds, turnout or player access. No member candidate/person-year or implemented runtime branch is added.',
  evidence: [paths.sources + '#AKB15-S1290', paths.sources + '#' + ids.witness, paths.claims + '#' + ids.scheduleClaim, paths.claims + '#' + ids.witnessClaim, paths.events + '#' + ids.event, paths.report],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds one source, two claims and one group-only event; zero member candidates, person-years or date facts. Schedule/completion boundary remains research-only.',
});
matrix.counts.rows = matrix.rows.length;
matrix.counts.reference_study_only = matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
matrix.counts.checks = matrix.counts.rows - matrix.counts.reference_study_only;
matrix.counts.fully_verified_contracts = matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
matrix.counts.partial_mechanism = matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
matrix.counts.gap = matrix.rows.filter((row) => row.runtime_status === 'gap').length;

const report = [
  '# H267 — 2006年《会いたかった》名古屋地方活動', '',
  '## 查證結果', '',
  '一篇2006年11月11日的大阪活動日記附有翌日名古屋場的活動日程：11月12日（日）14:00、ナディアパーク2Fアトリウム。這是粉絲文章重列的預定日程，不是本輪找到的AKB48官方公告；同一作者對場地能否容納約400人表示疑問，也只作他的行前觀感。', '',
  '另一位名古屋粉絲的AKB48分類頁於2006年11月12日列出一篇「活動／報告」文章，摘錄自述參加了本地《会いたかった》發售紀念活動。分類頁可直接開啟，但原始文章直連本輪cache miss，所以只保存「一名作者說自己到場」這個有限結果。', '',
  '目前沒有找到官方完成報告、場內節目表、成員名單、實際入場條件或人數。大阪場的曲目、售票方式與觀眾描述不移植到名古屋；亦不從另一城市的場次推定成員反應。這筆只能成為地方活動的群體題材，不新增成員候選或人年。', '',
  '### 可供玩法研究的切面', '',
  '- 對愛知在地玩家，附近場次可能降低交通成本，但玩家仍須先知道活動，並配合家庭、學校、工作與活動實際規則。',
  '- 外地玩家可衡量遠征與日常安排，也可以只在活動後從粉絲報告認識這次演出，或完全錯過。',
  '- 上述是故事設計可能性；時間／場地只屬粉絲轉載預定日程，玩家資格、票價、參加券、演出內容及成員名單仍待核，尚未接入runtime。', '',
  '## 索引與驗收', '',
  '- 新增S1291／C1295–C1296／1個group-only活動；沿用S1290作為同期預定日程證據；沒有新增成員候選、人年或日期事實。',
  '- 累計1,290來源／1,296主張／1,034團體事件／3,827成員候選／977個已核人年／2,516筆日期事實；完整名冊與人年分母仍unknown。',
  '- History matrix 260列／259檢查／243 gap／16 partial／1 reference／0 full；研究validator預期269項檢查。H267為research-only；0.11、runtime、存檔及replay未改。', '',
  '## 來源', '',
  '- [akb48+1☆「大阪握手会参戦レポート」](https://blog.livedoor.jp/akb48plus1/archives/850440.html)：11月11日大阪日記轉載翌日名古屋場14:00／ナディアパーク2Fアトリウム預定日程；屬粉絲文章中的行程，非官方主辦頁。',
  '- [〜the other side of finder〜 AKB48分類頁](https://vell.hatenadiary.org/archive/category/AKB48)：直接開啟的分類頁列出2006-11-12活動報告及作者到場摘錄；原文章直連cache miss。',
].join('\n') + '\n';
writeFileSync(resolve(root, paths.report), report, 'utf8');

const replaceFirst = (path, startsWith, replacement) => {
  const file = resolve(root, path); const lines = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = lines.findIndex((line) => line.startsWith(startsWith)); if (index < 0) throw new Error('Could not locate line ' + startsWith + ' in ' + path);
  lines[index] = replacement; writeFileSync(file, lines.join('\n'), 'utf8');
};
const insertBefore = (path, startsWith, lines) => {
  const file = resolve(root, path); const arr = readFileSync(file, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const index = arr.findIndex((line) => line.startsWith(startsWith)); if (index < 0) throw new Error('Could not locate insertion point ' + startsWith + ' in ' + path);
  arr.splice(index, 0, ...lines); writeFileSync(file, arr.join('\n'), 'utf8');
};
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events); writeJson(paths.matrix, matrix);

const headline = '- [x] H267（2026-11-06）：一名粉絲於11月11日文章轉載翌日名古屋場預定日程；另一名作者的11月12日分類頁摘錄自述到場。原始報告cache miss，官方完成紀錄、場內內容、出演者與票務仍unknown。新增1來源／2主張／1群體事件／0成員候選／0人年／0日期事實；總數1,290／1,296／1,034／3,827／977／2,516，矩陣260／259／243，研究validator目標269檢查。research-only，runtime／存檔／replay／0.11未改。詳見[H267研究稿](docs/research/akb-2006-nagoya-nadia-park-event-h267.md)。';
insertBefore('PROGRESS.md', '- [x] H266（', [headline]); insertBefore('TASKS.md', '- [x] H266（', [headline]); insertBefore('DEBUG_HANDOFF.md', '- [x] H266（', [headline]);
insertBefore('SOURCE_INVENTORY.md', '### 千里セルシー', ['### 名古屋ナディアパーク《会いたかった》活動（H267；沿用S1290／新增S1291；C1295–C1296）', '', '- 同期粉絲文章轉載11月12日14:00的名古屋場預定日程；另一作者的直接可讀分類頁摘錄說自己當日參加，原文cache miss。', '- 新增1來源／2主張／1個group-only事件；0成員候選／人年／日期事實。未找到官方完成紀錄／全名單／票務；見[H267研究稿](docs/research/akb-2006-nagoya-nadia-park-event-h267.md)。', '']);
replaceFirst('SOURCE_INVENTORY.md', '最新總數：', '最新總數：1,290來源、1,296主張、1,034團體事件、3,827成員事件候選；49列cohort索引、977個已核人年、日期事實2,516，人年完整分母unknown。名冊範圍證據6筆／3個cohort標籤／4份活動限定具名名單。History matrix 260列（259檢查／16局部／243缺口／1參考／0完整）；research-only不等於遊戲可玩。');
replaceFirst('README.md', '> 研究狀態（2026-11-06）', '> 研究狀態（2026-11-06）：R15累積1,290來源、1,296主張、1,034團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度人年、2,516筆日期事實。完整名冊及人年分母仍unknown。H239–H267續查2005–2006早期活動、地域接觸、網絡、媒體與粉絲活動入口；H266／H267補入關西、名古屋地方活動與有界限的同期粉絲見證。History matrix 260列（259檢查／243缺口／16局部／1參考／0完整）；指定研究validator預期269項檢查。H244–H267均research-only，runtime／存檔／replay／0.11未改。');
replaceFirst('README.md', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。', '研究資料索引更新至2026-11-06，歷史事件資料截止2026-10-23。H239–H267續查早期活動、生活地域、媒體入口及參加成本；H266地域月檔／粉絲遠征及H267名古屋預定日程／單人到場摘錄均保留來源層級。現有1,290來源、1,296主張、1,034團體事件、3,827成員候選、977已核人年、日期事實2,516；完整分母unknown。History matrix 260列（259檢查／243缺口／16局部／1參考／0完整）；H267研究validator目標269項檢查。H233–H267仍research-only，runtime／存檔／replay／0.11未改。詳見[H267研究稿](docs/research/akb-2006-nagoya-nadia-park-event-h267.md)、[當前交接](CODEX_HANDOFF.md)。');
insertBefore('CODEX_HANDOFF.md', '- **最新批次：H266。**', ['- **最新批次：H267。**同一宣傳期的名古屋場：同期文章轉載11月12日14:00預定日程；另有直接開啟的粉絲分類頁摘錄說作者參加當日活動，原文cache miss。新增1來源／2主張／1 group-only事件，0成員候選／人年／日期事實。總數1,290／1,296／1,034／3,827／977／2,516；矩陣260／259／243；研究validator目標269檢查。research-only，runtime／存檔／replay／0.11未改。詳見docs/research/akb-2006-nagoya-nadia-park-event-h267.md.']);
replaceFirst('CODEX_HANDOFF.md', '- **目前索引總數：**', '- **目前索引總數：**1,290來源、1,296主張、1,034團體事件、3,827成員事件候選；420身份、49條路徑、977個已核日期／年度存在人年及2,516筆日期事實；完整名冊與人年分母unknown.');
replaceFirst('CODEX_HANDOFF.md', '- **下一步**：', '- **下一步**：收束2006年《会いたかった》初期地方宣傳活動的跨區比較：追查同一輪名古屋／札幌／大阪／福岡活動有否官方行後歸檔、當地廣播或報道，補足但不虛構地區資訊；標註哪些只剩粉絲行程／單人見證。');
replaceFirst('DEBUG_HANDOFF.md', '- H266目前總數', '- H267目前總數1,290／1,296／1,034／3,827／977；日期事實2,516，完整分母unknown；矩陣260列／259檢查／243缺口／16局部／1參考／0完整。H267待指定validator 269項檢查；runtime未改.');
replaceFirst('PROGRESS.md', '- 目前來源累計', '- 目前來源累計1,290、主張1,296；群體事件1,034、成員候選3,827、已核人年977；日期事實2,516。49條路徑完整名冊及人年分母unknown。H20驗收矩陣仍是research gap，runtime仍未實作；H267研究驗收待本輪執行。');
replaceFirst('PROGRESS.md', '- **史料庫**：', '- **史料庫**：1,290來源／1,296主張／1,034團體事件／3,827成員事件候選。這些是來源支持的研究記錄，不是同數量的可玩互動；全期事件母數unknown。');
replaceFirst('PROGRESS.md', '- **可玩性**：R15摘要列', '- **可玩性**：R15摘要列83個moment候選及23個早期可玩遭遇；驗收矩陣目前為0個完整、16個局部、243個缺口。H260–H267新增史料／入口研究，沒有接入runtime、觸發條件、選項、成本或存檔。');

const progressPath = resolve(root, 'PROGRESS.md'); const progress = readFileSync(progressPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
const start = progress.findIndex((line) => line === '## Latest working batch'); const end = progress.findIndex((line, index) => index > start && line === '## Session handoff template');
if (start < 0 || end < 0) throw new Error('Could not locate progress latest-batch section.');
progress.splice(start, end - start, '## Latest working batch', '',
  '- Batch: H267 — 2006年《会いたかった》名古屋地方活動：同期預定日程與一名觀眾到場自述。',
  '- 已核實：11/11粉絲文章轉載11/12、14:00、ナディアパーク2Fアトリウム預定安排；另一作者11/12分類頁摘錄自述參加本地發售活動。原始報告cache miss，官方完成記錄、節目、成員與票務unknown。',
  '- 索引：新增1來源／2主張／1 group-only事件；沿用H266來源；0成員候選／人年／日期事實。總數1,290／1,296／1,034／3,827／977／2,516，完整分母unknown。',
  '- 驗收：矩陣260列／259檢查／243缺口／16局部／1參考／0完整；本輪指定研究validator待執行。',
  '- 缺漏：官方活動公告與完成報告、完整出演者、活動內容、票券規則、實際人數及玩家可及性unknown。本批為research-only。',
  '- Runtime/save/replay/0.11：不變。', '');
writeFileSync(progressPath, progress.join('\n'), 'utf8');

summary.sources = sources.length; summary.claims = claims.length; summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length; summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null; summary.history_matrix_rows = matrix.counts.rows; summary.history_matrix_gaps = matrix.counts.gap;
summary.latest = 'H267 adds a 2006 Nagoya regional-event record: one contemporary attendee blog reproduces a planned schedule; another directly opened author archive excerpt says its writer attended on the day, but the underlying post is unavailable. Adds 1 source, 2 claims and 1 group-only event; no member candidates, person-years or date facts. Research-only; runtime/save/replay/frozen 0.11 unchanged.';
summary.latest_batch = summary.latest; summary.research_validation_passed = null; summary.research_validation_failed = null;
Object.assign(summary.implementation, { source_count: sources.length, claim_count: claims.length, early_group_event_research_rows: events.length, early_member_event_candidates: memberEvents.length, history_matrix_checks: matrix.counts.checks, history_matrix_gap: matrix.counts.gap, member_years_verified: coverage.counts.known_verified_member_year_records });
Object.assign(summary.member_year_coverage, { known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: null, latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [], latest_batch_sources_added: 1, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [], deduplicated_member_year_records_added: 0 });
summary.latest_batch_sources_added = 1; summary.latest_batch_claims_added = 2; summary.latest_batch_group_events_added = 1; summary.latest_batch_member_event_rows_added = 0; summary.latest_batch_new_member_years = 0;
writeJson(paths.summary, summary);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs'); let validator = readFileSync(validatorPath, 'utf8');
if (validator.includes("check('H267 distinguishes the planned schedule from one attendee excerpt'")) throw new Error('H267 validator check already exists.');
const marker = "check('H266 preserves the regional archive and single-witness limits', () => {"; const at = validator.indexOf(marker);
if (at < 0) throw new Error('Could not locate H266 validator insertion marker.');
const block = [
  "check('H267 distinguishes the planned schedule from one attendee excerpt', () => {",
  "  const witness = sources.find((row) => row.id === 'AKB15-S1291');",
  "  const plan = claims.find((row) => row.id === 'AKB15-C1295');",
  "  const attendee = claims.find((row) => row.id === 'AKB15-C1296');",
  "  const event = groupEvents.find((row) => row.id === 'akb-2006-aitakatta-nagoya-nadia-park-event');",
  "  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H267');",
  "  const report = readFileSync(resolve(root, 'docs/research/akb-2006-nagoya-nadia-park-event-h267.md'), 'utf8');",
  "  requireValue(plan?.source_ids.join('|') === 'AKB15-S1290' && plan?.claim.includes('粉絲文章') && plan?.claim.includes('並非本批找到的官方公告'), 'H267 must attribute schedule details to a fan-reproduced plan');",
  "  requireValue(witness?.retrieval_status.includes('cache_miss') && attendee?.source_ids.join('|') === 'AKB15-S1291' && attendee?.claim.includes('一名作者的到場自述') && attendee.claim.includes('原始單篇本輪cache miss'), 'H267 must keep attendee evidence within the accessible archive excerpt');",
  "  requireValue(event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.playability.startsWith('research_only') && !memberEvents.some((row) => row.related_event_id === event.id), 'H267 must not invent members or player access');",
  "  requireValue(matrixRow?.runtime_status === 'gap' && matrixRow.runtime_verified === false && report.includes('官方完成報告') && report.includes('尚未接入runtime'), 'H267 must remain a runtime gap with explicit missing evidence');",
  "  requireValue(sources.length === 1290 && claims.length === 1296 && groupEvents.length === 1034 && memberEvents.length === 3827 && coverage.counts.known_verified_member_year_records === 977 && coverage.counts.verified_member_year_denominator === null && memberRosterRegister.counts.member_date_evidence_facts === 2516 && historyMatrix.counts.rows === 260 && historyMatrix.counts.checks === 259 && historyMatrix.counts.gap === 243, 'H267 adds one group event without changing member-year or date denominators');",
  '});', '',
].join('\n');
validator = validator.slice(0, at) + block + validator.slice(at); writeFileSync(validatorPath, validator, 'utf8');
const sync = spawnSync(process.execPath, [resolve(root, 'scripts/sync-r15-live-validator-assertions.mjs')], { cwd: root, encoding: 'utf8', windowsHide: true });
process.stdout.write(sync.stdout || ''); process.stderr.write(sync.stderr || ''); if (sync.status !== 0) throw new Error('Validator aggregate synchronization failed.');
const validation = spawnSync(process.execPath, [validatorPath], { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 20 * 1024 * 1024 }); process.stderr.write(validation.stderr || '');
if (validation.stdout) { const result = JSON.parse(validation.stdout); summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: result.failed === 0 ? 'PASS' : 'FAIL', passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json' }; summary.research_validation_passed = result.passed; summary.research_validation_failed = result.failed; writeJson(paths.summary, summary); console.log(JSON.stringify({ batch: 'H267 finalized', sources: sources.length, claims: claims.length, group_events: events.length, member_event_candidates: memberEvents.length, member_years_added: 0, date_facts: roster.counts.member_date_evidence_facts, matrix: matrix.counts, validation: result.passed + '/' + (result.passed + result.failed), failures: result.checks.filter((row) => row.status === 'FAIL') }, null, 2)); }
if (validation.status !== 0) throw new Error('R15 research validator failed; inspect output/r15/research-validation.json.');
