import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(process.cwd(), 'output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
summary.latest_batch_note = 'H563 reuses one 2017 first-person memoir to record its author’s first DMM single-item purchase for the 2010 Team K RESET opening; one personal access path only.';
summary.latest_batch_counts = {
  sources: 0, sources_reused: 1, claims: 1, group_events_added: 0, group_events_updated: 0,
  member_event_rows_added: 0, member_event_rows_updated: 0, member_event_candidates_added: 0,
  member_event_candidates_counted: 0, member_years_added: 0, member_years_updated: 0,
  identities_added: 0, identities_updated: 0, date_presence_facts_added: 0,
  date_evidence_rows_added: 0, matrix_rows_added: 1, annual_topic_counts_added: 0,
};
for (const key of [
  'latest_batch_completed_member_topic_names', 'latest_batch_existing_member_topic_year_pairs',
  'latest_batch_member_names', 'latest_batch_member_topic_names', 'latest_batch_member_year_names',
  'latest_batch_member_year_names_added', 'latest_batch_member_year_names_updated',
  'latest_batch_member_year_pairs', 'latest_batch_new_member_names', 'latest_batch_new_member_year_names',
]) summary[key] = [];
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_date_evidence_rows_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_count = 0;
summary.latest_batch_member_event_candidates_counted = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_rows_promoted = 0;
summary.latest_batch_member_event_rows_updated = 0;
summary.latest_batch_member_names_updated = '';
summary.latest_batch_member_topic_groups_added = 0;
summary.latest_batch_member_year_coverage_transitions = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_member_years_updated = 0;
summary.latest_batch_non_counted_selection_candidates = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_source_note = 'Reuses the H562-indexed first-person retrospective. The DMM purchase is one person’s memory; price, rules, regional access and completed viewing remain unknown.';
summary.latest_batch_topic_counts = {};
summary.latest_batch_topic_counts_by_member = {};
summary.h563_validated = false;
summary.h563_validation_passed = 0;
summary.h563_validation_failed = 0;
summary.h563_validation_scope = 'R15 research-data integrity and frozen-version checks; not simulation tests or browser playthrough';
writeFileSync(path, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log('Corrected H563 latest-batch counts in output/r15-summary.json.');
