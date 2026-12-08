import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H471' || validation.passed !== 479 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H471 without 479/479 research validation: ${validation.passed}/${validation.failed}.`);
}

let progress = read('PROGRESS.md');
progress = progress.replace('（研究資料已寫入，驗收待跑）', '（已驗收 479/479）');
progress = progress.replace('- H471 research-only；指定研究驗收器待跑；runtime／存檔／replay未改。', '- `node scripts/validate-r15-research.mjs`：479/479 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表runtime或實玩）。\n- 本批research-only；runtime／存檔／replay未改，未實玩。詳見[H471研究稿](docs/research/akb-2021-valentine-live-battle-and-schedule-change-h471.md)。');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H471｜情人節料理直播：已入庫，驗收待跑', '## H471完成／已驗收（479/479）｜情人節料理直播');
tasks = tasks.replace('- [ ] 跑指定研究驗收器並更新完成交接；runtime／存檔／replay未驗，不標示為可玩。', '- [x] `node scripts/validate-r15-research.mjs`：479/479 PASS、0 FAIL；來源、事件、矩陣與凍結v0.11完整性通過。\n- [x] 已更新來源索引、研究報告、進度及交接；實演個人名單與結果仍為unknown。\n- [ ] runtime、存檔、replay及玩家實玩未驗；本批不得標示為可玩。');
write('TASKS.md', tasks);

let report = read('docs/research/akb-2021-valentine-live-battle-and-schedule-change-h471.md');
report = report.replace('`node scripts/validate-r15-research.mjs`：479/479 PASS、0 FAIL（研究索引與凍結v0.11完整性，不代表runtime或實玩）。', '`node scripts/validate-r15-research.mjs`：479/479 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表runtime或實玩）。');
write('docs/research/akb-2021-valentine-live-battle-and-schedule-change-h471.md', report);

let reportIndex = read('RESEARCH_REPORT.md');
reportIndex = reportIndex.replace('Research-only; validator pending.', 'Research-only; `node scripts/validate-r15-research.mjs`: 479/479 PASS, 0 FAIL (not gameplay).');
write('RESEARCH_REPORT.md', reportIndex);

let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H471 (research applied; validator pending)', 'Latest research checkpoint — H471 (validated 479/479)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('Latest checkpoint — H471 (research applied; validator pending)', 'Latest checkpoint — H471 (validated 479/479)');
handoff = handoff.replace('- Run only `node scripts/validate-r15-research.mjs`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 479/479 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build, game or browser tests. Research-only; runtime/save/replay unchanged.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('Current checkpoint — H471 (research applied; validator pending)', 'Current checkpoint — H471 (validated 479/479)');
debug = debug.replace('- Run only `node scripts/validate-r15-research.mjs`; do not run build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 479/479 PASS, 0 FAIL. No build/game/browser tests.');
write('DEBUG_HANDOFF.md', debug);

summary.research_validation_passed = 479;
summary.research_validation_failed = 0;
summary.research_validation_note = 'H471 validated; research-data and frozen-v0.11 integrity only, not gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 479, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { ...summary.latest_research_batch_counts, validated_checks: 479, validation_failed: 0 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H471', passed: 479, failed: 0, researchOnly: true, runtimeChanged: false }, null, 2));
