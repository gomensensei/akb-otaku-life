import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const result = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (result.passed !== 382 || result.failed !== 0) throw new Error('H376 research validator is not 382/382 PASS.');
if (summary.latest_research_batch !== 'H376' || summary.research_validation?.passed !== 382 || summary.research_validation?.failed !== 0) {
  throw new Error('H376 summary does not match the passing validator result.');
}

const changes = new Map([
  ['PROGRESS.md', [
    ['研究validator待執行', '指定研究validator **382/382 PASS**'],
    ['- [ ] H376：沿用來源分層，轉查一條未重複的2007–2008成員／地域／媒體接觸材料；不把單人回憶擴成群體規則。', '- [x] H376已完成；原定問題由2008-03-05同期ORICON研究生甄選報道回應。下一項H377：續查有直讀來源的2008媒體、劇場或成員工作材料。'],
  ]],
  ['TASKS.md', [
    ['研究validator待執行', '指定研究validator **382/382 PASS**'],
    ['- [ ] H376：找一條不同於單人劇場回憶的新年度／地區接觸來源，先去重，再決定是否新增事件或人年候選。', '- [x] H376已完成：新增直接開啟的ORICON同期報道並保留規則／個人／地域未知。下一項H377：找2008年其他可直讀的媒體、劇場或成員工作來源。'],
  ]],
  ['CODEX_HANDOFF.md', [
    ['研究validator待執行', '指定研究validator **382/382 PASS**'],
    ['- **下一項H376**：拓展2007–2008非重複接觸材料；尊重單人回憶與官方規則的差異。', '- **下一項H377**：延續2008年當時媒體／劇場／成員工作研究，優先直接可讀的同期來源；不從未取回的官方要項推演細節。'],
  ]],
  ['README.md', [
    ['研究validator待執行', '指定研究validator **382/382 PASS**'],
    ['- 下一步H376：以有來源的非重複2007–2008資料延伸歷史互動，不把單一粉絲回憶變成普遍規則。', '- 下一步H377：延續2008年同期媒體／劇場／成員工作研究，保持不同入坑年份與個人接觸分支。'],
  ]],
  ['RESEARCH_REPORT.md', [['研究validator待執行', '指定研究validator **382/382 PASS**']]],
  ['SOURCE_INVENTORY.md', [['研究驗證器待執行', '指定研究validator **382/382 PASS**']]],
]);

for (const [file, pairs] of changes) {
  let text = read(file);
  for (const [before, after] of pairs) {
    if (!text.includes(before)) throw new Error(`Expected H376 handoff text missing in ${file}: ${before}`);
    text = text.replace(before, after);
  }
  write(file, text);
}

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — after H376 (validation pending)', '## Current checkpoint — after H376');
debug = debug.replace('- Runtime, save/replay, and frozen v0.11 remain unchanged. Run only `node scripts/validate-r15-research.mjs`; no build/game/browser/save/replay tests.', '- Runtime, save/replay, and frozen v0.11 remain unchanged. Latest approved research validator: `node scripts/validate-r15-research.mjs` — 382 passed, 0 failed.');
debug = debug.replace('- After validation, finalize the H376 pass count, then continue with a distinct 2008 evidence thread.', '- Next H377: continue with a distinct 2008 media, theater, or member-work source. No build, simulation, save/replay, or browser test.');
write('DEBUG_HANDOFF.md', debug);
console.log('H376 validator and handoff records finalized: 382 passed, 0 failed.');
