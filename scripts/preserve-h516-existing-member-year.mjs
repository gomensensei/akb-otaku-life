import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const readText = (path) => readFileSync(resolve(root, path), 'utf8');
const writeText = (path, value) => writeFileSync(resolve(root, path), value, 'utf8');

const overridePath = 'data/research/2026-10-25-member-chronology/member-year-evidence-overrides.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const eventPath = 'data/research/2026-10-25-akb-milestones/member-events.json';
const sourcePath = 'data/research/2026-10-25-akb-milestones/sources.json';
const validatorPath = 'scripts/validate-r15-research.mjs';
const overrides = read(overridePath);
const coverage = read(coveragePath);
const existingIds = new Set(overrides.records.map((row) => row.id));
const resolutions = new Map(read('data/research/2026-10-25-member-chronology/identity-resolutions.json').resolutions
  .map((row) => [row.source_member_id, row.canonical_member_id]));
const people = [
  ...read('data/research/2026-10-25-member-chronology/staged-members.json'),
  ...read('data/research/2026-10-25-akb-milestones/member-discoveries.json'),
].map((person) => ({ ...person, id: resolutions.get(person.id) ?? person.id }));
const generatedIds = new Set();
for (const person of people) {
  const personOverrides = overrides.records.filter((row) => row.member_id === person.id);
  const labels = [...new Set([
    ...(person.cohort_labels ?? []), ...(person.cohort ? [person.cohort] : []),
    ...(person.cohort_memberships ?? []).map((row) => row.cohort_label).filter(Boolean),
    ...personOverrides.map((row) => row.cohort_label),
  ])];
  for (const label of labels) {
    const path = (person.cohort_memberships ?? []).find((row) => row.cohort_label === label);
    const pathOverrides = personOverrides.filter((row) => row.cohort_label === label);
    const years = new Set([
      ...(person.membership_years_verified ?? []), ...(path?.membership_years_verified ?? []),
      ...pathOverrides.map((row) => row.year),
    ]);
    for (const year of years) generatedIds.add(`${person.id}@${year}`);
  }
}
const missing = coverage.member_years.filter((row) => !generatedIds.has(row.id) && !existingIds.has(row.id));
if (!missing.length) {
  console.log('All previously recorded member-years are reproducible or already preserved; no changes made.');
  process.exit(0);
}

const sources = new Set(read(sourcePath).map((row) => row.id));
const events = read(eventPath);
const restored = missing.map((prior) => {
  const candidates = events.filter((row) => (row.member_id === prior.member_id || row.member_name_ja === prior.name_ja)
    && row.member_year_counted === true && row.event_date?.startsWith(String(prior.year)));
  if (!candidates.length) throw new Error(`No source-linked counted event candidates support existing ${prior.id}.`);
  const currentTopics = new Set(candidates.map((row) => row.topic_group ?? row.id));
  if ((prior.counted_topic_ids ?? []).some((topic) => !currentTopics.has(topic))) {
    throw new Error(`Existing counted topics do not reconcile to current event candidates for ${prior.id}.`);
  }
  let facts = prior.supporting_date_facts ?? [];
  if (!facts.length) {
    const uniqueFacts = new Map();
    for (const candidate of candidates) {
      if (!candidate.source_ids?.length || candidate.source_ids.some((id) => !sources.has(id))) {
        throw new Error(`A counted event candidate for ${prior.id} has missing source references.`);
      }
      const fact = {
        fact_type: 'date_specific_public_activity_presence',
        date_value: candidate.event_date,
        source_ids: candidate.source_ids,
        status: candidate.verification_status ?? 'source_linked_member_event_candidate; scope requires its cited source and role metadata',
        interpretation: `${candidate.participation_role ?? 'Named member in the sourced event candidate.'} ${candidate.scope_note ?? 'This is a dated topic slice only; no surrounding membership continuity or private interaction is inferred.'}`,
      };
      uniqueFacts.set(JSON.stringify(fact), fact);
    }
    facts = [...uniqueFacts.values()];
  }
  const sourceIds = [...new Set([
    ...(prior.interval_source_ids ?? []), ...facts.flatMap((fact) => fact.source_ids ?? []),
  ])];
  if (!sourceIds.length || sourceIds.some((id) => !sources.has(id))) {
    throw new Error(`Existing ${prior.id} has missing or unresolved source references.`);
  }
  return {
    id: prior.id,
    member_id: prior.member_id,
    name_ja: prior.name_ja,
    year: prior.year,
    cohort_label: prior.cohort_label,
    coverage_status: prior.coverage_status,
    source_ids: sourceIds,
    membership_intervals_verified: [],
    counted_topic_ids: prior.counted_topic_ids ?? [],
    supporting_date_facts: facts,
    path_source_ids: sourceIds,
    membership_year_support: 'preexisting_date_specific_event_coverage',
    preserved_from: 'The pre-H516 canonical member-year row and its source-linked date facts; explicitly restored because the current generator could not reconstruct this already-recorded dated slice from member-level interval inputs.',
    continuity_inference: false,
    recovery_status: 'preexisting_coverage_row_restored',
  };
});

const backupDir = resolve(root, 'output/r15/backups/H516-2026-11-19-preapply');
mkdirSync(backupDir, { recursive: true });
const backupName = overridePath.replaceAll('/', '__');
const backupPath = resolve(backupDir, backupName);
if (!existsSync(backupPath)) copyFileSync(resolve(root, overridePath), backupPath);
const manifestPath = 'output/r15/backups/H516-2026-11-19-preapply/backup-manifest.json';
const backupManifest = read(manifestPath);
if (!backupManifest.files.some((entry) => entry.path === overridePath)) {
  backupManifest.files.push({ path: overridePath, backup: backupName, note: 'original pre-H516 override ledger copied before any preservation repair' });
  write(manifestPath, backupManifest);
}

overrides.records.push(...restored);
overrides.records.sort((a, b) => a.year - b.year || a.member_id.localeCompare(b.member_id));
overrides.updated_at = '2026-11-19';
const restoredTotal = overrides.records.filter((row) => row.recovery_status === 'preexisting_coverage_row_restored').length;
overrides.scope = `Preserve the complete previously validated H423 member-year slice table, including source references, exact-date facts and reviewed point intervals. Seventy-nine rows were missing from staged-members.json. A total of ${restoredTotal} existing source-linked member-year rows not reproducible from current member-level interval inputs are restored from the previous canonical coverage table after verifying their dated facts, source references and counted topics against current event candidates. No preserved row creates a new formal accession/departure date or continuous membership span.`;
overrides.recovery_reason = 'The coverage generator rebuilt from staged names and discoveries while dropping canonical member-year and date evidence maintained in validated research batches. Existing coverage rows are restored as source-linked date slices only when their sources and counted topics reconcile to current records; they do not imply continuous activity.';
overrides.counts.preserved_member_year_slices = overrides.records.length;
overrides.counts.restored_from_existing_coverage = restoredTotal;

let validator = readText(validatorPath);
const replacements = [
  ["rows.length === 1071 && memberYearEvidenceOverrides.counts?.preserved_member_year_slices === 1071", `rows.length === ${overrides.records.length} && memberYearEvidenceOverrides.counts?.preserved_member_year_slices === ${overrides.records.length}`],
  ["the full previously validated slice table plus one restored existing-coverage row", `the full previously validated slice table plus ${overrides.counts.restored_from_existing_coverage} restored existing-coverage rows`],
  ["rows.filter((row) => row.recovery_status === 'preexisting_coverage_row_restored').length === 1 && memberYearEvidenceOverrides.counts?.restored_from_existing_coverage === 1", `rows.filter((row) => row.recovery_status === 'preexisting_coverage_row_restored').length === ${overrides.counts.restored_from_existing_coverage} && memberYearEvidenceOverrides.counts?.restored_from_existing_coverage === ${overrides.counts.restored_from_existing_coverage}`],
  ["coverage.counts.preserved_source_linked_year_records === 1071", `coverage.counts.preserved_source_linked_year_records === ${overrides.records.length}`],
];
for (const [before, after] of replacements) {
  if (!validator.includes(before)) throw new Error(`Cannot locate preservation-validator assertion: ${before}`);
  validator = validator.replace(before, after);
}
write(overridePath, overrides);
writeText(validatorPath, validator);
console.log(JSON.stringify({ batch: 'H516-preservation-repair', restoredExistingRows: restored.length, newMemberYears: 0, sourcesAdded: 0, topicsAdded: 0, reconstructedDateFacts: restored.filter((row) => !(coverage.member_years.find((old) => old.id === row.id)?.supporting_date_facts?.length)).length, ledgerRows: overrides.records.length, backup: backupPath }, null, 2));
