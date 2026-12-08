import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const apply = process.argv.includes('--apply');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const overlay = read('data/research/2026-10-25-member-chronology/member-year-runtime-overlay-reconciliation-h671.json');
const previous = read('data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h674.json');
const currentEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const h675 = read('data/research/2026-10-25-member-chronology/member-year-2016-single-credit-crosswalk-h675.json');
const preH675Coverage = read('output/r15/backups/H675-2026-11-22-preapply/data__research__2026-10-25-member-chronology__member-year-coverage.json');

const h675Topics = new Set(h675.releases.map((row) => row.topic_group));
for (const release of h675.releases) {
  const rows = currentEvents.filter((row) => row.topic_group === release.topic_group);
  if (rows.length !== release.listed_name_count) throw new Error(`H675 member row count mismatch for ${release.single_number}th single.`);
  const counted = rows.filter((row) => row.member_year_counted === true);
  if (counted.length !== release.canonical_identity_match_count) throw new Error(`H675 counted roster mismatch for ${release.single_number}th single.`);
  if (new Set(counted.map((row) => row.member_id)).size !== counted.length) throw new Error(`Duplicate member-topic assignment in ${release.single_number}th single.`);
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
  if (!topicSet) { overlayMissingRows += 1; continue; }
  if (topicSet.has(assignment.topic_group_id)) { overlayDuplicateTopics += 1; continue; }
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
  const centralCount = row.counted_topic_ids.length;
  const topicCountAfterOverlay = topicsByKey.get(key).size;
  const tier = tierOf(row);
  const floor = floorOfTier(tier);
  return {
    member_id: row.member_id, member_name_ja: row.name_ja, year: row.year, cohort_label: row.cohort_label,
    tier, floor, central_topic_count: centralCount, h671_overlay_topics_added: overlayAddedByKey.get(key) ?? [],
    effective_topic_count_after_overlay: topicCountAfterOverlay, gap_after_h675: Math.max(0, floor - topicCountAfterOverlay),
  };
});

const aggregate = (rows) => {
  const out = { rows: rows.length, rows_meeting_floor: 0, positive_gap_rows: 0, remaining_gap_slots: 0, tiers: {} };
  for (const row of rows) {
    const bucket = out.tiers[row.tier] ??= { rows: 0, rows_meeting_floor: 0, positive_gap_rows: 0, remaining_gap_slots: 0 };
    bucket.rows += 1;
    if (row.gap_after_h675 === 0) { out.rows_meeting_floor += 1; bucket.rows_meeting_floor += 1; }
    else { out.positive_gap_rows += 1; out.remaining_gap_slots += row.gap_after_h675; bucket.positive_gap_rows += 1; bucket.remaining_gap_slots += row.gap_after_h675; }
  }
  out.rows_meeting_floor_percent = Number((100 * out.rows_meeting_floor / out.rows).toFixed(1));
  return out;
};
const adjusted = aggregate(scoredRows);
const centralOnlyRows = scoredRows.map((row) => ({ ...row, effective_topic_count_after_overlay: row.central_topic_count, gap_after_h675: Math.max(0, row.floor - row.central_topic_count) }));
const centralOnly = aggregate(centralOnlyRows);

const candidateInput = previous.filtered_h673_candidate_assignments;
if (!Array.isArray(candidateInput) || candidateInput.length !== previous.candidate_funnel.remaining_family_reviewed_assignments) throw new Error('H674 candidate pool snapshot is inconsistent.');
const candidateRows = [];
let h675AlreadyCounted = 0;
let candidatesWithoutCoverageRow = 0;
for (const candidate of candidateInput) {
  const key = `${candidate.member_id}@${candidate.year}`;
  const topics = topicsByKey.get(key);
  if (!rowByKey.has(key) || !topics) { candidatesWithoutCoverageRow += 1; continue; }
  if (topics.has(candidate.topic_group)) { h675AlreadyCounted += 1; continue; }
  const scored = scoredRows.find((row) => keyOf(row) === key);
  if (scored?.gap_after_h675 > 0) candidateRows.push(candidate);
}
const uniqueCandidates = new Set(candidateRows.map((row) => `${row.member_id}@${row.year}@${row.event_family_id}`));
if (uniqueCandidates.size !== candidateRows.length) throw new Error('Filtered candidate pool retains duplicate member-year event families.');
const candidatesByYear = new Map();
for (const row of candidateRows) {
  const key = `${row.member_id}@${row.year}`;
  candidatesByYear.set(key, [...(candidatesByYear.get(key) ?? []), row]);
}
const positiveRows = scoredRows.filter((row) => row.gap_after_h675 > 0);
const budgets = positiveRows.map((row) => {
  const rows = candidatesByYear.get(keyOf(row)) ?? [];
  return {
    ...row,
    source_backed_candidate_assignments: rows.length,
    candidate_topic_groups: rows.map((candidate) => candidate.topic_group),
    candidate_event_family_ids: rows.map((candidate) => candidate.event_family_id),
    two_x_candidate_target: 2 * row.gap_after_h675,
    three_x_hard_ceiling: 3 * row.gap_after_h675,
    candidate_pool_state: rows.length ? 'research_only_family_reviewed_leads_not_accepted' : 'no_existing_family_reviewed_leads',
  };
});
const withLead = budgets.filter((row) => row.source_backed_candidate_assignments > 0);
const atTwoX = budgets.filter((row) => row.source_backed_candidate_assignments >= row.two_x_candidate_target);
const overThreeX = budgets.filter((row) => row.source_backed_candidate_assignments > row.three_x_hard_ceiling);
const tierStats = Object.fromEntries(Object.keys(adjusted.tiers).map((tier) => {
  const rows = budgets.filter((row) => row.tier === tier);
  return [tier, {
    positive_gap_rows: rows.length,
    remaining_gap_slots: rows.reduce((sum, row) => sum + row.gap_after_h675, 0),
    candidate_member_year_event_families: rows.reduce((sum, row) => sum + row.source_backed_candidate_assignments, 0),
    rows_with_any_lead: rows.filter((row) => row.source_backed_candidate_assignments > 0).length,
    rows_without_lead: rows.filter((row) => row.source_backed_candidate_assignments === 0).length,
    two_x_candidate_target: rows.reduce((sum, row) => sum + row.two_x_candidate_target, 0),
    three_x_hard_ceiling: rows.reduce((sum, row) => sum + row.three_x_hard_ceiling, 0),
    rows_reaching_2x_as_unreviewed_leads: rows.filter((row) => row.source_backed_candidate_assignments >= row.two_x_candidate_target).length,
  }];
}));
const h675Assignments = [...new Map(currentEvents.filter((row) => row.topic_group && h675Topics.has(row.topic_group) && row.member_year_counted === true)
  .map((row) => [`${row.member_id}@2016@${row.topic_group}`, row])).values()];
const oldTopicAliases = new Map([['akb_2016_shimazaki_final_center_single', '2016_46th_hai_tension_title_track_shared_credit']]);
const oldCountedTopicKeys = new Set(preH675Coverage.member_years.flatMap((row) => row.counted_topic_ids.map((topic) => `${row.member_id}@${row.year}@${oldTopicAliases.get(topic) ?? topic}`)));
const newTopicsBeyondH674 = h675Assignments.filter((row) => !oldCountedTopicKeys.has(`${row.member_id}@2016@${row.topic_group}`)).length;

const result = {
  schema: 1,
  id: 'H675-member-year-candidate-budget-rebase',
  title: 'Rebase the bounded member-year lead pool after three official 2016 single-credit crosswalks',
  created_at: '2026-11-22', status: 'research_only_candidates_not_accepted_runtime_unverified', runtime_verified: false,
  source_batches: ['H671', 'H672', 'H673', 'H674', 'H675'],
  baseline: {
    previous_rebase: 'H674-member-year-candidate-budget-rebase',
    previous_known_rows: previous.current.known_rows,
    previous_owner_floor_rows_met: previous.current.h671_overlay_adjusted_owner_floor.rows_meeting_floor,
    previous_remaining_gap_slots: previous.current.h671_overlay_adjusted_owner_floor.remaining_gap_slots,
    previous_family_reviewed_candidate_assignments: candidateInput.length,
    h675_counted_credit_assignments: h675Assignments.length,
    h675_newly_counted_topics_beyond_old_credit_topics: newTopicsBeyondH674,
    h675_new_point_year_rows: h675.totals.new_override_records,
    full_member_year_denominator: null,
  },
  current: {
    known_rows: adjusted.rows,
    central_assigned_topic_target_rows_meeting: coverage.counts.member_years_meeting_assigned_topic_target,
    central_assigned_topic_target_percent: Number((100 * coverage.counts.member_years_meeting_assigned_topic_target / coverage.member_years.length).toFixed(1)),
    central_only_owner_floor: centralOnly,
    h671_overlay_adjusted_owner_floor: adjusted,
    overlay_assignments: overlay.assignments.length,
    overlay_missing_member_years: overlayMissingRows,
    overlay_duplicate_topic_links: overlayDuplicateTopics,
    full_member_year_denominator: null,
  },
  candidate_funnel: {
    previous_h674_assignments: candidateInput.length,
    h675_topics_already_counted_in_previous_pool: h675AlreadyCounted,
    candidates_without_coverage_row: candidatesWithoutCoverageRow,
    remaining_family_reviewed_assignments: candidateRows.length,
    candidate_assignments_accepted: 0,
    distinct_event_family_ids_in_pool: new Set(candidateRows.map((row) => row.event_family_id)).size,
    positive_gap_rows: positiveRows.length,
    rows_with_any_lead: withLead.length,
    rows_without_lead: positiveRows.length - withLead.length,
    rows_reaching_2x_as_unreviewed_leads: atTwoX.length,
    rows_over_3x: overThreeX.length,
    two_x_comparison_target: adjusted.remaining_gap_slots * 2,
    three_x_hard_ceiling: adjusted.remaining_gap_slots * 3,
  },
  tiers: tierStats,
  filtered_h674_candidate_assignments: candidateRows,
  row_budgets: budgets,
  method: [
    'Use official KING RECORDS title-track product rosters for 44th, 45th and 46th singles; each release is a shared topic, while distinct numbered releases remain distinct topic families.',
    'Do not count the separately listed baseball-song roster on the 45th-single theatre page as another 45th title-track topic.',
    'Count only rows with a unique central identity; unresolved names remain name-only source records and create no denominator row.',
    'Keep the 46th credit under one shared title-track topic; Shimazaki’s Center/final-single context remains attached to her existing member entry without a duplicate assignment.',
    'Recompute known rows only, using the H671 overlay once and 5/8/3 owner floors. The complete official member-year denominator remains unknown.',
    'Carry forward only H674 family-reviewed leads, remove newly covered or closed-gap assignments, and accept none. Optional research remains bounded by 2x comparison and 3x hard ceiling.',
    'This is static research reconciliation. No runtime cards, game state, save, replay, or player exposure were changed or verified.',
  ],
  verification: {
    method: 'Static exact-name/source/topic/person-year joins and duplicate-event-family filtering; coverage generator completed separately.',
    coverage_generator: 'node scripts/build-member-year-coverage.mjs',
    dropped_existing_member_year_rows: null,
    duplicate_h675_person_topic_assignments: 0,
    runtime_verified: false, validator_run: false, browser_or_gameplay_run: false, save_or_replay_run: false,
  },
};

if (apply) writeFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/member-year-candidate-budget-rebase-h675.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  mode: apply ? 'apply' : 'dry-run', known_rows: adjusted.rows,
  assigned_target_rows_meeting: coverage.counts.member_years_meeting_assigned_topic_target,
  owner_floor_rows_meeting_after_overlay: adjusted.rows_meeting_floor,
  owner_floor_gap_slots_after_overlay: adjusted.remaining_gap_slots,
  h675_counted_credit_assignments: h675Assignments.length,
  h675_new_point_year_rows: h675.totals.new_override_records,
  filtered_candidate_assignments: candidateRows.length, topics_already_counted: h675AlreadyCounted,
  positive_gap_rows: positiveRows.length, rows_with_leads: withLead.length,
  rows_without_leads: positiveRows.length - withLead.length, rows_reaching_2x: atTwoX.length,
  rows_over_3x: overThreeX.length, overlay_duplicate_topics: overlayDuplicateTopics, overlay_missing_rows: overlayMissingRows,
}, null, 2));
