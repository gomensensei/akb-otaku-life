import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const path = resolve(root, 'data/research/2026-10-25-akb-milestones/events.json');
const rows = JSON.parse(readFileSync(path, 'utf8'));
const resultId = 'akb-2014-fifth-janken-final-results-and-solo-right-2014-09-17';
const selectionId = 'akb-2014-38th-single-double-center-and-selection-announced-2014-09-17';
const result = rows.find((row) => row.id === resultId);
const selection = rows.find((row) => row.id === selectionId);
if (!result || !selection || result.related_event_ids.includes(selectionId) || selection.related_event_ids?.[0] !== resultId) {
  throw new Error('H198 event-link repair guard failed: missing, already changed, or inconsistent event relation.');
}
result.related_event_ids = [...new Set([...result.related_event_ids, selectionId])];
writeFileSync(path, `${JSON.stringify(rows, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ updated_event: resultId, linked_event: selectionId }, null, 2));
