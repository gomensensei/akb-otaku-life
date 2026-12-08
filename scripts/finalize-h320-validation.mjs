import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const validation = JSON.parse(readFileSync(path.resolve(root, 'output/r15/research-validation.json'), 'utf8'));
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
if (summary.latest_research_batch !== 'H320' || validation.passed !== 322 || validation.failed !== 0 ||
    validation.counts.sources !== summary.sources || validation.counts.claims !== summary.claims ||
    validation.counts.group_events !== summary.group_event_research_rows ||
    validation.counts.early_member_event_candidates !== summary.member_event_candidates) {
  throw new Error('H320 validation result and project summary do not reconcile.');
}
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' };
summary.research_validation_passed = validation.passed;
summary.research_validation_failed = validation.failed;
summary.research_validation_note = '322/322 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');

for (const relative of ['README.md', 'PROGRESS.md', 'TASKS.md', 'SOURCE_INVENTORY.md', 'DEBUG_HANDOFF.md']) {
  const file = path.resolve(root, relative);
  let text = readFileSync(file, 'utf8');
  text = text.replaceAll('指定研究validator預期322/322', '指定研究validator 322/322 PASS');
  text = text.replaceAll('指定研究validator預期322/322，執行結果待更新。', '指定研究validator 322/322 PASS。');
  text = text.replaceAll('指定研究validator預期322/322。', '指定研究validator 322/322 PASS。');
  writeFileSync(file, text, 'utf8');
}
console.log(JSON.stringify({ batch: 'H320', passed: validation.passed, failed: validation.failed, updated: ['summary', 'README', 'PROGRESS', 'TASKS', 'SOURCE_INVENTORY', 'DEBUG_HANDOFF'] }, null, 2));
