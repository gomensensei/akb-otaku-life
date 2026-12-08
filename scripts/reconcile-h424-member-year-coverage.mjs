import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H424-2026-11-17-preapply/';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const summaryPath = 'output/r15-summary.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const unique = (rows, key = (row) => JSON.stringify(row)) => [...new Map(rows.map((row) => [key(row), row])).values()];
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(backup + 'data__research__2026-10-25-member-chronology__member-year-coverage.json');
const regenerated = read(coveragePath);
const summary = read(backup + 'output__r15-summary.json');
const appliedSummary = read(summaryPath);
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const staged = read('data/research/2026-10-25-member-chronology/staged-members.json');
const names = ['入山杏奈','佐々木優佳里','横山由依','峯岸みなみ','向井地美音','武藤十夢','茂木忍','柏木由紀','加藤玲奈','岩立沙穂','岡田奈々','川本紗矢','小嶋真子','込山榛香','高橋朱里','倉野尾成美'];
const prefix = 'akb15-member-h424-thumbnail-first-party-stage-2017-';
const rows = memberEvents.filter((row) => row.id.startsWith(prefix));
requireValue(coverage.counts.known_verified_member_year_records === 1070
  && coverage.member_years.length === 1070
  && regenerated.counts.known_verified_member_year_records === 1004
  && rows.length === 16,
  'Expected the preserved H423 1,070-year manifest, the 1,004-row rebuild drift, and all sixteen H424 source rows.');

const countedById = new Map(coverage.members.map((person) => [person.id, person]));
const generatedById = new Map(regenerated.members.map((person) => [person.id, person]));
const stagedById = new Map(staged.map((person) => [person.id, person]));
const memberYearByKey = new Map(coverage.member_years.map((row) => [`${row.member_id}@${row.year}`, row]));
const cohortByLabel = new Map(coverage.cohorts.map((cohort) => [cohort.cohort_label, cohort]));
const newYearIds = new Set();
let addedYearCount = 0;

for (const event of rows) {
  requireValue(names.includes(event.member_name_ja) && event.event_date === '2017-05-12' && event.member_year_counted === true,
    `Unexpected H424 member row ${event.id}`);
  const existing = countedById.get(event.member_id);
  const generated = generatedById.get(event.member_id);
  const stage = stagedById.get(event.member_id);
  const candidate = generated?.member_event_candidates?.find((item) => item.id === event.id);
  const freshYear = regenerated.member_years.find((item) => item.member_id === event.member_id && item.year === 2017);
  requireValue(existing && generated && stage && candidate && freshYear?.counted_topic_ids?.includes(event.topic_group),
    `Missing generated identity, event candidate or 2017 row for ${event.member_name_ja}`);

  existing.source_ids = [...new Set([...(existing.source_ids ?? []), ...event.source_ids])];
  existing.membership_years_verified = [...new Set([...(existing.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
  const dateInterval = generated.membership_intervals_verified?.find((item) => item.activity_presence_at === '2017-05-12'
    && item.source_ids?.includes('AKB15-S1701') && item.source_ids?.includes('AKB15-S1702'));
  requireValue(dateInterval, `Missing exact-date activity interval for ${event.member_name_ja}`);
  existing.membership_intervals_verified = unique([...(existing.membership_intervals_verified ?? []), dateInterval]);
  existing.member_event_candidates = unique([...(existing.member_event_candidates ?? []), candidate], (item) => item.id);

  const cohortLabel = stage.cohort;
  const memberPath = existing.cohort_memberships?.find((path) => path.cohort_label === cohortLabel);
  if (memberPath) {
    memberPath.membership_years_verified = [...new Set([...(memberPath.membership_years_verified ?? []), 2017])].sort((a, b) => a - b);
    memberPath.membership_intervals_verified = unique([...(memberPath.membership_intervals_verified ?? []), dateInterval]);
  }

  const key = `${event.member_id}@2017`;
  const oldYear = memberYearByKey.get(key);
  if (!oldYear) addedYearCount++;
  const mergedTopics = [...new Set([...(oldYear?.counted_topic_ids ?? []), ...(freshYear.counted_topic_ids ?? []), event.topic_group])];
  const required = freshYear.required_topic_count ?? oldYear?.required_topic_count ?? 2;
  const mergedYear = {
    ...(oldYear ?? {}), ...freshYear,
    interval_source_ids: [...new Set([...(oldYear?.interval_source_ids ?? []), ...(freshYear.interval_source_ids ?? []), ...event.source_ids])],
    counted_topic_ids: mergedTopics,
    counted_topic_count: mergedTopics.length,
    cohort_labels: [...new Set([...(oldYear?.cohort_labels ?? []), ...(freshYear.cohort_labels ?? []), cohortLabel])],
    coverage_status: mergedTopics.length >= 2 ? 'meets_minimum_topic_target' : 'below_minimum_no_forced_followup',
    assigned_target_status: mergedTopics.length >= required ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search',
  };
  memberYearByKey.set(key, mergedYear);
  const cohort = cohortByLabel.get(cohortLabel);
  requireValue(cohort, `Missing canonical cohort index for ${cohortLabel}`);
  cohort.member_year_record_ids = [...new Set([...(cohort.member_year_record_ids ?? []), key])];
  if (!oldYear) cohort.known_verified_member_year_count++;
  const candidateAdded = !cohort.member_event_candidate_ids.includes(event.id);
  cohort.member_event_candidate_ids = [...new Set([...cohort.member_event_candidate_ids, event.id])];
  if (candidateAdded) cohort.member_event_candidate_record_count++;
  newYearIds.add(key);
}

coverage.member_years = [...memberYearByKey.values()].sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
coverage.counts.source_member_event_candidate_rows = memberEvents.length;
coverage.counts.known_verified_member_year_records = coverage.member_years.length;
coverage.counts.verified_member_year_denominator = null;
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status !== 'meets_assigned_topic_target').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
coverage.updated_at = '2026-11-17';
requireValue(coverage.counts.known_verified_member_year_records === 1083 && newYearIds.size === 16 && addedYearCount === 13,
  'H424 must preserve 1,070 baseline years and add only thirteen previously absent 2017 member-years.');

summary.sources = appliedSummary.sources;
summary.claims = appliedSummary.claims;
summary.group_event_research_rows = appliedSummary.group_event_research_rows;
summary.member_event_candidates = memberEvents.length;
summary.history_matrix_rows = appliedSummary.history_matrix_rows;
summary.history_matrix_checks = appliedSummary.history_matrix_checks;
summary.history_matrix_gaps = appliedSummary.history_matrix_gaps;
summary.member_date_evidence_facts = appliedSummary.member_date_evidence_facts;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.source_member_event_candidate_rows = memberEvents.length;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_year_coverage.member_years_with_at_least_two_topics_legacy_baseline = coverage.counts.member_years_with_at_least_two_topics_legacy_baseline;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;
for (const [key, value] of Object.entries(appliedSummary)) {
  if (key.startsWith('latest_') || key.startsWith('h424_')) summary[key] = value;
}

write(coveragePath, coverage);
write(summaryPath, summary);
console.log(JSON.stringify({ batch: 'H424 coverage reconciliation', preserved_baseline_member_years: 1070, h424_members: rows.length, added_member_years: addedYearCount, final_member_years: coverage.member_years.length, denominator: null, generator_drift_preserved_outside_this_batch: 66 }, null, 2));
