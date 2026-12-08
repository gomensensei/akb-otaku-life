import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT_PATH = path.join(ROOT, 'output', 'h933', 'shadow-source-preview-h933.json');
const hash = (text) => crypto.createHash('sha256').update(text, 'utf8').digest('hex');
const fail = (message) => { throw new Error(message); };

try {
  const report = JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8'));
  if (report.batch !== 'H933' || report.runtime_wired !== false || report.parser_verified !== false || report.runtime_verified !== false || report.source_modified !== false) fail('H933 safety/status flags mismatch');
  if (report.files.length !== 3) fail(`expected 3 shadow files, got ${report.files.length}`);
  for (const row of report.files) {
    const source = fs.readFileSync(path.join(ROOT, row.source), 'utf8');
    const shadow = fs.readFileSync(path.join(ROOT, row.shadow), 'utf8');
    if (hash(source) !== row.source_sha256) fail(`${row.source}: source hash mismatch`);
    if (hash(shadow) !== row.shadow_sha256) fail(`${row.shadow}: shadow hash mismatch`);
    if (Buffer.byteLength(source, 'utf8') !== row.source_bytes_utf8) fail(`${row.source}: source byte count mismatch`);
    if (Buffer.byteLength(shadow, 'utf8') !== row.shadow_bytes_utf8) fail(`${row.shadow}: shadow byte count mismatch`);
    if (Object.values(row.residual_signatures).filter((x) => typeof x === 'number').some((x) => x !== 0)) fail(`${row.shadow}: residual signature count is nonzero`);
    if (Object.values(row.residual_signatures.duplicateOwners).some((x) => x !== 0)) fail(`${row.shadow}: duplicate declaration remains`);
    const total = row.transformations.reduce((n, x) => n + x.actual, 0);
    process.stdout.write(`${row.shadow}: source/output hash and bytes OK; ${row.transformations.length} transformation records; ${total} recorded exact/scope matches\n`);
  }
  process.stdout.write('H933 artifact integrity PASS (static file/hash audit only; no parser/runtime claim).\n');
} catch (error) {
  process.stderr.write(`H933 verification failed: ${error.message}\n`);
  process.exitCode = 1;
}
