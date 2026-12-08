import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const sources = read('data/research/2026-10-25-akb-milestones/sources.json');
const claims = read('data/research/2026-10-25-akb-milestones/claims.json');
const events = read('data/research/2026-10-25-akb-milestones/events.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const matrix = read('config/qa/history-interaction-matrix.json');
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const validation = read('output/r15/research-validation.json');
const h207SourceIds = Array.from({ length: 6 }, (_, index) => `AKB15-S${1158 + index}`);
const h207ClaimIds = Array.from({ length: 8 }, (_, index) => `AKB15-C${1148 + index}`);
const h207Sources = sources.filter((row) => h207SourceIds.includes(row.id));
const h207Claims = claims.filter((row) => h207ClaimIds.includes(row.id));
const h207Events = events.filter((row) => row.id.startsWith('akb-2019-asia-festival-shanghai-'));
const h207Members = memberEvents.filter((row) => row.id.startsWith('akb15-member-h207-'));
const matrixCounts = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
};
if (h207Sources.length !== 6 || h207Claims.length !== 8 || h207Events.length !== 6 || h207Members.length !== 9 || coverage.counts.known_verified_member_year_records !== 926 || matrixCounts.rows !== 208 || matrixCounts.checks !== 207 || matrixCounts.gap !== 191 || validation.passed !== 207 || validation.failed !== 0) {
  throw new Error('H207 summary guard failed; reconcile data, generated coverage, matrix, and validator before syncing.');
}
const latest = {
  id: 'H207', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 6, claims_added: 8, group_events_added: 6, group_events_updated: 0,
  member_event_rows_added: 9, member_years_added: 4, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2019-asia-festival-shanghai-h207.md',
};
const latestNote = 'H207 studies the 2019 Shanghai Asia Festival. It separates the official advance roster from contemporaneous completion evidence; attributes high-touch time and pass details to KNEWS only; records creative director Haruka Furuya’s airship/virtual-stage description; keeps a nonofficial Damai link note and one fan’s travel account at lower evidence tiers. Eight AKB48 participants share a group topic, with one separately sourced public comment by Mukaichi Mion. Four new date-only 2019 member-year slices raise the known count from 922 to 926; the full denominator remains unknown. All paths remain research-only, and runtime, saves, replay, and frozen v0.11 are unchanged.';

summary.implementation.source_count = sources.length;
summary.implementation.claim_count = claims.length;
summary.implementation.early_group_event_research_rows = events.length;
summary.implementation.early_member_event_candidates = memberEvents.length;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
summary.implementation.history_matrix_checks = matrixCounts.checks;
summary.implementation.history_matrix_gap = matrixCounts.gap;
summary.implementation.latest_research_batch = latest;
summary.implementation.current_history_matrix = matrixCounts;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.full_denominator = null;
summary.member_year_coverage.completion_percentage = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
  passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json',
  note: 'Research-data provenance, shared member-year coverage, history matrix, and frozen v0.11 integrity only; not runtime or game-play verification.',
};
summary.latest_research_batch = latest;
summary.latest_research_batch_note = latestNote;
summary.sources = sources.length;
summary.claims = claims.length;
summary.group_event_research_rows = events.length;
summary.member_event_candidates = memberEvents.length;
summary.member_years_before_rebuild = coverage.counts.known_verified_member_year_records;
summary.history_matrix_rows = matrixCounts.rows;
summary.history_matrix_checks = matrixCounts.checks;
summary.history_matrix_gaps = matrixCounts.gap;
summary.history_matrix_partial = matrixCounts.partial_mechanism;
summary.history_matrix_reference_only = matrixCounts.reference_study_only;
summary.history_matrix_full = matrixCounts.fully_verified_contracts;
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = summary.research_validation.note;
summary.h207_sources_added = 6;
summary.h207_claims_added = 8;
summary.h207_group_events_added = 6;
summary.h207_member_event_candidates_added = 9;
summary.h207_new_member_years_added = 4;
summary.h207_runtime_changed = false;

writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, knownMemberYears: coverage.counts.known_verified_member_year_records }, matrix: matrixCounts, validation: { passed: validation.passed, failed: validation.failed }, h207: latest }, null, 2));
