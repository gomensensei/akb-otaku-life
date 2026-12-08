import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 566 || validation.counts.sources !== 2157 || validation.counts.claims !== 2263 || validation.counts.group_events !== 1606) {
  throw new Error('Expected H559 validation 566/566 and current research totals are not present.');
}
const h559 = validation.checks.find((row) => row.name.startsWith('H559 records the Osaka Team K stop'));
const h558 = validation.checks.find((row) => row.name.startsWith('H558 records one source-bounded Team B Nagoya'));
const h549 = validation.checks.find((row) => row.name.startsWith('H549 expands'));
if (h559?.status !== 'PASS' || h558?.status !== 'PASS' || h549?.status !== 'PASS') throw new Error('H559, H558 or cumulative compatibility validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H559' || summary.history_matrix_rows !== 544 || summary.history_matrix_checks !== 543 || summary.history_matrix_gaps !== 526) {
  throw new Error('H559 summary baseline changed.');
}
Object.assign(summary, {
  h559_validated: true,
  h559_validation_passed: validation.passed,
  h559_validation_failed: validation.failed,
  h559_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

const replaceOnce = (content, from, to, path) => {
  const count = content.split(from).length - 1;
  if (count !== 1) throw new Error(`${path}: expected one replacement target, found ${count}: ${from}`);
  return content.replace(from, to);
};

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-bunshin-no-jutsu-team-k-osaka-h559.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = replaceOnce(content, '## H559｜2009「分身の術ツアー」Team K大阪與DVD回看入口（指定研究驗收待跑）', '## H559｜2009「分身の術ツアー」Team K大阪與DVD回看入口（研究驗收566/566 PASS）', path);
    content = replaceOnce(content, '預期總庫2157來源／2263主張／1606群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣544／543 checks／526 gaps。稿：docs/research/akb-2009-bunshin-no-jutsu-team-k-osaka-h559.md。runtime、存檔、replay、v0.11未改。', '總庫2157來源／2263主張／1606群體事件／5586成員候選；421身份／1304已知member-years（完整分母unknown）；矩陣544／543 checks／526 gaps。稿：docs/research/akb-2009-bunshin-no-jutsu-team-k-osaka-h559.md。runtime、存檔、replay、v0.11未改。\n- 指定 `node scripts/validate-r15-research.mjs`：566/566 PASS、0 FAIL；H559與H538–H558累積相容檢查全通過。只驗研究索引與凍結v0.11完整性，不代表模擬或瀏覽器實玩。', path);
  } else if (path === 'TASKS.md') {
    content = replaceOnce(content, '- [ ] 執行指定 `node scripts/validate-r15-research.mjs`，檢查H559與H538–H558累積相容性。', '- [x] 執行指定 `node scripts/validate-r15-research.mjs`：566/566 PASS、0 FAIL；檢查H559與H538–H558累積相容性。', path);
  } else if (path === 'CODEX_HANDOFF.md') {
    content = replaceOnce(content, '## Latest research checkpoint — H559 (designated validator pending)', '## Latest research checkpoint — H559 (designated validator passed 566/566)', path);
    content = replaceOnce(content, 'Expected totals: 2157 sources / 2263 claims / 1606 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 544 rows / 543 checks / 526 gaps. Report:', 'Final totals: 2157 sources / 2263 claims / 1606 group events / 5586 member candidates; 421 identities / 1304 known member-years (full denominator unknown); matrix 544 rows / 543 checks / 526 gaps. `node scripts/validate-r15-research.mjs` passed 566/566 with 0 failures, including H559, H558 and cumulative compatibility checks; this does not verify gameplay or browser behavior. Report:', path);
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = replaceOnce(content, '## H559 validation checkpoint — pending', '## H559 validation checkpoint — passed 566/566', path);
    content = replaceOnce(content, '- Expected totals: 2157 sources, 2263 claims, 1606 events, 5586 member candidates; matrix 544 / 543 / 526.\n- Run only `node scripts/validate-r15-research.mjs`. No build/game/browser tests. Keep the Team K list as scheduled-only, retain direct-open 404/cache-miss limitations, and do not infer ticket terms, audience, SKE guests, inventory or player purchase/attendance.', '- Final totals: 2157 sources, 2263 claims, 1606 events, 5586 member candidates; matrix 544 / 543 / 526.\n- Result: designated `node scripts/validate-r15-research.mjs` passed 566/566, 0 failures; H559/H558 and cumulative compatibility checks passed. No build/game/browser tests were run. Keep the Team K list as scheduled-only, retain direct-open 404/cache-miss limitations, and do not infer ticket terms, audience, SKE guests, inventory or player purchase/attendance. Research-only; runtime/save/replay/frozen v0.11 unchanged.', path);
  } else if (path === 'README.md') {
    content = replaceOnce(content, 'designated validation pending; runtime/save/replay/frozen v0.11 unchanged.', 'the designated `node scripts/validate-r15-research.mjs` passed 566/566 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.', path);
  } else if (path === 'RESEARCH_REPORT.md') {
    content = replaceOnce(content, '- 新增1來源／重用3來源／1主張／1群體事件／1 matrix gap；0成員日期presence／identity／member-year。指定驗收待跑；研究稿：', '- 新增1來源／重用3來源／1主張／1群體事件／1 matrix gap；0成員日期presence／identity／member-year。指定 `node scripts/validate-r15-research.mjs`：566/566 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表遊戲實玩。研究稿：', path);
  } else {
    content = replaceOnce(content, '指定validator仍待跑；runtime、存檔、replay與凍結v0.11不變。未接入runtime；沒有成員個人題材。', '指定 `node scripts/validate-r15-research.mjs`：566/566 PASS、0 FAIL；僅驗研究索引與凍結v0.11完整性，不代表已實裝或實玩。runtime、存檔、replay與凍結v0.11不變；未接入runtime，沒有成員個人題材。', path);
  }
  write(path, content);
}

console.log(JSON.stringify({ batch: 'H559', passed: validation.passed, failed: validation.failed, totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps }, updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'SOURCE_INVENTORY.md', 'docs/research/akb-2009-bunshin-no-jutsu-team-k-osaka-h559.md'] }));
