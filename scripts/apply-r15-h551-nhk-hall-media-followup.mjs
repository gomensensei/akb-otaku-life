import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const data = 'data/research/2026-10-25-akb-milestones';
const backup = resolve(root, 'output/r15/backups/H551-2026-11-19-preapply');
const reportPath = 'docs/research/akb-2008-nhk-hall-media-followup-h551.md';
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const ensure = (ok, message) => { if (!ok) throw new Error(message); };
const unique = (values) => [...new Set(values)];
const paths = {
  sources: data + '/sources.json', claims: data + '/claims.json', events: data + '/events.json', memberEvents: data + '/member-events.json',
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const docs = ['SOURCE_INVENTORY.md', 'RESEARCH_REPORT.md', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md'];
const sources = json(paths.sources), claims = json(paths.claims), events = json(paths.events), memberEvents = json(paths.memberEvents);
const matrix = json(paths.matrix), summary = json(paths.summary);
const sourceId = 'AKB15-S2147', claimId = 'AKB15-C2263', eventId = 'akb-2008-nhk-hall-post-event-media-release-window';
const linkedLiveEvent = 'akb-2008-five-first-generation-members-nhk-hall-final-stage';
const linkedGroupEvent = 'akb-2008-nhk-hall-89-member-cross-team-concert-context';
const h100Source = sources.find((row) => row.id === 'AKB15-S339');
ensure(summary.latest_research_batch === 'H550' && summary.h550_validated === true && summary.h550_validation_passed === 557 && summary.h550_validation_failed === 0, 'H551 requires the validated H550 baseline.');
ensure(sources.length === 2142 && claims.length === 2254 && events.length === 1597 && memberEvents.length === 5570 && matrix.counts.rows === 535 && matrix.counts.checks === 534 && matrix.counts.gap === 517, 'H551 baseline changed; inspect before applying.');
ensure(h100Source?.url === 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=85' && !existsSync(backup) && !sources.some((row) => row.id === sourceId) && !claims.some((row) => row.id === claimId) && !events.some((row) => row.id === eventId) && !matrix.rows.some((row) => row.id === 'H551'), 'H551 destination or linked official H100 source changed; inspect before applying.');

mkdirSync(backup, { recursive: true });
for (const path of unique([...Object.values(paths), ...docs])) {
  const destination = resolve(backup, path);
  mkdirSync(dirname(destination), { recursive: true });
  copyFileSync(resolve(root, path), destination);
}

sources.push({
  id: sourceId,
  title: 'AKB48 Official Blog：NHK HallコンサートDVD・CD予約／発売案内',
  url: 'https://ameblo.jp/akihabara48/entry-10177149324.html',
  published_at: null,
  publication_date_status: 'The official post has no exact publication timestamp in the retrieved page text; its body says website pre-orders start on 2008-12-12.',
  retrieved_at: '2026-11-19',
  source_level: 'A_official_group_blog_directly_opened',
  retrieval_status: 'Directly opened the official AKB48 blog post. It announces 2008-12-27 DVD/CD release, website pre-orders beginning on 2008-12-12, theater advance reservations from 2008-12-13 10:00, formats/prices, and a 2008-12-24 21:00 cutoff for year-end shipment eligibility. No overseas ordering/delivery or general retail availability is established.',
  observed_via: 'The post identifies the 2008-11-23 NHK Hall concert. It lists a two-disc DVD at ¥7,000 (concert plus making-of) and two-disc CD at ¥4,200 (first and second halves); website reservation begins on 12/12, the AKB48 Theater reservation sale starts 12/13 at 10:00, and orders through 12/24 at 21:00 qualify for year-end shipping. The post does not establish a guaranteed delivery date, inventory, international access, or that an individual fan purchased or watched.',
  content_sensitivity: 'Public official product and reservation notice; no fan purchase or viewing inferred.',
  rights_status: 'Factual metadata and concise paraphrase only; no media assets or track listing reproduced.',
  claims: [claimId],
});
h100Source.claims = unique([...(h100Source.claims ?? []), claimId]);

claims.push({
  id: claimId,
  claim: 'AKB48 Official Blog宣布2008-11-23 NHK Hall演出的DVD與CD於2008-12-27發售：DVD為兩碟、含演出本編與making、售價7,000日圓；CD為兩碟、分演出前半與後半、售價4,200日圓。公告正文稱官方網站由2008-12-12開始預約，AKB48劇場於12-13 10:00開始先行預約販售；12-24 21:00前訂購才列入年內発送安排。這是官方公告中的預約／發售條件，不證明庫存、保證送達日期、海外訂購／配送、一般零售或任何玩家購買、收看。',
  source_ids: [sourceId, 'AKB15-S339'], event_date: '2008-12-12/2008-12-27', known_since: null,
  valid_from: null, valid_to: null,
  date_precision: 'The official blog body names the 12/12 website reservation start, 12/13 10:00 theater reservation sale, 12/24 21:00 year-end-shipment cutoff and 12/27 release; the blog’s own exact publication timestamp is not shown.',
  verification_status: 'Direct official AKB48 Blog reservation notice cross-linked to the existing official retrospective DVD catalog; product prices and formats are attributed to the announcement, not generalized to later retail conditions.',
  claim_type: 'AKB48_NHK_HALL_2008_CONCERT_MEDIA_PREORDER_RELEASE_WINDOW',
  module: 'GROUP_EVENT_ARCHIVE_AND_FAN_ACCESS', sensitivity: 'normal',
  content_sensitivity: 'Public product price and reservation information only.', rights_status: 'Metadata and concise paraphrase only.',
  content_review_status: 'Add one separate post-event product-access event linked to the already indexed 2008-11-23 concert. Do not create another live event or count another member-year topic. Preserve no-purchase, delayed-awareness and unknown overseas-access routes; do not make spending a success condition.',
});

events.push({
  id: eventId, generation: null, member_ids: [], member_names_ja: [],
  event_date: '2008-12-12/2008-12-27', event_end_date: null, known_since: null,
  date_precision: 'Official blog body dates website pre-orders from Dec 12, theater advance reservation sale from Dec 13 at 10:00 and the product release to Dec 27; exact post timestamp is unavailable.',
  kind: 'official_post_event_concert_media_preorder_and_release_window',
  title: 'NHK Hall公演映像：公式DVD・CD預約與發售窗口',
  venue: 'Official website reservation; AKB48劇場 reservation sale from 2008-12-13 10:00 (as stated in the official notice)',
  source_ids: [sourceId, 'AKB15-S339'], claim_ids: [claimId], related_event_ids: [linkedLiveEvent, linkedGroupEvent],
  verification_status: 'Official AKB48 Blog gives reservation dates, formats, prices and year-end-shipment cutoff; official retrospective catalog identifies the linked 2008-11-23 NHK Hall release. The blog post publication timestamp and actual individual orders remain unknown.',
  actual_attendance: 'Not applicable to this post-event product notice; no concert attendance or individual purchase is established.',
  event_access: 'The notice describes official website reservation and an advance reservation sale at AKB48 Theater. It does not establish inventory, a guaranteed delivery date, international access, overseas shipping or general retailer availability.',
  scope_note: 'A distinct post-event media-access window linked to the 2008-11-23 live concert; not a second concert and not a new individual member-year topic.',
  playability: 'research_only; a fictional fan who missed the NHK Hall show may later notice the DVD/CD reservation window, compare the announced prices with available money and time, choose one format, save for another priority, or skip it. Overseas ordering and delivery are unknown; no purchase or viewing is guaranteed.',
  narrative_design_candidate: {
    implementation_status: 'not_implemented_research_only',
    source_backed_memory: 'The official notice gives a ¥7,000 two-disc DVD, a ¥4,200 two-disc CD, dated reservation entry points and a year-end-shipment order cutoff for the recording of the already indexed NHK Hall concert.',
    optional_player_paths: ['choose the lower-priced CD if it fits the budget', 'save for the DVD only if the added making-of format matters to the player', 'skip both and keep the missed performance as a memory or learn about it later', 'consider the AKB48 Theater reservation route only if the player is in a position to reach it', 'do not assume overseas website access or delivery'],
    boundaries: ['The cutoff governs the notice’s year-end-shipment eligibility, not a confirmed final sales date or guaranteed arrival.', 'No stock count, purchase history, international availability, retailer inventory or player order is sourced.', 'This is a product-access event related to the NHK Hall live event, not a new performance or member topic.', 'All player routes remain research-only; runtime/save/replay/frozen v0.11 unchanged.'],
  },
});

const report = [
  '# H551｜NHKホール演出後的DVD／CD預約窗口：錯過現場後的選擇', '',
  '研究日期：2026-11-19｜狀態：research-only；未接入runtime、存檔或replay。', '',
  '## 官方公告可確認的商品與時間', '',
  '[AKB48 Official Blog](https://ameblo.jp/akihabara48/entry-10177149324.html)介紹2008-11-23 NHKホール演出的DVD／CD，正文說官方網站於2008-12-12開始先行預約，AKB48劇場於12-13 10:00開始先行預約販售，作品於12-27發售。DVD兩碟售價7,000日圓，含演出本編與making；CD兩碟售價4,200日圓，分演出前半與後半。', '',
  '公告另稱，12-24 21:00前訂購才列入「年內発送」安排。這不是保證到貨日期，也不是公告證實的最終販售期限。官方影像目錄已在H100的來源AKB15-S339記錄同一場演出與12-27 DVD日期；本批只新增可供玩家評估的預約格式／價格／期限，不重複建立現場，也不新增成員年度題材。', '',
  '## 玩家遭遇設計（未實作）', '',
  '- 當年可能去過演出，也可能因距離、工作、上課、家庭或經濟安排而錯過；公告使「要不要留一份記錄」成為另一條可選路徑。',
  '- 玩家可以比較DVD的7,000日圓與CD的4,200日圓，選擇較符合當下預算的形式、先留錢應付生活、暫不購買，或日後才從回顧內容認識。消費不換取真實成員好感，也不是完成結局的條件。',
  '- 官方通知列網站與劇場預約入口，但沒有說明海外可否使用、國際配送、庫存或確切到貨；角色在海外時應保留unknown，不直接假設可下單。', '',
  '## 入庫與驗收界線', '',
  '新增1個官方來源、1條主張、1個連結至既有演出的「後續媒體預約／發售」群體事件與1列矩陣；0成員候選／身份／人年／日期presence。它與H100的2008-11-23現場演出是不同日期、不同媒介階段，但不把產品發行冒充第二場演出。指定研究驗證器只驗來源索引、矩陣及凍結版本；runtime、存檔、replay與凍結v0.11未改。',
].join('\n');
writeFileSync(resolve(root, reportPath), report + '\n', 'utf8');

matrix.rows.push({
  id: 'H551', subject: 'NHKホール公演後續媒體：DVD／CD預約價格與截止時間',
  year_range: '2008-12-12/2008-12-27; official blog post timestamp is not displayed', claim_ids: [claimId], claim_source: paths.claims,
  research_status: '1 directly opened official AKB48 blog notice plus 1 reused official retrospective catalog / 1 claim / 1 post-event media-access event / 0 member rows, identities, member-years or date-presence facts.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Preserve the announced ¥7,000 two-disc DVD and ¥4,200 two-disc CD, Dec 12 website reservation start, Dec 13 10:00 theater sale, Dec 24 21:00 year-end-shipment cutoff and Dec 27 release. Link this as a post-event media-access window to the existing Nov 23 NHK Hall concert; do not create another performance, assert guaranteed shipment/overseas access, or require a purchase. Research-only; frozen v0.11/save/replay unchanged.',
  evidence: [`${paths.sources}#${sourceId}`, `${paths.sources}#AKB15-S339`, `${paths.claims}#${claimId}`, `${paths.events}#${eventId}`, `${paths.events}#${linkedLiveEvent}`, `${paths.events}#${linkedGroupEvent}`, reportPath],
  note: '用價格與訂購窗口構成錯過現場後的保存回憶選擇；不把消費當成粉絲成功或情感回報。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;

const prepend = (path, lines) => writeFileSync(resolve(root, path), lines.join('\n').trim() + '\n\n' + read(path), 'utf8');
prepend('PROGRESS.md', [
  '## H551｜NHKホール演出後的DVD／CD預約窗口（指定研究驗收待跑）', '',
  '- 直接重開官方AKB48 Official Blog公告，記錄2008-12-12網站預約、12-13 10:00劇場預約販售、12-24 21:00年內発送適用門檻、12-27發售及官方價格／格式。',
  '- 作為H100既有NHK Hall演出的後續媒體事件另存；1來源／1主張／1群體事件／1矩陣gap；0成員列／身份／人年／日期presence。海外訂購、庫存、到貨與個人購買仍unknown。',
  '- 預期2143來源／2255主張／1598群體事件／5570成員候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣536列／535 checks／518 gaps。Research-only；runtime／存檔／replay／v0.11未改。',
]);
prepend('TASKS.md', [
  '## H551｜NHKホール現場錯過後：官方DVD／CD回看選擇', '',
  '- [x] 直接讀取官方AKB48 Blog發售公告，抽取日期、價格、格式、預約入口與年內発送訂單門檻；對照既有官方影像目錄S339。',
  '- [x] 把媒體預約／發售記為與2008-11-23現場不同的後續事件，關聯H100既有事件，不增加成員年度題材。',
  '- [x] 玩家路徑容許不買、選不同格式、延後認識及預算優先；不推定海外可訂、到貨、庫存或玩家實際購買。',
  '- [ ] 執行指定研究驗收器，確認H538–H550累積基線及H551新增索引。',
  '- [ ] 接續2008其他有來源、去重的AKB公開媒體／成員／地域題材；不重複NHK Hall演出本身。',
]);
prepend('CODEX_HANDOFF.md', [
  '## Latest research checkpoint — H551 (designated validator pending)', '',
  'H551 adds the official post-event DVD/CD reservation and release window for the already indexed Nov. 23, 2008 NHK Hall concert. The AKB48 Official Blog notice lists website pre-orders from Dec. 12, theater reservation sales from Dec. 13 at 10:00, a Dec. 24 21:00 cutoff for year-end shipment eligibility, Dec. 27 release, a ¥7,000 two-disc DVD and ¥4,200 two-disc CD. This is a distinct post-event media-access event linked to H100, not a duplicate performance or member-year topic. Overseas ordering, inventory, delivery guarantee, general retail, and individual purchase/viewing remain unknown.',
  '',
  'Expected totals: 2143 sources / 2255 claims / 1598 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 536 rows / 535 checks / 518 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. Report: docs/research/akb-2008-nhk-hall-media-followup-h551.md. Pre-apply snapshot: output/r15/backups/H551-2026-11-19-preapply/. Apply script: scripts/apply-r15-h551-nhk-hall-media-followup.mjs. Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
]);
prepend('DEBUG_HANDOFF.md', [
  '## H551 validation checkpoint — pending', '',
  '- H551 adds 1 official blog source / 1 claim / 1 post-event group media event / 1 matrix gap; it updates the reused official catalog S339 reference and adds no member row, identity, member-year or date-presence fact.',
  '- Expected totals: 2143 sources, 2255 claims, 1598 group events, 5570 member candidates, 3688 date facts; matrix 536 / 535 / 518. Full member-year denominator remains unknown.',
  '- Run only node scripts/validate-r15-research.mjs. Do not run build/game/browser tests. Keep overseas access, stock and delivery as unknown; preserve frozen v0.11.',
]);
prepend('SOURCE_INVENTORY.md', [
  '## H551來源使用｜2008 NHK Hall演出後DVD／CD預約與發售', '',
  '- AKB48 Official Blog直接公告2008-12-12網站預約、12-13 10:00劇場預約販售、DVD兩碟7,000日圓、CD兩碟4,200日圓、12-24 21:00年內発送適用門檻及12-27發售；既有官方目錄S339交叉連結NHK Hall演出與影像發售。',
  '- 新增1官方來源／1主張／1後續媒體event，不新增演出或成員工作題材。公告未證實海外訂購、庫存、保證到貨、一般店舖供應或任何人的購買／收看。詳見docs/research/akb-2008-nhk-hall-media-followup-h551.md。',
]);
prepend('RESEARCH_REPORT.md', [
  '## H551｜NHK Hall公演DVD／CD公告：現場之後的回看入口', '',
  '- AKB48 Official Blog列出12月12日網站預約、12月13日10:00劇場預約、12月24日21:00年內発送適用門檻與12月27日發售；DVD兩碟7,000日圓、CD兩碟4,200日圓。該公告沒有證明海外下單、保證送達或個人購買。',
  '- 作為H100的後續媒體存取事件，不另造NHK Hall演出，不新增個人member-year題材。研究矩陣H551保持runtime gap。稿：docs/research/akb-2008-nhk-hall-media-followup-h551.md。',
]);
prepend('README.md', [
  '## Latest research update — H551', '',
  'H551 adds the official post-event DVD/CD reservation window for the existing 2008 NHK Hall concert: announced ¥7,000 DVD / ¥4,200 CD, reservation entry points, a year-end-shipment cutoff and Dec. 27 release. It creates no duplicate performance or member-year topic. Validation is pending; research-only, runtime/save/replay/frozen v0.11 unchanged.',
]);

Object.assign(summary, {
  latest_research_batch: 'H551', latest_research_batch_note: 'H551 adds the official DVD/CD reservation and release window linked to the existing 2008 NHK Hall concert; no member-year topic or live-event duplicate is added.',
  sources: 2143, claims: 2255, group_event_research_rows: 1598, member_event_candidates: 5570,
  history_matrix_rows: 536, history_matrix_checks: 535, history_matrix_gaps: 518, history_matrix_gap: 518,
  h551_sources_added: 1, h551_claims_added: 1, h551_group_events_added: 1, h551_member_event_candidates_added: 0,
  h551_new_member_years_added: 0, h551_date_evidence_facts_added: 0, h551_identity_records_added: 0, h551_matrix_rows_added: 1,
  h551_runtime_changed: false, h551_validated: false, h551_validation_passed: 0, h551_validation_failed: 0,
  h551_validation_scope: 'Pending designated R15 research-data and frozen-v0.11 integrity validator; not simulation tests or browser playthrough',
  latest_batch_source_count: 2143, latest_batch_claim_count: 2255, latest_batch_group_event_count: 1598,
  latest_batch_member_event_candidate_count: 5570, latest_batch_member_year_count: 1304,
  latest_batch_sources_added: 1, latest_batch_sources_reused: 1, latest_batch_claims_added: 1,
  latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_new_member_years: 0, latest_batch_date_evidence_facts_added: 0, latest_batch_runtime_changed: false,
  latest_batch_save_changed: false, latest_batch_replay_changed: false, latest_batch_runtime_verified: false,
  latest_batch_counts: { sources: 1, sources_reused: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0, identities_added: 0, identities_updated: 0, date_presence_facts_added: 0, date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_research_batch_counts: { sources: 1, claims: 1, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 0, shared_member_topic_groups: 0, member_years_added: 0, identities_added: 0, date_evidence_facts_added: 0, runtime_changed: false },
});

for (const path of unique(Object.values(paths))) {
  const value = path === paths.sources ? sources : path === paths.claims ? claims : path === paths.events ? events : path === paths.memberEvents ? memberEvents : path === paths.matrix ? matrix : path === paths.summary ? summary : null;
  if (value !== null) put(path, value);
}
console.log(JSON.stringify({ batch: 'H551', backup, added: { sources: 1, claims: 1, groupEvents: 1, memberRows: 0, memberYears: 0, dateFacts: 0, matrixRows: 1 }, totals: { sources: 2143, claims: 2255, groupEvents: 1598, memberCandidates: 5570, dateFacts: 3688, matrixRows: 536, checks: 535, gaps: 518 }, runtimeChanged: false }));
