import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const read = async path => JSON.parse(await readFile(resolve(path), 'utf8'));
const events = await read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = await read('data/research/2026-10-25-akb-milestones/member-events.json');
const coverage = await read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const prior = await read('data/research/2026-10-25-member-chronology/mandatory-event-candidate-inventory-h785.json');
const budget = await read('data/research/2026-10-25-akb-milestones/akb-mandatory-event-budget-rebase-h786.json');
const catalogue = await read('data/research/2026-10-25-akb-milestones/akb-mandatory-core-catalogue-reconciliation-h755.json');
const matrixPath = resolve('config/qa/history-interaction-matrix.json');
const matrix = await readFile(matrixPath, 'utf8').then(JSON.parse);

const currentKnownRows = coverage.member_years.filter(row => row.preserved_evidence_record_ids?.length || row.supporting_date_facts?.length).length;
if (events.length !== budget.current_project_baseline.source_backed_group_event_rows + 15 ||
    memberEvents.length !== budget.current_project_baseline.raw_member_event_rows + 469 ||
    coverage.counts.known_verified_member_year_records !== budget.current_project_baseline.known_member_year_rows + 36 ||
    coverage.member_years.length !== coverage.counts.known_verified_member_year_records ||
    catalogue.bounded_release_family_count !== undefined && catalogue.bounded_release_family_count !== 70) {
  throw new Error('Current index does not match the recorded H785/H786 baseline; investigate before publishing a delta.');
}

const output = {
  id: 'H823',
  created_at: new Date().toISOString(),
  status: 'planning_only_freshness_delta; no historical events or playable events added',
  data_cutoff: coverage.data_cutoff,
  inputs: [
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
    'data/research/2026-10-25-member-chronology/mandatory-event-candidate-inventory-h785.json',
    'data/research/2026-10-25-akb-milestones/akb-mandatory-event-budget-rebase-h786.json',
    'data/research/2026-10-25-akb-milestones/akb-mandatory-core-catalogue-reconciliation-h755.json',
  ],
  corpus_delta_since_h785_h786_snapshot: {
    baseline_date: '2026-11-26; H785/H786 recorded the same source-index snapshot totals',
    source_backed_group_event_rows: { baseline: budget.current_project_baseline.source_backed_group_event_rows, current: events.length, delta: events.length - budget.current_project_baseline.source_backed_group_event_rows },
    group_event_rows_with_claim_links: events.filter(row => row.source_ids?.length && row.claim_ids?.length).length,
    group_event_rows_without_claim_links: events.filter(row => !row.claim_ids?.length).length,
    raw_member_event_rows: { baseline: budget.current_project_baseline.raw_member_event_rows, current: memberEvents.length, delta: memberEvents.length - budget.current_project_baseline.raw_member_event_rows },
    known_member_year_records: { baseline: budget.current_project_baseline.known_member_year_rows, current: coverage.counts.known_verified_member_year_records, delta: coverage.counts.known_verified_member_year_records - budget.current_project_baseline.known_member_year_rows },
    member_year_rows_with_any_preserved_evidence_or_date_fact: currentKnownRows,
    full_member_year_denominator: coverage.counts.verified_member_year_denominator,
    complete_unique_group_family_denominator: null,
    overall_completion_percent: null,
  },
  must_include_core: {
    bounded_akb_mainline_release_families: budget.bounded_release_baseline.bounded_mainline_release_families,
    semantic_mappings_reported_by_h755: budget.bounded_release_baseline.h755_semantic_mappings,
    strict_title_and_date_mappings: budget.bounded_release_baseline.h755_strict_title_and_date_mappings,
    alias_mappings: budget.bounded_release_baseline.h755_alias_mappings,
    unmapped_release_families: budget.bounded_release_baseline.h755_unmapped_releases,
    mapping_means_runtime_playability: false,
    annual_floor_slots_for_22_years: budget.annual_group_event_budget.gross_floor_slots,
    theoretical_residual_after_release_catalogue_before_existing_topic_dedup: budget.annual_group_event_budget.gross_floor_remainder_before_existing_family_deduplication,
    remaining_unique_families_after_full_dedup: null,
  },
  owner_topic_planning_targets: {
    early_generations: prior.design_targets.member_year_topics.early_cohorts,
    project_defined_historical_kami8: prior.design_targets.member_year_topics.historical_priority_kami8,
    all_other_roster_paths: prior.design_targets.member_year_topics.other_unified_paths,
    shared_group_topics_count_once_per_sourced_member_year: true,
    members_without_individual_highlights_may_use_shared_group_topics_or_remain_below_target: true,
    target_is_popup_quota: false,
  },
  previous_candidate_reserve: {
    leads_selected: prior.snapshot_totals.source_backed_group_event_rows === budget.current_project_baseline.source_backed_group_event_rows ? 179 : null,
    previous_two_times_target: 124,
    previous_three_times_hard_ceiling: 186,
    current_reserve_status: 'stale_after_source-index growth; do not reuse 179/124/186 as current values until event-family de-duplication is rebased',
    open_ended_search_authorized: false,
  },
  blocking_uncertainty: {
    active_moment_chain: 'not enumerated; H786 source import probe failed on an undefined v76 export and then an unrelated v29 identity assertion; do not treat the H573 v12 83-card count as current',
    single_catalogue: '70/70 is a semantic topic mapping, not a completed runtime encounter or gameplay acceptance',
    solo_photobook_catalogues: 'not yet bounded; keyword hits are leads, not counts of actual books or solo releases',
    candidate_pool: 'must be recalculated after current active moments and unique event families are reconciled',
  },
  runtime_changes: 0,
  playable_events_added: 0,
  runtime_verified: false,
  next_entry: 'Build a non-executing source-level active moment inventory for v80, identify the exact nine H669 years still without family closeout, then rebase a capped 2x primary / 3x hard-ceiling candidate reserve using distinct event families. Only after that, inventory bounded solo-release and photobook catalogues where they fill a real year/member gap.',
};

await writeFile(resolve('data/research/2026-10-25-akb-milestones/akb-event-supply-current-index-delta-h823.json'), `${JSON.stringify(output, null, 2)}\n`, 'utf8');

const checkpoints = matrix.research_budget_checkpoints ?? (matrix.research_budget_checkpoints = []);
const existing = checkpoints.findIndex(row => row.id === 'H823');
const checkpoint = {
  id: 'H823',
  scope: 'Reconcile H785/H786 count freshness to current source indexes; planning only, no event-family or gameplay denominator inferred.',
  report: 'docs/research/akb-event-supply-current-index-delta-h823.md',
  machine_inventory: 'data/research/2026-10-25-akb-milestones/akb-event-supply-current-index-delta-h823.json',
  generator: 'scripts/build-h823-current-index-delta.mjs',
  event_rows: events.length,
  member_event_rows: memberEvents.length,
  known_member_year_records: coverage.counts.known_verified_member_year_records,
  current_unique_event_family_denominator: null,
  current_active_moment_count: null,
  previous_candidate_reserve_stale: true,
  playable_events_added: 0,
  runtime_verified: false,
};
if (existing < 0) checkpoints.push(checkpoint); else checkpoints[existing] = checkpoint;
await writeFile(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(`Recorded H823 freshness delta: ${events.length} events / ${memberEvents.length} member events / ${coverage.counts.known_verified_member_year_records} known member-years.`);
