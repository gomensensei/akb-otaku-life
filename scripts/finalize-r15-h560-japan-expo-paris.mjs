import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 567 || validation.counts.sources !== 2160 || validation.counts.claims !== 2264 || validation.counts.group_events !== 1607) throw new Error('Expected H560 validation 567/567 and current research totals are not present.');
const h560 = validation.checks.find((row) => row.name.startsWith('H560 records the Paris Japan Expo live'));
const h559 = validation.checks.find((row) => row.name.startsWith('H559 records the Osaka Team K stop'));
const h558 = validation.checks.find((row) => row.name.startsWith('H558 records one source-bounded Team B Nagoya'));
if (h560?.status !== 'PASS' || h559?.status !== 'PASS' || h558?.status !== 'PASS') throw new Error('H560 or preceding tour checkpoint validation failed.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H560' || summary.history_matrix_rows !== 545 || summary.history_matrix_checks !== 544 || summary.history_matrix_gaps !== 527) throw new Error('H560 summary baseline changed.');
Object.assign(summary, { h560_validated: true, h560_validation_passed: validation.passed, h560_validation_failed: validation.failed, h560_validation_scope: validation.scope });
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

const replaceOnce = (content, from, to, path) => {
  const count = content.split(from).length - 1;
  if (count === 0 && content.includes(to)) return content;
  if (count !== 1) throw new Error(`${path}: expected one replacement target, found ${count}: ${from}`);
  return content.replace(from, to);
};
for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-japan-expo-paris-h560.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = replaceOnce(content, '## H560｜Japan Expo Paris 2009海外現場與新聞入口（指定研究驗收待跑）', '## H560｜Japan Expo Paris 2009海外現場與新聞入口（研究驗收567/567 PASS）', path);
    content = replaceOnce(content, '預期總庫2160來源／2264主張／1607群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣545／544 checks／527 gaps。稿：docs/research/akb-2009-japan-expo-paris-h560.md。runtime、存檔、replay、v0.11未改。', '總庫2160來源／2264主張／1607群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣545／544 checks／527 gaps。稿：docs/research/akb-2009-japan-expo-paris-h560.md。runtime、存檔、replay、v0.11未改。\n- 指定 `node scripts/validate-r15-research.mjs`：567/567 PASS、0 FAIL；H560及H538–H559累積相容檢查全通過。只驗研究索引與凍結v0.11完整性，不代表模擬或瀏覽器實玩。', path);
  } else if (path === 'TASKS.md') {
    content = replaceOnce(content, '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，檢查H560及H538–H559累積相容性。', '- [x] 執行指定 `node scripts/validate-r15-research.mjs`：567/567 PASS、0 FAIL；檢查H560及H538–H559累積相容性。', path);
  } else if (path === 'CODEX_HANDOFF.md') {
    content = replaceOnce(content, '## Latest research checkpoint — H560 (designated validator pending)', '## Latest research checkpoint — H560 (designated validator passed 567/567)', path);
    content = replaceOnce(content, 'Expected totals: 2160 sources / 2264 claims / 1607 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 545 rows / 544 checks / 527 gaps. Report:', 'Final totals: 2160 sources / 2264 claims / 1607 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 545 rows / 544 checks / 527 gaps. `node scripts/validate-r15-research.mjs` passed 567/567 with 0 failures, including H560 and H538–H559 compatibility checks; this does not verify gameplay or browser behavior. Report:', path);
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = replaceOnce(content, '## H560 validation checkpoint — pending', '## H560 validation checkpoint — passed 567/567', path);
    content = replaceOnce(content, '- Expected totals: 2160 sources, 2264 claims, 1607 events, 5586 member candidates; matrix 545 / 544 / 527.\n- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Keep the July 3 show report separate from the official two-day 12,000-plus retrospective, retain direct retrieval limits, and do not invent ticket access, cast or player attendance.', '- Final totals: 2160 sources, 2264 claims, 1607 events, 5586 member candidates; matrix 545 / 544 / 527.\n- Result: designated `node scripts/validate-r15-research.mjs` passed 567/567, 0 failures; H560 and H538–H559 compatibility checks passed. No build/game/browser tests were run. Keep the July 3 show report separate from the official two-day 12,000-plus retrospective, retain direct retrieval limits, and do not invent ticket access, cast or player attendance. Research-only; runtime/save/replay/frozen v0.11 unchanged.', path);
  } else if (path === 'README.md') {
    content = replaceOnce(content, 'designated validation pending; runtime/save/replay/frozen v0.11 unchanged.', 'the designated `node scripts/validate-r15-research.mjs` passed 567/567 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.', path);
  } else if (path === 'RESEARCH_REPORT.md') {
    content = replaceOnce(content, '- 新增3來源／重用1來源／1主張／1群體事件／1 matrix gap；0成員列／人年。指定驗收待跑；研究稿：', '- 新增3來源／重用1來源／1主張／1群體事件／1 matrix gap；0成員列／人年。指定 `node scripts/validate-r15-research.mjs`：567/567 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表遊戲實玩。研究稿：', path);
  } else {
    content = replaceOnce(content, '沒有成員個人題材。runtime、存檔、replay與凍結v0.11未改；未接入runtime。', '沒有成員個人題材。指定 `node scripts/validate-r15-research.mjs`：567/567 PASS、0 FAIL；僅驗研究資料與凍結v0.11完整性，不代表已實裝或實玩。runtime、存檔、replay與凍結v0.11未改；未接入runtime。', path);
  }
  write(path, content);
}
console.log(JSON.stringify({ batch: 'H560', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2009-japan-expo-paris-h560.md'] }));
