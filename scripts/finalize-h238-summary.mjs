import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = readJson('output/r15-summary.json');
const register = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const validation = readJson('output/r15/research-validation.json');
const note = 'H238 records an event-scoped four-name snapshot of the 2026-09-26 22期 public presentation and directly opens the official 2026-10-04 handshake schedule. It distinguishes reception and planned session times, named eligibility, nonparticipation in the stage and bulk individual handshake, and possible schedule/cast changes. Adds one bounded roster-scope record; zero sources, claims, event/member candidates or member-years. Full 22期, roster and member-year denominators remain unknown. Research-only; H24 runtime and frozen 0.11/save/replay are unchanged.';
summary.latest_research_batch = 'H238';
summary.latest_research_batch_note = note;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_runtime_changed = false;
summary.latest_batch_sources_added = 0;
summary.latest_batch_claims_added = 0;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_new_member_years = 0;
summary.h238_sources_added = 0;
summary.h238_claims_added = 0;
summary.h238_group_events_added = 0;
summary.h238_existing_group_events_updated = 1;
summary.h238_member_event_candidates_added = 0;
summary.h238_roster_scope_records_added = 1;
summary.h238_new_member_years_added = 0;
summary.h238_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources: 0,
  claims: 0,
  group_events_added: 0,
  group_events_updated: 1,
  member_event_candidates_added: 0,
  roster_scope_records_added: 1,
  new_member_years: 0,
};
summary.member_roster_register = {
  ...(summary.member_roster_register ?? {}),
  updated_at: register.updated_at,
  canonical_identity_records: register.counts.canonical_identity_records,
  cohort_paths: register.counts.cohort_paths,
  full_roster_denominators_known: register.counts.cohort_paths_with_verified_full_roster_denominator,
  known_date_presence_member_year_records: register.counts.known_date_presence_member_year_records,
  reviewed_continuous_activity_spans: register.counts.reviewed_continuous_public_activity_spans,
  reviewed_continuous_activity_member_year_lower_bound: register.counts.reviewed_continuous_public_activity_member_year_lower_bound,
  roster_scope_count_records: register.counts.roster_scope_count_records,
  cohort_paths_with_scoped_count_evidence: register.counts.cohort_paths_with_scoped_count_evidence,
  scopes_with_complete_named_list: register.counts.scopes_with_complete_named_list,
  cross_snapshot_unique_identity_lower_bound: register.counts.cross_snapshot_unique_identity_lower_bound,
  date_evidence_facts: register.counts.member_date_evidence_facts,
  full_member_year_denominator: null,
  full_roster_denominator: null,
  report: 'docs/research/member-roster-denominator-audit-2026-11-06.md',
  register: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
};
summary.sources = 1262;
summary.claims = 1253;
summary.group_event_research_rows = 1010;
summary.member_event_candidates = 3797;
summary.verified_member_years = register.counts.known_date_presence_member_year_records;
summary.history_matrix_checks = 233;
summary.history_matrix_gaps = 217;
summary.history_matrix_rows = 234;
summary.history_matrix_partial = 16;
summary.history_matrix_full = 0;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = `${validation.passed}/${validation.passed + validation.failed} research-data integrity and frozen-version checks pass; this is not simulation, build, save/replay or browser acceptance.`;
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest_research_batch: summary.latest_research_batch, counts: { sources: summary.sources, claims: summary.claims, group_events: summary.group_event_research_rows, member_events: summary.member_event_candidates, member_years: summary.verified_member_years }, rosterScope: { records: register.counts.roster_scope_count_records, cohortPaths: register.counts.cohort_paths_with_scoped_count_evidence, completeWithinScope: register.counts.scopes_with_complete_named_list, fullDenominatorsKnown: register.counts.cohort_paths_with_verified_full_roster_denominator }, validation: { passed: validation.passed, failed: validation.failed } }, null, 2));
