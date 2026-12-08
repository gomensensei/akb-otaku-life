import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));
const write = (rel, value) => fs.writeFileSync(path.join(root, rel), JSON.stringify(value, null, 2) + '\n', 'utf8');
const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
if (summary.latest_research_batch === 'H796') {
  console.log('H796 is already the active research batch; summary preparation skipped.');
  process.exit(0);
}
if (summary.latest_research_batch !== 'H795') throw new Error('Expected H795 as the current summary baseline.');
const owner = read('data/research/2026-10-25-member-chronology/member-year-owner-credit-h796.json');
if (owner.id !== 'H796-2012-team-b-waiting-opening-as-run-owner-credit') throw new Error('H796 owner data is missing.');
if (owner.new_member_event_rows !== 16 || owner.new_member_year_rows !== 0 || owner.runtime_verified !== false) throw new Error('Unexpected H796 research scope.');
summary.date = '2026-11-26';
summary.latest_research_batch = 'H796';
summary.latest_research_batch_date = '2026-11-26';
summary.latest_batch_member_event_rows_added = 16;
summary.latest_batch_runtime_changed = false;
summary.latest_research_batch_counts = {
  sources_added: 1,
  claims_added: 1,
  group_event_records_updated: 1,
  group_events_added: 1,
  member_event_rows_added: 16,
  member_year_rows_added: 0,
  minimum_slots_reduced: owner.minimum_assignment_slot_reduction,
  preferred_slots_reduced: owner.preferred_assignment_slot_reduction,
  runtime_moments_added: 0,
  playable_events_added: 0,
};
summary.latest_research_batch_note = 'H796 completes the source-backed crosswalk for the 2012-11-03 Team B Waiting Stage opening: one as-run event, 16 named performers and a reported 18-song set. It follows the separately retained 2012-10-21 schedule. One source, claim, central event and 16 member-owner rows added; no new year rows or playable/runtime moments. Research validation pending.';
write(summaryPath, summary);
console.log(JSON.stringify({ id: 'H796', status: 'summary prepared for required research validator', member_event_rows: 16 }, null, 2));
