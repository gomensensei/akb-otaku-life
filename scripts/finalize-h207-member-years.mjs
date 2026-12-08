import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const peoplePath = 'data/research/2026-10-25-member-chronology/staged-members.json';
const candidatePath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const people = JSON.parse(readFileSync(resolve(root, peoplePath), 'utf8'));
const candidates = JSON.parse(readFileSync(resolve(root, candidatePath), 'utf8'));
const eventRows = candidates.filter((row) => row.id.startsWith('akb15-member-h207-') && row.kind === '2019_akb_member_asia_festival_shanghai_public_participation_candidate');
const expectedNames = ['岡田奈々', '小栗有以', '柏木由紀', '倉野尾成美', '谷口めぐ', '向井地美音', '武藤十夢', '横山由依'];
if (eventRows.length !== 8 || !expectedNames.every((name) => eventRows.some((row) => row.member_name_ja === name))) {
  throw new Error('H207 member candidate set is incomplete; refusing to update membership presence.');
}

let intervalsAdded = 0;
let yearsAdded = 0;
for (const row of eventRows) {
  const person = people.find((candidate) => candidate.id === row.member_id && candidate.name_ja === row.member_name_ja);
  if (!person) throw new Error(`Unified H207 member identity not found: ${row.member_name_ja}/${row.member_id}`);
  if (!person.membership_years_verified.includes(2019)) {
    person.membership_years_verified.push(2019);
    person.membership_years_verified.sort((a, b) => a - b);
    yearsAdded += 1;
  }
  const alreadyDated = person.membership_intervals_verified.some((item) => item.activity_presence_at === '2019-08-24' && item.source_ids?.includes('AKB15-S1159'));
  if (!alreadyDated) {
    person.membership_intervals_verified.push({
      valid_from: null, valid_to: null, activity_presence_at: '2019-08-24',
      interval_type: 'date-specific public AKB48 performance roster and completed Shanghai event report; no continuous membership interval inferred',
      source_ids: ['AKB15-S1159'],
      verification_status: 'Contemporaneous post-event report names this member among eight AKB48 participants at the completed Shanghai event; one-date evidence only.',
      scope: 'This event-date slice does not establish formal accession, departure, service throughout 2019, or presence at another event.',
    });
    intervalsAdded += 1;
  }
}

writeFileSync(resolve(root, peoplePath), `${JSON.stringify(people, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ h207_member_presence_intervals_added: intervalsAdded, new_member_years_added: yearsAdded, total_h207_members: eventRows.length }, null, 2));
