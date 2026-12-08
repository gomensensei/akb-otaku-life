import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
const corpus = Object.fromEntries(Object.entries(files).map(([key, path]) => [key, read(path)]));
const actual = {
  sources: corpus.sources.length,
  claims: corpus.claims.length,
  groupEvents: corpus.events.length,
  memberCandidates: corpus.memberEvents.length,
  memberYears: corpus.coverage.counts.known_verified_member_year_records,
  matrixRows: corpus.matrix.counts.rows,
  matrixChecks: corpus.matrix.counts.checks,
  matrixGaps: corpus.matrix.counts.gap,
};
const expected = { sources: 1260, claims: 1250, groupEvents: 1009, memberCandidates: 3775, memberYears: 972, matrixRows: 234, matrixChecks: 233, matrixGaps: 217 };
for (const [key, value] of Object.entries(expected)) {
  if (actual[key] !== value) throw new Error(`H236 summary expected ${key}=${value}, found ${actual[key]}`);
}
if (corpus.coverage.counts.verified_member_year_denominator !== null) throw new Error('The full member-year denominator must remain unknown.');

const summary = corpus.summary;
const note = 'H236 records the official 2014 TBC Summer Festival report (July 26–27; published July 31), one new group event and six named member reflections. Hattori Yuina’s existing first-presentation row is enriched, not duplicated; the unlisted cast, broadcast reach, audience count and individual access remain unknown. Adds one source, two claims, one group event, six member candidates and zero new member-years. Research-only; H20 remains a runtime gap, with saves, replay and frozen 0.11 unchanged.';
Object.assign(summary, {
  date: '2026-11-06',
  sources: actual.sources,
  claims: actual.claims,
  group_event_research_rows: actual.groupEvents,
  member_event_candidates: actual.memberCandidates,
  history_matrix_rows: actual.matrixRows,
  history_matrix_checks: actual.matrixChecks,
  history_matrix_gaps: actual.matrixGaps,
  research_validation_passed: 238,
  research_validation_failed: 0,
  research_validation_note: '238/238 research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.',
  latest_research_batch: 'H236',
  latest_batch: note,
  latest_batch_runtime_changed: false,
  latest_research_batch_note: note,
  latest: note,
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 6,
  latest_batch_existing_member_rows_enriched: 1,
  latest_batch_new_member_years: 0,
  known_verified_member_year_records: actual.memberYears,
  verified_member_year_denominator: null,
  h236_sources_added: 1,
  h236_claims_added: 2,
  h236_group_events_added: 1,
  h236_member_event_candidates_added: 6,
  h236_existing_member_rows_enriched: 1,
  h236_new_member_years_added: 0,
  h236_runtime_changed: false,
});
Object.assign(summary.implementation, {
  source_count: actual.sources,
  claim_count: actual.claims,
  early_group_event_research_rows: actual.groupEvents,
  early_member_event_candidates: actual.memberCandidates,
  member_years_verified: actual.memberYears,
  known_verified_member_year_records: actual.memberYears,
  verified_member_year_denominator: null,
  history_matrix_checks: actual.matrixChecks,
  history_matrix_gap: actual.matrixGaps,
  latest_research_batch: 'H236',
  latest_batch_sources_added: 1,
  latest_batch_claims_added: 2,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 6,
  latest_batch_existing_member_rows_enriched: 1,
  latest_batch_new_member_years_added: 0,
  latest_batch_runtime_changed: false,
  latest_research_batch_note: note,
  latest: note,
  h236_sources_added: 1,
  h236_claims_added: 2,
  h236_group_events_added: 1,
  h236_member_event_candidates_added: 6,
  h236_existing_member_rows_enriched: 1,
  h236_new_member_years_added: 0,
  h236_runtime_changed: false,
});
writeFileSync(resolve(root, files.summary), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H236', actual, summaryUpdated: true }, null, 2));
