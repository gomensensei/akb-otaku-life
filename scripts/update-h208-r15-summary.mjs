import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = read('output/r15-summary.json');
const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const discoveries = read('data/research/2026-10-25-akb-milestones/member-discoveries.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const validation = read('output/r15/research-validation.json');
const h208Sources = sources.filter((row) => /^AKB15-S11(6[4-9]|7[0-3])$/.test(row.id));
const h208Claims = claims.filter((row) => /^AKB15-C11(5[6-9]|6[0-7])$/.test(row.id));
const h208SourceSet = new Set(h208Sources.map((row) => row.id));
const h208ClaimSet = new Set(h208Claims.map((row) => row.id));
const h208Events = events.filter((row) => (row.source_ids ?? []).some((id) => h208SourceSet.has(id)) || (row.claim_ids ?? []).some((id) => h208ClaimSet.has(id)));
const h208Members = memberEvents.filter((row) => row.id.startsWith('akb15-member-h208-'));
const matrixCounts = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
};

if (h208Sources.length !== 10 || h208Claims.length !== 12 || h208Events.length !== 8 || h208Members.length !== 40 || coverage.counts.known_verified_member_year_records !== 930 || coverage.counts.verified_member_year_denominator !== null || matrixCounts.rows !== 209 || matrixCounts.checks !== 208 || matrixCounts.gap !== 192 || validation.passed !== 208 || validation.failed !== 0) {
  throw new Error('H208 summary guard failed; reconcile current research data, coverage, matrix, and validator before syncing.');
}

const latest = {
  id: 'H208', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 10, claims_added: 12, group_events_added: 8, group_events_updated: 0,
  member_event_rows_added: 40, member_years_added: 4, source_discovered_candidates_added: 2,
  verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2021-online-asia-festival-h208.md',
};
const latestNote = 'H208 studies the 2021 ONLINE Asia Festival, regional live/archive packages, platform notices, the cancelled Taipei in-person eve event and refund route, social campaign points, afterparty lottery, and same-day completion reporting. It adds 10 sources, 12 claims, 8 group-event rows, and 40 member topic candidates. Only 久保怜音, 小栗有以, 本田仁美, and 岡田奈々 receive one-date 2021 public-activity slices from same-day named reporting; the other scheduled cast names, 12 ドラフト3期 magazine candidates, and eight afterparty names remain uncounted. Media totals of 140 and approximately 150 remain source-specific. The two new D3 identity discoveries have no inferred accession or departure dates. Known verified member-years rise from 926 to 930; the full denominator remains unknown. Everything is research-only; runtime, saves, replay, and frozen v0.11 remain unchanged.';

Object.assign(summary, {
  sources: sources.length,
  claims: claims.length,
  group_event_research_rows: events.length,
  member_event_candidates: memberEvents.length,
  member_years_before_rebuild: coverage.counts.known_verified_member_year_records,
  history_matrix_rows: matrixCounts.rows,
  history_matrix_checks: matrixCounts.checks,
  history_matrix_gaps: matrixCounts.gap,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  latest_batch_member_event_rows: h208Members.length,
  latest_batch_new_member_years: 4,
  latest_research_batch: latest,
  latest_research_batch_note: latestNote,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length,
  source_discovered_member_candidates: discoveries.length,
  history_matrix_partial_mechanism: matrixCounts.partial_mechanism,
  history_matrix_reference_study_only: matrixCounts.reference_study_only,
  history_matrix_partial: matrixCounts.partial_mechanism,
  history_matrix_reference_only: matrixCounts.reference_study_only,
  h208_sources_added: h208Sources.length,
  h208_claims_added: h208Claims.length,
  h208_group_events_added: h208Events.length,
  h208_member_event_candidates_added: h208Members.length,
  h208_new_member_years_added: 4,
  h208_source_discovered_candidates_added: 2,
  h208_runtime_changed: false,
});
Object.assign(summary.implementation, {
  source_count: sources.length,
  claim_count: claims.length,
  early_group_event_research_rows: events.length,
  early_member_event_candidates: memberEvents.length,
  source_discovered_member_candidates: discoveries.length,
  canonical_member_identity_records: coverage.counts.unique_member_identity_records,
  history_matrix_rows: matrixCounts.rows,
  history_matrix_checks: matrixCounts.checks,
  history_matrix_gap: matrixCounts.gap,
  member_years_verified: coverage.counts.known_verified_member_year_records,
  h208_sources_added: h208Sources.length,
  h208_claims_added: h208Claims.length,
  h208_group_events_added: h208Events.length,
  h208_member_event_candidates_added: h208Members.length,
  h208_new_member_years_added: 4,
  h208_source_discovered_candidates_added: 2,
  h208_runtime_changed: false,
});
Object.assign(summary.member_year_coverage, {
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
  numbered_cohorts: coverage.counts.numbered_cohorts,
  unified_member_cohort_rows: coverage.counts.unified_member_cohort_rows,
  non_numbered_member_cohort_rows: coverage.counts.non_numbered_member_cohort_rows,
});
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest, matrix: matrixCounts, validation: { passed: validation.passed, failed: validation.failed }, known_member_years: coverage.counts.known_verified_member_year_records, denominator: coverage.counts.verified_member_year_denominator }, null, 2));
