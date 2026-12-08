import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');

let validator = read('scripts/validate-r15-research.mjs');
const replacements = [
  ['sources.length === 1311', 'sources.length === 1312'],
  ['claims.length === 1322', 'claims.length === 1324'],
  ['groupEvents.length === 1048', 'groupEvents.length === 1049'],
  ['historyMatrix.counts.rows === 273', 'historyMatrix.counts.rows === 274'],
  ['historyMatrix.counts.checks === 272', 'historyMatrix.counts.checks === 273'],
  ['historyMatrix.counts.gap === 256', 'historyMatrix.counts.gap === 257'],
];
for (const [from, to] of replacements) {
  const occurrences = validator.split(from).length - 1;
  if (occurrences === 0) throw new Error(`Expected validator checkpoint not found: ${from}`);
  validator = validator.replaceAll(from, to);
}
write('scripts/validate-r15-research.mjs', validator);

const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
if (run.status !== 0) { console.error(run.stdout); console.error(run.stderr); throw new Error('R15 research validator still fails.'); }
const result = JSON.parse(read('output/r15/research-validation.json'));
if (result.passed !== 287 || result.failed !== 0) throw new Error(`Expected 287/287, received ${result.passed}/${result.passed + result.failed}.`);

const passed = '287/287 PASS';
for (const file of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(file);
  if (!text.includes('指定研究validator目標287項。')) throw new Error(`${file}: pending validation marker missing.`);
  write(file, text.replace('指定研究validator目標287項。', `指定研究validator ${passed}。`));
}
let handoff = read('CODEX_HANDOFF.md');
if (!handoff.includes('研究驗收待跑（目標287項）')) throw new Error('CODEX_HANDOFF H285 pending marker missing.');
handoff = handoff.replace('研究驗收待跑（目標287項）', `研究驗收${passed}`);
write('CODEX_HANDOFF.md', handoff);
let debug = read('DEBUG_HANDOFF.md');
if (!debug.includes('- **H285研究驗收待跑（目標287項）**')) throw new Error('DEBUG_HANDOFF H285 pending marker missing.');
debug = debug.replace('- **H285研究驗收待跑（目標287項）**', `- **H285研究驗收${passed}**`);
write('DEBUG_HANDOFF.md', debug);
let readme = read('README.md');
if (!readme.includes('指定研究validator目標287項。') || !readme.includes('指定研究驗證器目標287項。')) throw new Error('README pending validation markers missing.');
readme = readme.replace('指定研究validator目標287項。', `指定研究validator ${passed}。`);
readme = readme.replace('指定研究驗證器目標287項。', `指定研究驗證器${passed}。`);
write('README.md', readme);

const summary = JSON.parse(read('output/r15-summary.json'));
summary.research_validation_passed = result.passed;
summary.research_validation_failed = result.failed;
summary.research_validation_note = `${passed}, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.`;
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: result.passed, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
const occurrences = Object.fromEntries(replacements.map(([from]) => [from, (read('scripts/validate-r15-research.mjs').split(from).length - 1)]));
console.log(JSON.stringify({ batch: 'H285 reconciliation', validator: `${result.passed}/${result.passed} PASS`, stale_checkpoint_occurrences_remaining: occurrences }, null, 2));
