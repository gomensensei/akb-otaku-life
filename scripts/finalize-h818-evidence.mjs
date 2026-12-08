import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (path) => resolve(root, path);
const read = (path) => JSON.parse(readFileSync(rel(path), 'utf8'));
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex').toUpperCase();
const baseline = read('output/h817/r15-current-after-h817-final.json');
const currentPath = 'output/r15/research-validation.json';
const currentBytes = readFileSync(rel(currentPath));
const current = JSON.parse(currentBytes.toString('utf8'));
const baselineByName = new Map(baseline.checks.map((row) => [row.name, JSON.stringify({ status: row.status, reason: row.reason ?? '' })]));
const changed = current.checks.filter((row) => baselineByName.has(row.name) && baselineByName.get(row.name) !== JSON.stringify({ status: row.status, reason: row.reason ?? '' }));
const removed = baseline.checks.filter((row) => !current.checks.some((candidate) => candidate.name === row.name));
const added = current.checks.filter((row) => !baselineByName.has(row.name));
const h818 = current.checks.find((row) => row.name === 'H818 ingests the bounded 2016 member-work families with exact provenance and no playable changes');
if (baseline.checks.length !== 694 || baseline.passed !== 506 || baseline.failed !== 188 || current.checks.length !== 695 || current.passed !== 507 || current.failed !== 188 || changed.length !== 0 || removed.length !== 0 || added.length !== 1 || h818?.status !== 'PASS') {
  throw new Error('Final H818 validation does not match the validated 695/507/188 and unchanged-694 contract.');
}

const finalDir = 'output/h818/postwrite-2026-11-26';
if (existsSync(rel(finalDir))) throw new Error('Refusing to overwrite an existing H818 postwrite directory.');
const finalValidator = 'output/h818/r15-current-after-h818-final.json';
if (existsSync(rel(finalValidator))) throw new Error('Refusing to overwrite an existing H818 final validator output.');
writeFileSync(rel(finalValidator), currentBytes);

const delta = {
  id: 'H818-validation-delta',
  as_of: '2026-11-26',
  baseline_artifact: 'output/h817/r15-current-after-h817-final.json',
  current_artifact: finalValidator,
  baseline: { checks: 694, passed: 506, failed_inherited: 188 },
  current: { checks: 695, passed: 507, failed_inherited: 188, validator_exit_code: 1 },
  comparison: { unchanged_prior_check_tuples: 694, changed_prior_check_tuples: 0, removed_prior_checks: 0, added_checks: 1, added_check_name: h818.name, added_check_status: 'PASS', new_or_changed_failures: 0 },
  interpretation: 'Validator exit code 1 reflects the same 188 inherited failed tuples present at H817. H818 adds one passing research-index check; no previous check tuple changes.',
  scope: 'R15 research-data integrity and frozen-version checks only. No simulation, runtime, UI, save, replay, or browser verification.',
};
writeFileSync(rel('output/h818/validation-delta.json'), `${JSON.stringify(delta, null, 2)}\n`, 'utf8');

const files = [
  'data/research/2026-10-25-akb-milestones/sources.json',
  'data/research/2026-10-25-akb-milestones/claims.json',
  'data/research/2026-10-25-akb-milestones/events.json',
  'data/research/2026-10-25-akb-milestones/member-events.json',
  'data/research/2026-10-25-member-chronology/member-year-coverage.json',
  'data/research/2026-10-25-akb-milestones/akb-2016-member-work-canonical-ingest-h818.json',
  'config/qa/content-budget-matrix.json',
  'config/qa/history-interaction-matrix.json',
  'scripts/validate-r15-research.mjs',
  'scripts/ingest-h818-member-work.mjs',
  'scripts/recover-h818-partial-ingest.mjs',
  'scripts/record-h818-research-milestone.mjs',
  'scripts/record-h818-validation.mjs',
  'scripts/finalize-h818-evidence.mjs',
  'README.md',
  'PROGRESS.md',
  'TASKS.md',
  'CODEX_HANDOFF.md',
  'DEBUG_HANDOFF.md',
  'docs/research/akb-2016-member-work-canonical-ingest-h818.md',
  'docs/qa/h818-report.md',
  'output/r15-summary.json',
  'output/r15/research-validation.json',
  'output/h818/validation-delta.json',
  finalValidator,
  'output/h818/partial-write-recovery-2026-11-26/partial-write-audit.json',
  'output/h818/prior-validation/manifest.json',
  'output/h818/validation-attempt-1/manifest.json',
  'output/h818/validation-attempt-2/manifest.json',
  'output/h818/validation-attempt-3/manifest.json',
];
const archiveDir = `${finalDir}/archive`;
mkdirSync(rel(archiveDir), { recursive: true });
const entries = [];
for (const path of files) {
  const bytes = readFileSync(rel(path));
  const archiveName = 'archive/' + path.replaceAll('/', '__');
  writeFileSync(rel(`${finalDir}/${archiveName}`), bytes);
  entries.push({ path, sha256: sha(bytes), archive_name: archiveName, size: bytes.length });
}
const manifest = {
  id: 'H818-postwrite',
  created_at: '2026-11-26',
  status: 'validated_research_index_only_runtime_frozen_0_11',
  scope: 'H818 canonical research index, handoff, validation output, and frozen-version boundary after the final 695-check run.',
  validation: { checks: 695, passed: 507, failed_inherited: 188, unchanged_previous_check_tuples: 694, added_h818_check: 'PASS', new_or_changed_failures: 0, exit_code: 1 },
  files: entries,
};
writeFileSync(rel(`${finalDir}/manifest.json`), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ status: manifest.status, validation: manifest.validation, files_archived: entries.length, final_validator_output: finalValidator, manifest: `${finalDir}/manifest.json` }, null, 2));
