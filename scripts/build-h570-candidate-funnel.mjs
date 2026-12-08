import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const milestoneDir = resolve(root, 'data/research/2026-10-25-akb-milestones');
const memberEvents = JSON.parse(readFileSync(resolve(milestoneDir, 'member-events.json'), 'utf8'));
const singleCensus = JSON.parse(readFileSync(resolve(milestoneDir, 'akb48-single-catalogue-census-h569.json'), 'utf8'));
const events = JSON.parse(readFileSync(resolve(milestoneDir, 'events.json'), 'utf8'));
const coverage = JSON.parse(readFileSync(resolve(root, 'data/research/2026-10-25-member-chronology/member-year-coverage.json'), 'utf8'));

const uncountedRows = memberEvents.filter((row) => row.member_year_counted !== true);
const assignmentKey = (row) => {
  const member = row.member_id ?? `unresolved-name:${row.member_name_ja ?? 'unknown'}`;
  const year = row.event_year ?? (String(row.event_date ?? '').slice(0, 4) || 'unknown-year');
  const topic = row.topic_group ?? `kind:${row.kind ?? 'unknown-kind'}`;
  return `${member}|${year}|${topic}`;
};
const assignments = new Map();
for (const row of uncountedRows) {
  const key = assignmentKey(row);
  if (!assignments.has(key)) assignments.set(key, []);
  assignments.get(key).push(row);
}

const flags = {
  scheduled_or_advance_only: /scheduled|advance|planned|pre.?event|future|pre.?broadcast|lineup|attendance not verified|actual.*unconfirmed/i,
  member_interval_or_identity_uncertain: /interval|active member year|membership|continuous|accession|identity reconciliation|identity.*pending|cohort identity/i,
  provisional_or_retrieval_limited: /provisional|unverified|research lead|search.indexed|direct.page.*403|cache.?miss|excerpt.only/i,
};
const assignmentRows = [...assignments.entries()].map(([key, rows]) => {
  const yearText = key.split('|')[1];
  const statusText = rows.map((row) => `${row.verification_status ?? ''} ${row.scope_note ?? ''}`).join('\n');
  return {
    key,
    year: /^20\d{2}$/.test(String(yearText)) ? Number(yearText) : null,
    rows,
    flags: Object.fromEntries(Object.entries(flags).map(([name, pattern]) => [name, pattern.test(statusText)])),
  };
});

const uncountedAssignmentsByYear = {};
for (const assignment of assignmentRows) {
  if (assignment.year === null) continue;
  uncountedAssignmentsByYear[assignment.year] = (uncountedAssignmentsByYear[assignment.year] ?? 0) + 1;
}

const memberYearGapByYear = singleCensus.known_member_year_reference_gaps.by_year;
const singlePlanByYear = singleCensus.group_topic_plan.by_year;
const annualBudget = Array.from({ length: 22 }, (_, index) => 2005 + index).map((year) => {
  const memberGap = memberYearGapByYear.find((row) => row.year === year);
  const groupPlan = singlePlanByYear.find((row) => row.year === year);
  const currentCandidateCount = uncountedAssignmentsByYear[year] ?? 0;
  const groupEventRows = events.filter((row) => String(row.event_date ?? '').slice(0, 4) === String(year)).length;
  return {
    year,
    official_mainline_single_entries: groupPlan?.catalogue_single_topics ?? 0,
    gross_group_topic_floor_gap_before_event_family_dedup: groupPlan?.gross_gap_to_5_topic_floor_before_existing_event_deduplication ?? null,
    existing_group_event_records_not_family_normalized: groupEventRows,
    known_member_years: memberGap?.known_member_years ?? 0,
    member_topic_assignments_below_reference: memberGap?.unfilled_topic_assignments ?? 0,
    current_uncounted_member_year_topic_candidates: currentCandidateCount,
    candidate_count_vs_member_assignment_gap_percent: memberGap?.unfilled_topic_assignments
      ? Math.round(currentCandidateCount * 100 / memberGap.unfilled_topic_assignments)
      : null,
    member_candidate_pool_2x_ceiling: memberGap?.candidate_assignments_2x ?? 0,
    member_candidate_pool_3x_hard_ceiling: memberGap?.candidate_assignments_3x ?? 0,
    stop_rule: currentCandidateCount >= (memberGap?.candidate_assignments_2x ?? 0)
      ? 'triage_existing_pool_before_new_search'
      : 'search_only_toward_2x; never exceed_3x',
  };
});

const uniqueCandidates = assignmentRows.length;
const referenceGap = singleCensus.known_member_year_reference_gaps.unfilled_topic_assignments;
const candidatePool2x = referenceGap * 2;
const candidatePool3x = referenceGap * 3;
const rawDatedGroupEventCount = events.length;
const output = {
  checkpoint: 'H570',
  generated_at: new Date().toISOString().slice(0, 10),
  status: 'planning_and_candidate_triage_only; no new historical facts or gameplay implementation',
  input_files: [
    'data/research/2026-10-25-akb-milestones/member-events.json',
    'data/research/2026-10-25-akb-milestones/events.json',
    'data/research/2026-10-25-akb-milestones/akb48-single-catalogue-census-h569.json',
    'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  ],
  denominator_policy: {
    group_topics: '2005–2026 is a 22-year planning window. Five distinct topics per year is a planning floor (110 slots), ten is a launch-band ceiling (220 slots), not a historical-completeness claim. Product editions, chart lines, selection, MV, handshake and player-access branches do not automatically create extra core topics.',
    member_topics: 'Use 1,304 currently known member-years only; the complete member-year and full cohort roster denominators remain unknown. The target gaps are planning assignments, not a count of unique facts and not mandatory per-member quotas.',
    candidate_assignment_key: 'member_id (or visibly marked name fallback) + event year + topic_group (or kind fallback); exact duplicate keys are collapsed. This is a lead count, not an eligible or verified topic count.',
  },
  group_topic_budget: {
    years: 22,
    planning_floor_per_year: 5,
    launch_band_ceiling_per_year: 10,
    floor_slots: 110,
    ceiling_slots: 220,
    official_mainline_single_catalogue_entries: singleCensus.total_catalogue_single_entries,
    maximum_floor_share_if_every_release_is_a_distinct_core_topic_percent: Math.round(singleCensus.total_catalogue_single_entries * 1000 / 110) / 10,
    gross_floor_slots_after_single_catalogue_before_existing_event_family_dedup: 40,
    candidate_lead_pool_for_gross_floor_residual_2x: 80,
    candidate_lead_pool_for_gross_floor_residual_3x: 120,
    existing_raw_group_event_records: rawDatedGroupEventCount,
    existing_raw_group_event_records_are_not_normalized_topics: true,
    catalog_scope: 'The official AKB48 single catalogue is bounded at 68 numbered entries plus two unnumbered 2006 entries. Other items shown in the broader official discography are not yet a census of albums, concert events, solo works or books.',
  },
  member_candidate_pool: {
    total_member_event_candidate_rows: memberEvents.length,
    counted_rows: memberEvents.filter((row) => row.member_year_counted === true).length,
    uncounted_candidate_rows: uncountedRows.length,
    unique_uncounted_member_year_topic_candidates: uniqueCandidates,
    duplicate_uncounted_rows_collapsed: uncountedRows.length - uniqueCandidates,
    unique_uncounted_candidate_topic_families: new Set(assignmentRows.map((row) => row.rows[0].topic_group ?? `kind:${row.rows[0].kind ?? 'unknown-kind'}`)).size,
    uncounted_rows_without_canonical_member_id: uncountedRows.filter((row) => !row.member_id).length,
    uncounted_rows_without_topic_group: uncountedRows.filter((row) => !row.topic_group).length,
    uncounted_rows_without_date_or_year: uncountedRows.filter((row) => row.event_year == null && !row.event_date).length,
    known_member_years: coverage.counts.known_verified_member_year_records,
    complete_member_year_denominator: coverage.counts.verified_member_year_denominator,
    below_reference_member_years: singleCensus.known_member_year_reference_gaps.below_reference_target_records,
    unfilled_member_topic_assignment_slots: referenceGap,
    uncounted_unique_candidates_as_share_of_assignment_gap_percent: Math.round(uniqueCandidates * 1000 / referenceGap) / 10,
    target_candidate_pool_2x: candidatePool2x,
    target_candidate_pool_3x_absolute_ceiling: candidatePool3x,
    new_unique_candidate_assignment_room_to_global_2x: Math.max(0, candidatePool2x - uniqueCandidates),
    new_unique_candidate_assignment_room_to_global_3x: Math.max(0, candidatePool3x - uniqueCandidates),
    overlapping_quality_flags: Object.fromEntries(Object.entries(flags).map(([name, pattern]) => [
      name,
      assignmentRows.filter((assignment) => pattern.test(assignment.rows.map((row) => `${row.verification_status ?? ''} ${row.scope_note ?? ''}`).join('\n'))).length,
    ])),
    quality_note: 'The uncounted pool is mixed evidence. Schedule-only rows do not prove as-run presence; missing identity or interval evidence does not establish an active member-year; provisional/retrieval-limited rows cannot close a deficit. The overlapping flags are conservative triage hints, not mutually exclusive verdicts.',
  },
  annual_budget: annualBudget,
  mandatory_event_family_rules: [
    { family: 'numbered and unnumbered mainline singles', intake: 'include each unique official catalogue title/date once; currently bounded at 70 entries', count_rule: 'one core release topic each; any proven chart milestone or player encounter is a linked branch unless it is a genuinely separate dated occurrence' },
    { family: 'sales / chart records', intake: 'only an explicit, sourced milestone with named measure and time window', count_rule: 'keep first-day, first-week, cumulative, shipment, and annual chart metrics separate; do not assume one milestone per single' },
    { family: 'solo songs, solo releases, photo books and personal products', intake: 'official artist/label/publisher catalogues; finite per named product but no universal per-member expectation', count_rule: 'one dated public work topic per distinct work; editions, reprints, and store bonuses are not extra topics by default' },
    { family: 'concerts, theater, election, janken, tours and anniversary programs', intake: 'use a bounded official schedule/as-run source set and normalize each real event family', count_rule: 'separate scheduled, completed, broadcast and later home-video release dates; share one real event with sourced participants only' },
    { family: 'media, fan culture and notable public moments', intake: '2–3 candidate leads per remaining target at most, ranked by contemporary reach, source quality, diversity and playable access conditions', count_rule: 'do not force celebrity moments; ordinary shared group work is acceptable and can remain a research-only topic' },
  ],
  next_work: 'Stop adding unbounded leads. First triage the existing 1,173 unique uncounted member-year-topic candidates, prioritize years under their 2x pool, and reject or retain each with a short reason. In parallel, normalize existing group event records into distinct topic families; only search beyond that pool up to the 3x hard ceiling. Then spend effort on the first playable year slice rather than trying to close the unknown full archive.',
};

const outputPath = resolve(milestoneDir, 'akb-member-candidate-funnel-h570.json');
writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ outputPath, memberCandidatePool: output.member_candidate_pool, groupTopicBudget: output.group_topic_budget }, null, 2));
