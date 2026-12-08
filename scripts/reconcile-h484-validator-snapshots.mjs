import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), JSON.stringify(value, null, 2) + '\n', 'utf8');
const backup = read('output/r15/backups/H484-2026-11-18-preapply/output/r15-summary.json');
const summaryPath = 'output/r15-summary.json';
const summary = read(summaryPath);
if (summary.latest_research_batch !== 'H484') throw new Error('Expected current H484 checkpoint.');
if (!Array.isArray(backup.latest_batch_new_member_year_names) || backup.latest_batch_new_member_year_names.length !== 10) throw new Error('Cannot reconstruct the H483 historical member-year snapshot.');
summary.h483_new_member_year_names = backup.latest_batch_new_member_year_names;
write(summaryPath, summary);

const rosterPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const roster = read(rosterPath);
const coverage = read('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const names = new Set(['大西ゆな', '長谷川百々花', '前田衣澄', '山内利乃明']);
const ids = new Set(coverage.members.filter((row) => names.has(row.name_ja)).map((row) => row.id));
let changed = 0;
for (const fact of roster.date_evidence) {
  if (ids.has(fact.member_id) && fact.fact_type === 'year_specific_presence_only' && fact.date_value === '2026') {
    fact.source_ids = (fact.source_ids ?? []).filter((id) => id !== 'AKB15-S1633');
    fact.claim_ids = (fact.claim_ids ?? []).filter((id) => id !== 'AKB15-C1661');
    changed++;
  }
}
if (changed !== 4) throw new Error(`Expected four annual presence facts; updated ${changed}.`);
roster.counts.date_facts_with_unresolved_provenance_refs = roster.date_evidence.filter((fact) => fact.unresolved_provenance_refs?.length).length;
roster.counts.unresolved_provenance_reference_count = roster.date_evidence.reduce((sum, fact) => sum + (fact.unresolved_provenance_refs?.length ?? 0), 0);
write(rosterPath, roster);

const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const currentCoverage = read(coveragePath);
for (const row of currentCoverage.member_years.filter((item) => ids.has(item.member_id) && item.year === 2026)) {
  const fact = row.supporting_date_facts?.find((item) => item.fact_type === 'year_specific_presence_only' && item.date_value === '2026');
  if (fact) {
    fact.source_ids = (fact.source_ids ?? []).filter((id) => id !== 'AKB15-S1633');
    fact.claim_ids = (fact.claim_ids ?? []).filter((id) => id !== 'AKB15-C1661');
  }
}
write(coveragePath, currentCoverage);
console.log(JSON.stringify({ batch: 'H484', historicalH483YearNames: summary.h483_new_member_year_names, annualPresenceFactsSeparatedFromOct4Source: changed }, null, 2));
