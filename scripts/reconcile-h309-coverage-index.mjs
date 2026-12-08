import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const summaryPath = 'output/r15-summary.json';
const memberPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const coverage = read(coveragePath);
const summary = read(summaryPath);
const members = read(memberPath);
if (members.length !== 3945 || coverage.counts.source_member_event_candidate_rows !== 3944 || coverage.counts.known_verified_member_year_records !== 989 || coverage.counts.verified_member_year_denominator !== null) {
  throw new Error('H309 coverage-index baseline changed; refusing reconciliation.');
}
const backup = resolve(root, 'output/r15/backups/h309-coverage-index-before');
mkdirSync(backup, { recursive: false });
for (const path of [coveragePath, summaryPath]) {
  const to = resolve(backup, path);
  mkdirSync(resolve(to, '..'), { recursive: true });
  if (existsSync(to)) throw new Error(`Backup already exists: ${to}`);
  copyFileSync(resolve(root, path), to);
}
coverage.counts.source_member_event_candidate_rows = members.length;
summary.member_year_coverage = {
  ...summary.member_year_coverage,
  source_member_event_candidate_rows: members.length,
  known_verified_member_year_records: coverage.counts.known_verified_member_year_records,
  verified_member_year_denominator: coverage.counts.verified_member_year_denominator,
};
write(coveragePath, coverage);
write(summaryPath, summary);
console.log(JSON.stringify({ sourceMemberEventCandidateRows: coverage.counts.source_member_event_candidate_rows, verifiedYears: coverage.counts.known_verified_member_year_records, fullDenominator: coverage.counts.verified_member_year_denominator, backup }, null, 2));
