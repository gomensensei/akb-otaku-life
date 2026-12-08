import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const rows = read('data/research/2026-10-25-akb-milestones/member-events.json');
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const summaryPath = 'output/r15-summary.json';
const coverage = read(coveragePath), summary = read(summaryPath);
if (summary.latest_research_batch !== 'H464' || !rows.some((row) => row.id === 'akb15-member-h464-akbingo-alumni-reflection-maeda')) {
  throw new Error('Expected the already-applied H464 corpus; refusing to adjust unrelated indexes.');
}
if (coverage.counts.source_member_event_candidate_rows !== 5274 && coverage.counts.source_member_event_candidate_rows !== rows.length) {
  throw new Error(`Unexpected prior candidate index ${coverage.counts.source_member_event_candidate_rows}; expected H463 5274 or reconciled ${rows.length}.`);
}
coverage.counts.source_member_event_candidate_rows = rows.length;
summary.member_year_coverage.source_member_event_candidate_rows = rows.length;
write(coveragePath, coverage);
write(summaryPath, summary);
console.log(JSON.stringify({ batch: 'H464', source_member_event_candidate_rows: rows.length,
  counted_2019_active_member_topics: rows.filter((row) => row.id.startsWith('akb15-member-h464-') && row.member_year_counted).length }, null, 2));
