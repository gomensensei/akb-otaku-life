import fs from 'node:fs';

const today = '2026-11-22';
const root = new URL('../', import.meta.url);
const read = (relative) => JSON.parse(fs.readFileSync(new URL(relative, root), 'utf8'));
const write = (relative, value) => fs.writeFileSync(new URL(relative, root), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const eventsPath = 'data/research/2026-10-25-akb-milestones/events.json';
const events = read(eventsPath);
const matches = events.filter((row) => row.id === 'akb-2013-kfc-fan-version-global-submissions');
if (matches.length !== 1) throw new Error(`Expected one H681 event row, found ${matches.length}`);
matches[0].playability = 'runtime_code_wired_unverified; watching, sharing, and private practice are fictional player choices; do not infer regional access or the player appearing in the real submission.';
write(eventsPath, events);

const sourcesPath = 'data/research/2026-10-25-akb-milestones/sources.json';
const sources = read(sourcesPath);
for (const id of ['AKB15-S704', 'AKB15-S705']) {
  const rows = sources.filter((row) => row.id === id);
  if (rows.length !== 1) throw new Error(`Expected one source row ${id}, found ${rows.length}`);
  // The official YouTube page could not be fetched in this run; preserve its prior retrieval date.
  rows[0].retrieved_at = id === 'AKB15-S704' ? '2026-10-27' : today;
}
write(sourcesPath, sources);

console.log('Annotated H681 event playability; refreshed the directly opened ORICON source and retained the prior YouTube retrieval date.');
