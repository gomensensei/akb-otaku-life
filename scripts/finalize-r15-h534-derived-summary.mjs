import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const validatorPath = 'scripts/validate-r15-research.mjs';
const summaryPath = 'output/r15-summary.json';
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const roster = read('data/research/2026-10-25-member-chronology/member-roster-register.json');
const summary = read(summaryPath);
if (summary.latest_research_batch !== 'H534' || summary.h534_sources_added !== 1 || summary.h534_member_event_candidates_added !== 4 || coverage.member_years.length !== 1304 || roster.date_evidence.length !== 3649) {
  throw new Error('H534 derived-summary repair requires the applied H534 corpus; inspect instead of guessing.');
}
const counts = coverage.counts;
summary.sources = read('data/research/2026-10-25-akb-milestones/sources.json').length;
summary.claims = read('data/research/2026-10-25-akb-milestones/claims.json').length;
summary.group_event_research_rows = read('data/research/2026-10-25-akb-milestones/events.json').length;
summary.member_event_candidates = read('data/research/2026-10-25-akb-milestones/member-events.json').length;
summary.known_verified_member_year_records = counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_years_meeting_assigned_topic_target = counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = counts.member_years_below_assigned_topic_target;
summary.member_years_with_at_least_two_topics_legacy_baseline = counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.known_verified_member_year_records = counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.member_year_coverage.topic_target_distribution = Object.fromEntries([2, 5, 8].map((count) => [
  'target_' + count, coverage.member_years.filter((row) => row.required_topic_count === count).length,
]));
summary.member_year_coverage.pre_2023_member_years = coverage.member_years.filter((row) => row.year < 2023).length;
summary.member_year_coverage.pre_2023_member_years_with_at_least_two_topics = coverage.member_years.filter((row) => row.year < 2023 && row.counted_topic_count >= 2).length;
summary.member_date_evidence_facts = roster.date_evidence.length;
summary.implementation.member_years_verified = counts.known_verified_member_year_records;
summary.implementation.member_years_meeting_assigned_topic_target = counts.member_years_meeting_assigned_topic_target;
summary.implementation.member_years_below_assigned_topic_target = counts.member_years_below_assigned_topic_target;
summary.implementation.member_years_with_at_least_two_topics_legacy_baseline = counts.member_years_with_at_least_two_topics_legacy_baseline;
write(summaryPath, summary);

let validator = readFileSync(resolve(root, validatorPath), 'utf8');
const exact = 'memberRosterRegister.date_evidence.length===3645';
if (validator.includes(exact)) {
  const occurrences = validator.split(exact).length - 1;
  if (occurrences !== 1) throw new Error('Expected one stale H531 exact date-fact count; found ' + occurrences + '.');
  validator = validator.replace(exact, 'memberRosterRegister.date_evidence.length>=3645');
  writeFileSync(resolve(root, validatorPath), validator, 'utf8');
} else if (!validator.includes('memberRosterRegister.date_evidence.length>=3645')) {
  throw new Error('Cannot locate H531 date-evidence cumulative assertion.');
}
console.log(JSON.stringify({ batch: 'H534', member_year_records: counts.known_verified_member_year_records,
  member_years_meeting_target: counts.member_years_meeting_assigned_topic_target,
  member_years_below_target: counts.member_years_below_assigned_topic_target,
  member_years_with_two_topics: counts.member_years_with_at_least_two_topics_legacy_baseline,
  topic_target_distribution: summary.member_year_coverage.topic_target_distribution,
  pre_2023_member_years: summary.member_year_coverage.pre_2023_member_years,
  date_evidence: roster.date_evidence.length, validator_h531_date_check: 'cumulative minimum' }, null, 2));
