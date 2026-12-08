import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const path = resolve(root, 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(path, 'utf8'));
const row = matrix.rows.find((item) => item.id === 'H199');
if (!row || row.runtime_status !== 'gap' || matrix.counts.rows !== 200 || matrix.counts.checks !== 199 || matrix.counts.gap !== 182) {
  throw new Error('H199 matrix gap-count repair guard failed; no changes written.');
}
matrix.counts.gap += 1;
writeFileSync(path, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ id: row.id, runtime_status: row.runtime_status, rows: matrix.counts.rows, checks: matrix.counts.checks, gaps: matrix.counts.gap }, null, 2));
