import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const baseline = resolve(root, 'output/r15/backups/H542-2026-11-19-preapply/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const summaryPath = resolve(root, 'output/r15-summary.json');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
ensure(existsSync(baseline), 'H541 validator baseline backup is missing.');
let validator = readFileSync(baseline, 'utf8');
ensure(!validator.includes("check('H542 records the NHK MUSIC JAPAN schedule listing"), 'H542 validator check already exists.');

const addAfterCheckLine = (label, anchor, addition) => {
  const start = validator.indexOf(label);
  const end = validator.indexOf('\ncheck(', start);
  ensure(start >= 0 && end > start, `Missing ${label} check block.`);
  const block = validator.slice(start, end);
  const blockLines = block.split('\n');
  const at = blockLines.findIndex((line) => line.trim() === anchor.trim());
  ensure(at >= 0 && !blockLines.some((line) => line.trimStart().startsWith('const h542Cumulative =')), `Missing or already extended ${label} anchor.`);
  blockLines.splice(at + 1, 0, addition);
  validator = validator.slice(0, start) + blockLines.join('\n') + validator.slice(end);
};
const h542WithDate = "  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;";
const h542WithoutDate = "  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;";

// Historical acceptance checks keep their original batch totals and gain one explicit H542 cumulative case.
const h538H541 = "  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;";
const h539H541 = "  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;";
const h540H541 = "  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;";
addAfterCheckLine("check('H538 preserves the scheduled BINGO! web promotion", h538H541, h542WithDate);
addAfterCheckLine("check('H539 verifies the 18-person BINGO! selection roster", h539H541, h542WithDate);
addAfterCheckLine("check('H540 records the official BINGO! handshake schedule", h540H541, h542WithoutDate);

for (const [before, after, label] of [
  ["sources.length === 2124 || h540Cumulative || h541Cumulative", "sources.length === 2124 || h540Cumulative || h541Cumulative || h542Cumulative", 'H538 source-count predicate'],
  ["(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative)", "(h538Baseline || h539Cumulative || h540Cumulative || h541Cumulative || h542Cumulative)", 'H538 total predicate'],
  ["(h539Baseline || h540Cumulative || h541Cumulative)", "(h539Baseline || h540Cumulative || h541Cumulative || h542Cumulative)", 'H539 total predicate'],
  ["(h540Baseline || h541Cumulative)", "(h540Baseline || h541Cumulative || h542Cumulative)", 'H540 total predicate'],
]) {
  ensure(validator.includes(before), `Missing ${label}.`);
  validator = validator.replace(before, after);
}

const mapCurrentBatch = "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
ensure(validator.includes(mapCurrentBatch), 'Missing existing historical compatibility mapping.');
validator = validator.replace(mapCurrentBatch, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;");

const h541Exact = "sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541'";
const h541OrH542 = "((sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541') || (actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509))";
ensure(validator.includes(h541Exact), 'Missing H541 final cumulative assertion.');
validator = validator.replace(h541Exact, h541OrH542);

const h542Check = `

check('H542 records the NHK MUSIC JAPAN schedule listing without asserting as-run broadcast', () => {
  const sony = sources.find((row) => row.id === 'AKB15-S315');
  const oricon = sources.find((row) => row.id === 'AKB15-S1225');
  const claim = claims.find((row) => row.id === 'AKB15-C2245');
  const event = groupEvents.find((row) => row.id === 'akb-2007-nhk-music-japan-late-night-schedule');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H542');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-music-japan-late-night-schedule-h542.md'), 'utf8');
  requireValue(sony?.url === 'https://www.akb48-web.com/m_media.html' && sony?.observed_via.includes('24:40–25:10') && oricon?.url === 'https://www.oricon.co.jp/prof/385015/tv/p/60/' && oricon?.observed_via.includes('24:40–25:25') && oricon?.observed_via.includes('ニホンモニター株式会社'), 'H542 must preserve both reused schedule sources and their differing durations.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S315|AKB15-S1225' && claim?.event_date === '2007-07-27/2007-07-28' && claim?.claim.includes('crosses civil midnight') && claim?.claim.includes('do not establish completed transmission'), 'H542 claim must preserve the midnight boundary and schedule-only status.');
  requireValue(event?.event_date === '2007-07-27' && event?.event_end_date === '2007-07-28' && event?.member_names_ja.length === 0 && event?.scheduled_broadcast_slots.length === 2 && event?.actual_attendance.includes('not as-run logs') && event?.playability.startsWith('research_only;'), 'H542 event must contain two schedule variants and no invented cast or as-run claim.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2245' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('25:25'), 'H542 matrix/report must remain a research-only gap.');
  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509;
  const h541Cumulative = actualLatestResearchBatch === 'H541' && sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508;
  requireValue(h542Cumulative || h541Cumulative, 'H542 or unchanged H541 cumulative counts must match.');
  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && memberRosterRegister.date_evidence.length === 3673 && memberEvents.length === coverageRaw.counts.source_member_event_candidate_rows && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && researchSummary.h542_sources_added === 0 && researchSummary.h542_sources_reused === 2 && researchSummary.h542_claims_added === 1 && researchSummary.h542_group_events_added === 1 && researchSummary.h542_member_event_candidates_added === 0 && researchSummary.h542_new_member_years_added === 0 && researchSummary.h542_date_evidence_facts_added === 0 && researchSummary.h542_identity_records_added === 0 && researchSummary.h542_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H542 must reuse both indexed sources and add no member, presence or runtime facts.');
});
`;
const marker = '\nconst result = {\n';
ensure(validator.includes(marker), 'Could not find validator result marker.');
validator = validator.replace(marker, `${h542Check}${marker}`);
ensure(validator.includes('summary.h541_validation_scope = result.scope;'), 'Could not find summary status marker.');
validator = validator.replace('summary.h541_validation_scope = result.scope;', 'summary.h541_validation_scope = result.scope;\nsummary.h542_validated = result.failed === 0;\nsummary.h542_validation_passed = result.passed;\nsummary.h542_validation_failed = result.failed;\nsummary.h542_validation_scope = result.scope;');
writeFileSync(validatorPath, validator, 'utf8');

const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
Object.assign(summary, {
  latest_research_batch: 'H542',
  sources: 2126,
  claims: 2237,
  group_event_research_rows: 1592,
  member_event_candidates: 5561,
  history_matrix_rows: 527,
  history_matrix_checks: 526,
  history_matrix_gaps: 509,
  history_matrix_gap: 509,
  h542_sources_added: 0,
  h542_sources_reused: 2,
  h542_claims_added: 1,
  h542_group_events_added: 1,
  h542_member_event_candidates_added: 0,
  h542_new_member_years_added: 0,
  h542_date_evidence_facts_added: 0,
  h542_identity_records_added: 0,
  h542_matrix_rows_added: 1,
  h542_runtime_changed: false,
  latest_batch_runtime_changed: false,
});
writeFileSync(summaryPath, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('H541-compatible validator restored, extended for H542; summary corpus counters synchronized.');
