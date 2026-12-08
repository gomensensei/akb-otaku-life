import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const files = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const before = { sources: 1393, claims: 1401, events: 1079, candidates: 4015, identities: 421, discoveries: 17, years: 991, dateFacts: 2592, rows: 315, checks: 314, gaps: 298, latest: 'H327' };
assert(data.sources.length === before.sources && data.claims.length === before.claims && data.events.length === before.events, 'H328 baseline source corpus changed; reconcile before applying.');
assert(data.summary.member_event_candidates === before.candidates && data.summary.source_discovered_member_candidates === before.discoveries, 'H328 baseline candidate/discovery counters changed; reconcile before applying.');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
assert(coverage.counts.unique_member_identity_records === before.identities && coverage.counts.known_verified_member_year_records === before.years && roster.counts.member_date_evidence_facts === before.dateFacts, 'H328 member/year/date baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === before.rows && data.matrix.counts.checks === before.checks && data.matrix.counts.gap === before.gaps && data.summary.latest_research_batch === before.latest, 'H328 matrix/latest batch baseline changed; reconcile before applying.');

const ids = {
  source: 'AKB15-S1395', claim: 'AKB15-C1402', event: 'akb-2010-world-cup-support-book-random-photo-and-member-made-shirts', matrix: 'H328',
};
const url = 'https://www.akb48.co.jp/news/detailpage/5673';
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H328 official campaign page already exists; inspect before continuing.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H328 identifiers already exist; inspect before continuing.');
assert(!read('data/research/2026-10-25-member-chronology/member-year-coverage.json').member_years.some((row) => row.id === 'H328'), 'H328 accidentally conflicts with a member-year record.');
assert(!(()=>{try{return readFileSync(path.resolve(root,'docs/research/akb-2010-wc-support-merch-random-photo-h328.md'),'utf8')}catch{return null}})(), 'H328 report already exists; inspect instead of overwriting.');

const source = {
  id: ids.source,
  title: 'AKB48官方：2010 FIFA世界盃応援BOOK與成員自製応援Tシャツ公告',
  url,
  published_at: '2010-04-20',
  publication_date_status: 'Official news page directly displays 2010-04-20; no publication time or timezone is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_contemporaneous_world_cup_merchandise_announcement_directly_opened',
  observed_via: 'Directly opened AKB48 official news. It announces a B.L.T. 20-page W杯応援BOOK with Cameroon, Netherlands and Denmark versions; each is described with one random photo insert selected from 144 patterns featuring 48 Team A/K/B members, and three autographed photos per version among 432-pattern groups. It says B.L.T.net sales start April 26 at 10:00. The same notice announces time-limited, fully made-to-order custom support T-shirts made by 48 AKB48 members in Teams A/K/B, also starting April 26 at 10:00. The announcement does not state prices, overseas order access, completed individual purchases, who receives autographs, or a named 48-member roster.',
  content_sensitivity: 'Public merchandise announcement metadata; no photos, designs, full roster, or copyrighted book contents copied.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Directly opened AKB48 official announcement; publication date, campaign versions, random-photo language, member-made T-shirt notice, and announced start time visible.',
};

const claim = {
  id: ids.claim,
  claim: 'AKB48官方2010-04-20公告預告B.L.T.製作20頁W杯應援BOOK，設喀麥隆、荷蘭、丹麥三版本；頁面稱48名Team A、Team K、Team B成員相關生寫真以每版本144種中隨機附1張，且每版本432種中有3張親筆簽名照。公告另稱48名Team A、Team K、Team B成員自製的W杯應援custom T-shirt以期間限定完全受注方式販售，兩項商品均預定2010-04-26 10:00在B.L.T.net開始銷售。此頁未列價格、海外訂購資格、實際成交、簽名照得主或48人具名名單。',
  source_ids: [ids.source],
  event_date: '2010-04-20',
  known_since: '2010-04-20',
  valid_from: null,
  valid_to: null,
  date_precision: 'Official announcement date is 2010-04-20; B.L.T.net availability is stated as scheduled from 2010-04-26 10:00. The notice gives no timezone for the hour.',
  verification_status: 'Directly opened AKB48 announcement confirms the three named national-team book versions, random photo-insert scheme, member-made custom T-shirts and scheduled B.L.T.net opening; price, overseas access, buyer outcome and complete named roster remain unknown.',
  claim_type: '2010_WORLD_CUP_SUPPORT_BOOK_AND_MEMBER_MADE_CUSTOM_TSHIRT_ANNOUNCEMENT',
  module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public merchandise terms and schedule, limited to factual metadata.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'One official announcement, not evidence the sales opened as scheduled, that any player could reach B.L.T.net, that a specific country version was available to a particular region, or that a person bought the items. The page says one random photo from 144 patterns is included per version and that three signed photos exist among 432 patterns per version; it gives no winner odds or buyer entitlement to a signature. No price or named 48-member roster is provided. Do not infer stock counts, resale value, purchase caps, overseas shipping, or an individual team affiliation from the three product versions.',
  content_review_status: 'A fictional player may notice the campaign through an official news page or another fictional contact, compare the three national-team versions, choose to check the scheduled online store when it opens, postpone, skip or enjoy the football event without buying. Price and region eligibility are not sourced, so a game implementation must not charge an invented amount or presume successful ordering. A randomized insert is not a guaranteed favorite member, signed item, or investment.',
};

const event = {
  generation: null,
  member_ids: [],
  member_names_ja: [],
  id: ids.event,
  event_date: '2010-04-20',
  known_since: '2010-04-20',
  kind: 'official_world_cup_merchandise_announcement_random_insert_and_member_made_shirt',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'Official 2010-04-20 announcement describes the three W杯応援BOOK versions, random photo inserts, 48-member custom T-shirts, and B.L.T.net start scheduled for April 26 at 10:00.',
  actual_attendance: 'not_applicable; online merchandise announcement, not an in-person event',
  scope_note: 'Shared group-level event only. The notice names no individual 48-member roster and proves neither player awareness nor a completed order. It gives no price or overseas eligibility. Random photo and signed-photo statements are limited to the notice’s terms and are not buyer guarantees.',
  playability: 'research_only; a fictional football fan might compare one of three country-themed book versions, decide whether to check B.L.T.net at a convenient time, ask family before ordering, postpone until budget or access is clearer, or skip all merchandise. No cost, purchase, random outcome, autograph, or fan-interest increase is currently implemented or guaranteed.',
};

const matrixRow = {
  id: ids.matrix,
  subject: '2010 W杯応援BOOK三國版本、隨機生寫真與成員自製應援T恤',
  year_range: '2010-04-20/2010-04-26',
  claim_ids: [ids.claim],
  claim_source: files.claims,
  research_status: 'AKB48官方直讀公告列三個國家隊版本、48名Team A/K/B相關的隨機照片附封規則、簽名照數量及成員自製應援T恤的受注販售預告；名單、價格、地域可買性及實際開賣結果未知。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '只記錄官方公告明示的三個國家隊版本、20頁BOOK、每版本144種中隨機一張生寫真、每版本432種中的三張簽名照，以及48名Team A/K/B成員自製T恤的期間限定完全受注預告和B.L.T.net開售時間。不得推48人完整姓名、單一成員版本、價錢、海外訂購、銷售結果、購買數量、抽中率、補貨或簽名保證。玩家路徑要允許只看足球／不買商品、預算未知時先查價、延後、略過與無法訂購；不可把隨機封入寫成保證推し或升值投資。研究提案尚未接runtime，存檔與replay未驗。',
  evidence: [
    `${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`,
    'docs/research/akb-2010-wc-support-merch-random-photo-h328.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Official merchandise announcement is research-only; prices, regional order access and actual sales/player outcome are not verified. No individual member candidate is created because the page does not name the 48 members.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h328-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
data.sources.push(source); data.claims.push(claim); data.events.push(event); data.matrix.rows.push(matrixRow);
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

const reportPath = 'docs/research/akb-2010-wc-support-merch-random-photo-h328.md';
const report = `# H328｜2010 W杯應援企劃：三國版本、隨機生寫真與成員自製T恤

**研究日期：2026-11-16｜狀態：research-only；沒有接入runtime、存檔或replay。**

## 官方公告可核對內容

AKB48官方2010年4月20日公告預告B.L.T.製作20頁《W杯応援BOOK～AKB48がんばれニッポン応援団》，有喀麥隆、荷蘭、丹麥三個版本。公告稱每版本附入一張、由48名Team A、Team K、Team B成員相關照片構成的144種隨機生写真；另稱每版本432種之中有3張親筆簽名照。頁面未提供簽名照抽取機制、得主或機率。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5673)

同頁預告48名Team A、Team K、Team B成員各自製作的W杯応援custom T-shirt，採期間限定完全受注；BOOK與T-shirt都預定4月26日10:00在B.L.T.net開始販售。公告沒有價格、海外配送／資格、開賣是否如期、各版本實際庫存或任何單一成員的具名名單。這一批不把三個國家版本展成成員各自的48種，也不把隨機照片寫成可指定購入推し。

## 群體事件範圍

這是AKB48群體層的足球跨界商品公告，頁面沒有具名48人，因此不為任何成員新增個人topic或人年，也不猜完整Team A／K／B名單。三個版本是喀麥隆、荷蘭、丹麥；不是三個AKB team版本。每版本隨機照片的描述與簽名照數量照官方頁面口徑記錄，但不推購買可抽簽機率或商品總量。

## 原創玩家遭遇（未實作）

本來先跟家人看足球的人，在看到三個國家版本後，可能先認識這是AKB48的應援企劃；本來是AKB粉絲的人也可以只談球賽，不買商品。中學生可能要先問家人，輪班者可以等休假再查販售頁，海外玩家可能發現本公告沒有交代能否寄送而先不下單。價格和地域條件在來源中未知，所以現階段只能設計成「查看／稍後／跳過」的劇情草稿，不能扣除虛構金額或保證下單。

隨機照片可以在日後若有完整商品規則時支援「抽到誰都收下／跟朋友交換／不追收集」的不同人生記憶；目前公告不足以定義買幾本、重複率、交換網絡或抽中簽名概率。沒有把購買當成粉絲資格、關係值或升值投資。

## 尚未核實

- B.L.T.net當年的商品頁、實際價格、訂購開始／結束時間及實際開賣結果。
- 海外IP、地址、付款、配送或裝置／帳戶限制。
- 48名Team A／K／B參與成員的具名完整名單，以及各人照片／T-shirt設計的對應。
- 144種照片的抽選規則、每份商品數量、重複率、交換或補買規則；簽名照的機率與實際得主。
- 個別玩家是否看到公告、參加購買、收到商品或因此更喜歡AKB48。

以上為來源研究與原創遭遇提案，**未實作，也沒有遊戲、存檔、replay或瀏覽器實玩驗收。**
`;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');

write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.matrix, data.matrix);
const summary = data.summary;
const latest = 'H328: official 2010-04-20 notice announces three W杯応援BOOK versions, random photo inserts, member-made custom T-shirts and B.L.T.net sales scheduled from April 26. Adds one source, claim and group event; no member identities or person-years because the notice names no participants. Price, regional ordering, actual sales and random outcomes remain unknown.';
Object.assign(summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 1, latest_batch_claims_added: 1, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0, latest_batch_member_event_candidates_added: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [],
  latest_batch_identity_records_added: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: [], latest_batch_member_year_pairs: [], latest_batch_topic_counts: {},
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'H328 records are ingested; run scripts/validate-r15-research.mjs before reporting the final research validation count.', research_validation_run_at: null,
});
write(files.summary, summary);
console.log(JSON.stringify({ batch: 'H328', added: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberCandidates: summary.member_event_candidates, identities: coverage.counts.unique_member_identity_records, personYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir }, null, 2));
