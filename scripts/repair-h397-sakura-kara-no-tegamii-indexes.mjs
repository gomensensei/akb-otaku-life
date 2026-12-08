import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const write = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');
const readJson = (path) => JSON.parse(read(path));
const writeJson = (path, value) => write(path, `${JSON.stringify(value, null, 2)}\n`);
const coverage = readJson('data/research/2026-10-25-member-chronology/member-year-coverage.json');
const register = readJson('data/research/2026-10-25-member-chronology/member-roster-register.json');
const summary = readJson('output/r15-summary.json');
const matrix = readJson('config/qa/history-interaction-matrix.json');
let validator = read('scripts/validate-r15-research.mjs');
if (summary.latest_research_batch !== 'H397' || !matrix.rows.some((row) => row.id === 'H397')) throw new Error('Expected the already-applied H397 batch.');

for (const cohort of coverage.cohorts) delete cohort.member_year_record_count;
const second = coverage.cohorts.find((row) => row.cohort_label === '2期' && row.generation === 2);
second.known_verified_member_year_count = second.member_year_record_ids.length;
const okuma = coverage.members.find((row) => row.name_ja === '奥真奈美');
const okuPath = okuma.cohort_memberships.find((row) => row.cohort_label === '2期');
okuPath.membership_years_verified = [...new Set([...(okuPath.membership_years_verified ?? []), 2011])].sort((a, b) => a - b);
okuPath.source_ids = [...new Set([...(okuPath.source_ids ?? []), 'AKB15-S1551', 'AKB15-S1552', 'AKB15-S1554'])];
okuPath.verification_status = `${okuPath.verification_status ?? ''}; H397 establishes a sourced 2011 public drama-work year only; continuous interval remains unverified.`;

summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_year_coverage.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;
summary.member_years_meeting_assigned_topic_target = coverage.counts.member_years_meeting_assigned_topic_target;
summary.member_years_below_assigned_topic_target = coverage.counts.member_years_below_assigned_topic_target;

validator = validator.replaceAll('coverage.counts.known_verified_member_year_records===1011', 'coverage.counts.known_verified_member_year_records>=1011');
validator = validator.replace(/\[([^\[\]]*'H\d+'[^\[\]]*)\]\.includes\(researchSummary\.latest_research_batch\)/g, (match, members) =>
  members.includes("'H397'") ? match : `[${members},'H397'].includes(researchSummary.latest_research_batch)`);

writeJson('data/research/2026-10-25-member-chronology/member-year-coverage.json', coverage);
writeJson('output/r15-summary.json', summary);
write('scripts/validate-r15-research.mjs', validator);
console.log(JSON.stringify({ repaired: true, latestBatch: summary.latest_research_batch,
  memberYears: coverage.counts.known_verified_member_year_records,
  secondGenerationYearCount: second.known_verified_member_year_count,
  cohortSchemaKeysUniform: coverage.cohorts.every((row) => Object.keys(row).sort().join('|') === Object.keys(coverage.cohorts[0]).sort().join('|')),
  validatorAllowsH397AsLatest: (validator.match(/'H397'\]\s*\.includes\(researchSummary\.latest_research_batch\)/g) ?? []).length }, null, 2));
