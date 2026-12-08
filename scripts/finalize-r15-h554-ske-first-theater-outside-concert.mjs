import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 561 || validation.counts.sources !== 2147 || validation.counts.claims !== 2258 || validation.counts.group_events !== 1601) throw new Error('The expected H554 research validation result is not present.');
const h554 = validation.checks.find((row) => row.name.startsWith('H554 records SKE48’s first theater-outside solo concert'));
if (h554?.status !== 'PASS') throw new Error('H554-specific validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H554' || summary.history_matrix_rows !== 539 || summary.history_matrix_checks !== 538 || summary.history_matrix_gaps !== 521) throw new Error('The H554 summary baseline changed.');
Object.assign(summary, {
  h554_validated: true,
  h554_validation_passed: validation.passed,
  h554_validation_failed: validation.failed,
  h554_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-2009-ske-first-theater-outside-solo-concert-h554.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = content.replace('## H554｜SKE48首次劇場外單獨演唱會與後來的DVD入口（指定研究驗收待跑）', '## H554｜SKE48首次劇場外單獨演唱會與後來的DVD入口（研究驗收561/561 PASS）');
    content = content.replace('預期總數2147來源／2258主張／1601群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣539列／538 checks／521 gaps。', '總數2147來源／2258主張／1601群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣539列／538 checks／521 gaps。');
    content = content.replace('- 指定 `node scripts/validate-r15-research.mjs`：561/561 PASS、0 FAIL；H554專屬來源／事件／矩陣檢查及H538–H553歷史相容檢查全部通過。只驗研究資料與凍結v0.11完整性，不代表runtime或實玩。', '- 指定 `node scripts/validate-r15-research.mjs`：561/561 PASS、0 FAIL；H554專屬來源／事件／矩陣檢查及H538–H553歷史相容檢查全部通過。只驗研究資料與凍結v0.11完整性，不代表runtime或實玩.');
    content = content.replace('Research-only；runtime／存檔／replay／v0.11未改。\n- 總數2147', 'Research-only；runtime／存檔／replay／v0.11未改。\n- 指定 `node scripts/validate-r15-research.mjs`：561/561 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表runtime或實玩。\n- 總數2147');
  } else if (path === 'TASKS.md') {
    content = content.replace('- [ ] 執行指定研究驗收器，確認H553歷史相容及H554新增資料。', '- [x] 執行指定研究驗收器：561/561 PASS、0 FAIL；確認H553歷史相容及H554新增資料。');
  } else if (path === 'CODEX_HANDOFF.md') {
    content = content.replace('## Latest research checkpoint — H554 (designated validator pending)', '## Latest research checkpoint — H554 (designated validator passed 561/561)');
    content = content.replace('Run only node scripts/validate-r15-research.mjs. Research-only;', 'The designated `node scripts/validate-r15-research.mjs` passed 561/561 with 0 failures, including H554 and H538–H553 compatibility checks. Research-only;');
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = content.replace('## H554 validation checkpoint — pending', '## H554 validation checkpoint — passed 561/561');
    content = content.replace('- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Preserve that sources are retrospective official records and do not imply original ticket access or a player’s attendance/DVD viewing; keep frozen v0.11.', '- Result: designated `node scripts/validate-r15-research.mjs` passed 561/561, 0 failures; H538–H553 compatibility checks also passed. No build/game/browser tests. Preserve that sources are retrospective official records and do not imply original ticket access or a player’s attendance/DVD viewing; keep frozen v0.11.');
  } else if (path === 'README.md') {
    content = content.replace('validation pending; runtime/save/replay/frozen v0.11 unchanged.', 'the designated `node scripts/validate-r15-research.mjs` passed 561/561 with 0 failures. This validates research data/frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 unchanged.');
  } else {
    content = content.replace('指定研究驗證器結果另記於進度；驗收只代表研究資料／凍結v0.11完整性，不代表遊戲實玩。', '指定 `node scripts/validate-r15-research.mjs`：561/561 PASS、0 FAIL，包含H554專屬檢查與H538–H553歷史相容檢查。驗收只代表研究資料／凍結v0.11完整性，不代表遊戲實玩。');
  }
  write(path, content);
}
console.log(JSON.stringify({ batch: 'H554', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'docs/research/akb-2009-ske-first-theater-outside-solo-concert-h554.md'] }));
