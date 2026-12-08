import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 225 || validation.failed !== 0) throw new Error('H225 finalization requires 225 PASS and zero validator failures.');

const passLine = 'research validator 225/225 PASS';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  const lines = read(p).split(/\r?\n/);
  const current = lines.findIndex((line) => line.startsWith('- H225 (2026-11-03)'));
  if (current < 0) throw new Error(`Missing H225 marker in ${p}`);
  lines[current] = lines[current].replace('research validator待執行', passLine);
  write(p, lines.join('\n'));
}
{
  let text = read('TASKS.md');
  text = text.replace(/(H225[^\r\n]*?)研究validator待執行/u, `$1${passLine}`);
  text = text.replace(/研究validator待執行/u, passLine);
  write('TASKS.md', text);
}
for (const p of ['README.md', 'SOURCE_INVENTORY.md']) write(p, read(p).replace(/研究validator待執行/gu, passLine));
{
  const p = 'docs/research/akb-2006-nippon-seinenkan-day2-shuffle-fan-route-h225.md';
  const text = read(p).replace('History matrix 226列（225項檢查／209缺口／16局部／1參考／0完整）。全部research-only；', 'History matrix 226列（225項檢查／209缺口／16局部／1參考／0完整），研究validator 225/225 PASS。全部research-only；');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = JSON.parse(read(p));
  summary.research_validation_passed = 225;
  summary.research_validation_failed = 0;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 225, failed: 0, artifact: 'output/r15/research-validation.json' };
  write(p, `${JSON.stringify(summary, null, 2)}\n`);
}
console.log('H225 final documentation synced from output/r15/research-validation.json (225 PASS, 0 FAIL).');
