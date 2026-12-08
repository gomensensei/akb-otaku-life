import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const files = {
  members: 'data/research/2026-10-25-akb-milestones/member-events.json',
  coverage: 'data/research/2026-10-25-member-chronology/member-year-coverage.json',
};
const read = (file) => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
const write = (file, value) => writeFileSync(resolve(root, file), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const ids = ['AKB15-S1535', 'AKB15-S1536', 'AKB15-S1537'];
const claimIds = ['AKB15-C1566', 'AKB15-C1567', 'AKB15-C1568'];
const topic = 'akb_2009_kagekidan_infinity_musical_and_casted_rehearsal';
const backup = resolve(root, 'output/r15/backups/H392-provenance-refinement-2026-11-16');
mkdirSync(backup, { recursive: true });
for (const file of Object.values(files)) {
  const from = resolve(root, file), to = resolve(backup, file.replaceAll('/', '__'));
  if (!existsSync(to)) copyFileSync(from, to);
}
const events = read(files.members);
const coverage = read(files.coverage);
const rows = events.filter((row) => row.topic_group === topic);
if (rows.length !== 4) throw new Error(`Expected four H392 member rows, found ${rows.length}.`);
for (const row of rows) {
  const isB = ['宮澤佐江', '柏木由紀'].includes(row.member_name_ja);
  row.source_ids = isB ? ids : ids.slice(0, 2);
  row.claim_ids = isB ? claimIds : claimIds.slice(0, 2);
  const profile = coverage.members.find((member) => member.id === row.member_id);
  const candidate = profile?.member_event_candidates.find((entry) => entry.id === row.id);
  if (!profile || !candidate) throw new Error(`Missing shared profile candidate for ${row.member_name_ja}.`);
  candidate.source_ids = row.source_ids;
  const existing = new Set(profile.source_ids ?? []);
  for (const id of ids) existing.delete(id);
  for (const id of row.source_ids) existing.add(id);
  profile.source_ids = [...existing];
}
write(files.members, events);
write(files.coverage, coverage);
console.log(JSON.stringify({ batch: 'H392 provenance refinement',
  sources: { '秋元才加': ids.slice(0, 2), '高橋みなみ': ids.slice(0, 2), '宮澤佐江': ids, '柏木由紀': ids },
  fan_testimony_linked_only_to_B_cast: true, countsChanged: false, runtimeChanged: false, backup }, null, 2));
