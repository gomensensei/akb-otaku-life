import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 562 || validation.counts.sources !== 2149 || validation.counts.claims !== 2259 || validation.counts.group_events !== 1602) throw new Error('Expected H555 validation 562/562 and current research totals are not present.');
const h555 = validation.checks.find((row) => row.name.startsWith('H555 separates SKE48'));
if (h555?.status !== 'PASS') throw new Error('H555-specific validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H555' || summary.history_matrix_rows !== 540 || summary.history_matrix_checks !== 539 || summary.history_matrix_gaps !== 522) throw new Error('H555 summary baseline changed.');
Object.assign(summary, {
  h555_validated: true,
  h555_validation_passed: validation.passed,
  h555_validation_failed: validation.failed,
  h555_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-2009-ske-c3-hong-kong-stage-h555.md', 'RESEARCH_REPORT.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = content.replace('## H555｜SKE48 C3香港地域活動（指定研究驗收待跑）', '## H555｜SKE48 C3香港地域活動（研究驗收562/562 PASS）');
    content = content.replace('- 預期總數2149來源／2259主張／1602群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣540列／539 checks／522 gaps。Research-only；runtime／存檔／replay／v0.11未改。', '- 總數2149來源／2259主張／1602群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣540列／539 checks／522 gaps。Research-only；runtime／存檔／replay／v0.11未改。\n- 指定 `node scripts/validate-r15-research.mjs`：562/562 PASS、0 FAIL；包含H555來源／日期精度／票價界線檢查及H538–H554累積相容斷言。只驗研究資料與凍結v0.11完整性，不代表遊戲實玩。');
  } else if (path === 'TASKS.md') {
    content = content.replace('- [ ] 執行指定研究驗收器，核對H538–H554歷史兼容及H555來源／事件／矩陣。', '- [x] 執行指定研究驗收器：562/562 PASS、0 FAIL；核對H538–H554歷史兼容及H555來源／事件／矩陣。');
  } else if (path === 'CODEX_HANDOFF.md') {
    content = content.replace('## Latest research checkpoint — H555 (designated validator pending)', '## Latest research checkpoint — H555 (designated validator passed 562/562)');
    content = content.replace('Run only node scripts/validate-r15-research.mjs. Research-only;', 'The designated `node scripts/validate-r15-research.mjs` passed 562/562 with 0 failures, including H555 and H538–H554 compatibility checks. Research-only;');
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = content.replace('## H555 validation checkpoint — pending', '## H555 validation checkpoint — passed 562/562');
    content = content.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Validate that 2009-04-26 stays a scheduled stage date, while Nippon Crown confirms occurrence only in April; preserve unspecified access/cast/as-run details and frozen v0.11.', '- Result: designated `node scripts/validate-r15-research.mjs` passed 562/562, 0 failures; H538–H554 compatibility checks also passed. No build/game/browser tests. Preserve that 2009-04-26 is a scheduled stage date, while Nippon Crown confirms occurrence only in April; retain unspecified access/cast/as-run details and frozen v0.11.');
  } else if (path === 'README.md') {
    content = content.replace('Validation pending; this is research-only, and runtime/save/replay/frozen v0.11 are unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 562/562 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.');
  } else if (path === 'RESEARCH_REPORT.md') {
    content = content.replace('research-only。研究稿：docs/research/akb-2009-ske-c3-hong-kong-stage-h555.md。', 'research-only。指定 `node scripts/validate-r15-research.mjs`：562/562 PASS、0 FAIL；驗證只涵蓋研究索引與凍結v0.11，不代表遊戲實玩。研究稿：docs/research/akb-2009-ske-c3-hong-kong-stage-h555.md。');
  } else {
    content = content.replace('研究資料驗證不等於已實裝或實玩。', '指定 `node scripts/validate-r15-research.mjs`：562/562 PASS、0 FAIL；驗證研究索引與凍結v0.11完整性，不等於已實裝或實玩。');
  }
  write(path, content);
}
console.log(JSON.stringify({ batch: 'H555', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-ske-c3-hong-kong-stage-h555.md'] }));
