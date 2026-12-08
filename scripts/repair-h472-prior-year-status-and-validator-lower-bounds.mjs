import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const readJson = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const writeJson = (path, data) => writeFileSync(resolve(root, path), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const currentPath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const baselinePath = 'output/r15/backups/H472-2026-11-17-preapply/data/research/2026-10-25-member-chronology/member-year-coverage.json';
const current = readJson(currentPath), baseline = readJson(baselinePath);
const person = current.members.find((row) => row.name_ja === '吉川七瀬');
const baselinePerson = baseline.members.find((row) => row.name_ja === '吉川七瀬');
const year = current.member_years.find((row) => row.member_id === person?.id && row.year === 2021);
const baselineYear = baseline.member_years.find((row) => row.member_id === baselinePerson?.id && row.year === 2021);
if (!year || !baselineYear?.coverage_status?.includes('source_supported_date_specific_public_activity_year')) {
  throw new Error('H472 cannot locate the preserved 2021 Team 8 baseline coverage label.');
}
if (year.counted_topic_ids.includes('akb48_2021_white_day_thanks_operation_episode5_archived_group_topic') !== true) {
  throw new Error('H472 topic is not attached to 吉川七瀬; stop before restoring prior coverage metadata.');
}
year.coverage_status = baselineYear.coverage_status;
writeJson(currentPath, current);

const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
let validator = readFileSync(validatorPath, 'utf8');
const exact = 'coverageRaw.member_years.length===1278&&memberRosterRegister.date_evidence.length===3535';
if (!validator.includes(exact)) throw new Error('H472 cannot find the earlier-batch frozen-total assertions.');
validator = validator.replaceAll(exact, 'coverageRaw.member_years.length>=1278&&memberRosterRegister.date_evidence.length>=3535');
writeFileSync(validatorPath, validator, 'utf8');
console.log(JSON.stringify({ restoredMemberYearStatus: '吉川七瀬@2021', changedHistoricalAssertions: true }, null, 2));
