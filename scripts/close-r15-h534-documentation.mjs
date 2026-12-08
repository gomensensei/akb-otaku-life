import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H534' || summary.h534_validated !== true || summary.h534_validation_passed !== 541 || summary.h534_validation_failed !== 0) {
  throw new Error('H534 documentation close requires an actual 541/541 PASS from the designated validator.');
}
const totals = '2119 sources / 2229 claims / 1585 group events / 5485 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3649 date facts; matrix 519 rows / 518 checks / 501 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.';
const handoff = '## Latest research checkpoint — H534 (designated validator 541/541 PASS)\n\nH534 researches the 2007-04-21 premiere stage greeting for 映画「クレヨンしんちゃん 嵐を呼ぶ 歌うケツだけ爆弾！」. The contemporaneous AKB48 Official Blog directly lists five クレヨンフレンズ, a 10:10am screening followed by the greeting, and 日劇２; current official Chronicle confirms the five participated. It also records 折井あゆみ’s Jan. 25 graduation, so she remains a former-member participant and is not counted as an active 2007 member. Four shared topic rows were added for 大島麻衣、今井優、浦野一美、野呂佳代; one point-in-time member-year was added for 今井優 and four date-presence facts. Totals: ' + totals + '\n\nReport: [H534](docs/research/akb-2007-crayon-shinchan-premiere-stage-greeting-h534.md). Pre-apply backup: output/r15/backups/H534-2026-11-19-preapply/. `node scripts/validate-r15-research.mjs`: 541/541 PASS, 0 FAIL. The validator covers research data and frozen-version integrity, not simulation or browser gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next resume by researching a deduplicated 2007 public-media or regional topic.\n';

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
progress = progress.replace('# H534｜映画「クレヨンしんちゃん」首映舞台問候（研究資料；待驗收）', '# H534｜映画「クレヨンしんちゃん」首映舞台問候（研究驗收541/541 PASS）');
progress = progress.replace('- 指定 `node scripts/validate-r15-research.mjs` 待執行；不得以研究驗收聲稱已接入可玩流程。', '- 指定 `node scripts/validate-r15-research.mjs`：541/541 PASS、0 FAIL；驗收研究資料與凍結版本完整性，不代表runtime或實玩。');
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
tasks = tasks.replace('- [ ] 執行 `node scripts/validate-r15-research.mjs` 並記錄實際結果。', '- [x] 指定 `node scripts/validate-r15-research.mjs`：541/541 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表runtime或實玩。');
write(taskPath, tasks);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
inventory = inventory.replace('H534新增1來源／1主張／1群體事件／4成員候選／1新人年／4日期事實／1矩陣gap；0新身份，research-only。研究稿：', 'H534新增1來源／1主張／1群體事件／4成員候選／1新人年／4日期事實／1矩陣gap；0新身份；指定驗收541/541 PASS、0 FAIL，research-only。研究稿：');
write(inventoryPath, inventory);

const reportPath = 'docs/research/akb-2007-crayon-shinchan-premiere-stage-greeting-h534.md';
let report = read(reportPath);
report = report.replace('故事分支、角色曝光、售票與交通門檻仍research-only；沒有改runtime、0.11凍結資料、存檔或replay。', '指定 `node scripts/validate-r15-research.mjs`：541/541 PASS、0 FAIL；只驗研究資料與凍結版本完整性，未驗玩法。故事分支、角色曝光、售票與交通門檻仍research-only；沒有改runtime、0.11凍結資料、存檔或replay。');
write(reportPath, report);

const files = ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md'];
for (const path of files) {
  const old = read(path);
  const marker = '## Latest research checkpoint — H534 (validator pending)';
  const nextMarker = '\n\n## Latest research checkpoint — H533';
  const start = old.indexOf(marker), end = old.indexOf(nextMarker, start);
  if (start < 0 || end < 0) throw new Error('Cannot find pending H534 checkpoint in ' + path);
  write(path, handoff.trim() + old.slice(end));
}
const researchReportPath = 'RESEARCH_REPORT.md';
let researchReport = read(researchReportPath);
const rrStart = researchReport.indexOf('## Latest research checkpoint — H534 (validator pending)');
const rrEnd = researchReport.indexOf('\n\n## Latest research checkpoint — H533', rrStart);
if (rrStart < 0 || rrEnd < 0) throw new Error('Cannot find pending H534 summary in RESEARCH_REPORT.md');
write(researchReportPath, handoff.trim() + researchReport.slice(rrEnd));

const coveragePath = 'docs/research/akb-member-generation-coverage.md';
let coverageDoc = read(coveragePath);
const updateLine = '更新：2026-11-18；史實資料截止：2026-10-23。';
const addendum = '表格快照：2026-11-18；史實資料截止：2026-10-23。H534（2026-11-19）後，canonical JSON已更新為1304筆已核來源限定人年、分母仍unknown；四名成員各新增一個共享2007題材，並新增今井優@2007一筆日期限定人年。以下逐人長表尚未由覆蓋報告產生器重建；最新批次逐人資料以 `data/research/2026-10-25-member-chronology/member-year-coverage.json` 為準。';
if (!coverageDoc.includes('H534（2026-11-19）後')) {
  if (!coverageDoc.includes(updateLine)) throw new Error('Cannot locate the member/year coverage report snapshot date.');
  coverageDoc = coverageDoc.replace(updateLine, addendum);
  write(coveragePath, coverageDoc);
}
console.log(JSON.stringify({ batch: 'H534', validation: '541/541 PASS', updated: ['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md',reportPath,coveragePath] }, null, 2));
