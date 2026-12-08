import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const summaryPath = path.resolve(root, 'output/r15-summary.json');
const resultPath = path.resolve(root, 'output/r15/research-validation.json');
const summary = JSON.parse(readFileSync(summaryPath, 'utf8'));
const result = JSON.parse(readFileSync(resultPath, 'utf8'));
if (summary.latest_research_batch !== 'H319' || result.passed !== 321 || result.failed !== 0 ||
    result.counts.sources !== summary.sources || result.counts.claims !== summary.claims ||
    result.counts.group_events !== summary.group_event_research_rows ||
    result.counts.early_member_event_candidates !== summary.member_event_candidates) {
  throw new Error('H319 validation artifact and R15 summary do not reconcile.');
}
summary.research_validation = {
  command: 'node scripts/validate-r15-research.mjs', result: 'PASS',
  passed: result.passed, failed: result.failed, artifact: 'output/r15/research-validation.json',
};
summary.research_validation_passed = result.passed;
summary.research_validation_failed = result.failed;
summary.research_validation_note = '321/321 PASS, 0 FAIL; specified R15 research-data validator only, not simulation tests or browser playability.';
writeFileSync(summaryPath, JSON.stringify(summary, null, 2) + '\n', 'utf8');
console.log(JSON.stringify({ latest_batch: summary.latest_research_batch, passed: result.passed, failed: result.failed, summary: summaryPath }, null, 2));
