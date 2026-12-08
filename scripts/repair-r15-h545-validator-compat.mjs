import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const baseline = resolve(root, 'output/r15/backups/H545-2026-11-19-preapply/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (source, before, after, label) => {
  const count = source.split(before).length - 1;
  ensure(count === 1, `${label}: expected one anchor, found ${count}.`);
  return source.replace(before, after);
};
ensure(existsSync(baseline), 'H545 pre-apply validator baseline is missing.');
let validator = readFileSync(baseline, 'utf8');
ensure(!validator.includes("check('H545 records the first live-house tour"), 'H545 validator check already exists in the baseline.');

const mapping = "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
validator = replaceOnce(validator, mapping, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544', 'H545'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;", 'Historical baseline mapping');

const h544Pattern = /^(\s*)const h544Cumulative = actualLatestResearchBatch === 'H544' && sources\.length === 2130 && claims\.length === 2241 && groupEvents\.length === 1592 && memberEvents\.length === 5564 && memberRosterRegister\.date_evidence\.length === 3676 && historyMatrix\.counts\.rows === 529 && historyMatrix\.counts\.checks === 528 && historyMatrix\.counts\.gap === 511;$/gm;
const h544Matches = [...validator.matchAll(h544Pattern)];
ensure(h544Matches.length === 4, `Expected four H544 cumulative anchors, found ${h544Matches.length}.`);
validator = validator.replace(h544Pattern, (line, indent) => `${line}\n${indent}const h545Cumulative = actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && memberRosterRegister.date_evidence.length === 3685 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512;`);
validator = validator.replaceAll('|| h544Cumulative', '|| h544Cumulative || h545Cumulative');

validator = replaceOnce(validator,
  "topicCounts['宮澤佐江']===(actualLatestResearchBatch==='H544'?9:8)",
  "topicCounts['宮澤佐江']===(actualLatestResearchBatch==='H544'?9:actualLatestResearchBatch==='H545'?10:8)",
  'H524 historical topic count');
validator = replaceOnce(validator,
  "expectedCount=count+(actualLatestResearchBatch==='H544'?1:0)",
  "expectedCount=count+(actualLatestResearchBatch==='H544'?1:actualLatestResearchBatch==='H545'?2:0)",
  'H536 historical topic count');
validator = replaceOnce(validator,
  "expectedCount=count+(actualLatestResearchBatch==='H544'&&name==='中西里菜'?1:0)",
  "expectedCount=count+(name==='中西里菜'?(actualLatestResearchBatch==='H544'?1:actualLatestResearchBatch==='H545'?2:0):0)",
  'H539 historical topic count');

const oldH541H544 = "|| (actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511))";
validator = replaceOnce(validator, oldH541H544, `${oldH541H544.slice(0, -1)} || (actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512))`, 'H541 historical total branch');

validator = replaceOnce(validator,
  "actualLatestResearchBatch === 'H544' && event?.member_names_ja.join('|') === '秋元才加|中西里菜|宮澤佐江'",
  "(actualLatestResearchBatch === 'H544' || actualLatestResearchBatch === 'H545') && event?.member_names_ja.join('|') === '秋元才加|中西里菜|宮澤佐江'",
  'H543 event roster compatibility');

const h544TotalsLine = "  const h544Totals = actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511 && memberRosterRegister.date_evidence.length === 3676;";
validator = replaceOnce(validator, h544TotalsLine, `${h544TotalsLine}\n  const h545Totals = actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && memberRosterRegister.date_evidence.length === 3685;`, 'H543/H544 historical totals');
validator = replaceOnce(validator, 'requireValue((h543Totals || h544Totals) && coverageRaw.members.length === 421', 'requireValue((h543Totals || h544Totals || h545Totals) && coverageRaw.members.length === 421', 'H543/H544/H545 cumulative acceptance');
validator = replaceOnce(validator, "'H543/H544 totals and unknown member-year denominator must match.'", "'H543/H544/H545 totals and unknown member-year denominator must match.'", 'H543/H544/H545 summary');

const h544CurrentTotals = "  requireValue(sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511 && researchSummary.h544_sources_added === 1 && researchSummary.h544_sources_reused === 1 && researchSummary.h544_claims_added === 1 && researchSummary.h544_group_events_added === 0 && researchSummary.h544_group_events_updated === 1 && researchSummary.h544_member_event_candidates_added === 3 && researchSummary.h544_shared_member_topic_rows_added === 3 && researchSummary.h544_new_member_years_added === 0 && researchSummary.h544_date_evidence_facts_added === 3 && researchSummary.h544_identity_records_added === 0 && researchSummary.h544_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H544 totals and frozen runtime/save/replay boundary must match.');";
const h544CurrentReplacement = `  const h544CurrentTotals = actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511 && memberRosterRegister.date_evidence.length === 3676;
  const h545CurrentTotals = actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && memberRosterRegister.date_evidence.length === 3685;
  requireValue((h544CurrentTotals || h545CurrentTotals) && researchSummary.h544_sources_added === 1 && researchSummary.h544_sources_reused === 1 && researchSummary.h544_claims_added === 1 && researchSummary.h544_group_events_added === 0 && researchSummary.h544_group_events_updated === 1 && researchSummary.h544_member_event_candidates_added === 3 && researchSummary.h544_shared_member_topic_rows_added === 3 && researchSummary.h544_new_member_years_added === 0 && researchSummary.h544_date_evidence_facts_added === 3 && researchSummary.h544_identity_records_added === 0 && researchSummary.h544_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H544/H545 totals and frozen runtime/save/replay boundary must match.');`;
validator = replaceOnce(validator, h544CurrentTotals, h544CurrentReplacement, 'H544 current total assertion');

validator = validator.replaceAll('memberRosterRegister.date_evidence.length === 3676', "(memberRosterRegister.date_evidence.length === 3676 || (actualLatestResearchBatch === 'H545' && memberRosterRegister.date_evidence.length === 3685))");
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3676', "(memberRosterRegister.date_evidence.length===3676||(actualLatestResearchBatch==='H545'&&memberRosterRegister.date_evidence.length===3685))");
validator = validator.replaceAll('memberEvents.length === 5564', "(memberEvents.length === 5564 || (actualLatestResearchBatch === 'H545' && memberEvents.length === 5567))");
validator = validator.replaceAll('memberEvents.length===5564', "(memberEvents.length===5564||(actualLatestResearchBatch==='H545'&&memberEvents.length===5567))");
validator = validator.replaceAll('groupEvents.length === 1592', "(groupEvents.length === 1592 || (actualLatestResearchBatch === 'H545' && groupEvents.length === 1593))");
validator = validator.replaceAll('groupEvents.length===1592', "(groupEvents.length===1592||(actualLatestResearchBatch==='H545'&&groupEvents.length===1593))");

// Keep later cumulative counts as independent alternatives. A broad replacement
// above can otherwise nest the H545 term inside an H544-only predicate, making
// it unreachable when the current batch is H545.
validator = validator.replaceAll(
  "memberRosterRegister.date_evidence.length === 3673 || (actualLatestResearchBatch === 'H544' && (memberRosterRegister.date_evidence.length === 3676 || (actualLatestResearchBatch === 'H545' && memberRosterRegister.date_evidence.length === 3685)))",
  "memberRosterRegister.date_evidence.length === 3673 || (actualLatestResearchBatch === 'H544' && memberRosterRegister.date_evidence.length === 3676) || (actualLatestResearchBatch === 'H545' && memberRosterRegister.date_evidence.length === 3685)"
);
validator = validator.replaceAll(
  "memberRosterRegister.date_evidence.length===3673||(actualLatestResearchBatch==='H544'&&(memberRosterRegister.date_evidence.length===3676||(actualLatestResearchBatch==='H545'&&memberRosterRegister.date_evidence.length===3685)))",
  "memberRosterRegister.date_evidence.length===3673||(actualLatestResearchBatch==='H544'&&memberRosterRegister.date_evidence.length===3676)||(actualLatestResearchBatch==='H545'&&memberRosterRegister.date_evidence.length===3685)"
);
validator = validator.replaceAll(
  "memberEvents.length === 5561 || (actualLatestResearchBatch === 'H544' && (memberEvents.length === 5564 || (actualLatestResearchBatch === 'H545' && memberEvents.length === 5567)))",
  "memberEvents.length === 5561 || (actualLatestResearchBatch === 'H544' && memberEvents.length === 5564) || (actualLatestResearchBatch === 'H545' && memberEvents.length === 5567)"
);
validator = validator.replaceAll(
  "memberEvents.length===5561||(actualLatestResearchBatch==='H544'&&(memberEvents.length===5564||(actualLatestResearchBatch==='H545'&&memberEvents.length===5567)))",
  "memberEvents.length===5561||(actualLatestResearchBatch==='H544'&&memberEvents.length===5564)||(actualLatestResearchBatch==='H545'&&memberEvents.length===5567)"
);

const h545Check = `
check('H545 records the first Chocolove live-house tour and its reported Nov 25 triple-live day', () => {
  const source = sources.find((row) => row.id === 'AKB15-S2135');
  const claim = claims.find((row) => row.id === 'AKB15-C2250');
  const event = groupEvents.find((row) => row.id === 'akb-chocolove-first-live-house-tour-2007-11-23-25');
  const memberRows = memberEvents.filter((row) => row.topic_group === '2007_chocolove_november_live_house_tour');
  const dateFacts = memberRosterRegister.date_evidence.filter((row) => row.topic_group === '2007_chocolove_november_live_house_tour');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H545');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-chocolove-first-live-house-tour-h545.md'), 'utf8');
  const names = ['秋元才加', '中西里菜', '宮澤佐江'];
  const ids = ['akb-person:b264a34e48ed', 'akb-person:34c54e5ca901', 'akb-person:6e30a19da54e'];
  requireValue(source?.url === 'https://news.livedoor.com/article/detail/3404221/' && source?.published_at === '2007-11-26T22:30:00+09:00' && source?.observed_via.includes('11:00 at Nagoya Imaike Tiny 7') && source?.observed_via.includes('17:00 at Musashi Institute of Technology Setagaya campus school festival') && source?.observed_via.includes('20:00 at Takadanobaba CLUB PHASE'), 'H545 must retain the directly opened and timestamped report and its three-stop final-day sequence.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2135' && claim?.event_date === '2007-11-23/2007-11-25' && claim?.claim.includes('approximately 300 people') && claim?.claim.includes('not an audited headcount') && claim?.claim.includes('planned for Dec 26'), 'H545 claim must bound the final-show audience estimate and keep the DVD as an announced plan.');
  requireValue(event?.event_date === '2007-11-23/2007-11-25' && event?.member_names_ja.join('|') === names.join('|') && event?.venue.includes('福岡BEAT STATION') && event?.venue.includes('大阪SUNHALL') && event?.venue.includes('今池Tiny 7') && event?.venue.includes('高田馬場CLUB PHASE') && event?.actual_attendance.includes('about 300') && event?.playability.startsWith('research_only;') && event?.narrative_design_candidate?.implementation_status === 'not_implemented_research_only', 'H545 event must preserve the reported route and keep story design research-only.');
  requireValue(memberRows.length === 3 && memberRows.map((row) => row.member_name_ja).join('|') === names.join('|') && memberRows.every((row) => row.member_year_counted === true && row.event_date === '2007-11-23/2007-11-25' && row.source_ids.join('|') === 'AKB15-S2135' && row.claim_ids.join('|') === 'AKB15-C2250'), 'H545 must count one shared tour topic for the three named members.');
  const expectedDateKeys = ids.flatMap((id) => ['2007-11-23', '2007-11-24', '2007-11-25'].map((date) => id + '|' + date));
  const actualDateKeys = dateFacts.map((row) => row.member_id + '|' + row.date_value);
  requireValue(dateFacts.length === 9 && expectedDateKeys.every((key) => actualDateKeys.includes(key)) && dateFacts.every((row) => row.source_ids.includes('AKB15-S2135')), 'H545 must record three independently dated tour-presence points for each named member.');
  const expectedCounts = [8, 7, 10];
  for (let index = 0; index < ids.length; index += 1) {
    const identity = coverageRaw.members.find((row) => row.id === ids[index]);
    const year = coverageRaw.member_years.find((row) => row.member_id === ids[index] && row.year === 2007);
    requireValue(identity?.membership_intervals_verified.filter((row) => ['2007-11-23', '2007-11-24', '2007-11-25'].includes(row.activity_presence_at) && row.source_ids.includes('AKB15-S2135')).length === 3 && year?.counted_topic_count === expectedCounts[index] && year?.counted_topic_ids.includes('2007_chocolove_november_live_house_tour') && identity?.event_count_by_verified_year?.['2007'] === year?.counted_topic_count, 'H545 identity/member-year path mismatch for ' + names[index]);
  }
  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && memberRosterRegister.date_evidence.length === 3685, 'H545 must add no identities/member-years and preserve the unknown denominator.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2250' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('同一個member-year topic'), 'H545 matrix/report must remain a research-only gap and keep the triple-live in one annual topic.');
  requireValue(sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && researchSummary.h545_sources_added === 1 && researchSummary.h545_claims_added === 1 && researchSummary.h545_group_events_added === 1 && researchSummary.h545_member_event_candidates_added === 3 && researchSummary.h545_shared_member_topic_rows_added === 3 && researchSummary.h545_new_member_years_added === 0 && researchSummary.h545_date_evidence_facts_added === 9 && researchSummary.h545_identity_records_added === 0 && researchSummary.h545_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H545 totals and frozen runtime/save/replay boundary must match.');
});
`;
const marker = '\nconst result = {\n';
validator = replaceOnce(validator, marker, `${h545Check}${marker}`, 'Validator result marker');
validator = replaceOnce(validator, 'summary.h544_validation_scope = result.scope;', 'summary.h544_validation_scope = result.scope;\nsummary.h545_validated = result.failed === 0;\nsummary.h545_validation_passed = result.passed;\nsummary.h545_validation_failed = result.failed;\nsummary.h545_validation_scope = result.scope;', 'Validation summary update');
writeFileSync(validatorPath, validator, 'utf8');
console.log('H545 designated-validator check added; H538-H544 cumulative checkpoints remain compatible with H545 totals.');
