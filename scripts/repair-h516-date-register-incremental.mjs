import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backupPath = 'output/r15/backups/H516-2026-11-19-preapply/data__research__2026-10-25-member-chronology__member-roster-register.json';
const registerPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const prior = read(backupPath);
const current = read(registerPath);
const coverage = read(coveragePath);
const factKey = (row) => JSON.stringify([row.member_id, row.cohort_label ?? null, row.fact_type, row.date_value, row.event_kind ?? null, [...(row.source_ids ?? [])].sort()]);
const approvedFacts = current.date_evidence.filter((fact) => (fact.source_ids ?? []).length === 1 && fact.source_ids.includes('AKB15-S2085') && fact.event_kind == null);
if (prior.date_evidence.length !== 3612 || approvedFacts.length !== 22 || approvedFacts.some((fact) => fact.fact_type !== 'date_specific_public_activity_presence' || fact.date_value !== '2007-11-03' || JSON.stringify(fact.source_ids) !== '["AKB15-S2085"]')) {
  throw new Error('The pre-H516 register or the 22 scoped H516 point-presence facts do not match the reviewed batch.');
}
if (new Set(approvedFacts.map((fact) => fact.member_id)).size !== 22) throw new Error('H516 point-presence facts must map to 22 distinct canonical member records.');
const priorKeys = new Set(prior.date_evidence.map(factKey));
if (approvedFacts.some((fact) => priorKeys.has(factKey(fact)))) throw new Error('H516 facts already exist in the pre-H516 register.');
const dateEvidence = [...prior.date_evidence, ...approvedFacts].sort((a, b) => a.member_id.localeCompare(b.member_id) || String(a.date_value).localeCompare(String(b.date_value)) || a.fact_type.localeCompare(b.fact_type));
const register = structuredClone(prior);
register.updated_at = current.updated_at;
register.date_evidence = dateEvidence;
register.counts.known_date_presence_member_year_records = coverage.member_years.length;
register.counts.member_date_evidence_facts = dateEvidence.length;
register.counts.date_evidence_records = dateEvidence.length;
register.counts.date_specific_presence_fact_count = prior.counts.date_specific_presence_fact_count + approvedFacts.length;
register.counts.year_only_presence_fact_count = prior.counts.year_only_presence_fact_count;
register.counts.carried_forward_date_evidence_facts = 0;
register.counts.prior_register_date_evidence_facts = prior.date_evidence.length;
register.counts.date_facts_with_unresolved_provenance_refs = dateEvidence.filter((fact) => fact.unresolved_provenance_refs?.length).length;
register.counts.unresolved_provenance_reference_count = dateEvidence.reduce((sum, fact) => sum + (fact.unresolved_provenance_refs?.length ?? 0), 0);
register.counts.date_facts_without_any_provenance_ref = dateEvidence.filter((fact) => !fact.source_ids?.length && !fact.unresolved_provenance_refs?.length).length;
for (const cohort of register.cohorts) {
  const currentCohort = coverage.cohorts.find((row) => row.cohort_label === cohort.cohort_label);
  if (currentCohort) cohort.date_presence_member_year_records = currentCohort.known_verified_member_year_count;
  const memberIds = new Set(cohort.member_ids);
  cohort.date_specific_presence_fact_count += approvedFacts.filter((fact) => memberIds.has(fact.member_id)).length;
}
if (dateEvidence.length !== 3634 || register.counts.date_specific_presence_fact_count !== prior.counts.date_specific_presence_fact_count + 22) throw new Error('Incremental date-evidence totals do not reconcile.');
write(registerPath, register);
console.log(JSON.stringify({
  restored_prior_facts: prior.date_evidence.length,
  h516_point_presence_facts: approvedFacts.length,
  final_date_evidence_facts: dateEvidence.length,
  known_member_year_records: coverage.member_years.length,
  denominator: register.counts.full_member_year_denominator,
}));
