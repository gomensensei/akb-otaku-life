import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const peoplePath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const candidatePath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const people = read(peoplePath);
const candidates = read(candidatePath).filter((row) => row.id.startsWith('akb15-member-h206-'));
if (candidates.length !== 6) throw new Error(`Expected six H206 member candidates; found ${candidates.length}.`);
const expectedNames = new Set(['横山由依', '岡田奈々', '向井地美音', '小栗有以', '岡部麟', '高橋朱里']);
if (new Set(candidates.map((row) => row.member_name_ja)).size !== 6 || candidates.some((row) => !expectedNames.has(row.member_name_ja))) throw new Error('H206 member candidate names do not match the researched set.');
for (const candidate of candidates) {
  const person = people.find((row) => row.id === candidate.member_id && row.name_ja === candidate.member_name_ja);
  if (!person) throw new Error(`Missing unified roster identity for ${candidate.member_name_ja}.`);
  person.membership_years_verified = [...new Set([...(person.membership_years_verified ?? []), 2019])].sort((a, b) => a - b);
  person.source_ids = [...new Set([...(person.source_ids ?? []), ...candidate.source_ids])];
}
write(peoplePath, people);
console.log(JSON.stringify({ finalized: 'H206 date-specific member-year support', memberYearsAdded: 6, year: 2019, fullDenominator: null }, null, 2));
