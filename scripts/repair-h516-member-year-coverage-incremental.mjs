import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupPath = 'output/r15/backups/H516-2026-11-19-preapply/data__research__2026-10-25-member-chronology__member-year-coverage.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const eventsPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const overridesPath = 'data/research/2026-10-25-member-chronology/member-year-evidence-overrides.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const previous = read(backupPath);
const rebuilt = read(coveragePath);
const memberEvents = read(eventsPath);
const overrides = read(overridesPath);
const topicGroup = '2007_autumn_school_festival_tokyo_shared_public_work';
const eventId = 'akb-2007-autumn-school-festival-tokyo';
const batch = memberEvents.filter((row) => row.topic_group === topicGroup);
if (previous.members.length !== 421 || previous.member_years.length !== 1298 || batch.length !== 22 || new Set(batch.map((row) => row.member_id)).size !== 22) {
  throw new Error('Pre-H516 coverage or the 22-member H516 batch does not match the frozen baseline.');
}

const coverage = structuredClone(previous);
coverage.updated_at = rebuilt.updated_at;
const memberById = new Map(coverage.members.map((member) => [member.id, member]));
const rebuiltMemberById = new Map(rebuilt.members.map((member) => [member.id, member]));
const yearById = new Map(coverage.member_years.map((row) => [row.id, row]));
const rebuiltYearById = new Map(rebuilt.member_years.map((row) => [row.id, row]));
const addedYears = [];

for (const event of batch) {
  if (event.event_date !== '2007-11-03' || event.member_year_counted !== true || event.related_event_id !== eventId || !event.source_ids.includes('AKB15-S2085')) {
    throw new Error(`H516 candidate scope is not the approved single-day group event: ${event.id}`);
  }
  const member = memberById.get(event.member_id);
  const rebuiltMember = rebuiltMemberById.get(event.member_id);
  const rebuiltYear = rebuiltYearById.get(`${event.member_id}@2007`);
  if (!member || member.name_ja !== event.member_name_ja || !rebuiltMember || !rebuiltYear) throw new Error(`H516 candidate does not resolve to one pre-existing identity/year: ${event.id}`);
  const candidate = rebuiltMember.member_event_candidates.find((row) => row.topic_group === topicGroup && row.id === event.id);
  const interval = rebuiltMember.membership_intervals_verified.find((row) => row.event_id === eventId && row.activity_presence_at === '2007-11-03');
  if (!candidate || !interval || JSON.stringify(interval.source_ids) !== '["AKB15-S2085"]') throw new Error(`H516 source-scoped candidate/point-presence evidence is missing for ${event.member_name_ja}.`);

  member.member_event_candidates ??= [];
  if (!member.member_event_candidates.some((row) => row.id === candidate.id)) member.member_event_candidates.push(structuredClone(candidate));
  member.membership_intervals_verified ??= [];
  if (!member.membership_intervals_verified.some((row) => row.event_id === eventId && row.activity_presence_at === '2007-11-03')) member.membership_intervals_verified.push(structuredClone(interval));
  member.membership_years_verified = [...new Set([...(member.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
  member.coverage_status_by_year ??= {};
  member.coverage_status_by_year['2007'] = rebuiltYear.coverage_status;
  member.event_count_by_verified_year ??= {};
  member.event_count_by_verified_year['2007'] = rebuiltYear.counted_topic_count;
  if (member.source_ids?.includes('AKB15-S2085')) throw new Error(`H516 source leaked to identity-level provenance for ${member.name_ja}.`);

  const yearKey = `${event.member_id}@2007`;
  const oldYear = yearById.get(yearKey);
  if (oldYear) {
    const topicIds = [...new Set([...(oldYear.counted_topic_ids ?? []), topicGroup])];
    Object.assign(oldYear, {
      counted_topic_ids: topicIds,
      counted_topic_count: topicIds.length,
      interval_source_ids: [...new Set([...(oldYear.interval_source_ids ?? []), 'AKB15-S2085'])],
      coverage_status: rebuiltYear.coverage_status,
      assigned_target_status: rebuiltYear.assigned_target_status,
      reference_topic_count: rebuiltYear.reference_topic_count,
    });
  } else {
    const newYear = structuredClone(rebuiltYear);
    if (newYear.counted_topic_ids.length !== 1 || newYear.counted_topic_ids[0] !== topicGroup || newYear.interval_source_ids.length !== 1 || newYear.interval_source_ids[0] !== 'AKB15-S2085') throw new Error(`New H516 point-year is not isolated to this topic for ${event.member_name_ja}.`);
    coverage.member_years.push(newYear);
    yearById.set(yearKey, newYear);
    addedYears.push(newYear);
  }

  const path = member.cohort_memberships?.find((row) => row.cohort_label === event.cohort);
  const rebuiltPath = rebuiltMember.cohort_memberships?.find((row) => row.cohort_label === event.cohort);
  if (!path || !rebuiltPath) throw new Error(`H516 cohort path is missing for ${event.member_name_ja}.`);
  path.membership_years_verified = [...new Set([...(path.membership_years_verified ?? []), 2007])].sort((a, b) => a - b);
  const pathInterval = rebuiltPath.membership_intervals_verified.find((row) => row.event_id === eventId && row.activity_presence_at === '2007-11-03');
  if (!pathInterval) throw new Error(`H516 path-scoped point presence is missing for ${event.member_name_ja}.`);
  path.membership_intervals_verified ??= [];
  if (!path.membership_intervals_verified.some((row) => row.event_id === eventId && row.activity_presence_at === '2007-11-03')) path.membership_intervals_verified.push(structuredClone(pathInterval));
}

for (const row of coverage.member_years) row.cohort_labels ??= [row.cohort_label];
coverage.member_years.sort((a, b) => a.member_id.localeCompare(b.member_id) || a.year - b.year);
const cohortsByLabel = new Map(coverage.cohorts.map((cohort) => [cohort.cohort_label, cohort]));
for (const event of batch) {
  const cohort = cohortsByLabel.get(event.cohort);
  if (!cohort) throw new Error(`Missing H516 cohort row ${event.cohort}.`);
  cohort.member_event_candidate_ids ??= [];
  if (!cohort.member_event_candidate_ids.includes(event.id)) cohort.member_event_candidate_ids.push(event.id);
  cohort.member_event_candidate_record_count = cohort.member_event_candidate_ids.length;
  cohort.source_event_record_ids ??= [];
  if (!cohort.source_event_record_ids.includes(eventId)) cohort.source_event_record_ids.push(eventId);
  cohort.source_event_record_count = cohort.source_event_record_ids.length;
}
for (const year of addedYears) {
  for (const cohort of coverage.cohorts.filter((row) => row.member_ids.includes(year.member_id))) {
    cohort.member_year_record_ids ??= [];
    if (!cohort.member_year_record_ids.includes(year.id)) cohort.member_year_record_ids.push(year.id);
  }
}
for (const cohort of coverage.cohorts) cohort.known_verified_member_year_count = cohort.member_year_record_ids.length;

coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.member_years = coverage.member_years.length;
coverage.counts.preserved_source_linked_year_records = overrides.counts.preserved_member_year_slices;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;

if (coverage.members.length !== 421 || coverage.member_years.length !== 1302 || addedYears.length !== 4 || coverage.counts.member_years_meeting_assigned_topic_target !== 702 || coverage.counts.member_years_below_assigned_topic_target !== 600 || coverage.counts.member_years_with_at_least_two_topics_legacy_baseline !== 905) {
  throw new Error(`H516-only member-year merge did not reconcile: ${JSON.stringify({ identities: coverage.members.length, years: coverage.member_years.length, addedYears: addedYears.length, meets: coverage.counts.member_years_meeting_assigned_topic_target, below: coverage.counts.member_years_below_assigned_topic_target, twoPlus: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline })}`);
}
write(coveragePath, coverage);
console.log(JSON.stringify({
  canonical_identities: coverage.members.length,
  member_event_candidate_rows: memberEvents.length,
  existing_2007_member_years_updated: batch.length - addedYears.length,
  new_point_presence_member_years: addedYears.length,
  known_member_years: coverage.member_years.length,
  complete_denominator: coverage.counts.verified_member_year_denominator,
  target_status: { meets: coverage.counts.member_years_meeting_assigned_topic_target, below: coverage.counts.member_years_below_assigned_topic_target },
  two_or_more_topic_years: coverage.counts.member_years_with_at_least_two_topics_legacy_baseline,
}));
