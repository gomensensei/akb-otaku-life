import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pack = 'data/research/2026-10-25-akb-milestones';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const events = read(`${pack}/events.json`);
const memberEvents = read(`${pack}/member-events.json`);
const originalIds = memberEvents.map((row) => row.id);
if (new Set(originalIds).size !== originalIds.length) throw new Error('Refusing to reorder duplicate member-event IDs');

const originalContent = JSON.stringify(memberEvents.slice().sort((a, b) => a.id.localeCompare(b.id)));
const originalPosition = new Map(memberEvents.map((row, index) => [row.id, index]));
const castOrder = new Map();
for (const event of events) {
  const names = [...(event.member_names_ja ?? []), ...(event.scheduled_member_names_ja ?? [])];
  if (!names.length) continue;
  const ranks = new Map();
  for (const name of names) if (!ranks.has(name)) ranks.set(name, ranks.size);
  castOrder.set(event.id, ranks);
}

memberEvents.sort((a, b) => {
  const byDate = String(a.event_date ?? '').localeCompare(String(b.event_date ?? ''));
  if (byDate) return byDate;
  const aEvent = String(a.related_event_id ?? '');
  const bEvent = String(b.related_event_id ?? '');
  if (aEvent !== bEvent) return aEvent.localeCompare(bEvent);
  const ranks = castOrder.get(aEvent);
  const aRank = ranks?.get(a.member_name_ja);
  const bRank = ranks?.get(b.member_name_ja);
  if (aRank !== undefined && bRank !== undefined && aRank !== bRank) return aRank - bRank;
  return originalPosition.get(a.id) - originalPosition.get(b.id);
});

const reorderedContent = JSON.stringify(memberEvents.slice().sort((a, b) => a.id.localeCompare(b.id)));
if (reorderedContent !== originalContent) throw new Error('Member-event content changed; only array order may be repaired');
write(`${pack}/member-events.json`, memberEvents);
console.log(JSON.stringify({ rows: memberEvents.length, orderOnly: true, historicalCastOrderApplied: true }, null, 2));
