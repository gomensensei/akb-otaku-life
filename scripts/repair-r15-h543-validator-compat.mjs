import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const baseline = resolve(root, 'output/r15/backups/H543-2026-11-19-preapply/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
ensure(existsSync(baseline), 'H542 validator baseline backup is missing.');
let validator = readFileSync(baseline, 'utf8');
ensure(!validator.includes("check('H543 records the access branches"), 'H543 validator check already exists.');

const oldMapping = "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
ensure(validator.includes(oldMapping), 'Missing current H538-H542 compatibility mapping.');
validator = validator.replace(oldMapping, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;");

const h542Pattern = /  const h542Cumulative = actualLatestResearchBatch === 'H542' && sources\.length === 2126 && claims\.length === 2237 && groupEvents\.length === 1592 && memberEvents\.length === 5561(?: && memberRosterRegister\.date_evidence\.length === 3673)? && historyMatrix\.counts\.rows === 527 && historyMatrix\.counts\.checks === 526 && historyMatrix\.counts\.gap === 509;/g;
const h542Matches = [...validator.matchAll(h542Pattern)];
ensure(h542Matches.length === 4, `Expected four H542 cumulative predicates, found ${h542Matches.length}.`);
validator = validator.replace(h542Pattern, (line) => `${line}\n  const h543Cumulative = actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && memberRosterRegister.date_evidence.length === 3673 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510;`);

const oldH541Final = "((sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541') || (actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509))";
const newH541Final = "((sources.length === 2126 && claims.length === 2236 && groupEvents.length === 1591 && memberEvents.length === 5561 && historyMatrix.counts.rows === 526 && historyMatrix.counts.checks === 525 && historyMatrix.counts.gap === 508 && actualLatestResearchBatch === 'H541') || (actualLatestResearchBatch === 'H542' && sources.length === 2126 && claims.length === 2237 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 527 && historyMatrix.counts.checks === 526 && historyMatrix.counts.gap === 509) || (actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510))";
ensure(validator.includes(oldH541Final), 'Missing H541 historical total assertion.');
validator = validator.replace(oldH541Final, newH541Final);

const oldH542Require = "requireValue(h542Cumulative || h541Cumulative, 'H542 or unchanged H541 cumulative counts must match.');";
ensure(validator.includes(oldH542Require), 'Missing H542/H541 cumulative acceptance condition.');
validator = validator.replace(oldH542Require, "requireValue(h542Cumulative || h541Cumulative || h543Cumulative, 'H542/H543 or unchanged H541 cumulative counts must match.');");
validator = validator.replaceAll('|| h542Cumulative', '|| h542Cumulative || h543Cumulative');

const h543Check = `

check('H543 records the first women-only theater event access branches without inventing applicant outcomes', () => {
  const officialApplication = sources.find((row) => row.id === 'AKB15-S2131');
  const overflowNotice = sources.find((row) => row.id === 'AKB15-S2132');
  const dayAccessNotice = sources.find((row) => row.id === 'AKB15-S2133');
  const application = claims.find((row) => row.id === 'AKB15-C2246');
  const overflow = claims.find((row) => row.id === 'AKB15-C2247');
  const access = claims.find((row) => row.id === 'AKB15-C2248');
  const event = groupEvents.find((row) => row.id === 'akb-women-only-theater-performance-2007-06-03');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H543');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-women-only-theater-access-h543.md'), 'utf8');
  requireValue(officialApplication?.url === 'https://ameblo.jp/akihabara48/entry-10034474783.html' && officialApplication?.published_at === null && officialApplication?.observed_via.includes('May 27 at 24:00') && officialApplication?.observed_via.includes('exact publication date is not shown'), 'H543 must preserve the official application notice and unknown publication date.');
  requireValue(overflowNotice?.url === 'https://ameblo.jp/akihabara48/entry-10034985991.html' && overflowNotice?.observed_via.includes('more email reservations than the theater capacity') && overflowNotice?.observed_via.includes('does not give an application count') && dayAccessNotice?.url === 'https://ameblo.jp/akihabara48/entry-10034948910.html' && dayAccessNotice?.observed_via.includes('12:00 through 16:00'), 'H543 must preserve official capacity and day-of access constraints without supplying unknown odds.');
  requireValue(application?.source_ids.join('|') === 'AKB15-S2131' && application?.claim.includes('Team K「脳内パラダイス」') && application?.claim.includes('exact publication date is not visible') && overflow?.claim.includes('planned') && overflow?.claim.includes('no reservation count') && access?.claim.includes('12:20') && access?.claim.includes('12:30') && access?.claim.includes('cafe monitor'), 'H543 claims must separate announced format, over-capacity notice, and event-day alternatives.');
  requireValue(event?.event_date === '2007-06-03' && event?.member_names_ja.length === 0 && event?.event_access?.application?.opening.includes('unknown') && event?.event_access?.capacity_and_recording?.media_recording.includes('unknown') && event?.event_access?.event_day?.cancellation_wait.includes('number order') && event?.narrative_design_candidate?.implementation_status === 'not_implemented_research_only' && event?.playability.startsWith('research_only;'), 'H543 must distinguish application, standby, cafe monitor, and unimplemented narrative branches.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2246|AKB15-C2247|AKB15-C2248' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('抽選勝算'), 'H543 matrix/report must remain a research-only gap with unknown odds explicit.');
  requireValue(actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510 && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && memberRosterRegister.date_evidence.length === 3673, 'H543 totals and unknown member-year denominator must match.');
  requireValue(researchSummary.h543_sources_added === 3 && researchSummary.h543_sources_reused === 2 && researchSummary.h543_claims_added === 3 && researchSummary.h543_group_events_added === 0 && researchSummary.h543_group_events_updated === 1 && researchSummary.h543_member_event_candidates_added === 0 && researchSummary.h543_new_member_years_added === 0 && researchSummary.h543_date_evidence_facts_added === 0 && researchSummary.h543_identity_records_added === 0 && researchSummary.h543_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H543 must only enrich the existing group event and leave member counts/runtime unchanged.');
});
`;
const marker = '\nconst result = {\n';
ensure(validator.includes(marker), 'Could not find validator result marker.');
validator = validator.replace(marker, `${h543Check}${marker}`);
ensure(validator.includes('summary.h542_validation_scope = result.scope;'), 'Could not locate validator summary update block.');
validator = validator.replace('summary.h542_validation_scope = result.scope;', 'summary.h542_validation_scope = result.scope;\nsummary.h543_validated = result.failed === 0;\nsummary.h543_validation_passed = result.passed;\nsummary.h543_validation_failed = result.failed;\nsummary.h543_validation_scope = result.scope;');
writeFileSync(validatorPath, validator, 'utf8');
console.log('H542 validator baseline extended for the H543 applied source batch; historical cumulative assertions are preserved.');
