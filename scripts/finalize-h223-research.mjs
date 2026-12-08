import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, value) => writeFileSync(resolve(root, p), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.passed !== 223 || validation.failed !== 0) throw new Error('H223 finalization requires the approved validator to show 223 PASS and zero failures.');

const passLine = '研究validator 223/223 PASS';
for (const p of ['PROGRESS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md']) {
  let text = read(p);
  text = text.replace(/(H223[^\r\n]*?)research validator待執行/u, `$1${passLine}`);
  text = text.replace(/(H222[^\r\n]*?)research validator待執行/u, '$1research validator 222/222 PASS');
  write(p, text);
}
{
  let text = read('TASKS.md');
  text = text.replace(/(H223[^\r\n]*?)research validator待執行/u, `$1${passLine}`);
  text = text.replace(/研究validator待執行/u, passLine);
  write('TASKS.md', text);
}
for (const p of ['README.md', 'SOURCE_INVENTORY.md']) {
  let text = read(p).replace(/研究validator待執行/gu, passLine);
  write(p, text);
}
{
  const p = 'docs/research/akb-2006-hashira-no-kai-autumn-festival-fan-route-h223.md';
  let text = read(p);
  text = text.replace('History matrix 224列（223項檢查／207缺口／16局部／1參考／0完整）。全部內容仍research-only；', 'History matrix 224列（223項檢查／207缺口／16局部／1參考／0完整），研究validator 223/223 PASS。全部內容仍research-only；');
  write(p, text);
}
{
  const p = 'output/r15-summary.json';
  const summary = JSON.parse(read(p));
  summary.research_validation_passed = 223;
  summary.research_validation_failed = 0;
  summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 223, failed: 0, artifact: 'output/r15/research-validation.json' };
  write(p, `${JSON.stringify(summary, null, 2)}\n`);
}
console.log('H223 final documentation synced from output/r15/research-validation.json (223 PASS, 0 FAIL).');
