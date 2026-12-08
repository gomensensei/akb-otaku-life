import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const files = { sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`, matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json' };
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
const before = { sources: 1394, claims: 1402, events: 1080, candidates: 4015, identities: 421, discoveries: 17, years: 991, dateFacts: 2592, rows: 316, checks: 315, gaps: 299, latest: 'H328' };
assert(data.sources.length === before.sources && data.claims.length === before.claims && data.events.length === before.events, 'H329 baseline corpus changed; reconcile before applying.');
assert(data.summary.member_event_candidates === before.candidates && data.summary.source_discovered_member_candidates === before.discoveries, 'H329 baseline candidate/discovery counters changed; reconcile before applying.');
assert(coverage.counts.unique_member_identity_records === before.identities && coverage.counts.known_verified_member_year_records === before.years && roster.counts.member_date_evidence_facts === before.dateFacts, 'H329 member/year/date baseline changed; reconcile before applying.');
assert(data.matrix.counts.rows === before.rows && data.matrix.counts.checks === before.checks && data.matrix.counts.gap === before.gaps && data.summary.latest_research_batch === before.latest, 'H329 matrix/latest batch baseline changed; reconcile before applying.');

const ids = { source: 'AKB15-S1396', claim: 'AKB15-C1403', event: 'akb-2010-adidas-akb-national-team-jersey-second-wave-additional-sale', matrix: 'H329' };
const url = 'https://www.akb48.co.jp/news/detailpage/5556';
assert(!data.sources.some((row) => row.id === ids.source || row.url === url), 'H329 official page already exists; inspect before continuing.');
assert(!data.claims.some((row) => row.id === ids.claim) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H329 identifiers already exist; inspect before continuing.');
assert(!(()=>{try{return readFileSync(path.resolve(root,'docs/research/akb-2010-adidas-national-team-jersey-second-wave-h329.md'),'utf8')}catch{return null}})(), 'H329 report already exists; inspect instead of overwriting.');

const source = {
  id: ids.source,
  title: 'AKB48官方：adidas日本代表home replica jersey第二波追加販售',
  url,
  published_at: '2010-06-04',
  publication_date_status: 'Official news page directly displays 2010-06-04; no publication time or timezone is shown.',
  retrieved_at: '2026-11-16',
  source_level: 'A_official_contemporaneous_limited_merchandise_additional_sale_notice_directly_opened',
  observed_via: 'Directly opened AKB48 official notice. It announces an additional sales window for a second campaign of an adidas-supported Japan national-team home replica jersey with AKB48 logo and member name, shirt number 48, 48 member-name versions, M/L/O sizes, and a 15,000-yen tax-included price. The announced additional-order window is 2010-06-04 17:00 to 2010-06-18 18:00 and applications are via web/mobile. It offers a lottery for a jersey with a member autograph, with winners announced by shipment. The linked campaign checkout page returned a web-cache miss; the notice does not show full member-name mapping, stock, odds, overseas access or actual sales.',
  content_sensitivity: 'Public merchandise terms and announced sale window; no jersey image, member name mapping or buyer data copied.',
  rights_status: 'metadata_and_limited_factual_paraphrase_only',
  claims: [ids.claim],
  retrieval_status: 'Directly opened AKB48 official notice; the linked PC campaign endpoint returned a cache miss. No checkout page, roster mapping or completed order was reviewed.',
};

const claim = {
  id: ids.claim,
  claim: 'AKB48官方2010-06-04追加販售公告稱，因應「大好評」而再開「第2弾キャンペーン」販售；內容為adidas支持的日本代表home replica jersey，附AKB48 logo、背號48及可選成員名字，共48種。追加訂購期列2010-06-04 17:00至2010-06-18 18:00，價格15,000円含稅、尺碼M/L/O，WEB／MOBILE受理；另以抽選方式提供成員親筆簽名jersey，得獎以寄送通知。公告未提供各成員姓名對應、庫存、抽中率、海外資格、付款／寄送條件或實際成交。',
  source_ids: [ids.source],
  event_date: '2010-06-04',
  known_since: '2010-06-04',
  valid_from: null,
  valid_to: null,
  date_precision: 'Official announcement is dated 2010-06-04. It gives the additional-order window as 2010-06-04 17:00–2010-06-18 18:00 without a timezone.',
  verification_status: 'Directly opened official notice gives a scheduled additional order window, 15,000-yen tax-included price, M/L/O sizes, 48 member-name variants and autograph lottery; no outcome or buyer access inferred.',
  claim_type: '2010_AKB_ADIDAS_NATIONAL_TEAM_JERSEY_SECOND_CAMPAIGN_ADDITIONAL_SALE',
  module: 'GROUP_PUBLIC_WORK_AND_FAN_ACCESS',
  sensitivity: 'normal',
  content_sensitivity: 'Public sales announcement metadata only.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The source calls this an additional sale for a second campaign and uses promotional wording “大好評”; that wording is not an independently measured sales result. The source gives a sale window and price but does not prove the order site opened as scheduled, that any item sold, the stock, buyer limits, shipping/region/age/payment eligibility, overseas access, exact 48-name roster, lottery odds or autograph winner. The linked web campaign page could not be fetched from cache. Do not infer a specific member’s participation from the 48 types.',
  content_review_status: 'A fictional Japan-based player with the required web/mobile access may compare the 15,000-yen shirt with tickets, travel, savings or household needs; a player can wait, decline, or remain unable to use the page. A signature remains a lottery possibility, not a purchase guarantee. Do not assume that a high-cost item increases the member’s private affection or automatically deepens fandom. All branches are research-only.',
};

const event = {
  generation: null,
  member_ids: [],
  member_names_ja: [],
  id: ids.event,
  event_date: '2010-06-04',
  known_since: '2010-06-04',
  kind: 'official_world_cup_jersey_second_campaign_additional_order_announcement',
  source_ids: [ids.source],
  claim_ids: [ids.claim],
  verification_status: 'AKB48 official notice directly describes an additional sales window, member-name customization and autograph lottery for the second adidas-supported campaign.',
  actual_attendance: 'not_applicable; online/mobile merchandise order announcement, not an in-person event',
  scope_note: 'Keep the 2010-06-04 additional order window and 15,000-yen tax-included price distinct from the earlier H328 World Cup book/custom-T-shirt announcement. “大好評” is promotional copy, not measured sales. The linked checkout page was not read; no named 48-member mapping, stock, eligibility, order result, overseas access or autograph odds are known.',
  playability: 'research_only; a fictional player may decide whether to spend 15,000 yen during the stated web/mobile window, compare that cost with transport, event tickets and ordinary living needs, postpone, skip, or find ordering inaccessible. Do not charge the player unless a future implemented transaction model records an actual purchase choice. A signed jersey is not guaranteed.',
};

const matrixRow = {
  id: ids.matrix,
  subject: '2010 adidas日本代表AKB48名入りjersey第二波追加販售與15,000円預算抉擇',
  year_range: '2010-06-04/2010-06-18',
  claim_ids: [ids.claim],
  claim_source: files.claims,
  research_status: '官方直讀公告給出額外受注期間、15,000円含稅、M/L/O、48種成員姓名可選及簽名抽選；官方「大好評」仍是宣傳字樣，不當成交證據。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '與H328 4月世界盃BOOK／T-shirt公告分開記錄。保留官方「追加販售」「第2弾キャンペーン」名稱和已知6月4日17時至6月18日18時期間、15,000円含稅、M/L/O、48個成員姓名版本、web/mobile受理與簽名抽選。時區未知；不推購買者、成交、名單、庫存、付款／年齡／海外配送、名額或抽中機率。玩家必須能因收入、生活開支、工作日程或地域裝置而選擇購買、延期、拒絕或無法訂購；抽中簽名不能保證。全部research-only，runtime、存檔、replay未接入。',
  evidence: [`${files.sources}#${ids.source}`, `${files.claims}#${ids.claim}`, `${files.events}#${ids.event}`, 'docs/research/akb-2010-adidas-national-team-jersey-second-wave-h329.md'],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Announcement establishes a dated advertised price/window, not completed sales, order eligibility or autograph odds; the external checkout page returned cache miss.',
};

const backupDir = path.resolve(root, 'output/r15/backups/h329-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
data.sources.push(source); data.claims.push(claim); data.events.push(event); data.matrix.rows.push(matrixRow);
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;

const reportPath = 'docs/research/akb-2010-adidas-national-team-jersey-second-wave-h329.md';
const report = `# H329｜2010 adidas日本代表AKB48名入りjersey追加販售

**研究日期：2026-11-16｜狀態：research-only；沒有接入runtime、存檔或replay。**

## 官方追加販售公告

AKB48官方2010年6月4日公告以「大好評につき！追加販売決定!!」為標題，稱再開第二波campaign追加販售。商品為adidas支持的日本代表home replica jersey，附AKB48 logo及背號48，可從48種版本選擇成員名字；尺碼M/L/O，含稅15,000円。公告列受理期間為6月4日17:00至6月18日18:00，並列WEB／MOBILE受理方式。[AKB48官方公告](https://www.akb48.co.jp/news/detailpage/5556)

頁面另說會抽選把成員親筆簽名加到jersey上，得獎者以寄送通知。這不是每名買家可獲簽名，也沒有提供抽選率或中獎名單。「大好評」是官方促銷用語，不是獨立核實的售量或粉絲調查。上游PC campaign網址在本次瀏覽擷取中cache miss；未取得成員名稱對照、訂購頁、海外配送、付款或庫存資料。

## 與4月W杯商品公告的關係

H328記錄4月20日W杯 BOOK三國版本與成員自製T-shirt公告；本批則是6月4日官方列出的日本代表隊服追加受注檔期。兩個頁面的商品與時間不同，不合併成同一件商品，也不由H328推定jersey首輪的開售／截止日期或銷售情況。

## 原創玩家遭遇（未實作）

月薪剛入帳的上班族看見15,000円的名字版球衣，會先比較下個月房租、交通、演唱會旅費和日常開支；學生可能跟家人商量，並在截單前放棄；輪班者可在下班後用手機研究，但不保證網頁或付款可用。玩家也可以完全不追商品，只在世界盃期間看球，或把campaign當作一則已讀過的公告。

如果未來把這條遭遇實作，只有玩家實際選擇購買才可扣款；抽到簽名必須另有來源支持的機制或以未定結果呈現，不能讓15,000円保證中獎或成為成員好感。以上情境是原創人生分支，不是當年個別粉絲見證，尚未連到runtime。

## 尚未核實

- 首輪、第二波各自完整的購買期、實際開售／成交數、售罄與補貨結果。
- campaign頁完整成員姓名列表與48種衣服名稱對照。
- 海外訂購、付款、配送、帳戶／年齡／裝置條件及當時網頁可用性。
- 各尺碼與成員版本庫存、每人購買上限、中獎率、抽中者及寄送完成情況。
- 玩家是否讀到公告、下單或因此加深興趣。

以上是來源研究與原創玩家情境，**未實作，也沒有遊戲、存檔、replay或瀏覽器實玩驗收。**
`;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');

write(files.sources, data.sources); write(files.claims, data.claims); write(files.events, data.events); write(files.matrix, data.matrix);
const summary = data.summary;
const latest = 'H329: official 2010-06-04 announcement describes an additional web/mobile order window for the second adidas-supported AKB48 national-team jersey campaign, with a 15,000-yen tax-included price, 48 member-name options and an autograph lottery. Adds one source, claim and group event. The checkout page returned a cache miss; actual sales, roster mapping, overseas access and draw odds remain unknown.';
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
  research_validation_passed: null, research_validation_failed: null, research_validation_note: 'H329 records are ingested; run scripts/validate-r15-research.mjs before reporting the final research validation count.', research_validation_run_at: null,
});
write(files.summary, summary);
console.log(JSON.stringify({ batch: 'H329', added: { sources: 1, claims: 1, groupEvents: 1, memberCandidates: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberCandidates: summary.member_event_candidates, identities: coverage.counts.unique_member_identity_records, personYears: coverage.counts.known_verified_member_year_records, dateFacts: roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, backup: backupDir }, null, 2));
