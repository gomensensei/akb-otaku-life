import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const milestoneDir = 'data/research/2026-10-25-akb-milestones';
const stamp = '2026-12-01';
const outputDir = 'output/h904/prewrite-graduation-links-' + stamp;
const manifestFile = 'output/h904/graduation-event-links-' + stamp + '.json';
const eventFile = milestoneDir + '/member-events.json';
const eventId = 'akb-2008-five-first-generation-members-graduation-announced';
const targetIds = new Set([
  'akb15-member-departure-1ac9c3fe61',
  'akb15-member-departure-2f2aab15c9',
  'akb15-member-departure-ae4f916166',
  'akb15-member-departure-cdc239f2af',
  'akb15-member-departure-e2fb04674b',
]);
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
const write = (file, value) => fs.writeFileSync(path.join(root, file), JSON.stringify(value, null, 2) + '\n', 'utf8');
const rows = read(eventFile);
const targets = rows.filter((row) => targetIds.has(row.id));
if (targets.length !== targetIds.size) throw new Error('Expected five named graduation records.');
const changes = [];
for (const row of targets) {
  if (row.event_date !== '2008-11-23' || !(row.source_ids || []).includes('AKB15-S338') || !['AKB15-C327', 'AKB15-C329'].every((id) => (row.claim_ids || []).includes(id))) {
    throw new Error('Graduation evidence differs from expected official-source crosswalk: ' + row.id);
  }
  if (row.related_event_id !== eventId) {
    changes.push({ id: row.id, before: row.related_event_id || null, after: eventId });
    row.related_event_id = eventId;
  }
}
const writeMode = process.argv.includes('--write');
if (writeMode) {
  if (!changes.length) throw new Error('No changes needed; refusing to create a write archive.');
  if (fs.existsSync(path.join(root, outputDir)) || fs.existsSync(path.join(root, manifestFile))) throw new Error('Refusing to overwrite existing H904 graduation-link archive.');
  fs.mkdirSync(path.join(root, outputDir), { recursive: true });
  const beforeHash = sha(eventFile);
  const archivedPath = outputDir + '/member-events.json';
  fs.copyFileSync(path.join(root, eventFile), path.join(root, archivedPath), fs.constants.COPYFILE_EXCL);
  const archivedHash = sha(archivedPath);
  if (beforeHash !== archivedHash) throw new Error('Prewrite copy hash mismatch.');
  write(eventFile, rows);
  fs.writeFileSync(path.join(root, manifestFile), JSON.stringify({
    batch: 'H904', created_at: new Date().toISOString(), event_id: eventId,
    note: 'Connect the five already sourced 2008-11-23 graduation event records to the existing announcement/farewell event; no dates, membership boundary, or claims changed.',
    changes, prewrite: { file: eventFile, archive: archivedPath, sha256: beforeHash, archive_sha256: archivedHash },
    postwrite: { file: eventFile, sha256: sha(eventFile) },
  }, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
} else {
  const unresolved = targets.filter((row) => row.related_event_id !== eventId);
  if (unresolved.length) throw new Error('Missing event relation on: ' + unresolved.map((row) => row.id).join(', '));
}
console.log(JSON.stringify({ batch: 'H904', mode: writeMode ? 'write_once' : 'read_only', expected_member_event_rows: 5, linked: targets.length, changes }, null, 2));
