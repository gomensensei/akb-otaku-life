import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const validation = JSON.parse(readFileSync(resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed !== 292 || validation.failed !== 0) throw new Error('H290 is not 292/292 PASS.');
function edit(path, transform) {
  const absolute = resolve(root, path), before = readFileSync(absolute, 'utf8'), after = transform(before);
  if (after === before) throw new Error('H290 status marker not found in ' + path);
  writeFileSync(absolute, after, 'utf8');
}
edit('docs/research/akb-2006-odaiba-august23-retrospective-crosscheck-h290.md', (text) => text.replace('指定R15研究資料驗收尚待本批新增檢查後執行。', '指定R15研究資料驗收：292/292 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。'));
for (const path of ['PROGRESS.md', 'TASKS.md']) edit(path, (text) => text.replace(/(^- \[x\] H290（2026-11-07）.*)指定研究validator目標292項(.*$)/m, '$1指定研究validator 292/292 PASS$2'));
edit('CODEX_HANDOFF.md', (text) => text.replace(/^- \*\*最新批次：H290，研究驗收待跑（目標292項）。\*\*.*$/m, '- **最新批次：H290，研究驗收292/292 PASS。**為H289的8/23 Team K事件加入2011日別回顧索引作日期／隊伍旁證；原頁403，不是現場目擊，沒有改成第二份實況證據。新增1來源／1主張、更新1既有團體事件；0成員／人年／日期事實；累計1,321／1,333／1,055／3,903／989／2,586，完整分母unknown；matrix 279／278／262 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H290稿](docs/research/akb-2006-odaiba-august23-retrospective-crosscheck-h290.md).'));
edit('DEBUG_HANDOFF.md', (text) => text.replace(/^- \*\*H290研究驗收待跑（目標292項）\*\*.*$/m, '- **H290研究驗收292/292 PASS**：2011日別回顧搜尋摘要列8/23 Team K／「ふしだらな夏」，原頁403；僅日期／隊伍索引旁證，不是第二位觀眾。更新H289既有團體事件；0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。'));
edit('README.md', (text) => text.replaceAll('指定研究validator目標292項', '指定研究validator 292/292 PASS').replaceAll('指定研究驗證器目標292項', '指定研究驗證器292/292 PASS'));
const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.research_validation_passed = 292;
summary.research_validation_failed = 0;
summary.research_validation_note = '292/292 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 292, failed: 0, artifact: 'output/r15/research-validation.json' };
writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log('H290 validation recorded: 292/292 PASS; no runtime or save changes.');
