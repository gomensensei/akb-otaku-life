import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const path = 'data/research/2026-10-25-member-chronology/staged-members.json';
const rows = JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const targets = new Set(['内田眞由美', '大家志津香']);
const reconciled = [];

for (const name of targets) {
  const person = rows.find((row) => row.name_ja === name);
  if (!person || person.cohort_memberships?.length !== 1) throw new Error(`Expected one canonical cohort path for ${name}`);
  const membership = person.cohort_memberships[0];
  const topYears = [...(person.membership_years_verified ?? [])].sort((a, b) => a - b);
  const pathYears = [...(membership.membership_years_verified ?? [])].sort((a, b) => a - b);
  const missingYears = topYears.filter((year) => !pathYears.includes(year));
  if (missingYears.length !== 1 || missingYears[0] !== 2010) {
    if (!missingYears.length && JSON.stringify(topYears) === JSON.stringify(pathYears)) continue;
    throw new Error(`${name} expected only the source-backed 2010 path slice missing; top=${topYears}; path=${pathYears}`);
  }
  const sliceIntervals = (person.membership_intervals_verified ?? []).filter((interval) =>
    interval.activity_presence_at?.startsWith('2010-') && interval.source_ids?.length);
  const availableYears = new Set(sliceIntervals.map((interval) => Number(interval.activity_presence_at.slice(0, 4))));
  if (!availableYears.has(2010)) throw new Error(`${name} has no sourced date-specific 2010 interval to sync`);
  const knownPresence = new Set(membership.membership_intervals_verified.map((interval) => interval.activity_presence_at));
  membership.membership_intervals_verified = [
    ...membership.membership_intervals_verified,
    ...sliceIntervals.filter((interval) => !knownPresence.has(interval.activity_presence_at)),
  ];
  membership.membership_years_verified = [...new Set([...pathYears, ...missingYears])].sort((a, b) => a - b);
  membership.source_ids = [...new Set([...(membership.source_ids ?? []), ...sliceIntervals.flatMap((interval) => interval.source_ids)])];
  membership.verification_status = [...new Set([
    ...(Array.isArray(membership.verification_status) ? membership.verification_status : [membership.verification_status].filter(Boolean)),
    'The canonical single-cohort record also contains sourced 2010 date-specific public-performance presence; this adds only the 2010 year to this cohort path and does not establish a continuous interval.',
  ])];
  reconciled.push({ name_ja: name, cohort_label: membership.cohort_label, years_added_to_path: missingYears, intervals_added: sliceIntervals.map((interval) => interval.activity_presence_at) });
}

if (reconciled.length) writeFileSync(resolve(root, path), `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ reconciled, idempotent: reconciled.length === 0 }, null, 2));
