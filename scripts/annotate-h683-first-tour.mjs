import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const milestones = path.join(root, 'data/research/2026-10-25-akb-milestones');
const today = '2026-11-22';

function readRows(name) {
  const file = path.join(milestones, name);
  const rows = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(rows)) throw new Error(`${name} must be a JSON array`);
  return { file, rows };
}

const sourceIds = ['AKB15-S639', 'AKB15-S640', 'AKB15-S641', 'AKB15-S642'];
const { file: sourceFile, rows: sources } = readRows('sources.json');
for (const id of sourceIds) {
  const matches = sources.filter(row => row.id === id);
  if (matches.length !== 1) throw new Error(`${id}: expected one source row, found ${matches.length}`);
  const row = matches[0];
  row.retrieved_at = today;
  const note = `H683 directly reopened on ${today}; only the claim-specific notice or contemporaneous report is used, with plans, reported estimates, and completed performances kept separate.`;
  if (!row.observed_via.includes(note)) row.observed_via = `${row.observed_via} ${note}`;
}
fs.writeFileSync(sourceFile, `${JSON.stringify(sources, null, 2)}\n`, 'utf8');

const { file: eventFile, rows: events } = readRows('events.json');
const annotations = new Map([
  ['akb-2006-first-national-tour-advance-announcement', 'runtime_code_wired_unverified; dated card records the year-end announcement and players may check or privately compare one/multiple possible dates. It never submits a fan-club application, asserts eligibility, invents price or odds, or creates a ticket, travel, leave approval, or attendance.'],
  ['akb-2007-first-national-tour-roster-pool-and-schedule-adjustment', 'runtime_code_wired_unverified; dated cards show the 26-person candidate pool, planned 20-person selection, and later city update as advance information only. No final tour roster, individual attendance, health inference, or player attendance is created.'],
  ['akb-first-nationwide-tour-2007', 'runtime_code_wired_unverified; the March 12 Tokyo report is presented as one contemporaneous report, and its approximate audience count and seven-performance wording remain attributed. The runtime records reading the report only, never player attendance or a complete tour cast.'],
]);
for (const [id, playability] of annotations) {
  const matches = events.filter(row => row.id === id);
  if (matches.length !== 1) throw new Error(`${id}: expected one event row, found ${matches.length}`);
  matches[0].playability = playability;
}
fs.writeFileSync(eventFile, `${JSON.stringify(events, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ updated_sources: sourceIds, updated_events: [...annotations.keys()], retrieved_at: today }, null, 2));
