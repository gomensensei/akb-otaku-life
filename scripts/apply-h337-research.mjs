import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'validator').map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1412 && data.claims.length === 1420 && data.events.length === 1089, 'H337 research corpus baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === 324 && data.matrix.counts.checks === 323 && data.matrix.counts.gap === 307 && data.summary.latest_research_batch === 'H336', 'H337 matrix/latest batch baseline changed.');
assert(data.summary.research_validation_passed === 340 && data.summary.research_validation_failed === 0, 'H337 requires the passed H336 validation baseline.');

const ids = { sources: ['AKB15-S1414', 'AKB15-S1415'], claims: ['AKB15-C1421', 'AKB15-C1422'], event: 'akb-2010-akb48-plus10-retrospective-special-scheduled', matrix: 'H337' };
const urls = [
  'https://pigoo.jp/pigoohd/akb48plus10/10000817_0.html',
  'https://pigoo.jp/pigoohd/663ch/program/?d=23&m=09&y=2010',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H337 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H337 claim or matrix ID already exists.');
const event = data.events.find((row) => row.id === ids.event);
assert(event && event.event_date === '2010-08-01' && event.known_since === null, 'H337 requires the existing scheduled-only August 2010 recap event.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'Pigoo官方商品資料：神出し「AKB48＋10!」ふりかえりスペシャル多時段節目表', url: urls[0], published_at: null,
    publication_date_status: 'The currently indexed official programme catalogue does not display a publication date for this page.', retrieved_at: '2026-11-16',
    source_level: 'A_official_broadcaster_catalog_search_index_excerpt_direct_page_unavailable',
    observed_via: 'The search index exposes the official Pigoo programme product page. It names the 120-minute 「神出し AKB48＋10! ふりかえりスペシャル」 and lists programme slots on 2010-08-01 13:00-15:00; 08-03 21:00-23:00; 08-05 06:00-08:00; 08-07 13:00-15:00; 08-10 21:00-23:00; 08-12 06:00-08:00; 08-15 13:00-15:00; 08-20 14:00-16:00; 08-22 00:00-02:00; 08-27 14:00-16:00; and 09-23 23:00-01:00. It describes the retrospective as a digest of the AKB48 Team B programme originally aired from Oct 2007 to Sep 2009. Direct page retrieval returned a cache miss; these are indexed planned slots, not proof each transmission completed or any player could watch.',
    content_sensitivity: 'Public broadcaster programme catalogue metadata; no private information.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official Pigoo product page is visible in the search index with title, duration and scheduled slots; direct page open failed with cache miss. Treat all dates as schedule evidence only.',
  },
  {
    id: ids.sources[1], title: 'Pigoo官方663ch節目表：2010年9月23日「AKB48＋10!」回顧特番排程', url: urls[1], published_at: null,
    publication_date_status: 'The programme table identifies its schedule date as 2010-09-23 but does not show when the page itself was published.', retrieved_at: '2026-11-16',
    source_level: 'A_official_broadcaster_day_schedule_search_index_excerpt_direct_page_unavailable',
    observed_via: 'The indexed official PigooHD 663ch programme table is labelled 2010-09-23 and lists 「神出し『AKB48＋10!』ふりかえりスペシャル」 from 23:00 to 01:00, describing an AKB48 early-footage digest. The direct timetable page returned a cache miss. This corroborates a listed late-night repeat slot, not completed transmission, household access or individual viewing.',
    content_sensitivity: 'Public broadcaster daily programme schedule.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official broadcaster timetable is represented by the search index; direct page open failed with cache miss. Preserve schedule-only status.',
  },
];

const claimRows = [
  {
    id: ids.claims[0],
    claim: 'Pigoo官方節目商品資料的搜尋索引列出120分鐘「神出し『AKB48＋10!』ふりかえりスペシャル」多個預定播出時段：2010-08-01、03、05、07、10、12、15、20、22、27及09-23，時段由清晨、日間至深夜不等。頁面介紹節目為2007年10月至2009年9月Team B節目的精華回顧。原頁直讀回傳cache miss；這些只是官方節目表索引中的預排時段，不證明實際播畢、地域可收看或玩家收看。',
    source_ids: [ids.sources[0]], event_date: '2010-08-01', known_since: null,
    date_precision: 'The official catalogue index lists an initial Aug 1, 2010 13:00-15:00 slot and multiple further slots through Sep 23; exact page publication date and completed transmissions are unverified.',
    verification_status: 'Official broadcaster catalogue search-index excerpt supports title, duration, repeated scheduled times and retrospective scope; direct page retrieval failed, so no broadcast outcome is asserted.',
    scope: 'Keep the page-level publication date, local channel reception, subscription, on-demand availability by date and each slot’s completion unknown. The schedule may inform optional work/school/household time choices but is not proof of a fan access path.',
  },
  {
    id: ids.claims[1],
    claim: 'Pigoo官方663ch搜尋索引的2010-09-23當日節目表，列「神出し『AKB48＋10!』ふりかえりスペシャル」於23:00至翌日01:00播放。節目表頁面直讀回傳cache miss；它只證明官方索引所列的預定深夜重播時段，不證明最終播映、家庭設備／訂閱可及或個人收看。',
    source_ids: [ids.sources[1]], event_date: '2010-09-23', known_since: null,
    date_precision: 'The timetable heading names Sep 23, 2010 and the indexed programme slot crosses midnight 23:00-01:00; its own publication date and final transmission are unknown.',
    verification_status: 'Official daily timetable search-index excerpt independently lists a Sep 23 late-night slot; direct page access and broadcast completion remain unavailable.',
    scope: 'The overnight time is useful only as a planned scheduling window. Do not infer the audience, household viewing, repeat completion, subscription terms or later on-demand window from this listing.',
  },
];

const matrixRow = {
  id: ids.matrix, subject: '2010《AKB48＋10!》兩小時回顧特番：清晨、日間與深夜重播窗口', year_range: '2010-08-01/2010-09-23',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'Pigoo官方節目目錄搜尋索引列120分鐘回顧特番多個8月至9月預定播出時段，從清晨、日間到深夜；9月23日官方當日節目表索引另列23:00–翌日01:00。兩個頁面直讀均cache miss，資料仍是scheduled-only，不能證明實際播完、地方收訊或玩家觀看。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '如未來實裝，最多把官方多時段表當作可選時間窗口，讓輪班、上課、照護、共用電視、夜間作息及所在地服務可及性改變玩家是否嘗試收看、錯過、延後或完全不接觸。8/1原始slot、後續重播、同日on-demand消息分來源分層；沒有地方轉播／訂閱證據時不得保證可看。頁面直讀cache miss，所有slot仍只作預告，不當播映完成或收看證據；沒有成員個人topic或date presence。全部research-only，未接runtime／存檔／replay。',
  evidence: [`${corpus}/sources.json#AKB15-S1338`, ...ids.sources.map((id) => `${corpus}/sources.json#${id}`), `${corpus}/claims.json#AKB15-C1352`, ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), `${corpus}/events.json#${ids.event}`, 'docs/research/akb-2010-akb48-plus10-retrospective-special-rebroadcast-windows-h337.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The time-window variation improves the archival schedule model only. Search-index excerpts and a failed direct open do not prove reception or completed broadcast.',
};

const reportPath = 'docs/research/akb-2010-akb48-plus10-retrospective-special-rebroadcast-windows-h337.md';
const report = `# H337｜《AKB48＋10!》回顧特番：錯過直播之外，仍有多個預定時段

**研究日期：2026-11-16｜資料狀態：現行GirlsNews索引及Pigoo官方節目資料搜尋索引可見；Pigoo原頁直讀均cache miss。只確認節目預告／表列時段，不確認播映完成、地方接收或玩家觀看。**

## 不同時間表，代表不同生活限制

既有GirlsNews索引報道預告一個兩小時「AKB48＋10!」回顧特番，最初列8月1日13時以及同日オンデマンド開始；文章同時回顧了原節目部分內容。原頁請求在本輪仍timeout，所以只保留搜尋索引摘錄，文章刊登的年份與確切當時可知日仍未知。[GirlsNews索引報道](https://girlsnews.tv/akb/3776)

新增的Pigoo官方商品資料索引另列11個節目表時段，從8月1日13:00–15:00、8月3日21:00–23:00、8月5日06:00–08:00，延伸到8月下旬及9月23日深夜；它把兩小時特番描述為2007年10月至2009年9月Team B節目的精華回顧。由於官方商品頁目前直讀cache miss，這些時段以「索引所列預排」保存，不上升為實際播完。[Pigoo官方節目資料索引](https://pigoo.jp/pigoohd/akb48plus10/10000817_0.html)

Pigoo官方663ch的2010年9月23日當日節目表索引，另列23:00至翌日01:00重播同一特番；頁面同樣無法直讀。[Pigoo官方當日節目表索引](https://pigoo.jp/pigoohd/663ch/program/?d=23&m=09&y=2010)

## 可供遊戲創作的生活交叉點（未實裝）

一位晚班工作者可能錯過白天首播，但即使有深夜重播，也要面對隔天上班與睡眠；學生可能剛好只在週末能用家庭共用電視；照顧家人的人也許每個播出窗口都不穩定。2010年當時的玩家未必能使用オンデマンド：原消息只列「同日開始」，沒有在本輪證實地區、裝置、收費或可回看期限。較多年後才入坑的人，則可以在角色已符合年代與媒體可及性時，透過回顧內容認識Team B早期的節目片段。

這些是可選的創作方向，不能把「有多個時段」變成每個玩家必有機會觀看。所在地頻道收訊、服務資格、家中設備與可支配時間都仍是未知條件；錯過或無法接觸不構成粉絲人生失敗。

## 入庫界線

- 新增2份Pigoo官方索引來源、2項主張；更新既有「AKB48＋10!」回顧特番群體事件，不另造同一場特番的重複事件。
- 官方節目資料只作預排窗口；原頁直讀cache miss，沒有播畢日誌或觀眾資料。GirlsNews的on-demand預告維持既有來源層級，不擴張成可靠全球串流服務。
- 無成員候選、個人題材、人年或date presence。玩家觀看與錯過路線仍research-only；未接入runtime、存檔或replay，凍結0.11未改。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h337-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
event.source_ids = [...new Set([...event.source_ids, ...ids.sources])];
event.claim_ids = [...new Set([...event.claim_ids, ...ids.claims])];
event.verification_status = 'schedule_only; the initial Aug 1 two-hour retrospective was advertised in a contemporaneous GirlsNews index excerpt; current official Pigoo catalogue and Sep 23 daily-table search excerpts list repeated scheduled slots. Both official Pigoo pages failed direct retrieval and no after-air completion confirmation was found, so no individual transmission is claimed as completed.';
event.actual_attendance = 'Not applicable to a television programme. Multiple scheduled slots are indexed; actual transmission, regional reception, on-demand access and player viewing remain unknown.';
event.playability = 'research_only; multiple planned daytime, evening and overnight slots can inspire optional schedule choices for work, school, care or household viewing, but channel/service access and completed transmissions are not verified. Missing every slot or discovering the retrospective later are valid outcomes.';
event.scope_note = 'The existing event remains a planned Aug 1 two-hour retrospective, now enriched with indexed repeat windows through Sep 23. The 2010 GirlsNews report date has no displayed year and exact knowledge date is unknown. Official Pigoo pages were surfaced by search snippets but direct retrieval returned cache miss. Do not claim completed airings, universal access, individual viewing or a full cast.';
data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'matrix']) write(files[key], data[key]);

const latest = 'H337: Search-indexed official Pigoo catalogue and daily schedule entries add multiple 2010 planned windows for the existing AKB48＋10! recap special, including daytime, evening and overnight slots. Direct pages returned cache miss; no completed broadcast, regional access or individual viewing is claimed. This enriches, rather than duplicates, the prior scheduled-only event.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks,
  history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H337', latest_batch: 'H337', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length,
  latest_batch_group_events_added: 0, latest_batch_group_events_updated: 1, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_topic_counts: {},
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H337 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H337', additions: { sources: sourceRows.length, claims: claimRows.length, groupEvents: 0, groupEventsUpdated: 1, memberRows: 0, memberYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, events: data.events.length, memberEvents: data.summary.member_event_candidates, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
