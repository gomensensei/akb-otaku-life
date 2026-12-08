import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, '../output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
const note = 'H363 enriches the existing canonical 1.5期 篠田麻里子 2006 career topic using one directly accessed contemporaneous AKB48 Official Blog account of her Jan. 22, 18:00 first stage. It adds three attributed claims, updates one existing group event, and does not add member topics, years, identities, presence facts, or runtime behavior.';
summary.sources = 1481;
summary.claims = 1498;
summary.group_event_research_rows = 1115;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 351;
summary.history_matrix_checks = 350;
summary.history_matrix_gaps = 333;
summary.history_matrix_gap = 333;
summary.current_history_matrix = {
  rows: 351,
  checks: 350,
  fully_verified_contracts: 0,
  partial_mechanism: 16,
  gap: 333,
  reference_study_only: 2,
};
summary.latest_research_batch = 'H363';
summary.latest_research_batch_note = note;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 3;
summary.latest_batch_group_events_added = 0;
summary.latest_batch_group_events_updated = 1;
summary.latest_batch_duplicate_member_rows_removed = 0;
summary.latest_batch_member_event_rows_added = 0;
summary.latest_batch_member_event_rows = 0;
summary.latest_batch_member_event_candidates_added = 0;
summary.latest_batch_member_event_candidates_updated = 0;
summary.latest_batch_new_member_years_added = 0;
summary.latest_batch_new_member_years = 0;
summary.latest_batch_member_years_added = 0;
summary.latest_batch_identity_records_added = 0;
summary.latest_batch_provisional_member_identities_added = 0;
summary.latest_batch_date_presence_facts_added = 0;
summary.latest_batch_date_evidence_facts_added = 0;
summary.latest_batch_scoped_count_records_added = 0;
summary.latest_batch_existing_member_rows_enriched = 0;
summary.latest_batch_existing_group_events_enriched = 1;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_topic_counts = {};
summary.latest_batch_completed_member_topic_names = [];
summary.latest_batch_source_note = 'S1482 is a directly accessed AKB48 Official Blog post. Its body reports a Jan. 22, 2006 18:00 first stage and narrates audience recognition and the Fukuoka/café path; the item-level publication timestamp is not displayed. The same canonical 1.5期 member-year topic is enriched; no new member topic is counted.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_note = note;
summary.latest_research_batch_counts = {
  sources: 1,
  claims: 3,
  group_events_added: 0,
  group_events_updated: 1,
  member_event_candidates_added: 0,
  member_years_added: 0,
  identities_added: 0,
  date_presence_facts_added: 0,
};
summary.latest_research_batch_date = '2026-11-16';
writeFileSync(path, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest_research_batch: summary.latest_research_batch, latest_research_batch_counts: summary.latest_research_batch_counts }, null, 2));
