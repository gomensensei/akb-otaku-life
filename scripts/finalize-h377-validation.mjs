import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const result = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (result.passed !== 383 || result.failed !== 0) throw new Error('H377 validator is not 383/383 PASS.');
if (summary.latest_research_batch !== 'H377' || summary.research_validation?.passed !== 383 || summary.research_validation?.failed !== 0) {
  throw new Error('H377 summary does not match the passing validator result.');
}

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes('指定研究validator待執行')) throw new Error(`H377 pending validator status missing in ${file}.`);
  text = text.replace('指定研究validator待執行', '指定研究validator **383/383 PASS**');
  write(file, text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('研究驗證器待執行')) throw new Error('H377 source inventory pending status missing.');
  text = text.replace('研究驗證器待執行', '指定研究validator **383/383 PASS**');
  write('SOURCE_INVENTORY.md', text);
}
{
  let text = read('docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md');
  if (!text.includes('研究驗證器待執行')) throw new Error('H377 report pending status missing.');
  text = text.replace('研究驗證器待執行', '研究驗證器 **383/383 PASS**');
  write('docs/research/akb-2008-saeki-team-b-promotion-date-and-cafe-memory-h377.md', text);
}
{
  let text = read('DEBUG_HANDOFF.md');
  text = text.replace('## Current checkpoint — after H377 (validation pending)', '## Current checkpoint — after H377');
  text = text.replace('- Runtime, save/replay, and frozen v0.11 remain unchanged. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser/save/replay tests.', '- Runtime, save/replay, and frozen v0.11 remain unchanged. Latest approved research validator: `node scripts/validate-r15-research.mjs` — 383 passed, 0 failed.');
  text = text.replace('- After validation, finalize the H377 pass count, then continue H378.', '- Next H378: continue with another distinct 2008 media, theater, or member-work source. No build, simulation, save/replay, or browser test.');
  write('DEBUG_HANDOFF.md', text);
}
console.log('H377 validator and handoff records finalized: 383 passed, 0 failed.');
