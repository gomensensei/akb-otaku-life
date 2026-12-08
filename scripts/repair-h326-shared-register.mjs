import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const registerPath = 'data/research/2026-10-25-member-chronology/member-roster-register.json';
const coveragePath = 'data/research/2026-10-25-member-chronology/member-year-coverage.json';
const read = (file) => JSON.parse(readFileSync(path.resolve(root, file), 'utf8'));
const write = (file, data) => writeFileSync(path.resolve(root, file), `${JSON.stringify(data, null, 2)}\n`, 'utf8');
const register = read(registerPath);
const coverage = read(coveragePath);
const sourceId = 'AKB15-S1393';
const people = [
  { id: 'akb-person:b112fb4e7fb7', name: '松原夏海', cohort: '2期', note: 'AKB48チームA roster listing; one date-specific public presence only.' },
  { id: 'akb-person:a899b22c255e', name: '米沢瑠美', cohort: '3期', note: 'The page prints “SKE48チームK 米沢 瑠美”; preserve this unexplained label without changing the canonical 3期 identity.' },
  { id: 'akb-candidate:g3-watanabe-mayu', name: '渡辺麻友', cohort: '3期', note: 'AKB48チームB roster listing; one date-specific public presence only.' },
  { id: 'akb-candidate:ske-team-k2-wakabayashi-tomoka', name: '若林倫香', cohort: 'SKE48 チームKⅡ', note: 'SKE48チームKⅡ listing supports this date-specific presence only; intake generation and continuous service remain unknown.' },
];
if (!((register.date_evidence.length === 2587 && register.counts.member_date_evidence_facts === 2591) || (register.date_evidence.length === 2591 && register.counts.member_date_evidence_facts === 2591))) {
  throw new Error(`Unexpected H326 date-evidence repair baseline: rows=${register.date_evidence.length}, count=${register.counts.member_date_evidence_facts}`);
}
const dateFactsApplied = register.date_evidence.some((fact) => fact.source_ids.includes(sourceId));
if (!dateFactsApplied) for (const person of people) {
  const member = coverage.members.find((row) => row.id === person.id && row.name_ja === person.name);
  if (!member || !member.membership_intervals_verified.some((row) => row.activity_presence_at === '2010-05-19' && row.source_ids.includes(sourceId))) {
    throw new Error(`H326 coverage row missing the 2010-05-19 presence for ${person.name}.`);
  }
  register.date_evidence.push({
    member_id: person.id,
    cohort_label: person.cohort,
    cohort_path_labels: member.cohort_labels,
    fact_type: 'date_specific_public_activity_presence',
    date_value: '2010-05-19',
    date_precision: 'day',
    source_ids: [sourceId],
    status: `AKB48 official 2010-05-19 election appeal-comment distribution notice lists ${person.name}. ${person.note}`,
    interpretation: 'One official dated online-listing presence only. It does not prove the player saw or played the video, formal accession, complete roster membership, or continuous service.',
  });
}
register.counts.member_date_evidence_facts = register.date_evidence.length;

const newMember = coverage.members.find((row) => row.id === 'akb-candidate:ske-team-k2-wakabayashi-tomoka');
const newMemberPath = newMember?.cohort_memberships.find((row) => row.cohort_label === 'SKE48 チームKⅡ');
if (!newMemberPath) throw new Error('H326 SKE Team KII membership path is missing.');
newMemberPath.membership_years_verified = [...new Set([...(newMemberPath.membership_years_verified ?? []), 2010])].sort((a, b) => a - b);
const rosterCohort = register.cohorts.find((row) => row.cohort_label === 'SKE48 チームKⅡ');
const coverageCohort = coverage.cohorts.find((row) => row.cohort_label === 'SKE48 チームKⅡ');
if (!rosterCohort || !coverageCohort || ![1, 2].includes(rosterCohort.candidate_identity_count) || coverageCohort.member_ids.length !== 2) {
  throw new Error('H326 SKE48 Team KII cohort paths do not match the expected one-to-two identity update.');
}
rosterCohort.member_ids = [...new Set([...rosterCohort.member_ids, 'akb-candidate:ske-team-k2-wakabayashi-tomoka'])];
rosterCohort.candidate_identity_count = rosterCohort.member_ids.length;
rosterCohort.source_discovered_name_count = 2;
rosterCohort.roster_source_ids = [...new Set([...rosterCohort.roster_source_ids, sourceId])];
rosterCohort.date_presence_member_year_records = coverage.member_years.filter((row) => row.cohort_label === 'SKE48 チームKⅡ').length;
rosterCohort.date_specific_presence_fact_count = register.date_evidence.filter((fact) => fact.cohort_path_labels.includes('SKE48 チームKⅡ')).length;
rosterCohort.roster_evidence_status = 'candidate_members_indexed; dated official listing partially supports named identities; complete roster not verified';
rosterCohort.roster_source_scope = 'Dated official participant listings establish individual presence only; they do not prove a complete Team KII roster or intake-generation denominator.';
register.counts.canonical_identity_records = coverage.members.length;
register.counts.known_date_presence_member_year_records = coverage.member_years.length;
write(registerPath, register);
write(coveragePath, coverage);
console.log(JSON.stringify({ date_evidence_facts: register.counts.member_date_evidence_facts, canonical_identities: register.counts.canonical_identity_records, known_member_years: register.counts.known_date_presence_member_year_records, ske_kii_member_ids: rosterCohort.member_ids, denominator: register.counts.full_roster_denominator }, null, 2));
