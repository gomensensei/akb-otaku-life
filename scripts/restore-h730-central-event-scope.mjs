import fs from 'node:fs';

const activePath = 'data/research/2026-10-25-akb-milestones/events.json';
const baselinePath = 'output/h730/prewrite-2026-11-23/data/research/2026-10-25-akb-milestones/events.json';
const active = JSON.parse(fs.readFileSync(activePath, 'utf8'));
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const id = 'akb-2010-yakushiji-dedication-concert';
const row = active.find((item) => item.id === id);
const original = baseline.find((item) => item.id === id);
if (!row || !original || !original.playability.startsWith('research_only')) {
  throw new Error('Expected the frozen H730 baseline event with research_only playability');
}
const before = row.playability;
row.playability = original.playability;
fs.writeFileSync(activePath, `${JSON.stringify(active, null, 2)}\n`, 'utf8');
const proof = {
  id: 'H730-CENTRAL-EVENT-SCOPE-CORRECTION',
  event_id: id,
  previous_playability: before,
  restored_playability: row.playability,
  source: baselinePath,
  central_history_rows_added: 0,
  runtime_status_remains_in_qa_matrices: true,
};
fs.mkdirSync('output/h730', { recursive: true });
fs.writeFileSync('output/h730/central-event-scope-correction.json', `${JSON.stringify(proof, null, 2)}\n`, 'utf8');
console.log('Restored central event to research_only; runtime status remains in QA matrices.');
