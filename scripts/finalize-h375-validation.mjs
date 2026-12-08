import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const report = JSON.parse(read('output/r15/research-validation.json'));
if (report.passed !== 381 || report.failed !== 0) throw new Error('H375 research validator is not 381/381 PASS.');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H375' || summary.research_validation?.passed !== 381 || summary.research_validation?.failed !== 0) {
  throw new Error('H375 top-level summary does not match the passing research validator.');
}
const replaceRequired = (file, pairs) => {
  let text = read(file);
  for (const [before, after] of pairs) {
    if (!text.includes(before)) throw new Error(`Expected text missing in ${file}: ${before.slice(0, 70)}`);
    text = text.replace(before, after);
  }
  write(file, text);
};

replaceRequired('PROGRESS.md', [['研究validator待執行', '指定研究validator **381/381 PASS**']]);
replaceRequired('TASKS.md', [['研究validator待執行', '指定研究validator **381/381 PASS**']]);
replaceRequired('README.md', [['指定研究validator待跑（預期381項）', '指定研究validator **381/381 PASS**']]);
replaceRequired('RESEARCH_REPORT.md', [['研究validator待執行', '指定研究validator **381/381 PASS**']]);
replaceRequired('DEBUG_HANDOFF.md', [[
  '- Required next check: run only `node scripts/validate-r15-research.mjs`; if it passes, finalize handoff counts, then continue H376. No build, simulation, save/replay, or browser test.',
  '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 381 passed, 0 failed.\n- Next H376: investigate a distinct 2007–2008 member, regional, or media-contact source. No build, simulation, save/replay, or browser test.',
]]);
console.log('H375 validation result finalized across progress and handoff files.');
