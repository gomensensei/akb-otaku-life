import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 560 || validation.counts.sources !== 2146 || validation.counts.claims !== 2257 || validation.counts.group_events !== 1600) throw new Error('The expected H553 research validation result is not present.');
const h553 = validation.checks.find((row) => row.name.startsWith('H553 records Team KII'));
if (h553?.status !== 'PASS') throw new Error('H553-specific validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H553' || summary.history_matrix_rows !== 538 || summary.history_matrix_checks !== 537 || summary.history_matrix_gaps !== 520) throw new Error('The H553 summary baseline changed.');
Object.assign(summary, {
  h553_validated: true,
  h553_validation_passed: validation.passed,
  h553_validation_failed: validation.failed,
  h553_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

let progress = read('PROGRESS.md');
progress = progress.replace('## H553｜SKE48 Team KII名古屋劇場初日（指定研究驗收待跑）', '## H553｜SKE48 Team KII名古屋劇場初日（研究驗收560/560 PASS）');
progress = progress.replace('- 新增2來源／1主張／1群體事件／1矩陣gap；預期2146來源／2257主張／1600事件／5570候選／3688日期facts；矩陣538列／537 checks／520 gaps。Research-only；runtime／存檔／replay／v0.11未改。', '- 新增2來源／1主張／1群體事件／1矩陣gap；總數2146來源／2257主張／1600事件／5570候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣538列／537 checks／520 gaps。Research-only；runtime／存檔／replay／v0.11未改。');
progress = progress.replace('## H552｜SKE48到AKB48劇場的四場預定演出與票務入口', '- 指定 `node scripts/validate-r15-research.mjs`：560/560 PASS、0 FAIL；H553來源／群體事件／矩陣專屬核對及H538–H552歷史相容檢查全部通過。只驗研究資料與凍結v0.11完整性，不代表runtime或瀏覽器實玩。\n\n## H552｜SKE48到AKB48劇場的四場預定演出與票務入口');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('- [ ] 執行指定研究驗收器，確認H552歷史相容視圖及H553新增資料。', '- [x] 執行指定研究驗收器：560/560 PASS、0 FAIL；確認H552歷史相容視圖及H553新增資料。');
write('TASKS.md', tasks);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest research checkpoint — H553 (designated validator pending)', '## Latest research checkpoint — H553 (designated validator passed 560/560)');
handoff = handoff.replace('Run only node scripts/validate-r15-research.mjs. Research-only;', 'The designated `node scripts/validate-r15-research.mjs` passed 560/560 with 0 failures, including H553 and the H538–H552 compatibility checks. Research-only;');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## H553 validation checkpoint — pending', '## H553 validation checkpoint — passed 560/560');
debug = debug.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve the attributed/approximate status of the four-times-capacity report and staff impression; keep frozen v0.11.', '- Result: designated `node scripts/validate-r15-research.mjs` passed 560/560, 0 failures; H538–H552 compatibility checks also passed. No build/game/browser tests. Preserve the attributed/approximate status of the four-times-capacity report and staff impression; keep frozen v0.11.');
write('DEBUG_HANDOFF.md', debug);

let readme = read('README.md');
readme = readme.replace('Validation is pending; research-only, runtime/save/replay/frozen v0.11 unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 560/560 with 0 failures. This verifies research-data integrity, not playable runtime or browser behavior; runtime/save/replay/frozen v0.11 unchanged.');
write('README.md', readme);

let report = read('docs/research/akb-2009-ske-team-k2-first-stage-h553.md');
report = report.replace('研究稿不代表runtime可玩。', '指定 `node scripts/validate-r15-research.mjs`：560/560 PASS、0 FAIL，包含H553專屬核對及H538–H552歷史相容檢查。驗證僅涵蓋研究資料與凍結版本界線，不代表runtime可玩。');
write('docs/research/akb-2009-ske-team-k2-first-stage-h553.md', report);

console.log(JSON.stringify({ batch: 'H553', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-2009-ske-team-k2-first-stage-h553.md'] }));
