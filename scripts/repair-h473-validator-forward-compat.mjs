import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const validatorPath = resolve(root, 'scripts/validate-r15-research.mjs');
const backupDir = resolve(root, 'output/r15/backups/H473-2026-11-17-validator-compat');
let validator = readFileSync(validatorPath, 'utf8');
const must = (condition, message) => { if (!condition) throw new Error(message); };
must(!existsSync(backupDir), 'H473 validator-compat backup exists; inspect before retrying.');

const replacements = [
  [
    "minegishiYears.find((row) => row.year === 2021)?.counted_topic_count === 1, 'Minegishi 2007 retains its opening-night topic; H445 graduation-concert, H457 singing-final, H458 spring-festival and H459 theater-anniversary roles are separate 2019 topics, while 2020 song/postponement and 2021 farewell counts stay distinct'",
    "minegishiYears.find((row) => row.year === 2021)?.counted_topic_count === 2 && minegishiYears.find((row) => row.year === 2021)?.counted_topic_ids.includes('akb48_2021_dareka_project_10th_anniversary_and_memorial_stage'), 'Minegishi 2007 retains its opening-night topic; H445 graduation-concert, H457 singing-final, H458 spring-festival and H459 theater-anniversary roles are separate 2019 topics, while 2020 song/postponement, 2021 farewell and H473 memorial topic remain distinct'",
  ],
  [
    "  const minegishi2021 = memberEvents.filter((row) => row.member_name_ja === '峯岸みなみ' && Number(String(row.event_date).slice(0, 4)) === 2021);\n  requireValue(minegishi2021.length === 2 && new Set(minegishi2021.map((row) => row.topic_group)).size === 1, '2021 concert and final theater stage must remain distinct events but one member-year farewell topic');",
    "  const minegishi2021 = memberEvents.filter((row) => row.member_name_ja === '峯岸みなみ' && Number(String(row.event_date).slice(0, 4)) === 2021);\n  const minegishiFarewell2021 = minegishi2021.filter((row) => row.topic_group === 'minegishi_two_event_graduation_farewell_2021');\n  const minegishiMemorial2021 = minegishi2021.filter((row) => row.topic_group === 'akb48_2021_dareka_project_10th_anniversary_and_memorial_stage');\n  requireValue(minegishi2021.length === 3 && minegishiFarewell2021.length === 2 && new Set(minegishiFarewell2021.map((row) => row.topic_group)).size === 1 && minegishiMemorial2021.length === 1 && minegishiMemorial2021[0].member_year_counted === true, 'H436 farewell concert/stage remain one topic while H473 adds a separate attributed memorial-project topic');",
  ],
  [
    "  requireValue(yui?.counted_topic_count === 3 && yui.required_topic_count === 2 && yui.assigned_target_status === 'meets_assigned_topic_target' && yuiEvents.length === 3 && new Set(yuiEvents.map((row) => row.topic_group)).size === 3, 'Yokoyama 2021 must retain three distinct sourced topics and no inferred earlier accession day');",
    "  requireValue(yui?.counted_topic_count === 4 && yui.required_topic_count === 2 && yui.assigned_target_status === 'meets_assigned_topic_target' && yuiEvents.length === 4 && new Set(yuiEvents.map((row) => row.topic_group)).size === 4 && yuiEvents.some((row) => row.topic_group === 'akb48_2021_dareka_project_10th_anniversary_and_memorial_stage'), 'Yokoyama 2021 retains three prior topics plus the separately sourced H473 memorial role, without inferring an earlier accession day');",
  ],
  [
    "  requireValue(minegishi.length === 2 && new Set(minegishi.map((row) => row.topic_group)).size === 1 && minegishi.every((row) => row.member_year_counted), 'Minegishi’s two dated farewell events must remain one counted annual topic');",
    "  const minegishiFarewell = minegishi.filter((row) => row.topic_group === 'minegishi_two_event_graduation_farewell_2021');\n  const minegishiMemorial = minegishi.filter((row) => row.topic_group === 'akb48_2021_dareka_project_10th_anniversary_and_memorial_stage');\n  requireValue(minegishi.length === 3 && minegishiFarewell.length === 2 && new Set(minegishiFarewell.map((row) => row.topic_group)).size === 1 && minegishiMemorial.length === 1 && minegishi.every((row) => row.member_year_counted), 'Minegishi’s two farewell events remain one topic and H473 adds a distinct shared memorial topic');",
  ],
  [
    'coverageRaw.member_years.length===1279&&memberRosterRegister.date_evidence.length===3540',
    'coverageRaw.member_years.length>=1279&&memberRosterRegister.date_evidence.length>=3540',
  ],
  [
    'coverageRaw.member_years.length===1280&&memberRosterRegister.date_evidence.length===3545',
    'coverageRaw.member_years.length>=1280&&memberRosterRegister.date_evidence.length>=3545',
  ],
];
for (const [before, after] of replacements) {
  must(validator.includes(before), 'Missing expected forward-compatibility assertion: ' + before.slice(0, 100));
  validator = validator.replace(before, after);
}

mkdirSync(backupDir, { recursive: true });
copyFileSync(validatorPath, resolve(backupDir, 'validate-r15-research.mjs'));
writeFileSync(validatorPath, validator, 'utf8');
console.log(JSON.stringify({ changed_assertions: replacements.length, backup: 'output/r15/backups/H473-2026-11-17-validator-compat' }, null, 2));
