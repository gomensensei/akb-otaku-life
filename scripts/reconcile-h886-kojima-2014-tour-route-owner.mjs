import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const write = process.argv.includes('--write');
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const save = (file, value) => fs.writeFileSync(path.join(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const appendOnce = (rows, item, label) => {
  const current = rows.find((row) => row.id === item.id);
  if (current && JSON.stringify(current) !== JSON.stringify(item)) throw new Error(`${label} ID collision: ${item.id}`);
  if (!current) rows.push(item);
};

const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const membersPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const crosswalkPath = 'data/research/2026-10-25-member-chronology/member-year-owner-topic-crosswalk-h886.json';
const sources = read(sourcePath);
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = read(membersPath);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const oldScan = read('output/h884/h865-opportunity-scan.json');
const centralScan = read('output/h884/central-roster-opportunity-scan.json');

const sourceId = 'AKB15-S1597';
const claimId = 'AKB15-C1626';
const eventId = 'akb-2014-nonaka-tour-twenty-three-remaining-schedule';
const memberId = 'akb-person:d49b6f930135';
const ownerName = '小嶋陽菜';
const topicId = 'akb_2014_national_tour_remaining_23_venue_schedule_reveal';
const memberEventId = 'akb15-member-h886-tour-route-kojima-d49b6f930135';
const priority = oldScan.priority_deficits_by_year['2014'];
const routeCandidate = centralScan.events.find((item) => item.event_id === eventId);
const source = sources.find((item) => item.id === sourceId);
const claim = claims.find((item) => item.id === claimId);
const event = events.find((item) => item.id === eventId);
const memberYear = coverage.member_years.find((item) => item.member_id === memberId && item.year === 2014);

if (oldScan.baseline.rows !== 1413 || oldScan.baseline.rows_meeting_floor !== 777 || oldScan.baseline.minimum_assignment_gap_slots !== 1212 || oldScan.baseline.preferred_assignment_gap_slots !== 2573 || priority?.rows !== 10 || priority.gap_slots !== 34 || !priority.names.includes(`${ownerName}:6/8`)) {
  throw new Error('H886 H865 baseline drift; refresh and inspect the current effective member-year union.');
}
if (!routeCandidate || routeCandidate.family_mapping_basis !== 'central event ID fallback; manual review required' || routeCandidate.potential_net_owner_names.length !== 1 || routeCandidate.potential_net_owner_names[0] !== ownerName) {
  throw new Error('H880 candidate differs from the single underfloor owner identified for this schedule-announcement event.');
}
if (!source || source.url !== 'https://www.oricon.co.jp/news/2041096/full/' || !claim || claim.event_date !== '2014-08-18') throw new Error('Expected contemporaneous ORICON source and claim are missing.');
if (!event || event.event_date !== '2014-08-18' || !event.member_ids.includes(memberId) || !event.member_ids.includes('akb-person:b74d55ad9b06')) throw new Error('Existing central event does not match the directly reported schedule announcement and named speakers.');
if (!memberYear || memberYear.cohort_label !== '1期' || !memberYear.assigned_priority_groups.includes('historical_kami8')) throw new Error('Canonical 2014 Kojima member-year or priority tier is missing.');
if (memberEvents.some((item) => item.member_id === memberId && item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2014 && item.topic_group === topicId && item.id !== memberEventId)) throw new Error('Kojima already has this H886 announcement topic under another row.');
if (memberEvents.some((item) => item.member_id === memberId && item.member_year_counted && Number(item.member_year || item.event_date?.slice(0, 4)) === 2014 && item.related_event_id === eventId && item.id !== memberEventId)) throw new Error('Kojima already has a different owner row for this central event; inspect before adding.');

const newMemberEvent = {
  id: memberEventId,
  generation: 1,
  cohort: '1期',
  member_id: memberId,
  member_name_ja: ownerName,
  member_year: 2014,
  event_date: '2014-08-18',
  known_since: '2014-08-18',
  kind: 'named_public_comment_on_announced_remaining_tour_route',
  topic_group: topicId,
  related_event_id: eventId,
  source_ids: [sourceId],
  claim_ids: [claimId],
  verification_status: 'Same-day ORICON report attributes the post-announcement remark to 小嶋陽菜; it is one named public response, not a general fan reaction.',
  content_sensitivity: 'public_member_statement_about_group_tour_progress',
  member_year_counted: true,
  member_year_count_reason: 'H865 effective union identifies this named 2014 public schedule-announcement comment as a nonduplicate topic for an existing 2014 member-year; the separate December tour-completion topic remains distinct.',
  participation_role: 'At the 2014-08-18 Tokyo Dome announcement, ORICON attributes to her a brief remark that she had expected the prolonged tour might not finish. The wording is paraphrased; no private sentiment is inferred.',
  research_target_tier: 'early_1_7_and_historical_kami8',
  playability: 'research_only; player awareness, interest or later recollection is fictional and optional; no event attendance, ticket application, travel, or member-player relationship is inferred',
  date_precision: 'ORICON same-day publication date and event date are both 2014-08-18.',
  scope_note: 'One tour-route announcement family. The 23 venues and 32 shows are a planned itinerary, not completed performances. Do not merge this August announcement with the December completion report or count future scheduled stops as as-run appearances.',
  identity_resolution_status: 'Exact canonical identity and 2014 member-year confirmed: akb-person:d49b6f930135 / 小嶋陽菜 / 1期.',
};

const crosswalk = {
  schema: 'member-year-owner-topic-crosswalk-1',
  id: 'H886',
  created_at: '2026-11-30',
  status: 'source_checked_static_reconciliation',
  baseline: {
    artifact: 'H884 effective owner-topic union before H886',
    rows: oldScan.baseline.rows,
    rows_meeting_floor: oldScan.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: oldScan.baseline.minimum_assignment_gap_slots,
    preferred_assignment_gap_slots: oldScan.baseline.preferred_assignment_gap_slots,
    known_row_meeting_rate_percent: oldScan.baseline.known_row_meeting_rate_percent,
    priority_2014_rows_below_floor: priority.rows,
    priority_2014_gap_slots: priority.gap_slots,
    kojima_2014_effective_topics: 6,
    underlying_coverage_index_topics: memberYear.counted_topic_count,
  },
  batch_rule: 'Credit one existing, distinct 2014-08-18 group-tour route-announcement topic to 小嶋陽菜 because the same-day ORICON report attributes a public remark to her. The announcement states a planned 23 remaining venues/32 performances and a year-end goal; it is not proof those future stops had already occurred. Do not add a separate owner for 高橋みなみ in this batch because H865 shows no underfloor need, and do not merge the August announcement with the December completion family.',
  event: {
    id: eventId,
    date: '2014-08-18',
    family_id: topicId,
    source_name_placements: 2,
    canonical_speaker_matches: 2,
    owner_credits_added: 1,
    owner_credit_scope: 'Only the one underfloor 1期／historical-kami8 member-year is counted. 高橋みなみ is the other named speaker, but this batch adds no duplicate credit for her.',
    source_ids: [sourceId, 'AKB15-S1598'],
    claim_ids: [claimId, 'AKB15-C1627'],
    new_source_count: 0,
    new_claim_count: 0,
    new_central_event_count: 0,
  },
  owner_credits: [{
    member_id: memberId,
    member_name_ja: ownerName,
    year: 2014,
    member_year_id: `${memberId}@2014`,
    cohort_label: '1期',
    target_tiers: ['early_1_7', 'historical_kami8'],
    event_id: eventId,
    event_family_id: topicId,
    topic_id: topicId,
    source_ids: [sourceId],
    claim_ids: [claimId],
    before_effective_topic_count: 6,
    after_effective_topic_count: 7,
    target_floor: 8,
    member_event_id: memberEventId,
    reason: 'Same-day ORICON coverage attributes a named comment by Kojima to the group announcement. The effective H865 owner union had no credit for this announcement and listed her at 6/8.',
    distinct_from: ['akb-2014-nonaka-tour-resumption-twenty-seven-remaining', 'akb-2014-nonaka-tour-miyagi-final-performance'],
    membership_boundary: 'This is a dated public statement by a contemporaneous member, supported by the 2014 annual membership row; it does not create or adjust membership dates.',
  }],
  other_named_speaker_not_credited: [{ member_id: 'akb-person:b74d55ad9b06', name_ja: '高橋みなみ', reason: 'The existing effective union has no 2014 underfloor deficit for this member-year; no extra topic slot is needed for the current priority batch.' }],
  after_projection: {
    rows: oldScan.baseline.rows,
    rows_meeting_floor: oldScan.baseline.rows_meeting_floor,
    minimum_assignment_gap_slots: oldScan.baseline.minimum_assignment_gap_slots - 1,
    preferred_assignment_gap_slots: oldScan.baseline.preferred_assignment_gap_slots - 1,
    known_row_meeting_rate_percent: oldScan.baseline.known_row_meeting_rate_percent,
    priority_2014_rows_below_floor: priority.rows,
    priority_2014_gap_slots: priority.gap_slots - 1,
    floor_crossings: [],
    full_member_year_denominator: null,
    overall_completion_percent: null,
  },
  counts: {
    candidate_families_reviewed: 1,
    source_name_placements: 2,
    canonical_identities_reviewed: 2,
    owner_assignments_added: 1,
    distinct_group_event_families: 1,
    member_year_rows_added: 0,
    same_family_duplicates_prevented: 0,
    minimum_deficit_slots_reduced: 1,
    preferred_deficit_slots_reduced: 1,
    floors_crossed: [],
    runtime_events_added: 0,
    runtime_verified: false,
  },
  source_boundary: 'ORICON directly reports the 2014-08-18 announcement during the AKB48 Tokyo Dome solo concert and attributes public remarks to Kojima and Takahashi. The official tour page lists future schedule and ticket conditions, not as-run attendance. The named remark supports one member-year owner link only for Kojima in this underfloor batch.',
  runtime_verified: false,
};

const existingCrosswalk = fs.existsSync(path.join(root, crosswalkPath)) ? read(crosswalkPath) : null;
if (existingCrosswalk && JSON.stringify(existingCrosswalk) !== JSON.stringify(crosswalk)) throw new Error('H886 crosswalk ID collision; inspect current version before write.');
if (!write && !existingCrosswalk) throw new Error('H886 crosswalk is not written yet; run this script once with --write.');

if (write) {
  const sourceIndex = sources.findIndex((item) => item.id === sourceId);
  const reopenNote = ' Reopened the full contemporaneous ORICON page on 2026-11-30; it directly attributes the short public remark to 小嶋陽菜 and the separate longer remark to 高橋みなみ. Only the former receives an owner credit in H886 because it is the current underfloor row.';
  sources[sourceIndex] = {
    ...source,
    retrieved_at: '2026-11-30',
    retrieval_status: 'directly_reopened_contemporaneous_ORICON_report_2026-11-30',
    observed_via: source.observed_via.includes('Reopened the full contemporaneous ORICON page on 2026-11-30;') ? source.observed_via : `${source.observed_via}${reopenNote}`,
  };
  appendOnce(memberEvents, newMemberEvent, 'member-event');
  save(sourcePath, sources);
  save(membersPath, memberEvents);
  save(crosswalkPath, crosswalk);
}

console.log(JSON.stringify({
  batch: 'H886',
  mode: write ? 'write' : 'read_only',
  event_id: eventId,
  source_id: sourceId,
  claim_id: claimId,
  source_name_placements: 2,
  owner_credit: `${ownerName} 6/8 -> 7/8`,
  annual_deficit_slots: `${priority.gap_slots} -> ${priority.gap_slots - 1}`,
  global_minimum_gap_slots: `${oldScan.baseline.minimum_assignment_gap_slots} -> ${oldScan.baseline.minimum_assignment_gap_slots - 1}`,
  new_sources: 0,
  new_claims: 0,
  new_events: 0,
  new_member_year_rows: 0,
  runtime: false,
  data_write_performed: write,
}, null, 2));
