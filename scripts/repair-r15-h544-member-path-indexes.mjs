import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const paths = {
  memberEvents: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  staged: 'data/research/2026-10-25-member-chronology/staged-members.json',
  roster: 'data/research/2026-10-25-member-chronology/member-roster-register.json',
};
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ensure = (condition, message) => { if (!condition) throw new Error(message); };
const unique = (values) => [...new Set(values)];

const memberEvents = readJson(paths.memberEvents);
const coverage = readJson(paths.coverage);
const staged = readJson(paths.staged);
const roster = readJson(paths.roster);
const performers = [
  { name: '秋元才加', id: 'akb-person:b264a34e48ed', generation: 2, cohort: '2期' },
  { name: '中西里菜', id: 'akb-person:34c54e5ca901', generation: 1, cohort: '1期' },
  { name: '宮澤佐江', id: 'akb-person:6e30a19da54e', generation: 2, cohort: '2期' },
];
const topic = '2007_first_women_only_theater_chocolove_performance';
const sourceIds = ['AKB15-S2134', 'AKB15-S25'];
const day = '2007-06-03';
const rows = memberEvents.filter((row) => row.topic_group === topic);
ensure(rows.length === 3 && rows.every((row) => row.member_year_counted === true && row.event_date === day), 'H544 three shared member rows must already exist before path-index repair.');
ensure(coverage.members.length === 421 && coverage.member_years.length === 1304 && coverage.counts.verified_member_year_denominator === null, 'H544 identity/member-year baseline changed.');

for (const performer of performers) {
  const member = coverage.members.find((row) => row.id === performer.id && row.name_ja === performer.name);
  const year = coverage.member_years.find((row) => row.member_id === performer.id && row.year === 2007);
  const stagedMember = staged.find((row) => row.id === performer.id && row.name_ja === performer.name);
  const cohortPath = member?.cohort_memberships?.find((row) => row.cohort_label === performer.cohort);
  const memberEvent = rows.find((row) => row.member_id === performer.id);
  const coverageCohort = coverage.cohorts.find((row) => row.cohort_label === performer.cohort);
  const rosterCohort = roster.cohorts.find((row) => row.cohort_label === performer.cohort);
  ensure(member && year && stagedMember && cohortPath && memberEvent && coverageCohort && rosterCohort, `H544 canonical path is incomplete for ${performer.name}.`);
  ensure(!member.member_event_candidates.some((row) => row.topic_group === topic) && !member.membership_intervals_verified.some((row) => row.activity_presence_at === day && row.source_ids.includes('AKB15-S2134')), `H544 identity presence already indexed for ${performer.name}.`);
  ensure(year.counted_topic_ids.includes(topic) && year.counted_topic_count === (member.event_count_by_verified_year?.['2007'] ?? -1) + 1, `H544 member-year count is not aligned with the prior identity counter for ${performer.name}.`);

  const presence = {
    valid_from: null,
    valid_to: null,
    activity_presence_at: day,
    interval_type: 'date-specific public Chocolove performance reported after the June 3 event; no formal accession or continuous membership inferred',
    source_ids: sourceIds,
    verification_status: 'BARKS names this member in the completed Chocolove performance; the official June 4 post-event blog independently confirms the event occurred. This is a single-day activity point, not a continuous interval.',
    scope: 'Shared unit work on one public performance date only; no complete Team K cast, player attendance, or membership start/end date inferred.',
  };
  const statusNote = 'H544 adds one source-limited 2007-06-03 Chocolove women-only theater performance point; exact BARKS publication day and continuous membership interval remain unknown.';

  member.source_ids = unique([...(member.source_ids ?? []), ...sourceIds]);
  member.membership_intervals_verified.push(presence);
  member.membership_years_verified = unique([...(member.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  member.roster_source_status += `; ${statusNote}`;
  member.event_count_by_verified_year['2007'] = (member.event_count_by_verified_year['2007'] ?? 0) + 1;
  member.member_event_candidates.push({
    id: memberEvent.id,
    event_date: day,
    event_year: 2007,
    kind: memberEvent.kind,
    topic_group: topic,
    source_ids: memberEvent.source_ids,
    verification_status: memberEvent.verification_status,
    counted_toward_member_year_target: true,
  });
  year.interval_source_ids = unique([...(year.interval_source_ids ?? []), ...sourceIds]);
  cohortPath.source_ids = unique([...(cohortPath.source_ids ?? []), ...sourceIds]);
  cohortPath.membership_intervals_verified ??= [];
  cohortPath.membership_intervals_verified.push(presence);
  cohortPath.membership_years_verified = unique([...(cohortPath.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  cohortPath.verification_status ??= [];
  if (Array.isArray(cohortPath.verification_status)) cohortPath.verification_status.push(statusNote);
  else cohortPath.verification_status += `; ${statusNote}`;

  stagedMember.source_ids = unique([...(stagedMember.source_ids ?? []), ...sourceIds]);
  stagedMember.membership_intervals_verified ??= [];
  stagedMember.membership_intervals_verified.push(presence);
  stagedMember.membership_years_verified = unique([...(stagedMember.membership_years_verified ?? []), 2007]).sort((a, b) => a - b);
  stagedMember.verification_status += `; ${statusNote}`;

  coverageCohort.member_event_candidate_record_count += 1;
  coverageCohort.member_event_candidate_ids.push(memberEvent.id);
  rosterCohort.roster_source_ids = unique([...(rosterCohort.roster_source_ids ?? []), ...sourceIds]);
  rosterCohort.date_specific_presence_fact_count += 1;
}

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.length - coverage.counts.member_years_meeting_assigned_topic_target;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.counts.verified_member_year_denominator = null;
coverage.updated_at = '2026-11-19';

roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.known_date_presence_member_year_records = coverage.member_years.length;
roster.counts.date_specific_presence_fact_count = roster.date_evidence.filter((row) => row.fact_type === 'date_specific_public_activity_presence').length;
roster.counts.full_member_year_denominator = null;
roster.counts.full_roster_denominator = null;
roster.updated_at = '2026-11-19';
for (const cohort of roster.cohorts) {
  cohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === cohort.cohort_label || row.cohort_labels?.includes(cohort.cohort_label)).length;
}

writeJson(paths.coverage, coverage);
writeJson(paths.staged, staged);
writeJson(paths.roster, roster);
console.log(JSON.stringify({ batch: 'H544-path-index-repair', members: performers.map((row) => row.name), memberCandidates: memberEvents.length, dateFacts: roster.date_evidence.length, identityDenominator: coverage.counts.verified_member_year_denominator }));
