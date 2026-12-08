import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = 'data/research/2026-10-25-member-chronology/';
const milestoneBase = 'data/research/2026-10-25-akb-milestones/';
const read = relative => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const write = (relative, value) => {
  const target = path.join(root, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, JSON.stringify(value, null, 2) + '\n', 'utf8');
};

const initialId = 'akb-2013-uza-fukuoka-event-schedule-and-roster';
const updateId = 'akb-2013-uza-fukuoka-schedule-update-added-roster-and-lanes';
const topicGroup = 'akb48_2013_uza_fukuoka_scheduled_roster_lanes_and_radio_access';
const events = read(milestoneBase + 'events.json');
const eventMap = new Map(events.map(event => [event.id, event]));
const initial = eventMap.get(initialId);
const update = eventMap.get(updateId);
if (!initial || !update) throw new Error('Missing indexed UZA Fukuoka event records.');

const coverage = read(base + 'member-year-coverage.json');
const yearRows = coverage.member_years;
const yearIndex = new Map(yearRows.map(row => [row.member_id + '@' + row.year, row]));
const nameIndex = new Map(yearRows.map(row => [row.name_ja + '@' + row.year, row]));
const rawEvents = read(milestoneBase + 'member-events.json');
const h753 = read(base + 'member-year-owner-target-materialization-h753.json');
const h753Rows = new Map(h753.rows.map(row => [row.member_year_id, row]));
const previousOwnerTopics = new Map();
const putOwner = (memberId, year, topicId) => {
  if (!memberId || !topicId) return;
  const key = memberId + '@' + year;
  if (!previousOwnerTopics.has(key)) previousOwnerTopics.set(key, new Set());
  previousOwnerTopics.get(key).add(topicId);
};

const h671 = read(base + 'member-year-runtime-overlay-reconciliation-h671.json');
for (const assignment of h671.assignments) putOwner(assignment.member_id, assignment.year, assignment.moment_id);
for (const batch of ['741', '743', '744', '745']) {
  const item = read(base + 'member-year-candidate-event-reconciliation-h' + batch + '.json');
  for (const [index, credit] of (item.credits || []).entries()) {
    const topicId = credit.topic_group || credit.member_event_candidate_id ||
      (credit.member_event_candidate_ids || []).join('+') || 'H' + batch + ':' + credit.member_id + '@' + credit.year + ':' + index;
    putOwner(credit.member_id, credit.year, topicId);
  }
}
for (const batch of ['747', '748', '749', '750', '751', '752', '757', '758', '759']) {
  const item = read(base + 'member-year-owner-target-reconciliation-h' + batch + '.json');
  const rows = batch === '747' ? item.h747_assignments
    : batch === '748' ? item.changed_member_years
      : item['h' + batch + '_member_year_topic_assignments'];
  for (const [index, assignment] of (rows || []).entries()) {
    const yearRow = assignment.member_id
      ? yearIndex.get(assignment.member_id + '@' + assignment.year)
      : nameIndex.get(assignment.member_name_ja + '@' + assignment.year);
    const memberId = assignment.member_id || yearRow?.member_id;
    const topicId = assignment.topic_group_id || 'H' + batch + ':' + (memberId || assignment.member_name_ja) + '@' + assignment.year + ':' + index;
    putOwner(memberId, assignment.year, topicId);
  }
}
for (const row of yearRows) {
  const topics = previousOwnerTopics.get(row.member_id + '@' + row.year);
  if (topics) for (const rawTopic of row.counted_topic_ids || []) topics.delete(rawTopic);
}

const scheduledRows = rawEvents.filter(row => row.related_event_id === initialId || row.related_event_id === updateId);
const roster = new Map();
for (const event of [initial, update]) {
  for (const [index, memberId] of event.member_ids.entries()) {
    const name = event.member_names_ja[index];
    const entry = roster.get(memberId) || { member_id: memberId, member_name_ja: name, source_event_ids: [] };
    if (!entry.source_event_ids.includes(event.id)) entry.source_event_ids.push(event.id);
    roster.set(memberId, entry);
  }
}
const rosterRows = [...roster.values()].map(person => {
  const candidates = scheduledRows.filter(row => row.member_id === person.member_id);
  const row = yearIndex.get(person.member_id + '@2013');
  return {
    ...person,
    year_row: row || null,
    candidate_rows: candidates,
    source_ids: [...new Set(candidates.flatMap(candidate => candidate.source_ids || []))],
    claim_ids: [...new Set(candidates.flatMap(candidate => candidate.claim_ids || []))],
  };
});
const matched = rosterRows.filter(person => person.year_row);
const unmatched = rosterRows.filter(person => !person.year_row);
if (rosterRows.length !== 26 || matched.length !== 24 || unmatched.length !== 2) {
  throw new Error('Expected 26 unique names, 24 known 2013 year rows, and 2 unmatched; observed ' + rosterRows.length + '/' + matched.length + '/' + unmatched.length);
}
if (unmatched.map(person => person.member_name_ja).sort().join('、') !== ['小林茉里奈', '藤田奈那'].join('、')) {
  throw new Error('Unmatched names changed; inspect before proceeding.');
}

const globalBefore = read(base + 'member-year-owner-target-reconciliation-h759.json').current;
const assignments = matched.map(person => {
  const row = person.year_row;
  const baseline = h753Rows.get(row.id);
  if (!baseline) throw new Error('Missing H753 row-level target for ' + row.id);
  const ownerSet = previousOwnerTopics.get(row.member_id + '@2013') || new Set();
  if (ownerSet.has(topicGroup) || (row.counted_topic_ids || []).includes(topicGroup)) {
    throw new Error('Selected UZA topic already exists for ' + row.id);
  }
  const before = row.counted_topic_count + ownerSet.size;
  const after = before + 1;
  const minimum = baseline.current_minimum;
  const preferred = baseline.preferred_target;
  return {
    member_year_id: row.id,
    member_id: row.member_id,
    member_name_ja: row.name_ja,
    year: 2013,
    cohort_label: row.cohort_label,
    tier: baseline.tier,
    topic_group_id: topicGroup,
    candidate_event_ids: person.source_event_ids,
    existing_member_event_candidate_ids: person.candidate_rows.map(candidate => candidate.id),
    source_ids: person.source_ids,
    claim_ids: person.claim_ids,
    before_raw_topics: row.counted_topic_count,
    prior_owner_assignment_count: ownerSet.size,
    before_effective_owner_topics: before,
    after_effective_owner_topics: after,
    minimum,
    preferred,
    minimum_gap_before: Math.max(0, minimum - before),
    minimum_gap_after: Math.max(0, minimum - after),
    preferred_gap_before: Math.max(0, preferred - before),
    preferred_gap_after: Math.max(0, preferred - after),
    evidence_scope: 'Official advance schedule and lane announcement only. Counts one scheduled-event topic; no final cast, completed performance, individual attendance or player access is inferred.',
  };
});

const tally = rows => {
  const result = { minimum_meet: 0, minimum_below: 0, minimum_slots: 0, preferred_meet: 0, preferred_below: 0, preferred_slots: 0 };
  for (const assignment of rows) {
    if (assignment.before_effective_owner_topics >= assignment.minimum) result.minimum_meet++;
    else { result.minimum_below++; result.minimum_slots += assignment.minimum_gap_before; }
    if (assignment.before_effective_owner_topics >= assignment.preferred) result.preferred_meet++;
    else { result.preferred_below++; result.preferred_slots += assignment.preferred_gap_before; }
  }
  return result;
};
const localBefore = tally(assignments);
const minimumCrossings = assignments.filter(item => item.minimum_gap_before === 1).length;
const preferredCrossings = assignments.filter(item => item.preferred_gap_before === 1).length;
const minimumSlotReduction = assignments.filter(item => item.minimum_gap_before > 0).length;
const preferredSlotReduction = assignments.filter(item => item.preferred_gap_before > 0).length;
const globalAfter = {
  known_rows: globalBefore.known_rows,
  minimum_meet: globalBefore.minimum_meet + minimumCrossings,
  minimum_below: globalBefore.minimum_below - minimumCrossings,
  minimum_slots: globalBefore.minimum_slots - minimumSlotReduction,
  preferred_meet: globalBefore.preferred_meet + preferredCrossings,
  preferred_below: globalBefore.preferred_below - preferredCrossings,
  preferred_slots: globalBefore.preferred_slots - preferredSlotReduction,
  full_denominator: null,
};
if (localBefore.minimum_meet !== 4 || localBefore.minimum_below !== 20 || localBefore.minimum_slots !== 39 ||
  localBefore.preferred_meet !== 1 || localBefore.preferred_below !== 23 || localBefore.preferred_slots !== 69 ||
  minimumCrossings !== 11 || preferredCrossings !== 3 || minimumSlotReduction !== 20 || preferredSlotReduction !== 23) {
  throw new Error('Unexpected candidate-row target math: ' + JSON.stringify({ localBefore, minimumCrossings, preferredCrossings, minimumSlotReduction, preferredSlotReduction }));
}

const comparison2010 = eventMap.get('akb-2010-16th-regular-edition-national-handshake-series');
const handshake2010 = [...new Set(comparison2010.member_ids)].map(memberId => {
  const row = yearIndex.get(memberId + '@2010');
  const name = comparison2010.member_names_ja[comparison2010.member_ids.indexOf(memberId)];
  const prior = previousOwnerTopics.get(memberId + '@2010') || new Set();
  const alreadyCredited = memberId === 'akb-person:d97b20b602bd'; // H744 credit for the same nationwide campaign across the June 13/19 Tokyo dates.
  return { member_id: memberId, member_name_ja: name, mapped: Boolean(row), already_credited_in_h744: alreadyCredited, prior_count: row ? row.counted_topic_count + prior.size : null, floor: row ? h753Rows.get(row.id)?.current_minimum : null };
});
const handshakeNew = handshake2010.filter(row => row.mapped && !row.already_credited_in_h744);
if (handshake2010.length !== 17 || handshake2010.some(row => !row.mapped) || handshakeNew.length !== 16) {
  throw new Error('2010 comparator changed; inspect exact mapping before proceeding.');
}

const unmatchedRows = unmatched.map(person => ({
  member_id: person.member_id,
  member_name_ja: person.member_name_ja,
  year: 2013,
  candidate_event_ids: person.source_event_ids,
  existing_member_event_candidate_ids: person.candidate_rows.map(candidate => candidate.id),
  source_ids: person.source_ids,
  claim_ids: person.claim_ids,
  disposition: 'unmatched_known_2013_member_year',
  reason: 'The official lane table names this person, but the current verified member-year index has no 2013 row. Preserve the source-named candidate; do not fabricate a year row or infer an active interval.',
}));

const owner = {
  schema: 'akb-member-year-owner-target-reconciliation-v1',
  id: 'H760',
  created_at: '2026-11-26',
  status: 'research_only_pending_validation',
  source_checkpoint: 'H759',
  selected_event_family_id: initialId,
  related_update_event_id: updateId,
  topic_group_id: topicGroup,
  previous: globalBefore,
  current: globalAfter,
  overlay_assignments_total: 221,
  h760_member_year_topic_assignments: assignments,
  h760_unmatched_schedule_names: unmatchedRows,
  raw_coverage_modified: false,
  raw_member_event_counted_flags_modified: false,
  runtime_verified: false,
  denominator: { known_member_year_rows: 1332, verified_full_member_year_denominator: null, overall_completion_percent: null },
  rules: {
    general_member_year: { minimum: 3, preferred: 5 },
    numbered_1_to_7_and_1_5: { minimum: 5, preferred: 5 },
    historical_kami8: { minimum: 8, preferred: 8, classification: 'project-defined tier; overrides intake label' },
    owner_unit: 'one unique scheduled event topic per known member_id×year',
    no_forced_follow_up: true,
  },
  calculation: {
    method: 'Reconstruct known 2013 row owner counts using the H753 row ledger plus H671–H759 source-backed overlay assignments; deduplicate raw topic IDs and owner topic IDs; add the single Feb 7/Feb 8 UZA Fukuoka schedule family once per source-named mapped person.',
    matched_member_years: 24,
    unmatched_schedule_names: 2,
    local_before: localBefore,
    minimum_gap_reduction: minimumSlotReduction,
    minimum_floor_crossings: minimumCrossings,
    preferred_gap_reduction: preferredSlotReduction,
    preferred_floor_crossings: preferredCrossings,
    minimum_slots_reduced: minimumSlotReduction,
    preferred_slots_reduced: preferredSlotReduction,
    full_member_year_denominator: null,
  },
  tier_effect: [
    { tier: 'historical_kami8', member_year_assignments: assignments.filter(item => item.tier === 'historical_kami8').length, minimum_gap_reduction: assignments.filter(item => item.tier === 'historical_kami8').reduce((n, item) => n + (item.minimum_gap_before > 0 ? 1 : 0), 0), minimum_floor_crossings: assignments.filter(item => item.tier === 'historical_kami8' && item.minimum_gap_before === 1).length, preferred_gap_reduction: assignments.filter(item => item.tier === 'historical_kami8').reduce((n, item) => n + (item.preferred_gap_before > 0 ? 1 : 0), 0), preferred_floor_crossings: assignments.filter(item => item.tier === 'historical_kami8' && item.preferred_gap_before === 1).length },
    { tier: 'early_1_to_7_and_1_5', member_year_assignments: assignments.filter(item => item.tier === 'early_1_to_7_and_1_5').length, minimum_gap_reduction: assignments.filter(item => item.tier === 'early_1_to_7_and_1_5').reduce((n, item) => n + (item.minimum_gap_before > 0 ? 1 : 0), 0), minimum_floor_crossings: assignments.filter(item => item.tier === 'early_1_to_7_and_1_5' && item.minimum_gap_before === 1).length, preferred_gap_reduction: assignments.filter(item => item.tier === 'early_1_to_7_and_1_5').reduce((n, item) => n + (item.preferred_gap_before > 0 ? 1 : 0), 0), preferred_floor_crossings: assignments.filter(item => item.tier === 'early_1_to_7_and_1_5' && item.preferred_gap_before === 1).length },
    { tier: 'general_other_paths', member_year_assignments: assignments.filter(item => item.tier === 'general_other_paths').length, minimum_gap_reduction: assignments.filter(item => item.tier === 'general_other_paths').reduce((n, item) => n + (item.minimum_gap_before > 0 ? 1 : 0), 0), minimum_floor_crossings: assignments.filter(item => item.tier === 'general_other_paths' && item.minimum_gap_before === 1).length, preferred_gap_reduction: assignments.filter(item => item.tier === 'general_other_paths').reduce((n, item) => n + (item.preferred_gap_before > 0 ? 1 : 0), 0), preferred_floor_crossings: assignments.filter(item => item.tier === 'general_other_paths' && item.preferred_gap_before === 1).length },
  ],
  changes: { new_sources: 0, new_claims: 0, new_group_events: 0, new_member_event_candidates: 0, new_member_year_rows: 0, raw_rows_modified: 0, new_runtime_moments: 0, new_playable_events: 0 },
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs' },
};

const candidate = {
  schema: 'akb-member-year-candidate-event-reconciliation-v1',
  id: 'H760-2013-uza-fukuoka-scheduled-roster-lanes-overlay',
  created_at: '2026-11-26',
  status: 'research_only_pending_validation',
  runtime_verified: false,
  scope: 'Crosswalk one 2013 UZA Kyushu regional handshake schedule family to source-named members with known 2013 rows, using the Feb 7 initial 16-person notice and Feb 8 lane update without treating either as an as-run record.',
  selection: {
    method: 'Prefer a source-backed regional event with a usable travel/time/ticket decision tree and a high known-year match count; compare against the 2010 national handshake family and deduplicate all repeated schedule names.',
    candidate_families_reviewed: 2,
    selected_family_id: initialId,
    selected_topic_group: topicGroup,
    candidate_comparison: [
      { event_family_id: comparison2010.id, official_named_people: 17, known_year_matches: 17, prior_same_campaign_owner_credit: 1, new_unique_owner_assignments: 16, affected_member_years_currently_below_floor: 0, disposition: 'defer_no_gap_reduction', evidence: 'AKB15-S408, prior owner credit H744 for 小野恵令奈 across the June 13/19 Tokyo dates.' },
      { event_family_id: initialId, related_update_event_id: updateId, unique_source_named_people: 26, known_2013_rows_matched: 24, unmatched_year_rows: 2, new_unique_owner_assignments: 24, minimum_slots_reduced: minimumSlotReduction, preferred_slots_reduced: preferredSlotReduction, minimum_floor_crossings: minimumCrossings, preferred_floor_crossings: preferredCrossings, disposition: 'selected_high_coverage_and_regional_decision_value', evidence: 'AKB15-S680, AKB15-S689.' },
    ],
    remaining_family_reserve: 'Not measured; use only the indexed, source-backed candidates until a bounded new candidate set is identified.',
  },
  evidence: {
    initial_announcement: { event_id: initialId, source_ids: ['AKB15-S680'], claim_ids: ['AKB15-C674'], official_page_url: 'https://www.akb48.co.jp/news/detailpage/9721', page_display_date: '2013-02-07', event_date: '2013-02-11', planned_names: 16 },
    lane_update: { event_id: updateId, source_ids: ['AKB15-S689'], claim_ids: ['AKB15-C683'], official_page_url: 'https://www.akb48.co.jp/news/detailpage/9732', page_display_date: '2013-02-08', event_date: '2013-02-11', lane_table_unique_names: 26, separately_named_additional_and_broadcast_club_members: 6, added_lane_names_with_announcement_timing_unspecified: 4 },
    source_date_discrepancy: 'The official page for S680 visibly displays 2013-02-07, while the local source/claim metadata says 2013-02-06. Preserve this discrepancy in review; this crosswalk uses the displayed page date and does not assert Feb 6 as the publication or unlock date.',
    ticket_and_timetable: ['At the Kyushu venue, either UZA event ticket ① or ② was accepted.', 'No event-ticket CD sale was planned at the venue; the attendee had to bring an eligible ticket acquired beforehand.', 'Ticket exchange was scheduled 10:00–16:30; event start 12:30; ordinary one-lane handshake operation ended at 17:30, subject to operational timing.', 'One initial ticket exchange per attendee; extra tickets could be exchanged after the first handshake and re-entry.', 'The six-member lanes ⑪ and ⑫ were scheduled after AKB放送部.', 'Mini-FM reception depended on weather and the receiver; frequency was to be announced at the venue.', 'The notice prohibited overnight/early-morning queuing; no player route encourages it.', 'Seat numbers were randomly allocated, not first-come front rows.'],
    limitations: ['Planned rosters can change.', 'The notice and lane table do not establish final cast, event completion, individual performance, a player’s ticket possession, arrival, access or handshake.', 'Two lane-table names have no known 2013 member-year row and remain unmatched.'],
  },
  roster: rosterRows.map(person => ({ member_id: person.member_id, member_name_ja: person.member_name_ja, source_event_ids: person.source_event_ids, source_ids: person.source_ids, claim_ids: person.claim_ids, mapped_to_known_2013_member_year: Boolean(person.year_row), member_year_id: person.year_row?.id || null, candidate_event_ids: person.candidate_rows.map(row => row.id), disposition: person.year_row ? 'linked_to_one_scheduled_topic' : 'preserved_unmatched_no_year_row_inferred' })),
  member_year_topic_assignments: assignments,
  unmatched_schedule_names: unmatchedRows,
  reconciliation: {
    unique_schedule_people: 26,
    initial_notice_people: 16,
    Feb_8_lane_table_people: 26,
    known_2013_member_year_matches: 24,
    unmatched_2013_year_rows: 2,
    assignments_added: 24,
    central_source_claim_event_candidate_and_year_row_counts_changed: false,
    raw_member_event_flags_changed: false,
    duplicate_topic_rule: 'Both notices are one real-world activity and are one topic per member-year. Never give a second assignment for the update notice or for a second ticket lane.',
  },
  story_design_research_only: {
    status: 'design_research_only_not_runtime_wired_or_playtested',
    event_title: '2013《UZA》九州握手會：明明是振替假日，班表與車程仍未必配合',
    event_window: { date: '2013-02-11', ticket_exchange: '10:00–16:30 JST', start: '12:30 JST', normal_lane_cutoff: '17:30 JST' },
    first_arrival_arc: 'A local student can read the Feb 7 notice, compare the Monday substitute holiday with school/family permission, and decide whether to use an already-held eligible ticket. A Kyushu resident has a nearer route than a far-away resident, but neither travel nor admission is guaranteed.',
    branch_options: [
      { id: 'attend_one_lane', gating: 'player already has a valid UZA event ticket; transport, available hours and personal budget permit travel', outcome: 'Choose one preferred lane first; seating is random, roster may change, and an available handshake is not a private relationship or personal favor.' },
      { id: 'broadcast_and_wait', gating: 'player is already inside the venue or has a receiver and can listen during the announced window', outcome: 'Wait for AKB放送部 or use a compatible portable radio; weather/device reception may vary. Lanes ⑪/⑫ start after the broadcast, so a late shift can make them impractical.' },
      { id: 'leave_before_cutoff', gating: 'shift, family care, last train or budget conflicts with waiting', outcome: 'Leave after one lane or skip the venue; remember the announcement and hear a later public recap. Do not force overtime, debt or unsafe travel.' },
      { id: 'no_ticket_or_no_trip', gating: 'no eligible ticket was obtained beforehand, no leave is available, or distance/cost is too high', outcome: 'No day-of ticket/CD sale was planned. Stay home, keep the CD/listening route, read a later source-backed recap, or let the moment pass without losing the broader fan path.' },
    ],
    delayed_echo: 'If the player later sees a reliable recap or video notice, the memory can be “the lane list changed just before the holiday” or “the radio sound depended on the venue/weather.” These are player memories of the published logistics, not claims that every attendee heard the same thing.',
    safety_and_scope: ['Never reward overnight queues, overspending or missing work obligations.', 'No invented real-member speech, response, private affection, or guaranteed contact.', 'No consumption-only success; listening, reading, skipping and later re-entry remain valid.', 'The current runtime, saves, replay, regional availability and actual gameplay remain unverified.'],
  },
  source_reviews_appended: [
    { source_id: 'AKB15-S680', reviewed_at: '2026-11-26', directly_reopened: true, note: 'Official page displays publication date 2013-02-07; local metadata says 2013-02-06. Leave the difference unresolved and do not treat the local date as confirmed unlock timing.' },
    { source_id: 'AKB15-S689', reviewed_at: '2026-11-26', directly_reopened: true, note: 'Official Feb 8 update lists 26 names in the lane table; six are separately identified as additional participants and AKB broadcast-club members; four other names absent from the Feb 7 list are not explicitly given an addition date.' },
  ],
  validation: { status: 'pending', command: 'node scripts/validate-r15-research.mjs' },
};

const history = read('config/qa/history-interaction-matrix.json');
const historyRow = {
  id: 'H760',
  subject: '2013《UZA》九州握手會：福岡26人lane表與地域／工時分流研究',
  year_range: '2013-02-07/2013-02-11',
  claim_ids: ['AKB15-C674', 'AKB15-C683'],
  claim_source: milestoneBase + 'claims.json',
  research_status: '直接重開AKB官方2月7日及2月8日公告；26個不重覆姓名中24人映射已知2013人年、2人保留缺口；只建立一個預定活動topic。S680頁面顯示日期與本地source metadata相差一天，已明示未解。',
  runtime_status: 'reference_study_only',
  runtime_verified: false,
  partial_mechanism_verified: false,
  tested_engine: 'not run; runtime frozen growth-0.90.0 / moments v79 / members v43 / schema1',
  acceptance_contract: '研究草稿支持新飯與老飯、九州本地與遠方、學生／輪班／照顧責任、已有票券／無票券等多路；可選一lane、收聽、提前離場、在家略過及日後回看。現階段沒有runtime wiring、存檔、replay或實玩驗收。',
  evidence: ['AKB15-S680', 'AKB15-S689', 'AKB15-C674', 'AKB15-C683', initialId, updateId, 'docs/research/akb-2013-uza-fukuoka-member-year-overlay-h760.md', 'data/research/2026-10-25-member-chronology/member-year-owner-target-reconciliation-h760.json'],
  known_member_year_matches: 24,
  source_named_unique_people: 26,
  unmatched_year_rows: 2,
  shared_event_families: 1,
  owner_assignments_added: 24,
  owner_minimum_after: { known_rows: 1332, rows_meeting: globalAfter.minimum_meet, rows_below: globalAfter.minimum_below, assignment_slots: globalAfter.minimum_slots, full_member_year_denominator: null },
  owner_preferred_after: { known_rows: 1332, rows_meeting: globalAfter.preferred_meet, rows_below: globalAfter.preferred_below, assignment_slots: globalAfter.preferred_slots, full_member_year_denominator: null },
  runtime_moments_added: 0,
  new_playable_events: 0,
  runtime_verified_contracts: 0,
};
history.rows.unshift(historyRow);
history.counts.rows++;
history.counts.checks++;
history.counts.reference_study_only++;
history.overall_completion_percentage = null;
history.member_year_denominator = null;
write('config/qa/history-interaction-matrix.json', history);

const budget = read('config/qa/content-budget-matrix.json');
budget.as_of = '2026-11-26';
budget.latest_2013_uza_fukuoka_member_year_overlay_h760 = {
  status: 'research_only_source_named_scheduled_event_overlay',
  evidence: base + 'member-year-owner-target-reconciliation-h760.json',
  candidate_crosswalk: base + 'member-year-candidate-event-reconciliation-h760.json',
  report: 'docs/research/akb-2013-uza-fukuoka-member-year-overlay-h760.md',
  event_family_id: initialId,
  related_update_event_id: updateId,
  official_schedule_people: 26,
  known_2013_year_rows_matched: 24,
  unmatched_names: ['小林茉里奈', '藤田奈那'],
  distinct_event_families: 1,
  owner_assignments_added: 24,
  current_known_member_year_rows: 1332,
  minimum_before: { meet: globalBefore.minimum_meet, below: globalBefore.minimum_below, slots: globalBefore.minimum_slots },
  minimum_after: { meet: globalAfter.minimum_meet, below: globalAfter.minimum_below, slots: globalAfter.minimum_slots },
  preferred_before: { meet: globalBefore.preferred_meet, below: globalBefore.preferred_below, slots: globalBefore.preferred_slots },
  preferred_after: { meet: globalAfter.preferred_meet, below: globalAfter.preferred_below, slots: globalAfter.preferred_slots },
  minimum_slots_reduced: minimumSlotReduction,
  preferred_slots_reduced: preferredSlotReduction,
  minimum_floor_crossings: minimumCrossings,
  preferred_floor_crossings: preferredCrossings,
  full_member_year_denominator: null,
  overall_completion_percent: null,
  runtime_verified: false,
  validation_result: 'pending',
};
budget.overall_completion_percent = null;
write('config/qa/content-budget-matrix.json', budget);

write(base + 'member-year-owner-target-reconciliation-h760.json', owner);
write(base + 'member-year-candidate-event-reconciliation-h760.json', candidate);
console.log(JSON.stringify({
  selected_event_family_id: initialId,
  roster_names: rosterRows.length,
  matched: matched.length,
  unmatched: unmatchedRows.map(row => row.member_name_ja),
  owner_assignments_added: assignments.length,
  global_before: globalBefore,
  global_after: globalAfter,
  local_before: localBefore,
  min_crossings: minimumCrossings,
  preferred_crossings: preferredCrossings,
}, null, 2));
