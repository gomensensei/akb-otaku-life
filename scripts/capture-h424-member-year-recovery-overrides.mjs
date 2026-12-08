import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H424-2026-11-17-preapply/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const fail = (message) => { throw new Error(message); };

const previous = read(`${backup}data__research__2026-10-25-member-chronology__member-year-coverage.json`);
const staged = read(`${chronology}staged-members.json`);
const discoveries = read('data/research/2026-10-25-akb-milestones/member-discoveries.json');
const resolutions = read(`${chronology}identity-resolutions.json`);
const roster = read(`${chronology}member-roster-register.json`);
const current = read(`${chronology}member-year-coverage.json`);

if (previous.member_years.length !== 1070 || ![1004, 1083].includes(current.member_years.length)) {
  fail('Expected the preserved H423 1,070-row ledger and a known pre-repair or repaired output; refusing to capture against a changed baseline.');
}

const canonicalId = new Map(resolutions.resolutions.map((row) => [row.source_member_id, row.canonical_member_id]));
const yearKey = (memberId, year) => `${canonicalId.get(memberId) ?? memberId}@${year}`;
const inputYears = new Set([...staged, ...discoveries].flatMap((person) =>
  (person.membership_years_verified ?? []).map((year) => yearKey(person.id, year))));
const memberById = new Map(previous.members.map((member) => [member.id, member]));
const dateFactsByYear = new Map();
for (const fact of roster.date_evidence) {
  const year = Number(String(fact.date_value ?? '').slice(0, 4));
  if (!Number.isInteger(year)) continue;
  const key = yearKey(fact.member_id, year);
  const facts = dateFactsByYear.get(key) ?? [];
  facts.push(fact);
  dateFactsByYear.set(key, facts);
}

const supportsYear = (interval, year) => {
  if (Number.isInteger(interval.year_presence_only)) return interval.year_presence_only === year;
  const presenceYear = Number(String(interval.activity_presence_at ?? '').slice(0, 4));
  if (Number.isInteger(presenceYear) && presenceYear > 0) return presenceYear === year;
  const start = Number(String(interval.valid_from ?? interval.first_public_activity_at ?? interval.activity_started_at ?? '').slice(0, 4));
  const end = Number(String(interval.valid_to ?? interval.last_enrolled_at ?? interval.activity_ended_at ?? '').slice(0, 4));
  if (Number.isInteger(start) && start > 0 && year < start) return false;
  if (Number.isInteger(end) && end > 0 && year > end) return false;
  return true;
};

const records = previous.member_years.map((row) => {
    const member = memberById.get(row.member_id);
    const facts = dateFactsByYear.get(`${row.member_id}@${row.year}`) ?? [];
    if (!member || member.name_ja !== row.name_ja) fail(`Missing canonical prior identity for ${row.id}.`);
    if (!member.cohort_labels.includes(row.cohort_label)) fail(`Prior path ${row.cohort_label} is not present for ${row.id}.`);

    const intervals = (member.membership_intervals_verified ?? []).filter((interval) => supportsYear(interval, row.year));
    const sourceIds = [...new Set([
      ...(row.interval_source_ids ?? []),
      ...facts.flatMap((fact) => fact.source_ids ?? []),
      ...intervals.flatMap((interval) => interval.source_ids ?? []),
    ])];
    if (!sourceIds.length) fail(`No provenance source ID is retained for ${row.id}.`);
    if (!facts.length && !intervals.length) fail(`No dated fact or verified interval supports ${row.id}.`);

    const path = member.cohort_memberships?.find((item) => item.cohort_label === row.cohort_label);

    return {
      id: row.id,
      member_id: row.member_id,
      name_ja: row.name_ja,
      year: row.year,
      cohort_label: row.cohort_label,
      coverage_status: row.coverage_status ?? null,
      source_ids: sourceIds,
      membership_intervals_verified: intervals,
      counted_topic_ids: row.counted_topic_ids ?? [],
      supporting_date_facts: facts.map((fact) => ({
        fact_type: fact.fact_type,
        date_value: fact.date_value,
        source_ids: fact.source_ids ?? [],
        status: fact.status,
        interpretation: fact.interpretation,
      })),
      path_source_ids: path?.source_ids ?? [],
      membership_year_support: facts.length ? 'shared_roster_date_facts' : 'previously_verified_membership_interval',
      preserved_from: 'the validated H423 canonical member-year table, before the H424 standalone rebuild drift',
      continuity_inference: false,
      recovery_status: inputYears.has(`${row.member_id}@${row.year}`) ? 'already_present_in_staged_inputs' : 'missing_from_staged_inputs',
    };
  });

const recoveredCount = records.filter((row) => row.recovery_status === 'missing_from_staged_inputs').length;
if (records.length !== 1070 || recoveredCount !== 79 || new Set(records.map((row) => row.id)).size !== records.length) {
  fail(`Expected all 1,070 baseline rows and 79 staged-input omissions; captured ${records.length}/${recoveredCount}.`);
}

const output = {
  version: 'member-year-evidence-overrides-1',
  updated_at: '2026-11-17',
  scope: 'Preserve the complete previously validated H423 member-year slice table, including each row’s source references, exact-date facts and already-reviewed point intervals. Seventy-nine rows were missing from staged-members.json. No preserved row creates a new formal accession/departure date or a continuous membership span.',
  source_snapshot: `${backup}data__research__2026-10-25-member-chronology__member-year-coverage.json`,
  source_registry: `${chronology}member-roster-register.json#/date_evidence`,
  recovery_reason: 'The coverage generator previously rebuilt from staged names and discoveries while dropping canonical member-year and dated interval evidence maintained in later, validated research batches.',
  counts: { preserved_member_year_slices: records.length, recovered_from_missing_staged_inputs: recoveredCount, interval_supported_without_date_fact: records.filter((row) => row.membership_year_support === 'previously_verified_membership_interval').length, full_member_year_denominator: null },
  records,
};

writeFileSync(resolve(root, `${chronology}member-year-evidence-overrides.json`), `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ captured: records.length, denominator: null, output: `${chronology}member-year-evidence-overrides.json` }, null, 2));
