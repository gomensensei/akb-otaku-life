import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let source = readFileSync(file, 'utf8');
const replacements = [
  ['286', '287'],
  ['1306', '1307'],
  ['1111', '1112'],
  ['1001', '1002'],
  ['member_event_candidate_record_count === 232', 'member_event_candidate_record_count === 233'],
  ["'H84', 'H85'].includes(row.id)", "'H84', 'H85', 'H86'].includes(row.id)"],
];
for (const [before, after] of replacements) {
  if (source.includes(before)) source = source.replaceAll(before, after);
}
writeFileSync(file, source, 'utf8');
console.log('Updated validator count expectations for H86.');
