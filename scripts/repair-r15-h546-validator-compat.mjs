import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const baseline = resolve(root, 'output/r15/backups/H546-2026-11-19-preapply/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (source, before, after, label) => {
  const count = source.split(before).length - 1;
  ensure(count === 1, `${label}: expected one anchor, found ${count}.`);
  return source.replace(before, after);
};
ensure(existsSync(baseline), 'H546 pre-apply validator baseline is missing.');
let validator = readFileSync(baseline, 'utf8');
ensure(!validator.includes("check('H546 records the 2007 Shibuya fashion-show report"), 'H546 check already exists in baseline.');

const mapping = "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544', 'H545'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
validator = replaceOnce(validator, mapping, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544', 'H545', 'H546'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;", 'Historical baseline mapping');

const h545CumulativePattern = /^(\s*)const h545Cumulative = actualLatestResearchBatch === 'H545' && [^\n]+;$/gm;
const h545CumulativeMatches = [...validator.matchAll(h545CumulativePattern)];
ensure(h545CumulativeMatches.length === 4, `Expected four H545 cumulative anchors, found ${h545CumulativeMatches.length}.`);
validator = validator.replace(h545CumulativePattern, (line, indent) => `${line}\n${indent}const h546Cumulative = actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && memberRosterRegister.date_evidence.length === 3686 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513;`);
validator = validator.replaceAll('|| h545Cumulative', '|| h545Cumulative || h546Cumulative');

const datedAlternatives = [
  ["(actualLatestResearchBatch === 'H545' && memberRosterRegister.date_evidence.length === 3685)", "((actualLatestResearchBatch === 'H545' && memberRosterRegister.date_evidence.length === 3685) || (actualLatestResearchBatch === 'H546' && memberRosterRegister.date_evidence.length === 3686))"],
  ["(actualLatestResearchBatch==='H545'&&memberRosterRegister.date_evidence.length===3685)", "((actualLatestResearchBatch==='H545'&&memberRosterRegister.date_evidence.length===3685)||(actualLatestResearchBatch==='H546'&&memberRosterRegister.date_evidence.length===3686))"],
  ["(actualLatestResearchBatch === 'H545' && memberEvents.length === 5567)", "((actualLatestResearchBatch === 'H545' && memberEvents.length === 5567) || (actualLatestResearchBatch === 'H546' && memberEvents.length === 5568))"],
  ["(actualLatestResearchBatch==='H545'&&memberEvents.length===5567)", "((actualLatestResearchBatch==='H545'&&memberEvents.length===5567)||(actualLatestResearchBatch==='H546'&&memberEvents.length===5568))"],
  ["(actualLatestResearchBatch === 'H545' && groupEvents.length === 1593)", "((actualLatestResearchBatch === 'H545' && groupEvents.length === 1593) || (actualLatestResearchBatch === 'H546' && groupEvents.length === 1594))"],
  ["(actualLatestResearchBatch==='H545'&&groupEvents.length===1593)", "((actualLatestResearchBatch==='H545'&&groupEvents.length===1593)||(actualLatestResearchBatch==='H546'&&groupEvents.length===1594))"],
];
for (const [before, after] of datedAlternatives) validator = validator.replaceAll(before, after);

validator = replaceOnce(validator,
  "topicCounts['宮澤佐江']===(actualLatestResearchBatch==='H544'?9:actualLatestResearchBatch==='H545'?10:8)",
  "topicCounts['宮澤佐江']===(actualLatestResearchBatch==='H544'?9:(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546')?10:8)",
  'H524 historical topic count');
validator = replaceOnce(validator,
  "expectedCount=count+(actualLatestResearchBatch==='H544'?1:actualLatestResearchBatch==='H545'?2:0)",
  "expectedCount=count+(actualLatestResearchBatch==='H544'?1:(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546')?2:0)",
  'H536 historical topic count');
validator = replaceOnce(validator,
  "expectedCount=count+(name==='中西里菜'?(actualLatestResearchBatch==='H544'?1:actualLatestResearchBatch==='H545'?2:0):0)",
  "expectedCount=count+(name==='中西里菜'?(actualLatestResearchBatch==='H544'?1:(actualLatestResearchBatch==='H545'||actualLatestResearchBatch==='H546')?2:0):0)",
  'H539 historical topic count');
validator = replaceOnce(validator,
  "(actualLatestResearchBatch === 'H544' || actualLatestResearchBatch === 'H545') && event?.member_names_ja.join('|') === '秋元才加|中西里菜|宮澤佐江'",
  "(actualLatestResearchBatch === 'H544' || actualLatestResearchBatch === 'H545' || actualLatestResearchBatch === 'H546') && event?.member_names_ja.join('|') === '秋元才加|中西里菜|宮澤佐江'",
  'H543 roster compatibility');
validator = replaceOnce(validator,
  "mayu?.counted_topic_count === 6 && mayu?.required_topic_count === 8",
  "mayu?.counted_topic_count === (actualLatestResearchBatch === 'H546' ? 7 : 6) && mayu?.required_topic_count === 8",
  'H78 later Mayu topic count');
validator = replaceOnce(validator,
  "mayu?.counted_topic_count===6&&mayu.reference_topic_count===8",
  "mayu?.counted_topic_count===(actualLatestResearchBatch==='H546'?7:6)&&mayu.reference_topic_count===8",
  'H302 later Mayu topic count');

const oldH545Totals = "  const h545Totals = actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && memberRosterRegister.date_evidence.length === 3685;";
validator = replaceOnce(validator, oldH545Totals, `${oldH545Totals}\n  const h546Totals = actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && memberRosterRegister.date_evidence.length === 3686;`, 'H543 historical totals');
validator = replaceOnce(validator, '(h543Totals || h544Totals || h545Totals)', '(h543Totals || h544Totals || h545Totals || h546Totals)', 'H543/H544/H545/H546 totals');
validator = replaceOnce(validator, "'H543/H544/H545 totals and unknown member-year denominator must match.'", "'H543/H544/H545/H546 totals and unknown member-year denominator must match.'", 'H543/H544/H545/H546 summary');

const oldH545CurrentTotals = "  const h545CurrentTotals = actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && memberRosterRegister.date_evidence.length === 3685;";
validator = replaceOnce(validator, oldH545CurrentTotals, `${oldH545CurrentTotals}\n  const h546CurrentTotals = actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && memberRosterRegister.date_evidence.length === 3686;`, 'H544 historical current totals');
validator = replaceOnce(validator, '(h544CurrentTotals || h545CurrentTotals)', '(h544CurrentTotals || h545CurrentTotals || h546CurrentTotals)', 'H544/H545/H546 current totals');
validator = replaceOnce(validator, "'H544/H545 totals and frozen runtime/save/replay boundary must match.'", "'H544/H545/H546 totals and frozen runtime/save/replay boundary must match.'", 'H544/H545/H546 summary');

const h541FinalH545 = "(actualLatestResearchBatch === 'H545' && sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512)";
validator = replaceOnce(validator, h541FinalH545, `${h541FinalH545} || (actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513)`, 'H541 historical latest totals');

const h546Check = `
check('H546 records the 2007 Shibuya fashion-show report and named 渡辺麻友 participation', () => {
  const source = sources.find((row) => row.id === 'AKB15-S2136');
  const claim = claims.find((row) => row.id === 'AKB15-C2251');
  const event = groupEvents.find((row) => row.id === 'akb-2007-tokyo-trend-fashion-meets-akb48-shibuya');
  const memberRow = memberEvents.find((row) => row.id === 'akb15-member-h546-shibuya-fashion-g3-watanabe-mayu');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H546');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-watanabe-shibuya-fashion-show-h546.md'), 'utf8');
  const identity = coverageRaw.members.find((row) => row.id === 'akb-candidate:g3-watanabe-mayu' && row.name_ja === '渡辺麻友');
  const year = coverageRaw.member_years.find((row) => row.member_id === 'akb-candidate:g3-watanabe-mayu' && row.year === 2007);
  const dateFacts = memberRosterRegister.date_evidence.filter((row) => row.topic_group === 'akb_2007_shibuya_fashion_show_watanabe_mayu');
  requireValue(source?.url === 'https://www.oricon.co.jp/news/50469/full/' && source?.published_at === '2007-12-14T06:00:00+09:00' && source?.observed_via.includes('on Thursday Dec 13, 2007') && source?.observed_via.includes('mio y and Carlife'), 'H546 must retain the directly opened timestamped ORICON report and its bounded event metadata.');
  requireValue(claim?.source_ids.join('|') === 'AKB15-S2136' && claim?.event_date === '2007-12-13' && claim?.claim.includes('full AKB48 participant roster') && claim?.claim.includes('personal fan attendance'), 'H546 claim must keep cast and audience-access unknowns explicit.');
  requireValue(event?.event_date === '2007-12-13' && event?.member_names_ja.join('|') === '渡辺麻友' && event?.venue.includes('渋谷') && event?.venue.includes('exact venue not stated') && event?.playability.startsWith('research_only;') && event?.narrative_design_candidate?.implementation_status === 'not_implemented_research_only', 'H546 event must name only the source-identified participant and remain research-only.');
  requireValue(memberRow?.member_year_counted === true && memberRow?.event_date === '2007-12-13' && memberRow?.source_ids.join('|') === 'AKB15-S2136' && memberRow?.claim_ids.join('|') === 'AKB15-C2251' && memberRow?.scope_note.includes('not a complete participant roster'), 'H546 must add exactly one named member topic without inferring a full cast.');
  requireValue(identity?.cohort_memberships?.some((row) => row.cohort_label === '3期') && year?.counted_topic_count === 7 && year?.counted_topic_ids.includes('akb_2007_shibuya_fashion_show_watanabe_mayu') && identity?.event_count_by_verified_year?.['2007'] === year?.counted_topic_count && identity?.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-12-13' && row.source_ids.includes('AKB15-S2136')), 'H546 must update the canonical 3期 member-year path with one point-presence topic only.');
  requireValue(dateFacts.length === 1 && dateFacts[0]?.member_id === 'akb-candidate:g3-watanabe-mayu' && dateFacts[0]?.date_value === '2007-12-13' && dateFacts[0]?.source_ids.includes('AKB15-S2136') && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null, 'H546 must add one date fact without adding identities/member-years or claiming a complete denominator.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2251' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only'), 'H546 matrix/report must remain a research-only gap.');
  requireValue(sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513 && researchSummary.h546_sources_added === 1 && researchSummary.h546_claims_added === 1 && researchSummary.h546_group_events_added === 1 && researchSummary.h546_member_event_candidates_added === 1 && researchSummary.h546_shared_member_topic_rows_added === 1 && researchSummary.h546_new_member_years_added === 0 && researchSummary.h546_date_evidence_facts_added === 1 && researchSummary.h546_identity_records_added === 0 && researchSummary.h546_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H546 totals and frozen runtime/save/replay boundary must match.');
});
`;
const marker = '\nconst result = {\n';
validator = replaceOnce(validator, marker, `${h546Check}${marker}`, 'Validator result marker');
validator = replaceOnce(validator,
  "coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && memberRosterRegister.date_evidence.length === 3685, 'H545 must add no identities/member-years and preserve the unknown denominator.'",
  "coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && (memberRosterRegister.date_evidence.length === 3685 || (actualLatestResearchBatch === 'H546' && memberRosterRegister.date_evidence.length === 3686)), 'H545 must add no identities/member-years and preserve the unknown denominator.'",
  'H545 denominator/date compatibility');
validator = replaceOnce(validator,
  "requireValue(sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512 && researchSummary.h545_sources_added === 1",
  "requireValue(((sources.length === 2131 && claims.length === 2242 && groupEvents.length === 1593 && memberEvents.length === 5567 && historyMatrix.counts.rows === 530 && historyMatrix.counts.checks === 529 && historyMatrix.counts.gap === 512) || (actualLatestResearchBatch === 'H546' && sources.length === 2132 && claims.length === 2243 && groupEvents.length === 1594 && memberEvents.length === 5568 && historyMatrix.counts.rows === 531 && historyMatrix.counts.checks === 530 && historyMatrix.counts.gap === 513)) && researchSummary.h545_sources_added === 1",
  'H545 current total compatibility');
validator = replaceOnce(validator, 'summary.h545_validation_scope = result.scope;', 'summary.h545_validation_scope = result.scope;\nsummary.h546_validated = result.failed === 0;\nsummary.h546_validation_passed = result.passed;\nsummary.h546_validation_failed = result.failed;\nsummary.h546_validation_scope = result.scope;', 'Validation summary update');
writeFileSync(validatorPath, validator, 'utf8');
console.log('H546 designated-validator check added; H538-H545 historical and cumulative checkpoints retained.');
