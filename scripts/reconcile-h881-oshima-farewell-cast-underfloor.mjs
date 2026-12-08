import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const milestones = 'data/research/2026-10-25-akb-milestones';
const chronology = 'data/research/2026-10-25-member-chronology';
const write = process.argv.includes('--write');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const save = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const addOnce = (rows, value, label) => {
  const existing = rows.find((row) => row.id === value.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(value)) throw new Error(`${label} id collision: ${value.id}`);
  if (!existing) rows.push(value);
};

const sourcesPath = `${milestones}/sources.json`;
const claimsPath = `${milestones}/claims.json`;
const eventsPath = `${milestones}/events.json`;
const memberEventsPath = `${milestones}/member-events.json`;
const crosswalkPath = `${chronology}/member-year-owner-topic-crosswalk-h881.json`;
const sources = read(sourcesPath);
const claims = read(claimsPath);
const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(`${chronology}/member-year-coverage.json`);
const oldScan = read('output/h879/h865-opportunity-scan.json');
const tiers = read(`${milestones}/member-priority-tiers.json`);

const eventId = 'akb-2014-oshima-final-theater-graduation-2014-06-09';
const sourceId = 'AKB15-S2400';
const claimId = 'AKB15-C2396';
const topicId = 'akb_2014_oshima_graduation_theater_as_run_group_cast_2014-06-09';
const familyId = 'akb48_2014_oshima_final_theater_graduation_as_run_group_2014-06-09';
const observedAt = 'https://akb48.blog.fc2.com/blog-entry-12743.html';

const owners = [
  { member_id: 'akb-person:d49b6f930135', name_ja: '小嶋陽菜', generation: 1, cohort: '1期', before: 5, floor: 8, role: 'EN04「ギンガムチェック」、EN05「Everyday、カチューシャ」、成員留言' },
  { member_id: 'akb-person:d3e528ee5c4d', name_ja: '前田亜美', generation: 7, cohort: '7期', before: 1, floor: 5, role: 'M01「マンモス」及びM08「ごめんねジュエル」' },
  { member_id: 'akb-person:b44351c409fd', name_ja: '北原里英', generation: 5, cohort: '5期', before: 2, floor: 5, role: 'M01「マンモス」、M07「初恋泥棒」及びEN04–EN05' },
  { member_id: 'akb-person:10c4d382c1d4', name_ja: '宮崎美穂', generation: 5, cohort: '5期', before: 3, floor: 5, role: 'EN03「支え」；報告列為當曲參與者' },
  { member_id: 'akb-person:d05fc2cc24fd', name_ja: '柏木由紀', generation: 3, cohort: '3期', before: 7, floor: 8, role: 'EN04「ギンガムチェック」、EN05「Everyday、カチューシャ」、成員留言' },
  { member_id: 'akb-person:268d09987699', name_ja: '峯岸みなみ', generation: 1, cohort: '1期', before: 4, floor: 5, role: 'EN04–EN05；報告另記其在終演後向大島優子留言' },
];

const reportRow = (name) => oldScan.priority_deficits_by_year['2014']?.names?.find((row) => row.startsWith(`${name}:`));
for (const owner of owners) {
  const yearRow = coverage.member_years.find((row) => row.member_id === owner.member_id && row.year === 2014);
  if (!yearRow || yearRow.name_ja !== owner.name_ja || yearRow.generation !== owner.generation) throw new Error(`Missing or mismatched existing 2014 member-year: ${owner.name_ja}`);
  const actualPriorityRow = reportRow(owner.name_ja);
  if (actualPriorityRow !== `${owner.name_ja}:${owner.before}/${owner.floor}`) throw new Error(`H865 baseline mismatch for ${owner.name_ja}: ${actualPriorityRow}`);
  const duplicate = memberEvents.find((row) => row.member_id === owner.member_id && Number(row.member_year || row.event_date?.slice(0, 4)) === 2014 && row.topic_group === topicId);
  const expectedMemberEventId = `akb15-member-h881-oshima-final-${owner.member_id.slice(-12)}`;
  if (duplicate && duplicate.id !== expectedMemberEventId) throw new Error(`Topic already exists outside H881 for ${owner.name_ja}`);
}
if (owners.some((owner) => tiers.historical_kami8.member_names_ja.includes(owner.name_ja) !== ['小嶋陽菜', '柏木由紀'].includes(owner.name_ja))) {
  throw new Error('Unexpected historical-kami8 roster membership in H881 owner set.');
}

const source = {
  id: sourceId,
  title: 'AKB48＠メモリスト：大島優子卒業公演セットリスト（2014/06/09）',
  url: observedAt,
  published_at: '2014-06-09T21:58:00+09:00',
  publication_date_status: 'The directly opened contemporaneous as-run report displays 2014/06/09 21:58 and identifies the June 9 theater graduation performance.',
  retrieved_at: '2026-11-30',
  source_level: 'C_contemporaneous_attendee_report_directly_opened',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the complete same-day performance report. It lists the as-run cast, opening/end times, song-by-song performer subsets, and members who delivered farewell messages. It is a contemporaneous attendee report, not an official complete cast record; the official notice is retained separately as advance schedule context.',
  content_sensitivity: 'public_group_performance_metadata; attributed contemporaneous report; no private relationship inferred',
  rights_status: 'Metadata and concise paraphrase only; no photographs, full article, lyrics, or complete transcript copied.',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: 'AKB48＠メモリスト於2014-06-09 21:58發布的大島優子卒業公演同期報告列出演出名單、曲目分配及留言環節；報告將小嶋陽菜、前田亜美、北原里英、宮崎美穂、柏木由紀、峯岸みなみ列為當晚出演者，並分別在歌單或留言記錄中具名。AKB48官方前一日公布的出演名單包含六人，並列6月9日17:45開演；報告中的實際開演時間為18:01。',
  source_ids: ['AKB15-S76', sourceId],
  event_date: '2014-06-09',
  known_since: '2014-06-09',
  valid_from: '2014-06-09',
  valid_to: '2014-06-09',
  date_precision: 'The report is timestamped 2014-06-09 21:58 JST and identifies the same-day performance; official notice gives the scheduled 17:45 start, while the as-run report says the show began at 18:01.',
  verification_status: 'verified_as_attributed_contemporaneous_as_run_report_crosschecked_with_official_advance_cast',
  claim_type: 'CONTEMPORANEOUS_ATTENDEE_REPORT_NAMED_AS_RUN_GROUP_PERFORMANCE',
  module: 'TEAM_THEATER_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public group-performance metadata; individual names are attributed to the attendee report',
  rights_status: 'Factual metadata and concise paraphrase only.',
  scope: 'One public theater graduation performance on 2014-06-09. The official notice establishes the planned cast; the attendee report supplies attributed as-run performer and song-subset evidence. This does not establish player attendance or private member relationships. 大島優子 already has a single 2014 farewell topic combining the stadium/final-theater sequence, so H881 assigns no duplicate owner credit to her.',
};

const currentEvent = events.find((row) => row.id === eventId);
if (!currentEvent || currentEvent.event_date !== '2014-06-09') throw new Error('Expected existing 2014-06-09 Oshima final-theater event is missing.');
const updatedEvent = structuredClone(currentEvent);
updatedEvent.source_ids = [...new Set([...(updatedEvent.source_ids || []), 'AKB15-S76', sourceId])];
updatedEvent.claim_ids = [...new Set([...(updatedEvent.claim_ids || []), 'AKB15-C84', claimId])];
updatedEvent.verification_status = 'verified_official_advance_cast_and_contemporaneous_as_run_report';
updatedEvent.actual_attendance = 'performance_occurred; six supplemental participants are named in an attributed same-day as-run report; player_presence_not_assumed';
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((row) => row.claim_id !== claimId),
  {
    source_id: sourceId,
    claim_id: claimId,
    performance_date: '2014-06-09',
    performance_slot: 'AKB48劇場 大島優子卒業公演; as-run report says 18:01–21:03',
    planned_cast_source_id: 'AKB15-S76',
    evidence_type: 'same_day_attendee_report_as_run_song_and_message_listing',
    participants: owners.map((owner) => ({ member_id: owner.member_id, name_ja: owner.name_ja, reported_parts: owner.role })),
    complete_official_cast_confirmed: false,
    source_boundary: 'The same-day report is attributed attendee evidence; its named song subsets support only the stated performers/segments. The official page is an advance cast list, not the as-run ledger.',
  },
];
const h881ScopeNote = 'H881 adds six supplemental participant links based on a directly opened same-day as-run report crosschecked against the official advance cast; the named setlist segments remain attributed attendee evidence. 大島優子 retains her existing single 2014 farewell topic.';
if (!updatedEvent.scope_note.includes(h881ScopeNote)) updatedEvent.scope_note = `${updatedEvent.scope_note} ${h881ScopeNote}`;

const memberEventRows = owners.map((owner) => ({
  id: `akb15-member-h881-oshima-final-${owner.member_id.slice(-12)}`,
  generation: owner.generation,
  cohort: owner.cohort,
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  member_year: 2014,
  event_date: '2014-06-09',
  announcement_date: '2014-06-08',
  known_since: '2014-06-09',
  kind: 'contemporary_report_named_as_run_participation_in_oshima_graduation_theater_performance',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: ['AKB15-S76', sourceId],
  claim_ids: ['AKB15-C84', claimId],
  verification_status: `The official advance cast names ${owner.name_ja}; the directly opened same-day attendee report also names the member in the as-run cast/song/message record: ${owner.role}.`,
  content_sensitivity: 'public group-performance metadata; attributed attendee report',
  member_year_counted: true,
  member_year_count_reason: 'One source-named participant in the singular 2014-06-09 completed group performance; this is one shared event topic, not a separate count per song or message.',
  participation_role: owner.role,
  research_target_tier: tiers.historical_kami8.member_names_ja.includes(owner.name_ja) ? 'historical_kami8' : 'early_1_to_7_and_1_5',
  playability: 'research_only; shared group-history evidence; no member-specific dialogue, private player response, or attendance path added',
  date_precision: 'Single performance date established by official advance notice and same-day report.',
  scope_note: 'One unique 2014-06-09 as-run group performance topic. Do not count individual songs as separate annual topics or infer player attendance.',
  identity_resolution_status: `exact_name_and_member_id_match_to_existing_${owner.cohort}_canonical_identity_and_2014_member_year_row`,
}));

const ownerCredits = owners.map((owner) => ({
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  year: 2014,
  member_year_id: `${owner.member_id}@2014`,
  cohort_label: owner.cohort,
  target_tier: tiers.historical_kami8.member_names_ja.includes(owner.name_ja) ? 'historical_kami8' : 'early_1_to_7_and_1_5',
  event_id: eventId,
  event_family_id: familyId,
  topic_id: topicId,
  source_ids: ['AKB15-S76', sourceId],
  claim_ids: ['AKB15-C84', claimId],
  basis: `Official advance cast names ${owner.name_ja}; the same-day as-run report independently names the member in this performance: ${owner.role}. Shared group-work evidence, not an individual biography.` ,
  before_topic_count: owner.before,
  after_topic_count: owner.before + 1,
  target_floor: owner.floor,
  member_event_id: `akb15-member-h881-oshima-final-${owner.member_id.slice(-12)}`,
  membership_boundary: 'One dated public performance only; no extra membership interval or event attendance by the player is inferred.',
}));

const scanBefore = oldScan.baseline;
const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H881',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H879 effective owner-topic union before H881',
    rows: scanBefore.rows,
    rows_meeting_floor: scanBefore.rows_meeting_floor,
    rows_below_floor: scanBefore.rows_below_floor,
    minimum_assignment_gap_slots: scanBefore.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: scanBefore.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: scanBefore.known_row_meeting_rate_percent,
    priority_2014_rows_below_floor: oldScan.priority_deficits_by_year['2014'].rows,
    priority_2014_gap_slots: oldScan.priority_deficits_by_year['2014'].gap_slots,
  },
  batch_rule: 'One same-day as-run group-performance family; only exact canonical 2014 member-year owners below their assigned 1–7期 / historical-kami8 floor. No per-song splitting; skip Oshima because her existing 2014 farewell family already covers the stadium/final-theater sequence.',
  event: {
    id: eventId,
    date: '2014-06-09',
    family_id: familyId,
    source_roster_names: 34,
    credited_owner_count: owners.length,
    source_list_scope: 'Official June 8 advance cast list crosschecked with a June 9 21:58 same-day attendee report that lists the as-run cast and song subsets; only six below-floor canonical member-years are credited in H881.',
    source_ids: ['AKB15-S76', sourceId],
    claim_ids: ['AKB15-C84', claimId],
    new_central_events: 0,
  },
  owner_credits: ownerCredits,
  member_year_rows_added: [],
  after: {
    rows: 1413,
    rows_meeting_floor: 777,
    rows_below_floor: 636,
    minimum_assignment_gap_slots: 1223,
    preferred_assignment_gap_slots: 2584,
    known_row_meeting_rate_percent: 55.0,
    priority_rows_below_floor: 213,
    priority_2014_rows_below_floor: 10,
    priority_2014_gap_slots: 34,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_roster_name_placements: 34,
    canonical_identity_matches: owners.length,
    known_member_year_rows_reconciled: owners.length,
    shared_event_families: 1,
    owner_assignments_added: owners.length,
    same_family_duplicates_prevented: 0,
    member_year_rows_added: 0,
    minimum_deficit_slots_reduced: owners.length,
    preferred_deficit_slots_reduced: owners.length,
    floors_crossed: owners.filter((owner) => owner.before < owner.floor && owner.before + 1 >= owner.floor).map((owner) => owner.name_ja),
    runtime_moments_added: 0,
    new_playable_events: 0,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'Official AKB48 notice establishes the planned cast and scheduled time. The attendee report, opened in full, confirms the completed performance and attributes as-run performer/song/message names to a contemporaneous observer. No complete official cast ledger, player attendance, private response, or additional year-long activity is inferred.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

addOnce(sources, source, 'source');
addOnce(claims, claim, 'claim');
for (const row of memberEventRows) addOnce(memberEvents, row, 'member-event');
const index = events.findIndex((row) => row.id === eventId);
events[index] = updatedEvent;

const existingCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (existingCrosswalk && JSON.stringify(existingCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H881 crosswalk id collision; inspect prior file before updating.');

if (write) {
  save(sourcesPath, sources);
  save(claimsPath, claims);
  save(eventsPath, events);
  save(memberEventsPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H881', mode: write ? 'write' : 'read_only',
  source_id: sourceId, claim_id: claimId, event_id: eventId,
  canonical_owners: owners.map((owner) => `${owner.name_ja} ${owner.before}/${owner.floor} -> ${owner.before + 1}/${owner.floor}`),
  expected_floor_crossings: crosswalk.counts.floors_crossed,
  source_directly_opened: true,
  data_write_performed: write,
}, null, 2));
