import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const backup = 'output/r15/backups/H424-2026-11-17-preapply/';
const chronology = 'data/research/2026-10-25-member-chronology/';
const read = (path) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const write = (path, value) => writeFileSync(resolve(root, path), `${JSON.stringify(value, null, 2)}\n`, 'utf8');
const requireValue = (condition, message) => { if (!condition) throw new Error(message); };

const coverage = read(chronology + 'member-year-coverage.json');
const baseCoverage = read(backup + 'data__research__2026-10-25-member-chronology__member-year-coverage.json');
const currentRoster = read(chronology + 'member-roster-register.json');
const roster = read(backup + 'data__research__2026-10-25-member-chronology__member-roster-register.json');
const summary = read('output/r15-summary.json');
const memberEvents = read('data/research/2026-10-25-akb-milestones/member-events.json');
const staged = read(chronology + 'staged-members.json');
const eventRows = memberEvents.filter((row) => row.id.startsWith('akb15-member-h424-thumbnail-first-party-stage-2017-'));
const eventIds = new Set(eventRows.map((row) => row.member_id));
const stagedById = new Map(staged.map((row) => [row.id, row]));
const baseYearKeys = new Set(baseCoverage.member_years.map((row) => `${row.member_id}@${row.year}`));
const h424DateFacts = currentRoster.date_evidence.filter((fact) => eventIds.has(fact.member_id)
  && fact.date_value === '2017-05-12' && fact.source_ids.includes('AKB15-S1701') && fact.source_ids.includes('AKB15-S1702'));
requireValue(coverage.counts.known_verified_member_year_records === 1083 && coverage.counts.verified_member_year_denominator === null
  && eventRows.length === 16 && h424DateFacts.length === 16,
  'H424 member-year, denominator, member-row and date-fact counts must be ready before finalizing registers.');

roster.date_evidence.push(...h424DateFacts);
roster.counts.canonical_identity_records = coverage.counts.unique_member_identity_records;
roster.counts.known_date_presence_member_year_records = coverage.counts.known_verified_member_year_records;
roster.counts.member_date_evidence_facts = roster.date_evidence.length;
roster.counts.date_specific_presence_fact_count += h424DateFacts.length;
for (const row of eventRows) {
  const member = stagedById.get(row.member_id);
  const cohortLabel = member?.cohort;
  const cohort = roster.cohorts.find((item) => item.cohort_label === cohortLabel);
  requireValue(cohort, `Missing roster-register cohort ${cohortLabel}`);
  cohort.date_specific_presence_fact_count++;
  if (!baseYearKeys.has(`${row.member_id}@2017`)) cohort.date_presence_member_year_records++;
}

summary.sources = 1701;
summary.claims = 1732;
summary.group_event_research_rows = 1280;
summary.member_event_candidates = 4446;
summary.source_discovered_member_candidates = coverage.counts.source_discovered_candidate_names;
summary.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.verified_member_year_denominator = null;
summary.member_year_coverage.known_verified_member_year_records = coverage.counts.known_verified_member_year_records;
summary.member_year_coverage.verified_member_year_denominator = null;
summary.member_year_coverage.source_member_event_candidate_rows = memberEvents.length;
summary.member_date_evidence_facts = roster.counts.member_date_evidence_facts;
summary.implementation.member_years_verified = coverage.counts.known_verified_member_year_records;

requireValue(roster.counts.canonical_identity_records === 421 && roster.counts.known_date_presence_member_year_records === 1083
  && roster.counts.member_date_evidence_facts === 2911 && roster.counts.date_specific_presence_fact_count === 2043,
  'H424 roster-register counters must reconcile while preserving all baseline facts.');
write(chronology + 'member-roster-register.json', roster);
write('output/r15-summary.json', summary);
console.log(JSON.stringify({ batch: 'H424 register finalization', canonical_identities: roster.counts.canonical_identity_records,
  known_member_years: roster.counts.known_date_presence_member_year_records, member_year_denominator: null,
  member_date_facts: roster.counts.member_date_evidence_facts, exact_date_presence_facts: roster.counts.date_specific_presence_fact_count }, null, 2));
