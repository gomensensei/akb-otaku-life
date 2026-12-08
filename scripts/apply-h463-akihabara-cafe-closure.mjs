import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const P = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
  summary: 'output/r15-summary.json', matrix: 'config/qa/history-interaction-matrix.json',
  validator: 'scripts/validate-r15-research.mjs', inventory: 'SOURCE_INVENTORY.md',
  report: 'docs/research/akb-2019-akihabara-cafe-shop-closure-h463.md',
  readme: 'README.md', progress: 'PROGRESS.md', tasks: 'TASKS.md', index: 'RESEARCH_REPORT.md',
  handoff: 'CODEX_HANDOFF.md', debug: 'DEBUG_HANDOFF.md',
};
const backup = 'output/r15/backups/H463-2026-11-17-preapply';
const SOURCE = (i) => 'AKB15-S' + (1961 + i);
const CLAIM = (i) => 'AKB15-C' + (2051 + i);
const EVENT = 'akb-2019-akihabara-cafe-shop-announced-closure-and-last-day';
const readText = (p) => readFileSync(resolve(root, p), 'utf8');
const json = (p) => JSON.parse(readText(p));
const put = (p, value) => writeFileSync(resolve(root, p), JSON.stringify(value, null, 2) + '\n', 'utf8');
const text = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
const add = (array, value) => { if (!array.includes(value)) array.push(value); };

const sources = json(P.sources), claims = json(P.claims), events = json(P.events), members = json(P.members),
  coverage = json(P.coverage), roster = json(P.roster), summary = json(P.summary), matrix = json(P.matrix);
must(summary.latest_research_batch === 'H462' && summary.sources === 1958 && summary.claims === 2043 &&
  summary.group_event_research_rows === 1496 && summary.member_event_candidates === 5274 &&
  summary.research_validation_passed === 470 && summary.research_validation_failed === 0,
  'H463 requires the validated H462 baseline.');
must(coverage.members.length === 421 && coverage.member_years.length === 1272 &&
  roster.date_evidence.length === 3524 && matrix.counts.rows === 450 && matrix.counts.checks === 449 && matrix.counts.gap === 432,
  'H463 baseline indexes do not match.');
must(!matrix.rows.some((row) => row.id === 'H463') &&
  !sources.some((row) => [0, 1, 2, 3, 4].some((i) => row.id === SOURCE(i))) &&
  !claims.some((row) => [0, 1, 2, 3, 4].some((i) => row.id === CLAIM(i))) &&
  !events.some((row) => row.id === EVENT), 'H463 appears partially applied.');

if (!existsSync(resolve(root, backup))) {
  mkdirSync(resolve(root, backup), { recursive: true });
  for (const path of [...Object.values(P), 'output/r15/research-validation.json', 'output/r15/H462-validator.log']) {
    if (!existsSync(resolve(root, path))) continue;
    const target = resolve(root, backup, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(root, path), target);
  }
} else {
  must(existsSync(resolve(root, backup, P.sources)) && existsSync(resolve(root, backup, P.events)) &&
    existsSync(resolve(root, backup, P.validator)), 'H463 pre-apply backup exists but is incomplete.');
}

const urls = [
  'https://www.akb48.co.jp/news/detailpage/38527898',
  'https://www.akb48.co.jp/news/detailpage/39109495',
  'https://www.akb48.co.jp/news/?date=2019-12-31',
  'https://akiba-pc.watch.impress.co.jp/docs/wakiba/find/1219482.html',
  'https://akiba.keizai.biz/headline/4501/',
];
const sourceDefs = [
  ['AKB48官方：AKB48 CAFE&SHOP AKIHABARA及網店／Passport終止公告（搜尋索引存檔）', urls[0], '2019-11-18',
    'A_official_announcement_search_index_only_detail_page_returns_404',
    'Search-index snapshot reproduces the official 2019-11-18 notice: scheduled closure on 2019-12-31 because of JR Akihabara station-area redevelopment, the physical store plus online shop and Passport service ending the same day, about eight years since 2011-09-29, and relocation only under consideration. Direct detail-page open returned 404; contemporary local reporting corroborates the schedule.'],
  ['AKB48官方：最後營業日各區開放時間及閉店後退換貨期限', urls[1], '2019-12-20',
    'A_official_final_day_schedule_directly_opened',
    'Directly opened official notice specifies 2019-12-31 cafe/theater cafe 10:00–18:00 with 17:00 last order, takeaway 10:00–18:00 with coaster-menu service ending 17:30, shop 10:00–18:00 with final entry 17:50, and receipt-backed product inquiries through 2020-01-10.'],
  ['AKB48官方：2019-12-31新聞索引列出「閉店のご案内」', urls[2], '2019-12-31',
    'A_official_news_index_directly_opened_detail_page_returns_404',
    'Directly opened official dated news index lists a Cafe & Shop item titled 閉店のご案内 on 2019-12-31. Its linked detail page now returns 404; the index establishes that the notice was published, not an attendance count or a separate observed final transaction.'],
  ['AKIBA PC Hotline：年末閉店公告、線上商店及Passport同步終止', urls[3], '2019-11-19',
    'B_contemporaneous_local_technology_press_directly_opened',
    'Directly opened contemporary report says the station-front cafe/shop would close 2019-12-31, quotes the redevelopment reason, describes its cafe and merchandise areas, and reports online-shop and web-app termination based on the store notice.'],
  ['アキバ経済新聞：AKB48主題Cafe、劇場映像與限定商品空間', urls[4], '2019-11-22',
    'B_contemporaneous_Akihabara_local_press_directly_opened',
    'Directly opened local report describes the Akihabara official store, 2011 opening, cafe/shop uses, 136-inch concert/MV monitor, member signatures and doodles, member solo events, and the announced 2019-12-31 end date. These are a contemporary local description, not proof of every patron experience or a final-day special event.'],
];
const newSources = sourceDefs.map((row, index) => ({
  id: SOURCE(index), title: row[0], url: row[1], published_at: row[2],
  publication_date_status: index === 0 ? 'Date displayed in official search-index snapshot; linked detail page unavailable.' : 'Date shown by the directly opened official notice, official index or contemporaneous report.',
  retrieved_at: '2026-11-17', retrieval_status: row[3], source_level: row[3], observed_via: row[4],
  content_sensitivity: 'public_group_venue_closure_and_historical_fan_access_metadata',
  rights_status: 'Metadata and factual paraphrase only; no store photos, member signatures, videos, fan posts or copyrighted menu artwork copied.',
  claims: [],
}));
const newClaims = [
  {
    id: CLAIM(0),
    claim: 'AKB48’s official notice, dated 2019-11-18 and reproduced in the search index, announced that AKB48 CAFE&SHOP AKIHABARA would end business on 2019-12-31 because of redevelopment around JR Akihabara Station. The same notice said the online store and CAFE&SHOPS PASSPORT would end that date, the location had opened 2011-09-29, and relocation was only being considered. The direct notice URL now returns 404; contemporary reports corroborate the planned closure, not any successor location.',
    source_ids: [SOURCE(0), SOURCE(3), SOURCE(4)], event_date: '2019-12-31', known_since: '2019-11-18', date_precision: 'day',
    verification_status: 'official announcement preserved in search-index snapshot and corroborated by two directly opened contemporaneous reports; original detail link now 404',
    scope: 'Do not claim a confirmed move, a guaranteed successor shop, an individual fan response, or that all fans used the online store or Passport.',
  },
  {
    id: CLAIM(1),
    claim: 'アキバ経済新聞’s 2019-11-22 local description says the store opened in September 2011 and combined a cafe and goods shop; it describes a 136-inch screen showing concerts/MVs, cafe food and sweets, member signatures/doodles and member or concert-linked events. This describes the venue as reported before closure, not a verified final-day menu or a service every visitor used.',
    source_ids: [SOURCE(4)], event_date: '2019-11-22', known_since: '2019-11-22', date_precision: 'day',
    verification_status: 'directly opened contemporaneous local press report; venue features attributed to that report',
    scope: 'No attendee count, queue, exact final menu, or universal fan memory is established.',
  },
  {
    id: CLAIM(2),
    claim: 'AKB48’s directly opened 2019-12-20 official notice scheduled the 2019-12-31 last day: cafe/theater cafe 10:00–18:00 with last order at 17:00; takeaway 10:00–18:00 with coaster-menu service ending 17:30; shop 10:00–18:00 with final entry at 17:50. Product inquiries after closing required a purchase receipt and had a 2020-01-10 contact deadline.',
    source_ids: [SOURCE(1)], event_date: '2019-12-31', known_since: '2019-12-20', date_precision: 'day',
    verification_status: 'directly opened official schedule and post-closure product inquiry notice',
    scope: 'These are the published hours and service terms; they do not establish a particular player’s arrival, purchase, stock or complaint.',
  },
  {
    id: CLAIM(3),
    claim: 'The directly opened AKB48 official news index dated 2019-12-31 lists a Cafe & Shop item titled「閉店のご案内」. Its linked detail page currently returns 404. Together with the official 12-20 final-day schedule and the contemporaneous reports, this supports the planned end-of-business timeline; no final-day audience count or special farewell gathering is documented by these sources.',
    source_ids: [SOURCE(2), SOURCE(1), SOURCE(3)], event_date: '2019-12-31', known_since: '2019-12-31', date_precision: 'day',
    verification_status: 'official dated listing directly opened; linked closure record unavailable; the announcement and scheduled hours have contemporary corroboration',
    scope: 'Do not infer crowd size, emotional consensus, final customer, or a public farewell event.',
  },
  {
    id: CLAIM(4),
    claim: 'The official announcement snapshot and AKIBA PC Hotline report state that the physical cafe/shop, AKB48 CAFE&SHOPS ONLINE, and CAFE&SHOPS PASSPORT were all scheduled to end on 2019-12-31. Overseas shipping eligibility, account access by any player, and whether a particular fan used either digital service remain unknown.',
    source_ids: [SOURCE(0), SOURCE(3)], event_date: '2019-12-31', known_since: '2019-11-18', date_precision: 'day',
    verification_status: 'official announcement search-index snapshot with detail URL 404, independently paraphrased by contemporaneous local tech press',
    scope: 'Do not treat the digital service ending as proof of individual use, overseas eligibility, order completion or refund eligibility.',
  },
];
for (const claim of newClaims) for (const sourceId of claim.source_ids) {
  const source = newSources.find((row) => row.id === sourceId);
  must(source, 'H463 claim references a source outside the batch.');
  add(source.claims, claim.id);
}
sources.push(...newSources); claims.push(...newClaims);

const event = {
  id: EVENT, event_date: '2019-12-31', known_since: '2019-11-18',
  title: 'AKB48 CAFE&SHOP AKIHABARA：結業公告、最後營業日與遠端入口一併消失',
  kind: 'official_fan_venue_shop_and_digital_service_closure',
  member_ids: [], member_names_ja: [], member_names_scope: 'No named member performance or individual member event is claimed.',
  source_ids: newSources.map((source) => source.id), claim_ids: newClaims.map((claim) => claim.id),
  verification_status: 'official final-day hours and dated closure-notice index directly opened; full announcement detail URL currently 404 and is corroborated by two contemporaneous local reports',
  actual_attendance: 'No final-day visitor count or individual patron outcome is reported by these records.',
  playability: 'research_only; a Tokyo-area player may learn of the closure and fit an earlier visit around school, work, family, travel and money; a remote player may follow the announced online route only if eligible; anyone may miss, opt out, keep an old receipt for the stated support window, or encounter the closure later as history. No fare, menu cost, crowd, stock, member response or private fan feeling is inferred.',
  scope_note: 'Keep 2019-11-18 announcement, 2019-12-20 last-day schedule, 2019-12-31 official index listing, physical venue, online shop and Passport routes separate. A future relocation was only under consideration; no successor address/date is known. This is not documented as a final-day fan gathering or member farewell event.',
  access: {
    venue: 'AKB48 CAFE&SHOP AKIHABARA（東京都千代田区神田花岡町1-1；JR秋葉原駅前）',
    announcement_date: '2019-11-18',
    announced_reason: 'Redevelopment plan for shops around JR Akihabara Station, as reported in the official notice and contemporaneous local press.',
    planned_last_business_date: '2019-12-31',
    historical_opening_date: '2011-09-29',
    final_day_hours: {
      cafe_and_theater_cafe: '10:00–18:00', cafe_last_order: '17:00',
      takeaway: '10:00–18:00', coaster_menu_service_ends: '17:30',
      shop: '10:00–18:00', shop_final_entry: '17:50',
    },
    after_closure_product_support: { contact_deadline: '2020-01-10', receipt_required: true, source: 'official 2019-12-20 notice' },
    scheduled_digital_endpoints: ['AKB48 CAFE&SHOPS ONLINE', 'AKB48 CAFE&SHOPS PASSPORT'],
    digital_service_end_date: '2019-12-31', overseas_access_or_shipping: 'unknown',
    relocation: 'Reported only as under consideration; no confirmed successor location or reopening date.',
    local_venue_features_reported: ['136-inch monitor with concerts/MVs', 'cafe food and sweets', 'reported member signatures/doodles', 'member solo and group-linked events'],
    closure_notice_link_status: 'official 2019-12-31 index directly lists 閉店のご案内; linked detail currently returns 404',
    missing_outcomes: ['individual player visit or purchase', 'menu/merchandise availability on final day', 'queue or crowd level', 'final visitor count', 'special farewell gathering', 'replacement store opening'],
  },
};
must(!events.some((row) => row.id === EVENT), 'H463 event ID already exists.');
events.push(event);

const matrixRow = {
  id: 'H463', subject: 'AKB48 CAFE&SHOP AKIHABARA：年末閉店、最後營業時間與線上服務終止',
  year_range: '2019-11-18 to 2020-01-10', claim_ids: newClaims.map((claim) => claim.id), claim_source: P.claims,
  research_status: 'Five sources / five claims / one group-level fan venue and service closure record. The official closure detail URL returns 404, but official announcement and index snapshots remain discoverable and are corroborated by two contemporaneous local reports; final-day hours and receipt-backed inquiry deadline are directly readable in an official notice. Zero member rows, identities, person-years or date-presence facts. Research-only.',
  runtime_status: 'gap', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Model closure announcement date, location, last-day cutoffs, work/family/travel constraints, optional earlier visit, digital routes scheduled to close, later discovery and receipt-based support as separate access/echo conditions. Preserve no visit, no purchase, no travel, early visit, remote awareness and later archival discovery. Never guarantee a final-day visit, menu/stock, overseas shipping, farewell event, crowd or move to a replacement shop. No member relationship or grief is imposed. Research-only; runtime/save/replay/frozen v0.11 unchanged.',
  evidence: [...newSources.map((source) => P.sources + '#' + source.id), P.events + '#' + EVENT],
  note: 'Unknown: final-day traffic and stock, personal visit or spending, overseas digital eligibility, individual account/order history, a replacement shop, and any special last-day gathering. Official Nov 18 closure article and Dec 31 detail link currently return 404; the dated official index, Dec 20 official hours and contemporary local reports remain available.',
};
matrix.rows.unshift(matrixRow);
matrix.counts.rows++; matrix.counts.checks++; matrix.counts.gap++;
matrix.counts.runtime_verified_contracts = 0; matrix.counts.fully_verified_contracts = 0;

let validator = readText(P.validator);
const priorAllowLists = validator.match(/'H462'\]/g) || [];
must(priorAllowLists.length > 0, 'H463 could not find the H462 allowlists.');
validator = validator.replaceAll("'H462']", "'H462','H463']");
const h463Check = [
  "check('H463 separates the Akihabara Cafe&Shop closure announcement, official last-day hours, online routes and archival limits',()=>{",
  " const e=groupEvents.find(x=>x.id==='" + EVENT + "'),row=historyMatrix.rows.find(x=>x.id==='H463'),ss=['AKB15-S1961','AKB15-S1962','AKB15-S1963','AKB15-S1964','AKB15-S1965'],cs=['AKB15-C2051','AKB15-C2052','AKB15-C2053','AKB15-C2054','AKB15-C2055'],report=readFileSync(resolve(root,'" + P.report + "'),'utf8');",
  " requireValue(ss.every(id=>sourceIds.has(id))&&cs.every(id=>claimIds.has(id))&&e.source_ids.length===5&&e.claim_ids.length===5&&e.member_ids.length===0&&e.member_names_ja.length===0,'H463 must connect five sources and claims to one group-only closure without inventing a member event.');",
  " requireValue(e.event_date==='2019-12-31'&&e.known_since==='2019-11-18'&&e.access.venue.includes('神田花岡町')&&e.access.planned_last_business_date==='2019-12-31'&&e.access.final_day_hours.cafe_last_order==='17:00'&&e.access.final_day_hours.coaster_menu_service_ends==='17:30'&&e.access.final_day_hours.shop_final_entry==='17:50'&&e.access.after_closure_product_support.contact_deadline==='2020-01-10','H463 must preserve announcement, last-day hours and post-closure support deadline.');",
  " requireValue(e.access.scheduled_digital_endpoints.join('|')==='AKB48 CAFE&SHOPS ONLINE|AKB48 CAFE&SHOPS PASSPORT'&&e.access.digital_service_end_date==='2019-12-31'&&e.access.overseas_access_or_shipping==='unknown'&&e.access.relocation.includes('under consideration')&&e.access.closure_notice_link_status.includes('404')&&e.actual_attendance.includes('No final-day visitor count'),'H463 must keep digital-service and successor unknowns, attributed closure evidence and attendance gaps explicit.');",
  " requireValue(row.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&researchSummary.h463_runtime_changed===false&&researchSummary.latest_batch_runtime_changed===false&&report.includes('research-only')&&coverageRaw.members.length===421&&coverageRaw.member_years.length===1272&&memberRosterRegister.date_evidence.length===3524&&!memberEvents.some(x=>x.id.includes('h463')),'H463 remains research-only, creates no member facts and leaves runtime/save/replay/frozen v0.11 unchanged.');",
  "});",
].join('\n');
const marker = '\nconst result = {';
must(validator.lastIndexOf(marker) !== -1, 'H463 validator insertion point missing.');
validator = validator.slice(0, validator.lastIndexOf(marker)) + '\n' + h463Check + '\n' + validator.slice(validator.lastIndexOf(marker) + 1);

const report = [
  '# H463｜AKB48 CAFE&SHOP AKIHABARA結業：最後營業日與遠端入口', '',
  '## 史實與來源限制', '',
  '- AKB48官方2019年11月18日公告的搜尋索引快照寫明，JR秋葉原站周邊店舖更新計劃下，AKB48 CAFE&SHOP AKIHABARA預定於12月31日結束營業；線上商店與CAFE&SHOPS PASSPORT亦預定同日終止。公告稱店舖於2011年9月29日開幕、搬遷仍在考慮中。原公告詳頁目前直連404；公告日期及安排另有同期當地媒體報道支持，未把搜尋索引當成可直接讀取的完整網頁。',
  '- AKB48官方2019年12月20日公告可直接閱讀最後一天時間：咖啡區／劇場咖啡10:00–18:00、最後點餐17:00；外帶10:00–18:00，附杯墊菜單17:30結束；商店10:00–18:00、17:50最後入店。閉店後商品查詢要保留購買收據，並於2020年1月10日前聯絡。這是公布的營業時段，不能推定玩家趕到、買到或店內存貨情況。',
  '- AKB48官方12月31日新聞索引列有「閉店のご案内」，但連結的閉店詳頁目前也返回404。這與已公布的最終營業安排相符；沒有可用來源證明當日人流、最後一位客人、紀念聚會或特別送別演出。',
  '- 2019年11月同期的アキバ経済新聞描述店內的大型136吋螢幕、餐飲、商品區、成員簽名／塗鴉，以及個人活動等用途。這是店舖過往用途的媒體描述，並非每位粉絲都曾體驗，也不是最後一天的活動清單。',
  '', '## 玩家遭遇草稿（未接入runtime）', '',
  '### 「年末前，還趕不趕得上去一次？」', '',
  '2019年11月18日，玩家從新聞得知熟悉的秋葉原據點將在年底結束營業。東京通勤者可能把一次下班後行程改到較早日期；最後一天店舖18:00關門，17:50已停止入店，所以晚班者不能只靠「下班後過去」就保證趕上。外地或海外玩家可以安排旅程、放棄這趟交通，或只記下消息；旅費、假期和家庭安排會影響可行選項。',
  '', '### 到不了實體店，網上入口也有自己的截止日', '',
  '公告把實體Cafe&Shop、AKB48 CAFE&SHOPS ONLINE及Passport列為同日終止。玩家可以在仍可使用的期間查詢購物或服務，也可以完全沒用過這些入口。海外配送、帳戶資格、訂單或個別玩家能否完成操作均未證實，事件不會保證海外粉絲曾經使用。',
  '', '### 一個地方可以是歌、食物、螢幕與例行路線的交會點', '',
  '同期當地報道記錄大型螢幕播放演唱會／MV、咖啡餐點、商品、成員簽名與店內活動。玩家若真的曾到訪，回顧可以連到自己的行程與當時生活階段；沒到訪的人仍可由新聞、朋友行程或多年後的歷史索引認識它。可寫成懷念，也可淡然略過，不能替所有粉絲指定同一種情緒。',
  '', '### 結業後，記憶之外還留下一個實際期限', '',
  '如果玩家曾在店內購物，收據在2020年1月10日前仍有售後聯絡用途。這是小而實際的延後回響：保留收據、及時查詢或沒有售後需要，會因先前是否購物而異；它不代表結業後仍可進店，也不把消費當成應援成就。',
  '', '### 可形成的玩家分支', '',
  '- 早些日子安排最後一次順路到訪，留下「這次真的有回去」的個人行程記錄；是否點餐或購物是分開選擇。',
  '- 因工作、距離、旅費或家庭責任不去；保留預算與休息，之後從新聞得知結業。',
  '- 在網上公告出現時才第一次認識這個地方；可以查它過往用途，也可以不把它當自己的回憶。',
  '- 曾購物者在售後期限前處理收據；未曾購物者不會被要求完成這條支線。',
  '', '不設定「全體粉絲哀悼」或閉店當日特別聚會，也不承諾搬遷一定成事。玩家能否參與依地點、時間、工作、假期、家庭和財務而定；錯過與不參與都是完整分支。',
  '', '## 成員索引與驗收', '',
  '- 新增5來源／5主張／1筆群體層級店舖結業紀錄；0成員工作列／身份／人年／日期presence。',
  '- `node scripts/validate-r15-research.mjs`：套用後待跑；只驗研究資料與凍結v0.11完整性，不代表runtime或實玩。',
  '- research-only；runtime／存檔／replay／凍結v0.11未改；沒有build或遊戲／瀏覽器測試。',
  '', '## 來源', '', ...urls.map((url, i) => '- AKB15-S' + (1961 + i) + '：' + url),
].join('\n');

const totals = {
  sources: sources.length, claims: claims.length, groups: events.length, members: members.length,
  identities: coverage.members.length, years: coverage.member_years.length, dates: roster.date_evidence.length,
  matrixRows: matrix.counts.rows, matrixChecks: matrix.counts.checks, matrixGaps: matrix.counts.gap,
};
const progressBlock = [
  '## H463｜AKB48 CAFE&SHOP AKIHABARA結業：最後營業日與遠端入口（資料已寫入，驗收待跑）', '',
  '- 新增5來源／5主張／1筆群體層級結業紀錄；0成員列／身份／人年／日期presence。分開11月公告、官方最後日時間、線上商店與Passport終止、官方日期索引及媒體描述。',
  '- 官方11/18及12/31詳頁目前直連404；分別由官方索引快照／公告內容及同期媒體佐證；12/20最後營業時段可直接讀取。沒有閉店人流或送別活動證據。',
  '- 總庫：' + totals.sources + '來源／' + totals.claims + '主張／' + totals.groups + '群體事件／' + totals.members + '成員候選；' + totals.identities + '身份／' + totals.years + '已知人年（分母unknown）／' + totals.dates + '日期；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap。研究驗收待跑；research-only。',
  '- 下一步：沿時間線挑選未重複的地域、媒體或粉絲生活入口；詳見[H463研究稿](' + P.report + ')。',
].join('\n');
const prepend = (path, block) => {
  const original = readText(path), eol = original.includes('\r\n') ? '\r\n' : '\n';
  text(path, block.replace(/\n/g, eol) + eol + eol + original);
};

text(P.report, report + '\n');
prepend(P.progress, progressBlock); prepend(P.tasks, progressBlock);
prepend(P.readme, '# H463研究進度｜秋葉原AKB48 CAFE&SHOP年末結業\n\n' +
  '5 sources / 5 claims / 1 group venue closure; 0 member rows, identities, point-years or date facts. ' +
  totals.sources + ' / ' + totals.claims + ' / ' + totals.groups + ' / ' + totals.members + '; ' + totals.identities +
  ' identities / ' + totals.years + ' known point-years (denominator unknown) / ' + totals.dates + ' date facts; matrix ' +
  totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap. Research-only; validator pending.');
prepend(P.index, '## H463｜AKB48 CAFE&SHOP AKIHABARA年末結業與線上入口終止（驗收待跑）\n\n' +
  '- 新增5來源／5主張／1群體層級結業紀錄；官方最後日明確公告時段及售後收據期限，公告與閉店詳頁目前直連404，由官方索引快照、同期媒體支持；0成員列／人年。總庫' +
  totals.sources + '／' + totals.claims + '／' + totals.groups + '／' + totals.members + '；矩陣' + totals.matrixRows + '／' + totals.matrixChecks + '／' + totals.matrixGaps + ' gap；research-only，驗收待跑。詳見[H463研究稿](' + P.report + ')。');

const inventory = readText(P.inventory);
text(P.inventory, [
  '## H463來源｜AKB48 CAFE&SHOP AKIHABARA結業（AKB15-S1961–S1965）', '',
  '| ID | 來源 | URL | 層級與限制 |', '|---|---|---|---|',
  '| AKB15-S1961 | AKB48官方11月18日閉店公告搜尋索引 | ' + urls[0] + ' | A；快照可讀、詳頁直連404；同期媒體佐證。 |',
  '| AKB15-S1962 | AKB48官方12月20日年末營業時間 | ' + urls[1] + ' | A；直接確認12/31時段及收據售後期限。 |',
  '| AKB15-S1963 | AKB48官方12月31日新聞索引 | ' + urls[2] + ' | A；索引列閉店通知，通知詳頁直連404。 |',
  '| AKB15-S1964 | AKIBA PC Hotline同期報道 | ' + urls[3] + ' | B；直接讀取，轉述官方公告及線上服務同步結束。 |',
  '| AKB15-S1965 | アキバ経済新聞同期地方報道 | ' + urls[4] + ' | B；直接讀取，具體描寫店舖用途；不代表所有顧客體驗。 |',
].join('\n') + '\n\n' + inventory);

let handoff = readText(P.handoff);
handoff = handoff.replace(/^## Latest checkpoint — H462[^\r\n]*/m, '## Latest checkpoint — H463 (research applied; validator pending)');
handoff = handoff.replace(/^## Latest checkpoint — H463[^\r\n]*\r?\n/m,
  '## Latest checkpoint — H463 (research applied; validator pending)\n- Backup: ' + backup + '.\n' +
  '- Sources S1961–S1965 / claims C2051–C2055; one group-only closure record; zero member rows, identities, point-years or date facts.\n' +
  '- Totals: ' + totals.sources + ' sources / ' + totals.claims + ' claims / ' + totals.groups + ' group rows / ' + totals.members + ' member candidates; ' + totals.identities + ' identities / ' + totals.years + ' point-years (denominator unknown) / ' + totals.dates + ' dates; matrix ' + totals.matrixRows + ' / ' + totals.matrixChecks + ' / ' + totals.matrixGaps + ' gap.\n' +
  '- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H462 (validated 470/470)\n');
text(P.handoff, handoff);
let debug = readText(P.debug);
debug = debug.replace(/^## Current checkpoint — H462[^\r\n]*/m, '## Current checkpoint — H463 (research applied; validator pending)');
debug = debug.replace(/^## Current checkpoint — H463[^\r\n]*\r?\n/m,
  '## Current checkpoint — H463 (research applied; validator pending)\n- Backup: ' + backup + '.\n' +
  '- S1961–S1965 / C2051–C2055; one group-only closure record; zero member facts or identities.\n' +
  '- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Previous checkpoint — H462 (validated 470/470)\n');
text(P.debug, debug);

Object.assign(summary, {
  latest_research_batch: 'H463', latest_batch: 'H463', latest_batch_runtime_changed: false,
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length,
  member_event_candidates: members.length, known_verified_member_year_records: coverage.member_years.length,
  member_date_evidence_facts: roster.date_evidence.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  latest_research_validator_result: { command: 'node scripts/validate-r15-research.mjs', passed: null, failed: null, scope: 'pending H463 research-data and frozen-v0.11 integrity; not gameplay' },
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'Pending H463; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PENDING', passed: null, failed: null, artifact: 'output/r15/research-validation.json' },
  latest_batch_counts: { sources: 5, claims: 5, group_events_added: 1, group_events_updated: 0,
    member_event_rows_added: 0, member_event_candidates_added: 0, member_event_candidates_counted: 0,
    member_years_added: 0, member_years_updated: 0, identities_added: 0, date_presence_facts_added: 0,
    scheduled_only_member_candidates: 0, identity_unresolved_name_only_candidates: 0,
    date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0 },
  latest_batch_member_event_rows: 0, latest_batch_new_member_years: 0, latest_batch_new_member_year_names: [],
  latest_batch_existing_member_rows_enriched: 0, latest_batch_existing_group_events_enriched: 0,
  latest_batch_existing_group_events_linked: 0, latest_batch_provisional_member_identities_added: 0,
  latest_batch_sources_added: 5, latest_batch_claims_added: 5, latest_batch_group_events_added: 1,
  latest_batch_group_events_updated: 0, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: 0, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_event_rows_promoted: 0, latest_batch_new_member_years_added: 0,
  latest_batch_member_names: [], latest_batch_scoped_count_records_added: 0,
  latest_batch_member_years_added: 0, latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: 0, latest_batch_member_year_pairs: [],
  latest_batch_member_event_candidates_added: 0, latest_batch_member_event_candidates_updated: 0,
  latest_batch_topic_counts: {}, latest_batch_topic_counts_by_member: {},
  latest_batch_date_presence_facts_added: 0, latest_batch_date_evidence_facts_added: 0,
  latest_batch_date_evidence_rows_added: 0, latest_batch_identities_added: 0,
  latest_batch_member_event_candidates_counted: 0, latest_batch_member_years_updated: 0,
  latest_batch_member_year_names_updated: [], latest_batch_member_year_names: [],
  latest_batch_member_year_names_added: [], latest_batch_member_event_candidates_count: 0,
  latest_batch_member_names_updated: '', latest_batch_member_year_coverage_transitions: 0,
  latest_batch_non_counted_selection_candidates: 0, latest_batch_identity_unresolved_name_only_candidates: 0,
  latest_batch_identity_unresolved_names: [],
  latest_batch_runtime_changes: 0, latest_batch_runtime_changed: false,
  latest_batch_source_note: 'Five source records: official closure announcement search snapshot, directly opened official final-day hours, official dated index, AKIBA PC Hotline report and Akihabara local report.',
  latest_batch_note: 'H463 maps the announced Akihabara fan venue closure to the exact last-day hours, online/Passport termination, receipt-backed support deadline and later archival encounter. It creates no member row and claims no fan attendance, emotion, or farewell gathering.',
  h463_runtime_changed: false, h463_sources_added: 5, h463_claims_added: 5, h463_group_events_added: 1,
  h463_member_rows_added: 0, h463_identities_added: 0, h463_point_years_added: 0, h463_date_facts_added: 0,
});

put(P.sources, sources); put(P.claims, claims); put(P.events, events); put(P.members, members);
put(P.coverage, coverage); put(P.roster, roster); put(P.summary, summary); put(P.matrix, matrix);
text(P.validator, validator);
console.log(JSON.stringify({ batch: 'H463', sources: 5, claims: 5, groupEventsAdded: 1,
  memberRowsAdded: 0, identitiesAdded: 0, pointYearsAdded: 0, dateFactsAdded: 0, totals,
}, null, 2));
