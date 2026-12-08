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

const sourceIds = ['AKB15-S315', 'AKB15-S559', 'AKB15-S560'];
const { file: sourceFile, rows: sources } = readRows('sources.json');
for (const id of sourceIds) {
  const matches = sources.filter(row => row.id === id);
  if (matches.length !== 1) throw new Error(`${id}: expected one source row, found ${matches.length}`);
  const row = matches[0];
  row.retrieved_at = today;
  row.last_rechecked_at = today;
  const note = `H684 directly reopened on ${today}. The Sony page is a surviving advance schedule with unknown original publication date and possible changes; the two contemporary diary entries support only one writer's expected MBS slot and next-morning personal reaction. No as-run log, complete-viewing claim, reception coverage, or group-wide audience pattern is inferred.`;
  if (!row.observed_via.includes(note)) row.observed_via = `${row.observed_via} ${note}`;
}
fs.writeFileSync(sourceFile, `${JSON.stringify(sources, null, 2)}\n`, 'utf8');

const { file: eventFile, rows: events } = readRows('events.json');
const diary = events.filter(row => row.id === 'akb-2007-mbs-regional-tv-one-viewer-entry');
const schedule = events.filter(row => row.id === 'akb-2007-regional-tv-story-vol2-schedule');
if (diary.length !== 1) throw new Error(`diary event: expected one row, found ${diary.length}`);
if (schedule.length !== 1) throw new Error(`schedule event: expected one row, found ${schedule.length}`);
diary[0].playability = 'runtime_code_wired_unverified; two date-gated cards render one contemporaneous writer’s MBS expectation and next-morning personal diary. Player actions record only checking an individual household/schedule, attempting to watch if feasible, or reading the writer’s entry. They do not assert actual transmission, reception, complete viewing, a regional fan pattern, or any member reaction.';
const scopeAddition = ' H684 adds a private, fictional player response to the dated diary only; the Sony schedule remains separately research-only because its original publication date and as-run status are unknown.';
if (!diary[0].scope_note.includes(scopeAddition)) diary[0].scope_note += scopeAddition;
// The official schedule remains research-only: its archived page has no known original publication timestamp.
schedule[0].playability = 'research_only; 13 listed regional time slots remain an archived schedule with unknown original publication date and unverified as-run status. The H684 runtime uses the dated contemporaneous diary, not this undated schedule as player knowledge.';
fs.writeFileSync(eventFile, `${JSON.stringify(events, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({ updated_sources: sourceIds, diarist_event: diary[0].id, schedule_event_remains_research_only: schedule[0].id, retrieved_at: today }, null, 2));
