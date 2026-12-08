import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const readJson = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const coverage = await readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const priority = await readJson('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const previous = await readJson('data/research/2026-10-25-member-chronology/member-year-priority-budget-h789.json');
const annualFloor = await readJson('data/research/2026-10-25-akb-milestones/akb-annual-group-core-floor-rebase-h756.json');
const rows = coverage.member_years;
const historicalKami8 = new Set(priority.historical_kami8.member_names_ja);
const policy = priority.owner_target_update;
const tierOrder = ['early_1_to_7_and_1_5', 'historical_kami8', 'general_member_year'];
const rules = {
  early_1_to_7_and_1_5: { floor: policy.generation_1_to_7.planning_target, preferred: policy.generation_1_to_7.planning_target },
  historical_kami8: { floor: policy.historical_kami8.planning_target, preferred: policy.historical_kami8.planning_target },
  general_member_year: { floor: policy.general_member_year.planning_floor, preferred: policy.general_member_year.preferred_ceiling },
};
const tiers = Object.fromEntries(tierOrder.map(key => [key, { ...rules[key], rows: 0, members: new Map(), met: 0, floorGap: 0, preferredGap: 0, yearly: {} }]));
const seenRows = new Set();
const crossTier = new Map();
let duplicateTopicRows = 0;
let topicCountMismatches = 0;
let noTopicRows = 0;
let earlyGenerationLabelMismatches = 0;

const labelsFor = row => [...new Set([row.cohort_label, ...(row.cohort_labels ?? [])].filter(Boolean))];
const hasEarlyAkbLabel = labels => labels.some(label => /^([1-7]|1\.5)期$/.test(label) || /^AKB48\s*([1-7]|1\.5)期$/.test(label));

for (const row of rows) {
  if (!row.id || seenRows.has(row.id)) throw new Error(`Duplicate or missing member-year id: ${row.id}`);
  seenRows.add(row.id);
  const topicIds = [...new Set(row.counted_topic_ids ?? [])];
  if ((row.counted_topic_ids ?? []).length !== topicIds.length) duplicateTopicRows++;
  if (topicIds.length !== row.counted_topic_count) topicCountMismatches++;
  if (topicIds.length === 0) noTopicRows++;
  const labels = labelsFor(row);
  const earlyGroup = (row.assigned_priority_groups ?? []).includes('early_1_to_7_and_1_5');
  const isEarly = earlyGroup || hasEarlyAkbLabel(labels);
  if (Number.isInteger(row.generation) && row.generation >= 1 && row.generation <= 7 && !isEarly) earlyGenerationLabelMismatches++;
  const isKami8 = historicalKami8.has(row.name_ja) || (row.assigned_priority_groups ?? []).includes('historical_kami8');
  const tierKey = isKami8 ? 'historical_kami8' : isEarly ? 'early_1_to_7_and_1_5' : 'general_member_year';
  const tier = tiers[tierKey];
  const count = topicIds.length;
  tier.rows++;
  tier.members.set(row.member_id, row.name_ja);
  tier.met += count >= tier.floor ? 1 : 0;
  const floorGap = Math.max(0, tier.floor - count);
  const preferredGap = Math.max(0, tier.preferred - count);
  tier.floorGap += floorGap;
  tier.preferredGap += preferredGap;
  const year = String(row.year);
  if (!tier.yearly[year]) tier.yearly[year] = { rows: 0, met: 0, below: 0, floor_gap_slots: 0, preferred_gap_slots: 0 };
  const yearRollup = tier.yearly[year];
  yearRollup.rows++;
  yearRollup.met += count >= tier.floor ? 1 : 0;
  yearRollup.below += count < tier.floor ? 1 : 0;
  yearRollup.floor_gap_slots += floorGap;
  yearRollup.preferred_gap_slots += preferredGap;
  if (!crossTier.has(row.member_id)) crossTier.set(row.member_id, { member_id: row.member_id, name_ja: row.name_ja, tiers: new Set() });
  crossTier.get(row.member_id).tiers.add(tierKey);
}

const tierSummary = Object.fromEntries(tierOrder.map(key => {
  const tier = tiers[key];
  const yearly = Object.fromEntries(Object.entries(tier.yearly).sort((a, b) => Number(a[0]) - Number(b[0])));
  const topYearGaps = Object.entries(yearly).sort((a, b) => b[1].floor_gap_slots - a[1].floor_gap_slots || Number(a[0]) - Number(b[0])).slice(0, 8).map(([year, values]) => ({ year: Number(year), ...values }));
  return [key, {
    floor: tier.floor,
    preferred: tier.preferred,
    known_member_ids: tier.members.size,
    known_member_year_rows: tier.rows,
    rows_meeting_floor: tier.met,
    rows_below_floor: tier.rows - tier.met,
    known_row_meeting_rate_percent: Number((tier.met / tier.rows * 100).toFixed(1)),
    minimum_assignment_gap_slots: tier.floorGap,
    preferred_assignment_gap_slots: tier.preferredGap,
    highest_gap_years: topYearGaps,
    yearly,
  }];
}));

const total = {
  known_member_year_rows: rows.length,
  unique_member_year_ids: seenRows.size,
  rows_meeting_floor: tierOrder.reduce((sum, key) => sum + tiers[key].met, 0),
  rows_below_floor: rows.length - tierOrder.reduce((sum, key) => sum + tiers[key].met, 0),
  known_row_meeting_rate_percent: Number((tierOrder.reduce((sum, key) => sum + tiers[key].met, 0) / rows.length * 100).toFixed(1)),
  minimum_assignment_gap_slots: tierOrder.reduce((sum, key) => sum + tiers[key].floorGap, 0),
  preferred_assignment_gap_slots: tierOrder.reduce((sum, key) => sum + tiers[key].preferredGap, 0),
  unique_member_ids_across_all_rows: crossTier.size,
  member_ids_present_in_multiple_row_tiers: [...crossTier.values()].filter(row => row.tiers.size > 1).map(row => ({ member_id: row.member_id, name_ja: row.name_ja, tiers: [...row.tiers] })),
  exact_official_member_year_denominator: null,
  distinct_event_family_need: null,
  overall_completion_percent: null,
};

const output = {
  schema: 'akb-current-member-year-floor-rebase-h825-v1',
  id: 'H825',
  created_at: new Date().toISOString(),
  status: 'research_only_current_known_row_planning_rebase; no forced member followup',
  data_cutoff: coverage.data_cutoff,
  inputs: [
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
    'data/research/2026-10-25-member-chronology/member-year-priority-budget-h789.json',
    'data/research/2026-10-25-akb-milestones/akb-annual-group-core-floor-rebase-h756.json',
  ],
  planning_policy: {
    early_1_to_7_and_1_5: '5 per evidenced AKB member-year; historical Kami8 members are assigned to Kami8 tier instead',
    historical_kami8: '8 per evidenced member-year; project-defined research priority, not an official AKB label',
    general_member_year: '3 planning floor / 5 preferred; no forced followup when evidence is sparse',
    intake_paths: priority.owner_target_update.intake_labels.applies_identically,
    source_supported_shared_topics_only: true,
    reference_not_quota_or_completion_claim: true,
  },
  legacy_vs_current: {
    legacy_coverage_required_topic_count_distribution: Object.fromEntries(Object.entries(rows.reduce((out, row) => { const key = String(row.required_topic_count); out[key] = (out[key] ?? 0) + 1; return out; }, {})).sort((a, b) => Number(a[0]) - Number(b[0]))),
    legacy_coverage_rows_meeting_assigned_target: coverage.counts.member_years_meeting_assigned_topic_target,
    legacy_coverage_rows_below_assigned_target: coverage.counts.member_years_below_assigned_topic_target,
    prior_h789_known_rows: previous.known_member_year_rows,
    current_known_rows_delta: rows.length - previous.known_member_year_rows.total_rows,
    prior_h789_rows_meeting_owner_floor: previous.known_member_year_rows.rows_meeting_minimum,
    current_rows_meeting_owner_floor_delta: total.rows_meeting_floor - previous.known_member_year_rows.rows_meeting_minimum,
    prior_h789_minimum_assignment_slots: previous.known_member_year_rows.minimum_topic_assignment_slots_remaining,
    current_minimum_assignment_slots_delta: total.minimum_assignment_gap_slots - previous.known_member_year_rows.minimum_topic_assignment_slots_remaining,
    prior_h789_preferred_assignment_slots: previous.known_member_year_rows.preferred_topic_assignment_slots_remaining,
    current_preferred_assignment_slots_delta: total.preferred_assignment_gap_slots - previous.known_member_year_rows.preferred_topic_assignment_slots_remaining,
  },
  data_quality: {
    unique_member_year_row_ids: seenRows.size,
    duplicate_member_year_ids: 0,
    rows_with_duplicate_counted_topic_ids: duplicateTopicRows,
    rows_where_unique_topic_count_disagrees_with_coverage_count: topicCountMismatches,
    rows_with_zero_counted_topics: noTopicRows,
    rows_with_generation_1_to_7_but_missing_matching_early_cohort_label: earlyGenerationLabelMismatches,
    legacy_rows_using_earlier_two_topic_default_for_general_members: rows.filter(row => row.required_topic_count === 2).length,
  },
  annual_group_floor: {
    source: 'H756',
    years_with_source_backed_floor_at_least_five: annualFloor.years_with_source_backed_floor_at_least_five,
    years_total: annualFloor.years_total,
    means_exact_active_runtime_families: false,
    means_playable_or_player_seen: false,
  },
  runtime_only_overlays: {
    included_in_rebased_counts: false,
    reason: 'This rollup uses only counted_topic_ids in the canonical coverage source; runtime-only credits require their own source-backed member-year/topic reconciliation before addition.',
    exact_current_overlay_total: null,
  },
  total,
  tiers: tierSummary,
  new_sources: 0,
  new_claims: 0,
  new_events: 0,
  new_member_event_rows: 0,
  new_member_year_rows: 0,
  runtime_moments_added: 0,
  playable_events_added: 0,
  runtime_verified: false,
  next_entry: 'Use the H825 high-gap member-year years and the already indexed source-backed member-event ledger to perform one bounded shared-topic owner reconciliation, beginning with the largest early/Kami8 years. Recalculate per-tier gaps after each accepted topic-family overlay; do not multiply assignment slots into unique event search volume. Then select one source-backed playable slice with a meaningful life/time/region condition.',
};

const expectedByLegacy = output.legacy_vs_current.legacy_coverage_required_topic_count_distribution;
if (rows.length !== coverage.counts.known_verified_member_year_records || seenRows.size !== rows.length || duplicateTopicRows !== 0 || topicCountMismatches !== 0 || earlyGenerationLabelMismatches !== 0 || tiers.early_1_to_7_and_1_5.rows + tiers.historical_kami8.rows + tiers.general_member_year.rows !== rows.length || expectedByLegacy['2'] !== tiers.general_member_year.rows) {
  throw new Error('Current coverage did not reconcile cleanly to the owner 5/8/3 classification; inspect H825 before publishing.');
}

await writeFile(resolve('data/research/2026-10-25-member-chronology/member-year-current-owner-floor-rebase-h825.json'), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
const matrixPath = resolve('config/qa/history-interaction-matrix.json');
const matrix = await readJson(matrixPath);
const checkpoints = matrix.research_budget_checkpoints ?? (matrix.research_budget_checkpoints = []);
const checkpoint = {
  id: 'H825',
  scope: 'Rebase current 1,412 known member-year rows to the owner-updated 5/8/3 planning floor, excluding unrolled runtime-only overlays and preserving unknown denominators.',
  report: 'docs/research/member-year-current-owner-floor-rebase-h825.md',
  machine_inventory: 'data/research/2026-10-25-member-chronology/member-year-current-owner-floor-rebase-h825.json',
  generator: 'scripts/rebase-h825-current-member-year-floor.mjs',
  known_member_year_rows: total.known_member_year_rows,
  rows_meeting_owner_floor: total.rows_meeting_floor,
  minimum_assignment_gap_slots: total.minimum_assignment_gap_slots,
  preferred_assignment_gap_slots: total.preferred_assignment_gap_slots,
  distinct_event_family_need: null,
  new_playable_events: 0,
  runtime_verified: false,
};
const existing = checkpoints.findIndex(row => row.id === 'H825');
if (existing < 0) checkpoints.push(checkpoint); else checkpoints[existing] = checkpoint;
await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: output.id, total: { rows: total.known_member_year_rows, met: total.rows_meeting_floor, gap_rows: total.rows_below_floor, known_row_rate: total.known_row_meeting_rate_percent, minimum_slots: total.minimum_assignment_gap_slots, preferred_slots: total.preferred_assignment_gap_slots }, tiers: Object.fromEntries(tierOrder.map(key => [key, { rows: tierSummary[key].known_member_year_rows, people: tierSummary[key].known_member_ids, met: tierSummary[key].rows_meeting_floor, min_slots: tierSummary[key].minimum_assignment_gap_slots, pref_slots: tierSummary[key].preferred_assignment_gap_slots }])), integrity: output.data_quality, prior_deltas: output.legacy_vs_current }, null, 2));
