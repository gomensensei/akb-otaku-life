import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const validation = JSON.parse(read('output/r15/research-validation.json'));
if (validation.failed !== 0 || validation.passed !== 564 || validation.counts.sources !== 2154 || validation.counts.claims !== 2261 || validation.counts.group_events !== 1604) {
  throw new Error('Expected H557 validation 564/564 and current research totals are not present.');
}
const h557 = validation.checks.find((row) => row.name.startsWith('H557 records SKE48'));
const h549 = validation.checks.find((row) => row.name.startsWith('H549 expands'));
if (h557?.status !== 'PASS' || h549?.status !== 'PASS') throw new Error('H557-specific or cumulative compatibility validation did not pass.');

const summaryPath = 'output/r15-summary.json';
const summary = JSON.parse(read(summaryPath));
if (summary.latest_research_batch !== 'H557' || summary.history_matrix_rows !== 542 || summary.history_matrix_checks !== 541 || summary.history_matrix_gaps !== 524) {
  throw new Error('H557 summary baseline changed.');
}
Object.assign(summary, {
  h557_validated: true,
  h557_validation_passed: validation.passed,
  h557_validation_failed: validation.failed,
  h557_validation_scope: validation.scope,
});
write(summaryPath, JSON.stringify(summary, null, 2) + '\n');

const replaceOnce = (content, from, to, path) => {
  const count = content.split(from).length - 1;
  if (count !== 1) throw new Error(`${path}: expected one replacement target, found ${count}: ${from}`);
  return content.replace(from, to);
};

for (const path of ['PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-ske-one-year-concert-tenka-h557.md']) {
  let content = read(path);
  if (path === 'PROGRESS.md') {
    content = replaceOnce(content, '## H557｜SKE48結成一周年公演「天下を取るぜ！！」（指定研究驗收待跑）', '## H557｜SKE48結成一周年公演「天下を取るぜ！！」（研究驗收564/564 PASS）', path);
    content = replaceOnce(content, '- 預期總數2154來源／2261主張／1604群體事件／5570成員候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣542列／541 checks／524 gaps。研究稿：docs/research/akb-2009-ske-one-year-concert-tenka-h557.md。', '- 總數2154來源／2261主張／1604群體事件／5570成員候選／3688日期facts；421身份／1304已知member-years（完整分母unknown）；矩陣542列／541 checks／524 gaps。研究稿：docs/research/akb-2009-ske-one-year-concert-tenka-h557.md。\n- 指定 `node scripts/validate-r15-research.mjs`：564/564 PASS、0 FAIL；H557及H538–H556累積相容檢查全通過。只驗研究資料與凍結v0.11完整性，不代表模擬或瀏覽器實玩。', path);
  } else if (path === 'TASKS.md') {
    content = replaceOnce(content, '- [ ] 執行指定研究驗收器，核對H538–H556累積相容及H557來源／事件／矩陣。', '- [x] 執行指定研究驗收器：564/564 PASS、0 FAIL；核對H538–H556累積相容及H557來源／事件／矩陣。', path);
  } else if (path === 'CODEX_HANDOFF.md') {
    content = replaceOnce(content, '## Latest research checkpoint — H557 (designated validator pending)', '## Latest research checkpoint — H557 (designated validator passed 564/564)', path);
    content = replaceOnce(content, 'Expected totals: 2154 sources / 2261 claims / 1604 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 542 rows / 541 checks / 524 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.', 'Final totals: 2154 sources / 2261 claims / 1604 group events / 5570 member candidates / 3688 member date facts; 421 identities / 1304 known member-years (full denominator unknown); matrix 542 rows / 541 checks / 524 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified. The designated `node scripts/validate-r15-research.mjs` passed 564/564 with 0 failures, including H557 and H538–H556 compatibility checks; this does not verify gameplay or browser behavior.', path);
  } else if (path === 'DEBUG_HANDOFF.md') {
    content = replaceOnce(content, '## H557 validation checkpoint — pending', '## H557 validation checkpoint — passed 564/564', path);
    content = replaceOnce(content, '- Expected totals: 2154 sources, 2261 claims, 1604 group events, 5570 member candidates, 3688 date facts; matrix 542 / 541 / 524. Full member-year denominator unknown.\n- Run only node scripts/validate-r15-research.mjs. No build/game/browser tests. Keep scheduled ticket rules separate from the later live-DVD record; preserve unknown cast, odds, attendance and individual access.', '- Final totals: 2154 sources, 2261 claims, 1604 group events, 5570 member candidates, 3688 date facts; matrix 542 / 541 / 524. Full member-year denominator unknown.\n- Result: designated `node scripts/validate-r15-research.mjs` passed 564/564, 0 failures; H557 and H538–H556 compatibility checks passed. No build/game/browser tests were run. Keep scheduled ticket rules separate from the later live-DVD record; preserve unknown cast, odds, attendance and individual access. Research-only; runtime/save/replay/frozen v0.11 unchanged.', path);
  } else if (path === 'README.md') {
    content = replaceOnce(content, 'Validation pending; research-only, runtime/save/replay/frozen v0.11 unchanged.', 'The designated `node scripts/validate-r15-research.mjs` passed 564/564 with 0 failures. This validates research data and frozen-v0.11 integrity, not gameplay or browser behavior; runtime/save/replay/frozen v0.11 are unchanged.', path);
  } else if (path === 'RESEARCH_REPORT.md') {
    content = replaceOnce(content, '- 官方公告列名古屋ダイアモンドホール、2009-07-30星期四17:15開場／18:00開演、全站席與分票種抽選；同場地亦為第一期生最終審查／合格發表場地。官方目錄其後列2010-01-27現場DVD。中選率、cast、觀眾與個人到場未知；research-only。研究稿：docs/research/akb-2009-ske-one-year-concert-tenka-h557.md。', '- 官方公告列名古屋ダイアモンドホール、2009-07-30星期四17:15開場／18:00開演、全站席與分票種抽選；同場地亦為第一期生最終審查／合格發表場地。官方目錄其後列2010-01-27現場DVD。中選率、cast、觀眾與個人到場未知；research-only。指定 `node scripts/validate-r15-research.mjs`：564/564 PASS、0 FAIL；僅驗研究資料與凍結v0.11完整性，不代表遊戲實玩。研究稿：docs/research/akb-2009-ske-one-year-concert-tenka-h557.md。', path);
  } else {
    content = replaceOnce(content, '沒有修改runtime、存檔、replay或凍結v0.11。', '沒有修改runtime、存檔、replay或凍結v0.11。指定 `node scripts/validate-r15-research.mjs`：564/564 PASS、0 FAIL；只驗研究資料與凍結v0.11完整性，不代表已實裝或實玩。', path);
  }
  write(path, content);
}

console.log(JSON.stringify({
  batch: 'H557', passed: validation.passed, failed: validation.failed,
  totals: { sources: validation.counts.sources, claims: validation.counts.claims, events: validation.counts.group_events, matrixRows: summary.history_matrix_rows, checks: summary.history_matrix_checks, gaps: summary.history_matrix_gaps },
  updated: ['output/r15-summary.json', 'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'RESEARCH_REPORT.md', 'docs/research/akb-2009-ske-one-year-concert-tenka-h557.md'],
}));
