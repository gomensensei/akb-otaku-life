import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(process.cwd(), 'data/research/2026-10-25-akb-milestones/member-events.json');
const rows = JSON.parse(readFileSync(path, 'utf8'));
const candidates = rows.filter((row) => row.topic_group === '2007_bingo_release_handshake_schedule_candidates');
if (candidates.length !== 41 || candidates.some((row) => row.event_date !== '2007-07-17/2007-07-22' || row.event_year !== undefined)) {
  throw new Error('Expected exactly 41 unchanged H540 schedule candidates with the missing event_year field.');
}
for (const row of candidates) row.event_year = 2007;
writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ repaired: candidates.length, event_year: 2007, counted_toward_member_year: false }, null, 2));
