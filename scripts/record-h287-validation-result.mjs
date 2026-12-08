import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 289 || validation.failed !== 0) throw new Error('H287 validation is not 289/289 PASS.');
function replaceOnce(file, from, to) {
  const parts = read(file).split(from);
  if (parts.length !== 2) throw new Error(`${file}: expected one ${from}, got ${parts.length - 1}`);
  write(file, parts[0] + to + parts[1]);
}
for (const file of ['PROGRESS.md', 'TASKS.md']) replaceOnce(file, '指定研究validator目標289項。', '指定研究validator 289/289 PASS。');
replaceOnce('CODEX_HANDOFF.md', '研究驗收待跑（目標289項）', '研究驗收289/289 PASS');
replaceOnce('DEBUG_HANDOFF.md', '- **H287研究驗收待跑（目標289項）**', '- **H287研究驗收289/289 PASS**');
replaceOnce('README.md', '指定研究validator目標289項。', '指定研究validator 289/289 PASS。');
replaceOnce('README.md', '指定研究驗證器目標289項。', '指定研究驗證器289/289 PASS。');
replaceOnce('docs/research/akb-2006-odaiba-august12-weather-cancellation-and-cafe-surprise-h287.md', '289/289 PASS', '289/289 PASS');
const summary = JSON.parse(read('output/r15-summary.json'));
summary.research_validation_passed = 289;
summary.research_validation_failed = 0;
summary.research_validation_note = '289/289 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 289, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log('H287 validation result recorded: 289/289 PASS.');
