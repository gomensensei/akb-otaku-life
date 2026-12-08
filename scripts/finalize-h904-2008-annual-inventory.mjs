import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const output = 'output/h904/postwrite-2026-12-01';
const destination = output + '/manifest.json';
const inventoryPath = 'output/h904/annual-inventory-2008-v2.json';
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');

if (fs.existsSync(path.join(root, destination))) throw new Error('Refusing to overwrite existing H904 postwrite manifest.');
const inventory = read(inventoryPath);
const counts = inventory.inventory_counts;
const required = {
  canonical_member_year_rows: 68,
  source_backed_member_event_rows: 420,
  member_event_rows_counted_in_current_member_year_topic_ledger: 386,
  member_event_rows_not_counted_in_current_member_year_topic_ledger: 34,
  group_event_records: 76,
  member_event_rows_with_all_source_ids_resolving: 420,
  member_event_rows_with_all_claim_ids_resolving: 420,
  member_event_rows_with_event_and_claim_source_overlap: 420,
  group_event_records_with_all_referenced_source_and_claim_ids_resolving: 76,
  group_event_records_with_resolved_claim_source_relation: 76,
};
for (const [key, expected] of Object.entries(required)) {
  if (counts[key] !== expected) throw new Error(key + ': expected ' + expected + ', got ' + counts[key]);
}
const inputs = inventory.input_hashes;
for (const input of inputs) {
  if (sha(input.file) !== input.sha256) throw new Error('H904 inventory input hash changed: ' + input.file);
}
const eventManifest = read('output/h904/ledger-link-manifest-2026-12-01.json');
for (const entry of eventManifest.prewrite) {
  if (sha(entry.archive) !== entry.archive_sha256) throw new Error('H904 claim-link prewrite archive hash mismatch: ' + entry.archive);
}
const graduationManifest = read('output/h904/graduation-event-links-2026-12-01.json');
if (sha(graduationManifest.prewrite.archive) !== graduationManifest.prewrite.archive_sha256) throw new Error('H904 graduation-link prewrite archive hash mismatch.');
const hMatrix = read('config/qa/history-interaction-matrix.json');
const contentMatrix = read('config/qa/content-budget-matrix.json');
if (hMatrix.counts.rows !== 675 || hMatrix.counts.checks !== 673 || hMatrix.counts.runtime_verified_contracts !== 0) throw new Error('History matrix counts/status changed unexpectedly.');
if (contentMatrix.latest_2008_full_year_inventory_h904.id !== 'H904' || contentMatrix.latest_2008_full_year_inventory_h904.runtime_verified !== false) throw new Error('H904 content-budget acceptance row missing or wrongly marked.');

const files = [
  inventoryPath,
  'scripts/audit-h904-2008-annual-inventory.mjs',
  'scripts/reconcile-h904-2008-evidence-links.mjs',
  'scripts/reconcile-h904-2008-graduation-event-links.mjs',
  'scripts/finalize-h904-2008-annual-inventory.mjs',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'config/qa/history-interaction-matrix.json',
  'config/qa/content-budget-matrix.json',
  'docs/research/akb-2008-full-year-inventory-h904.md',
  'docs/qa/h904-2008-full-year-inventory-static-acceptance.md',
  'docs/research/akb-2008-annual-group-context-closeout-h902.md',
  'docs/qa/h902-2008-annual-closeout-static-acceptance.md',
  'PROGRESS.md',
  'TASKS.md',
  'README.md',
  'SOURCE_INVENTORY.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
].map((file) => ({ file, sha256: sha(file) }));

fs.mkdirSync(path.join(root, output), { recursive: true });
fs.writeFileSync(path.join(root, destination), JSON.stringify({
  batch: 'H904',
  created_at: new Date().toISOString(),
  status: 'bounded_full_year_inventory_for_currently_indexed_2008_evidence',
  runtime_verified: false,
  metric_summary: {
    canonical_member_year_rows: counts.canonical_member_year_rows,
    source_backed_member_event_rows: counts.source_backed_member_event_rows,
    counted_member_event_rows: counts.member_event_rows_counted_in_current_member_year_topic_ledger,
    uncounted_member_event_rows: counts.member_event_rows_not_counted_in_current_member_year_topic_ledger,
    group_event_records: counts.group_event_records,
    source_claim_event_relations_resolved: '420/420 member rows; 76/76 group records',
    known_row_reference: '67/68; 矢神久美 1/3 remains unfilled',
    h865_known_member_year_rows: '830/1413 (58.7%); denominator incomplete',
  },
  prewrite_manifests: [
    'output/h904/ledger-link-manifest-2026-12-01.json',
    'output/h904/graduation-event-links-2026-12-01.json',
  ],
  files,
}, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
console.log(JSON.stringify({ batch: 'H904', status: 'postwrite_manifest_created', manifest: destination, hashed_files: files.length, input_hashes_verified: inputs.length, prewrite_archives_verified: eventManifest.prewrite.length + 1, runtime_verified: false }, null, 2));
