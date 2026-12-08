import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'scripts/analyze-h865-early-cohort-opportunities.mjs',
  'config/qa/history-interaction-matrix.json',
  'SOURCE_INVENTORY.md', 'PROGRESS.md', 'TASKS.md', 'README.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md',
];
const out = path.join(root, 'output/h887/prewrite-2026-11-30');
if (fs.existsSync(path.join(out, 'manifest.json'))) throw new Error('H887 prewrite snapshot already exists; inspect it before continuing.');
fs.mkdirSync(out, { recursive: true });
const entries = files.map((file) => {
  const absolute = path.join(root, file);
  if (!fs.existsSync(absolute)) throw new Error(`Missing H887 prewrite source: ${file}`);
  const bytes = fs.readFileSync(absolute);
  const backup = path.join(out, file.replaceAll('/', '__'));
  fs.writeFileSync(backup, bytes);
  return { source: file, backup: path.relative(root, backup).replaceAll('\\', '/'), bytes: bytes.length,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
const h865 = fs.readFileSync(path.join(root, 'output/h886/h865-opportunity-scan.json'));
fs.writeFileSync(path.join(out, 'h865-baseline.json'), h865);
fs.writeFileSync(path.join(out, 'manifest.json'), `${JSON.stringify({ batch: 'H887', created_at: '2026-11-30',
  source_scan: 'output/h886/h865-opportunity-scan.json', files: entries,
  source_scan_sha256: crypto.createHash('sha256').update(h865).digest('hex').toUpperCase() }, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H887', backed_up_files: entries.length,
  backup_bytes: entries.reduce((sum, item) => sum + item.bytes, 0),
  h865_sha256: crypto.createHash('sha256').update(h865).digest('hex').toUpperCase() }, null, 2));
