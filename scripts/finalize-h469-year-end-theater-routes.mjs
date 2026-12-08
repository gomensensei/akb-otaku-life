import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H469' || validation.passed !== 477 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H469 without 477/477 research validation: ${validation.passed}/${validation.failed}.`);
}

let progress = read('PROGRESS.md');
progress = progress.replace('（研究已寫入，驗收待跑）', '（已驗收 477/477）');
progress = progress.replace('- 本批research-only。', '- `node scripts/validate-r15-research.mjs`：477/477 PASS、0 FAIL（研究索引／凍結v0.11完整性，不代表runtime或實玩）。\n- 本批research-only；runtime／存檔／replay未改，未實玩。');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H469｜大晦日劇場公演：候補抽選與配信平台（驗收待跑）', '## H469完成／已驗收（477/477）｜大晦日劇場公演：候補抽選與配信平台');
tasks = tasks.replace('- [ ] 跑指定研究驗收器，核對計數及凍結邊界，再更新交接。', '- [x] `node scripts/validate-r15-research.mjs`：477/477 PASS、0 FAIL；僅研究索引與凍結版本完整性。');
write('TASKS.md', tasks);

let report = read('docs/research/akb-2020-year-end-theater-performance-access-h469.md');
report = report.replace('- research-only；指定驗收器只核對研究索引及凍結v0.11，不等於runtime、存檔、replay或遊戲內實玩。', '- `node scripts/validate-r15-research.mjs`：477/477 PASS、0 FAIL（研究索引與凍結v0.11完整性，不代表runtime或實玩）。本批research-only；runtime、存檔、replay未改。');
write('docs/research/akb-2020-year-end-theater-performance-access-h469.md', report);

let reportIndex = read('RESEARCH_REPORT.md');
reportIndex = reportIndex.replace('Research-only; validator pending. See [H469 report]', 'Research-only; `node scripts/validate-r15-research.mjs`: 477/477 PASS, 0 FAIL (not gameplay). See [H469 report]');
write('RESEARCH_REPORT.md', reportIndex);

let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H469 (validator pending)', 'Latest research checkpoint — H469 (validated 477/477)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H469 (research applied; validator pending)', '## Latest checkpoint — H469 (validated 477/477)');
handoff = handoff.replace('## Latest checkpoint — H468 (validated 476/476)', '## Previous checkpoint — H468 (validated 476/476)');
handoff = handoff.replace('- Run only node scripts/validate-r15-research.mjs. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 477/477 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). Research-only; runtime/save/replay unchanged.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H469 (research applied; validator pending)', '## Current checkpoint — H469 (validated 477/477)');
debug = debug.replace('## Current checkpoint — H468 (validated 476/476)', '## Previous checkpoint — H468 (validated 476/476)');
debug = debug.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 477/477 PASS, 0 FAIL. No build/game/browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

Object.assign(summary, {
  research_validation_passed: 477, research_validation_failed: 0,
  research_validation_note: 'H469 validated; research-data and frozen-v0.11 integrity only, not gameplay.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 477, failed: 0, artifact: 'output/r15/research-validation.json' },
});
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H469', passed: validation.passed, failed: validation.failed, researchOnly: true, runtimeChanged: false }, null, 2));
