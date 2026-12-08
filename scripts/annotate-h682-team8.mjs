import fs from 'node:fs';

const today = '2026-11-22';
const root = new URL('../', import.meta.url);
const read = (relative) => JSON.parse(fs.readFileSync(new URL(relative, root), 'utf8'));
const write = (relative, value) => fs.writeFileSync(new URL(relative, root), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const eventsPath = 'data/research/2026-10-25-akb-milestones/events.json';
const events = read(eventsPath);
const eventId = 'akb-2014-team8-first-four-prefecture-event-route';
const eventRows = events.filter((row) => row.id === eventId);
if (eventRows.length !== 1) throw new Error(`Expected one H682 event row, found ${eventRows.length}`);
eventRows[0].playability = 'runtime_code_wired_unverified; dated cards present only each official notice as it became public; choices record checking or tentatively planning, never travel, leave approval, attendance, final cast, or completed performance.';
eventRows[0].scope_note = 'The first four prefecture route is the initial announced sample, not a complete Japan/47-prefecture activity inventory. Free entry does not mean zero transport cost. Scheduled performers and times may change; the July retrospective confirms the Kumamoto start only.';
write(eventsPath, events);

const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';
const sources = read(sourcesPath);
for (const id of ['AKB15-S771', 'AKB15-S772', 'AKB15-S773', 'AKB15-S774']) {
  const rows = sources.filter((row) => row.id === id);
  if (rows.length !== 1) throw new Error(`Expected one source row ${id}, found ${rows.length}`);
  rows[0].retrieved_at = today;
}
write(sourcesPath, sources);

console.log('Annotated the existing Team 8 event and refreshed its four directly reviewed official schedule sources.');
