import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pathFor = (name) => resolve(root, `data/research/2026-10-25-akb-milestones/${name}`);
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const sourcesPath = pathFor('sources.json');
const claimsPath = pathFor('claims.json');
const sources = read(sourcesPath);
const claims = read(claimsPath);
const sourceIds = new Set(Array.from({ length: 6 }, (_, index) => `AKB15-S${980 + index}`));
const claimIds = new Set(Array.from({ length: 6 }, (_, index) => `AKB15-C${982 + index}`));

function retainSingleIdenticalRows(rows, targetIds, label) {
  const retained = new Map();
  const output = [];
  for (const row of rows) {
    if (!targetIds.has(row.id)) {
      output.push(row);
      continue;
    }
    const serialized = JSON.stringify(row);
    if (retained.has(row.id)) {
      if (retained.get(row.id) !== serialized) throw new Error(`Refusing to discard a non-identical ${label} duplicate: ${row.id}`);
      continue;
    }
    retained.set(row.id, serialized);
    output.push(row);
  }
  if (retained.size !== targetIds.size) throw new Error(`Expected ${targetIds.size} unique H189 ${label} rows; got ${retained.size}`);
  for (const id of targetIds) {
    const occurrences = rows.filter((row) => row.id === id).length;
    if (occurrences !== 2) throw new Error(`Expected exactly two identical H189 ${label} rows for ${id}; got ${occurrences}`);
  }
  return output;
}

const sourceOutput = retainSingleIdenticalRows(sources, sourceIds, 'source');
const claimOutput = retainSingleIdenticalRows(claims, claimIds, 'claim');
if (sources.length !== 991 || claims.length !== 993 || sourceOutput.length !== 985 || claimOutput.length !== 987) {
  throw new Error(`Unexpected H189 duplicate cleanup totals: ${JSON.stringify({ before: { sources: sources.length, claims: claims.length }, after: { sources: sourceOutput.length, claims: claimOutput.length } })}`);
}
writeFileSync(sourcesPath, `${JSON.stringify(sourceOutput, null, 2)}\n`, 'utf8');
writeFileSync(claimsPath, `${JSON.stringify(claimOutput, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ batch: 'H189', repaired_exact_identical_duplicate_appends: true, sources: sourceOutput.length, claims: claimOutput.length }, null, 2));
