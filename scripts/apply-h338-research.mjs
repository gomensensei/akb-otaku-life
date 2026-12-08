import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1414 && data.claims.length === 1422 && data.events.length === 1089, 'H338 corpus baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === 325 && data.matrix.counts.checks === 324 && data.matrix.counts.gap === 308, 'H338 matrix baseline changed.');
assert(data.summary.latest_research_batch === 'H337' && data.summary.research_validation_passed === 341 && data.summary.research_validation_failed === 0, 'H338 requires the passed H337 baseline.');

const ids = { source: 'AKB15-S1416', claim: 'AKB15-C1423', event: 'akb-2010-yoyogi-nhk-bs2-scheduled-broadcast', matrix: 'H338' };
const url = 'https://mafuyu.hatenablog.com/entry/20100819/p1';
const archiveUrl = 'https://mafuyu.hatenablog.com/archive/2010/08';
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H338 source ID or URL already exists.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H338 claim or matrix ID already exists.');
const event = data.events.find((row) => row.id === ids.event);
assert(event && event.event_date === '2010-08-18' && event.source_ids.includes('AKB15-S628'), 'H338 requires the existing NHK-BS2 scheduled event.');

const source = {
  id: ids.source,
  title: 'nineteen’s blog：2010-08-19「BS2 AKB48ライブ@YYG」個人觀後感（月誌索引摘要）',
  url,
  published_at: '2010-08-19',
  publication_date_status: 'The Hatena monthly archive lists this entry under 2010-08-19. The individual post page did not load, so the date is retained as the archive association, not as a directly inspected post timestamp.',
  retrieved_at: '2026-11-16',
  source_level: 'C_contemporaneous_individual_fan_blog_archive_excerpt',
  observed_via: `The directly opened August 2010 Hatena archive (${archiveUrl}) lists this entry on 2010-08-19 under the title 「BS2 AKB48ライブ@YYG (8/18)」. Its visible excerpt is written as an individual viewer’s reaction and describes a roughly 90-minute programme combining songs, backstage footage, a basic AKB48 introduction, individual features and reported happenings; the author evaluates the overall composition positively. The linked post itself returned a cache miss. This is one attributed fan account, not an official transmission log, a representative fan survey, or independent verification of every programme detail.`,
  content_sensitivity: 'Public individual fan review; limited paraphrase only, no personal handle or unrelated profile details copied.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: `The monthly archive page was directly opened and exposes the dated entry title and excerpt. The individual article URL returned a cache miss; preserve the archive/index limitation and attribute the viewing account to one blog author.`,
};

const claim = {
  id: ids.claim,
  claim: 'Hatena 2010年8月月誌索引把一篇「BS2 AKB48ライブ@YYG (8/18)」個人觀後感列於8月19日；可見摘要以觀後語氣描述約一個半小時節目包含歌曲、後台、AKB48入門解說、個人特寫與作者所稱的突發場面，並評價編排。這是單一作者的同期觀眾說法；文章正文直讀cache miss，不能當NHK播出日誌、完整節目內容核對、觀眾代表調查或其他人的收看證據。',
  source_ids: [ids.source],
  event_date: '2010-08-18',
  known_since: '2010-08-19',
  date_precision: 'The monthly archive associates the review with 2010-08-19; the individual post timestamp was not directly inspected. The title refers to the programme date as 2010-08-18.',
  verification_status: 'Contemporaneous personal-blog archive excerpt provides one attributed post-broadcast viewing account; the individual post body is unavailable and there is no official transmission log or population-level audience evidence.',
  valid_from: '2010-08-18',
  valid_to: null,
  content_sensitivity: 'Public fan-media reception; one personal account, not a population claim.',
  scope: 'Attribute the review to one blogger and keep the programme description at the level visible in the archive excerpt. Do not infer broadcast reach, local BS2 reception, household access, a universal fan reaction, a complete cast, exact performance order, or the truth of every reported happening. Any player viewing, identification with the review, or missed broadcast is fictional research design, not runtime behavior.',
};

const matrixRow = {
  id: ids.matrix,
  subject: '2010《AKB48ライブ＠YYG》：播出後的一名觀眾觀後感',
  year_range: '2010-08-18/2010-08-19',
  claim_ids: [ids.claim],
  claim_source: `${corpus}/claims.json`,
  research_status: 'Hatena月誌頁可直讀到2010-08-19一篇「BS2 AKB48ライブ@YYG (8/18)」觀後感標題及摘要，提供單一作者的同期收看回憶和節目編排感受。個別文章正文cache miss；這不是官方播出記錄、完整內容核對或觀眾調查。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '若未來實裝，只可將此作為一名觀眾的同期回憶線索；不得把單一blogger的收看推廣至所有地區／家庭／粉絲，不保證BS2訊號或家庭電視可用，也不可讓角色引用未核正文細節。依角色所在地、家庭電視控制權、工作／課業時段及興趣決定可選的收看、錯過、事後讀到觀後感或完全不接觸分支；所有分支可略過／延期／回流，現均research-only，未接runtime、存檔或replay。',
  evidence: [
    `${corpus}/sources.json#AKB15-S421`, `${corpus}/sources.json#AKB15-S627`, `${corpus}/sources.json#AKB15-S628`,
    `${corpus}/sources.json#${ids.source}`, `${corpus}/claims.json#AKB15-C619`, `${corpus}/claims.json#${ids.claim}`,
    `${corpus}/events.json#${ids.event}`, `${archiveUrl}`, 'docs/research/akb-2010-yoyogi-nhk-bs2-broadcast-viewer-memory-h338.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'One contemporaneous archive excerpt supports one personal viewing account. Direct post retrieval failed; do not generalize the author’s experience or use this as runtime/playthrough evidence.',
};

const reportPath = 'docs/research/akb-2010-yoyogi-nhk-bs2-broadcast-viewer-memory-h338.md';
const report = `# H338｜《AKB48ライブ＠YYG》：預告之外，一名觀眾留下的播後記憶

**研究日期：2026-11-16｜資料狀態：官方同日預告可直讀；Hatena月誌索引可直讀到2010-08-19觀後感標題與摘要；個別blog正文cache miss。只保存一名作者的收看說法與主觀評價，不推為官方播出日誌或普遍粉絲反應。**

## 從「今夜播出」到「有人留下觀後感」

AKB48官方2010-08-18公告把「AKB48ライブ＠YYG」排為當晚NHK-BS2 20:00–21:29，並介紹演出選段、後台及面向新觀眾的團體入門解說；ORICON前日也報道預定播出。這兩份資料證明節目被公告及報道為當晚播映，仍不是播出紀錄，也不代表所有日本家庭或海外觀眾能收看。[AKB48官方同日公告](https://www.akb48.co.jp/news/detailpage/5429)、[ORICON前日報道](https://www.oricon.co.jp/news/79141/full/)

另一條證據來自個人觀眾。Hatena 2010年8月月誌在8月19日列出「BS2 AKB48ライブ@YYG (8/18)」文章；可見摘要以觀後感語氣，提到歌曲、後台、AKB48基本介紹、個人特寫及作者所稱的突發場面，並稱節目編排不錯。個別文章連結本輪cache miss，所以只保留月誌頁直接顯示的日期／標題／摘要，不補寫摘要沒有顯示的具體情節。[Hatena 2010年8月月誌與索引摘要](https://mafuyu.hatenablog.com/archive/2010/08)

這讓資料從「有人預告今晚播」多了一個更貼近粉絲生活的層次：「至少一位寫作者留下了自稱看過節目的個人評價」。但單一網誌不能代表收視率、觀眾共識、每個地方的BS2接收狀況或家庭電視使用權；也不能由文章的好評推論所有新飯都覺得入門解說有用。

## 可供玩法創作的交叉點（未實裝）

- 對一位當時已留意AKB的人，節目可能是把舞台表演與幕後剪在一起的一晚；玩家可以同意這位作者，也可以覺得剪輯不合口味。
- 對剛聽過《ヘビーローテーション》、但不熟團體的新接觸者，簡短的歷史／Team／總選解說可能成為入口；是否真的因此入坑仍由後續生活與個人興趣決定。
- 學生可能受家庭決定電視節目；夜班工作者可能錯過時段；海外角色可能根本收不到當地衛星訊號。若其後只讀到網誌摘要，也只接觸作者留下的片段觀感。
- 玩家可選收看、錯過、事後遇見討論、不同意評論、略過或多年後才補看；這些均是供未來系統設計的虛構分支，不是目前可玩的事件。

## 入庫界線

- 新增1份同期個人blog月誌索引來源與1項主張；更新既有NHK-BS2預定節目事件，不重複建同一節目事件。
- 來源提供一名作者的個人觀後感線索；原文正文不可直讀，沒有獨立播出紀錄、完整節目內容、正式觀眾數或人口代表性。
- 不新增成員個人topic、identity、人年、date-presence或成員名單；沒有引用真實成員對玩家的虛構回應。
- H338仍research-only，runtime／存檔／replay／凍結0.11未改。唯一執行的驗證器為專案指定R15 research validator。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h338-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), 'scripts/validate-r15-research.mjs']) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
data.sources.push(source);
data.claims.push(claim);
event.source_ids = [...new Set([...event.source_ids, ids.source])];
event.claim_ids = [...new Set([...event.claim_ids, ids.claim])];
event.verification_status = 'Official same-day schedule and contemporaneous preview are supplemented by one 2010-08-19 personal-blog archive excerpt reporting the author’s post-broadcast viewing experience; the linked post body returned cache miss. This is one attributed account, not an official transmission log or population-level evidence.';
event.actual_attendance = 'For this broadcast event, a contemporaneous blog archive contains one author’s post-broadcast viewing account. It does not establish reception in any other home or region, audience size, or universal access.';
event.playability = 'research_only; one contemporaneous personal review can inspire optional viewing, disagreement, missed-time-slot, later-discussion or no-contact outcomes, but BS2 reception, household access and individual player viewing are not verified runtime mechanics.';
event.scope_note = 'The 2010-08-18 programme remains the same scheduled NHK-BS2 event. The 2010-08-19 Hatena monthly archive exposes one post-broadcast review title and excerpt; the linked article body returned cache miss. Attribute all reception and evaluation to one blogger; do not infer a transmission log, complete content, representative fan sentiment, universal regional access or a named viewer cast.';
data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
for (const key of ['sources', 'claims', 'events', 'matrix']) write(files[key], data[key]);

const latest = 'H338: A contemporaneous Hatena archive lists one 2010-08-19 viewer review of the NHK-BS2 AKB48ライブ＠YYG special. The individual article body returned cache miss; the review is attributed to one author, not an official transmission log or audience survey. It enriches the existing scheduled broadcast event without adding a duplicate group event or member topic.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks,
  history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H338', latest_batch: 'H338', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_topic_counts: {},
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H338 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H338', additions: { sources: 1, claims: 1, groupEvents: 0, groupEventsUpdated: 1, memberRows: 0, memberYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, events: data.events.length, memberEvents: data.summary.member_event_candidates, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
