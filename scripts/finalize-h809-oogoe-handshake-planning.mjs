import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const root = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, value) => { const target = resolve(root, path); mkdirSync(dirname(target), { recursive: true }); writeFileSync(target, `${JSON.stringify(value, null, 2)}\n`, 'utf8'); };
const replaceOnce = (path, before, after) => { const target = resolve(root, path); const text = readFileSync(target, 'utf8'); if (text.split(before).length !== 2) throw new Error(`${path}: expected exactly one update anchor ${before}`); writeFileSync(target, text.replace(before, after), 'utf8'); };

const baseline = readJson('output/h808/r15-current-after-h808.json');
const current = readJson('output/r15/research-validation.json');
const tuple = (row) => JSON.stringify([row.name, row.status, row.reason ?? null]);
const before = new Map(baseline.checks.map((x) => [x.name, tuple(x)]));
const after = new Map(current.checks.map((x) => [x.name, tuple(x)]));
const missing = [...before.keys()].filter((name) => !after.has(name));
const changed = [...before.keys()].filter((name) => after.has(name) && before.get(name) !== after.get(name)).map((name) => ({ name, before: baseline.checks.find((x) => x.name === name), after: current.checks.find((x) => x.name === name) }));
const additions = current.checks.filter((x) => !before.has(x.name));
const h809 = additions.find((x) => x.name === 'H809 keeps the Oogoe Diamond handshake purchase plan source-bounded and non-playable');
const newOrChangedFailures = additions.filter((x) => x.status === 'FAIL').length + changed.filter((x) => x.after.status === 'FAIL').length;
if (missing.length || changed.length || additions.length !== 1 || h809?.status !== 'PASS' || newOrChangedFailures !== 0 || current.checks.length !== 686 || current.passed !== 498 || current.failed !== 188) throw new Error('H809 expected all 685 H808 tuples unchanged plus one new PASS.');

const delta = { id: 'H809-R15-validation-delta', created_at: '2026-11-26', before: { checks: baseline.checks.length, passed: baseline.passed, failed: baseline.failed }, after: { checks: current.checks.length, passed: current.passed, failed: current.failed, exit_code: 1 }, old_checks_missing: missing, old_status_or_reason_changes: changed, new_checks: additions, new_or_changed_failures: newOrChangedFailures, conclusion: 'All 685 H808 name/status/reason tuples are unchanged. H809 adds one PASS. The 188 inherited failures remain and cause exit code 1; no new or changed failure was introduced.' };
writeJson('output/h809/r15-current-after-h809.json', current);
writeJson('output/h809/validation-delta.json', delta);

replaceOnce('docs/research/akb-2008-oogoe-handshake-planning-encounter-design-h809.md', 'R15待執行。整體completion仍null：member-year完整分母及unique event-family need未確定。', 'R15已執行：686 checks／498 PASS／188 inherited FAIL／exit 1；H808全部685個name/status/reason tuples不變，H809新check PASS，新／改FAIL為0。整體completion仍null：member-year完整分母及unique event-family need未確定。');
replaceOnce('docs/qa/h809-report.md', '- R15待跑，唯一可執行：node scripts/validate-r15-research.mjs。', '- R15：686 checks／498 PASS／188 inherited FAIL／exit 1。H808原有685個name/status/reason tuples全不變；H809新check PASS，新／改FAIL為0。');
replaceOnce('PROGRESS.md', 'R15待驗證，沿用H808 snapshot對比', 'R15 686 checks／498 PASS／188既有FAIL／exit 1；H808原有685 tuples全不變、H809新check PASS、新／改FAIL 0');
replaceOnce('PROGRESS.md', 'R15 684/684分佈為496 PASS／188既有FAIL', 'R15基線684 checks：496 PASS／188既有FAIL');
replaceOnce('TASKS.md', '- [ ] 執行R15研究驗證器，比對H808舊tuple並封存快照／差異／hash。', '- [x] R15 686 checks：498 PASS／188 inherited FAIL／exit 1；H808原有685 tuples全不變，H809新check PASS，新／改FAIL 0；snapshot/delta已封存。');
replaceOnce('CODEX_HANDOFF.md', 'H809 creates 12-node design-only graph, zero source/claim/event/member/year/acceptance/playable additions; source metadata recheck only. Run only node scripts/validate-r15-research.mjs, compare all H808 tuples, then finalize report/snapshot/delta/postwrite manifest.', 'H809 creates 12-node design-only graph, zero source/claim/event/member/year/acceptance/playable additions; source metadata recheck only. R15 686 checks / 498 PASS / 188 inherited FAIL / exit 1; all 685 H808 tuples unchanged, H809 adds one PASS, new/changed FAIL 0. Evidence: output/h809/r15-current-after-h809.json and output/h809/validation-delta.json.');
replaceOnce('DEBUG_HANDOFF.md', 'Research-only graph. R15 pending; use only the AGENTS-approved R15 validator.', 'Research-only graph. R15: 686 checks / 498 PASS / 188 inherited FAIL / exit 1; all 685 H808 tuples unchanged, one new H809 PASS, new/changed FAIL 0.');
replaceOnce('README.md', 'R15待驗證。\n<!-- H809-README-END -->', 'R15 H809檢查PASS（686 checks／498 PASS／188既有FAIL，舊685 tuples不變）。\n<!-- H809-README-END -->');

const summary = readJson('output/r15-summary.json');
summary.h809_design = { ...summary.h809_design, r15_status: 'validated_research_only', r15_validation: { checks: current.checks.length, passed: current.passed, inherited_failed: current.failed, exit_code: 1, h809_check: 'PASS', old_h808_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, evidence: 'output/h809/validation-delta.json' } };
writeJson('output/r15-summary.json', summary);

const refreshH808Manifest = readJson('output/h808/postwrite-2026-11-26/manifest.json');
const progressBytes = readFileSync(resolve(root, 'PROGRESS.md'));
const progressEntry = refreshH808Manifest.files.find((x) => x.path === 'PROGRESS.md');
if (!progressEntry) throw new Error('H808 postwrite manifest lacks PROGRESS.md');
progressEntry.bytes = progressBytes.length;
progressEntry.sha256 = createHash('sha256').update(progressBytes).digest('hex').toUpperCase();
writeJson('output/h808/postwrite-2026-11-26/manifest.json', refreshH808Manifest);

const paths = [
  'scripts/research-h809-oogoe-handshake-planning.mjs', 'scripts/finalize-h809-oogoe-handshake-planning.mjs', 'scripts/validate-r15-research.mjs',
  'data/research/2026-10-25-akb-milestones/sources.json', 'data/research/2026-10-25-akb-milestones/akb-2008-oogoe-handshake-planning-encounter-design-h809.json',
  'config/qa/history-interaction-matrix.json', 'docs/research/akb-2008-oogoe-handshake-planning-encounter-design-h809.md', 'docs/qa/h809-report.md',
  'PROGRESS.md', 'TASKS.md', 'CODEX_HANDOFF.md', 'DEBUG_HANDOFF.md', 'README.md', 'SOURCE_INVENTORY.md', 'output/r15-summary.json',
  'output/r15/research-validation.json', 'output/h808/r15-current-after-h808.json', 'output/h809-validator-console.json',
  'output/h809/r15-current-after-h809.json', 'output/h809/validation-delta.json', 'output/h808/postwrite-2026-11-26/manifest.json',
];
const files = paths.map((path) => { const target = resolve(root, path); if (!existsSync(target)) throw new Error(`Missing postwrite input ${path}`); const bytes = readFileSync(target); return { path, bytes: statSync(target).size, sha256: createHash('sha256').update(bytes).digest('hex').toUpperCase() }; });
writeJson('output/h809/postwrite-2026-11-26/manifest.json', { id: 'H809-postwrite-manifest', created_at: '2026-11-26', file_count: files.length, files });
console.log(JSON.stringify({ id: 'H809', status: 'finalized_research_design_not_playable', checks: current.checks.length, passed: current.passed, inherited_failures: current.failed, h809_check: h809.status, old_h808_tuples_unchanged: baseline.checks.length, new_or_changed_failures: newOrChangedFailures, acceptance_unchanged: true, manifest_files: files.length }, null, 2));
