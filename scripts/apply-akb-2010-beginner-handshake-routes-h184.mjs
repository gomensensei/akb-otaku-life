import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(`${pack}/sources.json`);
const claims = read(`${pack}/claims.json`);
const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const historyMatrix = read('config/qa/history-interaction-matrix.json');

const sourceRows = [
  {
    id: 'AKB15-S952',
    title: 'AKB48官方公告：〈Beginner〉全國握手會首批地域場次與參加券規則',
    url: 'https://www.akb48.co.jp/news/detailpage/5276',
    published_at: '2010-10-29',
    publication_date_status: 'Official AKB48 news notice dated 2010-10-29; it lists six scheduled regional dates and says Kansai/Tokai dates will follow.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_event_notice',
    observed_via: 'The official notice states that the first-press standard Type A/B copies of Beginner contain event tickets, and lists Kanto 1 (2010-11-07, ticket 1), Tohoku (11-13), China (11-21), Hokkaido (12-05), Kanto 2 (12-11, ticket 2), and Kyushu (12-12). At non-Kanto venues either numbered ticket is valid; Kansai and Tokai dates were still pending. The notice says travel and lodging are paid by attendees, each person needs a ticket, members are not selectable by the nationwide ticket, queues are numbered randomly, and early overnight queues are prohibited. It describes a guardian exception for Kanto children below elementary-school age threshold as written in the notice, not a general overseas or all-venue rule.',
    content_sensitivity: 'public event logistics and access rules',
    rights_status: 'metadata_and_paraphrase_only; no article text or event media mirrored',
    claims: ['AKB15-C948'],
  },
  {
    id: 'AKB15-S953',
    title: 'AKB48官方公告：〈Beginner〉關西、東海握手會場及東京場運作方式',
    url: 'https://www.akb48.co.jp/news/detailpage/5267',
    published_at: '2010-11-03',
    publication_date_status: 'Official AKB48 news notice dated 2010-11-03; it completes the announced Kansai/Tokai venues and adds Tokyo event-day procedures.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_event_notice',
    observed_via: 'The notice adds 2010-12-18 at Kyocera Dome Osaka and 12-19 at Port Messe Nagoya. It says no CDs will be sold at the venue, the nationwide handshake ticket does not guarantee a chosen member, and a prior long-wait problem prompted a changed Tokyo procedure with one initial handshake before additional numbered queues. It separately distinguishes the member-selectable theater-edition handshake. The Kanto notice lists scheduled participants, not proof each appeared or interacted with any particular attendee.',
    content_sensitivity: 'public event logistics and access rules',
    rights_status: 'metadata_and_paraphrase_only; no article text or event media mirrored',
    claims: ['AKB15-C949'],
  },
  {
    id: 'AKB15-S954',
    title: 'AKB48官方公告：〈Beginner〉中國地區廣島場時段、預定名單與入場安排',
    url: 'https://www.akb48.co.jp/news/detailpage/5239',
    published_at: '2010-11-16',
    publication_date_status: 'Official AKB48 news notice dated 2010-11-16, five days before the listed Hiroshima event.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_event_notice',
    observed_via: 'The official notice schedules the China-area event at Hiroshima Green Arena for 2010-11-21, with ticket exchange 10:00–15:30, event start 13:30, and estimated end 16:30. It names 12 scheduled AKB48 participants and six research students assigned to assist rather than shake hands; that is a published schedule, not an attendance record. Standing blocks were randomly assigned, friends/family seeking the same block were instructed to redeem together, and a limited women/children priority area was available. It says the venue had no parking and directs visitors to public transport; it prohibits overnight/early-morning queuing.',
    content_sensitivity: 'public event logistics and published scheduled lineup',
    rights_status: 'metadata_and_paraphrase_only; no article text or event media mirrored',
    claims: ['AKB15-C950'],
  },
  {
    id: 'AKB15-S955',
    title: 'AKB48官方公告：〈Beginner〉劇場盤幕張個別握手會時段',
    url: 'https://www.akb48.co.jp/news/detailpage/5238',
    published_at: '2010-11-17',
    publication_date_status: 'Official AKB48 news notice dated 2010-11-17 for the 2010-11-23 event.',
    retrieved_at: '2026-10-28',
    source_level: 'A_official_group_event_notice',
    observed_via: 'The official notice describes a separate Beginner theater-edition event for copies purchased through Chara-ani, with a member-selected individual handshake at Makuhari Messe on 2010-11-23. It lists venue opening at 08:00, start at 09:00, end at 21:00, and says tickets must be used during the selected member’s scheduled period. This does not establish general overseas ordering, a particular character’s eligibility, a member’s actual attendance, or a participant’s successful interaction.',
    content_sensitivity: 'public event logistics and access rules',
    rights_status: 'metadata_and_paraphrase_only; no article text or event media mirrored',
    claims: ['AKB15-C951'],
  },
];

const claimRows = [
  {
    id: 'AKB15-C948',
    claim: 'AKB48官方於2010-10-29公布《Beginner》初回製造通常盤Type A／B附活動券的全國握手會首批行程：11月7日關東①、11月13日東北、11月21日中國、12月5日北海道、12月11日關東②及12月12日九州；關西及東海日期當時仍待公布。官方另列明關東①／②券對應場次，而關東以外場次兩種券皆可用。活動券不保證可選成員；交通及住宿費由參加者承擔。這些是公告規則，不證明某玩家購買、持券、能赴日或曾出席。',
    source_ids: ['AKB15-S952'],
    event_date: '2010-11-07/2010-12-12',
    known_since: '2010-10-29',
    date_precision: 'The official notice was published 2010-10-29 and listed the first six event dates through 2010-12-12; Kansai/Tokai were explicitly pending.',
    verification_status: 'official_notice_confirms_initial_regional_schedule_and_ticket_scope; individual access_unknown',
    claim_type: 'BEGINNER_NATIONAL_HANDSHAKE_REGIONAL_TICKET_ROUTE',
    module: 'EVENT_ACCESS_BY_REGION_TIME_AND_RESOURCES',
    sensitivity: 'public group-event logistics',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep venue/date, ticket eligibility and region-specific rules conditional on the character’s actual location, ticket possession, transport, money, age and schedule; do not promise a member choice or successful arrival.',
  },
  {
    id: 'AKB15-C949',
    claim: 'AKB48官方於2010-11-03公布《Beginner》通常盤全國握手會的關西場（12月18日京セラドーム大阪）及東海場（12月19日ポートメッセなごや）。同公告說東京場改變排隊程序、現場不售CD，並明確區分「全国握手会」活動券與劇場盤指定成員握手券：前者不保證遇到指定成員。公告所列名單是預定參加安排，不證明成員實際出席或玩家互動。',
    source_ids: ['AKB15-S953'],
    event_date: '2010-12-18/2010-12-19',
    known_since: '2010-11-03',
    date_precision: 'The official notice dated 2010-11-03 supplies the Kansai and Tokai dates and day-of-event procedures.',
    verification_status: 'official_notice_confirms_two_additional_venues_and_distinct_ticket_mechanisms; individual attendance_unknown',
    claim_type: 'BEGINNER_NATIONAL_HANDSHAKE_FINAL_REGIONAL_VENUES_AND_FORMAT',
    module: 'EVENT_ACCESS_AND_EXPECTATION_MANAGEMENT',
    sensitivity: 'public group-event logistics',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'No member-selection guarantee, purchase requirement, or conversation outcome is implied; a character may attend the group event without meeting a particular member, or skip it.',
  },
  {
    id: 'AKB15-C950',
    claim: 'AKB48官方於2010-11-16為11月21日廣島グリーンアリーナ公布時段：10:00–15:30換券、13:30開始、預定16:30結束；公告列出12名預定握手成員，另有6名研究生負責協助而不參加握手。它亦寫明隨機分配站立區、同行者須一同換取同區、婦女／兒童優先區名額有限、場地沒有停車場並要求使用公共交通。名單與安排是活動前公告，不是實際出席或某玩家入場證據。',
    source_ids: ['AKB15-S954'],
    event_date: '2010-11-21',
    known_since: '2010-11-16',
    date_precision: 'The official notice is dated five days before the scheduled Hiroshima event and labels 16:30 as an estimated end time.',
    verification_status: 'official_pre_event_schedule_and_logistics; actual_presence_and_individual_attendance_unknown',
    claim_type: 'BEGINNER_HIROSHIMA_NATIONAL_HANDSHAKE_SCHEDULE',
    module: 'LOCAL_EVENT_SCHEDULE_AND_COMPANION_CONSTRAINTS',
    sensitivity: 'public logistics; names are a scheduled lineup only',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Treat the listed members as scheduled only. Local transport, departure time, family coordination, queue and section availability affect a fictional route; do not reconstruct an actual audience or guarantee interaction.',
  },
  {
    id: 'AKB15-C951',
    claim: 'AKB48官方於2010-11-17公布《Beginner》劇場盤握手會：適用於經キャラアニ購買劇場盤者，屬可指定成員的個別握手活動；11月23日在幕張メッセ舉行，08:00開場、09:00開始、21:00結束，參加券須在該成員公布的時段使用。這與通常盤全國握手會的地域券不是同一規則；公告不證明海外訂購可用、某玩家有資格、成員實際出席或互動結果。',
    source_ids: ['AKB15-S955'],
    event_date: '2010-11-23',
    known_since: '2010-11-17',
    date_precision: 'Official notice dated 2010-11-17; the event was scheduled for 2010-11-23, 08:00–21:00.',
    verification_status: 'official_notice_confirms_chara-ani_theater-edition_selected-member_route_and_hours; cross-border_access_unknown',
    claim_type: 'BEGINNER_THEATER_EDITION_MEMBER_SELECTED_HANDSHAKE',
    module: 'DISTINCT_EVENT_TICKET_AND_SCHEDULE_ROUTE',
    sensitivity: 'public event logistics and commerce metadata',
    rights_status: 'metadata_and_paraphrase_only',
    content_review_status: 'Keep Chara-ani order, chosen member, valid time slot, travel and resources as separate conditions; no spending or member response guarantees fan standing or private affection.',
  },
];

const groupEventRows = [
  {
    id: 'akb-2010-beginner-national-handshake-regional-schedule',
    generation: null,
    group_relation: 'Beginner standard-edition nationwide handshake event series announced region by region.',
    member_ids: [], member_names_ja: [],
    event_date: '2010-11-07/2010-12-12', known_since: '2010-10-29',
    kind: 'national_handshake_regional_schedule_announcement',
    source_ids: ['AKB15-S952'], claim_ids: ['AKB15-C948'],
    verification_status: 'official initial schedule and numbered ticket rules; later Kansai/Tokai venues were not yet announced on this date',
    actual_attendance: 'Official event dates and access rules only; no evidence for any fictional player or complete audience.',
    playability: 'research_only; characters may notice the event if the announcement reaches them, then compare the valid regional date with ticket access, travel, budget, age/family arrangements and work or school. They may decide not to go, follow news later, or never encounter it.',
    related_event_ids: ['akb-2010-beginner-single-release'],
    scope_note: 'Initial notice covered six dates through December 12 and said Kansai/Tokai details would follow. Outside Kanto, numbered ticket 1 or 2 was valid according to the notice. It does not establish local stock, overseas purchase access or a player’s attendance.',
  },
  {
    id: 'akb-2010-beginner-national-handshake-kansai-tokai-and-kanto-format',
    generation: null,
    group_relation: 'Later venue announcement and operating instructions for the Beginner nationwide handshake series.',
    member_ids: [], member_names_ja: [],
    event_date: '2010-12-18/2010-12-19', known_since: '2010-11-03',
    kind: 'national_handshake_additional_venues_and_queue_procedure',
    source_ids: ['AKB15-S953'], claim_ids: ['AKB15-C949'],
    verification_status: 'official notice confirms Osaka and Nagoya dates and distinguishes nationwide tickets from member-selectable theater-edition tickets',
    actual_attendance: 'The notice gives schedules and anticipated procedures; actual attendance and participant-specific experiences are not established.',
    playability: 'research_only; if a character already holds a valid ticket and can travel, they can weigh a non-selected group handshake against time off, transport, costs and companions. They can also pass, choose another date only if their ticket permits it, or read later accounts.',
    related_event_ids: ['akb-2010-beginner-national-handshake-regional-schedule', 'akb-2010-beginner-theater-edition-individual-handshake'],
    scope_note: 'The standard-edition national ticket does not guarantee a member choice. The 2010-11-03 Tokyo procedure includes long waits and no venue CD sales; do not conflate it with the Chara-ani theater-edition selected-member route or treat the planned lineup as completed attendance.',
  },
  {
    id: 'akb-2010-beginner-hiroshima-national-handshake',
    generation: null,
    group_relation: 'China-area Beginner nationwide handshake event scheduled at Hiroshima Green Arena.',
    member_ids: [], member_names_ja: [],
    event_date: '2010-11-21', known_since: '2010-11-16',
    kind: 'regional_handshake_scheduled_cast_and_venue_logistics',
    source_ids: ['AKB15-S954'], claim_ids: ['AKB15-C950'],
    verification_status: 'official pre-event notice gives times, a scheduled lineup, research-student assisting role and venue rules; actual attendance is unknown',
    actual_attendance: 'Pre-event schedule only. The 12 listed members are announced participants, not verified actual attendance; six research students are explicitly described as assisting rather than shaking hands.',
    playability: 'research_only; a local fan with a valid ticket may consider the day’s schedule and public-transport route; a student or family group may need coordinated travel and a fixed return time. Missing the event, avoiding crowds or hearing about it later are valid outcomes.',
    related_event_ids: ['akb-2010-beginner-national-handshake-regional-schedule'],
    scope_note: 'The published schedule says 10:00–15:30 ticket exchange, 13:30 start and estimated 16:30 end; assigned blocks are random, and the women/children priority area has limited capacity. No source identifies an attendee or guarantees a particular block, meeting, or interaction.',
  },
  {
    id: 'akb-2010-beginner-theater-edition-individual-handshake',
    generation: null,
    group_relation: 'Separate Beginner theater-edition member-selected handshake at Makuhari Messe.',
    member_ids: [], member_names_ja: [],
    event_date: '2010-11-23', known_since: '2010-11-17',
    kind: 'theater_edition_member_selected_handshake_schedule',
    source_ids: ['AKB15-S955'], claim_ids: ['AKB15-C951'],
    verification_status: 'official notice confirms the Chara-ani theater-edition route, member-specific time slots and venue hours; individual attendance and cross-border access unknown',
    actual_attendance: 'Official event schedule only; no evidence that a character bought the theater edition or that any listed member attended every assigned slot.',
    playability: 'research_only; a character may compare the member-selected theater-edition route with a non-selected standard-edition event, if order eligibility, money, dates and travel actually fit. No order, meeting, conversation or favorable response is required.',
    related_event_ids: ['akb-2010-beginner-national-handshake-regional-schedule'],
    scope_note: 'The official notice says 08:00 opening, 09:00 start and 21:00 end at Makuhari Messe; a ticket is usable during the selected member’s scheduled time. Do not infer overseas ordering or turn spending into a bond or affection score.',
  },
];

const historyRow = {
  id: 'H184',
  subject: '〈Beginner〉握手活動：地域場次、通常盤活動券與劇場盤指定成員路徑',
  year_range: '2010',
  claim_ids: claimRows.map((row) => row.id),
  claim_source: `${pack}/claims.json`,
  research_status: 'Four AKB48 official notices document the 2010 Beginner nationwide handshake series: the 2010-10-29 first regional schedule and numbered ticket scope; the 2010-11-03 Osaka/Nagoya dates and changed Tokyo operations; the 2010-11-16 Hiroshima schedule, announced lineup and venue constraints; and the 2010-11-17 separate Chara-ani theater-edition member-selected schedule at Makuhari. The notices distinguish the two ticket mechanisms and show how region, date, transport, family coordination and work/school timing can matter. Scheduled participants are not evidence of actual attendance or player interaction; overseas access, individual eligibility, local stock and character exposure remain unknown.',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2010-10-29 six-date regional schedule separate from the 2010-11-03 later Kansai/Tokai announcement, the 2010-11-16 Hiroshima pre-event plan, and the 2010-11-17 theater-edition individual schedule. A first-press standard Type A/B ticket belongs to the nationwide group-handshake route and does not guarantee a chosen member; the Chara-ani theater-edition route is separately member-selected with a specific time slot. Do not infer actual attendance from scheduled names, local availability, overseas ordering, or player awareness. Encounter options may include an already-held valid ticket, a feasible trip, family/guardian coordination where the notice applies, work/school conflict, later news, no interest, or skipping; travel/time/money consequences must be causal and proportionate, not penalties for low spending. No member affection or conversation outcome is implied. All writing remains research-only until connected to runtime/save/replay and played.',
  evidence: [
    ...sourceRows.map((row) => `${pack}/sources.json#${row.id}`),
    ...claimRows.map((row) => `${pack}/claims.json#${row.id}`),
    ...groupEventRows.map((row) => `${pack}/events.json#${row.id}`),
    `${pack}/events.json#akb-2010-beginner-single-release`,
    'docs/research/akb-2010-beginner-handshake-regional-and-ticket-routes-h184.md',
  ],
  partial_mechanism_verified: false,
  tested_engine: 'growth-0.12.0',
  note: 'Source research and original conditional encounter design only; no runtime, save/replay, travel simulation, ticket eligibility, cross-border access or player route is implemented or tested.',
};

const expectedCounts = { sources: 951, claims: 947, events: 767, memberEvents: 2875 };
if (sources.length !== expectedCounts.sources || claims.length !== expectedCounts.claims || events.length !== expectedCounts.events || memberEvents.length !== expectedCounts.memberEvents) throw new Error('H184 base counts changed; re-audit before applying');
if (historyMatrix.rows.some((row) => row.id === 'H184')) throw new Error('H184 already exists; refusing to duplicate the research batch');
if (sourceRows.some((row) => sources.some((existing) => existing.id === row.id))) throw new Error('H184 source IDs already exist');
if (claimRows.some((row) => claims.some((existing) => existing.id === row.id))) throw new Error('H184 claim IDs already exist');
if (groupEventRows.some((row) => events.some((existing) => existing.id === row.id))) throw new Error('H184 group-event IDs already exist');

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupEventRows);
historyMatrix.rows.push(historyRow);
historyMatrix.rows.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
historyMatrix.counts.rows = historyMatrix.rows.length;
historyMatrix.counts.checks = historyMatrix.rows.filter((row) => row.id !== 'H19').length;
historyMatrix.counts.gap = historyMatrix.rows.filter((row) => row.runtime_status === 'gap').length;
historyMatrix.counts.partial_mechanism = historyMatrix.rows.filter((row) => row.runtime_status === 'partial_mechanism').length;
historyMatrix.counts.reference_study_only = historyMatrix.rows.filter((row) => ['not_applicable_reference_study', 'reference_study_only'].includes(row.runtime_status)).length;
historyMatrix.counts.fully_verified_contracts = historyMatrix.rows.filter((row) => row.runtime_status === 'full' && row.runtime_verified === true).length;

write(`${pack}/sources.json`, sources);
write(`${pack}/claims.json`, claims);
write(`${pack}/events.json`, events);
write('config/qa/history-interaction-matrix.json', historyMatrix);
console.log(JSON.stringify({
  batch: 'H184', sourcesAdded: sourceRows.length, claimsAdded: claimRows.length,
  groupEventsAdded: groupEventRows.length, memberEventCandidatesAdded: 0, distinctMemberYearsAdded: 0,
  totalSources: sources.length, totalClaims: claims.length, totalGroupEvents: events.length,
  totalMemberEventCandidates: memberEvents.length, historyMatrixRows: historyMatrix.counts.rows,
  historyMatrixChecks: historyMatrix.counts.checks,
}, null, 2));
