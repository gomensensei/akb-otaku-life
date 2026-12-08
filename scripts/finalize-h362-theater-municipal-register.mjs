import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const path = resolve(import.meta.dirname, '../output/r15-summary.json');
const summary = JSON.parse(readFileSync(path, 'utf8'));
const note = 'H362 adds one directly accessed Chiyoda City facility-list record and one cross-source date claim for the AKIHABARA48 Theater location. The municipal register lists the address, building floor, facility type and 2005-12-26 permit-date field; the AKB48 Chronicle separately lists a 2005-12-08 theater opening. No legal inference, member data, player access, scene layout or runtime behavior is added.';
summary.sources = 1480;
summary.claims = 1495;
summary.group_event_research_rows = 1115;
summary.member_event_candidates = 4147;
summary.history_matrix_rows = 350;
summary.history_matrix_checks = 349;
summary.history_matrix_gaps = 332;
summary.history_matrix_gap = 332;
summary.current_history_matrix = {
  rows: 350,
  checks: 349,
  fully_verified_contracts: 0,
  partial_mechanism: 16,
  gap: 332,
  reference_study_only: 2,
};
summary.latest_research_batch = 'H362';
summary.latest_research_batch_note = note;
summary.latest_batch_sources_added = 1;
summary.latest_batch_claims_added = 1;
summary.latest_batch_group_events_added = 1;
summary.latest_batch_group_events_updated = 0;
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
summary.latest_batch_existing_group_events_enriched = 0;
summary.latest_batch_existing_group_events_linked = 0;
summary.latest_batch_scheduled_only_member_candidates = 0;
summary.latest_batch_completed_member_topics = 0;
summary.latest_batch_member_names = [];
summary.latest_batch_member_year_pairs = [];
summary.latest_batch_topic_counts = {};
summary.latest_batch_completed_member_topic_names = [];
summary.latest_batch_source_note = 'S1481 is a directly opened Chiyoda City official facility-list PDF; it lists the venue address and a 2005-12-26 permit-date field but shows no publication/revision date. The 2005-12-08 opening is an existing AKB48 Chronicle claim. Their legal relationship is unknown.';
summary.latest_batch_runtime_changed = false;
summary.latest_batch = note;
summary.latest = note;
summary.latest_batch_note = note;
summary.latest_research_batch_counts = {
  sources: 1,
  claims: 1,
  group_events_added: 1,
  group_events_updated: 0,
  member_event_candidates_added: 0,
  member_years_added: 0,
  identities_added: 0,
  date_presence_facts_added: 0,
};
summary.latest_research_batch_date = '2026-11-16';
writeFileSync(path, `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
console.log(JSON.stringify({ latest_research_batch: summary.latest_research_batch, latest_research_batch_counts: summary.latest_research_batch_counts }, null, 2));
