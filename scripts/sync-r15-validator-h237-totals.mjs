import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, 'validate-r15-research.mjs');
let source = readFileSync(path, 'utf8');
const replacements = [
  ['sources.length === 1260', 'sources.length === 1262'],
  ['claims.length === 1250', 'claims.length === 1253'],
  ['groupEvents.length === 1009', 'groupEvents.length === 1010'],
  ['memberEvents.length === 3775', 'memberEvents.length === 3797'],
];
const changed = {};
for (const [before, after] of replacements) {
  const count = source.split(before).length - 1;
  if (count === 0) throw new Error(`No current validator assertions found for ${before}`);
  source = source.replaceAll(before, after);
  changed[before] = count;
}
writeFileSync(path, source, 'utf8');
console.log(JSON.stringify({ batch: 'H237', synchronizedCurrentCorpusAssertions: changed }, null, 2));
