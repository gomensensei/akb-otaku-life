import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const baseline = resolve(root, 'output/r15/backups/H547-2026-11-19-preapply/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (source, before, after, label) => {
  const count = source.split(before).length - 1;
  ensure(count === 1, `${label}: expected one anchor, found ${count}.`);
  return source.replace(before, after);
};
const replaceAllExpected = (source, before, after, minimum, label) => {
  const count = source.split(before).length - 1;
  ensure(count >= minimum, `${label}: expected at least ${minimum} anchors, found ${count}.`);
  return source.replaceAll(before, after);
};

ensure(existsSync(baseline), 'H547 pre-apply validator snapshot is missing.');
let validator = readFileSync(baseline, 'utf8');
ensure(!validator.includes("check('H547 records the 2007 Hibiya illumination and AKB48 lighting-ceremony event"), 'H547 validator check already exists in the saved baseline.');

validator = replaceOnce(
  validator,
  "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544', 'H545', 'H546'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;",
  "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544', 'H545', 'H546', 'H547'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;",
  'Historical latest-batch compatibility mapping',
);

validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch === 'H546' && memberRosterRegister.date_evidence.length === 3686)",
  "((actualLatestResearchBatch === 'H546' || actualLatestResearchBatch === 'H547') && memberRosterRegister.date_evidence.length === 3686)",
  3,
  'H547 unchanged date-evidence compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch==='H546'&&memberRosterRegister.date_evidence.length===3686)",
  "((actualLatestResearchBatch==='H546'||actualLatestResearchBatch==='H547')&&memberRosterRegister.date_evidence.length===3686)",
  1,
  'Minified H547 unchanged date-evidence compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch === 'H546' && memberEvents.length === 5568)",
  "((actualLatestResearchBatch === 'H546' || actualLatestResearchBatch === 'H547') && memberEvents.length === 5568)",
  4,
  'H547 unchanged member-candidate compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch === 'H546' && groupEvents.length === 1594)",
  "((actualLatestResearchBatch === 'H546' && groupEvents.length === 1594) || (actualLatestResearchBatch === 'H547' && groupEvents.length === 1595))",
  5,
  'H547 group-event cumulative compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch==='H546'?7:6)",
  "((actualLatestResearchBatch==='H546'||actualLatestResearchBatch==='H547')?7:6)",
  1,
  'Mayu topic count compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch === 'H546' ? 7 : 6)",
  "((actualLatestResearchBatch === 'H546' || actualLatestResearchBatch === 'H547') ? 7 : 6)",
  1,
  'Mayu spaced topic count compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546')?10:8",
  "(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546'||actualLatestResearchBatch==='H547')?10:8",
  1,
  'Miyazawa cumulative topic compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546')?2:0",
  "(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546'||actualLatestResearchBatch==='H547')?2:0",
  2,
  'H539 shared-topic historical compatibility',
);
validator = replaceAllExpected(
  validator,
  "(actualLatestResearchBatch === 'H544' || actualLatestResearchBatch === 'H545' || actualLatestResearchBatch === 'H546')",
  "(actualLatestResearchBatch === 'H544' || actualLatestResearchBatch === 'H545' || actualLatestResearchBatch === 'H546' || actualLatestResearchBatch === 'H547')",
  1,
  'Chocolove historical roster compatibility',
);

const h546CumulativePattern = /^(\s*)const h546Cumulative = actualLatestResearchBatch === 'H546' && [^\n]+;$/gm;
const cumulativeMatches = [...validator.matchAll(h546CumulativePattern)];
ensure(cumulativeMatches.length === 4, `Expected four H546 cumulative anchors, found ${cumulativeMatches.length}.`);
validator = validator.replace(h546CumulativePattern, (line, indent) => `${line}\n${indent}const h547Cumulative = actualLatestResearchBatch === 'H547' && sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && memberRosterRegister.date_evidence.length === 3686 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514;`);
validator = replaceAllExpected(validator, '|| h546Cumulative', '|| h546Cumulative || h547Cumulative', 5, 'H547 cumulative checkpoints');

const h546Totals = "  const h546Totals = actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && memberRosterRegister.date_evidence.length === 3686;";
validator = replaceOnce(validator, h546Totals, `${h546Totals}\n  const h547Totals = actualLatestResearchBatch === 'H547' && sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514 && memberRosterRegister.date_evidence.length === 3686;`, 'H543–H547 historical totals');
validator = replaceOnce(validator, '(h543Totals || h544Totals || h545Totals || h546Totals)', '(h543Totals || h544Totals || h545Totals || h546Totals || h547Totals)', 'H543–H547 historical total union');
validator = replaceOnce(validator, "'H543/H544/H545/H546 totals and unknown member-year denominator must match.'", "'H543-H547 totals and unknown member-year denominator must match.'", 'H543–H547 historical total message');

const h546CurrentTotals = "  const h546CurrentTotals = actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && memberRosterRegister.date_evidence.length === 3686;";
validator = replaceOnce(validator, h546CurrentTotals, `${h546CurrentTotals}\n  const h547CurrentTotals = actualLatestResearchBatch === 'H547' && sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514 && memberRosterRegister.date_evidence.length === 3686;`, 'H544–H547 current totals');
validator = replaceOnce(validator, '(h544CurrentTotals || h545CurrentTotals || h546CurrentTotals)', '(h544CurrentTotals || h545CurrentTotals || h546CurrentTotals || h547CurrentTotals)', 'H544–H547 current total union');
validator = replaceOnce(validator, "'H544/H545/H546 totals and frozen runtime/save/replay boundary must match.'", "'H544-H547 totals and frozen runtime/save/replay boundary must match.'", 'H544–H547 current total message');

const oldH545AndH546 = "(actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513)";
validator = replaceAllExpected(validator, oldH545AndH546, `${oldH545AndH546} || (actualLatestResearchBatch === 'H547' && sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514)`, 2, 'H545/H541 current totals with H547 successor');

const oldH546EventTotals = "requireValue(sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && researchSummary.h546_sources_added === 1";
validator = replaceOnce(validator, oldH546EventTotals, "requireValue(((sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513) || (actualLatestResearchBatch === 'H547' && sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514)) && researchSummary.h546_sources_added === 1", 'H546 immutable check totals compatibility');

const h547Check = `
check('H547 records the 2007 Hibiya illumination and AKB48 lighting-ceremony event', () => {
  const expectedSourceIds = ['AKB15-S2137', 'AKB15-S2138', 'AKB15-S2139', 'AKB15-S2140', 'AKB15-S2141', 'AKB15-S2142'];
  const expectedClaimIds = ['AKB15-C2252', 'AKB15-C2253', 'AKB15-C2254', 'AKB15-C2255', 'AKB15-C2256'];
  const event = groupEvents.find((row) => row.id === 'akb-2007-tokyo-fantasia-opening-akb48-lighting-live');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H547');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-tokyo-fantasia-akb48-lighting-live-h547.md'), 'utf8');
  const sourceRows = expectedSourceIds.map((id) => sources.find((row) => row.id === id));
  const claimRows = expectedClaimIds.map((id) => claims.find((row) => row.id === id));
  requireValue(sourceRows.every(Boolean) && sourceRows[0]?.url.includes('tbs.co.jp/company/newsrelease/20071212') && sourceRows[1]?.url === 'https://ginza.keizai.biz/headline/560/' && sourceRows[2]?.url.endsWith('/p/502/') && sourceRows[5]?.url.endsWith('/vol08-02.pdf'), 'H547 must retain its official schedule, contemporary local preview, ORICON index and TBS retrospective sources.');
  requireValue(sourceRows[2]?.source_level.includes('full_article_unavailable') && sourceRows[3]?.source_level.includes('single_contemporaneous_fan') && sourceRows[4]?.source_level.includes('single_contemporaneous_visitor') && sourceRows[5]?.observed_via.includes('105万人'), 'H547 must keep unavailable ORICON full text and personal memories explicitly source-bounded.');
  requireValue(claimRows.every(Boolean) && claimRows[0]?.claim.includes('入場免費') && claimRows[0]?.claim.includes('16:45') && claimRows[2]?.claim.includes('愛の毛布') && claimRows[3]?.claim.includes('翌晨') && claimRows[4]?.claim.includes('105万人') && claimRows[4]?.claim.includes('80萬'), 'H547 claims must distinguish the free public illumination, one-fan setlist, later visitor memory and forecast/retrospective figures.');
  requireValue(event?.event_date === '2007-12-21' && event?.member_ids.length === 0 && event?.member_names_ja.length === 0 && event?.source_ids.join('|') === expectedSourceIds.join('|') && event?.claim_ids.join('|') === expectedClaimIds.join('|') && event?.event_access.includes('does not establish stage-area entry') && event?.playability.startsWith('research_only;'), 'H547 must remain one group event with no invented cast and no guaranteed stage access.');
  requireValue(event?.actual_attendance.includes('1.05 million') && event?.actual_attendance.includes('800,000') && event?.scope_note.includes('no individual member-year topic') && event?.narrative_design_candidate?.implementation_status === 'not_implemented_research_only', 'H547 must keep festival-level reach distinct from AKB-stage attendance and remain research-only.');
  requireValue(matrixRow?.claim_ids.join('|') === expectedClaimIds.join('|') && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('完整個人成員名冊'), 'H547 matrix/report must document the runtime gap, unknown roster and unimplemented narrative.');
  requireValue(sources.length === 2138 && claims.length === 2248 && groupEvents.length === 1595 && memberEvents.length === 5568 && historyMatrix.counts.rows === 532 && historyMatrix.counts.checks === 531 && historyMatrix.counts.gap === 514 && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && memberRosterRegister.date_evidence.length === 3686, 'H547 totals must add only source/event/matrix records and preserve the unknown member-year denominator.');
  requireValue(researchSummary.h547_sources_added === 6 && researchSummary.h547_claims_added === 5 && researchSummary.h547_group_events_added === 1 && researchSummary.h547_member_event_candidates_added === 0 && researchSummary.h547_new_member_years_added === 0 && researchSummary.h547_date_evidence_facts_added === 0 && researchSummary.h547_identity_records_added === 0 && researchSummary.h547_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && researchSummary.latest_batch_save_changed === false && researchSummary.latest_batch_replay_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H547 must preserve the research-only/frozen runtime/save/replay boundary.');
});
`;
validator = replaceOnce(validator, '\nconst result = {\n', `${h547Check}\nconst result = {\n`, 'H547 validation check insertion');
validator = replaceOnce(validator, 'summary.h546_validation_scope = result.scope;', 'summary.h546_validation_scope = result.scope;\nsummary.h547_validated = result.failed === 0;\nsummary.h547_validation_passed = result.passed;\nsummary.h547_validation_failed = result.failed;\nsummary.h547_validation_scope = result.scope;', 'H547 validation summary fields');

writeFileSync(validatorPath, validator, 'utf8');
console.log('H547 research-validator compatibility added; historical H538-H546 checks and checkpoints retained.');
