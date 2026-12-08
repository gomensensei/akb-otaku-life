import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H465' || validation.passed !== 473 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H465 without 473/473 validation: ${validation.passed}/${validation.failed}.`);
}
const resultLine = '- `node scripts/validate-r15-research.mjs`：473/473 PASS、0 FAIL（R15研究索引與凍結v0.11完整性；不代表runtime、存檔、replay或實玩）。';

for (const path of ['PROGRESS.md', 'TASKS.md']) {
  let value = read(path);
  const start = value.indexOf('## H465｜第70回NHK紅白「紅白世界選抜SP」與跨年玩家入口');
  if (start < 0) throw new Error(`${path} lacks the H465 checkpoint.`);
  const end = value.indexOf('\n## H464', start);
  if (end < 0) throw new Error(`${path} lacks the H464 boundary after H465.`);
  let block = value.slice(start, end).replace('（研究已寫入，驗收待跑）', '（已驗收 473/473）');
  if (!block.includes('473/473 PASS')) block = block.replace(/\n- 下一步：/, `\n${resultLine}\n- runtime／存檔／replay／凍結v0.11未改；研究候選未接入玩法。\n- 下一步：`);
  if (path === 'TASKS.md') block = block.replace('## H465｜第70回NHK紅白「紅白世界選抜SP」與跨年玩家入口（已驗收 473/473）', '## H465完成／已驗收（473/473）｜第70回NHK紅白「紅白世界選抜SP」');
  value = value.slice(0, start) + block + value.slice(end);
  write(path, value);
}

let report = read('docs/research/akb-2019-kohaku-world-selection-and-member-access-h465.md');
report = report.replace('- 指定研究驗收器待跑；研究驗收不等於runtime、存檔、replay或遊戲實玩。',
  '- 指定研究驗收器 `node scripts/validate-r15-research.mjs`：473/473 PASS、0 FAIL。研究驗收不等於runtime、存檔、replay或遊戲實玩。');
write('docs/research/akb-2019-kohaku-world-selection-and-member-access-h465.md', report);

write('README.md', read('README.md').replace('Research-only; validator pending.', 'Research-only; validator 473/473 PASS.'));
let index = read('RESEARCH_REPORT.md');
index = index.replace('## H465｜第70回紅白「紅白世界選抜SP」跨年舞台（驗收待跑）', '## H465｜第70回紅白「紅白世界選抜SP」跨年舞台（已驗收 473/473）');
index = index.replace(' gap；research-only。詳見[H465研究稿]', ' gap；473/473 PASS，research-only。詳見[H465研究稿]');
write('RESEARCH_REPORT.md', index);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H465 (research applied; validator pending)', '## Latest checkpoint — H465 (validated 473/473)');
handoff = handoff.replace('- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 473/473 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('CODEX_HANDOFF.md', handoff);
let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H465 (research applied; validator pending)', '## Current checkpoint — H465 (validated 473/473)');
debug = debug.replace('- Pending designated research validator only. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 473/473 PASS, 0 FAIL; scope is research-data/frozen-v0.11 integrity only. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

console.log(JSON.stringify({ batch: 'H465', validation: `${validation.passed}/${validation.passed} PASS`, failed: validation.failed,
  updated: ['PROGRESS.md','TASKS.md','README.md','RESEARCH_REPORT.md','SOURCE_INVENTORY.md (already updated)',
    'CODEX_HANDOFF.md','DEBUG_HANDOFF.md','docs/research/akb-2019-kohaku-world-selection-and-member-access-h465.md'] }, null, 2));
