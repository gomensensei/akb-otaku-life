import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const corpus = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const files = {
  sources: `${corpus}/sources.json`, claims: `${corpus}/claims.json`, events: `${corpus}/events.json`, memberEvents: `${corpus}/member-events.json`,
  coverage: `${chronology}/member-year-coverage.json`, roster: `${chronology}/member-roster-register.json`,
  matrix: 'config/qa/history-interaction-matrix.json', summary: 'output/r15-summary.json', validator: 'scripts/validate-r15-research.mjs',
};
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(path.resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const data = Object.fromEntries(Object.entries(files).filter(([key]) => key !== 'validator').map(([key, file]) => [key, read(file)]));
const assert = (condition, message) => { if (!condition) throw new Error(message); };

assert(data.sources.length === 1426 && data.claims.length === 1432 && data.events.length === 1092 && data.memberEvents.length === 4080, 'H342 corpus baseline changed; reconcile before applying.');
assert(data.coverage.counts.unique_member_identity_records === 421 && data.coverage.counts.known_verified_member_year_records === 991 && data.coverage.counts.verified_member_year_denominator === null && data.roster.counts.member_date_evidence_facts === 2625, 'H342 chronology baseline changed.');
assert(data.matrix.counts.rows === 329 && data.matrix.counts.checks === 328 && data.matrix.counts.gap === 312 && data.summary.latest_research_batch === 'H341' && data.summary.research_validation_passed === 345 && data.summary.research_validation_failed === 0, 'H342 requires the passed H341 baseline.');

const ids = {
  sources: ['AKB15-S1428', 'AKB15-S1429', 'AKB15-S1430', 'AKB15-S1431'],
  claims: ['AKB15-C1433', 'AKB15-C1434', 'AKB15-C1435', 'AKB15-C1436', 'AKB15-C1437'],
  events: ['akb-2010-hong-kong-official-shop-grand-opening', 'akb-2011-hong-kong-shop-fan-performance-award'],
  topics: ['akb_2010_hong_kong_shop_opening_shared_member_presence', 'akb_2011_hong_kong_shop_fan_performance_award_miyazawa'],
  matrix: 'H342',
};
const urls = [
  'https://www.recordchina.co.jp/b46414-s0-c70-d0000.html',
  'https://dw-media.tkww.hk/epaper/tkp/20101025/C10_Screen.pdf',
  'https://www.akb48.co.jp/news/detailpage/5086',
  'https://chanois.jp/products_achivement01.html',
];
assert(!data.sources.some((row) => ids.sources.includes(row.id) || urls.includes(row.url)), 'H342 source ID or URL already exists.');
assert(!data.claims.some((row) => ids.claims.includes(row.id)) && !data.events.some((row) => ids.events.includes(row.id)) && !data.matrix.rows.some((row) => row.id === ids.matrix), 'H342 claim, event or matrix ID already exists.');
assert(!data.memberEvents.some((row) => ids.topics.includes(row.topic_group)), 'H342 member topic already exists.');

const names2010 = [
  { name: '北原里英', slug: 'kitahara-rie' },
  { name: '指原莉乃', slug: 'sashihara-rino' },
  { name: '倉持明日香', slug: 'kuramochi-asuka' },
];
const memberSpecs = [
  ...names2010.map((row) => ({ ...row, yearNumber: 2010, date: '2010-10-24', event: ids.events[0], topic: ids.topics[0], claim: ids.claims[1],
    kind: 'named_member_attendance_at_hong_kong_official_shop_opening_ceremony',
    role: 'Contemporaneous Hong Kong reports name this member among the three AKB48 members attending the official-shop opening ceremony. This point-presence fact does not establish a solo performance, a full handshake roster, or an individual exchange with any player.' })),
  { name: '宮澤佐江', slug: 'miyazawa-sae', yearNumber: 2011, date: '2011-01-29', event: ids.events[1], topic: ids.topics[1], claim: ids.claims[4],
    kind: 'named_member_participation_as_judge_at_hong_kong_fan_performance_event',
    role: 'The official Hong Kong report says Miyazawa joined a local fan event and served as a judge for the first AKB48 Performance Award, where seven selected acts performed. This records public work only; it does not establish a private response to an individual fan.' },
];
const cast = memberSpecs.map((row) => {
  const identity = data.coverage.members.find((candidate) => candidate.name_ja === row.name);
  const year = identity && data.coverage.member_years.find((candidate) => candidate.member_id === identity.id && candidate.year === row.yearNumber);
  assert(identity && year && !year.counted_topic_ids.includes(row.topic), `H342 requires an uncounted canonical ${row.yearNumber} topic for ${row.name}.`);
  assert(!identity.membership_intervals_verified.some((fact) => fact.activity_presence_at === row.date && fact.source_ids.some((id) => ids.sources.includes(id))), `H342 point presence already exists for ${row.name}.`);
  return { ...row, identity, year };
});

const sourceRows = [
  {
    id: ids.sources[0], title: 'Record China：香港AKB48官方店開幕及三名成員出席', url: urls[0], published_at: '2010-10-26',
    publication_date_status: 'Record China page displays 2010-10-26 00:23.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_press_reprint_attributed_to_wen_weipo_directly_opened',
    observed_via: 'Directly opened Japanese-language article published 2010-10-26. The article explicitly attributes its report to Wen Wei Po (文匯報); it says the 2010-10-24 official-shop opening ceremony was attended by 北原里英, 指原莉乃 and 倉持明日香, followed by a handshake event, and reports about 400 local fans. This is a translated/reprinted press account, not an independent second source from the cited newspaper and not an audited attendance count.',
    content_sensitivity: 'Public group event and attributed crowd reporting; no private fan identity copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ids.claims.slice(0, 3),
    retrieval_status: 'Article body directly opened. Its explicit Wen Wei Po attribution is retained; the reported approximate fan count and press incident are not treated as audited or independently established.',
  },
  {
    id: ids.sources[1], title: '大公報：AKB48香港專門店揭幕與現場報道', url: urls[1], published_at: '2010-10-25',
    publication_date_status: 'The e-paper page is dated Monday 2010-10-25.', retrieved_at: '2026-11-16',
    source_level: 'B_contemporaneous_hong_kong_newspaper_page_directly_opened',
    observed_via: 'Directly opened one-page PDF of 大公報 C10 dated 2010-10-25. It names 北原里英, 指原莉乃 and 倉持明日香 at the prior day’s opening; reports a delay of more than 30 minutes, a Chinese-style ceremony and a separate media-access dispute. It says organizers issued 600 passes and estimates around 400 onlookers. These are this newspaper’s attributed observations; pass count is not attendance and crowd estimate is not an audited total.',
    content_sensitivity: 'Public event operations and a reported press dispute; keep attribution and do not turn the dispute into an allegation about a named private individual.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0], ids.claims[1], ids.claims[2]],
    retrieval_status: 'Direct PDF opened and read. Its 600 distributed passes and estimate of about 400 onlookers remain distinct from the Wen Wei Po-derived estimate of about 400 local handshake fans.',
  },
  {
    id: ids.sources[2], title: 'AKB48官方香港報告：西九龍中心店與粉絲表演活動', url: urls[2], published_at: '2011-01-30',
    publication_date_status: 'Official AKB48 page displays 2011-01-30; it identifies an in-shop event on Jan 28 and describes a following-day event in the report chronology.',
    retrieved_at: '2026-11-16', source_level: 'A_official_contemporaneous_staff_report_directly_opened',
    observed_via: 'Directly opened AKB48 official report dated 2011-01-30. It places the OFFICIAL SHOP on the sixth floor of Dragon Centre (西九龍中心), describes a Jan 28 visit/event and the following day’s local-fan exchange, and says 宮澤佐江 joined the first AKB48 Performance Award as a judge. It reports seven selected fan acts. The page is a staff-authored promotional event report, not an independent audience survey or a complete record of fan applications.',
    content_sensitivity: 'Public official-shop and fan event; no individual fan identity copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[3], ids.claims[4]],
    retrieval_status: 'Official article directly opened and read. The shop location and seven performing acts are stated; application volume, selection odds, individual participant names and fan attendance total are not supplied.',
  },
  {
    id: ids.sources[3], title: '株式会社シャノワ：AKB48香港・台湾官方店合作回顧', url: urls[3], published_at: null,
    publication_date_status: 'The corporate case page has no visible publication date; its stated period is 2010–2015.', retrieved_at: '2026-11-16',
    source_level: 'C_corporate_retrospective_directly_opened',
    observed_via: 'Directly opened company case page. It labels the Hong Kong/Taiwan shop project as 2010–2015 and says the Hong Kong shop opened in October 2010; it retrospectively describes merchandise planning/sales, handshake and mini-concert events, and fan-club operation. No underlying contract, event-by-event ledger, sales figures or audience totals are supplied.',
    content_sensitivity: 'Corporate project retrospective; retain the company’s own account and do not use its promotional impact language as measured reach.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.claims[0], ids.claims[3]],
    retrieval_status: 'Corporate retrospective directly opened. It supports the stated month and project functions but does not independently establish the exact grand-opening ceremony or quantify fan growth.',
  },
];

const claimRows = [
  {
    id: ids.claims[0], claim: 'AKB48於2010-10-21公告香港官方店預定10月24日grand open，並作為澳門演唱會售票通路之一；10月25日香港報紙與10月26日轉載文報告前一日舉行揭幕典禮，企業回顧亦稱香港店在2010年10月開業。事前公告、同期完成報道及事後月份回顧相互分層，不把報道中的試業傳聞或未讀取頁面另行升格。',
    source_ids: ['AKB15-S1406', ids.sources[0], ids.sources[1], ids.sources[3]], event_date: '2010-10-24', known_since: '2010-10-21', date_precision: 'The official notice gives the planned grand-opening date; contemporaneous reports published Oct 25–26 describe the ceremony as held on Oct 24.',
    verification_status: 'Official advance notice plus two contemporaneous Hong Kong reports support the planned and reported completed ceremony; the company retrospective supports only an October 2010 opening month.',
    scope: 'Do not infer that the shop’s soft-opening date was Oct 20: the local report page was not retrieved in this batch. The notice confirms the shop as a Macau-ticket outlet but not a buyer’s eligibility, purchase, travel, or admission. The retrospective does not supply sales or audience metrics.',
  },
  {
    id: ids.claims[1], claim: '兩份香港同期報道都把北原里英、指原莉乃、倉持明日香列為2010-10-24香港官方店揭幕活動出席成員。報道另稱其後有握手會，但本claim只確認三人被報道出席揭幕活動，不推成完整握手名單、逐人成員工作內容或玩家與成員的個別互動。',
    source_ids: [ids.sources[0], ids.sources[1]], event_date: '2010-10-24', known_since: '2010-10-25', date_precision: 'Day-level event date from the contemporaneous Hong Kong reports.',
    verification_status: 'Three members are individually named at the ceremony by two contemporaneous reports; no individual fan interaction is documented.',
    scope: 'The Record China text says its report is from Wen Wei Po; do not count the translated/reprinted text as independent corroboration. The separate Ta Kung Pao report is contemporaneous press evidence, not a complete official cast list.',
  },
  {
    id: ids.claims[2], claim: '兩份報道對現場分別提供不同口徑：大公報稱主辦方派發600個籌、約400人圍觀，並報揭幕禮較原定下午3時延後逾半小時；Record China轉述文匯報稱握手會約有400名本地粉絲。籌券、圍觀估算及握手會粉絲估算是不同指標，不合併為總人數或參加率；新聞亦提及媒體接觸爭議，但不把爭議改寫成可玩指控。',
    source_ids: [ids.sources[0], ids.sources[1]], event_date: '2010-10-24', known_since: '2010-10-25', date_precision: 'Reports concern the 2010-10-24 ceremony; publication dates are 2010-10-25 and 2010-10-26.',
    verification_status: 'Attributed contemporaneous reporting only; counts are approximate and unaudited, with no common denominator or independent attendance ledger.',
    scope: 'Keep the newspaper’s terms and attributions. Do not infer 400 total participants, a 600-person event capacity, sale-through, selection odds or universal fan sentiment. The reported press disagreement is archival context only and not a playable accusation.',
  },
  {
    id: ids.claims[3], claim: 'AKB48官方2011-01-30香港報告把OFFICIAL SHOP定位於ドラゴンセンター（西九龍中心）6樓；株式会社シャノワ的未標示公開日期企業回顧稱香港店於2010年10月開業，並把2010–2015期香港／台灣店合作描述為商品企劃與販售、握手會／迷你演唱會及粉絲俱樂部運作。企業頁沒有逐場名冊或業績數據。',
    source_ids: [ids.sources[2], ids.sources[3]], event_date: '2010-10/2011-01-30', known_since: '2011-01-30', date_precision: 'The retrospective dates the opening only to October 2010; the official report directly locates the operating store on Jan 30, 2011.',
    verification_status: 'Official staff report directly supplies the sixth-floor Dragon Centre location; corporate retrospective supplies an October 2010 opening month and project period.',
    scope: 'Do not convert the company’s promotional impact statement into measured awareness or fan-growth data. The Jan 2011 report describes later activity at the shop and cannot prove who visited in 2010.',
  },
  {
    id: ids.claims[4], claim: 'AKB48官方2011-01-30香港工作報告回顧前一日的本地粉絲活動，稱宮澤佐江參與首屆「AKB48パフォーマンス大賞」並擔任評判；報告記有7組獲選表演者。沒有申請總數、評選標準、落選名單、觀眾總數或完整參與者名冊。',
    source_ids: [ids.sources[2]], event_date: '2011-01-29', known_since: '2011-01-30', date_precision: 'The official report describes the event as the day following its Jan 28 Hong Kong shop visit/event; stored as Jan 29 from that chronology.',
    verification_status: 'Official staff report confirms the public fan-performance event, Miyazawa as a judge and seven selected acts; the individual fan acts remain unnamed.',
    scope: 'Do not infer application odds, that any fictional player submitted an act, or that a named act performed. The event description is one official retrospective, not a fan survey.',
  },
];

const eventRows = [
  {
    id: ids.events[0], generation: null, member_ids: names2010.map(({ name }) => data.coverage.members.find((row) => row.name_ja === name).id),
    member_names_ja: names2010.map(({ name }) => name), event_date: '2010-10-24', known_since: '2010-10-21',
    kind: 'hong_kong_overseas_official_shop_grand_opening_and_local_access', source_ids: ['AKB15-S1406', ...ids.sources.slice(0, 2), ids.sources[3]], claim_ids: ids.claims.slice(0, 3),
    verification_status: 'The official notice scheduled the grand opening for Oct 24; two contemporaneous local reports describe the ceremony as held that day. Three members are named as ceremony attendees. Press estimates remain attributed and unverified as audited counts.',
    actual_attendance: 'Ceremony completion and three named member presences are supported by contemporary reports. The papers describe a subsequent handshake event; no complete attendee list, audited crowd count, individual fan access rule, or player attendance is known.',
    playability: 'research_only; a Hong Kong student or worker may encounter the shop through local press, a trip to 西九龍中心, the Macau-ticket notice, or a later official account. They may browse, ask family about an event, be unable to travel from school/work, follow only the news, or ignore it. The opening ceremony is not treated as walk-in access to the handshake; no pass application rule, sale eligibility, or chance of meeting a member is assumed. A later fan may remember the store as a nearby discovery point, while a distant fan may only see press coverage.',
    related_event_ids: ['akb-2010-macau-akb-ske-joint-overseas-live', ids.events[1]],
    scope_note: 'Preserve the distinction between the official Oct 21 scheduled notice and Oct 25–26 reports of completion. Do not promote the local report’s unverified Oct 20 trial-opening item, infer universal access, merge the separate crowd metrics, or turn the press-access dispute into a playable accusation. The three named members are ceremony attendees, not a complete handshake roster.',
  },
  {
    id: ids.events[1], generation: null, member_ids: ['akb-person:6e30a19da54e'], member_names_ja: ['宮澤佐江'], event_date: '2011-01-29', known_since: '2011-01-30',
    kind: 'hong_kong_official_shop_local_fan_performance_award', source_ids: [ids.sources[2]], claim_ids: [ids.claims[3], ids.claims[4]],
    verification_status: 'One official staff report says the Hong Kong shop was at Dragon Centre sixth floor and describes a following-day local-fan event with seven selected acts; no independent attendance record or application data was found.',
    actual_attendance: 'The official account names 宮澤佐江 as a judge and reports seven selected fan acts. It does not give total audience, full participant names or selection rate.',
    playability: 'research_only; a local fan may hear of a chance to perform, watch friends rehearse, attend as an audience member if access permits, or discover the event afterward. Someone working a Saturday shift, caring for family, living far away, or unsure about performing can skip, watch recordings if later available, or keep following the shop without submitting an act. Application and admission rules are unknown, so no player is presumed eligible or selected.',
    related_event_ids: [ids.events[0]], scope_note: 'The official report identifies only seven selected acts and Miyazawa as a judge. No individual fan act is named. The event is not evidence of a universal fan opportunity or guaranteed admission.',
  },
];

const topicRows = cast.map((row) => ({
  id: `akb15-member-h342-${row.slug}-${row.yearNumber}-hong-kong-event`, generation: row.year.generation, cohort: row.year.cohort_label,
  member_id: row.identity.id, member_name_ja: row.name, event_date: row.date, announcement_date: null, known_since: row.yearNumber === 2010 ? '2010-10-25' : '2011-01-30',
  kind: row.kind, participation_role: row.role, topic_group: row.topic, related_event_id: row.event, related_event_ids: [row.event],
  source_ids: row.yearNumber === 2010 ? [ids.sources[0], ids.sources[1]] : [ids.sources[2]], claim_ids: [row.claim],
  verification_status: row.yearNumber === 2010
    ? 'Two contemporaneous Hong Kong press reports name this member at the shop opening ceremony; no individual handshake or continuous membership interval is inferred.'
    : 'The official Hong Kong staff report names this member as a judge at the fan-performance event; no individual fan exchange or continuous membership interval is inferred.',
  content_sensitivity: 'public_group_event_work; no private member-to-fan interaction, feeling, or dialogue inferred',
  member_year_counted: true,
  research_target_tier: row.year.assigned_priority_groups.includes('historical_kami8') ? 'historical_kami8_8_topics' : row.year.generation >= 1 && row.year.generation <= 7 ? 'generation_1_to_7_5_topics' : 'other_generations_2_topics',
  playability: 'research_only; this is a sourced public-work memory, not proof that a player attended or received personal attention. A player may notice the event, miss it, meet it later through reports, or not become an AKB fan.',
  date_precision: row.yearNumber === 2010 ? 'The contemporaneous report dates the ceremony to 2010-10-24; point presence does not extend a membership interval.' : 'The official 2011-01-30 report places this event on the day following its Jan 28 visit/event; point presence does not extend a membership interval.',
  scope_note: 'One shared public-event topic only. Do not infer solo work, popularity, member sentiment, fan selection odds, or a private interaction.',
}));

const matrixRow = {
  id: ids.matrix, subject: '香港AKB48官方店揭幕、西九龍中心本地粉絲入口與表演活動', year_range: '2010-10/2011-01-30',
  claim_ids: ids.claims, claim_source: `${corpus}/claims.json`,
  research_status: 'AKB官方公告預告2010-10-24開店；兩份香港同期報道確認揭幕舉行並具名三名出席成員，但Record China明言轉述文匯報。大公報的600籌／約400圍觀與轉述報道約400名握手粉絲維持各自口徑。AKB官方2011報告確認店位於西九龍中心6樓，並記載翌年粉絲表演活動、宮澤佐江任評判及7組入選表演者；企業回顧只提供2010年10月開店月份及合作項目。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '若未來實裝，須區分官方預告、報道確認完成、後續門店營運和玩家接觸；香港出生／居住不自動代表玩家知道或能參加活動。按角色生活圈、年齡、學校／工作班表、家庭同行、交通、收入和新聞／網絡接觸決定可見入口；玩家可路過、買不起／不買商品、只讀新聞、參加普通門店活動（如規則另有證據）、錯過、延期、完全無接觸或多年後回憶。不得把揭幕活動推成無條件walk-in握手；入場／抽選／申請規則未知時不造中選率。保留600籌、約400圍觀及轉述報告約400名握手粉絲的差別，不作玩家效果參數或代表性調查。粉絲表演活動的申請總數、標準、具名參賽者和觀眾人數未知；不得捏造玩家曾入選或具名成員私下反應。所有故事仍research-only，未接runtime／存檔／replay。',
  evidence: [
    ...ids.sources.map((id) => `${corpus}/sources.json#${id}`), `${corpus}/sources.json#AKB15-S1406`,
    ...ids.claims.map((id) => `${corpus}/claims.json#${id}`), ...eventRows.map((row) => `${corpus}/events.json#${row.id}`),
    ...topicRows.map((row) => `${corpus}/member-events.json#${row.id}`), `${chronology}/member-roster-register.json#2010-10-24-hong-kong-shop-opening`,
    `${chronology}/member-roster-register.json#2011-01-29-hong-kong-fan-event`, 'docs/research/akb-2010-hong-kong-official-shop-opening-and-local-fan-events-h342.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Adds two sourced public group-event records, four point-presence member topics and no identities/person-years. The whole batch remains research-only; no runtime, save, replay or frozen 0.11 files are modified.',
};

const reportPath = 'docs/research/akb-2010-hong-kong-official-shop-opening-and-local-fan-events-h342.md';
const report = `# H342｜香港官方店揭幕與本地粉絲活動：從西九龍中心走進人生

**研究日期：2026-11-16｜資料狀態：AKB48官方事前公告、兩份香港同期報道、AKB官方2011工作報告及合作企業回顧已直讀。預定、活動完成、媒體估算、店舖後續活動與虛構玩家接觸分層記錄；沒有假設任何玩家實際到場。**

## 2010年10月24日：香港不只是澳門演唱會的售票地

AKB48官方在10月21日公布，香港官方店預定10月24日grand open，並列作澳門演唱會售票通路之一。公告能證明當時的預告和售票安排，不能證明個別香港居民有資格買票、抽中澳門場、完成交通或到店。[AKB48澳門演唱會公告](https://www.akb48.co.jp/news/detailpage/5297)

翌日《大公報》記錄前一日香港店揭幕，並點名北原里英、指原莉乃、倉持明日香。《Record China》於10月26日刊出的日文報道也列出三人，但明言內容來自文匯報，所以不當成第二份獨立記者現場稿。它們支持典禮在10月24日舉行及三人出席；不等於全體握手名單，也沒有記錄個別玩家能否進入握手會。[大公報同期報道](https://dw-media.tkww.hk/epaper/tkp/20101025/C10_Screen.pdf) [Record China（轉述文匯報）](https://www.recordchina.co.jp/b46414-s0-c70-d0000.html)

兩份報道的現場數字保留原口徑：《大公報》稱主辦方派出600個籌、約400人圍觀；轉述文匯報的報道稱握手會約有400名本地粉絲。籌券、圍觀估算和握手會粉絲估算不是同一母數，不能相加或用來算中選率。大公報另記揭幕禮延遲及媒體接觸爭議；這只保留為帶來源歸因的新聞脈絡，不會改寫成真人間可玩的指控。

## 由一次開幕，變成本地生活圈的一個地址

AKB官方2011年香港工作報告把OFFICIAL SHOP定位於ドラゴンセンター（西九龍中心）6樓。報告亦回顧前一日的店內活動和翌日粉絲交流：宮澤佐江參與首屆「AKB48パフォーマンス大賞」並任評判，報告說有7組獲選表演者。這是一場粉絲表演活動的官方工作報告，不是粉絲人口調查；申請總數、評選方式、觀眾人數和完整出演名單都沒有提供。[AKB48官方香港報告](https://www.akb48.co.jp/news/detailpage/5086)

合作企業株式会社シャノワ後來把香港／台灣官方店合作期列作2010–2015，稱香港店於2010年10月開業，並回顧商品企劃、販售、握手／迷你演唱會與粉絲俱樂部等工作。這是企業自己的回顧，頁面沒有公開日或逐場紀錄；其「提升認知度、獲得粉絲」描述沒有量化研究，不作遊戲人口參數。[株式会社シャノワ案例回顧](https://chanois.jp/products_achivement01.html)

## 可寫成不同人生的接觸路線

- 深水埗附近的中學生可能先在同學口中聽到樓上專門店；放學後可以路過看看、只看店外宣傳、問家人能否同行，或覺得偶像店與自己無關。到場不自動等於進入揭幕典禮或握手會。
- 同期輪班的家庭成員可能見到報紙才知道三位成員來港，當日正在工作便錯過；之後可以和同事聊新聞、等下一次店內活動，或只記住西九龍中心多了一間日本偶像店。
- 一位喜歡唱跳的本地新飯，可能被翌年的粉絲表演大賞吸引，考慮是否參加、陪朋友排練或只去觀看。但官方報告沒有公開申請方式和名額總數，所以這些是可探索的玩家選擇，不是對歷史資格的保證。
- 外地玩家可能先因澳門公演售票公告聽到香港店，卻仍受交通、工作假期和家庭開支限制；可以只看報道、等朋友回來分享，或多年後回港才發現這個地點曾是本地粉絲入口。
- 沒有興趣、沒錢、沒空、未入坑、已淡出或稍後才回來都可以是完整路線；不需要買CD、周邊、抽選或表演才能得到一段有記憶的粉絲人生。

以上是原創玩家遭遇設計，不是當年粉絲證言。沒有給成員加上對玩家的私下反應，不把消費換成好感，也不把新聞估算轉成粉絲度。

## 成員索引與完成邊界

- 2010年揭幕報道具名北原里英、指原莉乃、倉持明日香；三人各新增一個共享的公開出席題材及單日presence。沒有新增身份或人年。
- 2011年官方香港報告具名宮澤佐江任粉絲表演活動評判；新增一個共享活動題材及單日presence，不把7組匿名表演者補成真人名單。
- 新增4來源／5主張／2群體事件／4成員候選／4日期事實；累計1,430來源／1,437主張／1,094群體事件／4,084成員候選；421身份、991已核人年（完整分母unknown）、2,629日期事實。matrix 330列（329 checks／313 gap／16 partial／1 reference／0 full）。
- 指定研究validator會在套用及更新驗收後執行；玩家接觸和分支仍research-only，沒有改runtime／存檔／replay／凍結0.11。
`;

const backupDir = path.resolve(root, 'output/r15/backups/h342-before-apply');
mkdirSync(backupDir, { recursive: true });
for (const file of [...Object.values(files), reportPath]) {
  const original = path.resolve(root, file);
  if (existsSync(original)) copyFileSync(original, path.join(backupDir, path.basename(file)));
}

data.sources.push(...sourceRows);
data.claims.push(...claimRows);
data.events.push(...eventRows);
data.memberEvents.push(...topicRows);
const macauNotice = data.sources.find((row) => row.id === 'AKB15-S1406');
assert(macauNotice, 'H342 requires the original official Macau notice.');
macauNotice.claims = [...new Set([...(macauNotice.claims ?? []), ids.claims[0]])];
const macauEvent = data.events.find((row) => row.id === 'akb-2010-macau-akb-ske-joint-overseas-live');
assert(macauEvent, 'H342 requires the existing Macau event for the Hong Kong ticket-channel link.');
macauEvent.related_event_ids = [...new Set([...(macauEvent.related_event_ids ?? []), ids.events[0]])];
data.events.find((row) => row.id === ids.events[0]).related_event_ids.push(macauEvent.id);

for (const row of cast) {
  const { identity, year, name, yearNumber, date, topic, slug } = row;
  const sourceIds = yearNumber === 2010 ? [ids.sources[0], ids.sources[1]] : [ids.sources[2]];
  identity.event_count_by_verified_year[String(yearNumber)] = (identity.event_count_by_verified_year[String(yearNumber)] ?? 0) + 1;
  identity.source_ids = [...new Set([...identity.source_ids, ...sourceIds])];
  identity.membership_intervals_verified.push({
    activity_presence_at: date, valid_from: null, valid_to: null, source_ids: sourceIds,
    interval_type: yearNumber === 2010 ? 'date-specific named ceremony attendance in contemporaneous local reports; no continuous membership interval inferred' : 'date-specific named public judge role in official local-event report; no continuous membership interval inferred',
    verification_status: yearNumber === 2010 ? 'Two contemporary Hong Kong reports name this member at the opening ceremony; this point presence does not establish a handshake with any player.' : 'Official AKB48 Hong Kong report names this member as a judge at a fan performance event; this point presence does not extend a membership interval.',
  });
  identity.roster_source_status += `; H342 supports a named ${yearNumber} Hong Kong public-event point presence; no player interaction or continuous membership interval is inferred`;
  identity.member_event_candidates.push({
    id: `akb15-member-h342-${slug}-${yearNumber}-hong-kong-event`, event_date: date, event_year: yearNumber,
    kind: row.kind, topic_group: topic, source_ids: sourceIds,
    verification_status: yearNumber === 2010 ? 'Contemporaneous reports name this member at the ceremony; no individual handshake or player interaction inferred.' : 'Official report names this member as a judge; no individual fan interaction inferred.',
    counted_toward_member_year_target: true,
  });
  year.counted_topic_ids.push(topic);
  year.counted_topic_count = year.counted_topic_ids.length;
  year.coverage_status = year.counted_topic_count >= year.required_topic_count ? 'meets_minimum_topic_target' : 'below_minimum_topic_target';
  year.assigned_target_status = year.counted_topic_count >= year.required_topic_count ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
  data.roster.date_evidence.push({
    member_id: identity.id, cohort_label: year.cohort_label, cohort_path_labels: [year.cohort_label], fact_type: 'date_specific_public_activity_presence',
    date_value: date, date_precision: 'day', source_ids: sourceIds,
    status: yearNumber === 2010 ? 'Contemporaneous Hong Kong reports name this member at the official-shop opening ceremony; no individual handshake or continuous membership interval is inferred.' : 'Official report names this member as judge at a local fan performance event; event date follows the report’s chronology; no continuous membership interval is inferred.',
    interpretation: `One date-specific public-event work/presence observation for ${name}; it does not verify a continuous membership start/end or private interaction.`,
  });
  const cohort = data.roster.cohorts.find((candidate) => candidate.cohort_label === year.cohort_label);
  assert(cohort, `H342 roster cohort ${year.cohort_label} is missing.`);
  cohort.date_specific_presence_fact_count += 1;
}

data.coverage.counts.source_member_event_candidate_rows = data.memberEvents.length;
data.coverage.counts.member_years_meeting_assigned_topic_target = data.coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
data.coverage.counts.member_years_below_assigned_topic_target = data.coverage.member_years.length - data.coverage.counts.member_years_meeting_assigned_topic_target;
data.coverage.updated_at = '2026-11-16';
data.roster.counts.member_date_evidence_facts = data.roster.date_evidence.length;
data.roster.updated_at = '2026-11-16';
data.matrix.rows.push(matrixRow);
data.matrix.date = '2026-11-16';
data.matrix.counts.rows = data.matrix.rows.length;
data.matrix.counts.checks = data.matrix.rows.filter((row) => row.id !== 'H19').length;
data.matrix.counts.fully_verified_contracts = data.matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;
data.matrix.counts.partial_mechanism = data.matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
data.matrix.counts.gap = data.matrix.rows.filter((row) => row.runtime_status === 'gap').length;
data.matrix.counts.reference_study_only = data.matrix.rows.filter((row) => ['reference_study_only', 'not_applicable_reference_study'].includes(row.runtime_status)).length;
writeFileSync(path.resolve(root, reportPath), report, 'utf8');
for (const key of ['sources', 'claims', 'events', 'memberEvents', 'coverage', 'roster', 'matrix']) write(files[key], data[key]);

const latest = 'H342: Contemporaneous Hong Kong press reports confirm the 2010-10-24 official-shop opening and name three members; the official 2011 report places the shop at Dragon Centre sixth floor and records Miyazawa judging a seven-act fan performance event. Crowd metrics stay attributed and separate. All player paths remain research-only.';
Object.assign(data.summary, {
  date: '2026-11-16', sources: data.sources.length, claims: data.claims.length, group_event_research_rows: data.events.length,
  member_event_candidates: data.memberEvents.length, known_verified_member_year_records: data.coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: data.coverage.counts.verified_member_year_denominator,
  history_matrix_rows: data.matrix.counts.rows, history_matrix_checks: data.matrix.counts.checks, history_matrix_gaps: data.matrix.counts.gap, history_matrix_gap: data.matrix.counts.gap,
  history_matrix_partial: data.matrix.counts.partial_mechanism, history_matrix_partial_mechanism: data.matrix.counts.partial_mechanism,
  history_matrix_reference_only: data.matrix.counts.reference_study_only, history_matrix_reference_study_only: data.matrix.counts.reference_study_only,
  history_matrix_full: data.matrix.counts.fully_verified_contracts, current_history_matrix: { ...data.matrix.counts },
  latest_research_batch: ids.matrix, latest_batch: ids.matrix, latest_research_batch_note: latest, latest_batch_note: latest, latest,
  latest_batch_runtime_changed: false, latest_batch_sources_added: sourceRows.length, latest_batch_claims_added: claimRows.length,
  latest_batch_group_events_added: eventRows.length, latest_batch_group_events_updated: 1, latest_batch_duplicate_member_rows_removed: 0,
  latest_batch_member_event_rows_added: topicRows.length, latest_batch_member_event_candidates_added: topicRows.length, latest_batch_member_event_rows_promoted: 0,
  latest_batch_new_member_years_added: 0, latest_batch_member_years_added: 0, latest_batch_new_member_year_names: [], latest_batch_identity_records_added: 0,
  latest_batch_completed_member_topics: topicRows.length, latest_batch_scheduled_only_member_candidates: 0,
  latest_batch_member_names: cast.map((row) => row.name), latest_batch_member_year_pairs: cast.map((row) => `${row.name}@${row.yearNumber}`),
  latest_batch_topic_counts: Object.fromEntries(ids.topics.map((topic) => [topic, topicRows.filter((row) => row.topic_group === topic).length])),
  latest_batch_date_presence_facts_added: topicRows.length,
  research_validation_passed: null, research_validation_failed: null,
  research_validation_note: 'H342 data ingested; run the permitted R15 research validator before reporting final integrity status.', research_validation_run_at: null,
});
write(files.summary, data.summary);
console.log(JSON.stringify({ batch: 'H342', added: { sources: sourceRows.length, claims: claimRows.length, groupEvents: eventRows.length, memberTopics: topicRows.length, identities: 0, personYears: 0, dateFacts: topicRows.length }, totals: { sources: data.sources.length, claims: data.claims.length, groupEvents: data.events.length, memberEvents: data.memberEvents.length, identities: data.coverage.counts.unique_member_identity_records, personYears: data.coverage.counts.known_verified_member_year_records, dateFacts: data.roster.counts.member_date_evidence_facts, matrix: data.matrix.counts }, memberYears: cast.map(({ name, year }) => ({ name, year: year.year, topics: year.counted_topic_count, target: year.required_topic_count })), backup: backupDir, report: reportPath }, null, 2));
