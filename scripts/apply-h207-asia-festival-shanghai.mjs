import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  people: 'data/research/2026-10-25-member-chronology/staged-members.json',
  matrix: 'config/qa/history-interaction-matrix.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read(paths.sources);
const claims = read(paths.claims);
const events = read(paths.events);
const memberEvents = read(paths.memberEvents);
const people = read(paths.people);
const matrix = read(paths.matrix);

if (sources.length !== 1157 || claims.length !== 1147 || events.length !== 955 || memberEvents.length !== 3493 || matrix.counts.rows !== 207 || matrix.counts.checks !== 206) {
  throw new Error('H207 baseline changed; stop and reconcile current research data before applying.');
}
if (matrix.rows.some((row) => row.id === 'H207') || sources.some((row) => row.id === 'AKB15-S1158')) {
  throw new Error('H207 already exists; refusing to append twice.');
}

const sourceRows = [
  {
    id: 'AKB15-S1158', title: 'AKB48 Team 8官方：Asia Festival Shanghai出演成員預告',
    url: 'https://www.akb48team8.jp/news/list/20190702-103038302905217.php',
    published_at: '2019-07-02', publication_date_status: 'Official archive gives 2019-07-02.', retrieved_at: '2026-10-29',
    source_level: 'A_official_pre_event_cast_announcement',
    observed_via: 'Directly opened official Team 8 archive. Announces the 2019-08-24 Shanghai concert and names eight scheduled AKB48 performers; says 64 members will gather. This is a pre-event roster, not proof of individual completion or player access.',
    content_sensitivity: 'public_scheduled_event_and_member_roster', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1148'],
  },
  {
    id: 'AKB15-S1159', title: 'Music Culture：Asia Festival Shanghai完場報道與具名AKB48演出者',
    url: 'https://www.music-culture.info/1908',
    published_at: '2019-08-26', publication_date_status: 'Article page states 2019-08-26.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_post_event_report',
    observed_via: 'Directly opened contemporaneous report. Names the eight AKB48 participants; reports seven groups and 64 members, a two-part event, Fan Meeting activities and high-touch after Part 1, and a 27-song joint concert opened by 「AKB参上」 and ending with all members performing 「恋するフォーチュンクッキー」. Reports Mukaichi Mion’s public post-event comment; do not generalize her view to all members or fans.',
    content_sensitivity: 'public_event_outcome_and_member_statement_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1149', 'AKB15-C1150', 'AKB15-C1155'],
  },
  {
    id: 'AKB15-S1160', title: '看看新聞／新浪：Asia Festival Shanghai當日活動報道',
    url: 'https://k.sina.cn/article/6145283913_16e49974902000sd07.html',
    published_at: '2019-08-25', publication_date_status: 'Page states 2019-08-25 21:34 and credits 看看新聞 KNEWS reporters.', retrieved_at: '2026-10-29',
    source_level: 'B_contemporaneous_local_post_event_report',
    observed_via: 'Directly opened report republished on Sina. Describes the Shanghai event as 10:00–22:00, reports a two-and-a-half-hour high-touch period and says one high-touch ticket enabled contact with 32 members. Treat timings and ticket operation as this outlet’s reporting, not independently verified official terms; its interview excerpts are individual opinions.',
    content_sensitivity: 'public_event_report_and_anonymous_fan_interviews', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1151'],
  },
  {
    id: 'AKB15-S1161', title: '古屋遙：Asia Festival 2019 in SHANGHAI創意與舞台設計回顧',
    url: 'https://harukafuruya.com/gallery/asiafestival2019/',
    published_at: null, publication_date_status: 'Portfolio page has no publication date in the opened page; retrieved 2026-10-29.', retrieved_at: '2026-10-29',
    source_level: 'C_creative_director_first_person_project_portfolio',
    observed_via: 'Directly opened project portfolio by the credited creative director. It describes the event’s airship journey through Asia concept, virtual 3D environments changing by group, real/virtual lighting interaction and 27-song visual production. This is the creator’s account of the design, not an independent technical audit.',
    content_sensitivity: 'public_stage_design_and_creative_concept', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1152'],
  },
  {
    id: 'AKB15-S1162', title: 'SGO48 Fansite Manager’s Diary：上海場記者會與大麥購票連結',
    url: 'https://etheremeral.wixsite.com/sgo48/managers-diary/1908042000',
    published_at: '2019-08-04', publication_date_status: 'Fansite page gives 04.08.2019; body dates press conference to 2019-08-01.', retrieved_at: '2026-10-29',
    source_level: 'C_unofficial_fansite_press_conference_and_ticket_route_note',
    observed_via: 'Directly opened Vietnamese-language SGO48 fansite page. It says representatives attended an 2019-08-01 press conference and links damai.cn for Chinese fans and en.damai.cn for fans abroad. The page explicitly disclaims official SGO48 or fanclub status; the links are not proof of seller rules, eligibility, language support, payment success, or ticket purchase.',
    content_sensitivity: 'public_fansite_event_access_information', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1153'],
  },
  {
    id: 'AKB15-S1163', title: 'Team SH應援個人遠征記：Asia Festival Shanghai交通與取票回憶',
    url: 'https://ameblo.jp/akb48teamsh/entry-12571043042.html',
    published_at: null, publication_date_status: 'Direct page contains no visible publication date; original post date remains unknown. Event-day details are the author’s retrospective account.', retrieved_at: '2026-10-29',
    source_level: 'D_single_fan_first_person_retrospective',
    observed_via: 'Directly opened public fan blog. One author recounts a five-hour flight delay on 2019-08-23, collecting a ticket at a Damai office with reservation number and passport the next morning, choosing a hotel near transit because closer hotels seemed more expensive, and reaching the venue before the 10:00 Fan Meeting. This is one person’s story, not a general ticket rule, travel-delay probability, attendance statistic, or verified sales count.',
    content_sensitivity: 'public_fan_testimony_about_personal_travel', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: ['AKB15-C1154'],
  },
];

const claimRows = [
  { id: 'AKB15-C1148', claim: 'AKB48 Team 8官方於2019-07-02公布8名AKB48預定出演者，並稱64名成員將於2019-08-24在上海集結；這只證明演前安排。', source_ids: ['AKB15-S1158'], event_date: '2019-08-24', known_since: '2019-07-02', date_precision: 'official pre-event cast notice', verification_status: 'verified_official_schedule_only; individual completion must be checked against post-event reports', scope: 'Do not infer attendance, travel, ticket access, or viewing by a player from the roster announcement.', sensitivity: 'public_scheduled_cast_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1149', claim: 'Music Culture於2019-08-26報道上海場已完成，七團同台、共64名成員，並具名列出岡田奈々、小栗有以、柏木由紀、倉野尾成美、谷口めぐ、向井地美音、武藤十夢及横山由依八位AKB48出演者。', source_ids: ['AKB15-S1159', 'AKB15-S1160'], event_date: '2019-08-24', known_since: '2019-08-25', date_precision: 'contemporaneous reports one or two days after event', verification_status: 'verified_post_event_named_akb48_participants_and_group_count', scope: 'This documents public event participation on one date only; it does not establish continuous AKB48 membership or player presence.', sensitivity: 'public_event_roster_and_group_count', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1150', claim: 'Music Culture記載上海場先舉行以小型演出、遊戲及送禮等內容為主的Fan Meeting，之後有high-touch；第二部聯合演唱會由64人演出27首歌曲，以「AKB参上」揭幕、安可全員演唱「恋するフォーチュンクッキー」。', source_ids: ['AKB15-S1159'], event_date: '2019-08-24', known_since: '2019-08-26', date_precision: 'contemporaneous event report', verification_status: 'verified_reported_two_part_event_and_joint_concert', scope: 'The report documents event segments; it does not prove every ticket-holder accessed every segment or that a player attended.', sensitivity: 'public_event_schedule_and_setlist_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1151', claim: '看看新聞KNEWS的同期報道把活動描述為10:00至22:00，稱擊掌會約2.5小時，並報道一張擊掌券可與32名成員擊掌；這些時長及票券運作按該媒體口徑保存，未取得官方規則獨立核對。', source_ids: ['AKB15-S1160'], event_date: '2019-08-24', known_since: '2019-08-25', date_precision: 'contemporaneous local media report', verification_status: 'reported_by_one_contemporaneous_outlet; ticket_terms_not_independently_confirmed', scope: 'Keep as attributed media description, not as a universal ticket eligibility rule or player outcome.', sensitivity: 'public_event_timing_and_reported_ticket_operation', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1152', claim: '創意總監古屋遙的專案回顧稱舞台採「亞洲飛船旅行」概念，以隨團體更換的3D虛擬佈景呈現亞洲旅程，並讓虛擬／實體燈光交互呼應；她稱製作涵蓋27首歌曲。', source_ids: ['AKB15-S1161'], event_date: '2019-08-24', known_since: null, date_precision: 'event date stated on undated creator portfolio', verification_status: 'creator_portfolio_first_person_account; design narrative not independently audited', scope: 'Use as attributed visual-design documentation and inspiration for an original scene; do not reproduce protected stage footage or assert technical verification.', sensitivity: 'public_creative_work_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1153', claim: 'SGO48非官方Fansite於2019-08-04的越南語記事記錄8月1日記者會，並列出damai.cn（中國粉絲）及en.damai.cn（海外粉絲）連結；該頁明示並非官方網站或官方Fanclub。', source_ids: ['AKB15-S1162'], event_date: '2019-08-01', known_since: '2019-08-04', date_precision: 'fansite article date and reported press-conference date', verification_status: 'unofficial_fansite_route_snapshot; no official seller terms verified', scope: 'The links indicate a reported information route only; do not infer eligibility, accessible language, successful purchase, payment method, or attendance.', sensitivity: 'public_fansite_ticket_route_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1154', claim: '一名Team SH粉絲的公開個人遠征記述其航班延誤五小時，翌晨以預約號及護照在大世界附近的大麥辦公室取票，並因較近酒店較貴而選擇交通方便但需乘地鐵的住宿；這只是一人的回憶，原文刊登日未確認。', source_ids: ['AKB15-S1163'], event_date: '2019-08-24', known_since: null, date_precision: 'author dates the delay to 2019-08-23 and venue trip to 2019-08-24; publication date unknown', verification_status: 'single_public_first_person_account_only; no generalization', scope: 'May inspire a clearly fictional composite journey about cascading time and cost constraints; never set delay odds or official ticket rules from this account.', sensitivity: 'public_fan_testimony_about_individual_travel', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
  { id: 'AKB15-C1155', claim: 'Music Culture報道向井地美音在活動後表示，各團體的特色演出、限定合作及WRD48選拔亮相令她覺得活動看點豐富，並稱成員間連結加深、期待日後再與世界各地夥伴演出；這是被報道的公開感想。', source_ids: ['AKB15-S1159'], event_date: '2019-08-24', known_since: '2019-08-26', date_precision: 'post-event statement reported two days after event', verification_status: 'verified_media_attributed_public_statement; not a universal member or fan response', scope: 'Treat as a public work-related statement, not a personal message or private feeling directed at a player.', sensitivity: 'public_member_statement_metadata', rights_status: 'metadata_and_limited_factual_paraphrase_only', valid_from: null, valid_to: null },
];

const groupEvents = [
  { id: 'akb-2019-asia-festival-shanghai-announced-2019-07-02', event_date: '2019-08-24', known_since: '2019-07-02', kind: 'asia_festival_shanghai_pre_event_akb_cast_announcement', source_ids: ['AKB15-S1158'], claim_ids: ['AKB15-C1148'], verification_status: 'official scheduled cast only; completion is supported separately by post-event reporting', actual_attendance: 'Official Team 8 archive announced eight AKB48 members and 64 members in total before the event.', playability: 'research_only; no player awareness, purchase, travel, attendance, or viewing is inferred', scope_note: 'Keep the announcement distinct from completed-event evidence and individual player eligibility.' },
  { id: 'akb-2019-asia-festival-shanghai-fan-meeting-and-high-touch-2019-08-24', event_date: '2019-08-24', known_since: '2019-08-25', kind: 'asia_festival_shanghai_fan_meeting_and_high_touch_reported_completed', source_ids: ['AKB15-S1159', 'AKB15-S1160'], claim_ids: ['AKB15-C1150', 'AKB15-C1151'], verification_status: 'contemporaneous outcome reports; ticket-operation detail attributed to KNEWS only', actual_attendance: 'Reports describe a first-part Fan Meeting followed by a high-touch event. KNEWS gives the day as 10:00–22:00, high-touch as 2.5 hours and says one pass covered 32 members; official terms have not been independently recovered.', playability: 'research_only; attendance and ticket access require character-specific evidence and remain unimplemented', scope_note: 'Do not infer every ticket type covered both parts or that all audience members met a preferred member.' },
  { id: 'akb-2019-asia-festival-shanghai-joint-concert-2019-08-24', event_date: '2019-08-24', known_since: '2019-08-25', kind: 'asia_festival_shanghai_joint_concert_64_members_27_songs', source_ids: ['AKB15-S1159', 'AKB15-S1160'], claim_ids: ['AKB15-C1149', 'AKB15-C1150', 'AKB15-C1155'], verification_status: 'contemporaneous post-event report with eight named AKB48 participants and attributed member statement', actual_attendance: 'Music Culture reports seven groups, 64 members, eight named AKB48 participants, 27 songs and Mukaichi Mion’s public post-event comment.', playability: 'research_only; no player attendance or universal audience reaction is inferred', scope_note: 'Counts and comment remain attributed to the reporting source; a group event does not imply every listed member had an individual spotlight.' },
  { id: 'akb-2019-asia-festival-shanghai-airship-virtual-stage-concept-2019-08-24', event_date: '2019-08-24', known_since: '2026-10-29', kind: 'asia_festival_shanghai_airship_journey_virtual_stage_design', source_ids: ['AKB15-S1161'], claim_ids: ['AKB15-C1152'], verification_status: 'credited creative director’s undated project portfolio, accessed 2026-10-29', actual_attendance: 'The portfolio describes an airship journey through Asia, group-specific 3D virtual environments and interaction between virtual and physical stage lighting.', playability: 'research_only; design notes may inspire original scene assets but are not permission to copy source imagery', scope_note: 'This records the creator’s design account, not a technical audit or proof of individual audience interpretation.' },
  { id: 'akb-2019-asia-festival-shanghai-ticket-route-fansite-snapshot-2019-08-01', event_date: '2019-08-01', known_since: '2019-08-04', kind: 'asia_festival_shanghai_reported_cn_and_en_damai_links', source_ids: ['AKB15-S1162'], claim_ids: ['AKB15-C1153'], verification_status: 'nonofficial SGO48 fansite report; seller rules and purchaser eligibility unknown', actual_attendance: 'A nonofficial SGO48 fansite listed separate damai.cn and en.damai.cn links for Chinese and overseas fans after an Aug. 1 press event.', playability: 'research_only; do not present these links as verified universal routes or current ticket availability', scope_note: 'Use only as evidence of a reported information path, not as a rule about nationality, language, or successful access.' },
  { id: 'akb-2019-asia-festival-shanghai-single-fan-travel-account-2019-08-23', event_date: '2019-08-23', known_since: null, kind: 'asia_festival_shanghai_single_fan_travel_testimony', source_ids: ['AKB15-S1163'], claim_ids: ['AKB15-C1154'], verification_status: 'one public fan’s retrospective account; publication date and general prevalence unknown', actual_attendance: 'One author recounts a flight delay, transit and hotel trade-offs, and passport-based ticket pickup in the author’s own trip. No population or sales inference is made.', playability: 'research_only; may inform a fictional composite with choices to miss, defer, or change plans; no delay odds are derived', scope_note: 'Do not identify this individual in gameplay or generalize the trip details to all fans.' },
].map((row) => ({ generation: null, member_ids: [], member_names_ja: [], date_precision: '2019 event or announcement date as stated in source', ...row }));

const byName = new Map(people.map((person) => [person.name_ja, person]));
const performers = [
  ['岡田奈々', 14, '14期'], ['小栗有以', null, 'チーム8'], ['柏木由紀', 3, '3期'], ['倉野尾成美', null, 'チーム8'],
  ['谷口めぐ', 15, '15期'], ['向井地美音', 15, '15期'], ['武藤十夢', 12, '12期'], ['横山由依', 9, '9期'],
];
const newMemberYearNames = performers.filter(([name]) => !byName.get(name)?.membership_years_verified.includes(2019)).map(([name]) => name);
const memberRows = performers.map(([name, generation, cohort]) => {
  const person = byName.get(name);
  if (!person) throw new Error(`H207 cannot resolve unified member identity: ${name}`);
  return {
    id: `akb15-member-h207-${person.id.split(':')[1]}-asia-festival-shanghai-20190824`, generation, cohort, member_id: person.id, member_name_ja: name,
    event_date: '2019-08-24', announcement_date: '2019-07-02', known_since: '2019-08-25', kind: '2019_akb_member_asia_festival_shanghai_public_participation_candidate',
    topic_group: 'akb48_2019_asia_festival_shanghai_shared_group_performance', related_event_id: 'akb-2019-asia-festival-shanghai-joint-concert-2019-08-24',
    related_event_ids: ['akb-2019-asia-festival-shanghai-announced-2019-07-02', 'akb-2019-asia-festival-shanghai-joint-concert-2019-08-24'],
    source_ids: ['AKB15-S1158', 'AKB15-S1159'], claim_ids: ['AKB15-C1148', 'AKB15-C1149'],
    verification_status: 'Official pre-event roster and contemporaneous completion report support one 2019-08-24 public AKB48 activity slice; no continuous membership interval inferred.',
    content_sensitivity: 'public_group_performance_participation_metadata', member_year_counted: true,
    participation_role: 'Named among the eight AKB48 participants at the completed seven-group event; no individual unit, speaking role, or player interaction is inferred for this member.',
    playability: 'research_only; a shared group topic does not assert that a character knew, watched, attended, or preferred this member', research_target_tier: 'historical_member_topic_reference_non_mandatory',
    date_precision: '2019-08-24 completed event; named in official advance roster and contemporaneous report published 2019-08-26',
    scope_note: 'One dated public event slice only. It does not establish formal accession, departure, service throughout 2019, or presence at another activity.',
  };
});
const mukaichi = byName.get('向井地美音');
memberRows.push({
  id: 'akb15-member-h207-mukaichi-mion-asia-festival-shanghai-public-comment-20190824', generation: 15, cohort: '15期', member_id: mukaichi.id, member_name_ja: '向井地美音',
  event_date: '2019-08-24', announcement_date: null, known_since: '2019-08-26', kind: '2019_akb_member_asia_festival_shanghai_reported_public_reflection',
  topic_group: 'akb48_2019_asia_festival_shanghai_mukaichi_public_comment', related_event_id: 'akb-2019-asia-festival-shanghai-joint-concert-2019-08-24',
  related_event_ids: ['akb-2019-asia-festival-shanghai-joint-concert-2019-08-24'], source_ids: ['AKB15-S1159'], claim_ids: ['AKB15-C1155'],
  verification_status: 'Contemporaneous outlet attributes a public post-event reflection to Mukaichi; paraphrased only and not treated as private feeling.',
  content_sensitivity: 'public_member_statement_metadata', member_year_counted: true,
  participation_role: 'Music Culture attributed a public reflection about the event’s cross-group collaborations and members meeting again; no audience response or personal message is inferred.',
  playability: 'research_only; no fictional member-to-player dialogue or affection is created', research_target_tier: 'historical_member_topic_reference_non_mandatory',
  date_precision: 'post-event comment reported on 2019-08-26 about the 2019-08-24 event',
  scope_note: 'A separately sourceable public comment within the same event; it does not create a second day of membership or establish an individual private reaction.',
});

for (const [name] of performers) {
  const person = byName.get(name);
  const hasYear = person.membership_years_verified.includes(2019);
  if (hasYear) continue;
  person.membership_years_verified.push(2019);
  person.membership_years_verified.sort((a, b) => a - b);
  person.membership_intervals_verified.push({
    valid_from: null, valid_to: null, activity_presence_at: '2019-08-24',
    interval_type: 'date-specific public AKB48 group performance roster and completed event report; no continuous membership interval inferred',
    source_ids: ['AKB15-S1159'],
    verification_status: 'Contemporaneous post-event report names this member among the eight AKB48 participants at the completed Shanghai event; one-date evidence only.',
    scope: 'This event-date slice does not establish formal accession, departure, service throughout 2019, or presence at any other event.',
  });
}

const matrixRow = {
  id: 'H207', subject: '2019 Shanghai Asia Festival：Fan Meeting、擊掌會、跨團演出、舞台設計及遠征媒體路徑', year_range: '2019',
  claim_ids: claimRows.map((row) => row.id), claim_source: paths.claims,
  research_status: 'official advance AKB roster plus contemporaneous post-event reports; creator portfolio for stage concept; local fansite and one fan travel account retained at lower evidence tiers; ticket eligibility, region access, and player outcomes remain unknown',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: 'Keep the 2019-07-02 AKB48 roster announcement distinct from completed Shanghai participation; contemporaneous Music Culture reporting names eight AKB48 performers and reports seven groups/64 members. Preserve the two-part Fan Meeting/high-touch and joint concert, the outlet-attributed 10:00–22:00 / 2.5-hour / 32-member high-touch description, and the 27-song concert as source-attributed details. Attribute the airship/virtual-set concept to creative director Haruka Furuya’s portfolio. Mark Damai CN/EN routes as a nonofficial SGO48 fansite snapshot, and ticket pickup/passport/travel delays as one fan’s retrospective only. No universal access, livestream, ticket sales, player attendance, or generic delay probabilities are established. Add date-only activity slices for the eight named AKB48 members and Mukaichi’s separately reported public comment; do not infer full-year service. All content remains research-only; runtime/save/replay and frozen v0.11 remain untouched.',
  evidence: [
    ...sourceRows.map((row) => `${paths.sources}#${row.id}`),
    ...claimRows.map((row) => `${paths.claims}#${row.id}`),
    ...groupEvents.map((row) => `${paths.events}#${row.id}`),
    ...memberRows.map((row) => `${paths.memberEvents}#${row.id}`),
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'Research-only. Six sources, eight claims, six group-topic rows, eight shared AKB48 participation candidates and one separately reported public comment. Four previously unrecorded 2019 member activity slices were added; the complete member-year denominator remains unknown.',
};

sources.push(...sourceRows);
claims.push(...claimRows);
events.push(...groupEvents);
memberEvents.push(...memberRows);
matrix.rows.push(matrixRow);
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.gap += 1;

write(paths.sources, sources);
write(paths.claims, claims);
write(paths.events, events);
write(paths.memberEvents, memberEvents);
write(paths.people, people);
write(paths.matrix, matrix);
console.log(JSON.stringify({ sources_added: sourceRows.length, claims_added: claimRows.length, events_added: groupEvents.length, member_event_rows_added: memberRows.length, new_member_years: newMemberYearNames.length, new_member_year_names: newMemberYearNames, totals: { sources: sources.length, claims: claims.length, events: events.length, member_event_rows: memberEvents.length, matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks } }, null, 2));
