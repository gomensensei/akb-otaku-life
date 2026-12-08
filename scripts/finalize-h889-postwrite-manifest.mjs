import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const postPath = 'output/h889/postwrite-2026-11-30/manifest.json';
const prePath = 'output/h889/prewrite-2026-11-30/manifest.json';
const read = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const hash = (relative) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, relative))).digest('hex').toUpperCase();
const post = read(postPath);
const pre = read(prePath);
const preByPath = new Map(pre.files.map((row) => [row.path, row]));
const scriptPath = 'scripts/finalize-h889-postwrite-manifest.mjs';
if (!post.files.some((row) => row.path === scriptPath)) post.files.push({ path: scriptPath, bytes: 0, sha256: '' });

for (const row of post.files) {
  row.bytes = fs.statSync(path.join(root, row.path)).size;
  row.sha256 = hash(row.path);
}

const backups = pre.files.map((row) => {
  const backupAbsolute = path.resolve(root, '..', row.backup_path);
  const backupExists = fs.existsSync(backupAbsolute);
  const backupHash = backupExists ? crypto.createHash('sha256').update(fs.readFileSync(backupAbsolute)).digest('hex').toUpperCase() : null;
  const currentExists = fs.existsSync(path.join(root, row.path));
  const currentHash = currentExists ? hash(row.path) : null;
  return {
    path: row.path,
    backup_exists: backupExists,
    backup_matches_prewrite: backupHash === row.sha256.toUpperCase(),
    current_exists: currentExists,
    current_matches_prewrite: currentHash === row.sha256.toUpperCase(),
    backup_sha256: backupHash,
    prewrite_sha256: row.sha256,
    current_sha256: currentHash,
  };
});
const backupFailures = backups.filter((row) => !row.backup_exists || !row.backup_matches_prewrite);
if (backupFailures.length) throw new Error(`Prewrite backup integrity failed for ${backupFailures.length} files.`);

post.prewrite_comparison = {
  manifest: prePath,
  compared_files: backups.length,
  verified_backups: backups.filter((row) => row.backup_matches_prewrite).length,
  changed_files: backups.filter((row) => row.current_exists && !row.current_matches_prewrite).length,
  unchanged_files: backups.filter((row) => row.current_exists && row.current_matches_prewrite).length,
  missing_current_files: backups.filter((row) => !row.current_exists).length,
  backup_integrity_failures: 0,
  rows: backups,
};
fs.writeFileSync(path.join(root, postPath), `${JSON.stringify(post, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({
  postwrite_files: post.files.length,
  prewrite_files: backups.length,
  verified_backups: post.prewrite_comparison.verified_backups,
  changed_files: post.prewrite_comparison.changed_files,
  unchanged_files: post.prewrite_comparison.unchanged_files,
  missing_current_files: post.prewrite_comparison.missing_current_files,
  backup_integrity_failures: post.prewrite_comparison.backup_integrity_failures,
}, null, 2));
