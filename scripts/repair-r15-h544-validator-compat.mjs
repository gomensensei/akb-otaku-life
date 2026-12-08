import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const backup = resolve(root, 'output/r15/backups/H544-2026-11-19-preapply-retry2/scripts/validate-r15-research.mjs');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const replaceOnce = (source, before, after, label) => {
  const count = source.split(before).length - 1;
  ensure(count === 1, `${label}: expected one anchor, found ${count}.`);
  return source.replace(before, after);
};
ensure(existsSync(backup), 'H544 pre-apply validator baseline is missing.');
let validator = readFileSync(backup, 'utf8');
ensure(!validator.includes("check('H544 records the as-run Chocolove performance"), 'H544 validator check already exists in the baseline.');

const mapping = "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;";
validator = replaceOnce(validator, mapping, "const latestResearchBatch = ['H538', 'H539', 'H540', 'H541', 'H542', 'H543', 'H544'].includes(actualLatestResearchBatch) ? 'H537' : actualLatestResearchBatch;", 'Historical baseline mapping');

const h543Pattern = /^(\s*)const h543Cumulative = actualLatestResearchBatch === 'H543' && sources\.length === 2129 && claims\.length === 2240 && groupEvents\.length === 1592 && memberEvents\.length === 5561 && memberRosterRegister\.date_evidence\.length === 3673 && historyMatrix\.counts\.rows === 528 && historyMatrix\.counts\.checks === 527 && historyMatrix\.counts\.gap === 510;$/gm;
const h543Matches = [...validator.matchAll(h543Pattern)];
ensure(h543Matches.length === 4, `Expected four H543 cumulative anchors, found ${h543Matches.length}.`);
validator = validator.replace(h543Pattern, (line, indent) => `${line}\n${indent}const h544Cumulative = actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && memberRosterRegister.date_evidence.length === 3676 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511;`);
validator = validator.replaceAll('|| h543Cumulative', '|| h543Cumulative || h544Cumulative');

const h541H543 = "|| (actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510))";
validator = replaceOnce(validator, h541H543, `${h541H543.slice(0, -1)} || (actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511))`, 'H541 cumulative branch');

validator = replaceOnce(validator,
  "for(const [id,count,name] of [['akb-person:34c54e5ca901',5,'中西里菜'],['akb-person:b264a34e48ed',6,'秋元才加'],['akb-person:6e30a19da54e',8,'宮澤佐江']]){const m=coverageRaw.members.find(x=>x.id===id),y=coverageRaw.member_years.find(x=>x.member_id===id&&x.year===2007);requireValue(m?.membership_intervals_verified.some(i=>i.activity_presence_at==='2007-04-01'&&i.source_ids.includes('AKB15-S2126'))&&y?.counted_topic_count===count&&y?.counted_topic_ids.includes('2007_spring_tour_osaka_finale_chocolove_reveal'),'H536 member-year topic/presence missing for '+name);}",
  "for(const [id,count,name] of [['akb-person:34c54e5ca901',5,'中西里菜'],['akb-person:b264a34e48ed',6,'秋元才加'],['akb-person:6e30a19da54e',8,'宮澤佐江']]){const m=coverageRaw.members.find(x=>x.id===id),y=coverageRaw.member_years.find(x=>x.member_id===id&&x.year===2007),expectedCount=count+(actualLatestResearchBatch==='H544'?1:0);requireValue(m?.membership_intervals_verified.some(i=>i.activity_presence_at==='2007-04-01'&&i.source_ids.includes('AKB15-S2126'))&&y?.counted_topic_count===expectedCount&&y?.counted_topic_ids.includes('2007_spring_tour_osaka_finale_chocolove_reveal'),'H536 member-year topic/presence missing for '+name);}",
  'H536 topic-count compatibility');

validator = replaceOnce(validator,
  "for(const [name,count] of [['中西里菜',5],['柏木由紀',4],['平嶋夏海',5]]){const member=coverageRaw.members.find(x=>x.name_ja===name),year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007);requireValue(year?.counted_topic_count===count&&year?.counted_topic_ids.includes('2007_bingo_single_selection_roster')&&member?.membership_intervals_verified.some(i=>i.activity_presence_at==='2007-07-17'&&i.source_ids.includes('AKB15-S2127')),'H539 member-year topic/presence missing for '+name);}",
  "for(const [name,count] of [['中西里菜',5],['柏木由紀',4],['平嶋夏海',5]]){const member=coverageRaw.members.find(x=>x.name_ja===name),year=coverageRaw.member_years.find(x=>x.member_id===member?.id&&x.year===2007),expectedCount=count+(actualLatestResearchBatch==='H544'&&name==='中西里菜'?1:0);requireValue(year?.counted_topic_count===expectedCount&&year?.counted_topic_ids.includes('2007_bingo_single_selection_roster')&&member?.membership_intervals_verified.some(i=>i.activity_presence_at==='2007-07-17'&&i.source_ids.includes('AKB15-S2127')),'H539 member-year topic/presence missing for '+name);}",
  'H539 topic-count compatibility');
validator = replaceOnce(validator, "topicCounts['宮澤佐江']===8", "topicCounts['宮澤佐江']===(actualLatestResearchBatch==='H544'?9:8)", 'H524 historical member-year topic count');

const h543EventAnchor = "event?.event_date === '2007-06-03' && event?.member_names_ja.length === 0 && event?.event_access?.application?.opening.includes('unknown')";
validator = replaceOnce(validator, h543EventAnchor, "event?.event_date === '2007-06-03' && (actualLatestResearchBatch === 'H543' ? event?.member_names_ja.length === 0 : actualLatestResearchBatch === 'H544' && event?.member_names_ja.join('|') === '秋元才加|中西里菜|宮澤佐江') && event?.event_access?.application?.opening.includes('unknown')", 'H543/H544 event roster compatibility');

const h543TotalsLine = "  requireValue(actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510 && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && memberRosterRegister.date_evidence.length === 3673, 'H543 totals and unknown member-year denominator must match.');";
const h543TotalsReplacement = `  const h543Totals = actualLatestResearchBatch === 'H543' && sources.length === 2129 && claims.length === 2240 && groupEvents.length === 1592 && memberEvents.length === 5561 && historyMatrix.counts.rows === 528 && historyMatrix.counts.checks === 527 && historyMatrix.counts.gap === 510 && memberRosterRegister.date_evidence.length === 3673;
  const h544Totals = actualLatestResearchBatch === 'H544' && sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511 && memberRosterRegister.date_evidence.length === 3676;
  requireValue((h543Totals || h544Totals) && coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null, 'H543/H544 totals and unknown member-year denominator must match.');`;
validator = replaceOnce(validator, h543TotalsLine, h543TotalsReplacement, 'H543 cumulative total check');
validator = validator.replaceAll('memberRosterRegister.date_evidence.length === 3673', "(memberRosterRegister.date_evidence.length === 3673 || (actualLatestResearchBatch === 'H544' && memberRosterRegister.date_evidence.length === 3676))");
validator = validator.replaceAll('memberRosterRegister.date_evidence.length===3673', "(memberRosterRegister.date_evidence.length===3673||(actualLatestResearchBatch==='H544'&&memberRosterRegister.date_evidence.length===3676))");
validator = validator.replaceAll('memberEvents.length === 5561', "(memberEvents.length === 5561 || (actualLatestResearchBatch === 'H544' && memberEvents.length === 5564))");
validator = validator.replaceAll('memberEvents.length===5561', "(memberEvents.length===5561||(actualLatestResearchBatch==='H544'&&memberEvents.length===5564))");

const h544Check = `
check('H544 records the as-run Chocolove performance without inferring the full Team K roster or an attendance census', () => {
  const source = sources.find((row) => row.id === 'AKB15-S2134');
  const official = sources.find((row) => row.id === 'AKB15-S25');
  const claim = claims.find((row) => row.id === 'AKB15-C2249');
  const event = groupEvents.find((row) => row.id === 'akb-women-only-theater-performance-2007-06-03');
  const memberRows = memberEvents.filter((row) => row.topic_group === '2007_first_women_only_theater_chocolove_performance');
  const dateFacts = memberRosterRegister.date_evidence.filter((row) => row.topic_group === '2007_first_women_only_theater_chocolove_performance');
  const matrixRow = historyMatrix.rows.find((row) => row.id === 'H544');
  const report = readFileSync(resolve(root, 'docs/research/akb-2007-women-only-chocolove-as-run-h544.md'), 'utf8');
  const names = ['秋元才加', '中西里菜', '宮澤佐江'];
  const ids = ['akb-person:b264a34e48ed', 'akb-person:34c54e5ca901', 'akb-person:6e30a19da54e'];
  requireValue(source?.url === 'https://barks.jp/news/596545/' && source?.published_at === null && source?.publication_date_status.includes('exact publication day as unknown') && source?.observed_via.includes('300人もの女性ファン') && source?.observed_via.includes('not a verified headcount'), 'H544 must preserve the directly opened BARKS report and bound its approximate crowd wording.');
  requireValue(official?.url === 'https://ameblo.jp/akihabara48/entry-10035649869.html' && claim?.source_ids.join('|') === 'AKB15-S2134|AKB15-S25' && claim?.event_date === '2007-06-03' && claim?.claim.includes('second encore') && claim?.claim.includes('明日は明日の君が生まれる') && claim?.claim.includes('チョコレート') && claim?.claim.includes('no counting method'), 'H544 claim must separate the BARKS as-run account from the official next-day event confirmation.');
  requireValue(event?.event_date === '2007-06-03' && event?.member_names_ja.join('|') === names.join('|') && event?.member_ids.join('|') === ids.join('|') && event?.actual_attendance.includes('not a sourced counting method') && event?.playability.startsWith('research_only;') && event?.narrative_design_candidate?.as_run_report?.implementation_status === 'not_implemented_research_only', 'H544 must update only the existing women-only event with the three named Chocolove performers and keep narrative research-only.');
  requireValue(memberRows.length === 3 && memberRows.map((row) => row.member_name_ja).join('|') === names.join('|') && memberRows.every((row) => row.member_year_counted === true && row.event_date === '2007-06-03' && row.source_ids.join('|') === 'AKB15-S2134|AKB15-S25' && row.claim_ids.join('|') === 'AKB15-C2249' && row.topic_group === '2007_first_women_only_theater_chocolove_performance'), 'H544 must add one shared, counted 2007 public-work topic for exactly the three named members.');
  requireValue(dateFacts.length === 3 && dateFacts.every((row, index) => row.member_id === ids[index] && row.date_value === '2007-06-03' && row.source_ids.join('|') === 'AKB15-S2134|AKB15-S25'), 'H544 must add three source-linked date facts and no unsourced member presence.');
  for (let index = 0; index < ids.length; index += 1) {
    const identity = coverageRaw.members.find((row) => row.id === ids[index]);
    const year = coverageRaw.member_years.find((row) => row.member_id === ids[index] && row.year === 2007);
    requireValue(identity?.membership_intervals_verified.some((row) => row.activity_presence_at === '2007-06-03' && row.valid_from === null && row.valid_to === null && row.source_ids.includes('AKB15-S2134')) && year?.counted_topic_ids.includes('2007_first_women_only_theater_chocolove_performance') && identity?.event_count_by_verified_year?.['2007'] === year?.counted_topic_count, 'H544 date-point and member-year index mismatch for ' + names[index]);
  }
  requireValue(coverageRaw.members.length === 421 && coverageRaw.member_years.length === 1304 && coverageRaw.counts.verified_member_year_denominator === null && coverageRaw.counts.source_member_event_candidate_rows === memberEvents.length && memberRosterRegister.date_evidence.length === 3676, 'H544 must not add identities/member-years or claim a complete member-year denominator.');
  requireValue(matrixRow?.claim_ids.join('|') === 'AKB15-C2249' && matrixRow?.runtime_status === 'gap' && matrixRow?.runtime_verified === false && matrixRow?.partial_mechanism_verified === false && matrixRow?.tested_engine === null && report.includes('research-only') && report.includes('刊登日保持unknown'), 'H544 matrix/report must remain research-only with the report publication date unknown.');
  requireValue(sources.length === 2130 && claims.length === 2241 && groupEvents.length === 1592 && memberEvents.length === 5564 && historyMatrix.counts.rows === 529 && historyMatrix.counts.checks === 528 && historyMatrix.counts.gap === 511 && researchSummary.h544_sources_added === 1 && researchSummary.h544_sources_reused === 1 && researchSummary.h544_claims_added === 1 && researchSummary.h544_group_events_added === 0 && researchSummary.h544_group_events_updated === 1 && researchSummary.h544_member_event_candidates_added === 3 && researchSummary.h544_shared_member_topic_rows_added === 3 && researchSummary.h544_new_member_years_added === 0 && researchSummary.h544_date_evidence_facts_added === 3 && researchSummary.h544_identity_records_added === 0 && researchSummary.h544_runtime_changed === false && researchSummary.latest_batch_runtime_changed === false && historyMatrix.counts.runtime_verified_contracts === 0, 'H544 totals and frozen runtime/save/replay boundary must match.');
});
`;
const marker = '\nconst result = {\n';
validator = replaceOnce(validator, marker, `${h544Check}${marker}`, 'Validator result marker');
validator = replaceOnce(validator, 'summary.h543_validation_scope = result.scope;', 'summary.h543_validation_scope = result.scope;\nsummary.h544_validated = result.failed === 0;\nsummary.h544_validation_passed = result.passed;\nsummary.h544_validation_failed = result.failed;\nsummary.h544_validation_scope = result.scope;', 'Validation summary update');
writeFileSync(validatorPath, validator, 'utf8');
console.log('H544 designated-validator checks added; H538-H543 cumulative checkpoints remain compatible with H544 totals.');
