import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);
const validationPath = 'output/r15/h636-validation.json';
const validation = read(validationPath);
if (validation.passed !== 639 || validation.failed !== 0 || validation.checks.length !== 639) {
  throw new Error(`Expected H636 research validation 639/639 PASS; got ${validation.passed}/${validation.checks.length} with ${validation.failed} failures.`);
}
const validationSha256 = createHash('sha256').update(readFileSync(resolve(root, validationPath))).digest('hex').toUpperCase();
const validationResult = `${validation.passed}/${validation.checks.length} PASS, 0 FAIL`;

const crosswalkPath = 'data/research/2026-10-25-akb-milestones/akb-2012-shared-member-topic-crosswalk-h636.json';
const crosswalk = read(crosswalkPath);
crosswalk.validation = {
  command: 'node scripts/validate-r15-research.mjs',
  status: 'passed',
  passed: validation.passed,
  failed: validation.failed,
  archive: validationPath,
  archiveSha256: validationSha256,
  scope: 'Source crosswalk and budget arithmetic only; no gameplay, save, replay or runtime acceptance.',
  runtimeVerified: false,
};
writeJson(crosswalkPath, crosswalk);

const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.h636_2012_topic_crosswalk.validation_result = validationResult;
summary.h636_2012_topic_crosswalk.validation_sha256 = validationSha256;
summary.h636_2012_topic_crosswalk.runtime_verified = false;
writeJson(summaryPath, summary);

const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H636');
if (!checkpoint) throw new Error('H636 checkpoint is missing from history-interaction-matrix.json.');
checkpoint.validation_result = validationResult;
checkpoint.validation_sha256 = validationSha256;
writeJson(matrixPath, matrix);

const update = (path, replacements) => {
  let content = readFileSync(resolve(root, path), 'utf8');
  for (const [before, after] of replacements) {
    if (content.includes(before)) content = content.replace(before, after);
    else if (!content.includes(after)) throw new Error(`Expected text not found in ${path}: ${before}`);
  }
  writeFileSync(resolve(root, path), content);
};

update('docs/research/akb-2012-shared-member-topic-crosswalk-h636.md', [[
  '指定`node scripts/validate-r15-research.mjs`結果及SHA-256待封存。',
  `指定研究驗證器通過${validationResult}；封存\`${validationPath}\`，SHA-256 \`${validationSha256}\`。這只驗研究資料與計算，\`runtime_verified=false\`。`,
]]);
update('PROGRESS.md', [[
  '指定研究驗證器尚待本輪執行，`runtime_verified=false`',
  `指定研究驗證器${validationResult}，SHA-256 \`${validationSha256}\`；\`runtime_verified=false\``,
]]);
update('README.md', [[
  'H636研究驗證待跑，`runtime_verified=false`。',
  `H636研究驗證${validationResult}，封存SHA-256 \`${validationSha256}\`；\`runtime_verified=false\`。`,
]]);
update('TASKS.md', [[
  '- [ ] 只跑`node scripts/validate-r15-research.mjs`，封存H636並同步SHA-256；研究驗證不能標實玩。',
  `- [x] 只跑指定研究驗證器，通過${validationResult}並封存SHA-256 \`${validationSha256}\`；研究驗證不能標實玩。`,
]]);
update('CODEX_HANDOFF.md', [[
  '當前H636研究validator尚待跑；完成後同步封存、report、matrix checkpoint、summary及雙handoff。只准跑`node scripts/validate-r15-research.mjs`；不要跑build、TypeScript、game、browser、save/replay或unit tests。保留v0.11與舊版save/replay；`runtime_verified=false`。',
  `H636指定研究validator通過${validationResult}，封存\`${validationPath}\`（SHA-256 \`${validationSha256}\`），report、matrix checkpoint及summary已同步；這不驗玩法。只准跑\`node scripts/validate-r15-research.mjs\`；不要跑build、TypeScript、game、browser、save/replay或unit tests。保留v0.11與舊版save/replay；\`runtime_verified=false\`。`,
]]);
update('DEBUG_HANDOFF.md', [[
  '**立即操作：**完成summary、矩陣checkpoint、PROGRESS/TASKS/README/SOURCE_INVENTORY/handoffs，然後只執行`node scripts/validate-r15-research.mjs`。第一輪若pending狀態通過，封存`output/r15/h636-validation.json`並寫入SHA-256，再依驗證結果同步JSON、matrix、summary與報告，最後重跑唯一指定validator確認封存同步。不要跑build、TypeScript、game、browser、save/replay或unit tests。H635及更早的驗收封存不可覆寫。',
  `**已完成本輪首次驗證：**指定validator通過${validationResult}並封存\`${validationPath}\`（SHA-256 \`${validationSha256}\`）；metadata與報告已同步。最後再重跑一次唯一指定validator確認封存同步即可。不要跑build、TypeScript、game、browser、save/replay或unit tests。H635及更早的驗收封存不可覆寫。`,
]]);

process.stdout.write(`${validationResult}\n${validationSha256}\n`);
