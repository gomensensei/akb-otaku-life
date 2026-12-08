import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (validation.passed !== 384 || validation.failed !== 0) throw new Error('H378 validator is not 384/384 PASS.');
if (summary.latest_research_batch !== 'H378' || summary.research_validation?.passed !== 384 || summary.research_validation?.failed !== 0) {
  throw new Error('H378 summary does not match the passing validator result.');
}

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes('研究驗證器待執行') && !text.includes('指定研究validator待執行')) throw new Error(`H378 pending validator status missing in ${file}.`);
  text = text.replaceAll('研究驗證器待執行', '指定研究validator **384/384 PASS**');
  text = text.replaceAll('指定研究validator待執行', '指定研究validator **384/384 PASS**');
  text = text.replace('- [ ] 新增S1504–S1506／C1530–C1535、3筆group事件與3筆一期生共享成員工作候選。', '- [x] 新增S1504–S1506／C1530–C1535、3筆group事件與3筆一期生共享成員工作候選。');
  text = text.replaceAll('下一項H378：持續補查2008年公開媒體／劇場／成員工作。', '該待辦已由H378完成。');
  write(file, text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('研究驗證器待執行')) throw new Error('H378 source inventory pending validator status missing.');
  text = text.replace('研究驗證器待執行', '指定研究validator **384/384 PASS**');
  write('SOURCE_INVENTORY.md', text);
}
{
  let text = read('docs/research/akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md');
  if (!text.includes('研究驗證器執行後記錄為 **384/384 PASS**')) throw new Error('H378 research report pass result is missing.');
  write('docs/research/akb-2008-mendol-no3b-regional-broadcast-quiz-and-rerun-h378.md', text);
}
{
  let text = read('DEBUG_HANDOFF.md');
  text = text.replace('## Current checkpoint — after H378 (validation pending)', '## Current checkpoint — after H378');
  text = text.replace('- After validation, finalize the H378 pass count, then continue H379.', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 384 passed, 0 failed. Continue H379.');
  write('DEBUG_HANDOFF.md', text);
}
console.log('H378 validator and handoff records finalized: 384 passed, 0 failed.');
