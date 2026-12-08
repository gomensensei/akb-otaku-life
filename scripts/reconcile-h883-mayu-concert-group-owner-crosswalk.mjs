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
const crosswalkPath = `${chronology}/member-year-owner-topic-crosswalk-h883.json`;
const sources = read(sourcesPath);
const claims = read(claimsPath);
const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(`${chronology}/member-year-coverage.json`);
const oldScan = read('output/h882/h865-opportunity-scan.json');
const sourceId = 'AKB15-S1782';
const claimId = 'AKB15-C2398';
const eventId = 'akb-2017-mayu-graduation-concert-completed-2017-10-31';
const topicId = 'akb_2017_watanabe_mayu_graduation_arena_concert';
const familyId = topicId;
const articleUrl = 'https://www.oricon.co.jp/news/2099912/full/';
const owners = [
  { member_id: 'akb-person:87231df49b63', name_ja: '大家志津香', generation: 4, cohort: '4期', before: 3, floor: 5 },
  { member_id: 'akb-person:10c4d382c1d4', name_ja: '宮崎美穂', generation: 5, cohort: '5期', before: 1, floor: 5 },
];

const deficitNames = oldScan.priority_deficits_by_year['2017']?.names || [];
if (oldScan.baseline.rows !== 1413 || oldScan.baseline.rows_meeting_floor !== 777 || oldScan.priority_deficits_by_year['2017']?.gap_slots !== 14) {
  throw new Error('H883 H865 baseline drift; inspect current coverage before reconciliation.');
}
for (const owner of owners) {
  const row = coverage.member_years.find((item) => item.member_id === owner.member_id && item.year === 2017);
  if (!row || row.name_ja !== owner.name_ja || row.cohort_label !== owner.cohort) throw new Error(`Unexpected 2017 owner row for ${owner.name_ja}.`);
  if (!deficitNames.includes(`${owner.name_ja}:${owner.before}/${owner.floor}`)) throw new Error(`H865 does not mark ${owner.name_ja} underfloor.`);
  if (row.counted_topic_ids.includes(topicId)) throw new Error(`${owner.name_ja} already has the full-concert family; do not double count.`);
}
const event = events.find((item) => item.id === eventId);
if (!event || event.event_date !== '2017-10-31' || !event.source_ids.includes(sourceId)) throw new Error('Expected completed Mayu graduation-concert event/source is missing.');
if (event.member_ids.includes(owners[0].member_id) || event.member_ids.includes(owners[1].member_id)) throw new Error('Expected owners are already in the central roster; inspect before adding supplemental evidence.');
const source = sources.find((item) => item.id === sourceId);
if (!source || source.url !== articleUrl) throw new Error('Expected ORICON same-day report source is missing.');

const claim = {
  id: claimId,
  claim: 'ORICON於2017-10-31 21:50的渡辺麻友畢業演唱會同日報道，於歌單第6項「ポニーテールとシュシュ」明列大家志津香、宮崎美穂參與者，並以「同上」將同一名單沿用至第7項「重力シンパシー」。此證據只支持兩人在該場演唱會的公開團體演出；不代表整晚所有曲目、活動年在籍區間或玩家親身出席。',
  source_ids: [sourceId],
  event_date: '2017-10-31',
  known_since: '2017-10-31T21:50+09:00',
  valid_from: '2017-10-31',
  valid_to: '2017-10-31',
  date_precision: 'Same-day completed-event report, dated 2017-10-31 21:50 JST; named song roster entries are in the report setlist.',
  verification_status: 'verified_directly_opened_contemporaneous_as_run_song_roster_for_two_named_members',
  claim_type: 'SAME_DAY_MEDIA_NAMED_PARTICIPANTS_IN_GRADUATION_CONCERT_SETLIST',
  module: 'TEAM_CONCERT_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public_group_performance_metadata; attributed same-day report',
  rights_status: 'Factual metadata and concise paraphrase only; no images, lyrics, or full article copied.',
  scope: 'Two named AKB48 members appear in the same-day report’s M06 roster for one completed 2017-10-31 graduation concert; the M07 “same as above” notation repeats that roster. Count one concert-family topic per person, not separate topics by song. No complete official as-run roster, member response, or player attendance is inferred.',
};
const existingClaim = claims.find((item) => item.id === claimId);
if (existingClaim && JSON.stringify(existingClaim) !== JSON.stringify(claim)) throw new Error('H883 claim ID collision; existing claim differs.');
const updatedSource = structuredClone(source);
updatedSource.retrieved_at = '2026-11-30';
updatedSource.observed_via = 'Directly opened ORICON same-day completed-event report. The setlist explicitly names 大家志津香 and 宮崎美穂 in M06「ポニーテールとシュシュ」; M07「重力シンパシー」 is marked “同上”. This supports these two named roster placements only, not an official complete as-run roster.';
updatedSource.claims = [...new Set([...(updatedSource.claims || []), claimId])];
const updatedEvent = structuredClone(event);
updatedEvent.claim_ids = [...new Set([...(updatedEvent.claim_ids || []), claimId])];
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((item) => item.claim_id !== claimId),
  {
    source_id: sourceId,
    claim_id: claimId,
    performance_date: '2017-10-31',
    performance_slot: 'Saitama Super Arena graduation concert; ORICON setlist items M06 and M07',
    participants: owners.map((owner) => ({ member_id: owner.member_id, name_ja: owner.name_ja, reported_parts: 'Named in the M06「ポニーテールとシュシュ」roster; M07「重力シンパシー」is marked 同上.' })),
    complete_official_cast_confirmed: false,
    source_boundary: 'Same-day ORICON report provides named song-level participants. This is one shared whole-concert topic, not an official full cast list and not separate annual topics for M06 and M07.',
  },
];
const scopeAddition = ' H883 supplements the as-run evidence with two expressly named M06 participants; the M07 “同上” repeats that roster. It does not expand the central member list into a complete cast or add a second topic for the second song.';
if (!updatedEvent.scope_note.includes('H883 supplements')) updatedEvent.scope_note += scopeAddition;

const newMemberEvents = owners.map((owner) => ({
  id: `akb15-member-h883-mayu-arena-${owner.member_id.slice(-12)}`,
  generation: owner.generation,
  cohort: owner.cohort,
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  member_year: 2017,
  event_date: '2017-10-31',
  known_since: '2017-10-31T21:50+09:00',
  kind: 'contemporary_reported_named_song_roster_member_in_mayu_graduation_concert',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: `Directly opened same-day ORICON setlist explicitly names ${owner.name_ja} in M06「ポニーテールとシュシュ」; M07 is marked 同上.`,
  content_sensitivity: 'public_group_performance_metadata; attributed same-day report',
  member_year_counted: true,
  member_year_count_reason: 'One dated public group-performance topic on this existing date-specific activity-year record. This does not infer a continuous 2017 membership interval or a personal performance separate from the concert.',
  participation_role: 'Named in one song roster in the same-day concert report; the same roster is repeated for the following song. Count one shared concert topic only.',
  research_target_tier: 'early_1_to_7',
  playability: 'research_only; no player attendance, purchase, travel, leave, or private interaction is inferred',
  date_precision: 'Completed concert date reported on the same night, 2017-10-31.',
  scope_note: 'One dated member placement within the Mayu graduation-concert family. Do not count each song separately, infer full-night attendance beyond the named roster, or expand the central cast.',
  identity_resolution_status: `Exact canonical identity and existing 2017 activity-year row confirmed for ${owner.name_ja} (${owner.cohort}).`,
}));
for (const row of newMemberEvents) {
  const existing = memberEvents.find((item) => item.id === row.id);
  if (existing && JSON.stringify(existing) !== JSON.stringify(row)) throw new Error(`H883 member-event ID collision: ${row.id}`);
  if (memberEvents.some((item) => item.member_id === row.member_id && item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2017 && item.topic_group === topicId && item.id !== row.id)) {
    throw new Error(`${row.member_name_ja} already has the same topic under another member-event ID.`);
  }
}

const ownerCredits = owners.map((owner) => ({
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  year: 2017,
  member_year_id: `${owner.member_id}@2017`,
  cohort_label: owner.cohort,
  target_tier: 'early_1_to_7',
  event_id: eventId,
  event_family_id: familyId,
  topic_id: topicId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  basis: `ORICON’s same-day setlist explicitly names ${owner.name_ja} in one song roster in the completed 2017-10-31 concert report; count one shared concert topic.`,
  before_topic_count: owner.before,
  after_topic_count: owner.before + 1,
  target_floor: owner.floor,
  member_event_id: `akb15-member-h883-mayu-arena-${owner.member_id.slice(-12)}`,
  membership_boundary: 'One dated, publicly reported group-performance placement only; no continuous interval or separate personal event inferred.',
}));

const baseline = oldScan.baseline;
const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H883',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H882 effective owner-topic union before H883',
    rows: baseline.rows,
    rows_meeting_floor: baseline.rows_meeting_floor,
    rows_below_floor: baseline.rows_below_floor,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: baseline.known_row_meeting_rate_percent,
    priority_2017_rows_below_floor: oldScan.priority_deficits_by_year['2017'].rows,
    priority_2017_gap_slots: oldScan.priority_deficits_by_year['2017'].gap_slots,
  },
  batch_rule: 'Use the existing whole Mayu graduation-concert event/topic. Add only underfloor members with explicit same-day ORICON song-roster evidence and existing 2017 activity-year rows. Mayu is already credited with this whole-concert topic, and the first-Team-B reunion is only a segment of the same concert; do not double-count either. M06/M07 are one event family, not two topics.',
  event: {
    id: eventId,
    date: '2017-10-31',
    family_id: familyId,
    source_roster_names: 2,
    credited_owner_count: owners.length,
    source_list_scope: 'Same-day ORICON report directly opened; M06 names 大家志津香 and 宮崎美穂; M07 is labeled 同上. The existing central event member list remains unchanged and this is supplemental as-run evidence, not an official complete cast.',
    source_ids: [sourceId],
    claim_ids: ['AKB15-C1829', 'AKB15-C1830', 'AKB15-C1831', 'AKB15-C1832', claimId],
    new_central_events: 0,
  },
  owner_credits: ownerCredits,
  member_year_rows_added: [],
  after: {
    rows: baseline.rows,
    rows_meeting_floor: baseline.rows_meeting_floor,
    rows_below_floor: baseline.rows_below_floor,
    minimum_assignment_gap_slots: baseline.minimum_assignment_gap_slots - owners.length,
    preferred_assignment_gap_slots: baseline.preferred_assignment_gap_slots - owners.length,
    known_row_meeting_rate_percent: baseline.known_row_meeting_rate_percent,
    priority_rows_below_floor: baseline.priority_rows_below_floor,
    priority_2017_rows_below_floor: oldScan.priority_deficits_by_year['2017'].rows,
    priority_2017_gap_slots: oldScan.priority_deficits_by_year['2017'].gap_slots - owners.length,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_roster_name_placements: 2,
    canonical_identity_matches: owners.length,
    known_member_year_rows_reconciled: owners.length,
    shared_event_families: 1,
    owner_assignments_added: owners.length,
    same_family_duplicates_prevented: 1,
    member_year_rows_added: 0,
    minimum_deficit_slots_reduced: owners.length,
    preferred_deficit_slots_reduced: owners.length,
    floors_crossed: [],
    runtime_moments_added: 0,
    new_playable_events: 0,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'ORICON’s directly opened 2017-10-31 same-night article names these two members in the M06 song roster and repeats it at M07 with 同上. The article is a contemporary media report, not an official complete cast list. Mayu’s existing 2017 whole-concert topic and the first-Team-B reunion segment are not counted again; no unnamed performers, additional show appearances, player attendance, or private responses are inferred.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

const priorCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (priorCrosswalk && JSON.stringify(priorCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H883 crosswalk ID collision; inspect before changing it.');
if (write) {
  const sourceIndex = sources.findIndex((row) => row.id === sourceId);
  sources[sourceIndex] = updatedSource;
  addOnce(claims, claim, 'claim');
  events[events.findIndex((row) => row.id === eventId)] = updatedEvent;
  for (const row of newMemberEvents) addOnce(memberEvents, row, 'member-event');
  save(sourcesPath, sources);
  save(claimsPath, claims);
  save(eventsPath, events);
  save(memberEventsPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H883', mode: write ? 'write' : 'read_only', source_id: sourceId, claim_id: claimId, event_id: eventId,
  baseline_2017_gap_slots: oldScan.priority_deficits_by_year['2017'].gap_slots,
  owner_credits: owners.map((owner) => `${owner.name_ja} ${owner.before}/${owner.floor} -> ${owner.before + 1}/${owner.floor}`),
  floor_crossings: [], duplicate_whole_concert_credit_prevented: '渡辺麻友 already owns the concert family; Team B reunion segment is not counted separately',
  new_central_events: 0, new_member_year_rows: 0, new_runtime_content: 0, data_write_performed: write,
}, null, 2));
