import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const summary = JSON.parse(read('output/r15-summary.json'));
if (summary.latest_research_batch !== 'H535' || summary.h535_validated !== true || summary.h535_validation_passed !== 542 || summary.h535_validation_failed !== 0) {
  throw new Error('H535 documentation close requires an actual 542/542 PASS from the designated validator.');
}

const totals = '2120 sources / 2230 claims / 1586 group events / 5488 member candidates; 421 identities / 1304 known member-years (full denominator unknown) / 3652 date facts; matrix 520 rows / 519 checks / 502 gaps / 16 partial / 2 reference-only / 0 full / 0 runtime-verified.';
const handoff = '## Latest research checkpoint — H535 (designated validator 542/542 PASS)\n\nH535 adds a source-limited Fukuoka stop detail to the already indexed 2007 first nationwide tour. The official Chronicle confirms the March 18 concert and 梅田彩佳’s participation; the official advance notice gives a planned 17:00 start. A same-day attendee report describes her injury-limited participation, two absences and Team B substitutes 柏木由紀／井上奈瑠. Those details are attributed to one observer; its 600–700 attendance estimate is not treated as verified. Three existing 2007 member-years gain one shared topic and dated presence; zero new identities or member-years. Totals: ' + totals + '\n\nReport: [H535](docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md). Pre-apply backup: output/r15/backups/H535-2026-11-19-preapply-retry1/. `node scripts/validate-r15-research.mjs`: 542/542 PASS, 0 FAIL. The validator covers research data and frozen-version integrity, not simulation or browser gameplay. Research-only; runtime/save/replay/frozen v0.11 unchanged. Next: continue deduplicated source-led history without forcing individual highlights.\n';

const progressPath = 'PROGRESS.md';
let progress = read(progressPath);
progress = progress.replace('# H535｜2007春季巡演福岡站限定參演與Team B代役（研究資料；待驗收）', '# H535｜2007春季巡演福岡站限定參演與Team B代役（研究驗收542/542 PASS）');
progress = progress.replace('- 研究稿：[H535](docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md)；備份：output/r15/backups/H535-2026-11-19-preapply-retry1/。Research-only，runtime／存檔／replay／凍結v0.11不變。驗收待執行。', '- 研究稿：[H535](docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md)；備份：output/r15/backups/H535-2026-11-19-preapply-retry1/。指定 `node scripts/validate-r15-research.mjs`：542/542 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表runtime或實玩。Research-only，runtime／存檔／replay／凍結v0.11不變。');
progress = progress.replace('- 指定研究驗收器待執行；票務、完整出演名單、觀眾數及玩家接觸仍unknown。', '- 票務、完整出演名單、觀眾數及玩家接觸仍unknown；下一題材需先查重，以有來源的團體工作補共享題材，不硬湊獨立名場面。');
write(progressPath, progress);

const taskPath = 'TASKS.md';
let tasks = read(taskPath);
tasks = tasks.replace('- [ ] 執行 node scripts/validate-r15-research.mjs 並記錄結果。', '- [x] 指定 `node scripts/validate-r15-research.mjs`：542/542 PASS、0 FAIL；只驗研究資料與凍結版本完整性，不代表runtime或實玩。');
write(taskPath, tasks);

const inventoryPath = 'SOURCE_INVENTORY.md';
let inventory = read(inventoryPath);
inventory = inventory.replace('H535新增1來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年，research-only。研究稿：', 'H535新增1來源／1主張／1子事件／3共享候選／3日期事實／1矩陣gap；0身份／人年；指定驗收542/542 PASS、0 FAIL，research-only。研究稿：');
write(inventoryPath, inventory);

const reportPath = 'docs/research/akb-2007-fukuoka-tour-homecoming-and-stand-ins-h535.md';
let report = read(reportPath);
report = report.replace('草稿research-only；runtime、存檔、replay與凍結v0.11不變。', '指定 `node scripts/validate-r15-research.mjs`：542/542 PASS、0 FAIL；驗收範圍只涵蓋研究資料與凍結版本完整性，不代表runtime或實玩。草稿research-only；runtime、存檔、replay與凍結v0.11不變。');
write(reportPath, report);

for (const path of ['CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md']) {
  const old = read(path);
  const marker = '## Latest research checkpoint — H535 (validator pending)';
  const nextMarker = '\n\n## Latest research checkpoint — H534';
  const start = old.indexOf(marker), end = old.indexOf(nextMarker, start);
  if (start < 0 || end < 0) throw new Error('Cannot find pending H535 checkpoint in ' + path);
  write(path, handoff.trim() + old.slice(end));
}
const researchReportPath = 'RESEARCH_REPORT.md';
let researchReport = read(researchReportPath);
const rrStart = researchReport.indexOf('## Latest research checkpoint — H535 (validator pending)');
const rrEnd = researchReport.indexOf('\n\n## Latest research checkpoint — H534', rrStart);
if (rrStart < 0 || rrEnd < 0) throw new Error('Cannot find pending H535 summary in RESEARCH_REPORT.md');
write(researchReportPath, handoff.trim() + researchReport.slice(rrEnd));

console.log(JSON.stringify({ batch: 'H535', validation: '542/542 PASS', updated: ['PROGRESS.md','TASKS.md','SOURCE_INVENTORY.md','RESEARCH_REPORT.md','CODEX_HANDOFF.md','DEBUG_HANDOFF.md','README.md',reportPath] }, null, 2));
