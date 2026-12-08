import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H472' || validation.passed !== 480 || validation.failed !== 0) {
  throw new Error(`Refusing to finalize H472 without 480/480 research validation: ${validation.passed}/${validation.failed}.`);
}

let progress = read('PROGRESS.md');
progress = progress.replace('（研究資料已寫入，驗收待跑）', '（已驗收 480/480）');
progress = progress.replace('- H472 research-only；指定研究驗收器待跑；runtime／存檔／replay未改。', '- `node scripts/validate-r15-research.mjs`：480/480 PASS、0 FAIL（研究資料與凍結v0.11完整性，不代表runtime或實玩）。\n- 本批research-only；runtime／存檔／replay未改，未實玩。詳見[H472研究稿](docs/research/akb-2021-white-day-thanks-live-and-later-archive-h472.md)。');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('## H472｜白色情人節直播與選擇性archive：已入庫，驗收待跑', '## H472完成／已驗收（480/480）｜白色情人節直播與選擇性archive');
tasks = tasks.replace('- [ ] 跑指定研究驗收器後更新交接；不得把研究列描述為已實玩。', '- [x] `node scripts/validate-r15-research.mjs`：480/480 PASS、0 FAIL；凍結v0.11與研究索引完整性通過。\n- [x] 更新來源索引、矩陣、成員共享題材及工作交接；全七場出演結果仍為unknown。\n- [ ] runtime、存檔、replay與玩家實玩未驗；本批不得標示為可玩。');
write('TASKS.md', tasks);

let reportIndex = read('RESEARCH_REPORT.md');
reportIndex = reportIndex.replace('Research-only; validator pending.', 'Research-only; `node scripts/validate-r15-research.mjs`: 480/480 PASS, 0 FAIL (not gameplay).');
write('RESEARCH_REPORT.md', reportIndex);

let readme = read('README.md');
readme = readme.replace('Latest research checkpoint — H472 (research applied; validator pending)', 'Latest research checkpoint — H472 (validated 480/480)');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('Latest checkpoint — H472 (research applied; validator pending)', 'Latest checkpoint — H472 (validated 480/480)');
handoff = handoff.replace('- Run only `node scripts/validate-r15-research.mjs`; no build, game or browser tests. Research-only; runtime/save/replay/frozen v0.11 unchanged.', '- `node scripts/validate-r15-research.mjs`: 480/480 PASS, 0 FAIL (research-data/frozen-v0.11 integrity only). No build, game or browser tests. Research-only; runtime/save/replay unchanged.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('Current checkpoint — H472 (research applied; validator pending)', 'Current checkpoint — H472 (validated 480/480)');
debug = debug.replace('- Run only `node scripts/validate-r15-research.mjs`; do not run build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 480/480 PASS, 0 FAIL. No build/game/browser tests.');
write('DEBUG_HANDOFF.md', debug);

summary.research_validation_passed = 480;
summary.research_validation_failed = 0;
summary.research_validation_note = 'H472 validated; research-data and frozen-v0.11 integrity only, not gameplay.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 480, failed: 0, artifact: 'output/r15/research-validation.json' };
summary.latest_research_batch_counts = { ...summary.latest_research_batch_counts, validated_checks: 480, validation_failed: 0 };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ batch: 'H472', passed: 480, failed: 0, sources: 1996, claims: 2091, groupEvents: 1516, memberCandidates: 5341, pointYears: 1279, dateFacts: 3540, matrix: '460/459/442 gap', researchOnly: true, runtimeChanged: false }, null, 2));
