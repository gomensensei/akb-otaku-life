import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 563 || validation.counts.sources !== 2152 || validation.counts.claims !== 2260 || validation.counts.group_events !== 1603) {
  throw new Error('Expected H556 validation 563/563 and current research totals are not present.');
}
const h556 = validation.checks.find((row) => row.name.startsWith('H556 records SKE48'));
if (h556?.status !== 'PASS') throw new Error('H556-specific validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H556' || summary.history_matrix_rows !== 541 || summary.history_matrix_checks !== 540 || summary.history_matrix_gaps !== 523) {
  throw new Error('H556 summary baseline changed.');
}
Object.assign(summary, {
  h556_validated: true,
  h556_validation_passed: validation.passed,
  h556_validation_failed: validation.failed,
  h556_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

const replaceOnce = (content, from, to, path) => {
  const count = content.split(from).length - 1;
  if (count !== 1) throw new Error(`${path}: expected one replacement target, found ${count}: ${from}`);
  return content.replace(from, to);
};

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-ske-tsuyoki-mono-yo-cd-debut-h556.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = replaceOnce(content, '## H556｜SKE48「強き者よ」全國CD出道與活動抽選窗口（指定研究驗收待跑）', '## H556｜SKE48「強き者よ」全國CD出道與活動抽選窗口（研究驗收563/563 PASS）', path);
    content = replaceOnce(content, '- 預期總數2152來源／2260主張／1603群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣541列／540 checks／523 gaps。', '- 總數2152來源／2260主張／1603群體事件／5570成員候選／3688日期facts；421 identities／1304已知member-years（完整分母unknown）；矩陣541列／540 checks／523 gaps。\n- 指定 `node scripts/validate-r15-research.mjs`：563/563 PASS、0 FAIL，含H556及H538–H555累積相容檢查。範圍只包括研究資料與凍結v0.11完整性，不代表模擬或瀏覽器實玩。', path);
  } else if (path === 'TASKS.md') {
    content = replaceOnce(content, '- [ ] 執行指定研究驗收器，核對H538–H555累積相容及H556來源／事件／矩陣。', '- [x] 執行指定研究驗收器：563/563 PASS、0 FAIL；核對H538–H555累積相容及H556來源／事件／矩陣。', path);
  } else if (path === 'CODEX_HANDOFF.md') {
    content = replaceOnce(content, '## Latest research checkpoint — H556 (designated validator pending)', '## Latest research checkpoint — H556 (designated validator passed 563/563)', path);
    content = replaceOnce(content, 'Expected totals: 2152 sources / 2260 claims / 1603 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 541 rows / 540 checks / 523 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.', 'Final totals: 2152 sources / 2260 claims / 1603 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 541 rows / 540 checks / 523 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. The designated `node scripts/validate-r15-research.mjs` passed 563/563 with 0 failures, including H556 and H538–H555 compatibility checks; it does not verify gameplay or browser behavior.', path);
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = replaceOnce(content, '## H556 validation checkpoint — pending', '## H556 validation checkpoint — passed 563/563', path);
    content = replaceOnce(content, '- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Keep ¥1,200 versus ¥1,234/¥1,200 source conflict, blog weekday conflict, unknown lottery odds/as-run status and frozen v0.11 explicit.', '- Result: designated `node scripts/validate-r15-research.mjs` passed 563/563, 0 failures; H556 and H538–H555 compatibility checks passed. No build/game/browser tests were run. Keep the ¥1,200 versus ¥1,234/¥1,200 source conflict, blog weekday conflict, unknown lottery odds/as-run status and frozen v0.11 explicit.', path);
  } else if (path === 'README.md') {
    content = replaceOnce(content, 'Validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 563/563 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.', path);
  } else if (path === 'RESEARCH_REPORT.md') {
    content = replaceOnce(content, '- 官方資料把「強き者よ」連到真マジンガーending、全國CD出道、SKE／AKB劇場不同購買時段和多道握手／抽選入口；排行榜回顧列日榜第2、週榜第5而無銷量。保留票價顯示衝突與中選／實況未知，玩法仍research-only。研究稿：docs/research/akb-2009-ske-tsuyoki-mono-yo-cd-debut-h556.md。', '- 官方資料把「強き者よ」連到真マジンガーending、全國CD出道、SKE／AKB劇場不同購買時段和多道握手／抽選入口；排行榜回顧列日榜第2、週榜第5而無銷量。保留票價顯示衝突與中選／實況未知，玩法仍research-only。指定 `node scripts/validate-r15-research.mjs`：563/563 PASS、0 FAIL；只驗研究索引與凍結v0.11，不代表遊戲實玩。研究稿：docs/research/akb-2009-ske-tsuyoki-mono-yo-cd-debut-h556.md。', path);
  } else {
    content = replaceOnce(content, '`node scripts/validate-r15-research.mjs`結果另存於交接；研究驗證不等於已實裝或實玩。', '指定 `node scripts/validate-r15-research.mjs`：563/563 PASS、0 FAIL；僅驗研究資料與凍結v0.11完整性，不等於已實裝或實玩。', path);
  }
  write(path, content);
}

console.log(JSON.stringify({
  batch: 'H556', passed: validation.passed, failed: validation.failed,
  totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps },
  updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-ske-tsuyoki-mono-yo-cd-debut-h556.md'],
}));
