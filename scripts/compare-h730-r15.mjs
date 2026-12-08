import fs from 'node:fs';

const baselinePath = 'output/h729/prewrite-2026-11-23/output/r15/research-validation.json';
const currentPath = 'output/r15/research-validation.json';
const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
const current = JSON.parse(fs.readFileSync(currentPath, 'utf8'));
const failed = (result) => new Map(result.checks.filter((row) => row.status === 'FAIL').map((row) => [row.name, row.reason ?? '']));
const before = failed(baseline);
const after = failed(current);
const newFailures = [...after].filter(([name, reason]) => before.get(name) !== reason).map(([name, reason]) => ({ name, reason }));
const clearedFailures = [...before].filter(([name, reason]) => after.get(name) !== reason).map(([name, reason]) => ({ name, reason }));
const h119 = current.checks.find((row) => row.name.includes('H119'));
const h624 = current.checks.find((row) => row.name.includes('H624'));
const proof = {
  id: 'H730-R15-DIFF',
  as_of: '2026-11-23',
  scope: 'full research-data validator comparison; not runtime/gameplay acceptance',
  baseline: { source: baselinePath, passed: baseline.passed, failed: baseline.failed },
  current: { source: currentPath, passed: current.passed, failed: current.failed },
  new_failures: newFailures,
  cleared_failures: clearedFailures,
  h119: h119?.status ?? 'not found',
  h624: h624?.status ?? 'not found',
  pre_correction_backup_manifest: 'output/h730/pre-r15-correction-2026-11-23/manifest.json',
  runtime_verified: false,
};
fs.writeFileSync('output/h730/r15-diff-2026-11-23.json', `${JSON.stringify(proof, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ baseline: proof.baseline, current: proof.current, new: newFailures.length, cleared: clearedFailures.length, h119: proof.h119, h624: proof.h624 }, null, 2));
if (newFailures.length || clearedFailures.length) process.exitCode = 1;
