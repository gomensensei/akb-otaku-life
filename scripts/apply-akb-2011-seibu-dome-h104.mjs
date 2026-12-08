import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendUnique = (rows, values) => [...new Set([...(rows ?? []), ...values])];
const upsert = (rows, additions) => {
  const byId = new Map(rows.map((row) => [row.id, row]));
  for (const row of additions) byId.set(row.id, { ...byId.get(row.id), ...row });
  return [...byId.values()];
};

const sourceRows = [
  {
    id: 'AKB15-S580',
    title: 'AKB48公式ニュース：西武ドーム「柱の会」会員先行抽選申込み',
    url: 'https://www.akb48.co.jp/news/detailpage/3786',
    published_at: '2011-06-23',
    publication_date_status: 'The official page is dated June 23, 2011 and announces an advance lottery for the July 22–24 shows.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_ticket_advance_notice_directly_accessed',
    observed_via: 'The official notice lists three dates, 15:00 doors and 17:00 starts, Seibu Dome, ticket types and prices, the Pillar no Kai member advance lottery, per-show application limits, preschool-child exclusion, and a June 24–26 application window. This is not evidence of a win, general-sale result, attendance, or an exact lottery rate.',
    content_sensitivity: 'public event, ticket and price metadata; retain lottery and access limitations',
    claims: ['AKB15-C570', 'AKB15-C571'],
  },
  {
    id: 'AKB15-S581',
    title: 'AKB48 Official News: “Super long distance category” for Seibu Dome',
    url: 'https://www.akb48.co.jp/news/detailpage/4673',
    published_at: '2011-07-04',
    publication_date_status: 'The official English page is dated July 4, 2011 and describes an application route for the July 22–24 shows.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_overseas_ticket_route_directly_accessed',
    observed_via: 'The English notice describes a capacity-limited email lottery July 4–9 for people living overseas who could prove entry to Japan within one month; it excludes foreigners resident in Japan from this special category, requires Japanese-yen payment and email access while in Japan, passport visa checking, day-of ticket purchase 14:00–15:00, and separate applications for each show. It does not state the special-category ticket price, capacity, draw odds, winner count, or whether the route was fully used.',
    content_sensitivity: 'public international access instructions; do not generalize this special route to all ticket routes',
    claims: ['AKB15-C572'],
  },
  {
    id: 'AKB15-S582',
    title: 'AKB48公式ニュース：西武ドーム公演グッズ販売予定と価格',
    url: 'https://www.akb48.co.jp/news/detailpage/3724',
    published_at: '2011-07-20',
    publication_date_status: 'The official goods notice is dated July 20 and presents a sales schedule and announced prices before the event.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_goods_schedule_directly_accessed',
    observed_via: 'The page scheduled presales on July 21 and 10:00 sales July 22–24; it lists selected prices such as a 500-yen team towel and a 1,000-yen random team photo set, with a five-set per-transaction limit. Sales schedule and listed price do not prove stock, completed purchase, or final availability.',
    content_sensitivity: 'public merchandise schedule and listed prices; no spending pressure or stock inference',
    claims: ['AKB15-C573'],
  },
  {
    id: 'AKB15-S583',
    title: 'AKB48公式ニュース：西武ドーム コンサート当日案内',
    url: 'https://www.akb48.co.jp/news/detailpage/4627',
    published_at: '2011-07-22',
    publication_date_status: 'The official venue notice is dated the first concert day, July 22, 2011.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_venue_safety_and_transport_notice_directly_accessed',
    observed_via: 'The notice asks attendees to prepare for heat, identifies first-aid stations and staff support, mentions temporary trains around the show, and describes a 16:00–16:30 restriction at one entrance plus a permitted alternative entrance. It is an instruction/schedule, not an incident or proof of an individual attendee’s travel or condition.',
    content_sensitivity: 'public safety and venue logistics; do not narrate individual injury or illness',
    claims: ['AKB15-C574'],
  },
  {
    id: 'AKB15-S584',
    title: 'AKB48公式ニュース：西武ドームライブ 0722',
    url: 'https://www.akb48.co.jp/news/detailpage/6269',
    published_at: '2011-07-23',
    publication_date_status: 'The official recap is dated July 23 and explicitly describes the July 22 concert.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_next_day_performance_recap_directly_accessed',
    observed_via: 'The official photo report names selected units and group performances, including Team 4 and research students, SKE48 and NMB48 acts, and a July 22 performance sequence. It is a partial program report, not a complete member roll, complete song-by-song cast, ticket proof, or audience survey.',
    content_sensitivity: 'public performance metadata and partial named lineup; no private reactions',
    claims: ['AKB15-C575'],
  },
  {
    id: 'AKB15-S585',
    title: 'AKB48公式ニュース：「チーム４」キャプテン＆正式加入',
    url: 'https://www.akb48.co.jp/news/detailpage/4622',
    published_at: '2011-07-23',
    publication_date_status: 'The official notice is dated July 23 and says the announcements were made at that day’s Seibu Dome concert.',
    retrieved_at: '2026-10-27',
    source_level: 'A_official_contemporaneous_team_appointment_notice_directly_accessed',
    observed_via: 'The notice says 大場美奈 would serve as Team 4 captain and research students 阿部マリア and 入山杏奈 formally joined Team 4. It separately states 阿部’s prior research-student janken preliminary timing meant Team 4 main-event eligibility did not apply retroactively. It does not establish exact hour, full accession intervals, or a personal player encounter.',
    content_sensitivity: 'public career status and team assignment; preserve timing caveat',
    claims: ['AKB15-C576'],
  },
  {
    id: 'AKB15-S586',
    title: 'ORICON：CGのはずが…“リアル江口”登場にAKBファン騒然',
    url: 'https://www.oricon.co.jp/news/2000118/',
    published_at: '2011-07-25T07:37:00+09:00',
    publication_date_status: 'The contemporaneous ORICON report is dated July 25, 2011 at 07:37 JST and describes the July 24 final show.',
    retrieved_at: '2026-10-27',
    source_level: 'B_contemporary_named_news_report_directly_accessed',
    observed_via: 'ORICON calls it AKB48’s first dome concert and reports about 90,000 attendees across the three days, 45 songs and a three-and-a-half-hour final show, with an on-stage 江口愛実 appearance and selected named performers. Attendance is the report’s attributed cumulative figure, not three separate full-capacity counts or a player’s attendance.',
    content_sensitivity: 'public entertainment reporting and attributed cumulative attendance; avoid universal fan reaction',
    claims: ['AKB15-C577'],
  },
];

const claims = [
  {
    id: 'AKB15-C570',
    claim: 'AKB48於2011-07-22至24在西武ドーム安排三場「よっしゃぁ～行くぞぉ～！in西武ドーム」，每場官方公告開場15:00、開演17:00。6月23日官方會員先行頁列出此排程；它證明活動排期，不代表個別玩家獲票或到場。',
    source_ids: ['AKB15-S580'], event_date: '2011-07-22/2011-07-24', known_since: '2011-06-23',
    date_precision: 'The official advance notice dated June 23 sets three performances July 22–24; all list the same doors and start times.',
    verification_status: 'official_three_day_concert_schedule; player_access_not_assumed',
    scope: 'Keep three show dates selectable and independent. Do not infer general-sale completion, lottery success, travel feasibility, or attendance.',
  },
  {
    id: 'AKB15-C571',
    claim: '官方「柱の会」先行抽選公告列指定席與見切れ席各6,800円、四人座ベンチシート27,200円；每會員ID每場最多申請兩張，三日各可申請一次，未就學兒童不可入場，申請窗口為6月24日18:00至26日23:59。公告沒有提供中選率、抽選結果或一般發售結果。',
    source_ids: ['AKB15-S580'], event_date: '2011-06-23', known_since: '2011-06-23',
    date_precision: 'Prices and rules appear in the June 23 advance-lottery notice; the listed window is June 24–26 JST.',
    verification_status: 'official_advance_lottery_rules_and_listed_prices; no_draw_outcome',
    scope: 'These are the specified Pillar no Kai advance rules only; do not apply them to all ticket routes or infer a guaranteed pair or win.',
  },
  {
    id: 'AKB15-C572',
    claim: '官方英語公告另設「Super long distance category」：居於海外並能證明一個月內入境日本者可於7月4日至9日按場次電郵申請；容量超額時抽選，入選者需於日本收取電郵、在當日14:00至15:00以日圓購票並出示護照簽證。居日外國人不符合此特殊類別；各場需分開申請。公告沒有列此類票價、容量、中選率或實際中選／購票結果。',
    source_ids: ['AKB15-S581'], event_date: '2011-07-04/2011-07-09', known_since: '2011-07-04',
    date_precision: 'The official English notice is dated July 4 and gives the application window and show-day conditions.',
    verification_status: 'official_english_overseas_special_category_rules; outcome_and_capacity_unknown',
    scope: 'This is a special category for applicants living overseas, not a general rule for all foreign or overseas fans. Do not invent the price, visa route, travel cost, lottery odds, or approval.',
  },
  {
    id: 'AKB15-C573',
    claim: '7月20日官方頁列西武ドーム周邊預定於7月21日15:00預售、三個演出日10:00開始；列價包括推しタオル500円、隨機團隊生写真組1,000円，並有每次交易最多五組等公告條件。這是活動前商品表，不代表實際庫存、完售時間或玩家購買。',
    source_ids: ['AKB15-S582'], event_date: '2011-07-21/2011-07-24', known_since: '2011-07-20',
    date_precision: 'The July 20 notice gives planned sales hours for July 21–24 and prices as announced before sales.',
    verification_status: 'official_pre_event_goods_schedule_and_prices; stock_and_sales_outcome_unknown',
    scope: 'Use prices as period-specific optional cost examples; do not make merchandise purchase required for interest or a favorable outcome.',
  },
  {
    id: 'AKB15-C574',
    claim: '西武ドーム首日官方場館指南提醒預備防暑、列出場內外救護點與臨時列車安排，並公告16:00–16:30期間一側入口限制及另一入口選項。這些是安全與動線指引，不證明角色中暑、實際塞車或到場。',
    source_ids: ['AKB15-S583'], event_date: '2011-07-22', known_since: '2011-07-22',
    date_precision: 'The notice is dated the first show day and describes a time-limited gate restriction subject to slight adjustment.',
    verification_status: 'official_day_of_safety_and_venue_access_guidance',
    scope: 'Model heat, transport and venue timing as planning factors with safe opt-out; do not add an injury event or claim a delay occurred.',
  },
  {
    id: 'AKB15-C575',
    claim: 'AKB48官方翌日相片回顧確認7月22日演出已舉行，並列出部分歌曲、unit及團體演出，包括Team 4與研究生、SKE48、NMB48和SDN48。此為選擇性節目切片，不能當完整出演名冊或逐曲完整名單。',
    source_ids: ['AKB15-S584'], event_date: '2011-07-22', known_since: '2011-07-23',
    date_precision: 'The July 23 official report retrospectively covers the July 22 first-day program.',
    verification_status: 'official_next_day_partial_performance_report; lineup_scope_limited',
    scope: 'Group acts and named units can support shared topics only for source-identifiable participants; do not infer an unnamed cast from cohort/team membership.',
  },
  {
    id: 'AKB15-C576',
    claim: 'AKB48於2011-07-23公布大場美奈擔任チーム4キャプテン、研究生阿部マリア與入山杏奈正式加入チーム4。官方另註明阿部在研究生預備戰時仍未正式升格，因此其預備戰身分不自動改寫為チーム4成員資格。',
    source_ids: ['AKB15-S585'], event_date: '2011-07-23', known_since: '2011-07-23',
    date_precision: 'The official notice dated July 23 says the changes were announced at that day’s concert; it does not give the exact on-stage time.',
    verification_status: 'official_same_day_team_assignment_and_promotion_notice',
    scope: 'Record the public role/status change on the notice date without inferring private emotions, immediate fan response, or membership intervals beyond date-specific presence.',
  },
  {
    id: 'AKB15-C577',
    claim: 'ORICON於2011-07-25報道7月24日最終日演出，稱這是AKB48首次巨蛋演唱會，三天合計約9萬人次，最終場45曲、約3個半小時；文中亦記錄江口愛実登場及部分具名出演者。約9萬是媒體報道的三日合計口徑，不可拆作每場9萬或套到個別玩家。',
    source_ids: ['AKB15-S586'], event_date: '2011-07-24', known_since: '2011-07-25T07:37:00+09:00',
    date_precision: 'ORICON’s July 25 07:37 JST report describes the July 24 final show and gives an attributed three-day cumulative attendance figure.',
    verification_status: 'contemporary_media_report_of_first_dome_and_final_day; attendance_attributed',
    scope: 'The article is a next-day route for fans who missed the event; its cumulative crowd figure is not a per-day count or universal audience response.',
  },
];

const sourcePath = `${milestones}/sources.json`;
const claimPath = `${milestones}/claims.json`;
const eventPath = `${milestones}/events.json`;
const memberEventPath = `${milestones}/member-events.json`;
write(sourcePath, upsert(read(sourcePath), sourceRows));
write(claimPath, upsert(read(claimPath), claims));

const concertId = 'akb-2011-seibu-dome-concert-2011-07-22-24';
const team4Id = 'akb-2011-team4-captain-and-promotions-seibu-dome-2011-07-23';
const events = read(eventPath);
const eventRows = [
  {
    id: concertId,
    generation: null,
    member_ids: [],
    member_names_ja: [],
    event_date: '2011-07-22/2011-07-24',
    known_since: '2011-06-23',
    kind: 'first_dome_three_day_concert_and_fan_access_routes',
    source_ids: ['AKB15-S580', 'AKB15-S581', 'AKB15-S582', 'AKB15-S583', 'AKB15-S584', 'AKB15-S586'],
    claim_ids: ['AKB15-C570', 'AKB15-C571', 'AKB15-C572', 'AKB15-C573', 'AKB15-C574', 'AKB15-C575', 'AKB15-C577'],
    verification_status: 'official_scheduled_three_day_concert_with_same_day_safety_guidance_and_next_day_recap; ORICON reports attributed three-day attendance',
    actual_attendance: 'no_player_attendance_assumed; about 90,000 across three days is attributed to ORICON',
    playability: 'research_only; tickets, overseas lottery, travel, merch and venue choices are not implemented',
    scope_note: 'The official June 23 notice sets the three-show schedule and a members-only advance lottery. The July 4 English notice adds one overseas-resident special route with capacity lottery and visa/payment/email conditions. July 20 goods listings and July 22 heat/transport guidance are dated pre-event or day-of information; availability and personal access are unknown. The July 23 official report covers only selected July 22 performances. ORICON’s ~90,000 is an attributed three-day cumulative total, not a per-show count or individual attendance. Keep options for one date, multiple eligible dates, no application, denied leave, no draw, home media, or later recap; do not reward overspending, unsafe attendance, or endurance.',
  },
  {
    id: team4Id,
    generation: null,
    member_ids: ['akb-person:929437455f6b', 'akb-person:9eaa4a1b979b', 'akb-person:f8804114dac9'],
    member_names_ja: ['大場美奈', '阿部マリア', '入山杏奈'],
    event_date: '2011-07-23',
    known_since: '2011-07-23',
    kind: 'team4_captain_appointment_and_research_student_formal_joining_notice',
    source_ids: ['AKB15-S584', 'AKB15-S585'],
    claim_ids: ['AKB15-C576'],
    verification_status: 'official_same_day_notice_names_captain_and_two_formal_team4_additions; date presence only',
    actual_attendance: 'official notice says changes were announced at the concert; no player attendance assumed',
    playability: 'research_only; member announcement is not a player-member personal interaction',
    scope_note: 'A shared Team 4 career topic for the three named members only. The official notice says 大場美奈 would be captain and 阿部マリア／入山杏奈 formally joined; 阿部’s janken preliminary status is explicitly time-bounded. The notice does not establish exact announcement time, full membership intervals, private emotion, or any fan’s reaction.',
  },
];
write(eventPath, upsert(events, eventRows));

const membersPath = `${chronology}/staged-members.json`;
const stagedMembers = read(membersPath);
const datedMembers = [
  { id: 'akb-person:929437455f6b', name: '大場美奈', generation: 9, cohort: '9期' },
  { id: 'akb-person:9eaa4a1b979b', name: '阿部マリア', generation: 10, cohort: '10期' },
  { id: 'akb-person:f8804114dac9', name: '入山杏奈', generation: 10, cohort: '10期' },
];
for (const item of datedMembers) {
  const person = stagedMembers.find((row) => row.id === item.id && row.name_ja === item.name);
  if (!person) throw new Error(`Missing shared-table member ${item.name} (${item.id})`);
  person.source_ids = appendUnique(person.source_ids, ['AKB15-S585']);
  person.membership_years_verified = appendUnique(person.membership_years_verified, [2011]).sort((a, b) => a - b);
  person.membership_intervals_verified = upsert(person.membership_intervals_verified ?? [], [{
    activity_presence_at: '2011-07-23',
    valid_from: null,
    valid_to: null,
    interval_type: 'officially named Team 4 captain or formal addition at the 2011-07-23 concert; date-specific activity presence only, no continuous membership interval inferred',
    source_ids: ['AKB15-S585'],
    verification_status: 'verified_official_team_status_notice_on_one_date_only; formal accession/departure intervals remain separately unverified',
  }]).map((row) => row.activity_presence_at === '2011-07-23' ? {
    ...row,
    source_ids: appendUnique(row.source_ids, ['AKB15-S585']),
    verification_status: 'verified_official_team_status_notice_on_one_date_only; formal accession/departure intervals remain separately unverified',
  } : row);
}
write(membersPath, stagedMembers);

const memberRows = datedMembers.map((item) => ({
  id: `akb15-member-team4-seibu-dome-2011-07-23-${item.id.split(':')[1]}`,
  generation: item.generation,
  cohort: item.cohort,
  member_id: item.id,
  member_name_ja: item.name,
  event_date: '2011-07-23',
  announcement_date: '2011-07-23',
  known_since: '2011-07-23',
  kind: item.name === '大場美奈' ? 'official_team4_captain_appointment' : 'official_team4_formal_addition',
  participation_role: item.name === '大場美奈'
    ? 'Officially announced as Team 4 captain at the July 23 Seibu Dome concert.'
    : 'Officially announced as a formal Team 4 addition at the July 23 Seibu Dome concert; 阿部マリア’s earlier janken preliminary status remained research-student status.',
  topic_group: 'akb-2011-07-23-team4-captain-and-promotions',
  related_event_id: team4Id,
  related_event_ids: [team4Id, concertId],
  source_ids: ['AKB15-S585'],
  claim_ids: ['AKB15-C576'],
  verification_status: 'official_same_day_team_status_notice; one date of activity/status only and not a full membership interval',
  content_sensitivity: 'public_career_status_and_team_assignment; no private emotion or player relationship',
  member_year_counted: true,
  research_target_tier: 'other_generations_2_topics',
  playability: 'research_only; public career information is an optional later-media route, not a guaranteed personal encounter',
  date_precision: 'The official July 23 notice says the change was announced at that day’s concert; it does not specify the exact on-stage time.',
  scope_note: 'All three named members share one official Team 4 announcement topic. Do not infer exact formal membership start/end dates, private reaction, universal fan response, or retroactive Team 4 eligibility for 阿部マリア’s earlier janken preliminary.',
}));
write(memberEventPath, upsert(read(memberEventPath), memberRows));

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const matrixRow = {
  id: 'H104',
  title: '2011西武ドーム初ドーム公演：海外アクセス、場館條件與チーム4人事',
  year_range: '2011',
  claim_ids: claims.map((row) => row.id),
  claim_source: `${milestones}/claims.json`,
  research_status: 'Official notices establish the three-day July 22–24 schedule, a Pillar no Kai advance lottery, an English-language overseas-resident special lottery, announced goods prices, day-of heat/transport/entrance guidance, a partial July 22 recap, and the July 23 Team 4 appointment/additions. ORICON describes the July 24 finale as the first dome concert and reports about 90,000 attendees across three days. Draw odds, special-ticket capacity/price, general-sale outcomes, individual access and attendance remain unknown.',
  runtime_status: 'gap',
  runtime_verified: false,
  acceptance_contract: 'Keep the July 22, 23 and 24 show choices distinct; venue time, membership presale, overseas special category, goods and safety/transport guidance are separately dated information. Do not infer a lottery win, merchandise stock, private fan response or player attendance. Overseas route applies only to its published eligibility (living overseas, proof of Japan entry within one month); do not apply its exclusion to other ticket pathways. Treat about 90,000 as ORICON’s attributed total across three days and do not divide it evenly. The July 23 notice supports only 大場美奈 as captain and 阿部マリア／入山杏奈 as Team 4 additions; retain the janken preliminary caveat. Record date-specific presence, not continuous membership. Player routes include a student choosing a Saturday/Sunday show, a shift worker asking for leave, a distant fan selecting only one date, an overseas resident considering the special lottery, an ineligible local resident checking other routes, budget-neutral home media, later recap, no interest and no exposure. No purchase, attendance, stamina or parasocial reward is required. Research-only; no runtime/save/replay change.',
  evidence: [
    ...sourceRows.map((row) => `${milestones}/sources.json#${row.id}`),
    ...claims.map((row) => `${milestones}/claims.json#${row.id}`),
    `${milestones}/events.json#${concertId}`,
    `${milestones}/events.json#${team4Id}`,
    ...memberRows.map((row) => `${milestones}/member-events.json#${row.id}`),
    `${chronology}/staged-members.json#大場美奈`,
    `${chronology}/staged-members.json#阿部マリア`,
    `${chronology}/staged-members.json#入山杏奈`,
    'docs/research/akb-2011-seibu-dome-h104.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'H104 adds seven sources, eight claims, two group events, and three members sharing one Team 4 topic; the shared member-year builder will add only source-supported 2011 date-presence slices. Research-only; runtime, saves and replay remain unchanged.',
};
matrix.rows = upsert(matrix.rows, [matrixRow]);
matrix.counts = {
  ...matrix.counts,
  rows: matrix.rows.length,
  checks: matrix.rows.filter((row) => row.id !== 'H19').length,
  partial_mechanism: matrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length,
  gap: matrix.rows.filter((row) => row.runtime_status === 'gap').length,
  reference_study_only: matrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length,
  fully_verified_contracts: matrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length,
};
write(matrixPath, matrix);

const report = `# H104：2011年西武ドーム初ドーム公演、海外抽選與チーム4

研究更新：2026-10-27。歷史資料截止日仍為2026-10-23。**Research-only；未接入runtime、存檔或replay。**

## 演出與接觸路徑

- AKB48官方於2011-06-23列出7月22至24日三場「よっしゃぁ～行くぞぉ～！in西武ドーム」，每場15:00開場、17:00開演。柱の会會員先行每場最多申請兩張，三日各可申請一次；指定席及見切席各6,800円、四人長椅位27,200円。此處只核實先行規則與定價，沒有抽選率、得票結果或一般發售結果。[官方先行公告](https://www.akb48.co.jp/news/detailpage/3786)
- 7月4日官方英語頁提供獨立的「Super long distance category」：限居於海外、可證明一個月內入境日本的申請者，按日電郵抽選；容量超過時抽籤。中選者需在日本收取通知，當日14:00至15:00以日圓購票並出示護照簽證。居日外國人不符合這個特殊類別；其他一般票路不能據此推定。[官方海外申請須知](https://www.akb48.co.jp/news/detailpage/4673)
- 官方7月20日周邊頁排出21日預售、三個公演日10:00開始的預定時間，並列推しタオル500円、隨機團隊生写真組1,000円等價格。這些是活動前表列價格，不證明貨量、實售或完售時間。[官方物販公告](https://www.akb48.co.jp/news/detailpage/3724)
- 首日官方指南安排防暑提醒、救護點、臨時列車與入口管制時段；角色可以據此準備交通／飲水、因健康或工作選其他日期或不去，不能把指引寫成某人實際中暑或事故。[官方場館指南](https://www.akb48.co.jp/news/detailpage/4627)
- 7月23日官方相片回顧確認前一日演出完成，列出部分unit與跨團演出；名單是局部節目記錄。ORICON翌日報道稱這是AKB48首次巨蛋演唱會，三日合計約9萬人次、最終日45曲及約3個半小時；數字按原報道口徑保留，不拆成每場9萬。[官方首日回顧](https://www.akb48.co.jp/news/detailpage/6269) [ORICON](https://www.oricon.co.jp/news/2000118/)

## 同場公布的チーム4成長節點

AKB48官方7月23日公告大場美奈任チーム4キャプテン、阿部マリア及入山杏奈由研究生正式加入チーム4。官方同時特別說明：阿部在研究生預備戰時尚未正式升格，所以不因此取得チーム4成員的本戰資格。公告只證明當天狀態公告；逐人正式加入起訖日期仍須依履歷來源另外核對。[チーム4官方公告](https://www.akb48.co.jp/news/detailpage/4622)

這三位成員只共享一個有來源的チーム4公告topic，不把一則人事公告拆成三個獨立名場面。對玩家而言，它可以是已追劇場成員的新階段，也可以是第一次看到「研究生升格／小隊形成」的後來新聞；可以感到期待、無感、仍在追別團，或多年後回看。不能替成員捏造對玩家的私訊或私人性格。

## 可寫成的差異化遭遇（創作，不是史實）

1. **日本學生**：週五仍有課，週末日期較可行；家庭交通、未成年安排和票券抽選影響是否申請。未就學兒童不可入場是官方該先行公告條件；不把它擴大成所有未成年人規則。
2. **輪班工作者**：只能申請其中一日、先問假期，再面對抽選結果未知。中選不代表能臨時換班；沒有申請、未中選或錯過場次都不減粉絲度。
3. **海外玩家**：當時居於海外且可證明近期入境日本者，才可能嘗試特殊電郵抽選；收到中選信仍需備妥日圓、在指定時段到現場買票並通過護照核對。若居住在日本、身分不符、無法配合付款／收信，這個特殊類別便不可用，但不據此推定一般售票一定不可參加。
4. **預算有限或不在日本**：可只看免費公開報道、留意翌日部分節目表、日後借看／購買合法影像（若另外核實當時發售），或完全略過；不需要買隨機生寫真才能記得演出。
5. **場館與生活安排**：炎熱、交通、入口時段、照顧責任或醫護輪班會影響出門計劃；可以換日、回家看報道、保留未來再參加的可能。安全選擇不扣「熱情」。

以上是待實玩驗收的情境設計稿，不是人人必經腳本；未中選、沒請假、無海外資格、無資訊、家中需要照顧、當時未入坑與不感興趣皆可自然合流。沒有消費額、到場或熬夜成就。全部研究資料為research-only；未接runtime、存檔或replay。

## 入庫變化與未知

- 新增S580–S586、C570–C577、三日演唱會群體事件及7月23日Team 4公告事件；H104為新的matrix驗收列，仍是runtime gap。
- 三位成員各新增一筆共享Team 4題材及2011-07-23日期切片；不推連續在籍區間。阿部預備戰資格保留官方時間限定。會員完整人年仍unknown。
- 海外席實際容量／售價／中選數、一般票實況、各場庫存與人數、逐日完整出演名冊及個人玩家能否到場均未知。
- 未修改0.11凍結runtime、存檔格式或舊版replay；新增資料與分支仍未實玩。
`;
writeFileSync(resolve(root, 'docs/research/akb-2011-seibu-dome-h104.md'), `${report}\n`, 'utf8');

console.log(JSON.stringify({ batch: 'H104', sources_added: sourceRows.length, claims_added: claims.length, group_events_added: eventRows.length, member_event_candidates_added: memberRows.length, date_presence_members_added: datedMembers.map((row) => row.name), matrix_rows: matrix.rows.length, matrix_checks: matrix.counts.checks, matrix_gaps: matrix.counts.gap }, null, 2));
