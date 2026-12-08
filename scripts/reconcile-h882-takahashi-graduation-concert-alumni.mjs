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
const crosswalkPath = `${chronology}/member-year-owner-topic-crosswalk-h882.json`;
const sources = read(sourcesPath);
const claims = read(claimsPath);
const events = read(eventsPath);
const memberEvents = read(memberEventsPath);
const coverage = read(`${chronology}/member-year-coverage.json`);
const oldScan = read('output/h881/h865-opportunity-scan.json');
const tiers = read(`${milestones}/member-priority-tiers.json`);

const eventId = 'akb-2016-takahashi-graduation-concert-2016-03-27';
const sourceId = 'AKB15-S2401';
const claimId = 'AKB15-C2397';
const topicId = 'takahashi_2016_yokohama_graduation_concert';
const familyId = 'takahashi_2016_yokohama_graduation_concert';
const reportUrl = 'https://www.nikkansports.com/entertainment/akb48/news/1622848.html';

const owners = [
  { member_id: 'akb-person:6df6b6046973', name_ja: '前田敦子', generation: 1, cohort: '1期', before: 1, floor: 8, role: 'Opening duet 「思い出のほとんど」 with 高橋みなみ; ORICON also reports the same-day duet.' },
  { member_id: 'akb-person:1cf17106cc30', name_ja: '大島優子', generation: 2, cohort: '2期', before: 2, floor: 8, role: 'Named as an alumna already appearing at the concert and in 「桜の木になろう」.' },
  { member_id: 'akb-person:58aae5951bd8', name_ja: '板野友美', generation: 1, cohort: '1期', before: 1, floor: 8, role: 'Named as an alumna already appearing at the concert and in 「桜の木になろう」.' },
  { member_id: 'akb-person:fa184c895afe', name_ja: '篠田麻里子', generation: 1, cohort: '1期', before: 1, floor: 8, role: 'Named as an alumna already appearing at the concert and in 「桜の木になろう」.' },
];

const reportDeficits = oldScan.priority_deficits_by_year['2016']?.names || [];
for (const owner of owners) {
  const yearRow = coverage.member_years.find((row) => row.member_id === owner.member_id && row.year === 2016);
  if (!yearRow || yearRow.name_ja !== owner.name_ja || !yearRow.assigned_priority_groups?.includes('historical_kami8')) throw new Error(`Missing historical-kami8 2016 row: ${owner.name_ja}`);
  if (!reportDeficits.includes(`${owner.name_ja}:${owner.before}/${owner.floor}`)) throw new Error(`H865 2016 baseline mismatch for ${owner.name_ja}`);
  const existingTopic = memberEvents.find((row) => row.member_id === owner.member_id && Number(row.member_year || row.event_date?.slice(0, 4)) === 2016 && row.topic_group === topicId && row.member_year_counted);
  if (existingTopic && existingTopic.member_name_ja !== owner.name_ja) throw new Error(`Unexpected topic owner identity collision for ${owner.name_ja}`);
}
for (const owner of owners) if (!tiers.historical_kami8.member_names_ja.includes(owner.name_ja)) throw new Error(`${owner.name_ja} missing from the project-defined historical-kami8 tier.`);

const source = {
  id: sourceId,
  title: '日刊スポーツ：高橋みなみラスト曲ＯＧ総勢17人と現役全員で披露',
  url: reportUrl,
  published_at: '2016-03-27T22:13:00+09:00',
  publication_date_status: 'The directly opened same-day Nikkansports report displays 2016-03-27 22:13 and describes the Yokohama Stadium graduation concert.',
  retrieved_at: '2026-11-30',
  source_level: 'B_contemporaneous_news_report_directly_opened',
  retrieval_status: 'directly_opened',
  observed_via: 'Directly opened the complete report. It says 前田敦子、大島優子、板野友美、篠田麻里子 and 秋元才加 appeared in 「桜の木になろう」, and reports the last 「桜の花びらたち」 with 17 alumni and all active members. The report is same-day media evidence, not an official complete as-run roster.',
  content_sensitivity: 'public_group_performance_and_alumna_guest_metadata; no private response inferred',
  rights_status: 'Metadata and concise paraphrase only; no photographs, full article, lyrics, or complete transcript copied.',
  claims: [claimId],
};

const claim = {
  id: claimId,
  claim: '日刊スポーツ於2016-03-27 22:13的同期報導記錄高橋みなみ在横浜スタジアム畢業演唱會安可及終曲，並明確列出前田敦子、大島優子、板野友美、篠田麻里子於「桜の木になろう」出演；報導稱最後「桜の花びらたち」由17名畢業生及現役成員共同演出。此為同期媒體具名報道，不是官方完整出演台帳。',
  source_ids: [sourceId],
  event_date: '2016-03-27',
  known_since: '2016-03-27',
  valid_from: '2016-03-27',
  valid_to: '2016-03-27',
  date_precision: 'The article is dated 2016-03-27 22:13 JST and identifies the same-day Yokohama Stadium concert.',
  verification_status: 'verified_as_attributed_same_day_media_report_for_named_alumni_appearances',
  claim_type: 'SAME_DAY_MEDIA_NAMED_ALUMNI_APPEARANCES_AT_GROUP_CONCERT',
  module: 'TEAM_CONCERT_HISTORY',
  sensitivity: 'normal',
  content_sensitivity: 'public group-performance metadata; member roles are attributed to same-day reporting',
  rights_status: 'Factual metadata and concise paraphrase only.',
  scope: 'One public graduation concert on 2016-03-27. Four former members are individually named in the report; the total-alumni/current-member closing line is not expanded into inferred individual owners. This does not establish player attendance or private member relationships.',
};

const currentEvent = events.find((row) => row.id === eventId);
if (!currentEvent || currentEvent.event_date !== '2016-03-27') throw new Error('Expected existing 2016-03-27 Takahashi graduation concert is missing.');
const updatedEvent = structuredClone(currentEvent);
updatedEvent.source_ids = [...new Set([...(updatedEvent.source_ids || []), sourceId])];
updatedEvent.claim_ids = [...new Set([...(updatedEvent.claim_ids || []), claimId])];
updatedEvent.verification_status = 'official_schedule_and_archive_notice_crosschecked_with_same_day_ORICON_MANTAN_and_Nikkansports_as_run_reports';
updatedEvent.supplemental_participant_evidence = [
  ...(updatedEvent.supplemental_participant_evidence || []).filter((row) => row.claim_id !== claimId),
  {
    source_id: sourceId,
    claim_id: claimId,
    performance_date: '2016-03-27',
    performance_slot: 'Yokohama Stadium graduation concert; same-day report published 22:13 JST',
    participants: owners.map((owner) => ({ member_id: owner.member_id, name_ja: owner.name_ja, reported_parts: owner.role })),
    complete_official_cast_confirmed: false,
    source_boundary: 'Attributed same-day media report: four named alumni appear in the concert/closing-song report. It does not enumerate all current performers or establish a complete official as-run cast.',
  },
];
const h882ScopeNote = 'H882 adds four named historical-kami8 alumni participant links from the same-day Nikkansports report. 高橋みなみ already has this concert topic in the existing 2016 member-year record; the all-current-members closing-song sentence is not expanded into unnamed individual owner credits.';
if (!updatedEvent.scope_note.includes(h882ScopeNote)) updatedEvent.scope_note = `${updatedEvent.scope_note} ${h882ScopeNote}`;

const memberEventUpdates = [];
const newMemberEvents = [];
for (const owner of owners) {
  const existing = memberEvents.find((row) => row.member_id === owner.member_id && Number(row.member_year || row.event_date?.slice(0, 4)) === 2016 && row.related_event_id === eventId);
  const memberEventId = owner.name_ja === '前田敦子' ? 'akb15-member-h204-maeda-alumna-duet-20160327' : `akb15-member-h882-takahashi-concert-${owner.member_id.slice(-12)}`;
  const record = {
    ...(existing || {}),
    id: memberEventId,
    generation: owner.generation,
    cohort: owner.cohort,
    member_id: owner.member_id,
    member_name_ja: owner.name_ja,
    member_year: 2016,
    event_date: '2016-03-27',
    known_since: '2016-03-27',
    kind: owner.name_ja === '前田敦子' ? 'contemporary_reported_alumna_guest_duet_in_takahashi_graduation_concert' : 'contemporary_reported_historical_kami8_alumna_appearance_in_takahashi_graduation_concert',
    topic_group: topicId,
    related_event_id: eventId,
    source_ids: [...new Set([...(existing?.source_ids || []), ...(owner.name_ja === '前田敦子' ? ['AKB15-S1128'] : []), sourceId])],
    claim_ids: [...new Set([...(existing?.claim_ids || []), ...(owner.name_ja === '前田敦子' ? ['AKB15-C1121'] : []), claimId])],
    verification_status: `A same-day media report names ${owner.name_ja} in the concert performance: ${owner.role}`,
    content_sensitivity: 'public_group_performance_and_alumna_guest_metadata; attributed same-day report',
    member_year_counted: true,
    member_year_count_reason: 'One dated public performance by a former AKB48 member is a source-backed 2016 public-work topic on an already existing activity-year row; this does not reinstate AKB48 membership.',
    participation_role: owner.role,
    research_target_tier: 'historical_kami8',
    playability: 'research_only; shared concert evidence; no player attendance or private interaction modeled',
    date_precision: 'One performance dated 2016-03-27 by same-day media reports.',
    scope_note: 'One event-level shared concert topic. Do not split each song or the ending lineup into additional annual topics.',
    identity_resolution_status: `exact_name_and_member_id_match_to_existing_historical_kami8_2016_activity_year_${owner.cohort}`,
  };
  if (existing) memberEventUpdates.push(record);
  else newMemberEvents.push(record);
}

const ownerCredits = owners.map((owner) => ({
  member_id: owner.member_id,
  member_name_ja: owner.name_ja,
  year: 2016,
  member_year_id: `${owner.member_id}@2016`,
  cohort_label: owner.cohort,
  target_tier: 'historical_kami8',
  event_id: eventId,
  event_family_id: familyId,
  topic_id: topicId,
  source_ids: [...new Set([...(owner.name_ja === '前田敦子' ? ['AKB15-S1128'] : []), sourceId])],
  claim_ids: [...new Set([...(owner.name_ja === '前田敦子' ? ['AKB15-C1121'] : []), claimId])],
  basis: `The same-day Nikkansports report explicitly names ${owner.name_ja} as a participant in the 2016-03-27 graduation concert: ${owner.role}. This is shared group work, not a personal biography or current-membership claim.`,
  before_topic_count: owner.before,
  after_topic_count: owner.before + 1,
  target_floor: owner.floor,
  member_event_id: owner.name_ja === '前田敦子' ? 'akb15-member-h204-maeda-alumna-duet-20160327' : `akb15-member-h882-takahashi-concert-${owner.member_id.slice(-12)}`,
  membership_boundary: 'One dated alumni guest performance only; no current 2016 AKB48 membership or additional interval inferred.',
}));

const before = oldScan.baseline;
const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H882',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H881 effective owner-topic union before H882',
    rows: before.rows,
    rows_meeting_floor: before.rows_meeting_floor,
    rows_below_floor: before.rows_below_floor,
    minimum_assignment_gap_slots: before.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: before.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: before.known_row_meeting_rate_percent,
    priority_2016_rows_below_floor: oldScan.priority_deficits_by_year['2016'].rows,
    priority_2016_gap_slots: oldScan.priority_deficits_by_year['2016'].gap_slots,
  },
  batch_rule: 'One completed 2016-03-27 graduation-concert topic shared by four explicitly named historical-kami8 alumni with existing 2016 activity-year rows. Keep them as former-member guest appearances; do not count Takahashi twice because her concert topic is already in the base member-year record. Do not infer individual owners from the article’s collective “all active members” phrase.',
  event: {
    id: eventId,
    date: '2016-03-27',
    family_id: familyId,
    source_roster_names: 4,
    credited_owner_count: owners.length,
    source_list_scope: 'Nikkansports same-day report explicitly names 前田敦子、大島優子、板野友美、篠田麻里子 in the graduation concert; ORICON independently confirms 前田敦子’s opening duet. It does not publish the complete as-run cast.',
    source_ids: ['AKB15-S2401', 'AKB15-S1128'],
    claim_ids: ['AKB15-C2397', 'AKB15-C1121'],
    new_central_events: 0,
  },
  owner_credits: ownerCredits,
  member_year_rows_added: [],
  after: {
    rows: 1413,
    rows_meeting_floor: 777,
    rows_below_floor: 636,
    minimum_assignment_gap_slots: 1219,
    preferred_assignment_gap_slots: 2580,
    known_row_meeting_rate_percent: 55.0,
    priority_rows_below_floor: 209,
    priority_2016_rows_below_floor: 10,
    priority_2016_gap_slots: 39,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_roster_name_placements: 4,
    canonical_identity_matches: owners.length,
    known_member_year_rows_reconciled: owners.length,
    shared_event_families: 1,
    owner_assignments_added: owners.length,
    same_family_duplicates_prevented: 0,
    member_year_rows_added: 0,
    minimum_deficit_slots_reduced: owners.length,
    preferred_deficit_slots_reduced: owners.length,
    floors_crossed: [],
    runtime_moments_added: 0,
    new_playable_events: 0,
    runtime_verified_contracts: 0,
  },
  source_boundary: 'Nikkansports is a same-day media report that names four alumni; ORICON supplies same-day duet evidence for 前田敦子. Official advance schedule/archive sources remain distinct. The four rows represent former-member guest work, not 2016 AKB48 membership. No unnamed cast expansion, complete official roster, player attendance, or private response is inferred.',
  runtime_verified: false,
  full_member_year_denominator: null,
  overall_completion_percent: null,
};

addOnce(sources, source, 'source');
addOnce(claims, claim, 'claim');
const eventIndex = events.findIndex((row) => row.id === eventId);
events[eventIndex] = updatedEvent;
for (const row of memberEventUpdates) {
  const index = memberEvents.findIndex((existing) => existing.id === row.id);
  if (index < 0) throw new Error(`Expected existing candidate member-event is missing: ${row.id}`);
  const alreadyWritten = memberEvents[index];
  if (alreadyWritten.topic_group === topicId && alreadyWritten.member_year_counted === true) {
    if (JSON.stringify(alreadyWritten) !== JSON.stringify(row)) throw new Error(`Updated member-event drift: ${row.id}`);
  } else if (alreadyWritten.kind.includes('candidate')) {
    memberEvents[index] = row;
  } else {
    throw new Error(`Unexpected existing member-event status: ${row.id}`);
  }
}
for (const row of newMemberEvents) addOnce(memberEvents, row, 'member-event');
const priorCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (priorCrosswalk && JSON.stringify(priorCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H882 crosswalk id collision; inspect before updating.');

if (write) {
  save(sourcesPath, sources);
  save(claimsPath, claims);
  save(eventsPath, events);
  save(memberEventsPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H882', mode: write ? 'write' : 'read_only',
  source_id: sourceId, claim_id: claimId, event_id: eventId,
  canonical_owners: owners.map((owner) => `${owner.name_ja} ${owner.before}/${owner.floor} -> ${owner.before + 1}/${owner.floor}`),
  floor_crossings: [],
  direct_same_day_source_opened: true,
  member_event_updates: memberEventUpdates.map((row) => row.id),
  new_member_event_ids: newMemberEvents.map((row) => row.id),
  data_write_performed: write,
}, null, 2));
