import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const target = readJson('data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json');
const inventory = readJson('data/research/2026-10-25-member-chronology/mandatory-event-candidate-inventory-h785.json');
const rows = target.complete_rows;
const tierOrder = ['early_1_to_7_and_1_5', 'historical_kami8', 'general_member_year'];
const tiers = {};
const years = {};
const memberRows = {};

for (const tier of tierOrder) {
  const selected = rows.filter((row) => row.target_tier === tier);
  const minimum = Math.min(...selected.map((row) => row.minimum_planning_topics));
  const preferred = Math.max(...selected.map((row) => row.preferred_planning_topics));
  const memberIds = [...new Set(selected.map((row) => row.member_id))];
  const met = selected.filter((row) => row.remaining_topic_assignments_to_floor === 0).length;
  tiers[tier] = {
    known_member_id_count: memberIds.length,
    known_member_year_rows: selected.length,
    target_topics: { minimum, preferred },
    rows_meeting_minimum: met,
    rows_below_minimum: selected.length - met,
    known_row_meeting_rate_percent: Number((met / selected.length * 100).toFixed(1)),
    minimum_topic_assignment_slots_remaining: selected.reduce((sum, row) => sum + row.remaining_topic_assignments_to_floor, 0),
    preferred_topic_assignment_slots_remaining: selected.reduce((sum, row) => sum + row.remaining_topic_assignments_to_preferred, 0),
    yearly_deficits: {},
    members: [],
  };

  for (let year = 2005; year <= 2026; year += 1) {
    const yearRows = selected.filter((row) => row.year === year);
    if (!yearRows.length) continue;
    const yearMet = yearRows.filter((row) => row.remaining_topic_assignments_to_floor === 0).length;
    tiers[tier].yearly_deficits[year] = {
      known_member_year_rows: yearRows.length,
      rows_meeting_minimum: yearMet,
      rows_below_minimum: yearRows.length - yearMet,
      topic_assignment_slots_remaining: yearRows.reduce((sum, row) => sum + row.remaining_topic_assignments_to_floor, 0),
    };
    if (!years[year]) years[year] = {};
    years[year][tier] = tiers[tier].yearly_deficits[year];
  }

  const grouped = new Map();
  for (const row of selected) {
    if (!grouped.has(row.member_id)) grouped.set(row.member_id, {
      member_id: row.member_id,
      member_name_ja: row.member_name_ja,
      cohort_labels: new Set(),
      known_member_year_rows: 0,
      years: [],
      rows_meeting_minimum: 0,
      topic_assignment_slots_remaining: 0,
      current_topic_assignments: 0,
    });
    const person = grouped.get(row.member_id);
    for (const label of row.cohort_labels ?? []) person.cohort_labels.add(label);
    person.known_member_year_rows += 1;
    person.years.push(row.year);
    person.rows_meeting_minimum += row.remaining_topic_assignments_to_floor === 0 ? 1 : 0;
    person.topic_assignment_slots_remaining += row.remaining_topic_assignments_to_floor;
    person.current_topic_assignments += row.distinct_counted_topic_groups;
  }
  const people = [...grouped.values()].map((person) => ({
    ...person,
    cohort_labels: [...person.cohort_labels],
    years: person.years.sort((a, b) => a - b),
    rows_below_minimum: person.known_member_year_rows - person.rows_meeting_minimum,
  })).sort((a, b) => a.member_name_ja.localeCompare(b.member_name_ja, 'ja'));
  tiers[tier].members = people;
  memberRows[tier] = people;
}

const knownRows = {
  unique_member_year_ids: new Set(rows.map((row) => row.member_year_id)).size,
  total_rows: rows.length,
  rows_meeting_minimum: rows.filter((row) => row.remaining_topic_assignments_to_floor === 0).length,
  rows_below_minimum: rows.filter((row) => row.remaining_topic_assignments_to_floor > 0).length,
  minimum_topic_assignment_slots_remaining: rows.reduce((sum, row) => sum + row.remaining_topic_assignments_to_floor, 0),
  preferred_topic_assignment_slots_remaining: rows.reduce((sum, row) => sum + row.remaining_topic_assignments_to_preferred, 0),
  unique_member_topic_group_assignments: target.after_h784.distinct_member_topic_group_assignments,
  complete_official_member_year_denominator: null,
  overall_completion_percent: null,
};
const tierMembershipByMember = new Map();
const memberNamesById = new Map();
for (const row of rows) {
  if (!tierMembershipByMember.has(row.member_id)) tierMembershipByMember.set(row.member_id, new Set());
  tierMembershipByMember.get(row.member_id).add(row.target_tier);
  memberNamesById.set(row.member_id, row.member_name_ja);
}
const crossTierMembers = [...tierMembershipByMember.entries()].filter(([, values]) => values.size > 1).map(([memberId, values]) => ({ member_id: memberId, member_name_ja: memberNamesById.get(memberId), tiers: [...values] }));

const expected = inventory.snapshot_totals;
const consistency = {
  row_count_matches_h785: knownRows.total_rows === expected.known_member_year_rows,
  floor_met_matches_h785: knownRows.rows_meeting_minimum === expected.member_year_rows_meeting_minimum,
  minimum_slots_match_h785: knownRows.minimum_topic_assignment_slots_remaining === expected.minimum_member_topic_assignment_slots,
  preferred_slots_match_h785: knownRows.preferred_topic_assignment_slots_remaining === expected.preferred_member_topic_assignment_slots,
  member_year_ids_unique: knownRows.unique_member_year_ids === knownRows.total_rows,
  all_tiers_reconciled: tierOrder.reduce((sum, tier) => sum + tiers[tier].known_member_year_rows, 0) === knownRows.total_rows,
};

const output = {
  schema: 'akb-member-year-priority-budget-h789-v1',
  id: 'H789',
  as_of: '2026-11-26',
  data_cutoff: '2026-10-23',
  status: 'bounded_known_member_year_budget_reconciliation',
  purpose: 'Quantify the existing 5/8/3 owner-topic floor workload by known member-year tier and year, without treating assignment slots as unique event families or a complete roster denominator.',
  runtime_verified: false,
  runtime_changed: false,
  artifact_paths: {
    report: 'docs/research/member-year-priority-budget-h789.md',
    qa_report: 'docs/qa/h789-report.md',
    prewrite_manifest: 'output/h789/prewrite-2026-11-26/manifest.json',
    matrix: 'config/qa/history-interaction-matrix.json',
  },
  sources: {
    current_member_year_rows: 'data/research/2026-10-25-member-chronology/member-year-priority-census-h784.json',
    bounded_event_keyword_and_assignment_inventory: 'data/research/2026-10-25-member-chronology/mandatory-event-candidate-inventory-h785.json',
    official_single_catalogue_crosswalk: 'data/research/2026-10-25-akb-milestones/akb-mandatory-core-catalogue-reconciliation-h755.json',
    annual_group_floor_reconciliation: 'data/research/2026-10-25-akb-milestones/akb-annual-group-core-floor-rebase-h756.json',
  },
  policy: target.target_policy,
  member_scope: {
    unique_member_ids_in_known_rows: tierMembershipByMember.size,
    member_ids_with_rows_in_multiple_target_tiers: crossTierMembers,
    tier_member_counts_are_additive: crossTierMembers.length === 0,
    full_1_to_22_cohort_roster_denominator: null,
    interpretation: 'These are identities represented in the current date-supported member-year ledger, not a complete official cohort roster or full member-year denominator.',
  },
  known_member_year_rows: knownRows,
  target_tiers: tiers,
  yearly_rollup: years,
  bounded_candidate_context: {
    source_backed_group_event_rows: expected.source_backed_group_event_rows,
    raw_member_event_rows: expected.raw_member_event_rows,
    indexed_unique_member_topic_group_assignments: expected.unique_member_topic_owner_assignments,
    official_single_catalogue_titles_prior_crosswalked: 70,
    h755_semantic_mapping: '70/70 (69 strict title/date, 1 alias; prior mapping, not gameplay acceptance)',
    exact_single_kind_rows_in_h785_index: expected.official_catalogued_numbered_single_release_records_in_current_index,
    solo_and_photobook_keyword_owner_assignments: expected.member_topic_owner_assignments_matching_solo_or_photobook_keyword,
    solo_photobook_keyword_rows_are_curated_verified_topics: false,
  },
  search_budget_rule: {
    do_not_convert_assignment_slots_to_unique_event_need: true,
    unique_candidate_event_family_need: null,
    candidate_multiplier: [2, 3],
    apply_only_after_deduplicating_topics_and_counting_supported_member_year_credits: true,
    group_event_reuse: 'One event family may credit multiple members only when source evidence supports each named participant/cohort; the story remains one event.',
    no_forced_personal_event: true,
  },
  consistency,
  exact_v79_family_counts: null,
  overall_game_completion_percent: null,
  full_member_year_denominator: null,
  newly_added_sources: 0,
  newly_added_claims: 0,
  newly_added_events: 0,
  newly_added_member_event_rows: 0,
  newly_added_member_year_rows: 0,
  playable_events_added: 0,
  next_entry: 'Start with the largest source-linked year/member clusters (early cohorts 2007, 2012, 2009, 2013; historical Kami8 2016, 2005, 2012, 2014, 2017). For each family, enumerate named and date-supported owner assignments from existing member-event ledgers, then apply the 2–3x candidate cap to genuine distinct family needs only.',
};

const outputPath = path.join(root, 'data/research/2026-10-25-member-chronology/member-year-priority-budget-h789.json');
fs.writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  id: output.id,
  row_count: knownRows.total_rows,
  rows_meeting_floor: knownRows.rows_meeting_minimum,
  minimum_assignment_slots: knownRows.minimum_topic_assignment_slots_remaining,
  tiers: Object.fromEntries(tierOrder.map((tier) => [tier, {
    known_people: tiers[tier].known_member_id_count,
    known_rows: tiers[tier].known_member_year_rows,
    rows_meeting: tiers[tier].rows_meeting_minimum,
    rows_below: tiers[tier].rows_below_minimum,
    assignment_slots: tiers[tier].minimum_topic_assignment_slots_remaining,
    top_year_gaps: Object.entries(tiers[tier].yearly_deficits).sort((a, b) => b[1].topic_assignment_slots_remaining - a[1].topic_assignment_slots_remaining).slice(0, 5).map(([year, data]) => [Number(year), data.topic_assignment_slots_remaining]),
  }])),
  consistency,
  unique_event_need: null,
  runtime_changed: false,
}, null, 2));
