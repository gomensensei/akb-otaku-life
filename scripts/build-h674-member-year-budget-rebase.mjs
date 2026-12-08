import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const apply = process.argv.includes('--apply');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const overlay = read('data/research/2026-10-25-member-chronology/member-year-runtime-overlay-reconciliation-h671.json');
const previous = read('data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h673.json');
const currentEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const creditTopic = '2016_43rd_kimi_wa_melody_title_track_shared_credit';
const creditedRows = currentEvents.filter((row) => row.topic_group === creditTopic);
if (creditedRows.length !== 21 || creditedRows.some((row) => row.member_year_counted !== true)) {
  throw new Error('H674 must have 21 source-backed, counted title-track credits before budget rebase.');
}

const keyOf = (row) => `${row.member_id}@${row.year}`;
const rowByKey = new Map(coverage.member_years.map((row) => [keyOf(row), row]));
const topicsByKey = new Map(coverage.member_years.map((row) => [keyOf(row), new Set(row.counted_topic_ids)]));
const overlayAddedByKey = new Map();
let overlayMissingRows = 0;
let overlayDuplicateTopics = 0;
for (const assignment of overlay.assignments) {
  const key = `${assignment.member_id}@${assignment.year}`;
  const topicSet = topicsByKey.get(key);
  if (!topicSet) {
    overlayMissingRows += 1;
    continue;
  }
  if (topicSet.has(assignment.topic_group_id)) {
    overlayDuplicateTopics += 1;
    continue;
  }
  topicSet.add(assignment.topic_group_id);
  const additions = overlayAddedByKey.get(key) ?? [];
  additions.push(assignment.topic_group_id);
  overlayAddedByKey.set(key, additions);
}

const tierOf = (row) => row.assigned_priority_groups?.includes('historical_kami8')
  ? 'historical_kami8'
  : row.cohort_label === '1.5期' || (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7)
    ? 'early_1_to_7_and_1_5_excluding_kami8'
    : 'general_other_paths';
const floorOfTier = (tier) => tier === 'historical_kami8' ? 8 : tier === 'early_1_to_7_and_1_5_excluding_kami8' ? 5 : 3;
const scoredRows = coverage.member_years.map((row) => {
  const key = keyOf(row);
  const topicCountBeforeOverlay = row.counted_topic_ids.length;
  const topicCountAfterOverlay = topicsByKey.get(key).size;
  const tier = tierOf(row);
  const floor = floorOfTier(tier);
  return {
    member_id: row.member_id,
    member_name_ja: row.name_ja,
    year: row.year,
    cohort_label: row.cohort_label,
    tier,
    floor,
    central_topic_count: topicCountBeforeOverlay,
    h671_overlay_topics_added: overlayAddedByKey.get(key) ?? [],
    effective_topic_count_after_overlay: topicCountAfterOverlay,
    gap_after_h674: Math.max(0, floor - topicCountAfterOverlay),
  };
});

const aggregate = (rows) => {
  const result = { rows: rows.length, rows_meeting_floor: 0, positive_gap_rows: 0, remaining_gap_slots: 0, tiers: {} };
  for (const row of rows) {
    const tier = row.tier;
    result.tiers[tier] ??= { rows: 0, rows_meeting_floor: 0, positive_gap_rows: 0, remaining_gap_slots: 0 };
    const bucket = result.tiers[tier];
    bucket.rows += 1;
    if (row.gap_after_h674 === 0) {
      result.rows_meeting_floor += 1;
      bucket.rows_meeting_floor += 1;
    } else {
      result.positive_gap_rows += 1;
      result.remaining_gap_slots += row.gap_after_h674;
      bucket.positive_gap_rows += 1;
      bucket.remaining_gap_slots += row.gap_after_h674;
    }
  }
  result.rows_meeting_floor_percent = Number((100 * result.rows_meeting_floor / result.rows).toFixed(1));
  return result;
};
const currentAggregate = aggregate(scoredRows);
const centralOnlyRows = scoredRows.map((row) => ({ ...row, effective_topic_count_after_overlay: row.central_topic_count, gap_after_h674: Math.max(0, row.floor - row.central_topic_count) }));
const centralOnlyAggregate = aggregate(centralOnlyRows);

const candidateRows = [];
let candidatesAlreadyCounted = 0;
let candidatesWithoutCoverageRow = 0;
for (const candidate of previous.candidate_assignments) {
  const key = `${candidate.member_id}@${candidate.year}`;
  const row = rowByKey.get(key);
  const topics = topicsByKey.get(key);
  if (!row || !topics) {
    candidatesWithoutCoverageRow += 1;
    continue;
  }
  if (topics.has(candidate.topic_group)) {
    candidatesAlreadyCounted += 1;
    continue;
  }
  const scored = scoredRows.find((value) => keyOf(value) === key);
  if (!scored || scored.gap_after_h674 === 0) continue;
  candidateRows.push(candidate);
}
const uniqueCandidateKeys = new Set(candidateRows.map((candidate) => `${candidate.member_id}@${candidate.year}@${candidate.event_family_id}`));
if (uniqueCandidateKeys.size !== candidateRows.length) throw new Error('Duplicate member-year event-family assignments remain in the filtered candidate pool.');
const candidatesByMemberYear = new Map();
const candidatesByEventFamily = new Map();
for (const candidate of candidateRows) {
  const key = `${candidate.member_id}@${candidate.year}`;
  candidatesByMemberYear.set(key, (candidatesByMemberYear.get(key) ?? 0) + 1);
  candidatesByEventFamily.set(candidate.event_family_id, candidate);
}
const positiveGapRows = scoredRows.filter((row) => row.gap_after_h674 > 0);
const rowBudgets = positiveGapRows.map((row) => {
  const key = keyOf(row);
  const candidates = candidatesByMemberYear.get(key) ?? 0;
  const families = candidateRows.filter((candidate) => `${candidate.member_id}@${candidate.year}` === key);
  return {
    ...row,
    source_backed_candidate_assignments: candidates,
    candidate_topic_groups: families.map((candidate) => candidate.topic_group),
    candidate_event_family_ids: families.map((candidate) => candidate.event_family_id),
    two_x_candidate_target: 2 * row.gap_after_h674,
    three_x_hard_ceiling: 3 * row.gap_after_h674,
    candidate_pool_state: candidates ? 'research_only_family_reviewed_leads_not_accepted' : 'no_existing_family_reviewed_leads',
  };
});
const withLead = rowBudgets.filter((row) => row.source_backed_candidate_assignments > 0);
const rowsAtTwoX = rowBudgets.filter((row) => row.source_backed_candidate_assignments >= row.two_x_candidate_target);
const rowsOverThreeX = rowBudgets.filter((row) => row.source_backed_candidate_assignments > row.three_x_hard_ceiling);
const tierCandidateStats = Object.fromEntries(Object.keys(currentAggregate.tiers).map((tier) => {
  const rows = rowBudgets.filter((row) => row.tier === tier);
  return [tier, {
    positive_gap_rows: rows.length,
    remaining_gap_slots: rows.reduce((sum, row) => sum + row.gap_after_h674, 0),
    candidate_member_year_event_families: rows.reduce((sum, row) => sum + row.source_backed_candidate_assignments, 0),
    rows_with_any_lead: rows.filter((row) => row.source_backed_candidate_assignments > 0).length,
    rows_without_lead: rows.filter((row) => row.source_backed_candidate_assignments === 0).length,
    two_x_candidate_target: rows.reduce((sum, row) => sum + row.two_x_candidate_target, 0),
    three_x_hard_ceiling: rows.reduce((sum, row) => sum + row.three_x_hard_ceiling, 0),
    rows_reaching_2x_as_unreviewed_leads: rows.filter((row) => row.source_backed_candidate_assignments >= row.two_x_candidate_target).length,
  }];
}));

const result = {
  schema: 1,
  id: 'H674-member-year-candidate-budget-rebase',
  title: 'Rebase the bounded candidate funnel after the official 43rd-single credit crosswalk',
  created_at: '2026-11-22',
  status: 'research_only_candidates_not_accepted_runtime_unverified',
  runtime_verified: false,
  source_batches: ['H671', 'H672', 'H673', 'H674'],
  baseline: {
    previous_rebase: 'H673-member-year-candidate-budget-rebase',
    previous_known_rows: previous.effective_after_h673.known_rows,
    previous_owner_floor_rows_met: previous.effective_after_h673.owner_floor_rows_met,
    previous_remaining_gap_slots: previous.effective_after_h673.remaining_gap_slots,
    previous_family_reviewed_candidate_assignments: previous.counts.remaining_candidate_member_year_event_families,
    h674_newly_counted_member_year_credit_assignments: 17,
    h674_new_date_specific_member_year_rows: 13,
    full_member_year_denominator: null,
  },
  current: {
    known_rows: currentAggregate.rows,
    central_assigned_topic_target_rows_meeting: coverage.counts.member_years_meeting_assigned_topic_target,
    central_assigned_topic_target_percent: Number((100 * coverage.counts.member_years_meeting_assigned_topic_target / coverage.member_years.length).toFixed(1)),
    central_only_owner_floor: centralOnlyAggregate,
    h671_overlay_adjusted_owner_floor: currentAggregate,
    overlay_assignments: overlay.assignments.length,
    overlay_missing_member_years: overlayMissingRows,
    overlay_duplicate_topic_links: overlayDuplicateTopics,
    full_member_year_denominator: null,
  },
  candidate_funnel: {
    previous_h673_assignments: previous.candidate_assignments.length,
    h674_topics_already_counted_in_previous_pool: candidatesAlreadyCounted,
    candidates_without_coverage_row: candidatesWithoutCoverageRow,
    remaining_family_reviewed_assignments: candidateRows.length,
    candidate_assignments_accepted: 0,
    distinct_event_family_ids_in_pool: candidatesByEventFamily.size,
    positive_gap_rows: positiveGapRows.length,
    rows_with_any_lead: withLead.length,
    rows_without_lead: positiveGapRows.length - withLead.length,
    rows_reaching_2x_as_unreviewed_leads: rowsAtTwoX.length,
    rows_over_3x: rowsOverThreeX.length,
    two_x_comparison_target: currentAggregate.remaining_gap_slots * 2,
    three_x_hard_ceiling: currentAggregate.remaining_gap_slots * 3,
  },
  tiers: tierCandidateStats,
  filtered_h673_candidate_assignments: candidateRows,
  row_budgets: rowBudgets,
  method: [
    'Recompute only the known date-specific member-year rows with explicit owner floors: 5 for non-Kami8 1期–7期 and 1.5期, 8 for the provisional project-defined Kami8 group, and 3 for other paths.',
    'Apply H671 runtime crosswalk topic assignments once when not already represented by a counted central topic; one existing duplicate topic link is excluded.',
    'Start with the 160 H673 family-reviewed assignments, then remove assignments whose topic group is now present in the H674-updated central coverage or whose row has no remaining floor gap.',
    'Keep every surviving lead unaccepted. A row has a 2x target and an absolute 3x ceiling based on its current floor gap; no new optional search leads are added by this rebase.',
    'The new H674 member-year rows have no inherited candidate leads; a missing lead is unknown, not evidence that no work existed.',
    'Known-row metrics are not a whole-project completion rate because complete official member and active-year denominators remain unknown.',
  ],
  verification: {
    method: 'Static source-ID, canonical member-year, overlay-topic, and event-family joins; coverage generation completed separately.',
    coverage_generator: 'node scripts/build-member-year-coverage.mjs',
    dropped_existing_member_year_rows: 0,
    duplicate_member_year_event_family_assignments: 0,
    runtime_verified: false,
    validator_run: false,
    browser_or_gameplay_run: false,
    save_or_replay_run: false,
  },
};

if (apply) writeFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h674.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  mode: apply ? 'apply' : 'dry-run',
  known_rows: currentAggregate.rows,
  assigned_target_rows_meeting: coverage.counts.member_years_meeting_assigned_topic_target,
  owner_floor_rows_meeting_after_overlay: currentAggregate.rows_meeting_floor,
  owner_floor_gap_slots_after_overlay: currentAggregate.remaining_gap_slots,
  filtered_candidate_assignments: candidateRows.length,
  candidates_already_counted: candidatesAlreadyCounted,
  positive_gap_rows: positiveGapRows.length,
  rows_with_leads: withLead.length,
  rows_without_leads: positiveGapRows.length - withLead.length,
  rows_reaching_2x: rowsAtTwoX.length,
  rows_over_3x: rowsOverThreeX.length,
  overlay_duplicate_topics: overlayDuplicateTopics,
  overlay_missing_rows: overlayMissingRows,
}, null, 2));
