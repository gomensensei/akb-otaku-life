import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const claimsPath = resolve(root, 'data/research/2026-10-25-akb-milestones/claims.json');
const matrixPath = resolve(root, 'config/qa/history-interaction-matrix.json');
const claims = JSON.parse(readFileSync(claimsPath, 'utf8'));
const matrix = JSON.parse(readFileSync(matrixPath, 'utf8'));
if (claims.length !== 1141 || matrix.rows.length !== 206 || matrix.counts.checks !== 205) {
  throw new Error('Unexpected final H205 state; refusing to rewrite claim ordering.');
}
const h205Claims = claims.filter((row) => {
  const number = Number(row.id.slice(-4));
  return row.id.startsWith('AKB15-C') && number >= 1123 && number <= 1141;
});
if (h205Claims.length !== 19 || new Set(h205Claims.map((row) => row.id)).size !== 19) {
  throw new Error('H205 must contain exactly 19 unique claims.');
}
claims.sort((left, right) => Number(left.id.slice(-4)) - Number(right.id.slice(-4)));
const row = matrix.rows.find((item) => item.id === 'H205');
if (!row) throw new Error('H205 acceptance row missing.');
row.claim_ids = h205Claims.map((item) => item.id).sort((a,b) => Number(a.slice(-4)) - Number(b.slice(-4)));
row.note = 'Research-only. 20 sources, 19 claims, 19 group event rows and two named member topic candidates. The coverage builder counts two new date-specific 2017 AKB activity slices; denominator remains unknown.';
writeFileSync(claimsPath, `${JSON.stringify(claims, null, 2)}\n`, 'utf8');
writeFileSync(matrixPath, `${JSON.stringify(matrix, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ claims_total: claims.length, h205_claims: row.claim_ids.length, matrix: matrix.counts }, null, 2));
