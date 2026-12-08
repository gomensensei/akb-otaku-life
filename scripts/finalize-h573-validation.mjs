import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const evidence = read('output/r15/h573-validation.json');
if (evidence.passed !== 578 || evidence.failed !== 0 || !String(evidence.scope).includes('not simulation tests')) {
  throw new Error('Expected H573 research validation 578/578 PASS; no runtime test evidence is accepted here.');
}
const matrix = read('config/qa/history-interaction-matrix.json');
const checkpoint = matrix.research_budget_checkpoints.find((row) => row.id === 'H573');
if (!checkpoint || checkpoint.runtime_verified !== false || checkpoint.playability_status !== 'planning_and_candidate_triage_only') {
  throw new Error('H573 planning checkpoint is missing or was incorrectly promoted to runtime verified.');
}
checkpoint.validation_result = `${evidence.passed}/${evidence.passed + evidence.failed} PASS, ${evidence.failed} FAIL`;
write('config/qa/history-interaction-matrix.json', matrix);
const summary = read('output/r15-summary.json');
summary.h573_validated = true;
summary.h573_validation_passed = evidence.passed;
summary.h573_validation_failed = evidence.failed;
write('output/r15-summary.json', summary);
console.log(JSON.stringify({ id: 'H573', recorded: checkpoint.validation_result, runtime_verified: checkpoint.runtime_verified }, null, 2));
