import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);
const archivePath = 'output/r15/h637-validation.json';
const currentPath = 'output/r15/research-validation.json';
if (!existsSync(resolve(root, archivePath))) copyFileSync(resolve(root, currentPath), resolve(root, archivePath));
const archivedBytes = readFileSync(resolve(root, archivePath));
const validation = JSON.parse(archivedBytes.toString('utf8'));
if (validation.passed !== 640 || validation.failed !== 0 || validation.checks?.length !== 640) {
  throw new Error(`Expected archived H637 validator 640/640 PASS; received ${validation.passed}/${validation.checks?.length} and ${validation.failed} failures.`);
}
const sha256 = createHash('sha256').update(archivedBytes).digest('hex').toUpperCase();
const result = '640/640 PASS, 0 FAIL';

const inventoryPath = 'data/research/2026-10-25-akb-milestones/akb-2012-mandatory-work-crosswalk-h637.json';
const inventory = read(inventoryPath);
inventory.validation = {
  status: 'passed',
  command: 'node scripts/validate-r15-research.mjs',
  passed: validation.passed,
  failed: validation.failed,
  archive: archivePath,
  archiveSha256: sha256,
  scope: 'Existing-card product inventory, source linkage and partial 2012 assignment arithmetic only; not gameplay, save or replay acceptance.',
  runtimeVerified: false,
};
writeJson(inventoryPath, inventory);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H637');
if (!checkpoint) throw new Error('H637 history-matrix checkpoint is missing.');
checkpoint.validation_result = result;
checkpoint.validation_sha256 = sha256;
writeJson(matrixPath, matrix);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.h637_2012_mandatory_work_crosswalk.validation_result = result;
summary.h637_2012_mandatory_work_crosswalk.validation_sha256 = sha256;
writeJson(summaryPath, summary);

const update = (path, replacements) => {
  let text = readFileSync(resolve(root, path), 'utf8');
  for (const [from, to] of replacements) {
    if (text.includes(from)) text = text.replace(from, to);
    else if (!text.includes(to)) throw new Error(`Cannot update ${path}; expected text not found: ${from}`);
  }
  writeFileSync(resolve(root, path), text);
};
update('docs/research/akb-2012-mandatory-work-crosswalk-h637.md', [[
  '研究validator通過前本記錄為pending；其範圍只驗現有卡、來源連結及預算算式，不是實玩驗收。',
  `指定研究驗證器通過${result}；封存\`${archivePath}\`，SHA-256 \`${sha256}\`。範圍只驗現有卡、來源連結及預算算式，不是實玩驗收。`,
]]);
update('PROGRESS.md', [
  ['# H637｜2012必納個人作品先行回對（研究驗證待跑）', `# H637｜2012必納個人作品先行回對（${result}）`],
  ['指定研究驗證器尚待執行，資料為research-only、runtime_verified=false', `指定研究驗證器${result}，SHA-256 \`${sha256}\`；資料為research-only、runtime_verified=false`],
]);
update('TASKS.md', [
  ['# H637｜2012必納個人作品與有界候選池', `# H637｜2012必納個人作品與有界候選池（${result}）`],
  ['- [ ] 執行唯一指定`node scripts/validate-r15-research.mjs`，封存H637並同步hash。', `- [x] 執行唯一指定研究validator，${result}；封存SHA-256 \`${sha256}\`。`],
]);
update('README.md', [
  ['# 最新budget交接：H637（2012必納個人作品先行；研究驗證待跑）', `# 最新budget交接：H637（2012必納個人作品先行；${result}）`],
  ['指定研究驗證器待跑，`runtime_verified=false`。下一步一次盤點H589餘49列，event-family去重後才計獨立事件需求，2×比較／3×封頂。', `指定研究驗證器${result}，封存SHA-256 \`${sha256}\`；\`runtime_verified=false\`。下一步一次盤點H589餘49列，event-family去重後才計獨立事件需求，2×比較／3×封頂。`],
]);
update('CODEX_HANDOFF.md', [[
  '**驗收限制：**首次validator成功後複製`output/r15/research-validation.json`至`output/r15/h637-validation.json`，計SHA-256並更新H637 JSON、matrix checkpoint、summary、PROGRESS、README、TASKS、雙handoff；再重跑指定validator。不要跑build、TypeScript、game、browser、save/replay或unit tests。保留v0.11／舊save/replay；`runtime_verified=false`。下一批只審H589餘49列一輪，再按獨立事件需求2×／最多3×候選止線。',
  `**驗收結果：**指定validator通過${result}，封存\`${archivePath}\`（SHA-256 \`${sha256}\`），並同步H637 JSON、matrix、summary及交接。這只驗研究索引與計算，不是遊戲驗收。不要跑build、TypeScript、game、browser、save/replay或unit tests。保留v0.11／舊save/replay；\`runtime_verified=false\`。下一批只審H589餘49列一輪，再按獨立事件需求2×／最多3×候選止線。`,
]]);
update('DEBUG_HANDOFF.md', [[
  '# H637 debug交接｜mandatory work crosswalk待驗證',
  `# H637 debug交接｜${result}`,
]]);
update('DEBUG_HANDOFF.md', [[
  'H637 builder已建立報告、JSON、summary及matrix checkpoint；五項來源均重用現有產品卡source alias：AKB15-S2196、AKB15-S2195/S2199、AKB15-S2198。請只跑`node scripts/validate-r15-research.mjs`；待通過後封存validator output至H637 archive、更新hash，再重跑一次。研究驗證只核現存卡／來源交叉及計算，不是runtime驗收。`runtime_verified=false`；H636與更早封存不可覆寫。',
  `H637指定validator通過${result}，封存\`${archivePath}\`（SHA-256 \`${sha256}\`）；驗證只核現存卡、來源連結及局部差額。runtime/save/replay未驗，\`runtime_verified=false\`。沿用H636與更早封存，不可覆寫。`,
]]);

process.stdout.write(`${result}\n${sha256}\n`);
