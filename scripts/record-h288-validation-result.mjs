import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const validation = JSON.parse(readFileSync(resolve(root, 'output/r15/research-validation.json'), 'utf8'));
if (validation.passed !== 290 || validation.failed !== 0) throw new Error('H288 is not 290/290 PASS.');
const batch = JSON.parse(readFileSync(resolve(root, 'data/research/2026-10-25-akb-milestones/sources.json'), 'utf8'));
if (!batch.some((row) => row.id === 'AKB15-S1320')) throw new Error('H288 source is missing.');

function edit(path, transform) {
  const absolute = resolve(root, path);
  const before = readFileSync(absolute, 'utf8');
  const after = transform(before);
  if (after === before) throw new Error('Expected H288 status marker missing in ' + path);
  writeFileSync(absolute, after, 'utf8');
}

edit('docs/research/akb-2006-odaiba-august22-single-fan-route-h288.md', (text) => text.replace('指定R15研究資料驗收尚待本批新增檢查後執行。', '指定R15研究資料驗收：290/290 PASS，0 FAIL；只驗研究索引與凍結狀態，不代表runtime或browser實玩。'));
for (const path of ['PROGRESS.md', 'TASKS.md']) edit(path, (text) => text.replace(/(^- \[x\] H288（2026-11-07）.*)指定研究validator目標290項(.*$)/m, '$1指定研究validator 290/290 PASS$2'));
edit('CODEX_HANDOFF.md', (text) => text.replace(/^- \*\*最新批次：H288，研究驗收待跑（目標290項）。\*\*.*$/m, '- **最新批次：H288，研究驗收290/290 PASS。**8/22官方系列日程只支持預定日期及14:00–15:00通用時段；一則同期月誌搜尋摘錄報告14:30 Team K、個人站位及散場後陪友人看フットサル，原文cache miss。新增1來源／1主張／1團體事件；0成員候選／身份／人年／日期事實；累計1,319／1,331／1,054／3,903／989／2,586，完整分母unknown；matrix 277／276／260 gap／16 partial／1 reference／0 complete。research-only，runtime／存檔／replay／0.11未改。詳見[H288稿](docs/research/akb-2006-odaiba-august22-single-fan-route-h288.md).'));
edit('DEBUG_HANDOFF.md', (text) => text.replace(/^- \*\*H288研究驗收待跑（目標290項）\*\*.*$/m, '- **H288研究驗收290/290 PASS**：8/22官方系列日程只證明預定日期及通用窗口；同期月誌搜尋摘錄報14:30 Team K與一人個人路線，原文cache miss。只建group-only研究事件，0成員候選／人年／日期事實；runtime／存檔／replay／0.11不變。'));
edit('README.md', (text) => text.replaceAll('指定研究validator目標290項', '指定研究validator 290/290 PASS').replaceAll('指定研究驗證器目標290項', '指定研究驗證器290/290 PASS'));

const summaryPath = resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
summary.research_validation_passed = 290;
summary.research_validation_failed = 0;
summary.research_validation_note = '290/290 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 290, failed: 0, artifact: 'output/r15/research-validation.json' };
writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log('H288 validation recorded: 290/290 PASS; runtime, saves, replay and 0.11 remain unchanged.');
