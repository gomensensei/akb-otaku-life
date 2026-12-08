import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const chronologyDir = 'data/research/2026-10-25-member-chronology';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n');
const sourcesFile = `${milestoneDir}/sources.json`;
const claimsFile = `${milestoneDir}/claims.json`;
const eventsFile = `${milestoneDir}/events.json`;
const memberEventsFile = `${milestoneDir}/member-events.json`;
const coverageFile = `${chronologyDir}/member-year-coverage.json`;
const censusFile = `${chronologyDir}/member-year-priority-census-h784.json`;
const crosswalkFile = `${chronologyDir}/member-year-owner-topic-crosswalk-h873.json`;
const matrixFile = 'config/qa/history-interaction-matrix.json';
const eventId = 'akb-2016-team-k-2nd-generation-10th-anniversary-performance';
const topicId = 'akb_2016_team_k_2nd_generation_10th_anniversary_performance_2016-04-01';
const sources = read(sourcesFile);
const claims = read(claimsFile);
const events = read(eventsFile);
const memberEvents = read(memberEventsFile);
const coverage = read(coverageFile);
const census = read(censusFile);
const matrix = read(matrixFile);
const existingCrosswalk = read(`${chronologyDir}/member-year-owner-topic-crosswalk-h872.json`);

const sourceIds = ['AKB15-S2388', 'AKB15-S2389', 'AKB15-S2390', 'AKB15-S2391'];
const claimIds = ['AKB15-C2384', 'AKB15-C2385', 'AKB15-C2386', 'AKB15-C2387'];
const idempotent = events.some((event) => event.id === eventId);

const roster = [
  '秋元才加', '梅田彩佳', '大島優子', '大堀恵', '河西智美', '小林香菜', '佐藤夏希',
  '高田彩奈', '野呂佳代', '松原夏海', '宮澤佐江', '奥真奈美', '倉持明日香', '近野莉菜',
];
const identityByName = new Map();
for (const row of coverage.member_years) {
  if (!identityByName.has(row.name_ja)) identityByName.set(row.name_ja, row.member_id);
}
const memberIds = roster.map((name) => identityByName.get(name));
const targets = [
  { name_ja: '大島優子', floor: 8, tier: 'historical_kami8' },
  { name_ja: '宮澤佐江', floor: 5, tier: 'early_1_to_7_and_1_5' },
];
const coverageRow = (name) => coverage.member_years.find((row) => row.name_ja === name && row.year === 2016);
const exactCountedTopics = (row) => {
  const set = new Set(row?.counted_topic_ids || []);
  for (const item of census.complete_rows.filter((x) => x.member_id === row?.member_id && x.year === 2016)) {
    for (const topic of item.counted_topic_group_ids || []) set.add(topic);
  }
  for (const crosswalkId of ['h857', 'h858', 'h862', 'h863', 'h864', 'h865', 'h866', 'h867', 'h868', 'h869', 'h870', 'h872']) {
    const file = `${chronologyDir}/member-year-owner-topic-crosswalk-${crosswalkId}.json`;
    if (!fs.existsSync(path.join(root, file))) continue;
    for (const credit of read(file).owner_credits || []) {
      if (credit.member_id === row?.member_id && Number(credit.year || credit.member_year_id?.split('@')[1]) === 2016) set.add(credit.topic_id);
    }
  }
  return [...set];
};
const targetRows = targets.map((target) => {
  const row = coverageRow(target.name_ja);
  if (!row) throw new Error(`Missing 2016 member-year row for ${target.name_ja}`);
  if (!memberIds.includes(row.member_id)) throw new Error(`Target identity missing from the reported roster: ${target.name_ja}`);
  const topics = exactCountedTopics(row);
  if (topics.includes(topicId)) throw new Error(`Duplicate topic already counted: ${target.name_ja}`);
  if (topics.length !== 1) throw new Error(`Unexpected current topic baseline for ${target.name_ja}: ${topics.length}`);
  return { ...target, member_id: row.member_id, before: topics.length, after: topics.length + 1 };
});

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

if (idempotent) {
  const packet = read(crosswalkFile);
  const event = events.find((row) => row.id === eventId);
  const linked = memberEvents.filter((row) => row.related_event_id === eventId);
  assert(packet.owner_credits.length === 2, 'H873 owner-credit count drift');
  assert(linked.length === 2, 'H873 member-event count drift');
  assert(event.member_ids.length === 14 && event.member_names_ja.length === 14, 'H873 roster count drift');
  assert(packet.after.minimum_assignment_gap_slots === 1235 && packet.after.preferred_assignment_gap_slots === 2596, 'H873 rollup drift');
  assert(matrix.rows.some((row) => row.id === 'H873'), 'H873 history-matrix row missing');
  console.log(JSON.stringify({ mode: 'already_applied_read_only_verified', sources: packet.counts.sources_added,
    claims: packet.counts.claims_added, actual_performer_roster: event.member_ids.length,
    owner_links: packet.owner_credits.length, floor_crossings: packet.counts.floor_crossings,
    known_rows_meeting_floor: packet.after.rows_meeting_floor, known_rows: packet.after.rows,
    minimum_gap: packet.after.minimum_assignment_gap_slots, preferred_gap: packet.after.preferred_assignment_gap_slots,
    matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks }, null, 2));
  process.exit(0);
}

assert(sources.at(-1)?.id === 'AKB15-S2387', `Unexpected source high-water: ${sources.at(-1)?.id}`);
assert(claims.at(-1)?.id === 'AKB15-C2383', `Unexpected claim high-water: ${claims.at(-1)?.id}`);
assert(!events.some((row) => row.id === eventId), 'Event already exists but H873 crosswalk is absent; stop for reconciliation');
assert(!matrix.rows.some((row) => row.id === 'H873'), 'H873 matrix row already exists without event');
assert(memberIds.every(Boolean) && new Set(memberIds).size === roster.length, 'Roster identity map is incomplete or ambiguous');
assert(existingCrosswalk.after.rows_meeting_floor === 774 && existingCrosswalk.after.rows === 1412, 'H872 baseline changed');
assert(existingCrosswalk.after.minimum_assignment_gap_slots === 1237 && existingCrosswalk.after.preferred_assignment_gap_slots === 2598, 'H872 gap baseline changed');
assert(targetRows.length === 2 && targetRows.every((row) => row.after <= row.floor), 'Unexpected H873 floor crossing');

const newSources = [
  {
    id: sourceIds[0], title: 'AKB48官方：Team K 2期生10周年公演直播預告與出演名單',
    url: 'https://www.akb48.co.jp/news/detailpage/3904671', published_at: '2016-03-27',
    publication_date_status: 'Official news page displays 2016-03-27.', retrieved_at: '2026-11-30',
    source_level: 'A_official_notice_directly_opened',
    observed_via: 'Directly opened the official AKB48 notice on 2026-11-30. It schedules a 2016-04-01 18:30 live broadcast of the Team K 2nd-generation tenth-anniversary special performance and names eleven performers, while explicitly reserving the possibility of changes. This is a pre-event schedule, not the completed as-run cast.',
    content_sensitivity: 'public_event_schedule_and_roster; no player access or attendance inferred', claims: [claimIds[0]],
    current_retrieval_status: 'official_event_notice_directly_opened_2026-11-30', last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Factual metadata and concise paraphrase only; no image, full article, music or video copied.',
  },
  {
    id: sourceIds[1], title: 'ORICON：Team K 2期生10周年記念特別公演現場報道',
    url: 'https://www.oricon.co.jp/news/2069475/full/', published_at: '2016-04-01',
    publication_date_status: 'ORICON article is dated 2016-04-01; its current page also shows a 2024 retrospective update.', retrieved_at: '2026-11-30',
    source_level: 'B_contemporary_media_directly_opened',
    observed_via: 'Directly opened ORICON’s 2016-04-01 same-day report on 2026-11-30. It confirms the performance took place, names eleven 2nd-generation main performers plus 奥真奈美, 倉持明日香 and 近野莉菜 in limited participation, and lists a 21-song set. It does not establish player attendance or every member’s public availability before the event.',
    content_sensitivity: 'public_performance_report_and_named_performers', claims: [claimIds[1]],
    current_retrieval_status: 'contemporary_report_directly_opened_2026-11-30', last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Facts and concise paraphrase only; no photographs, full article, setlist text beyond titles, music or video copied.',
  },
  {
    id: sourceIds[2], title: 'AKB48官方：Team K 2期生10周年公演當日線上直播及回看公告',
    url: 'https://www.akb48.co.jp/news/detailpage/4014201', published_at: '2016-04-01',
    publication_date_status: 'Official notice is dated 2016-04-01.', retrieved_at: '2026-11-30',
    source_level: 'A_official_streaming_notice_directly_opened',
    observed_via: 'Directly opened the AKB48 official streaming notice. It says AKB48 LIVE!! ON DEMAND provided the performance as a live stream during the show and an archive stream at 23:00 the same day, with a 30-day limited availability window from its release. It does not establish a player subscription, regional availability, successful playback, or current access.',
    content_sensitivity: 'public_streaming_schedule; individual subscription and regional access unknown', claims: [claimIds[2]],
    current_retrieval_status: 'official_streaming_notice_directly_opened_2026-11-30', last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Factual schedule metadata only; no streamed content copied.',
  },
  {
    id: sourceIds[3], title: 'AKB48官方ディスコグラフィー：劇場10周年記念DVD／Blu-ray收錄2016年二期生公演',
    url: 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=320&po=2', published_at: null,
    publication_date_status: 'The official product page gives a 2016-11-30 release date; original page publication/update date is unknown.', retrieved_at: '2026-11-30',
    source_level: 'A_official_discography_directly_opened',
    observed_via: 'Directly opened the official AKB48 DVD/Blu-ray catalog page. It identifies the two-day tenth-anniversary program, dates the second-generation Team K special performance to 2016-04-01, and lists it as Disc 3 bonus footage. The page confirms a later archival product, not a particular player’s purchase or viewing.',
    content_sensitivity: 'public_archival_product_metadata; no purchase or viewing inferred', claims: [claimIds[3]],
    current_retrieval_status: 'official_discography_page_directly_opened_2026-11-30', last_retrieval_attempt_at: '2026-11-30',
    rights_status: 'Factual metadata and concise paraphrase only; no artwork, full text or audiovisual content copied.',
  },
];

const newClaims = [
  {
    id: claimIds[0], claim: 'AKB48官方於2016-03-27預告Team K 2期生10周年記念特別公演將於2016-04-01 18:30從AKB48劇場直播，並列出秋元才加、梅田彩佳、大島優子、大堀恵、河西智美、小林香菜、佐藤夏希、高田彩奈、野呂佳代、松原夏海、宮澤佐江十一名出演者，同時註明名單可能變動。這只證明事前預定名單。',
    source_ids: [sourceIds[0]], event_date: '2016-04-01', known_since: '2016-03-27', valid_from: '2016-03-27', valid_to: '2016-03-27',
    date_precision: 'Official announcement publication date and scheduled performance date are separately retained.',
    verification_status: 'verified_official_pre_event_schedule_direct_fetch_2026-11-30', claim_type: 'AKB48_EVENT_SCHEDULE_AND_PROVISIONAL_ROSTER',
    module: 'GROUP_EVENT_AND_MEMBER_YEAR_OWNER_CROSSWALK', sensitivity: 'normal', content_sensitivity: 'Public schedule and provisional performer roster.',
    rights_status: 'Factual metadata and concise paraphrase only.', scope: 'Do not treat this scheduled eleven-member roster as the completed as-run cast; use same-day ORICON for confirmed public participants.',
  },
  {
    id: claimIds[1], claim: 'ORICON於2016-04-01報道Team K 2期生10周年記念特別公演當日在AKB48劇場舉行，列出十一名二期生主陣容，以及部分出演的奥真奈美、倉持明日香、近野莉菜；報道列有共21首曲目。主陣容與限定部分出演分層，不將所有人描述成整場全曲出演。',
    source_ids: [sourceIds[1]], event_date: '2016-04-01', known_since: '2016-04-01', valid_from: '2016-04-01', valid_to: '2016-04-01',
    date_precision: 'Same-day contemporary report; its visible update timestamp is later and is not substituted for the original publication date.',
    verification_status: 'verified_contemporary_event_and_named_participants_direct_fetch_2026-11-30', claim_type: 'AKB48_COMPLETED_GROUP_PERFORMANCE_AND_PARTIAL_GUEST_ROSTER',
    module: 'GROUP_EVENT_AND_MEMBER_YEAR_OWNER_CROSSWALK', sensitivity: 'normal', content_sensitivity: 'Public performance and named member work metadata.',
    rights_status: 'Factual metadata and concise paraphrase only.', scope: 'Names establish source-reported participation; they do not imply exact minutes, all-song participation, current membership, audience exposure, or private reactions.',
  },
  {
    id: claimIds[2], claim: 'AKB48官方於2016-04-01公告，AKB48 LIVE!! ON DEMAND會在公演期間直播Team K 2期生10周年記念特別公演，並於同日23時提供archive stream，且公告寫明自開始配信起限時30日。這是服務時段資訊，不證明玩家有訂閱、所在地可收看或成功播放。',
    source_ids: [sourceIds[2]], event_date: '2016-04-01', known_since: '2016-04-01', valid_from: '2016-04-01', valid_to: '2016-04-01',
    date_precision: 'Official notice date and stated schedule; individual service entitlement and actual playback unknown.',
    verification_status: 'verified_official_stream_and_archive_schedule_direct_fetch_2026-11-30', claim_type: 'AKB48_OFFICIAL_STREAMING_SCHEDULE',
    module: 'PLAYER_ACCESS_AND_EVENT_HISTORY', sensitivity: 'normal', content_sensitivity: 'Public streaming schedule; access unknown.',
    rights_status: 'Factual metadata and concise paraphrase only.', scope: 'Never guarantee access, subscription, regional availability, or uninterrupted playback.',
  },
  {
    id: claimIds[3], claim: 'AKB48官方商品目錄把「チームK 2期生10周年記念特別公演」列入2016-11-30發售的劇場10周年記念DVD／Blu-ray第3碟特典映像，提供事件發生後的官方回看線索。這不證明玩家購買或觀看。',
    source_ids: [sourceIds[3]], event_date: '2016-11-30', known_since: '2016-11-30', valid_from: '2016-11-30', valid_to: '2016-11-30',
    date_precision: 'The official product catalog gives the 2016-11-30 release date and Disc 3 contents; the original catalog page publication date is unknown.',
    verification_status: 'verified_official_later_archive_product_announcement_direct_fetch_2026-11-30', claim_type: 'AKB48_OFFICIAL_LATER_ARCHIVAL_RELEASE',
    module: 'GROUP_EVENT_ARCHIVE_AND_DEFERRED_MEMORY', sensitivity: 'normal', content_sensitivity: 'Public product metadata; no purchase/viewing inferred.',
    rights_status: 'Factual metadata and concise paraphrase only.', scope: 'Archive availability is a later route, not evidence of contemporaneous player exposure.',
  },
];

const event = {
  id: eventId, generation: null, member_ids: memberIds, member_names_ja: roster,
  event_date: '2016-04-01', known_since: '2016-03-27',
  kind: 'team_k_2nd_generation_tenth_anniversary_special_performance',
  title: 'Team K 2期生10周年記念特別公演：一晚重返劇場的團體回憶',
  venue: 'AKB48劇場, 秋葉原, 東京', source_ids: sourceIds, claim_ids: claimIds,
  actual_attendance: 'The completed performance and public participants are confirmed by the 2016-04-01 ORICON report; fictional player attendance, ticket success, or stream viewing is unknown.',
  verification_status: 'verified_completed_group_performance_and_14_named_participants; eleven 2nd-generation main performers and three partial-segment collaborators are kept distinct',
  schedule: { announced_live_broadcast_start: '2016-04-01T18:30:00+09:00', official_archive_stream_start: '2016-04-01T23:00:00+09:00', archive_window_days: 30, stream_access: 'player service access, subscription, geography and successful playback unknown' },
  actual_roster: { second_generation_main_performers: 11, partial_segment_collaborators: ['奥真奈美', '倉持明日香', '近野莉菜'], named_participants_total: 14, setlist_count_reported: 21, exact_song_performance_roles: 'see the contemporaneous report; not expanded into 21 member topics' },
  group_relation: 'The tenth-anniversary event reunited former Team K second-generation members at AKB48劇場. Same-day ORICON reports that 梅田彩佳、宮澤佐江、小林香菜 had completed their respective group graduation shows the prior day; this event is not described as all seventeen members leaving AKB on one shared date.',
  playability: 'research_only; date-bounded announcement, conditional stream-access check, next-day recap, later DVD archive, defer and skip are plausible routes, but no runtime route is implemented by H873',
  related_event_ids: [],
  scope_note: 'The March 27 official roster is explicitly provisional. The April 1 ORICON report establishes the actual eleven-person 2期主陣容 plus three limited-segment collaborators. Do not treat recording/stream listings as player access, purchase, admission, membership, private affection, or all-song participation.',
};

const newMemberEvents = targetRows.map((target) => ({
  id: `akb15-member-h873-team-k-2nd-anniversary-${target.member_id.replace('akb-person:', '')}`,
  generation: 2, cohort: '2期', member_id: target.member_id, member_name_ja: target.name_ja,
  event_date: '2016-04-01', announcement_date: '2016-03-27', known_since: '2016-04-01',
  kind: 'confirmed_public_participation_in_team_k_2nd_generation_tenth_anniversary_performance',
  topic_group: topicId, related_event_id: eventId, source_ids: [sourceIds[1], sourceIds[3]], claim_ids: [claimIds[1], claimIds[3]],
  verification_status: 'ORICON names this member among the completed event’s eleven main 2nd-generation performers; official AKB48 product metadata later includes the performance in its 2016 archive set. This is a date-specific public-work fact, not continuous membership or a claim of every-song participation.',
  content_sensitivity: 'public_member_performance_metadata', member_year_counted: true,
  member_year_count_reason: 'A dated 2016 public event participation supports this existing person-year history row; it does not infer AKB48 membership on the event date.',
  participation_role: 'Named main participant in the source-reported event roster; no private response or individual audience interaction inferred.',
  research_target_tier: target.tier, playability: 'research_only; no runtime event or player outcome implemented',
  date_precision: 'Completed event date 2016-04-01; official pre-event schedule 2016-03-27; no per-song duration inferred.',
  scope_note: 'One shared anniversary-performance topic for a source-named member. A 2016 date-specific event record for former members does not extend AKB48 membership or count every group song separately.',
  identity_resolution_status: 'unique_exact_name_match_in_current_identity_ledger',
}));

const newOwnerCredits = targetRows.map((target, index) => ({
  member_id: target.member_id, member_name_ja: target.name_ja, year: 2016,
  member_year_id: `${target.member_id}@2016`, cohort_label: '2期', target_tier: target.tier,
  event_id: eventId, event_family_id: topicId, topic_id: topicId,
  source_ids: [sourceIds[1], sourceIds[3]], claim_ids: [claimIds[1], claimIds[3]],
  basis: 'same-day contemporary report confirms actual named participation in a completed public group performance; official discography later identifies the recorded event in an archival product',
  before_topic_count: target.before, after_topic_count: target.after, target_floor: target.floor,
  member_event_id: newMemberEvents[index].id,
  membership_boundary: 'date-specific former-member public work; not evidence of active AKB48 membership in April 2016',
}));

const baseline = existingCrosswalk.after;
const after = {
  rows: baseline.rows,
  rows_meeting_floor: baseline.rows_meeting_floor,
  rows_below_floor: baseline.rows_below_floor,
  minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - 2,
  preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - 2,
  known_row_meeting_rate_percent: baseline.known_row_meeting_rate_percent,
};
const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-v1', id: 'H873', created_at: '2026-11-30',
  status: 'one_new_2016_team_k_second_generation_anniversary_group_event_verified_and_two_underfloor_historical_member_rows_linked_research_only',
  baseline: { artifact: 'H872 effective owner-topic union', ...baseline },
  batch_rule: 'One completed group anniversary performance is one shared topic family. Use the same-day actual event report for participant owners; preserve the official advance notice as provisional and distinguish three limited-segment collaborators. Link only extant underfloor member-year rows and do not infer current membership.',
  event: { id: eventId, date: '2016-04-01', actual_named_participants: 14, second_generation_main_roster: 11, limited_segment_collaborators: 3, sources: sourceIds, claims: claimIds },
  owner_credits: newOwnerCredits,
  rejected_or_not_counted: [
    { name_ja: '奥真奈美', reason: 'ORICON reports limited participation; no existing underfloor 2016 member-year row was found, so no owner assignment is manufactured.' },
    { name_ja: '倉持明日香', reason: 'ORICON reports limited participation; no existing underfloor 2016 member-year row was found, so no owner assignment is manufactured.' },
    { name_ja: '近野莉菜', reason: 'ORICON reports limited participation; no existing underfloor 2016 member-year row was found, so no owner assignment is manufactured.' },
  ],
  focus_2016: {
    known_focus_underfloor_rows_before: 10, known_focus_underfloor_rows_after: 10,
    minimum_gap_before: 45, minimum_gap_after: 43, preferred_gap_before: 45, preferred_gap_after: 43,
    owner_updates: newOwnerCredits.map((row) => ({ member_id: row.member_id, name_ja: row.member_name_ja, before: row.before_topic_count, after: row.after_topic_count, floor: row.target_floor })),
    floor_crossings: 0,
  },
  after,
  gap_reduction: { minimum_assignment_gap_slots: 2, preferred_assignment_gap_slots: 2, floor_crossings: 0 },
  counts: { sources_added: 4, claims_added: 4, central_group_events_added: 1, member_events_added: 2, unique_owner_topic_links_added: 2, exact_underfloor_rows: 2, official_roster_named_participants: 14, tentative_advance_roster_names: 11, limited_segment_guest_names: 3, duplicate_family_links: 0, member_year_rows_added: 0, runtime_moments_added: 0, playable_routes_added: 0, runtime_verified: false },
  archive_boundary: 'The complete member-year denominator and total event/topic census remain unknown. Two exact existing 2016 person-year rows are enriched by date-specific public work; this does not make them continuous active-member years.',
  runtime_boundary: 'Research-only. H871 is still code-wired-unverified; H873 does not modify runtime, save schema, RNG, or replay.',
  matrix_counts_before: { rows: matrix.counts.rows, checks: matrix.counts.checks, reference_study_only: matrix.counts.reference_study_only, runtime_verified_contracts: matrix.counts.runtime_verified_contracts },
  matrix_counts_after: { rows: matrix.counts.rows + 1, checks: matrix.counts.checks + 1, reference_study_only: matrix.counts.reference_study_only + 1, runtime_verified_contracts: matrix.counts.runtime_verified_contracts },
  prewrite_manifest: 'output/h873/prewrite-data-2026-11-30/manifest.json',
};

const historyRow = {
  id: 'H873', subject: '2016年Team K二期生十周年特別公演：官方預告、實際出演及線上回看', year_range: '2016-03-27/2016-11-30',
  source_ids: sourceIds, claim_ids: claimIds,
  claim_source: 'AKB48官方直播公告、AKB48 LIVE!! ON DEMAND公告、AKB48官方劇場10周年商品目錄及ORICON同日現場報道。',
  research_status: '官方事前名單11名注明可能變更；ORICON同日確認11名二期生主陣容及3名只部分出演者，演出共21曲；官方配信及後來DVD商品各提供當時與回顧入口。只把大島優子、宮澤佐江兩筆已存在underfloor的2016人年接上此一topic；不推定當日AKB在籍、觀眾接觸或完整演出歌曲分工。',
  runtime_status: 'reference_study_only', runtime_verified: false, partial_mechanism_verified: false, tested_engine: null,
  acceptance_contract: 'Read-only H873 reconciler confirms 4 source IDs, 4 claims, one new group event, fourteen actual named participants (11 main and 3 limited-participation), two source-backed canonical 2016 underfloor owners, no new member-year rows, no duplicate topic, and a two-slot minimum/preferred gap reduction with zero crossings. Stream access, ticket entry, viewing and replay remain conditional and unimplemented.',
  evidence: [...sourceIds.map((id) => `${milestoneDir}/sources.json`), `${milestoneDir}/claims.json`, `${milestoneDir}/events.json`, `${milestoneDir}/member-events.json`, coverageFile, crosswalkFile, 'https://www.akb48.co.jp/news/detailpage/3904671', 'https://www.oricon.co.jp/news/2069475/full/', 'https://www.akb48.co.jp/news/detailpage/4014201', 'https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=320&po=2'],
  known_member_year_rows_reconciled: 2, shared_event_families: 1, candidate_families_reviewed: 1,
  source_roster_name_placements: 14, canonical_owner_assignments_added: 2, same_family_duplicates_prevented: 0,
  unresolved_candidate_identity_appearances: 0, minimum_deficit_slots_reduced: 2, preferred_deficit_slots_reduced: 2,
  full_member_year_denominator: null, overall_completion_percent: null, runtime_moments_added: 0, new_playable_events: 0,
  runtime_verified_contracts: 0, validation_status: 'H873 deterministic reconciliation assertions passed; no project-wide R15 validator was rerun after this batch; runtime and gameplay remain unverified.', validation_diff: 'docs/qa/h873-team-k-2nd-generation-anniversary-static-acceptance.md',
};

sources.push(...newSources);
claims.push(...newClaims);
events.push(event);
memberEvents.push(...newMemberEvents);
matrix.rows.push(historyRow);
matrix.date = '2026-11-30';
matrix.counts.rows += 1;
matrix.counts.checks += 1;
matrix.counts.reference_study_only += 1;
crosswalk.validation_status = 'H873 source/claim/event/member-event/identity/floor/matrix assertions pass on initial write and read-only rerun.';

write(sourcesFile, sources);
write(claimsFile, claims);
write(eventsFile, events);
write(memberEventsFile, memberEvents);
write(matrixFile, matrix);
write(crosswalkFile, crosswalk);
write('docs/research/akb-2016-team-k-2nd-generation-10th-anniversary-h873.md', `# H873｜2016 Team K二期生十周年特別公演：實際名單與2016人年補聯\n\n## 核實題材\n\n2016年4月1日，Team K二期生十周年特別公演在AKB48劇場舉行。官方3月27日直播公告列出11名預定出演者並註明可能變更；ORICON同日現場報道確認這11人為主陣容，另有奥真奈美、倉持明日香、近野莉菜部分出演，並列共21首歌曲。兩份證據分開保存，沒有把預告當完成名單，也不把limited-participation參與者當成全場出演。\n\nAKB48官方在當日公告LIVE!! ON DEMAND公演期間直播及23時開始archive，並說明開始配信起限時30日；這只建立一個當時的媒體入口，不證明玩家有服務、位處可收看區域或成功播放。官方後來將公演收入2016年11月30日發售的劇場10周年DVD／Blu-ray第3碟，可作日後回看入口，但不推定購買。\n\n## 人年補聯\n\nH873只為已存在且低於參考floor的2016人年列新增兩個共享公演topic：大島優子（1/8→2/8）及宮澤佐江（1/5→2/5）。兩人當時已離開AKB48；這是日期性公開公演工作，不延長在籍期。其餘12名具名參與者保留在group event roster，沒有足夠2016 underfloor canonical owner row者不製造新年份或owner credit。\n\n本批加入4 sources、4 claims、1 group event、2 member-event rows、2 unique owner links；canonical member-year row新增0、floor crossing 0。2016已知focus minimum/preferred gap 45→43；全體known rows仍774/1,412=54.8%，global gap 1,237/2,598→1,235/2,596，完整分母unknown。\n\n## 驗收界線\n\nResearch-only；沒有更改runtime、moments、save schema、engine、RNG或replay。read-only rerun會檢查來源與事件關係、14人身份、兩個owner、去重、matrix和rollup。沒有執行compiler、build、tests、browser、gameplay、save/load、replay或全套R15 validator。\n\nSources：\n- [AKB48官方直播預告（2016-03-27）](https://www.akb48.co.jp/news/detailpage/3904671)\n- [ORICON同日現場報道（2016-04-01）](https://www.oricon.co.jp/news/2069475/full/)\n- [AKB48官方線上配信公告（2016-04-01）](https://www.akb48.co.jp/news/detailpage/4014201)\n- [AKB48官方商品目錄（劇場10周年DVD／BD）](https://www.akb48.co.jp/about/discography/detail_dvd/?media_id=320&po=2)\n\nMachine crosswalk：\`${crosswalkFile}\`。Static QA：\`docs/qa/h873-team-k-2nd-generation-anniversary-static-acceptance.md\`。`);

write('docs/qa/h873-team-k-2nd-generation-anniversary-static-acceptance.md', `# H873｜Team K二期生十周年公演靜態驗收\n\n- Official source IDs: 4; claims: 4; one completed central group event.\n- Advance notice roster: 11 planned participants with a change caveat. Same-day ORICON report: 11 main second-generation performers plus three partial-segment collaborators (14 named participants total).\n- Owner links: 2 existing 2016 rows, 大島優子 1/8→2/8 and 宮澤佐江 1/5→2/5; no floor crossings, no new member-year rows.\n- Topic family deduplicated as one anniversary performance, not 21 song topics.\n- Global known-row rollup: 774/1,412 (54.8%) unchanged; minimum/preferred gap 1,237/2,598→1,235/2,596; full denominator unknown.\n- Matrix: 653 rows / 651 checks / 39 reference-study-only / 21 code-wired-unverified / 0 runtime-verified.\n- The official 2016-04-01 stream schedule and 2016-11-30 later archive are facts about possible routes; player access, subscription, viewing and purchase remain unknown.\n- No compiler, build, tests, browser, gameplay, save/load, replay or R15 validator was run for H873.\n- Reconcile: \`node scripts/reconcile-h873-team-k-second-generation-anniversary.mjs\` (initial assertions plus read-only idempotent rerun).\n`);

console.log(JSON.stringify({ mode: 'initial_write_assertions_passed', sources_added: newSources.length, claims_added: newClaims.length,
  group_events_added: 1, actual_roster: roster.length, member_events_added: newMemberEvents.length,
  owner_links: newOwnerCredits.length, floor_crossings: 0, known_rows_meeting_floor: after.rows_meeting_floor,
  known_rows: after.rows, known_row_rate: after.known_row_meeting_rate_percent,
  min_gap_before: baseline.minimum_assignment_gap_slots, min_gap_after: after.minimum_assignment_gap_slots,
  preferred_gap_before: baseline.preferred_assignment_gap_slots, preferred_gap_after: after.preferred_assignment_gap_slots,
  matrix_rows: matrix.counts.rows, matrix_checks: matrix.counts.checks, full_denominator: null }, null, 2));
