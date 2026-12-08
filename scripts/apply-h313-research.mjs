import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
  validator: 'scripts/validate-r15-research.mjs',
  validation: 'output/r15/research-validation.json',
};
const read = (key) => JSON.parse(readFileSync(path.resolve(root, files[key]), 'utf8'));
const write = (key, value) => writeFileSync(path.resolve(root, files[key]), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const sources = read('sources'), claims = read('claims'), events = read('events'), members = read('members');
const coverage = read('coverage'), matrix = read('matrix'), summary = read('summary');
const validation = read('validation');
const baseline = { sources: 1358, claims: 1369, events: 1068, members: 3969, rows: 301, checks: 300, gap: 284, validation: 314, years: 989, dates: 2586 };
if (sources.length !== baseline.sources || claims.length !== baseline.claims || events.length !== baseline.events || members.length !== baseline.members ||
    matrix.counts.rows !== baseline.rows || matrix.counts.checks !== baseline.checks || matrix.counts.gap !== baseline.gap ||
    coverage.counts.source_member_event_candidate_rows !== baseline.members || coverage.counts.known_verified_member_year_records !== baseline.years ||
    coverage.counts.verified_member_year_denominator !== null || validation.passed !== baseline.validation || validation.failed !== 0 ||
    readFileSync(path.resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8').length === 0) {
  throw new Error('H312 baseline changed or has not passed the research validator; refusing H313 apply.');
}
const ids = {
  overview: 'AKB15-S1360', sapporo: 'AKB15-S1361', nagoya: 'AKB15-S1362', sendai: 'AKB15-S1363',
  routeClaim: 'AKB15-C1370', rosterClaim: 'AKB15-C1371',
  event: 'akb-2009-river-national-handshake-tour-schedule', topic: 'akb_2009_river_national_handshake_tour_scheduled_shared_topic', matrix: 'H313',
};
const urls = [
  'https://www.akb48.co.jp/news/detailpage/6111',
  'https://www.akb48.co.jp/news/detailpage/6064',
  'https://www.akb48.co.jp/news/detailpage/6015',
  'https://www.akb48.co.jp/news/detail.php?id=6037',
];
if (sources.some((row) => Object.values(ids).includes(row.id) || urls.includes(row.url)) || claims.some((row) => [ids.routeClaim, ids.rosterClaim].includes(row.id)) ||
    events.some((row) => row.id === ids.event) || members.some((row) => row.topic_group === ids.topic) || matrix.rows.some((row) => row.id === ids.matrix)) {
  throw new Error('H313 identifiers, event or URLs already exist; refusing duplicate apply.');
}
const namesByStop = [
  { city: '広島', date: '2009-11-07', announcement: '2009-11-02', source: ids.overview, venue: 'マリーナホップ 駐車場内特設会場', ticket: '10:00', start: '14:00', end: '16:15', names: ['板野友美','北原里英','小嶋陽菜','篠田麻里子','高城亜樹','前田敦子','峯岸みなみ','宮崎美穂','大島優子','河西智美','指原莉乃','渡辺麻友'] },
  { city: '札幌', date: '2009-11-22', announcement: '2009-11-15', source: ids.sapporo, venue: 'サッポロファクトリーホール', ticket: '10:00', start: '13:30', end: '16:00', names: ['板野友美','北原里英','小嶋陽菜','前田敦子','峯岸みなみ','宮崎美穂','大島優子','小野恵令奈','河西智美','宮澤佐江','指原莉乃','渡辺麻友'] },
  { city: '仙台', date: '2009-11-29', announcement: '2009-11-24', source: ids.sendai, venue: '泉パークタウン タピオ 南館ノースコート', ticket: '10:00', start: '12:30', end: '14:45', names: ['板野友美','北原里英','小嶋陽菜','高橋みなみ','前田敦子','峯岸みなみ','大島優子','小野恵令奈','河西智美','宮澤佐江','柏木由紀','渡辺麻友'] },
  { city: '名古屋', date: '2009-12-06', announcement: '2009-11-30', source: ids.nagoya, venue: '名古屋港ガーデン埠頭臨港緑園 つどいの広場', ticket: '10:00', start: '13:00', end: '17:00', names: ['板野友美','北原里英','小嶋陽菜','高橋みなみ','前田敦子','峯岸みなみ','大島優子','小野恵令奈','河西智美','宮澤佐江','柏木由紀','渡辺麻友'], note: 'CBCラジオ公開録音も予定として案内' },
  { city: '大阪', date: '2009-12-12', announcement: '2009-11-24', source: ids.sendai, venue: '千里セルシー セルシー広場', ticket: '10:00', start: '13:00', end: '16:45' },
  { city: '福岡', date: '2009-12-13', announcement: '2009-11-24', source: ids.sendai, venue: 'ホークスタウンモール ドーム前広場', ticket: '10:00', start: '12:30', end: '15:00' },
];
const names = [...new Set(namesByStop.flatMap((stop) => stop.names ?? []))];
if (names.length !== 16) throw new Error(`H313 expected 16 unique scheduled roster names, found ${names.length}.`);
const people = names.map((name) => {
  const rows = coverage.members.filter((row) => row.name_ja === name);
  if (rows.length !== 1) throw new Error(`H313 expected one canonical member row for ${name}; found ${rows.length}.`);
  const person = rows[0], label = person.cohort_labels.find((item) => /^\d+(?:\.\d+)?期$/.test(item));
  if (!label) throw new Error(`H313 member cohort unresolved for ${name}.`);
  return { name, person, label, generation: Number.parseFloat(label) };
});
const backupDir = path.resolve(root, 'output/r15/backups/h313-before-apply');
mkdirSync(backupDir, { recursive: false });
for (const relative of Object.values(files)) {
  const from = path.resolve(root, relative), to = path.resolve(backupDir, relative.replaceAll('/', '__'));
  mkdirSync(path.dirname(to), { recursive: true });
  copyFileSync(from, to);
}
const sourceRows = [
  {
    id: ids.overview, title: 'AKB48官方新聞：RIVER 全国握手会活動六站日程與共通注意事項', url: urls[0], published_at: '2009-11-02',
    publication_date_status: 'The directly opened official notice displays 2009.11.02.', retrieved_at: '2026-11-15',
    source_level: 'A_contemporaneous_official_event_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official news notice dated 2009-11-02. It announces six planned RIVER national-handshake stops in Hiroshima (Nov. 7), Sapporo (Nov. 22), Sendai (Nov. 29), Nagoya (Dec. 6), Osaka (Dec. 12), and Fukuoka (Dec. 13). It gives Hiroshima planned distribution/event/end times and a planned 12-name roster; states that a participation ticket is enclosed in first-manufacture RIVER copies; one ticket permits one handshake with one group chosen from groups announced on the day; tickets cannot be transferred/resold; travel and lodging are self-funded; queue numbers are random; early overnight/morning queues are prohibited; rain does not itself cancel; venue details vary and schedule/event may change or be cancelled. This is advance information, not proof of completed stops, attendance, CD availability, or a player’s access.',
    content_sensitivity: 'Public event schedule and organizer rules; no private information.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.routeClaim, ids.rosterClaim],
    retrieval_status: 'Official event notice opened directly. The schedule and rules are attributed to the announcement; no post-event confirmation is included in this source.',
  },
  {
    id: ids.sapporo, title: 'AKB48官方新聞：RIVER 札幌会場時間與預定參加成員', url: urls[1], published_at: '2009-11-15',
    publication_date_status: 'The directly opened official notice displays 2009.11.15.', retrieved_at: '2026-11-15',
    source_level: 'A_contemporaneous_official_event_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2009-11-15. It lists the planned 2009-11-22 Sapporo Factory Hall schedule: ticket-number distribution at 10:00, event start 13:30, handshake end scheduled for 16:00, and twelve planned members. It explicitly allows member changes due to sudden illness or similar circumstances. It does not prove the event or any named member’s attendance occurred.',
    content_sensitivity: 'Public planned work schedule; no health details copied.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.routeClaim, ids.rosterClaim],
    retrieval_status: 'Official pre-event schedule directly opened; all date/time and roster information is planned rather than as-run evidence.',
  },
  {
    id: ids.nagoya, title: 'AKB48官方新聞：RIVER 愛知会場預定成員與CBCラジオ公開錄音安排', url: urls[2], published_at: '2009-11-30',
    publication_date_status: 'The directly opened official notice displays 2009.11.30.', retrieved_at: '2026-11-15',
    source_level: 'A_contemporaneous_official_event_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official notice dated 2009-11-30. It lists the planned 2009-12-06 Nagoya Port Green Wharf gathering-place event, number-ticket distribution at 10:00, start 13:00, handshake end scheduled for 17:00, twelve planned members, and a CBC Radio public recording. The page allows member changes due to sudden illness or similar circumstances; it does not confirm the public recording, event completion, final roster, or an individual member’s attendance.',
    content_sensitivity: 'Public planned work and programme schedule; no private information.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.routeClaim, ids.rosterClaim],
    retrieval_status: 'Official pre-event schedule directly opened; the CBC Radio recording and member lineup remain scheduled-only in this batch.',
  },
  {
    id: ids.sendai, title: 'AKB48官方新聞：RIVER 仙台會場與愛知／大阪／福岡時間資訊', url: urls[3], published_at: '2009-11-24',
    publication_date_status: 'The directly opened official news page displays the date in Japanese text as 2009年11月24日.', retrieved_at: '2026-11-15',
    source_level: 'A_contemporaneous_official_event_announcement_directly_opened',
    observed_via: 'Directly opened AKB48 official news page (detail.php?id=6037) dated 2009-11-24. It lists planned times/venues for Sendai (Nov. 29), Nagoya (Dec. 6), Osaka (Dec. 12), and Fukuoka (Dec. 13), including ticket distribution at 10:00 and the scheduled starts/end times. It gives a planned twelve-name Sendai roster, says venue ticket details differ, and repeats the one-ticket/one-group rule, self-paid travel/lodging, randomized numbered queue and other event rules. This pre-event notice does not establish actual completion, actual attendance, or actual final rosters.',
    content_sensitivity: 'Public planned event schedule and organizer rules; no private information.', rights_status: 'metadata_and_limited_factual_paraphrase_only', claims: [ids.routeClaim, ids.rosterClaim],
    retrieval_status: 'Official pre-event schedule directly opened. Time and roster details are preserved as planned; no post-event report content is incorporated.',
  },
];
const stopList = namesByStop.map(({ city, date, announcement, source, venue, ticket, start, end, names: roster = [], note }) => ({
  city, event_date: date, announcement_date: announcement, source_id: source, venue, planned_number_ticket_distribution: ticket,
  planned_start: start, planned_handshake_end: end, scheduled_member_names_ja: roster, ...(note ? { note } : {}),
}));
const claimRows = [
  {
    id: ids.routeClaim,
    claim: 'AKB48官方於2009-11-02宣布《RIVER》通常盤／初回製造分參加券對應的六站全国握手会：11月7日広島、11月22日札幌、11月29日仙台、12月6日名古屋、12月12日大阪、12月13日福岡；11月24日官方更新列出仙台、名古屋、大阪、福岡的票券整理與預定開始／結束時間，札幌與名古屋另有逐場時間公告。公告寫每張券參加一組、當日公布分組、不可轉讓或轉售、交通住宿自費、整理券號碼隨機、禁止前夜或早朝排隊；各地整理券內容不同，雨天舉行但內容仍可因天候／其他因素變更或取消。這些是主辦方預定日程與規則，不證明六站實際全部如期完成、最終每站cast、玩家持券或入場。',
    source_ids: [ids.overview, ids.sapporo, ids.nagoya, ids.sendai], event_date: '2009-11-07/2009-12-13', known_since: '2009-11-02', valid_from: null, valid_to: null,
    date_precision: 'Six planned dates span 2009-11-07 through 2009-12-13; the first-party schedule is dated 2009-11-02 with detailed updates dated 2009-11-15, 2009-11-24, and 2009-11-30. These are announced schedules, not as-run confirmations.',
    verification_status: 'Four directly opened contemporaneous official notices establish the planned tour dates, venues, published time windows, announced participant-ticket rules, and planned rosters at specified venues. No post-event report body was reviewed in this batch; a 2009-12-13 archive index title 「全国握手会終了！」 alone is not used to verify each stop or final roster.',
    claim_type: '2009_RIVER_NATIONAL_HANDSHAKE_SIX_STOP_ANNOUNCEMENT_AND_PUBLISHED_ACCESS_RULES', module: 'GROUP_EVENTS_AND_FAN_ACCESS', sensitivity: 'normal',
    content_sensitivity: 'Public announced schedule and consumer-facing event rules; no personal data.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Treat first-manufacture ticket inclusion, one ticket/one group, day-of group announcement, nontransferability, self-paid transport/lodging, numbered entry and differing venue details as the organizer’s published rules. Do not infer remaining CD stock, price, purchaser age or country eligibility, a successful ticket holder, a member-specific handshake, queue outcomes, attendance, actual completion at all six stops, or actual CBC recording. A planned end time is not actual closure.',
    content_review_status: 'Original research-only routes may make the nearest scheduled stop compete with work shifts, school, childcare, household budget, travel and possible lodging. A player may already have a ticket, decide whether acquiring a first-manufacture copy fits their means, skip all stops, choose among reachable dates, miss the schedule, or meet the group later through media. Access and player exposure must remain conditional; no route is implemented.',
  },
  {
    id: ids.rosterClaim,
    claim: `AKB48的2009-11-02広島公告及札幌（11-15）、仙台（11-24）、名古屋（11-30）各官方活動通知中，共具名列出預定出演的16名不同成員：${names.join('、')}。此為四個地點的事前預定名單合併去重；部分成員只在一站列名，名單會隨地點不同。公告允許臨時更改成員；這些名字只記作scheduled-only工作候選，不是活動完成、最終出席、全程巡迴cast或個人名場面證據。`,
    source_ids: [ids.overview, ids.sapporo, ids.nagoya, ids.sendai], event_date: '2009-11-07/2009-12-06', known_since: '2009-11-02', valid_from: null, valid_to: null,
    date_precision: 'The first available roster announcement is 2009-11-02 for Hiroshima; later site-specific pre-event notices are dated 2009-11-15, 2009-11-24, and 2009-11-30. Named people are retained only as planned participants at the listed stops.',
    verification_status: 'Directly opened first-party advance notices name sixteen unique people across four announced stop rosters. These sources are pre-event; they establish announced scheduling only, not completed individual work or final attendance.',
    claim_type: '2009_RIVER_NATIONAL_HANDSHAKE_TOUR_FOUR_SITE_SCHEDULED_MEMBER_ROSTERS', module: 'MEMBER_PUBLIC_WORK_SCHEDULE', sensitivity: 'normal',
    content_sensitivity: 'Public scheduled professional work; no private information.', rights_status: 'limited_factual_paraphrase_only',
    scope: 'Deduplicate to one tour-level scheduled candidate per named member, with the specific planned stops preserved on the row. Do not count this schedule as an individual completed topic or a member-year record. No unsupported roster is supplied for Osaka or Fukuoka.',
    content_review_status: 'A fictional player might notice one nearby stop, compare dates with school, shift work, caregiving and travel cost, or never learn of the tour; a candidate name is not evidence the player saw or met that person. Later stories may use a directly sourced completion report if found, but cannot convert this advance roster into a personal encounter.',
  },
];
const memberRows = people.map(({ name, person, label, generation }) => {
  const appearances = namesByStop.filter((stop) => stop.names?.includes(name));
  if (!appearances.length) throw new Error(`H313 named candidate lacks a matching scheduled stop: ${name}.`);
  const first = appearances[0];
  return {
    id: `akb15-member-h313-river-tour-${person.id.split(':').at(-1)}`, generation, cohort: label, member_id: person.id, member_name_ja: name,
    event_date: first.date, announcement_date: first.announcement, known_since: first.announcement,
    kind: 'officially_announced_river_national_handshake_tour_participant_scheduled_only', topic_group: ids.topic,
    related_event_id: ids.event, related_event_ids: [ids.event, 'akb-2009-river-yomiuriland-release-handshake-event'],
    source_ids: [...new Set(appearances.map((stop) => stop.source))], claim_ids: [ids.rosterClaim],
    verification_status: 'This person is named in one or more directly opened AKB48 pre-event venue rosters. The sources prove announced intended participation only; no final attendance, completed work, individual fan exchange, or personal response is claimed.',
    content_sensitivity: 'Publicly announced planned work; no private information.', member_year_counted: false,
    member_year_count_reason: 'Scheduled-only pre-event roster; no post-event evidence for a completed personal appearance was incorporated in H313.',
    research_target_tier: 'scheduled_only_candidate_non_mandatory',
    participation_role: `Scheduled-only tour candidate at ${appearances.map((stop) => `${stop.city} ${stop.date}`).join('、')}; no final attendance is asserted.`,
    planned_appearances: appearances.map((stop) => ({ event_date: stop.date, city: stop.city, venue: stop.venue, announcement_date: stop.announcement, source_id: stop.source })),
    playability: 'research_only; no schedule notification, copy/ticket purchase, travel, admission, handshake, member presence, final tour completion, memory, or saved player state is implemented',
    date_precision: `The earliest directly sourced planned stop for this member is ${first.city} on ${first.date}; later venue dates are separately identified as announced schedules.`,
    scope_note: 'One deduplicated tour-level candidate per member, not one counted topic per announced stop. The pre-event name list does not establish that the member attended or that a player encountered them.',
  };
});
const scheduledIds = people.map((row) => row.person.id);
const event = {
  id: ids.event, generation: null, member_ids: [], member_names_ja: [], scheduled_member_ids: scheduledIds,
  scheduled_member_names_ja: names, scheduled_stops: stopList,
  group_relation: 'AKB48官方於2009年11至12月公告《RIVER》全國握手會六站路線，橫跨広島、北海道札幌、宮城仙台、愛知名古屋、大阪與福岡；目前收錄的是主辦方的預定日程及四站預定名單，不視為每站已完成或成員實際到場。',
  event_date: '2009-11-07/2009-12-13', known_since: '2009-11-02', kind: 'river_release_national_handshake_tour_six_stop_schedule_scheduled_only',
  source_ids: sourceRows.map((row) => row.id), claim_ids: claimRows.map((row) => row.id),
  verification_status: 'Four official advance notices were directly opened and support six planned stops, detailed time windows, published access rules, and sixteen unique named scheduled participants at four stops. Event completion and final rosters are not established in this batch.',
  actual_attendance: 'Not established by H313. A 2009-12-13 official news archive index shows a later item titled 「全国握手会終了！」, but its article body was not retrieved here and the title alone does not establish each location, attendee count, or final member roster.',
  playability: 'research_only; an original player may encounter one reachable regional notice, compare the six dates with work, school, family, money and travel, proceed only if access conditions fit, skip or miss every stop, or learn the series later. The tour is not forced and no ticket purchase, admission, attendance, handshake or broadcast is implemented.',
  scope_note: 'Official schedules state that a RIVER first-manufacture copy included a participation ticket, one ticket covered one member group announced on the day, travel/lodging were self-funded, queue numbers were random, early overnight/morning waiting was prohibited, and venue details differed. These are published terms, not proof of stock, eligibility, a personal chosen member, a successful trip, or actual operation. The four participant rosters are plans only; Osaka and Fukuoka rosters are not supplied.',
  status_timeline: [
    { status: 'six_stop_route_and_common_rules_announced', date: '2009-11-02', source_ids: [ids.overview], note: 'Official advance schedule lists the six planned regions and initial Hiroshima timing/roster.' },
    { status: 'sapporo_site_schedule_and_roster_announced', date: '2009-11-15', source_ids: [ids.sapporo], note: 'Official notice supplies planned Sapporo time and member list.' },
    { status: 'sendai_and_remaining_stop_times_announced', date: '2009-11-24', source_ids: [ids.sendai], note: 'Official notice supplies Sendai planned roster and times for Sendai, Aichi, Osaka and Fukuoka.' },
    { status: 'nagoya_site_roster_announced', date: '2009-11-30', source_ids: [ids.nagoya], note: 'Official notice supplies planned Nagoya members and CBC Radio public-recording schedule.' },
  ], related_event_ids: ['akb-2009-river-yomiuriland-release-handshake-event'],
};
sources.push(...sourceRows); claims.push(...claimRows); events.push(event); members.push(...memberRows);
coverage.counts.source_member_event_candidate_rows += memberRows.length;
matrix.rows.push({
  id: ids.matrix, subject: '2009《RIVER》全國握手會六站路線：地域、預定名單、時間與票券規則',
  year_range: '2009-11-02 announcement / 2009-11-07 Hiroshima through 2009-12-13 Fukuoka planned stops / detail updates through 2009-11-30',
  claim_ids: claimRows.map((row) => row.id), claim_source: files.claims,
  research_status: '四份AKB48官方事前公告直讀六站計劃日程、其中四站具名預定名單、整理券時間、當日分組及交通住宿自費等規則；16人只建scheduled-only候選。2009-12-13官方索引雖列「全国握手会終了！」標題，本批未取得內文，不據此宣稱六站已完成或核實實際出席。',
  runtime_status: 'gap', runtime_verified: false,
  acceptance_contract: '玩家可依實際所在地域、票券取得情形、手頭預算、交通與住宿、工作班表、學業及照顧責任考慮六個日期之一，也可略過、錯過或事後才認識這條巡迴。保存單一券對一組、當日公布分組、各地規則不同、移動費用自付與整理券隨機編號等公告條件；不可保證每人均可入場、指定成員、每站如期完成或實際握手。16名成員只作公告名單的deduplicated scheduled-only候選，未增加已完成topic、人年或出席資料。research-only，runtime／存檔／replay未驗收。',
  evidence: [
    ...sourceRows.map((row) => `data/research/2026-10-25-akb-milestones/sources.json#${row.id}`),
    ...claimRows.map((row) => `data/research/2026-10-25-akb-milestones/claims.json#${row.id}`),
    `data/research/2026-10-25-akb-milestones/events.json#${ids.event}`,
    ...memberRows.map((row) => `data/research/2026-10-25-akb-milestones/member-events.json#${row.id}`),
    'docs/research/akb-2009-river-national-handshake-tour-h313.md',
  ],
  partial_mechanism_verified: false, tested_engine: 'growth-0.12.0',
  note: 'H313新增4個官方事前公告來源／2主張／1個全國巡迴group event／16名deduplicated scheduled-only成員候選；0已完成成員topic、人年、身份或日期履歷事實。完整人年分母unknown。research-only。',
});
matrix.counts.rows += 1; matrix.counts.checks += 1; matrix.counts.gap += 1;
if (matrix.counts.rows !== matrix.rows.length || matrix.counts.checks !== matrix.rows.filter((row) => row.id !== 'H19').length || matrix.counts.gap !== matrix.rows.filter((row) => row.runtime_status === 'gap').length) throw new Error('H313 matrix count reconciliation failed.');
Object.assign(summary, {
  sources: sources.length, claims: claims.length, group_event_research_rows: events.length, member_event_candidates: members.length,
  history_matrix_rows: matrix.counts.rows, history_matrix_checks: matrix.counts.checks, history_matrix_gaps: matrix.counts.gap,
  history_matrix_partial: matrix.counts.partial_mechanism, history_matrix_reference_only: matrix.counts.reference_study_only, history_matrix_full: matrix.counts.fully_verified_contracts,
  latest_batch: ids.matrix, latest_research_batch: ids.matrix, latest_batch_runtime_changed: false,
  latest_batch_sources_added: 4, latest_batch_claims_added: 2, latest_batch_group_events_added: 1, latest_batch_group_events_updated: 0,
  latest_batch_member_event_rows: 16, latest_batch_member_event_candidates_added: 16, latest_batch_new_member_years_added: 0,
  latest_batch_identity_records_added: 0, latest_batch_member_names: names, latest_batch_member_year_pairs: [], latest_batch_completed_member_topics: 0,
  latest_batch_scheduled_only_member_candidates: 16,
  latest_research_batch_counts: { sources: 4, claims: 2, group_events_added: 1, group_events_updated: 0, member_event_candidates_added: 16, member_years_added: 0, identities_added: 0 },
  latest_research_batch_note: 'H313: four directly opened AKB48 pre-event notices document the six-stop RIVER national handshake schedule, published route terms, and sixteen unique names across four site rosters. Six-stop completion and actual rosters were not established; all sixteen candidates remain scheduled-only and uncounted.',
  latest_batch_note: 'H313: six regional RIVER handshake stops as announced plans; no automatic access, completed tour, final roster, or personal member interaction inferred.',
  latest_batch_completed_member_topic_names: [], latest_batch_topic_counts: {},
  member_year_coverage: { ...summary.member_year_coverage, source_member_event_candidate_rows: coverage.counts.source_member_event_candidate_rows,
    known_verified_member_year_records: coverage.counts.known_verified_member_year_records, verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
    latest_batch_member_event_rows: 16, latest_batch_sources_added: 4, latest_batch_claims_added: 2, latest_batch_group_events_added: 1,
    latest_batch_member_event_rows_promoted: 0, latest_batch_completed_member_topics: 0, latest_batch_scheduled_only_member_candidates: 16,
    early_member_event_candidates: members.length - 42, latest_batch_member_names: names, latest_batch_member_year_pairs: [], deduplicated_member_year_records_added: 0 },
});
let validator = readFileSync(path.resolve(root, files.validator), 'utf8');
const replacements = [
  ['historyMatrix.counts.rows===301', 'historyMatrix.counts.rows===302'], ['historyMatrix.counts.checks===300', 'historyMatrix.counts.checks===301'],
  ['historyMatrix.counts.gap===284', 'historyMatrix.counts.gap===285'], ['sources.length===1358', 'sources.length===1362'],
  ['claims.length===1369', 'claims.length===1371'], ['groupEvents.length===1068', 'groupEvents.length===1069'],
  ['memberEvents.length===3969', 'memberEvents.length===3985'], ['source_member_event_candidate_rows===3969', 'source_member_event_candidate_rows===3985'],
];
for (const [before, after] of replacements) {
  if (!validator.includes(before)) throw new Error(`H313 expected validator token missing: ${before}`);
  validator = validator.replaceAll(before, after);
}
const marker = 'const result = {';
if (!validator.includes(marker) || validator.includes("check('H313 records the six-stop RIVER tour as announced, scheduled-only evidence'")) throw new Error('H313 validator insertion point missing or duplicate.');
const h313Test = `check('H313 records the six-stop RIVER tour as announced, scheduled-only evidence', () => {\n const batchSources=sources.filter(x=>['AKB15-S1360','AKB15-S1361','AKB15-S1362','AKB15-S1363'].includes(x.id)), route=claims.find(x=>x.id==='AKB15-C1370'), rosterClaim=claims.find(x=>x.id==='AKB15-C1371'), event=groupEvents.find(x=>x.id==='akb-2009-river-national-handshake-tour-schedule'), row=historyMatrix.rows.find(x=>x.id==='H313');\n const candidates=memberEvents.filter(x=>x.topic_group==='akb_2009_river_national_handshake_tour_scheduled_shared_topic');\n const report=readFileSync(resolve(root,'docs/research/akb-2009-river-national-handshake-tour-h313.md'),'utf8');\n const expected=['広島','札幌','仙台','名古屋','大阪','福岡'], names=['板野友美','北原里英','小嶋陽菜','篠田麻里子','高城亜樹','前田敦子','峯岸みなみ','宮崎美穂','大島優子','河西智美','指原莉乃','渡辺麻友','小野恵令奈','宮澤佐江','高橋みなみ','柏木由紀'];\n requireValue(batchSources.length===4&&batchSources.every(x=>x.source_level==='A_contemporaneous_official_event_announcement_directly_opened')&&batchSources.every(x=>x.retrieval_status.includes('pre-event')),'H313 sources must be direct official advance notices only');\n requireValue(route?.event_date==='2009-11-07/2009-12-13'&&expected.every(city=>route.claim.includes(city))&&route.claim.includes('交通住宿自費')&&route.claim.includes('不證明六站實際全部如期完成'),'H313 must preserve all six announced regions and bound access claims');\n requireValue(rosterClaim?.source_ids.join('|')==='AKB15-S1360|AKB15-S1361|AKB15-S1362|AKB15-S1363'&&names.every(name=>rosterClaim.claim.includes(name)),'H313 scheduled roster claim must account for the sixteen unique announced names');\n requireValue(event?.scheduled_stops.length===6&&event.scheduled_stops.map(x=>x.city).join('|')===expected.join('|')&&event.scheduled_member_names_ja.length===16&&event.member_names_ja.length===0&&event.member_ids.length===0&&event.actual_attendance.includes('not establish'),'H313 event must keep schedules and names separate from completed participants');\n requireValue(candidates.length===16&&new Set(candidates.map(x=>x.member_name_ja)).size===16&&candidates.every(x=>x.member_year_counted===false&&x.event_date.startsWith('2009-')&&x.planned_appearances.length>=1),'H313 must add sixteen deduplicated scheduled-only candidates with no counted member topics');\n requireValue(row?.runtime_status==='gap'&&row.runtime_verified===false&&row.partial_mechanism_verified===false&&row.claim_ids.join('|')==='AKB15-C1370|AKB15-C1371'&&row.evidence.some(x=>x.includes('AKB15-S1363')),'H313 matrix contract must remain research-only');\n requireValue(historyMatrix.counts.rows===302&&historyMatrix.counts.checks===301&&historyMatrix.counts.gap===285&&sources.length===1362&&claims.length===1371&&groupEvents.length===1069&&memberEvents.length===3985&&coverage.counts.known_verified_member_year_records===989&&coverage.counts.verified_member_year_denominator===null&&coverage.counts.source_member_event_candidate_rows===3985&&memberRosterRegister.counts.member_date_evidence_facts===2586,'H313 aggregate counts must preserve unknown denominators and add no member-year/date fact');\n requireValue(report.includes('2009-12-13')&&report.includes('全国握手会終了')&&report.includes('scheduled-only')&&report.includes('research-only'),'H313 report must note the unreviewed post-event index and unimplemented status');\n});\n`;
validator = validator.replace(marker, `${h313Test}${marker}`);
const report = `# H313｜2009《RIVER》全國握手會六站路線與地域取捨

## 已讀取的官方公告

AKB48官方於2009年11月2日宣布六個預定場次：11月7日広島、11月22日札幌、11月29日仙台、12月6日名古屋、12月12日大阪、12月13日福岡。四份官方活動公告直接可讀，並補上札幌、仙台、名古屋、部分大阪與福岡的整理券時間、開始時間和預定結束時間。全部時間均是事前安排，不是每站實際結束時間。

公告表示《RIVER》初回製造分附參加券；每張券可選當日公布的其中一組握手，不能轉讓或轉售，往返交通與住宿由參加者自付。整理券號碼隨機派發，官方禁止前一晚或清晨排隊；各場券面內容不同，公告允許內容調整或取消。這提供了地域、收入、工作班表、學校、照顧責任與交通可行性的歷史條件，但不證明當時仍買得到初回製造盤、任何特定玩家有資格或實際抵達。

| 預定地點 | 日期 | 整理券 | 活動開始 | 握手預定結束 | 公告中的場地／限制 |
|---|---|---:|---:|---:|---|
| 広島 | 11月7日 | 10:00 | 14:00 | 16:15 | マリーナホップ停車場特設會場 |
| 札幌 | 11月22日 | 10:00 | 13:30 | 16:00 | サッポロファクトリーホール |
| 仙台 | 11月29日 | 10:00 | 12:30 | 14:45 | 泉パークタウン タピオ南館ノースコート |
| 名古屋 | 12月6日 | 10:00 | 13:00 | 17:00 | CBCラジオ公開錄音亦列為預定安排 |
| 大阪 | 12月12日 | 10:00 | 13:00 | 16:45 | 千里セルシー セルシー広場 |
| 福岡 | 12月13日 | 10:00 | 12:30 | 15:00 | ホークスタウンモール ドーム前広場 |

## 成員名單的邊界

広島、札幌、仙台、名古屋四站的事前公告合併去重後列出16名預定成員。不同地方名單不同；大阪與福岡在目前直讀來源中沒有具名預定陣容。每名成員只建立一筆巡迴層級的scheduled-only候選；不把六站計成六個個人題材，也不因名單把任何人標成已到場或完成握手會工作。

2009-12-13官方新聞索引有「全国握手会終了！」一項，但本批沒有取得該文內文。標題可作後續查找線索，不能證明每站完成、實際參加成員或人數。因此這批保留事前公告狀態，不推成六站已完成的史實。

## 可供玩家遭遇設計的內容（未實作）

- 對住在六站附近的學生、輪班工作者或照顧家人的玩家，最近的日期未必是最可行的一場：要看上課、排班、可用收入、交通與是否需要住宿。
- 玩家可先前已持有參加券，或只看到「初回製造分附券」的公告後再評估支出；可以挑一個可到達的日期、略過、臨時改變計劃，或只在日後新聞／節目中認識《RIVER》。不要求追完整巡迴。
- 即使玩家有券，公告只允許選一組且分組當日公布；不能把成員名字轉成指定握手、保證排到或成員對玩家的私人回應。
- 以上均為research-only的原創情境草稿；沒有任何通知、消費、出行、入場或記憶分支接入遊戲。

## 入庫與驗收

- 新增4個AKB48官方同期公告來源（S1360–S1363）、2項主張（C1370–C1371）、1個全國巡迴預定事件、16個去重的scheduled-only成員候選。
- 新增0個完成成員topic、人年、身份或日期履歷事實；已核人年維持989，完整人年分母unknown，日期事實維持2,586。
- 總數1,362來源／1,371主張／1,069團體事件／3,985成員候選；matrix 302列／301檢查／285 gap／16 partial／1 reference／0 full。
- 本批屬research-only；runtime、存檔、replay及凍結0.11均未改。指定研究validator預期315/315通過。
`;
write('sources', sources); write('claims', claims); write('events', events); write('members', members); write('coverage', coverage); write('matrix', matrix); write('summary', summary);
writeFileSync(path.resolve(root, files.validator), validator, 'utf8');
writeFileSync(path.resolve(root, 'docs/research/akb-2009-river-national-handshake-tour-h313.md'), report, 'utf8');
console.log(JSON.stringify({ batch: 'H313', sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: members.length, matrix: matrix.counts, backupDir }, null, 2));
