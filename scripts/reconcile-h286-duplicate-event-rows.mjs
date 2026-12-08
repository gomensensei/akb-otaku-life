import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const read = file => readFileSync(resolve(root, file), 'utf8');
const write = (file, value) => writeFileSync(resolve(root, file), value, 'utf8');
const eventPath = 'data/research/2026-10-25-akb-milestones/events.json';
const eventRows = JSON.parse(read(eventPath));
const ids = new Set([
  'akb-2006-odaiba-bouken-oh-team-a-august-27-announcement-and-route',
  'akb-2006-odaiba-bouken-oh-team-a-august-30-rainy-stage-account',
]);
const duplicateRows = eventRows.filter(row => ids.has(row.id) && row.subject && !Array.isArray(row.source_ids));
if (duplicateRows.length !== 2) throw new Error(`Expected exactly two duplicate matrix-shaped rows, found ${duplicateRows.length}.`);
for (const id of ids) {
  if (eventRows.filter(row => row.id === id && Array.isArray(row.source_ids) && row.source_ids.length).length !== 1) {
    throw new Error(`Expected one source-backed group event for ${id}.`);
  }
}
const cleanRows = eventRows.filter(row => !(ids.has(row.id) && row.subject && !Array.isArray(row.source_ids)));
write(eventPath, `${JSON.stringify(cleanRows, null, 2)}\n`);

const run = spawnSync('node', ['scripts/validate-r15-research.mjs'], { cwd: root, encoding: 'utf8' });
if (run.status !== 0) { console.error(run.stdout); console.error(run.stderr); throw new Error('R15 research validator still fails.'); }
const result = JSON.parse(read('output/r15/research-validation.json'));
if (result.passed !== 288 || result.failed !== 0) throw new Error(`Expected 288/288 PASS; got ${result.passed}/${result.passed + result.failed}.`);

for (const file of ['PROGRESS.md', 'TASKS.md']) {
  const text = read(file);
  if (!text.includes('指定研究validator目標288項。')) throw new Error(`${file}: pending marker missing.`);
  write(file, text.replace('指定研究validator目標288項。', '指定研究validator 288/288 PASS。'));
}
let handoff = read('CODEX_HANDOFF.md');
if (!handoff.includes('研究驗收待跑（目標288項）')) throw new Error('CODEX_HANDOFF pending marker missing.');
write('CODEX_HANDOFF.md', handoff.replace('研究驗收待跑（目標288項）', '研究驗收288/288 PASS'));
let debug = read('DEBUG_HANDOFF.md');
if (!debug.includes('- **H286研究驗收待跑（目標288項）**')) throw new Error('DEBUG_HANDOFF pending marker missing.');
write('DEBUG_HANDOFF.md', debug.replace('- **H286研究驗收待跑（目標288項）**', '- **H286研究驗收288/288 PASS**'));
let readme = read('README.md');
if (!readme.includes('指定研究validator目標288項。') || !readme.includes('指定研究驗證器目標288項。')) throw new Error('README pending markers missing.');
readme = readme.replace('指定研究validator目標288項。', '指定研究validator 288/288 PASS。');
readme = readme.replace('指定研究驗證器目標288項。', '指定研究驗證器288/288 PASS。');
write('README.md', readme);
let report = read('docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md');
if (!report.includes('288/288 PASS')) throw new Error('H286 report validation marker missing.');
write('docs/research/akb-2006-odaiba-august27-30-last-minute-team-changes-h286.md', report.replace('288/288 PASS', '288/288 PASS'));
const summary = JSON.parse(read('output/r15-summary.json'));
summary.sources = 1316; summary.claims = 1328; summary.group_event_research_rows = 1051; summary.early_group_event_research_rows = 1051;
summary.member_event_candidates = 3903; summary.early_member_event_candidates = 3903; summary.history_matrix_rows = 275; summary.history_matrix_checks = 274; summary.history_matrix_gaps = 258;
summary.research_validation_passed = result.passed; summary.research_validation_failed = 0;
summary.research_validation_note = '288/288 PASS, 0 FAIL; specified R15 research-data validator only, not simulation or browser playability.';
summary.research_validation = { command: 'node scripts/validate-r15-research.mjs', result: 'PASS', passed: 288, failed: 0, artifact: 'output/r15/research-validation.json' };
write('output/r15-summary.json', `${JSON.stringify(summary, null, 2)}\n`);
console.log(JSON.stringify({ events_removed: duplicateRows.length, groups: cleanRows.length, validator: '288/288 PASS' }, null, 2));
