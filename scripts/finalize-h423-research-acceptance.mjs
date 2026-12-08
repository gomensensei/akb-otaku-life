import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validation = JSON.parse(readFileSync(resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed !== 429 || validation.failed !== 0 || validation.scope !== 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough'
  || validation.checks.find((row) => row.name.includes('H423 verifies the 2016 LOVE TRIP'))?.status !== 'PASS') {
  throw new Error('H423 designated validator is not 429/429 PASS; handoff was not updated.');
}

const rootResult = '- H423驗收：1,695來源／1,726主張／1,278群體記錄／4,430成員候選；421身份／1,070已知人年（完整分母未知）／2,895日期證據；矩陣411列／410檢查／393缺口／16部分／2僅參考／0完整；`node scripts/validate-r15-research.mjs`：429/429 PASS、0 FAIL。research-only，runtime／存檔／replay／凍結v0.11未改。';
const tasksResult = '- H423驗收：429/429 PASS、0 FAIL；矩陣411／410／393。資料檢查不代表實玩；runtime／存檔／replay／凍結v0.11未改。';
const handoffResult = '- Validator: `node scripts/validate-r15-research.mjs` → 429/429 PASS, 0 FAIL (research-data integrity and frozen-version checks only; not gameplay).';
const reportPath = 'docs/research/akb-2016-love-trip-drama-baseball-media-paths-h423.md';
const link = `詳見[H423研究稿](${reportPath}).`;

function editLines(path, edit) {
  const absolute = resolve(root, path);
  const original = readFileSync(absolute, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  const lines = original.split(/\r?\n/);
  edit(lines);
  writeFileSync(absolute, lines.join(eol), 'utf8');
}
function appendResultAfterH423(path, result) {
  editLines(path, (lines) => {
    const index = lines.findIndex((line) => line.includes('[H423研究稿](' + reportPath + ')'));
    if (index < 0) throw new Error(`H423 index row missing in ${path}`);
    if (lines[index + 1]?.includes('H423驗收')) return;
    lines.splice(index + 1, 0, result);
  });
}

for (const path of ['README.md', 'PROGRESS.md', 'RESEARCH_REPORT.md']) appendResultAfterH423(path, rootResult);

editLines('CODEX_HANDOFF.md', (lines) => {
  const index = lines.findIndex((line) => line.startsWith('- - [x] H423'));
  if (index >= 0) lines[index] = lines[index].replace(/^- /, '');
  const validatorIndex = lines.findIndex((line) => line.includes('Validator result pending the designated research check.'));
  if (validatorIndex >= 0) lines[validatorIndex] = handoffResult;
  if (!lines.some((line) => line === handoffResult)) throw new Error('CODEX_HANDOFF H423 validator result is missing.');
});
editLines('DEBUG_HANDOFF.md', (lines) => {
  const index = lines.findIndex((line) => line.includes('Validator result pending the designated research check.'));
  if (index >= 0) lines[index] = handoffResult;
  if (!lines.some((line) => line === handoffResult)) throw new Error('DEBUG_HANDOFF H423 validator result is missing.');
});

editLines('TASKS.md', (lines) => {
  const index = lines.findIndex((line) => line.startsWith('- [x] H423：'));
  if (index < 0) throw new Error('TASKS H423 entry is missing.');
  if (!lines[index + 1]?.startsWith('- H423驗收：')) lines.splice(index + 1, 0, tasksResult);
});
editLines('SOURCE_INVENTORY.md', (lines) => {
  const index = lines.findIndex((line) => line.includes('[H423研究稿](' + reportPath + ')'));
  if (index < 0) throw new Error('SOURCE_INVENTORY H423 entry is missing.');
  if (!lines[index + 1]?.includes('429/429 PASS')) lines.splice(index + 1, 0, '- 指定研究驗收器：429/429 PASS、0 FAIL；區域收視、玩家接觸與個人年度映射仍未知，未接runtime。');
});
editLines(reportPath, (lines) => {
  const index = lines.findIndex((line) => line.startsWith('- 指定驗收器只驗研究資料一致性'));
  if (index >= 0) lines[index] = '- 指定驗收器 `node scripts/validate-r15-research.mjs`：429/429 PASS、0 FAIL。它只驗研究資料一致性及凍結版本，不等於遊戲實玩、存檔重播或瀏覽器驗收。';
  if (!lines.some((line) => line.includes('429/429 PASS、0 FAIL'))) throw new Error('H423 research report validator result is missing.');
});

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (summary.latest_research_batch !== 'H423') throw new Error('H423 is no longer the latest batch; summary was not updated.');
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: 429, failed: 0, scope: validation.scope };
writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log('H423 acceptance result synchronized across research and handoff docs.');
