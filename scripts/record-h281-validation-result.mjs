import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const result = JSON.parse(read('output/r15/research-validation.json'));
if (result.passed !== 283 || result.failed !== 0 || result.checks.find((row) => row.name === 'H281 separates the Odaiba schedule from its single-day witness')?.status !== 'PASS') {
  throw new Error('H281 final documentation requires the exact 283/283 research-validator pass.');
}
function replaceOnce(file, before, after) {
  const text = read(file);
  const parts = text.split(before);
  if (parts.length !== 2) throw new Error(`${file}: expected one ${before}, found ${parts.length - 1}`);
  write(file, parts[0] + after + parts[1]);
}
replaceOnce('PROGRESS.md', '指定研究validator目標283項。', '指定研究validator 283/283 PASS。');
replaceOnce('TASKS.md', '指定研究validator目標283項。', '指定研究validator 283/283 PASS。');
replaceOnce('CODEX_HANDOFF.md', '研究驗收待跑（目標283項）', '研究驗收283/283 PASS');
replaceOnce('DEBUG_HANDOFF.md', '- **H281研究驗收待跑（目標283項）**', '- **H281研究驗收283/283 PASS**');
replaceOnce('README.md', '指定研究validator目標283項。', '指定研究validator 283/283 PASS。');
replaceOnce('README.md', '指定研究驗證器目標283項。', '指定研究驗證器283/283 PASS。');
const summary = JSON.parse(read('output/r15-summary.json'));
summary.research_validation_passed = result.passed;
summary.research_validation_failed = result.failed;
summary.research_validation_note = '283/283 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: result.passed, failed: result.failed,
  artifact: 'output/r15/research-validation.json',
};
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log('H281 research validation recorded: 283/283 PASS.');
