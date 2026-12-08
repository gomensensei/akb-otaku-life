import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const path = resolve(root, 'data/research/2026-10-25-akb-milestones/sources.json');
const sources = JSON.parse(readFileSync(path, 'utf8'));
const source = sources.find((row) => row.id === 'AKB15-S964');
if (!source || source.url !== 'https://www.fujitv.co.jp/b_hp/hanakimi2/') {
  throw new Error('Expected the H187 Fuji TV source before repairing its date evidence');
}
if (source.published_at !== null) throw new Error('Fuji TV archive publication date must remain unknown');
if (source.observed_via.includes('2011-07-10') && source.observed_via.includes('2011-09-18')) {
  console.log('H187 Fuji TV date evidence already repaired; no change needed.');
} else {
  if (!source.observed_via.includes('July 10') || !source.observed_via.includes('September 18')) {
    throw new Error('Unexpected Fuji TV source summary; refusing to overwrite it');
  }
  source.observed_via = source.observed_via
    .replace('the July 10 first episode', 'the first episode on 2011-07-10 (July 10)')
    .replace('the series ended September 18', 'the series ended on 2011-09-18 (September 18)');
  writeFileSync(path, `${JSON.stringify(sources, null, 2)}\n`, 'utf8');
  console.log('Repaired H187 Fuji TV source summary with the archive dates; publication date remains unknown.');
}
