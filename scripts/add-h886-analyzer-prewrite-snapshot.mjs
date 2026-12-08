import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const file = 'scripts/analyze-h865-early-cohort-opportunities.mjs';
const manifestPath = 'output/h886/prewrite-2026-11-30/manifest.json';
const manifest = JSON.parse(fs.readFileSync(path.join(root, manifestPath), 'utf8'));
if (manifest.files.some((item) => item.source === file)) {
  console.log('H865 analyzer prewrite snapshot already recorded.');
  process.exit(0);
}
const bytes = fs.readFileSync(path.join(root, file));
const backup = path.join(root, 'output/h886/prewrite-2026-11-30/scripts__analyze-h865-early-cohort-opportunities.mjs');
fs.writeFileSync(backup, bytes);
manifest.files.push({ source: file, backup: path.relative(root, backup).replaceAll('\\', '/'), bytes: bytes.length, sha256: crypto.createHash('sha256').update(bytes).digest('hex').toUpperCase() });
manifest.files.sort((a, b) => a.source.localeCompare(b.source));
fs.writeFileSync(path.join(root, manifestPath), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ file, bytes: bytes.length, sha256: manifest.files.find((item) => item.source === file).sha256 }, null, 2));
