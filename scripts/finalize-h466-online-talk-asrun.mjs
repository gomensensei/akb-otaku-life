import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const write = (p, v) => writeFileSync(resolve(root, p), v, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H466' || validation.passed !== 474 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H466 without 474/474 validation: ${validation.passed}/${validation.failed}.`);
}
const resultLine = '- `node scripts/validate-r15-research.mjs`：474/474 PASS、0 FAIL（R15研究資料／凍結v0.11完整性；不代表runtime或實玩）。';

let progress = read('PROGRESS.md');
progress = progress.replace('（研究已寫入，驗收待跑）', '（已驗收 474/474）');
progress = progress.replace('- 指定驗收器待跑；research-only，runtime／存檔／replay／凍結v0.11未改。詳見[H466研究稿]', `${resultLine}\n- 本批仍為research-only；runtime／存檔／replay／凍結v0.11未改，沒有聲稱已實玩。詳見[H466研究稿]`);
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H466｜線上お話し会實施回報與玩家可及性（驗收待跑）', '## H466完成／已驗收（474/474）｜線上お話し會實施回報與玩家可及性');
tasks = tasks.replace('- [ ] 跑指定研究驗收器，驗證來源引用、人年／日期與v0.11凍結邊界；其後依結果更新交接。', '- [x] `node scripts/validate-r15-research.mjs`：474/474 PASS、0 FAIL；僅驗資料引用、人年／日期與凍結邊界。');
write('TASKS.md', tasks);

let report = read('docs/research/akb-2020-online-talk-asrun-and-access-h466.md');
report = report.replace('- 指定驗收器待跑；本批資料research-only，不代表事件已接入runtime或已完成遊戲實玩。', '- `node scripts/validate-r15-research.mjs`：474/474 PASS、0 FAIL。此為研究資料驗收，不代表事件已接入runtime、存檔／replay相容或完成遊戲實玩；本批仍research-only。');
write('docs/research/akb-2020-online-talk-asrun-and-access-h466.md', report);

let index = read('RESEARCH_REPORT.md');
index = index.replace('Research-only; validator pending.', 'Research-only; `node scripts/validate-r15-research.mjs`: 474/474 PASS, 0 FAIL (not gameplay).');
write('RESEARCH_REPORT.md', index);
let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H466 (validator pending)', 'Latest research checkpoint — H466 (validated 474/474)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H466 (research applied; validator pending)', '## Latest checkpoint — H466 (validated 474/474)');
handoff = handoff.replace('- Pending: node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 474/474 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay/frozen v0.11 unchanged; no gameplay claim.');
handoff = handoff.replace('## Latest checkpoint — H465 (validated 473/473)', '## Previous checkpoint — H465 (validated 473/473)');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H466 (research applied; validator pending)', '## Current checkpoint — H466 (validated 474/474)');
debug = debug.replace('Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '`node scripts/validate-r15-research.mjs`: 474/474 PASS, 0 FAIL. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
debug = debug.replace('## Current checkpoint — H465 (validated 473/473)', '## Previous checkpoint — H465 (validated 473/473)');
write('DEBUG_HANDOFF.md', debug);

Object.assign(summary, {
  research_validation_passed: 474, research_validation_failed: 0,
  research_validation_note: 'H466 validated: research-data integrity and frozen-v0.11 checks only; not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 474, failed: 0, artifact: 'output/r15/research-validation.json' },
});
write('output/r15-summary.json', JSON.stringify(summary, null, 2) + '\n');

console.log(JSON.stringify({ batch: 'H466', passed: validation.passed, failed: validation.failed,
  updated: ['PROGRESS.md','TASKS.md','README.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','H466 report','r15-summary.json'],
  researchOnly: true, runtimeChanged: false }, null, 2));
