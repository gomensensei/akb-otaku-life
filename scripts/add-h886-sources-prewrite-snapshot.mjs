import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const manifestPath = 'output/h886/prewrite-2026-11-30/manifest.json';
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestPath), 'utf8'));
if (manifest.files.some((item) => item.source === sourcePath)) {
  console.log('H886 source prewrite snapshot already recorded.');
  process.exit(0);
}
const bytes = fs.readFileSync(path.join(root, sourcePath));
const backup = path.join(root, 'output/h886/prewrite-2026-11-30/data__research__2026-10-25-akb-milestones__sources.json');
fs.writeFileSync(backup, bytes);
manifest.files.push({ source: sourcePath, backup: path.relative(root, backup).replaceAll('\\', '/'), bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() });
manifest.files.sort((a, b) => a.source.localeCompare(b.source));
fs.writeFileSync(path.join(root, manifestPath), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ source: sourcePath, bytes: bytes.length, sha256: manifest.files.find((item) => item.source === sourcePath).sha256 }, null, 2));
