import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = 'data/research/2026-10-25-akb-milestones';
const paths = {
  sources: `${base}/sources.json`, claims: `${base}/claims.json`, events: `${base}/events.json`,
  members: `${base}/member-events.json`, matrix: 'config/qa/history-interaction-matrix.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  summary: 'output/r15-summary.json', validation: 'output/r15/research-validation.json',
  validator: 'scripts/validate-r15-research.mjs', report: 'docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md',
};
const readJson = (name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const writeJson = (name, value) => writeFileSync(resolve(root, name), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = readJson(paths.sources), claims = readJson(paths.claims), events = readJson(paths.events);
const members = readJson(paths.members), matrix = readJson(paths.matrix), coverage = readJson(paths.coverage);
const summary = readJson(paths.summary), validation = readJson(paths.validation);
const baseline = { sources: 1351, claims: 1363, events: 1066, members: 3945, rows: 298, checks: 297, gap: 281, validation: 311 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events ||
  members.length !== baseline.members || matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks ||
  matrix.counts.gap !== baseline.gap || coverage.counts.source_member_event_candidate_rows !== baseline.members ||
  coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.verified_member_year_denominator !== null ||
  validation.passed !== baseline.validation || validation.failed !== 0) {
  throw new Error('H309 baseline changed or has not passed validation; refusing H310 apply.');
}
if (summary.verified_member_year_denominator !== null) throw new Error('The full member-year denominator must remain unknown.');

const source1Id = 'AKB15-S1353', source2Id = 'AKB15-S1354';
const claim1Id = 'AKB15-C1364', claim2Id = 'AKB15-C1365';
const eventId = 'akb-2009-request-hour-best100-voting-and-shibuya-ax';
const matrixId = 'H310';
const urls = [
  'https://ameblo.jp/akihabara48/entry-10168737409.html',
  'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=83',
];
if (sources.some(x => [source1Id, source2Id].includes(x.id) || urls.includes(x.url)) ||
  claims.some(x => [claim1Id, claim2Id].includes(x.id)) || events.some(x => x.id === eventId) ||
  matrix.rows.some(x => x.id === matrixId)) throw new Error('H310 identifiers or URLs already exist.');

const backup = resolve(root, 'output/r15/backups/h310-before-apply-retry');
mkdirSync(backup, { recursive: false });
for (const relative of Object.values(paths)) {
  const source = resolve(root, relative);
  const target = resolve(backup, relative.replaceAll('/', '__'));
  if (!existsSync(source)) continue;
  mkdirSync(resolve(target, '..'), { recursive: true });
  copyFileSync(source, target);
}

const source1 = {
  id: source1Id,
  title: 'AKB48 Official Blog：2009年Request Hour投票方法與SHIBUYA-AX四日預告',
  url: urls[0],
  published_at: null,
  publication_date_status: 'Accessible page text says the announcement was made at “today’s NHK Hall concert” and that voting opens “tomorrow” Nov. 24; the original post timestamp is not displayed in the accessible page text, so exact publication date is not asserted.',
  retrieved_at: '2026-11-15',
  source_level: 'A_contemporaneous_official_group_announcement_directly_opened',
  observed_via: 'Directly opened AKB48 Official Blog post titled 「2009年SHIBUYA-AXコンサート決定！」. The body says the following Request Hour was announced at that day’s NHK Hall concert and scheduled for Jan. 18–21, 2009, at SHIBUYA-AX. It announces an email song vote from Nov. 24 18:00 through Dec. 1 18:00; subject must be the song number and body must include name, sex, and age; blank required fields are invalid; one vote per person per day, and multiple votes on one day are invalid. The list numbers 170 song entries. The page text exposed here does not display its original post timestamp, and it supplies no ticket rules, ballot totals, result or player access.',
  content_sensitivity: 'Public AKB48 schedule and music-vote rules; no individual participant information.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only',
  claims: [claim1Id],
  retrieval_status: 'Official contemporaneous blog page opened directly. Announcement context and ballot window are legible; original page timestamp is not visible in the accessible text. This supports announced rules and schedule, not any particular person’s vote or event attendance.',
};
const source2 = {
  id: source2Id,
  title: 'AKB48官方唱片目錄：Request Hour Setlist Best 100 2009 DVD',
  url: urls[1],
  published_at: null,
  publication_date_status: 'Current official discography page; product release field displays 2009-04-23. Current page publication date is unknown.',
  retrieved_at: '2026-11-15',
  source_level: 'A_official_discography_directly_opened',
  observed_via: 'Directly opened the official AKB48 discography product page. It lists release 2009-04-23, a ¥16,000 pre-tax price, a five-DVD set, and describes four discs as the four days of live footage plus a fifth disc of rehearsal and behind-the-scenes material with member commentary. Its subsequent disc list labels Disc 5 “Live 5日目 112min,” contradicting the preceding four-day-plus-making description; preserve that catalogue inconsistency and do not infer a fifth live day or exact disc mapping. The product listing does not establish ticket rules, an audience count, individual purchases or later access in every region.',
  content_sensitivity: 'Public official product metadata; no private information.',
  rights_status: 'bibliographic_metadata_and_limited_factual_paraphrase_only',
  claims: [claim2Id],
  retrieval_status: 'Official product page directly opened. Release, displayed pre-tax price, and page wording are recorded as catalog data; contradictory disc description is preserved, not resolved by guesswork.',
};

const claim1 = {
  id: claim1Id,
  claim: 'AKB48 Official Blog預告2009-01-18至21在SHIBUYA-AX舉行「リクエストアワー セットリストベスト100 2009」，並公告2008-11-24 18:00至12-01 18:00以電郵投票；主旨填歌曲編號、正文填姓名／性別／年齡，每人每日最多一票，同一天多投無效。頁面列出170項編號歌曲。原始貼文日期在可讀頁面未顯示，這只支持公告規則，不支持個別玩家投票、投票總數或入場結果。',
  source_ids: [source1Id],
  event_date: '2009-01-18',
  known_since: null,
  valid_from: null,
  valid_to: null,
  date_precision: 'The official post schedules a four-day event for 2009-01-18 through 2009-01-21 and gives the ballot window as 2008-11-24 18:00 through 2008-12-01 18:00; its original publication timestamp is not visible.',
  verification_status: 'Directly opened contemporaneous official AKB48 announcement. It documents the announced schedule and email ballot rules, not actual ballots, turnout, ticket access or any player action.',
  claim_type: '2009_REQUEST_HOUR_FAN_SONG_POLL_RULES_AND_FOUR_DAY_SHIBUYA_AX_SCHEDULE',
  module: 'GROUP_EVENTS_AND_FAN_CULTURE',
  sensitivity: 'normal',
  content_sensitivity: 'Public event schedule and ballot mechanics only; names/sex/age were requested by the historical form, but no individual submission records are included.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'The page states at most one vote per person per day during the announced window and invalidates multiple same-day votes. It does not state membership, purchase or geographic eligibility in the reviewed text; do not infer the eligible universe, vote totals, exact results or ticket/attendance rules.',
  content_review_status: 'Research-only story routes may include making a short list, submitting no more than one vote per day, deciding not to participate, missing the deadline, following the four-night results from home, or later discovering the event through a recording. Do not make repeated paid purchases or voting volume a required fan identity; no actual voting, private personal data submission, ticket, or viewing is implemented.',
};
const claim2 = {
  id: claim2Id,
  claim: 'AKB48官方唱片目錄將《リクエストアワー セットリストベスト100 2009》DVD發售日列為2009-04-23、售價16,000円（本體價，另加稅），並在概述中描述四日live影像加彩排／幕後第五片及成員評論；然而同頁Disc 5又標「Live 5日目」，與四日說法矛盾。保留目錄異文，不推定第五場演出、單片內容或實際買家／觀看者。',
  source_ids: [source2Id],
  event_date: '2009-04-23',
  known_since: '2009-04-23',
  valid_from: null,
  valid_to: null,
  date_precision: 'The current official discography entry gives a release date of 2009-04-23 but does not expose the original catalog publication date.',
  verification_status: 'Directly opened official AKB48 product catalog. Product release and displayed price are clear; its headline description and disc-by-disc listing conflict about whether Disc 5 is behind-the-scenes or a fifth live day.',
  claim_type: '2009_REQUEST_HOUR_DVD_RELEASE_AND_CATALOGUE_CONTENT_CONFLICT',
  module: 'GROUP_EVENTS_AND_FAN_CULTURE',
  sensitivity: 'normal',
  content_sensitivity: 'Public product listing and historical price; no individual purchase or access inferred.',
  rights_status: 'limited_factual_paraphrase_only',
  scope: 'Record only the listed release, pre-tax price and source wording. Do not resolve the Disc 5 inconsistency or infer region-wide stock, shipping, affordability or any player purchase/viewing.',
  content_review_status: 'A later fictional player can consider saving for a DVD, decline the cost, or learn about a past ranking through a friend or later archive if the separate access model allows it. These are original research-only options, not sourced player testimony or guaranteed product access.',
};
const event = {
  id: eventId,
  generation: null,
  member_ids: [],
  member_names_ja: [],
  group_relation: '粉絲以歌曲編號參與AKB48官方郵件投票，選出Request Hour演唱曲序；團體公告把演出安排在SHIBUYA-AX四日，官方後發DVD目錄記有live影像與商品發售。這是歌曲／粉絲參與的團體事件，沒有新增個人成員故事。',
  event_date: '2009-01-18',
  known_since: null,
  kind: 'request_hour_fan_song_vote_and_four_day_live',
  source_ids: [source1Id, source2Id],
  claim_ids: [claim1Id, claim2Id],
  verification_status: 'A directly opened contemporaneous official blog supports the four-day schedule and ballot rules; a directly opened official product catalog supports a later DVD listing with live footage. The catalog is internally inconsistent about Disc 5. No ticketing rules, attendance number, vote counts, exact ranking, individual voting or viewer access is supported here.',
  actual_attendance: 'The official product catalog describes recorded live performances. No venue headcount, per-day attendance, ticketing process or specific individual attendance is established by these sources.',
  playability: 'research_only; a player may notice the song poll, prepare or revise a personal shortlist, submit no more than one fictional vote per day, ignore the poll or miss its deadline; afterward they may follow results or consider the listed DVD cost. No real email or personal data is submitted, no specific vote result or attendance is inferred, and no purchase or viewing is implemented.',
  scope_note: 'Event year is 2009; the official schedule covers Jan. 18–21. The ballot runs Nov. 24 18:00–Dec. 1 18:00 and limits a person to one vote per day; no total ballot count or result is added. The original post timestamp is not visible. The DVD page’s main paragraph says four live-day discs plus a backstage disc, but its Disc 5 item says “Live 5日目”; retain this inconsistency rather than asserting a fifth day. The project does not store the historical form’s requested personal fields.',
  status_timeline: [
    { status: 'four_day_event_and_song_vote_announced', date: null, source_ids: [source1Id], note: 'The original post timestamp is unavailable; its text says the schedule was announced at an NHK Hall concert and gives the ballot start as the next day, Nov. 24.' },
    { status: 'official_dvd_product_listed', date: '2009-04-23', source_ids: [source2Id], note: 'Official catalog release field; detailed Disc 5 description conflicts with the main product summary.' },
  ],
  related_event_ids: [],
};

const matrixRow = {
  id: matrixId,
  subject: '2009 Request Hour粉絲郵件選歌、SHIBUYA-AX四日live與DVD後看',
  year_range: 'ballot 2008-11-24–12-01 / scheduled live 2009-01-18–21 / DVD release 2009-04-23',
  claim_ids: [claim1Id, claim2Id],
  claim_source: 'data/research/2026-10-25-akb-milestones/claims.json',
  research_status: 'AKB官方同期Blog直接列四日SHIBUYA-AX預告、郵件投票期限、每人每日一票及歌曲編號清單；官方唱片目錄直接列DVD發售日與價格，但對Disc 5的概述和逐片標示互相矛盾。未查票務、中選／投票總數、到場人數或個人投票／觀看。',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: '可把投票意願、每日注意力、住處／行程、缺席或錯過截止與之後的記憶分開：玩家可投一首、每天最多一次、只追演出排名、完全不參與、或事後考慮DVD價格。不可假設每位玩家都知道投票、都能到東京、或官方郵件接受海外投票；不得以重複投票／課金作成功路徑，不偽造會員名單、當天參演者、觀眾數或排名。僅保留有來源的規則和官方商品目錄；Disc 5「製作特典／Live 5日目」異文待查。research-only，未連runtime／存檔／replay。',
  evidence: [
    `data/research/2026-10-25-akb-milestones/sources.json#${source1Id}`,
    `data/research/2026-10-25-akb-milestones/sources.json#${source2Id}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claim1Id}`,
    `data/research/2026-10-25-akb-milestones/claims.json#${claim2Id}`,
    `data/research/2026-10-25-akb-milestones/events.json#${eventId}`,
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: '新增2來源／2主張／1個group-only歌迷參與事件；0成員事件候選／人年／身份／日期事實。H310 research-only；完整人年分母仍unknown。',
};

const report = `# H310｜2009 Request Hour：每日選歌、四日會場與DVD後看\n\n## 核實到的歷史\n\n### 2008年末：選歌不是一次總投票\n\nAKB48同期Official Blog在「本日のNHKホールコンサート」宣布隔年1月18至21日於SHIBUYA-AX舉行Request Hour，並安排第二回歌曲投票。頁面說投票期是11月24日18:00至12月1日18:00，以電郵填歌曲編號；主旨和姓名、性別、年齡等正文欄位不可留白，每人每日一票，同日多封無效。貼文可讀內容沒有顯示原始發布時間，所以只保留「當日在NHK Hall公布」及後續投票窗口，不替它補上發布日；頁面亦沒有票務、投票總數或個別參與證據。\n\n### 2009年1月與4月：從會場到回看商品\n\n官方公告列出1月18–21日四日會場行程；官方唱片目錄後列4月23日發售、16,000円（未稅）及五片DVD。目錄概述寫「4枚4日分」live，加一片彩排／幕後與成員評論；但逐片清單又把Disc 5標成「Live 5日目 112min」。這是同一官方頁內部矛盾，本批保留原文異文，不自行判定真正片目，更不把它改寫成第五日演出。票價只是目錄標價，不是玩家實際購得或各地均有供應的證據。\n\n## 可供原創遭遇設計的素材（未實作）\n\n- 玩家可以把常聽的一首歌編號寫進便條，八天投票期中選擇某日寄出；亦可以投一票後忙於考試／輪班、漏掉其他日子。官方規則允許每日一票，故事不鼓勵同日重投或把票數當成愛的量度。\n- 有人只在地下偶像討論區看到「每天可投」的消息，午飯時想起來；有人已離東京很遠，對四日SHIBUYA-AX只追名次、不作赴場假設；有人直到後來才從DVD或朋友聊天發現某首歌當年排名。這些是玩家人生分支，不是被來源證實的真實個案。\n- 2009年4月的高價DVD可形成存錢、放棄或日後回看的選擇，但不可強制購買，也不預設角色能在海外買到。\n\n不收集遊戲玩家的真實姓名、性別、年齡去仿造歷史電郵；遊戲只模擬虛構選擇。現有證據未提供個人投票、當日會場cast／觀眾名單、售票規則、投票總數、實際結果或不同地域的收看／購買情況。\n\n## 入庫與驗收\n\n新增AKB15-S1353–S1354、AKB15-C1364–C1365及一個group-only事件；沒有新增成員候選、人年、身份或履歷日期事實。新增H310 matrix runtime gap，完整人年分母維持unknown。這批只補資料與玩法草稿，沒有接入runtime、存檔或舊版replay。\n`;

sources.push(source1, source2); claims.push(claim1, claim2); events.push(event); matrix.rows.push(matrixRow);
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
summary.latest_research_batch = 'H310';
summary.latest_research_batch_note = 'H310: the directly opened contemporaneous official blog gives Request Hour 2009 schedule and one-vote-per-day email ballot rules; a directly opened official product catalog lists a later four-day recording DVD and price but conflicts on Disc 5. One group-only event; no member-year or identity added. Research-only.';
summary.latest_batch = 'H310';
summary.latest_batch_note = 'H310: 2009 Request Hour vote and later DVD route; official poll rules, schedule and product listing, with the catalogue’s Disc 5 inconsistency preserved.';
summary.latest_research_batch_counts = {
  sources: 2, claims: 2, group_events_added: 1, group_events_updated: 0,
  member_event_candidates_added: 0, member_years_added: 0, identities_added: 0,
};
summary.research_validation_passed = 312;
summary.research_validation_failed = 0;
summary.research_validation_note = '312/312 PASS expected after H310; specified R15 research-data validator only, not simulation or browser playability.';
Object.assign(summary.member_year_coverage, {
  latest_batch_member_event_rows: 0,
  latest_batch_new_member_years: 0,
  latest_batch_new_member_year_names: [],
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_promoted: 0,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_completed_member_topics: 0,
  latest_batch_member_names: [],
  latest_batch_member_year_pairs: [],
  deduplicated_member_year_records_added: 0,
  source_member_event_candidate_rows: 3945,
});
// All current-corpus guards in the validator are intended to check the same live aggregate.
let validator = readFileSync(resolve(root, paths.validator), 'utf8');
for (const [before, after] of [
  ['historyMatrix.counts.rows===298', 'historyMatrix.counts.rows===299'],
  ['historyMatrix.counts.checks===297', 'historyMatrix.counts.checks===298'],
  ['historyMatrix.counts.gap===281', 'historyMatrix.counts.gap===282'],
  ['sources.length===1351', 'sources.length===1353'],
  ['claims.length===1363', 'claims.length===1365'],
  ['groupEvents.length===1066', 'groupEvents.length===1067'],
]) validator = validator.replaceAll(before, after);
if (validator.includes('historyMatrix.counts.rows===298') || validator.includes('sources.length===1351')) {
  throw new Error('Not all current aggregate assertions were updated.');
}
validator += `\ncheck('H310 preserves the official Request Hour ballot rules and DVD catalogue conflict as a group-only research gap', () => {\n const announcement=sources.find(x=>x.id==='AKB15-S1353'), dvd=sources.find(x=>x.id==='AKB15-S1354'), poll=claims.find(x=>x.id==='AKB15-C1364'), dvdClaim=claims.find(x=>x.id==='AKB15-C1365'), event=groupEvents.find(x=>x.id==='akb-2009-request-hour-best100-voting-and-shibuya-ax'), row=historyMatrix.rows.find(x=>x.id==='H310');\n const report=readFileSync(resolve(root,'docs/research/akb-2009-request-hour-voting-and-later-dvd-h310.md'),'utf8');\n requireValue(announcement?.url==='https://ameblo.jp/akihabara48/entry-10168737409.html'&&announcement?.source_level.includes('contemporaneous_official')&&announcement?.observed_via.includes('one vote per person per day')&&announcement?.observed_via.includes('170 song entries')&&announcement?.observed_via.includes('original post timestamp'),'H310 must retain the directly opened official ballot rules and missing timestamp');\n requireValue(dvd?.url==='https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=83'&&dvd?.observed_via.includes('¥16,000')&&dvd?.observed_via.includes('Live 5日目')&&dvd?.observed_via.includes('contradicting'),'H310 must preserve the official DVD listing and its unresolved Disc 5 conflict');\n requireValue(poll?.source_ids.join('|')==='AKB15-S1353'&&poll?.claim.includes('2009-01-18至21')&&poll?.claim.includes('每日最多一票')&&poll?.claim.includes('不支持個別玩家投票'),'H310 poll claim must keep rules, schedule and player access distinct');\n requireValue(dvdClaim?.source_ids.join('|')==='AKB15-S1354'&&dvdClaim?.claim.includes('2009-04-23')&&dvdClaim?.claim.includes('16,000円')&&dvdClaim?.claim.includes('保留目錄異文'),'H310 product claim must preserve price scope and catalog uncertainty');\n requireValue(event?.member_ids.length===0&&event?.member_names_ja.length===0&&event?.source_ids.join('|')==='AKB15-S1353|AKB15-S1354'&&event?.scope_note.includes('no total ballot count')&&event?.playability.includes('one fictional vote per day'),'H310 must remain a group-only event without invented voting outcomes or named performance cast');\n requireValue(row?.runtime_status==='gap'&&row?.runtime_verified===false&&row?.claim_ids.join('|')==='AKB15-C1364|AKB15-C1365'&&row?.acceptance_contract.includes('research-only'),'H310 matrix contract must be explicit and unimplemented');\n requireValue(report.includes('Disc 5')&&report.includes('每日一票')&&report.includes('沒有接入runtime'),'H310 report must state its source discrepancy and research-only status');\n requireValue(historyMatrix.counts.rows===299&&historyMatrix.counts.checks===298&&historyMatrix.counts.gap===282&&sources.length===1353&&claims.length===1365&&groupEvents.length===1067&&memberEvents.length===3945&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===3945&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H310 aggregate counts must add no member-year, identity, member candidate or date fact');\n});\n`;
writeFileSync(resolve(root, paths.validator), validator, 'utf8');
writeFileSync(resolve(root, paths.report), report, 'utf8');
writeJson(paths.sources, sources); writeJson(paths.claims, claims); writeJson(paths.events, events);
writeJson(paths.matrix, matrix); writeJson(paths.summary, summary);
console.log(JSON.stringify({ batch: 'H310', counts: { sources: sources.length, claims: claims.length, events: events.length, members: members.length, matrix: matrix.counts }, backup }, null, 2));
