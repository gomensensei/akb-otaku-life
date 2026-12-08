import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const writeJson = (relative, value) => fs.writeFileSync(path.join(root, relative), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const priority = readJson('data/research/2026-10-25-akb-milestones/member-priority-tiers.json');
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const sources = readJson('data/research/2026-10-25-akb-milestones/sources.json');
const claims = readJson('data/research/2026-10-25-akb-milestones/claims.json');
const events = readJson('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = readJson('data/research/2026-10-25-akb-milestones/member-events.json');
const h605 = readJson('data/research/2026-10-25-akb-milestones/akb-2021-chart-core-h605.json');

const owner = priority.owner_target_update;
const memberById = new Map(coverage.members.map((member) => [member.id, member]));
const kami8 = new Set(priority.historical_kami8.member_names_ja);
const rowsSeen = new Set();
const tiers = {
  generation_1_to_7_or_1_5: { target: owner.generation_1_to_7.planning_target, known_member_years: 0, counted_topic_assignments: 0, reference_assignments: 0, positive_reference_gap: 0, rows_below_reference: 0, rows_at_reference: 0, rows_above_reference: 0 },
  historical_kami8: { target: owner.historical_kami8.planning_target, known_member_years: 0, counted_topic_assignments: 0, reference_assignments: 0, positive_reference_gap: 0, rows_below_reference: 0, rows_at_reference: 0, rows_above_reference: 0 },
  general: { target: owner.general_member_year.planning_floor, preferred_ceiling: owner.general_member_year.preferred_ceiling, known_member_years: 0, counted_topic_assignments: 0, reference_assignments: 0, positive_reference_gap: 0, rows_below_reference: 0, rows_at_reference: 0, rows_above_reference: 0 },
};

for (const yearRow of coverage.member_years) {
  if (rowsSeen.has(yearRow.id)) throw new Error(`Duplicate member-year id: ${yearRow.id}`);
  rowsSeen.add(yearRow.id);
  const member = memberById.get(yearRow.member_id);
  if (!member) throw new Error(`Missing identity for member-year ${yearRow.id}`);

  const labels = new Set([...(member.cohort_labels ?? []), ...(yearRow.cohort_labels ?? [])]);
  let tierId = 'general';
  if (kami8.has(member.name_ja)) tierId = 'historical_kami8';
  else if ([...labels].some((label) => /^([1-7])期$/.test(label)) || labels.has('1.5期') || ((Number(yearRow.generation) >= 1 && Number(yearRow.generation) <= 7) || (Number(member.generation) >= 1 && Number(member.generation) <= 7))) tierId = 'generation_1_to_7_or_1_5';

  const tier = tiers[tierId];
  const count = Number(yearRow.counted_topic_count ?? 0);
  if (!Number.isFinite(count) || count < 0) throw new Error(`Invalid topic count for ${yearRow.id}`);
  tier.known_member_years += 1;
  tier.counted_topic_assignments += count;
  tier.reference_assignments += tier.target;
  tier.positive_reference_gap += Math.max(0, tier.target - count);
  if (count < tier.target) tier.rows_below_reference += 1;
  else if (count === tier.target) tier.rows_at_reference += 1;
  else tier.rows_above_reference += 1;
}

const uniqueEvent = events.find((event) => event.id === 'akb-minegishi-final-theater-graduation-performance-2021-05-28');
const relatedMemberRows = memberEvents.filter((row) => row.topic_group === 'minegishi_two_event_graduation_farewell_2021');
const minegishi2021 = coverage.member_years.find((row) => row.member_id === 'akb-person:268d09987699' && row.year === 2021);
const lineageSources = ['AKB15-S54', 'AKB15-S57'];
const lineageClaims = ['AKB15-C70', 'AKB15-C71'];
const lineageEvidencePresent = uniqueEvent
  && lineageSources.every((id) => sources.some((row) => row.id === id))
  && lineageClaims.every((id) => claims.some((row) => row.id === id))
  && relatedMemberRows.length > 0
  && minegishi2021?.counted_topic_ids?.includes('minegishi_two_event_graduation_farewell_2021');
if (!lineageEvidencePresent) throw new Error('The 2021 first-generation closure candidate must reconcile to existing source, claim, event, member-topic and member-year evidence.');

const totals = Object.values(tiers).reduce((sum, tier) => {
  sum.known_member_years += tier.known_member_years;
  sum.counted_topic_assignments += tier.counted_topic_assignments;
  sum.reference_assignments += tier.reference_assignments;
  sum.positive_reference_gap += tier.positive_reference_gap;
  sum.rows_below_reference += tier.rows_below_reference;
  sum.rows_at_reference += tier.rows_at_reference;
  sum.rows_above_reference += tier.rows_above_reference;
  return sum;
}, { known_member_years: 0, counted_topic_assignments: 0, reference_assignments: 0, positive_reference_gap: 0, rows_below_reference: 0, rows_at_reference: 0, rows_above_reference: 0 });

let validation = {
  status: 'pending',
  command: 'node scripts/validate-r15-research.mjs',
  passed: null,
  failed: null,
  current_result_file: 'output/r15/research-validation.json',
  archive_result_file: 'output/r15/h632-validation.json',
  scope: 'R15 research-data and planning-index integrity only; not runtime, save/replay or gameplay acceptance.'
};
const validationPath = path.join(root, 'output/r15/research-validation.json');
const archiveValidationPath = path.join(root, 'output/r15/h632-validation.json');
if (fs.existsSync(validationPath)) {
  const current = JSON.parse(fs.readFileSync(validationPath, 'utf8'));
  const h632Check = current.checks?.find((check) => check.name === 'H632 rebases known member-year references and closes the 2021 lineage lead without inflating event demand');
  validation = {
    ...validation,
    status: current.failed === 0 && h632Check?.status === 'PASS' ? 'passed' : 'pending',
    passed: current.passed ?? null,
    failed: current.failed ?? null,
    archive_sha256: fs.existsSync(archiveValidationPath) ? createHash('sha256').update(fs.readFileSync(archiveValidationPath)).digest('hex').toUpperCase() : null
  };
}

const h632 = {
  id: 'H632',
  title: 'Owner target rebase and bounded next-event intake',
  generated_at: '2026-11-21',
  status: 'planning_rebase_and_existing_candidate_dedup; no new historical rows or runtime changes',
  inputs: [
    'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'data/research/2026-10-25-akb-milestones/akb-2021-chart-core-h605.json',
    'data/research/2026-10-25-akb-milestones/sources.json',
    'data/research/2026-10-25-akb-milestones/claims.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'output/r15-summary.json'
  ],
  member_year_budget: {
    owner_target_date: owner.date,
    tiers,
    known_rows_total: totals,
    complete_member_year_denominator: null,
    positive_reference_gap_is_not_unique_event_demand: true,
    preferred_ceiling_is_not_a_required_backlog: true,
    note: 'Recomputed from current counted_topic_count values using the 2026-11-20 owner targets. The full historical roster/year denominator remains unknown; the preferred 5-topic general ceiling is not counted as outstanding work.'
  },
  event_budget_policy: {
    mandatory_first: true,
    mandatory_families: ['numbered group releases', 'source-confirmed standalone sales/chart records with distinct windows', 'source-confirmed solo/publication products', 'major independently dated group and member work'],
    planning_group_band: { soft_minimum: owner.annual_group_topics.soft_minimum, soft_maximum: owner.annual_group_topics.soft_maximum, hard_cap: null },
    candidate_unit: 'distinct event-candidate occurrences after event-family deduplication',
    candidate_comparison_multiple: owner.candidate_funnel.target_multiple,
    candidate_hard_cap_multiple: owner.candidate_funnel.hard_cap_multiple,
    stop_deadline: 'one pass over existing indexed leads, then validate no more than 2x the remaining distinct-event need; expand only as needed up to 3x, and close the batch at index exhaustion or the cap',
    global_distinct_event_need: null,
    reason_global_need_is_unknown: 'The known member-year reference gap measures event-to-member assignments; shared events cover multiple people and the full member-year denominator is unknown.'
  },
  current_high_value_candidate: {
    event_id: uniqueEvent.id,
    event_date: uniqueEvent.event_date,
    known_since: uniqueEvent.known_since,
    source_ids: lineageSources,
    claim_ids: lineageClaims,
    member_topic_group: 'minegishi_two_event_graduation_farewell_2021',
    disposition: 'verified_existing_fact_and_existing_member-topic; do not create a second research topic or open a general 2021 group-news pool',
    independent_runtime_card_present: false,
    runtime_addition_recommendation: 'If selected for play, render this existing farewell topic as one sourced member-axis encounter; do not count it as an additional unique historical occurrence. Preserve the 2021 group soft-band overrun and freeze/replay boundary.',
    boundary: 'The ORICON report says the 20 members who knew the opening-day audience were all graduated by this date. It does not establish that all 20 attended 峯岸みなみ’s final performance or provide each member’s exact departure date.'
  },
  batch_decision: {
    existing_candidate_records_reviewed: 1,
    new_distinct_historical_events_added: 0,
    new_sources_or_claims_added: 0,
    new_member_event_rows_added: 0,
    runtime_moments_added: 0,
    additional_open_ended_search: false,
    next_entry: 'Move from source discovery to the already-indexed 2021 farewell topic’s playable presentation and date-valid roster work; no new general news search until a distinct residual event need is measured.'
  },
  validation,
  evidence: {
    '2021_group_soft_band_total': h605.event_budget.year_totals['2021'].total_after,
    '2021_optional_group_capacity': h605.event_budget.year_totals['2021'].additional_optional_capacity,
    h631_runtime_cards: 343,
    h631_annual_five_card_floor: '110/110',
    runtime_verified: false
  }
};

writeJson('data/research/2026-10-25-akb-milestones/akb-owner-member-budget-rebase-h632.json', h632);
const summary = readJson('output/r15-summary.json');
summary.latest_planning_checkpoint = 'H632';
summary.current_runtime_snapshot.as_of = '2026-11-21';
summary.h632_member_budget_rebase = {
  known_member_years: totals.known_member_years,
  reference_assignments: totals.reference_assignments,
  positive_reference_gap: totals.positive_reference_gap,
  full_member_year_denominator: null,
  unique_event_need: null,
  sources_added: 0,
  claims_added: 0,
  runtime_moments_added: 0,
  validation_passed: validation.status === 'passed' ? validation.passed : null,
  validation_failed: validation.status === 'passed' ? validation.failed : null,
  validation_sha256: validation.status === 'passed' ? validation.archive_sha256 : null,
  runtime_verified: false,
  validation_scope: 'Planning denominator recalculated from existing source-backed records; not historical completion or gameplay validation.'
};
writeJson('output/r15-summary.json', summary);
console.log(JSON.stringify({output: 'data/research/2026-10-25-akb-milestones/akb-owner-member-budget-rebase-h632.json', totals, lineage_member_topic_rows: relatedMemberRows.length, '2021_group_topics': h632.evidence['2021_group_soft_band_total']}, null, 2));
