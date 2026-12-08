import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`);
const archive = 'output/r15/h638-validation.json';
if (!existsSync(resolve(root, archive))) copyFileSync(resolve(root, 'output/r15/research-validation.json'), resolve(root, archive));
const bytes = readFileSync(resolve(root, archive));
const resultData = JSON.parse(bytes.toString('utf8'));
if (resultData.passed !== 641 || resultData.failed !== 0 || resultData.checks?.length !== 641) throw new Error('H638 archive must show 641/641 PASS and 0 FAIL.');
const sha256 = createHash('sha256').update(bytes).digest('hex').toUpperCase();
const result = '641/641 PASS, 0 FAIL';

const inventoryPath = 'data/research/2026-10-25-akb-milestones/akb-2012-candidate-stopline-h638.json';
const inventory = read(inventoryPath);
inventory.validation = { status: 'passed', command: 'node scripts/validate-r15-research.mjs', passed: 641, failed: 0, archive, archiveSha256: sha256, scope: 'Existing candidate funnel, raw index boundary and partial member-year arithmetic only; not runtime or gameplay acceptance.' };
writeJson(inventoryPath, inventory);
const matrixPath = 'config/qa/history-interaction-matrix.json';
const matrix = read(matrixPath);
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H638');
if (!checkpoint) throw new Error('H638 history matrix row is missing.');
checkpoint.validation_result = result;
checkpoint.validation_sha256 = sha256;
writeJson(matrixPath, matrix);
const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
summary.h638_2012_candidate_stopline.validationResult = result;
summary.h638_2012_candidate_stopline.validationSha256 = sha256;
writeJson(summaryPath, summary);

const update = (path, replacements) => {
  let text = readFileSync(resolve(root, path), 'utf8');
  for (const [from, to] of replacements) {
    if (text.includes(from)) text = text.replace(from, to);
    else if (!text.includes(to)) throw new Error(`Cannot update ${path}; text not found: ${from}`);
  }
  writeFileSync(resolve(root, path), text);
};
update('docs/research/akb-2012-candidate-stopline-h638.md', [[
  '研究validator通過前本記錄為pending；未動v0.11、存檔／replay或runtime，`runtime_verified=false`。',
  `指定研究validator通過${result}；封存\`${archive}\`，SHA-256 \`${sha256}\`。本檢查不驗玩法；未動v0.11、存檔／replay或runtime，\`runtime_verified=false\`。`,
]]);
update('PROGRESS.md', [
  ['# H638｜候選池收口並轉玩法接線（研究驗證待跑）', `# H638｜候選池收口並轉玩法接線（${result}）`],
  ['指定研究validator待跑，無新增資料／玩法；runtime_verified=false', `指定研究validator${result}，SHA-256 \`${sha256}\`；無新增資料／玩法，runtime_verified=false`],
]);
update('TASKS.md', [
  ['# H638｜2×候選已達標；停止逐列清空raw索引', `# H638｜2×候選已達標；停止逐列清空raw索引（${result}）`],
  ['- [ ] 執行唯一指定`node scripts/validate-r15-research.mjs`後封存H638；`runtime_verified=false`。', `- [x] 唯一指定研究validator ${result}；封存SHA-256 \`${sha256}\`。研究驗證不是實玩，\`runtime_verified=false\`。`],
]);
update('README.md', [
  ['# 最新budget交接：H638（2×候選池已達；研究驗證待跑）', `# 最新budget交接：H638（2×候選池已達；${result}）`],
  ['研究驗證待跑，`runtime_verified=false`。', `指定研究驗證${result}，SHA-256 \`${sha256}\`；\`runtime_verified=false\`。`],
]);
update('CODEX_HANDOFF.md', [[
  '唯一指定研究validator待跑；通過後封存H638並同步hash。研究資料不代表實玩。下一步優先把已有2012作品卡接至一條依年齡、地域、生活、工時、財力及熟悉度變化的可玩路線；開發驗收依目前handoff限制。',
  `唯一指定validator通過${result}，封存\`${archive}\`（SHA-256 \`${sha256}\`）；研究資料不代表實玩。下一步優先把已有2012作品卡接至一條依年齡、地域、生活、工時、財力及熟悉度變化的可玩路線；未核清runtime驗收限制前不宣稱可玩。`,
]]);
update('DEBUG_HANDOFF.md', [[
  '# H638 debug交接｜2×候選止線與玩法入口（研究驗證待跑）',
  `# H638 debug交接｜2×候選止線與玩法入口（${result}）`,
]]);
update('DEBUG_HANDOFF.md', [[
  '請只跑`node scripts/validate-r15-research.mjs`，封存H638驗證；保留`runtime_verified=false`及H637以前封存。下一步接已有事件進玩法，不開外部泛搜。',
  `指定validator通過${result}，封存\`${archive}\`（SHA-256 \`${sha256}\`）；保留\`runtime_verified=false\`及H637以前封存。下一步接已有事件進玩法，不開外部泛搜。`,
]]);
process.stdout.write(`${result}\n${sha256}\n`);
