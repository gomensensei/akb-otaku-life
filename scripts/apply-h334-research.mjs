import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const files = { sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json' };
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };
assert(data.sources.length === 1404 && data.claims.length === 1412 && data.events.length === 1086 && data.matrix.counts.rows === 321 && data.summary.latest_research_batch === 'H333', 'H334 corpus baseline changed; reconcile before applying.');
assert(data.summary.research_validation_passed === 337 && data.summary.research_validation_failed === 0, 'H334 requires the passed H333 research validation baseline.');

const ids = { sources: ['AKB15-S1406', 'AKB15-S1407'], claims: ['AKB15-C1413', 'AKB15-C1414'], event: 'akb-2010-macau-akb-ske-joint-overseas-live', matrix: 'H334' };
const urls = ['https://www.akb48.co.jp/news/detailpage/5297', 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=76'];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H334 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => row.id === ids.event) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H334 claim, event or matrix ID already exists.');

const sourceRows = [
  {
    id: ids.sources[0], title: 'AKB48官方公告：AKB48／SKE48マカオ公演售票與交通安排', url: urls[0], published_at: '2010-10-21',
    publication_date_status: 'Official AKB48 news page directly displays 2010-10-21.', retrieved_at: '2026-11-16',
    source_level: 'A_official_group_event_and_ticket_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2010-10-21. It announces the first joint AKB48/SKE48 overseas concert for 2010-11-16 at Sands Theater, Macau; points to ticket sale through the planned Hong Kong official shop and Macau PIA; describes limited advance lotteries for Hashira-no-kai, AKB48 Mobile and SKE48 Mobile members; states winners receive an exchange voucher and pay in local currency at the venue; says fans arrange travel themselves and no official tour is planned. The notice lists A and B prices but explicitly says only A seats are offered this time. Hashira-no-kai email procedures are detailed on this page; the two mobile procedures are referred to their separate sites.',
    content_sensitivity: 'Public event and ticket terms; no attendee identity or transaction copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0]],
    retrieval_status: 'Official AKB48 notice directly opened. It is an announcement of sale routes and planned event conditions; it does not establish an individual fan purchase, ticket success, entry or travel.',
  },
  {
    id: ids.sources[1], title: 'AKB48官方唱片目錄：2010年澳門聯合海外演唱會DVD', url: urls[1], published_at: null,
    publication_date_status: 'Current official discography page lists product release date 2011-02-06; page publication date is unknown.', retrieved_at: '2026-11-16',
    source_level: 'A_official_discography_of_post_event_live_recording_directly_opened',
    observed_via: 'Directly opened the current official AKB48 discography page for KYORAKU PRESENTS AKB48 SKE48 LIVE IN ASIA. It identifies the DVD release as 2011-02-06, says the Macau concert took place on 2010-11-16, and describes a total of 24 participants: 12 from AKB48 and 12 from SKE48. It lists a two-disc 157-minute product and the recorded set list. This later official retrospective confirms the event at group level but does not name the 24-person performing roster on this page.',
    content_sensitivity: 'Public catalogue metadata and set-list titles only.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[1]],
    retrieval_status: 'Official AKB48 discography page directly opened; confirms event occurrence and group totals, not named attendance.',
  },
];
const claimRows = [
  {
    id: ids.claims[0],
    claim: 'AKB48於2010-10-21公布，AKB48與SKE48首次合辦的海外演唱會定於11月16日在澳門Sands Theater舉行，17:30開場、18:30開演。公告列A席400港元／澳門元、B席300港元／澳門元，但同頁明示本次只售A席。預售通路包括將於10月24日開幕的香港官方店及澳門PIA；另設名額有限的AKB48柱の会、AKB48 Mobile及SKE48 Mobile會員先行抽選。中選者先收取換票券，到場以當地貨幣付款；觀眾自行安排交通，主辦側不安排官方旅行團。柱の会細則為指定電郵申請，2010-10-23 00:00至10-26 00:00受理，11月1日00:00前只電郵通知中選者；手機先行細則另見各自網站。此公告不能證明商店實際售罄、個別玩家符合資格／中選／購票或出行；沒有列他地居民購買與通關資格。',
    source_ids: [ids.sources[0]], event_date: '2010-10-21', known_since: '2010-10-21',
    date_precision: 'Announcement date is exact. Concert schedule is 2010-11-16, but this claim records the published ticket/access plan and its 2010-10-21 knowledge date.',
    verification_status: 'Direct official announcement confirms scheduled event, stated sale channels, limited member lotteries, local-currency venue payment, self-arranged travel and A-only sale note.',
    scope: 'Distinguish ticket access routes from eligibility, individual results and completed travel. The A-seat price is the only offered-seat price despite a B-seat price also being printed. HK/MO ticket channels do not establish eligibility or geographic access for all residents. Border, passport/visa, work leave, fare and hotel requirements need separate player-specific evidence; do not collect real personal identifiers in the game.',
  },
  {
    id: ids.claims[1],
    claim: 'AKB48官方唱片目錄於2011-02-06發售的澳門演唱會DVD頁回述演唱會於2010-11-16實際舉行，共有AKB48 12名及SKE48 12名、合計24名成員參與。該目錄頁沒有列出這24人的姓名，因此只確認群體層級演出及後來可取得的錄影商品，不用事前公告中的預定名單冒充完整實到名單。',
    source_ids: [ids.sources[1]], event_date: '2010-11-16', known_since: '2011-02-06',
    date_precision: 'The event date is exact in a later official discography entry; the page also gives the DVD release date 2011-02-06.',
    verification_status: 'Official AKB48 discography confirms the completed Macau event and 12+12 participant totals, but no individual names.',
    scope: 'Group-level actual event confirmation only; no named final cast, audience count or specific player attendance is established. DVD availability is a later route, not proof that every region or household could obtain or play it.',
  },
];
const groupEvent = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [], event_date: '2010-11-16', known_since: '2010-10-21',
  kind: 'akb48_ske48_first_joint_overseas_concert_macau', source_ids: ids.sources, claim_ids: ids.claims,
  verification_status: 'Scheduled and ticket terms are documented by the 2010-10-21 official announcement; later official discography dated 2011-02-06 confirms the event took place and gives 12 AKB48 plus 12 SKE48 participants. Final individual roster is not named in the opened discography.',
  actual_attendance: 'Official retrospective confirms 24 performers in total (12 AKB48, 12 SKE48) but supplies no names on this page; no audience count or fictional player attendance is inferred.',
  playability: 'research_only; a player in Hong Kong or Macau may have a nearer ticket route while still needing schedule, travel and budget planning; a Japan-based member may consider a limited member lottery, then self-arrange travel and pay the seat price at the venue. A player elsewhere may only encounter reports or the later DVD. Success, eligibility, travel feasibility and household access are not presumed.',
  scope_note: 'This is a group-only international-access topic. Keep announcement and actual-event confirmation dates separate; distinguish the one A-seat price actually offered from the listed but unavailable B tier. The HK shop and Macau PIA routes do not prove eligibility for all residents; border documents, transport, lodging, work leave and individual attendance remain unknown. The official notice lists a planned lineup, but the later opened discography confirms only 12+12 totals, not names.',
};
const matrixRow = {
  id: ids.matrix, subject: '2010澳門AKB48／SKE48首次合辦海外演唱會：地區售票、會員抽選、自理交通及後來DVD', year_range: '2010-10-21/2011-02-06',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB48官方售票公告核實2010年10月發表、香港官方店／澳門PIA通路、三種會員先行抽選、到場換券並付當地貨幣、觀眾自理交通與本次只售A席；官方目錄於2011年確認11月16日澳門演唱會實際舉行及12+12成員群體總數。個人中選、出行、名單及其他地區可及性未知。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '若實裝此歷史遭遇，依玩家所在地／語言／工作假期／家庭照應／可用現金呈現不同的售票與出行選擇；可申請合條件會員抽選、查香港店或澳門PIA通路、安排交通，亦可放棄／錯過並於2011-02-06後另評估DVD。保留當時A席400港元／澳門元為實售席價，不提供本次不可購買B席；中選券仍須到場換票及付當地貨幣，交通需自理。不得推定資格、成功率、通關或住宿條件、出席、個別成員實到名單、觀眾反應或DVD的跨區供應；不得要求玩家輸入真實個資。仍research-only，未接runtime／存檔／replay。',
  evidence: [`${corpus}/sources.json#${ids.sources[0]}`, `${corpus}/sources.json#${ids.sources[1]}`, `${corpus}/claims.json#${ids.claims[0]}`, `${corpus}/claims.json#${ids.claims[1]}`, `${corpus}/events.json#${ids.event}`, 'docs/research/akb-2010-macau-joint-overseas-live-and-ticket-access-h334.md'],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'The official notice specifies regional ticket channels, lottery access, local-currency payment and self-arranged travel. Legal entry, trip costs, residency eligibility and named actual performers remain separate research gaps; a sourced mechanism does not make this playable.',
};

const reportPath = 'docs/research/akb-2010-macau-joint-overseas-live-and-ticket-access-h334.md';
const report = [
  '# H334｜2010年澳門AKB48／SKE48聯合海外公演：地區售票、現場付當地貨幣、交通自行安排',
  '',
  '**研究日期：2026-11-16｜資料狀態：AKB48官方公告與官方唱片目錄已直讀；玩家路徑research-only，未接runtime／存檔／replay。**',
  '',
  '## 公告如何把一場演唱會拆成幾種不同門檻',
  '',
  'AKB48官方於2010-10-21宣布AKB48與SKE48首次合辦海外演唱會，地點是澳門Sands Theater，日期11月16日，17:30開場、18:30開演。香港AKB48官方店及澳門PIA都列為售票通路；另有名額有限的柱の会、AKB48 Mobile、SKE48 Mobile會員先行抽選。中選者先收換票券，演出日到場換正式票並用當地貨幣付款；交通由觀眾自行安排，官方旅行團沒有計劃。',
  '',
  '公告同時列出A席400港元／澳門元及B席300港元／澳門元，但緊接著說本次只售A席。因此遊戲若重現價格，只能把400港元／澳門元作為這次可購席位的標價；不能把B席寫成另一個實際選項。柱の会的email申請窗為10月23日00:00至26日00:00，中選通知最遲11月1日00:00只寄給中選者；AKB／SKE手機會員細則另指向各自網站，不能把柱の会表格要求套到所有會員。公告沒有提供名額、實際中選率、港澳居民以外購買資格、通關文件或觀眾交通費。[AKB48官方售票公告](https://www.akb48.co.jp/news/detailpage/5297)',
  '',
  '## 事後確認：演出確實舉行，但個別名單仍要留白',
  '',
  'AKB48官方唱片目錄的2011-02-06 DVD頁回述演唱會在2010-11-16澳門舉行，並確認AKB48與SKE48各12名、總數24名參與。頁面列出演出曲目與後台／特典影像，但沒有列出這24人的姓名。2010公告曾列「出演予定メンバー」，不能因此把預定名單改成已核實的完整實到名單。[AKB48官方DVD目錄](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=76)',
  '',
  '## 玩家遭遇設計（未實裝）',
  '',
  '這個題材自然把地理、收入、假期與抽選拆開：香港玩家可能有較近的官方店售票入口，但仍需處理工作／學業、往返澳門的交通與當日時間；澳門玩家可查看本地PIA及到場付款安排，仍可能因輪班或家庭照顧而不能赴會；日本會員可考慮有限名額先行抽選，若中選也要自己安排跨境交通；其他地區玩家不會自動取得資格，可選擇只看消息，或在2011年DVD推出後再評估購買。',
  '',
  '這些是根據公開條件設計的虛構分支，不是本地居民必能買票、中選者一定出席或DVD人人可得的史實。遊戲應以虛構帳戶狀態模擬抽選，不要求玩家輸入真實姓名、出生日期、會員ID或電郵。錯過這一場可以留下「第一次看到AKB48與SKE48同台」的多年後回顧，亦可以沒有這段記憶；任何情緒或粉絲反應仍屬玩家個人故事。',
  '',
  '## 入庫與缺口',
  '',
  '- 新增2份官方來源／2項主張／1個澳門群體事件；0成員題材、0新身份、人年或日期presence。預定名單不轉成已核實個人實到。',
  '- 主要玩法鉤子是可追溯的售票通路、有限抽選、本次只售A席、到場當地貨幣付款、交通自理，以及次年DVD回看；成員私下反應／現場觀眾數／玩家到場均沒有證據。',
  '- 跨境文件、實際交通／住宿價格、售票成功率、特定居民資格及海外DVD供應仍缺。未改runtime／存檔／replay，凍結0.11未改。',
  '',
].join('\n');

const backupDir = path.resolve(root, 'output/r15/backups/h334-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of Object.values(files)) copyFileSync(path.resolve(root, file), path.join(backupDir, path.basename(file)));
copyFileSync(path.resolve(root, 'scripts/validate-r15-research.mjs'), path.join(backupDir, 'validate-r15-research.mjs'));
data.sources.push(...sourceRows); data.claims.push(...claimRows); data.events.push(groupEvent); data.matrix.rows.push(matrixRow); data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), `${report}\n`, 'utf8');
for (const key of Object.keys(files).filter((key) => key !== 'summary')) write(files[key], data[key]);
const latest = 'H334: AKB48 official notice documents ticket routes for the 2010 Macau AKB48/SKE48 joint overseas concert, limited member lotteries, A-seat-only availability, local-currency venue payment, and self-arranged travel. The official 2011 DVD catalogue confirms the concert occurred with 12 AKB48 plus 12 SKE48 members, without naming the final performers. Individual access and player travel remain research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: 'H334', latest_batch: 'H334', latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: 2, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0, latest_batch_member_event_rows_added: 0,
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 0, latest_batch_member_names: [], latest_batch_member_year_pairs: [],
  latest_batch_topic_counts: {}, research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H334 data ingested; run the permitted research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H334', additions: { sources: 2, claims: 2, groupEvents: 1, memberTopics: 0, identities: 0, personYears: 0, dateFacts: 0 }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.summary.member_event_candidates, matrix: data.matrix.counts }, backup: backupDir, report: reportPath }, null, 2));
