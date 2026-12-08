import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = {
  sources: 'data/research/2026-10-25-akb-milestones/sources.json',
  claims: 'data/research/2026-10-25-akb-milestones/claims.json',
  events: 'data/research/2026-10-25-akb-milestones/events.json',
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  matrix: 'config/qa/history-interaction-matrix.json',
  summary: 'output/r15-summary.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const data = Object.fromEntries(Object.entries(files).map(([key, path]) => [key, read(path)]));
const actual = {
  sources: data.sources.length,
  claims: data.claims.length,
  groupEvents: data.events.length,
  memberCandidates: data.memberEvents.length,
  memberYears: data.coverage.counts.known_verified_member_year_records,
  matrixRows: data.matrix.counts.rows,
  matrixChecks: data.matrix.counts.checks,
  matrixGaps: data.matrix.counts.gap,
};
const expected = { sources: 1262, claims: 1253, groupEvents: 1010, memberCandidates: 3797, memberYears: 972, matrixRows: 234, matrixChecks: 233, matrixGaps: 217 };
for (const [key, value] of Object.entries(expected)) if (actual[key] !== value) throw new Error(`H237 summary expected ${key}=${value}, found ${actual[key]}`);
if (data.coverage.counts.verified_member_year_denominator !== null) throw new Error('The complete member-year denominator must remain unknown.');

const summary = data.summary;
const note = 'H237 records the official 2014 Nagaoka Festival announcement and post-event report. The two sources confirm the planned free-entry event, a completed two-day Team 8 stage with sixteen participants whose final names are not fully listed, eight songs, an approximately 4,000 two-day stage-attendance figure whose unique-person count is unknown, and six named member reflections. Adds two sources, three claims, one group event, sixteen unconfirmed scheduled-name leads and six separately attributed reflections, with zero new member-years. Research-only; H20 remains a runtime gap and frozen 0.11/save/replay remain unchanged.';
Object.assign(summary, {
  date: '2026-11-06',
  sources: actual.sources,
  claims: actual.claims,
  group_event_research_rows: actual.groupEvents,
  member_event_candidates: actual.memberCandidates,
  history_matrix_rows: actual.matrixRows,
  history_matrix_checks: actual.matrixChecks,
  history_matrix_gaps: actual.matrixGaps,
  research_validation_passed: 239,
  research_validation_failed: 0,
  research_validation_note: '239/239 research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.',
  latest_research_batch: 'H237',
  latest_batch: note,
  latest_batch_runtime_changed: false,
  latest_research_batch_note: note,
  latest: note,
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 3,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 22,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years: 0,
  known_verified_member_year_records: actual.memberYears,
  verified_member_year_denominator: null,
  h237_sources_added: 2,
  h237_claims_added: 3,
  h237_group_events_added: 1,
  h237_group_member_rows_added: 16,
  h237_reflection_rows_added: 6,
  h237_new_member_years_added: 0,
  h237_runtime_changed: false,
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
  latest_research_batch: 'H237',
  latest_batch_sources_added: 2,
  latest_batch_claims_added: 3,
  latest_batch_group_events_added: 1,
  latest_batch_member_event_rows_added: 22,
  latest_batch_existing_member_rows_enriched: 0,
  latest_batch_new_member_years_added: 0,
  latest_batch_runtime_changed: false,
  latest_research_batch_note: note,
  latest: note,
  h237_sources_added: 2,
  h237_claims_added: 3,
  h237_group_events_added: 1,
  h237_group_member_rows_added: 16,
  h237_reflection_rows_added: 6,
  h237_new_member_years_added: 0,
  h237_runtime_changed: false,
});
writeFileSync(resolve(root, files.summary), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H237', actual, summaryUpdated: true }, null, 2));
