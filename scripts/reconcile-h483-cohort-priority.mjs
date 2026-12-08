import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const paths = {
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  summary: 'output/r15-summary.json',
  priority: 'data/research/2026-10-25-akb-milestones/member-priority-tiers.json',
};
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, data) => writeFileSync(resolve(root, path), JSON.stringify(data, null, 2) + '\n', 'utf8');
const members = read(paths.members), coverage = read(paths.coverage), summary = read(paths.summary), priority = read(paths.priority);
if (summary.latest_research_batch !== 'H483' || summary.h483_validated !== false) throw new Error('Expected unapplied-to-validator H483 state.');
const generationFor = (person) => {
  const label = (person.cohort_labels ?? []).find((value) => /期$/.test(value));
  const match = label?.match(/^(\d+(?:\.\d+)?)期$/);
  if (match) return Number(match[1]);
  if ((person.cohort_labels ?? []).some((value) => /^(?:Team 8|チーム8)$/.test(value))) return 0;
  return person.generation ?? null;
};
const batchRows = members.filter((row) => row.id.startsWith('akb15-member-h483-dobbon-'));
if (batchRows.length !== 18) throw new Error(`Expected 18 H483 member rows; found ${batchRows.length}.`);
for (const row of batchRows) {
  const person = coverage.members.find((member) => member.id === row.member_id);
  if (!person) throw new Error(`Missing canonical identity for ${row.member_name_ja}.`);
  row.generation = generationFor(person);
}
for (const name of summary.latest_batch_new_member_year_names ?? []) {
  const person = coverage.members.find((member) => member.name_ja === name);
  const year = person && coverage.member_years.find((item) => item.member_id === person.id && item.year === 2024);
  if (!person || !year) throw new Error(`Missing H483 point-year for ${name}.`);
  const isKami8 = priority.historical_kami8.member_names_ja.includes(name);
  const generation = generationFor(person);
  const target = isKami8 ? 8 : (generation >= 1 && generation <= 7) || (person.cohort_labels ?? []).includes('1.5期') ? 5 : 2;
  year.generation = generation;
  year.required_topic_count = target;
  year.reference_topic_count = target;
  year.assigned_priority_groups = isKami8 ? ['historical_kami8'] : [];
  year.target_is_mandatory = false;
  year.assigned_target_status = year.counted_topic_count >= target ? 'meets_assigned_topic_target' : 'below_assigned_target_no_forced_search';
}
coverage.counts.member_years_meeting_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'meets_assigned_topic_target').length;
coverage.counts.member_years_below_assigned_topic_target = coverage.member_years.filter((row) => row.assigned_target_status === 'below_assigned_target_no_forced_search').length;
coverage.counts.member_years_with_at_least_two_topics_legacy_baseline = coverage.member_years.filter((row) => row.counted_topic_count >= 2).length;
write(paths.members, members); write(paths.coverage, coverage);
console.log(JSON.stringify({ corrected_member_rows: batchRows.length, corrected_new_years: (summary.latest_batch_new_member_year_names ?? []).length, labels: Object.fromEntries(batchRows.map((row) => [row.member_name_ja, row.generation])) }, null, 2));
