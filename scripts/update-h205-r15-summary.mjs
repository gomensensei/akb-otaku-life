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
const h205Sources = sources.filter((row) => Number(row.id.slice(-4)) >= 1133 && Number(row.id.slice(-4)) <= 1152);
const h205Claims = claims.filter((row) => Number(row.id.slice(-4)) >= 1123 && Number(row.id.slice(-4)) <= 1141);
const h205Events = events.filter((row) => row.id.startsWith('akb-2011-tpe48-') || row.id.startsWith('akb-2016-overseas-sister-groups-') || row.id.startsWith('akb-2016-bnk48-') || row.id.startsWith('akb-2017-bnk48-') || row.id.startsWith('akb-2017-tpe48-') || row.id.startsWith('akb-2017-abe-maria-') || row.id.startsWith('akb-2017-izuta-rina-') || row.id.startsWith('mnl-2016-') || row.id.startsWith('mnl-2017-') || row.id.startsWith('mnl-2018-') || row.id.startsWith('mnl-2020-') || row.id.startsWith('tpe-2018-') || row.id.startsWith('team-tp-'));
const h205Members = memberEvents.filter((row) => row.id.startsWith('akb15-member-h205-'));
const matrixCounts = {
  rows: matrix.rows.length,
  checks: matrix.counts.checks,
  partial_mechanism: matrix.counts.partial_mechanism,
  gap: matrix.counts.gap,
  reference_study_only: matrix.counts.reference_study_only,
  fully_verified_contracts: matrix.counts.fully_verified_contracts,
};

if (h205Sources.length !== 20 || h205Claims.length !== 19 || h205Events.length !== 19 || h205Members.length !== 2 || coverage.counts.known_verified_member_year_records !== 916 || matrixCounts.rows !== 206 || matrixCounts.checks !== 205 || validation.passed !== 205 || validation.failed !== 0) {
  throw new Error('H205 summary guard failed; current research records, coverage, matrix, and validation must match before updating the summary.');
}

const latest = {
  id: 'H205', date: '2026-10-29', research_only: true, runtime_changed: false,
  sources_added: 20, claims_added: 19, group_events_added: 19, group_events_updated: 0,
  member_event_rows_added: 2, member_years_added: 2, verified_member_year_denominator: null,
  artifact: 'docs/research/akb-2016-overseas-sister-group-plans-h205.md',
};
const latestNote = 'H205 traces the 2011 TPE48 plan and the 2016 Taipei/Manila/Bangkok announcement through locally distinct recruitment, group reveal, operator launch, transfer, and rename stages. It adds 20 sources, 19 claims, 19 group-event rows and two AKB member topic candidates, supporting two date-specific 2017 activity slices for 阿部マリア and 伊豆田莉奈. The full member-year denominator remains unknown. All encounters are research-only; runtime, saves, replay, and the frozen v0.11 snapshot are unchanged.';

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
summary.h205_sources_added = 20;
summary.h205_claims_added = 19;
summary.h205_group_events_added = 19;
summary.h205_member_event_candidates_added = 2;
summary.h205_new_member_years_added = 2;
summary.h205_runtime_changed = false;

writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ counts: { sources: sources.length, claims: claims.length, groupEvents: events.length, memberCandidates: memberEvents.length, knownMemberYears: coverage.counts.known_verified_member_year_records }, matrix: matrixCounts, validation: { passed: validation.passed, failed: validation.failed }, h205: latest }, null, 2));
