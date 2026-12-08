import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, '../output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
const note = 'H364 adds a directly accessed 2009 AKB48 Official Blog retrospective to the existing Jan–Feb 2006 theater popularity-poll record. It says the earlier official-site poll was open to anyone and describes its result as inaccurate due to organized votes from people unfamiliar with AKB; this remains institutional retrospective, not original ballot rules or an independent audit. No new group event, member topic/year, identity, date-presence fact or runtime behavior is added.';
summary.sources = 1482;
summary.claims = 1499;
summary.group_event_research_rows = 1115;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 352;
summary.history_matrix_checks = 351;
summary.history_matrix_gaps = 334;
summary.history_matrix_gap = 334;
summary.current_history_matrix = {
  rows: 352,
  checks: 351,
  fully_verified_contracts: 0,
  partial_mechanism: 16,
  gap: 334,
  reference_study_only: 2,
};
summary.latest_research_batch = 'H364';
summary.latest_research_batch_note = note;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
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
summary.latest_batch_source_note = 'S1483 is an official 2009 Q&A, directly opened; its body retrospectively says an earlier official-website popularity poll allowed anyone to vote and that management regarded the result as inaccurate because of organized votes from people unfamiliar with AKB. The exact item date, original 2006 ballot rules, vote logs/totals, and independent audit are unknown.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_note = note;
summary.latest_research_batch_counts = {
  sources: 1,
  claims: 1,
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
