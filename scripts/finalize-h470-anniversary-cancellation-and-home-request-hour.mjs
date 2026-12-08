import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H470' || validation.passed !== 478 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H470 without 478/478 research validation: ${validation.passed}/${validation.failed}.`);
}

let progress = read('PROGRESS.md');
progress = progress.replace('（研究資料已寫入，驗收待跑）', '（已驗收 478/478）');
progress = progress.replace('- H470 research-only；`node scripts/validate-r15-research.mjs`待跑；runtime／存檔／replay未改。', '- `node scripts/validate-r15-research.mjs`：478/478 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表runtime或實玩）。\n- 本批research-only；runtime／存檔／replay未改，未實玩。詳見[H470研究稿](docs/research/akb-2021-15th-anniversary-cancellation-and-home-request-hour-h470.md)。');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H470｜取消與在家直播：已入庫，驗收待跑', '## H470完成／已驗收（478/478）｜取消與在家直播');
tasks = tasks.replace('- [ ] 跑指定研究驗收器，檢查凍結v0.11及來源／矩陣資料。', '- [x] `node scripts/validate-r15-research.mjs`：478/478 PASS、0 FAIL；僅研究資料與凍結版本完整性。');
tasks = tasks.replace('- [ ] 更新交接並保留未核實的逐場實演、完整出演表、海外資格及觀眾／玩家結果為unknown。', '- [x] 已更新來源索引、矩陣、PROGRESS、README及交接；未核實的逐場實演、完整出演表、海外資格及觀眾／玩家結果保留unknown。\n- [ ] runtime、存檔、replay及玩家實玩未驗；本批不得標示為可玩。');
write('TASKS.md', tasks);

let report = read('docs/research/akb-2021-15th-anniversary-cancellation-and-home-request-hour-h470.md');
report = report.replace('- 驗收器只檢查來源連結、事件狀態、研究矩陣與凍結v0.11完整性，不驗runtime或實玩。H470保持research-only；runtime、存檔、replay未改。', '- `node scripts/validate-r15-research.mjs`：478/478 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表runtime或實玩）。H470保持research-only；runtime、存檔、replay未改。');
write('docs/research/akb-2021-15th-anniversary-cancellation-and-home-request-hour-h470.md', report);

let reportIndex = read('RESEARCH_REPORT.md');
reportIndex = reportIndex.replace('Research-only; validator pending.', 'Research-only; `node scripts/validate-r15-research.mjs`: 478/478 PASS, 0 FAIL (not gameplay).');
write('RESEARCH_REPORT.md', reportIndex);

let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H470 (research applied; validator pending)', 'Latest research checkpoint — H470 (validated 478/478)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('Latest checkpoint — H470 (research applied; validator pending)', 'Latest checkpoint — H470 (validated 478/478)');
handoff = handoff.replace('- Run only `node scripts/validate-r15-research.mjs`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 478/478 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build, game or browser tests. Research-only; runtime/save/replay unchanged.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('Current checkpoint — H470 (research applied; validator pending)', 'Current checkpoint — H470 (validated 478/478)');
debug = debug.replace('- Run only `node scripts/validate-r15-research.mjs`; do not run build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 478/478 PASS, 0 FAIL. No build/game/browser tests.');
write('DEBUG_HANDOFF.md', debug);

summary.research_validation_passed = 478;
summary.research_validation_failed = 0;
summary.research_validation_note = 'H470 validated; research-data and frozen-v0.11 integrity only, not gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 478, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { ...summary.latest_research_batch_counts, validated_checks: 478, validation_failed: 0 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H470', passed: 478, failed: 0, researchOnly: true, runtimeChanged: false }, null, 2));
