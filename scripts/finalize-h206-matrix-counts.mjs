import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.cwd(), 'config/qa/history-interaction-matrix.json');
const matrix = JSON.parse(readFileSync(file, 'utf8'));
const row = matrix.rows.find((item) => item.id === 'H206');
if (!row || matrix.counts.rows !== 207 || matrix.counts.checks !== 206 || matrix.counts.gap !== 189) throw new Error('Unexpected H206 matrix state; refusing to adjust counts.');
matrix.counts.gap += 1;
writeFileSync(file, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ rows: matrix.counts.rows, checks: matrix.counts.checks, gap: matrix.counts.gap, reference_study_only: matrix.counts.reference_study_only }, null, 2));
