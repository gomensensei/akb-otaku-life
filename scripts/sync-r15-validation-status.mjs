import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const report = JSON.parse(read('output/r15/research-validation.json'));
const total = report.checks?.length ?? 0;
if (!total || report.failed !== 0 || report.passed !== total) {
  throw new Error(`Research validation is not all-pass: ${report.passed}/${total} PASS, ${report.failed} FAIL`);
}
function replaceLine(path, prefixes, replacement) {
  const options = Array.isArray(prefixes) ? prefixes : [prefixes];
  const lines = read(path).split(/\r?\n/);
  const index = lines.findIndex((line) => options.some((prefix) => line.startsWith(prefix)));
  if (index < 0) throw new Error(`Missing ${options.join(' or ')} in ${path}`);
  lines[index] = replacement;
  write(path, lines.join('\n'));
}

replaceLine('PROGRESS.md', '- 研究資料驗收', `- 研究資料驗收 **${report.passed}/${total} PASS**；只核研究資料、身份與人年鍵、分層目標、來源鏈及0.11凍結檔hash，不代表runtime玩法、browser、故事分支或舊存檔replay。`);
replaceLine('TASKS.md', '- [x] History matrix', `- [x] History matrix 58項（16局部／41缺口／1參考／0完整）；研究validator **${report.passed}/${total} PASS**，0.11 frozen hashes維持通過。`);
replaceLine('CODEX_HANDOFF.md', '- 最新命令：', `- 最新命令：node scripts/apply-2010-janken-cinema-h58.mjs → node scripts/build-member-year-coverage.mjs → node scripts/finalize-r15-h58-records.mjs → node scripts/validate-r15-research.mjs；研究驗收${report.passed}/${total} PASS。報告docs/research/akb-2010-janken-tournament-and-cinema-relay.md；3個具名賽果共用1 topic，runtime未接入。`);
replaceLine('DEBUG_HANDOFF.md', '- History matrix', `- History matrix 58項（16局部／41缺口／1參考／0完整），研究驗收${report.passed}/${total} PASS；覆蓋126/362達所屬分層參考線、236不足。`);
let inventory = read('SOURCE_INVENTORY.md');
inventory = inventory.replace('H58研究驗收待執行，不代表runtime或browser可玩。', `H58研究驗收${report.passed}/${total} PASS，不代表runtime或browser可玩。`);
write('SOURCE_INVENTORY.md', inventory);

console.log(JSON.stringify({ result: 'PASS', passed: report.passed, failed: report.failed, synchronized: ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'SOURCE_INVENTORY.md'] }, null, 2));
