import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, text) => writeFileSync(resolve(root, path), text, 'utf8');
const json = (path) => JSON.parse(read(path));
const put = (path, value) => write(path, JSON.stringify(value, null, 2) + '\n');
const validation = json('output/r15/research-validation.json');
const summary = json('output/r15-summary.json');
const check = validation.checks.find((row) => row.name.startsWith('H485 '));
if (summary.latest_research_batch !== 'H485') throw new Error('Expected H485 latest batch.');
if (validation.passed !== 493 || validation.failed !== 0 || check?.status !== 'PASS') throw new Error('H485 cannot be finalized without 493/493 PASS.');

Object.assign(summary, {
  h485_validated: true,
  h485_validation_passed: validation.passed,
  h485_validation_failed: validation.failed,
  h485_validation_scope: validation.scope,
  h485_runtime_changed: false,
  research_validation_passed: validation.passed,
  research_validation_failed: validation.failed,
  research_validation_note: '493/493 PASS after H485; R15 research-data and frozen-v0.11 integrity only, not runtime, simulation, save/replay migration, or browser playthrough.',
  research_validation: { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: validation.passed, failed: validation.failed, artifact: 'output/r15/research-validation.json' },
  latest_research_batch_note: 'H485 enriches the existing THREE CONCEPTS LIVE event with three as-run concepts, Hulu single/set routes, bounded 推し席 ranking evidence, a planned post-show questionnaire with unverified result, and a separate future NTV program announcement; research-only.',
});
summary.latest_research_validator_result = { command: 'node scripts/validate-r15-research.mjs', passed: validation.passed, failed: validation.failed, scope: validation.scope };
summary.research_validation_run_at = new Date().toISOString();
put('output/r15-summary.json', summary);

const reportPath = 'docs/research/akb-2026-three-concepts-live-asrun-h485.md';
let report = read(reportPath).replace('Research-only，驗收待跑；runtime、存檔、replay、凍結v0.11未改。', 'Research-only；`node scripts/validate-r15-research.mjs` 493/493 PASS、0 FAIL（只驗研究資料與凍結v0.11完整性，不代表玩法已接入或實玩）。runtime、存檔、replay、凍結v0.11未改。');
write(reportPath, report);

for (const path of ['PROGRESS.md', 'TASKS.md']) {
  let text = read(path);
  const end = text.indexOf('\n## H484');
  if (end < 0) throw new Error(`${path} missing H484 continuation header.`);
  let block = text.slice(0, end);
  block = block.replace('（驗收待跑）', '（研究驗收493/493 PASS）');
  block = block.replace('只跑研究驗收器。詳見', '研究驗收`node scripts/validate-r15-research.mjs` 493/493 PASS、0 FAIL；此驗收不代表runtime或實玩。詳見');
  text = block + text.slice(end);
  write(path, text);
}

let readme = read('README.md');
readme = readme.replace('## Latest research checkpoint — H485 (research applied; validator pending)', '## Latest research checkpoint — H485 (research validator 493/493 PASS)');
readme = readme.replace('Research-only; runtime/save/replay/frozen v0.11 unchanged.\n\n## Latest research checkpoint — H484', 'Research-only; validator 493/493 PASS, 0 FAIL (R15 research-data/frozen-v0.11 integrity only, not gameplay); runtime/save/replay/frozen v0.11 unchanged. See [H485 report](docs/research/akb-2026-three-concepts-live-asrun-h485.md).\n\n## Latest research checkpoint — H484');
write('README.md', readme);

let handoff = read('CODEX_HANDOFF.md');
handoff = handoff.replace('## Latest checkpoint — H485 (research applied; validator pending)', '## Latest checkpoint — H485 (research validator 493/493 PASS)');
handoff = handoff.replace('- Pending: run only `node scripts/validate-r15-research.mjs`, inspect failures and finalize H485 documentation; no build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 493/493 PASS, 0 FAIL (research data/source links/frozen v0.11 only). No build/game/browser tests. Runtime/save/replay/frozen v0.11 unchanged.\n- Next: continue the historical interaction archive; keep as-run facts separate from schedules, preserve member identity across cohort paths, and avoid forced event quotas or inferred access.');
write('CODEX_HANDOFF.md', handoff);

let debug = read('DEBUG_HANDOFF.md');
debug = debug.replace('## Current checkpoint — H485 (research applied; validator pending)', '## Current checkpoint — H485 (research validator 493/493 PASS)');
debug = debug.replace('- Run only `node scripts/validate-r15-research.mjs`; no build/game/browser tests.', '- `node scripts/validate-r15-research.mjs`: 493/493 PASS, 0 FAIL. No build/game/browser tests. H485 remains research-only; runtime/save/replay/frozen v0.11 unchanged.');
write('DEBUG_HANDOFF.md', debug);

let researchReport = read('RESEARCH_REPORT.md');
researchReport = researchReport.replace('Research-only; runtime/save/replay/frozen v0.11 unchanged. See [H485]', 'Research-only; validator 493/493 PASS, 0 FAIL (R15 research-data/frozen-v0.11 integrity only; not gameplay); runtime/save/replay/frozen v0.11 unchanged. See [H485]');
write('RESEARCH_REPORT.md', researchReport);

console.log(JSON.stringify({ batch: 'H485', passed: validation.passed, failed: validation.failed, latest: summary.latest_research_batch }, null, 2));
