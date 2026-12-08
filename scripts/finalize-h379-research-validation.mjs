import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, text) => writeFileSync(resolve(root, file), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (validation.passed !== 385 || validation.failed !== 0) throw new Error('H379 validator is not 385/385 PASS.');
if (summary.latest_research_batch !== 'H379' || summary.research_validation?.passed !== 385 || summary.research_validation?.failed !== 0) {
  throw new Error('H379 summary does not match the passing validator result.');
}

for (const file of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md']) {
  let text = read(file);
  if (!text.includes('指定研究validator待執行')) throw new Error(`H379 pending validator status missing in ${file}.`);
  text = text.replaceAll('指定研究validator待執行', '指定研究validator **385/385 PASS**');
  text = text.replace('- [ ] 新增S1507–S1508／C1536–C1537／1筆group-only預定活動記錄及矩陣H379。', '- [x] 新增S1507–S1508／C1536–C1537／1筆group-only預定活動記錄及矩陣H379。');
  write(file, text);
}
{
  let text = read('SOURCE_INVENTORY.md');
  if (!text.includes('研究驗證器待執行')) throw new Error('H379 source inventory pending status missing.');
  text = text.replace('研究驗證器待執行', '指定研究validator **385/385 PASS**');
  write('SOURCE_INVENTORY.md', text);
}
{
  const text = read('docs/research/akb-2008-akb059-viewer-filming-cooperation-h379.md');
  if (!text.includes('指定研究驗證器跑完後記錄為 **385/385 PASS**')) throw new Error('H379 report pass status missing.');
}
{
  let text = read('DEBUG_HANDOFF.md');
  text = text.replace('## Current checkpoint — after H379 (validation pending)', '## Current checkpoint — after H379');
  text = text.replace('- After validation, finalize H379 and pursue H380 by trying to retrieve the original post or an independent contemporaneous completion report.', '- Latest approved research validator: `node scripts/validate-r15-research.mjs` — 385 passed, 0 failed. Next H380: try to retrieve the original post or an independent contemporaneous completion report.');
  write('DEBUG_HANDOFF.md', text);
}
console.log('H379 validator and handoff records finalized: 385 passed, 0 failed.');
