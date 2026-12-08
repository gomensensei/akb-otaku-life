import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const sourcePath = resolve(root, 'scripts/build-member-year-coverage.mjs');
const temporaryPath = resolve(root, 'scripts/.build-member-year-coverage-preflight.mjs');
const source = readFileSync(sourcePath, 'utf8');
const guard = `for (const row of priorCoverage.member_years ?? []) {\n  if (!generatedMemberYearIds.has(row.id)) throw new Error(\`Rebuild would drop existing member-year \${row.id}; add or review an explicit sourced migration first.\`);\n}`;
if (!source.includes(guard)) throw new Error('Could not find the non-destructive member-year rebuild guard.');
const replacement = `const droppedRows = (priorCoverage.member_years ?? []).filter((row) => !generatedMemberYearIds.has(row.id));\nconsole.log(JSON.stringify({ dropped_count: droppedRows.length, dropped_rows: droppedRows.map(({ id, member_id, name_ja, year, cohort_label, counted_topic_ids, interval_source_ids, supporting_date_facts }) => ({ id, member_id, name_ja, year, cohort_label, counted_topic_ids, interval_source_ids, supporting_date_facts })), generated_member_years: memberYears.length, preserved_overrides: memberYearEvidenceOverrides.records.length }, null, 2));\nprocess.exit(0);`;
writeFileSync(temporaryPath, source.replace(guard, replacement), 'utf8');
try {
  const result = spawnSync(process.execPath, [temporaryPath], { cwd: root, encoding: 'utf8' });
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) process.exitCode = result.status ?? 1;
} finally {
  unlinkSync(temporaryPath);
}
