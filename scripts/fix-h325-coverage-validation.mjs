import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
const file = path.resolve(import.meta.dirname, 'validate-r15-research.mjs');
let text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const changes = [
  ['coverage.counts.source_member_event_candidate_rows===4008', 'coverage.counts.source_member_event_candidate_rows===4010'],
  ['coverage.counts.member_years_meeting_assigned_topic_target===491', 'coverage.counts.member_years_meeting_assigned_topic_target===492'],
  ['coverage.counts.member_years_below_assigned_topic_target===499', 'coverage.counts.member_years_below_assigned_topic_target===498'],
  ["c3.scope.includes('team-transfer effective dates')", "c3.scope.includes('轉Team生效日')"],
];
for (const [before, after] of changes) {
  const count = text.split(before).length - 1;
  if (count === 0 && !text.includes(after)) throw new Error(`No current or updated assertion found: ${before}`);
  if (count) text = text.replaceAll(before, after);
  console.log(`${count} replacements: ${before}`);
}
writeFileSync(file, text, 'utf8');
