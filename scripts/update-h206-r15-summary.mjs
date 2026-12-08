import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = readFileSync(summaryPath, 'utf8');
const result = JSON.parse(summary);
const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const validation = read('output/r15/research-validation.json');
const h206Sources = sources.filter((row) => row.id >= 'AKB15-S1153' && row.id <= 'AKB15-S1157');
const h206Claims = claims.filter((row) => row.id >= 'AKB15-C1142' && row.id <= 'AKB15-C1147');
const h206Events = events.filter((row) => row.id.startsWith('akb-2019-asia-festival-bangkok-') || row.id.startsWith('akb-2022-asia-festival-bangkok-'));
const h206Members = memberEvents.filter((row) => row.id.startsWith('akb15-member-h206-'));
const matrixCounts = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
};
if (h206Sources.length !== 5 || h206Claims.length !== 6 || h206Events.length !== 5 || h206Members.length !== 6 || coverage.counts.known_verified_member_year_records !== 922 || matrixCounts.rows !== 207 || matrixCounts.checks !== 206 || matrixCounts.gap !== 190 || validation.passed !== 206 || validation.failed !== 0) {
  throw new Error('H206 summary guard failed; reconcile source, claim, event, candidate, coverage, matrix, or validation data before syncing.');
}
const latest = {
  id: 'H206', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 5, claims_added: 6, group_events_added: 5, group_events_updated: 0,
  member_event_rows_added: 6, member_years_added: 6, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2019-asia-festival-bangkok-h206.md',
};
const latestNote = 'H206 researches the 2019 Bangkok Asia Festival while keeping the official Pak Kret, Nonthaburi venue address, seven-group two-part schedule, announced ticket/access terms, scheduled broadcast, contemporaneous event outcome, and 2022 single-song video distinct. Natalie reports 76 members and 33 songs; six named AKB48 public activity slices add six 2019 member-years. The complete member-year denominator remains unknown. All player paths remain research-only; runtime, saves, replay, and frozen v0.11 are unchanged.';

result.implementation.source_count = sources.length;
result.implementation.claim_count = claims.length;
result.implementation.early_group_event_research_rows = events.length;
result.implementation.early_member_event_candidates = memberEvents.length;
result.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
result.implementation.history_matrix_checks = matrixCounts.checks;
result.implementation.history_matrix_gap = matrixCounts.gap;
result.implementation.latest_research_batch = latest;
result.implementation.current_history_matrix = matrixCounts;
result.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
result.member_year_coverage.verified_member_year_denominator = null;
result.member_year_coverage.full_denominator = null;
result.member_year_coverage.completion_percentage = null;
result.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
result.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
result.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
  passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json',
  note: 'Research-data provenance, shared member-year coverage, history matrix, and frozen v0.11 integrity only; not runtime or game-play verification.',
};
result.latest_research_batch = latest;
result.latest_research_batch_note = latestNote;
result.sources = sources.length;
result.claims = claims.length;
result.group_event_research_rows = events.length;
result.member_event_candidates = memberEvents.length;
result.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
result.history_matrix_rows = matrixCounts.rows;
result.history_matrix_checks = matrixCounts.checks;
result.history_matrix_gaps = matrixCounts.gap;
result.history_matrix_partial = matrixCounts.partial_mechanism;
result.history_matrix_reference_only = matrixCounts.reference_study_only;
result.history_matrix_full = matrixCounts.fully_verified_contracts;
result.research_validation_passed = validation.passed;
result.research_validation_failed = validation.failed;
result.research_validation_note = result.research_validation.note;
result.h206_sources_added = 5;
result.h206_claims_added = 6;
result.h206_group_events_added = 5;
result.h206_member_event_candidates_added = 6;
result.h206_new_member_years_added = 6;
result.h206_runtime_changed = false;

writeFileSync(summaryPath, `${JSON.stringify(result, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, knownMemberYears: coverage.counts.known_verified_member_year_records }, matrix: matrixCounts, validation: { passed: validation.passed, failed: validation.failed }, h206: latest }, null, 2));
