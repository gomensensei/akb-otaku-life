import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => {
  const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
};
const replaceOnce = (path, before, after) => {
  const target = resolve(root, path); const text = readFileSync(target, 'utf8');
  if (text.split(before).length !== 2) throw new Error(`${path}: expected one exact update anchor: ${before}`);
  writeFileSync(target, text.replace(before, after), 'utf8');
};

const baseline = readJson('output/h807/r15-current-after-h807.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const baselineByName = new Map(baseline.checks.map((row) => [row.name, tuple(row)]));
const currentByName = new Map(current.checks.map((row) => [row.name, tuple(row)]));
const missing = [...baselineByName.keys()].filter((name) => !currentByName.has(name));
const changed = [...baselineByName.keys()].filter((name) => currentByName.has(name) && baselineByName.get(name) !== currentByName.get(name)).map((name) => ({ name, before: baseline.checks.find((row) => row.name === name), after: current.checks.find((row) => row.name === name) }));
const additions = current.checks.filter((row) => !baselineByName.has(row.name));
const h808 = additions.find((row) => row.name === 'H808 keeps the AKBINGO regional late-night encounter source-bounded and non-playable');
const newOrChangedFailures = additions.filter((row) => row.status === 'FAIL').length + changed.filter((row) => row.after.status === 'FAIL').length;
if (missing.length || changed.length || additions.length !== 1 || h808?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 685 || current.passed !== 497 || current.failed !== 188) {
  throw new Error('H808 comparison failed: expected all 684 H807 tuples unchanged and one additional PASS.');
}

const delta = {
  id: 'H808-R15-validation-delta', created_at: '2026-11-26',
  before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed },
  after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 },
  old_checks_missing: missing, old_status_or_reason_changes: changed, new_checks: additions, new_or_changed_failures: newOrChangedFailures,
  conclusion: 'All 684 H807 name/status/reason tuples are unchanged. H808 adds one PASS. The 188 inherited failures remain and cause validator exit code 1; no new or changed failure was introduced.',
};
writeJson('output/h808/r15-current-after-h808.json', current);
writeJson('output/h808/validation-delta.json', delta);

replaceOnce('docs/research/akb-2008-akbingo-regional-encounter-design-h808.md', 'R15本輪待執行；通過結果、舊check逐項差異及新失敗數待validator／finalizer回填。', 'R15已執行：685 checks／497 PASS／188 inherited FAIL／exit 1；H807全部684個name/status/reason tuples不變，H808新增check PASS，新／改FAIL為0。差異快照見output/h808/validation-delta.json。');
replaceOnce('docs/qa/h808-report.md', '- R15：待執行，僅可使用`node scripts/validate-r15-research.mjs`；對照H807 snapshot。', '- R15：685 checks／497 PASS／188 inherited FAIL／exit 1。H807原有684個name/status/reason tuples全數不變；H808新增check PASS，新／改FAIL為0。exit 1由188項既有FAIL造成。');
replaceOnce('PROGRESS.md', 'R15待跑，預期差異待finalizer', 'R15 497/685 PASS、188個既有FAIL、exit 1；H807原有684 tuples全不變、H808新check PASS、新／改FAIL 0');
replaceOnce('TASKS.md', '- [ ] 執行唯一允許的R15研究驗證器，對比H807全部舊status/reason tuples並封存證據。', '- [x] R15 685 checks：497 PASS／188 inherited FAIL／exit 1；H807原有684 tuples全不變，H808新check PASS、新／改FAIL 0；差異快照已封存。');
replaceOnce('CODEX_HANDOFF.md', 'Created 12-node research-only graph; zero source/claim/event/member-event/member-year/acceptance/playable additions. No runtime change. Need run only node scripts/validate-r15-research.mjs, compare against H807 snapshot, update results and manifests.', 'Created 12-node research-only graph; zero source/claim/event/member-event/member-year/acceptance/playable additions. No runtime change. R15 685 checks / 497 PASS / 188 inherited FAIL / exit 1; all 684 H807 name/status/reason tuples unchanged, H808 adds one PASS, new/changed FAIL 0. Evidence: output/h808/r15-current-after-h808.json and output/h808/validation-delta.json.');
replaceOnce('DEBUG_HANDOFF.md', 'H808 graph is research-design-only. R15 pending; run only the AGENTS-approved research validator; do not run build/game/browser/save/replay tests.', 'H808 graph is research-design-only. R15: 685 checks / 497 PASS / 188 inherited FAIL / exit 1; all 684 H807 tuples unchanged, one new H808 PASS, new/changed FAIL 0. Do not run build/game/browser/save/replay tests.');
replaceOnce('README.md', 'graph未接runtime，沒有可玩事件；R15待驗證。', 'graph未接runtime，沒有可玩事件；R15 H808檢查PASS（685 checks／497 PASS／188既有FAIL，舊684 tuples不變）。');

const summary = readJson('output/r15-summary.json');
summary.h808_design = {
  ...summary.h808_design,
  r15_status: 'validated_research_only',
  r15_validation: { checks: current.checks.length, passed: current.passed, inherited_failed: current.failed, exit_code: 1, h808_check: 'PASS', old_h807_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, evidence: 'output/h808/validation-delta.json' },
};
writeJson('output/r15-summary.json', summary);

const manifestPaths = [
  'scripts/research-h808-akbingo-regional-encounter.mjs', 'scripts/finalize-h808-akbingo-regional-encounter.mjs', 'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/akb-2008-akbingo-regional-encounter-design-h808.json',
  'config/qa/history-interaction-matrix.json', 'docs/research/akb-2008-akbingo-regional-encounter-design-h808.md', 'docs/qa/h808-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json',
  'output/r15/research-validation.json', 'output/h807/r15-current-after-h807.json', 'output/h808/validator-console.json',
  'output/h808/r15-current-after-h808.json', 'output/h808/validation-delta.json',
];
const manifestFiles = manifestPaths.map((path) => {
  const target = resolve(root, path); if (!existsSync(target)) throw new Error(`Missing postwrite artifact ${path}`);
  const bytes = readFileSync(target); return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() };
});
writeJson('output/h808/postwrite-2026-11-26/manifest.json', { id: 'H808-postwrite-manifest', created_at: '2026-11-26', file_count: manifestFiles.length, files: manifestFiles });
console.log(JSON.stringify({ id: 'H808', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h808_check: h808.status, old_h807_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, data_counts_unchanged: true, manifest_files: manifestFiles.length }, null, 2));
