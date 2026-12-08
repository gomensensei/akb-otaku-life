import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 559 || validation.counts.sources !== 2144 || validation.counts.claims !== 2256 || validation.counts.group_events !== 1599) throw new Error('The expected H552 research validation result is not present.');
const h552 = validation.checks.find((row) => row.name.startsWith('H552 records the SKE48 four-show'));
if (h552?.status !== 'PASS') throw new Error('H552-specific validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H552' || summary.history_matrix_rows !== 537 || summary.history_matrix_checks !== 536 || summary.history_matrix_gaps !== 519) throw new Error('The H552 summary baseline changed.');
Object.assign(summary, {
  h552_validated: true,
  h552_validation_passed: validation.passed,
  h552_validation_failed: validation.failed,
  h552_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

let progress = read('PROGRESS.md');
progress = progress.replace('## H552｜SKE48到AKB48劇場的四場預定演出與票務入口（指定研究驗收待跑）', '## H552｜SKE48到AKB48劇場的四場預定演出與票務入口（研究驗收559/559 PASS）');
progress = progress.replace('- 新增1來源／1主張／1群體排程事件／1矩陣gap；0成員列／身份／人年／日期presence。預期2144來源／2256主張／1599事件／5570成員候選／3688日期facts；矩陣537列／536 checks／519 gaps。Research-only；runtime／存檔／replay／v0.11未改。', '- 新增1來源／1主張／1群體排程事件／1矩陣gap；0成員列／身份／人年／日期presence。總數2144來源／2256主張／1599事件／5570成員候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣537列／536 checks／519 gaps。Research-only；runtime／存檔／replay／v0.11未改。');
progress = progress.replace('## H551｜NHKホール演出後的DVD／CD預約窗口', '- 指定 `node scripts/validate-r15-research.mjs`：559/559 PASS、0 FAIL；包含H552專屬來源／票務／矩陣檢查及H538–H551歷史相容斷言。驗收範圍只涵蓋研究資料與凍結v0.11，不代表遊戲runtime或瀏覽器實玩。\n\n## H551｜NHKホール演出後的DVD／CD預約窗口');
write('PROGRESS.md', progress);

let tasks = read('TASKS.md');
tasks = tasks.replace('- [ ] 執行指定研究驗收器，確認H538–H551累積相容視圖與H552新增資料。', '- [x] 執行指定研究驗收器：559/559 PASS、0 FAIL；確認H538–H551歷史相容檢查及H552新增資料。');
write('TASKS.md', tasks);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest research checkpoint — H552 (designated validator pending)', '## Latest research checkpoint — H552 (designated validator passed 559/559)');
handoff = handoff.replace('The notice gives six application categories, windows and listed slot counts; multiple June 7 sessions require separate emails naming the requested time.', 'The notice gives six application categories, dates/windows and listed slot counts; multiple June 7 sessions require separate emails naming the requested time. The page does not clarify whether the listed June 7 category counts are per performance or shared across the three shows.');
handoff = handoff.replace('Run only node scripts/validate-r15-research.mjs. Research-only;', 'The designated `node scripts/validate-r15-research.mjs` passed 559/559 with 0 failures, including H552 and the H538–H551 historical compatibility checks. Research-only;');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## H552 validation checkpoint — pending', '## H552 validation checkpoint — passed 559/559');
debug = debug.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve announced-only status, overseas unknowns, per-show application and entry-lottery separation, and frozen v0.11.', '- Result: designated `node scripts/validate-r15-research.mjs` passed 559/559, 0 failures. H538–H551 compatibility checks also passed. No build/game/browser tests. Preserve announced-only status, unclear June 7 quota scope, overseas unknowns, per-show application and entry-lottery separation, and frozen v0.11.');
write('DEBUG_HANDOFF.md', debug);

let readme = read('README.md');
readme = readme.replace('The designated validator is pending; research-only, runtime/save/replay/frozen v0.11 unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 559/559 with 0 failures. This is research-data integrity validation, not playable runtime or browser verification; runtime/save/replay/frozen v0.11 unchanged.');
write('README.md', readme);

let report = read('docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md');
report = report.replace('只執行指定研究驗收器；runtime、存檔、replay與凍結v0.11未改。', '指定 `node scripts/validate-r15-research.mjs`：559/559 PASS、0 FAIL，包含H552票務與矩陣檢查及H538–H551歷史相容檢查。此結果只核研究資料完整性與凍結版本界線，不代表遊戲實玩；runtime、存檔、replay與凍結v0.11未改。');
write('docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md', report);

console.log(JSON.stringify({ batch: 'H552', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-2009-ske-akb-theater-ticket-access-h552.md'] }));
