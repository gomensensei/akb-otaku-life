import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H464' || validation.passed !== 472 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H464 without 472/472 validation: ${validation.passed}/${validation.failed}.`);
}
const resultLine = '- `node scripts/validate-r15-research.mjs`：472/472 PASS、0 FAIL（R15研究索引與凍結v0.11完整性；不代表runtime、存檔、replay或實玩）。';

for (const path of ['PROGRESS.md', 'TASKS.md']) {
  let value = read(path);
  const start = value.indexOf('## H464｜《AKBINGO!》最終回與前成員回顧');
  if (start < 0) throw new Error(`${path} lacks the H464 checkpoint.`);
  const end = value.indexOf('\n## H463｜', start);
  if (end < 0) throw new Error(`${path} lacks the H463 boundary after H464.`);
  let block = value.slice(start, end);
  block = block.replace('（研究已寫入，驗收待跑）', '（已驗收 472/472）');
  block = block.replace(/\n- 下一步：/, `\n${resultLine}\n- runtime／存檔／replay／凍結v0.11未改；全部內容research-only。\n- 下一步：`);
  if (path === 'TASKS.md') block = block.replace('## H464｜《AKBINGO!》最終回與前成員回顧（已驗收 472/472）', '## H464完成／已驗收（472/472）｜《AKBINGO!》最終回與前成員回顧');
  value = value.slice(0, start) + block + value.slice(end);
  write(path, value);
}

let report = read('docs/research/akb-2019-akbingo-final-broadcast-and-alumni-echo-h464.md');
report = report.replace('- 套用後待跑指定研究驗收器；驗收僅覆蓋研究資料與凍結v0.11完整性，不代表runtime、存檔、replay或瀏覽器實玩。',
  '- 指定研究驗收器 `node scripts/validate-r15-research.mjs`：472/472 PASS、0 FAIL。驗收只覆蓋研究索引與凍結v0.11完整性，不代表runtime、存檔、replay或瀏覽器實玩。');
write('docs/research/akb-2019-akbingo-final-broadcast-and-alumni-echo-h464.md', report);

let readme = read('README.md').replace('Research-only; validator pending.', 'Research-only; validator 472/472 PASS.');
write('README.md', readme);
let index = read('RESEARCH_REPORT.md');
index = index.replace('## H464｜《AKBINGO!》最終回、深夜播出與前成員回顧（驗收待跑）', '## H464｜《AKBINGO!》最終回、深夜播出與前成員回顧（已驗收 472/472）');
index = index.replace('；research-only。詳見[H464研究稿]', '；472/472 PASS，research-only。詳見[H464研究稿]');
write('RESEARCH_REPORT.md', index);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H464 (research applied; validator pending)', '## Latest checkpoint — H464 (validated 472/472)');
handoff = handoff.replace('- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 472/472 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('CODEX_HANDOFF.md', handoff);
let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H464 (research applied; validator pending)', '## Current checkpoint — H464 (validated 472/472)');
debug = debug.replace('- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 472/472 PASS, 0 FAIL; scope is research-data/frozen-v0.11 integrity only. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({ batch: 'H464', validation: `${validation.passed}/${validation.passed} PASS`, failed: validation.failed,
  updated: ['PROGRESS.md', 'TASKS.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md (already updated)',
    'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'docs/research/akb-2019-akbingo-final-broadcast-and-alumni-echo-h464.md'] }, null, 2));
